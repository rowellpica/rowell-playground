// Finds startups that are not listed yet, and listed websites that stopped working. Used by scripts/startups-*.js.
import { plain, refusesAI } from './news.js';

const AGENT = 'Mozilla/5.0 (compatible; PinoyDev/1.0; +https://www.pinoydev.net/about)';
export const get = (url, ms = 15_000) => fetch(url, { headers: { 'user-agent': AGENT }, signal: AbortSignal.timeout(ms) });
const load = async (url) => { const r = await get(url, 45_000); if (!r.ok) throw new Error(`${new URL(url).hostname} answered ${r.status}`); return r; };

// A page on these is not a startup's own website, and many startups share the address.
const SHARED = /(^|\.)(facebook|fb|instagram|linkedin|twitter|x|tiktok|youtube|linktr|github|medium|crunchbase|wikipedia|google|goo|apple|bit|messenger|t)\.(com|me|ee|org|ly|gl|co)$/;
// The website's name without www, or null if it cannot be a startup's own public website.
export function host(url) {
  if (!URL.canParse(url ?? '')) return null;
  const u = new URL(url), h = u.hostname.replace(/^www\./, '');
  return /^https?:$/.test(u.protocol) && !u.username && !u.port && /\.[a-z][a-z0-9-]+$/.test(h) && !/\.(local|internal|localhost)$/.test(h) && !SHARED.test(h) ? h : null;
}
export const nameKey = (s) => s.normalize('NFKD').toLowerCase().split(/\s[|–—-]\s|:\s/)[0].replace(/\b(inc|corp|corporation|ph|philippines)\b\.?/g, '').replace(/[^\p{L}\p{N}]/gu, '');

// Without the tags that say which site a visitor came from.
export const clean = (url) => { const u = new URL(url); for (const k of [...u.searchParams.keys()]) if (/^(utm_|ref$|fbclid)/.test(k)) u.searchParams.delete(k); return u.href; };

const NOT_STARTUPS = /investor|venture|private equity|incubator|accelerator|funding/i;
export const fromDatabase = (rows) => rows.filter((s) => !NOT_STARTUPS.test(s.category?.name ?? '') && (!s.location?.country || /^(ph|philippines)$/i.test(s.location.country)))
  .map((s) => ({ name: s.name, url: s.website_url, from: 'StartupDatabase.ph', profile: s.profile_url, added: s.date_added ?? '', place: [s.location?.city, s.location?.region, s.location?.country].filter(Boolean).join(', '), about: [...new Set([s.tagline, s.description, s.summary].filter(Boolean))].join('\n').slice(0, 1200) }));

// Each source gives { name, url, from }. Foxmont, IdeaSpace and Launchgarage are missing because their pages have no links to the startups.
export const SOURCES = {
  // Free public API, no key: https://startupdatabase.ph/developers
  'StartupDatabase.ph': async () => {
    const rows = [];
    for (let at = 0; at !== null && at < 5000;) { const d = await (await load(`https://startupdatabase.ph/api/v1/startups?limit=100&offset=${at}`)).json(); rows.push(...d.data); at = d.pagination.next_offset; }
    return fromDatabase(rows);
  },
  'Y Combinator': async () => (await (await load('https://yc-oss.github.io/api/companies/all.json')).json())
    .filter((c) => c.status === 'Active' && /Philippines/.test((c.all_locations ?? '').split(';')[0]))
    .map((c) => ({ name: c.name, url: c.website, from: 'Y Combinator', place: c.all_locations, about: `${c.one_liner ?? ''}\n${c.long_description ?? ''}`.slice(0, 1200) })),
  // Lists companies from several countries, so many are turned down later.
  Kickstart: async () => {
    if (refusesAI(await (await load('https://kickstart.ph/robots.txt')).text())) throw new Error('kickstart.ph asks AI to stay away');
    const page = await (await load('https://kickstart.ph/companies')).text();
    return [...new Set([...page.matchAll(/<a\b[^>]*\bhref="(https?:\/\/[^"]+)"/g)].map((m) => m[1]))].filter((u) => host(u) && !/kickstart\.ph$/.test(host(u))).map((url) => ({ name: host(url), url, from: 'Kickstart' }));
  },
};

// What is not listed, not turned down before, and has a website of its own. One of each, likeliest first.
export function fresh(found, { hosts, names }) {
  const seen = new Set(), PH = /philippin|filipin|pinoy|manila|cebu|davao|\bph\b/i;
  const rank = (s) => (s.from === 'news' ? 4 : 0) + (s.from === 'Y Combinator' ? 2 : 0) + (PH.test([s.name, s.place, s.about].join(' ')) || /\.ph$/.test(host(s.url)) ? 1 : 0);
  return found.filter((s) => { const h = host(s.url), n = nameKey(s.name ?? ''); if (!h || !n || hosts.has(h) || names.has(n) || seen.has(h) || seen.has(n)) return false; seen.add(h); seen.add(n); return true; }).map((s) => ({ ...s, url: clean(s.url) }))
    .sort((a, b) => rank(b) - rank(a) || (b.added ?? '').localeCompare(a.added ?? ''));
}

const PARKED = /(domain( name)?|website) (is|may be) (for sale|available)|buy this domain|this domain has expired|domain (is )?parked|hugedomains|sedoparking|account (has been )?suspended|website is no longer available|service (has been )?discontinued/i;
const base = (h) => h.split('.').slice(/\.(com|net|org|gov|edu|co)\.[a-z]{2}$/.test(h) ? -3 : -2).join('.');

// Opens a website. `problem` is null when it works or only refuses robots.
export async function visit(url, fetcher = get) {
  let r, html;
  try { r = await fetcher(url); html = (await r.text()).slice(0, 2_000_000); } catch (e) {
    const c = String(e.cause?.code ?? e.name);
    // The server leaves out part of its certificate chain. Browsers often repair that, so this says nothing about visitors.
    if (/ISSUER_CERT|VERIFY_LEAF/.test(c)) return { problem: null, refused: true, unsure: true };
    return { problem: /ENOTFOUND/.test(c) ? 'the web address no longer exists' : /CERT|SSL|TLS|SELF_SIGNED/.test(c) ? 'its security certificate is broken' : `it did not answer (${c})` };
  }
  const to = host(r.url), text = plain(html);
  if ([401, 403, 405, 406, 429, 451, 503, 999].includes(r.status)) return { problem: null, refused: true };
  if (!r.ok) return { problem: `it answered with error ${r.status}` };
  if (PARKED.test(html.match(/<title[^>]*>([^<]*)/i)?.[1] ?? '') || (text.length < 1500 && PARKED.test(text))) return { problem: 'the page says it is for sale, expired, suspended or discontinued' };
  if (base(new URL(r.url).hostname.replace(/^www\./, '')) !== base(new URL(url).hostname.replace(/^www\./, ''))) return { problem: `it now leads to ${to ?? new URL(r.url).hostname}`, moved: r.url };
  const meta = [...html.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]).filter((m) => /(name|property)=["'](og:)?description["']/i.test(m)).map((m) => plain(m.match(/content=("([^"]*)"|'([^']*)')/i)?.slice(2).find(Boolean) ?? ''));
  return { problem: null, url: r.url, text: [...new Set([plain(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? ''), ...meta, text])].filter(Boolean).join('\n').slice(0, 2500) };
}

// The website's own words, unless it asks AI crawlers to stay away.
export async function readSite(url, fetcher = get) {
  try { const r = await fetcher(new URL('/robots.txt', url).href); if (r.ok && refusesAI(await r.text())) return { problem: null, refused: true }; } catch { /* visit() says what is wrong */ }
  return visit(url, fetcher);
}

export async function each(list, n, f) { const out = [], todo = [...list.entries()]; await Promise.all(Array.from({ length: n }, async () => { for (let t; (t = todo.shift());) out[t[0]] = await f(t[1]); })); return out; }

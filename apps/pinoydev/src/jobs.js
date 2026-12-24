// Open jobs at the startups listed here, read from each startup's own careers page or hiring tool.
// Philippine jobs only: a job abroad is left out even when the startup is on the list.
// Each source below was checked by hand to belong to that startup. Never guess one from a name: "maya" on Lever is a San Francisco company.
import { open } from './db.js';

export const SOURCES = [ // [startup slug, reader, address or account]
  ['coins-ph', 'lever', 'coins'],
  ['hive-health', 'ashby', 'hivehealth'],
  ['zed', 'ashby', 'zedfinancial'],
  ['clouted', 'ashby', 'clouted'],
  ['kumu', 'bamboo', 'kumu'],
  ['etaily', 'jazz', 'etaily'],
  ['angkas', 'workable', '2RavoVnPLSnzAig9i8UV2c'],
  ['cloudeats', 'manatal', 'https://www.careers-page.com/cloudeats'],
  ['billease', 'manatal', 'https://billease.careers-page.com/'],
  ['gorocky', 'site', { url: 'https://gorocky.ph/careers', link: /^\/careers\/[^/]+$/, details: true }],
  ['shoppable', 'site', { url: 'https://shoppable.ph/careers/', link: /^\/jobs\/[^/]+\/$/, details: true }],
  ['tonik', 'site', { url: 'https://tonikbank.com/careers', link: /^\/careers\/[^/]+$/ }],
  ['skyro', 'site', { url: 'https://www.skyro.ph/career-and-culture', link: /^\/career-and-culture\/vacancy\/[^/]+$/ }],
  ['investagrams', 'site', { url: 'https://careers.investagrams.com/', link: /^\/Careers\/[^/]+$/, place: 'Makati' }],
];

const DAY = 864e5, HOUR = 36e5, OLDEST = 365 * DAY; // a post older than a year is probably forgotten
const CITIES = [['Makati', /makati/i], ['Taguig', /taguig|\bbgc\b|bonifacio/i], ['Pasig', /pasig|ortigas/i], ['Quezon City', /quezon city|\bqc\b/i], ['Mandaluyong', /mandaluyong/i], ['Cebu', /cebu/i], ['Davao', /davao/i], ['Iloilo', /iloilo/i], ['Pampanga', /pampanga|(?<!los )angeles|clark (freeport|global)/i], ['Laguna', /laguna|biñan|binan|calamba|santa rosa/i], ['Cavite', /cavite/i], ['Bulacan', /bulacan/i], ['Batangas', /batangas/i], ['Metro Manila', /manila|\bncr\b|parañaque|paranaque|pasay|marikina|muntinlupa|caloocan|valenzuela|las piñas/i]];
const PH = /philippines|visayas|mindanao|luzon|bohol/i;
const names = new Intl.DisplayNames('en', { type: 'region' }), ABROAD = new Set(['usa', 'us', 'uk', 'uae', 'sar', 'hong kong', 'california', 'new york']);
for (let a = 65; a < 91; a++) for (let b = 65; b < 91; b++) { const c = String.fromCharCode(a, b), n = names.of(c); if (n !== c && c !== 'PH') ABROAD.add(n.toLowerCase()); }
// A place that ends in another country is abroad, whatever the city is called: there is a Santa Rosa in California.
export const inPH = (place = '') => !ABROAD.has(place.split(',').at(-1).trim().toLowerCase()) && (PH.test(place) || CITIES.some(([, re]) => re.test(place)));
export const cityOf = (place, title = '') => (CITIES.find(([, re]) => re.test(place ?? '')) ?? CITIES.find(([, re]) => re.test(title)))?.[0] ?? null;
export const JOB_CITIES = CITIES.map(([c]) => c);

// Kind of work, from the job title. The first match wins.
const FIELDS = [['Internships', /\bintern(ship)?s?\b|trainee/i], ['Health care', /nurse|medical|clinic|pharmac|physician|doctor|teleconsult/i], ['Legal and risk', /legal|counsel|complian|\baml\b|\bkyc\b|fraud|risk|audit|privacy/i], ['Data', /\bdata\b|analytics|machine learning|actuar|business intelligence/i],
  ['Engineering', /engineer|developer|devops|software|\bqa\b|quality assurance|\bsre\b|architect|security|\bit\b|technical|systems? admin|programmer/i], ['Design', /design|\bux\b|\bui\b|creative|video|artist|animator/i], ['Product', /product|project manage|program manage|scrum/i],
  ['Marketing', /market|social media|content|brand|\bseo\b|communications|community|influencer|live host|media/i], ['People', /human resource|\bhr\b|recruit|talent|people/i], ['Sales', /account(s)? (manager|executive)|sales/i], ['Finance', /financ|account(ant|ing|s)|billing|collection|treasury|tax|payroll|bookkeep|credit|underwrit/i],
  ['Sales', /sales|account (manager|executive)|business development|partnership|growth|merchant/i], ['Customer support', /customer|support|service associate|contact center|dispute/i], ['Operations', /./]];
export const fieldOf = (title) => FIELDS.find(([, re]) => re.test(title))[0];
export const JOB_FIELDS = [...new Set(FIELDS.map(([f]) => f))].sort();

const UA = 'Mozilla/5.0 (compatible; JobsReader/1.0)';
async function read(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(20_000), headers: { 'user-agent': UA } });
  if (!r.ok) throw new Error(`${new URL(url).hostname} answered ${r.status}`);
  const t = await r.text(); if (t.length > 8e6) throw new Error('Page too large'); return t;
}
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—' };
const text = (s) => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (all, e) => e[0] !== '#' ? NAMED[e.toLowerCase()] ?? all : String.fromCodePoint(Math.min(0x10ffff, /^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1)) || 32)).replace(/\s+/g, ' ').trim();
const list = (x) => { if (!Array.isArray(x)) throw new Error('The feed changed its layout'); return x; };
const KINDS = [['Internship', /intern/i], ['Part-time', /part/i], ['Contract', /contract|temporary|project|freelance/i], ['Full-time', /full|permanent|regular|probation/i]];
const kindOf = (s) => KINDS.find(([, re]) => re.test(s ?? ''))?.[0] ?? null;
// The JobPosting data many careers pages carry for search engines.
export function posting(html) {
  for (const [, raw] of html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) try {
    const j = JSON.parse(raw), p = [j, j['@graph']].flat(2).find((x) => x?.['@type'] === 'JobPosting');
    if (p) { const a = [p.jobLocation].flat()[0]?.address; return { title: text(p.title), place: typeof a === 'string' ? a : a && [a.addressLocality, a.addressCountry === 'PH' ? 'Philippines' : a.addressCountry?.name ?? a.addressCountry].filter(Boolean).join(', '), posted: p.datePosted, until: p.validThrough, kind: [p.employmentType].flat().join(' '), remote: p.jobLocationType === 'TELECOMMUTE' }; }
  } catch {}
  return null;
}
// Links to single jobs, each with the HTML that follows it, up to the next link to another job.
export function links(html, base, match) {
  const found = new Map(), all = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].flatMap((m) => {
    const href = text(m[1].match(/href\s*=\s*["']([^"']+)/i)?.[1]); if (!URL.canParse(href, base)) return [];
    const u = new URL(href, base); u.hash = ''; return u.host === new URL(base).host && match.test(u.pathname) ? [{ url: u.href, at: m.index, tag: m[1], inner: m[2] }] : [];
  });
  all.forEach((a, i) => { if (!found.has(a.url)) found.set(a.url, { ...a, after: html.slice(a.at, all.slice(i + 1).find((b) => b.url !== a.url)?.at ?? a.at + 4000) }); });
  return [...found.values()];
}

export const READERS = {
  async lever(id, get) {
    return list(JSON.parse(await get(`https://api.lever.co/v0/postings/${id}?mode=json`))).map((j) => {
      const all = [j.categories?.location, ...(j.categories?.allLocations ?? [])].filter(Boolean), here = all.find(inPH);
      return { title: j.text, url: j.hostedUrl, place: here ?? (j.country === 'PH' ? 'Philippines' : all[0]), remote: j.workplaceType === 'remote', kind: j.categories?.commitment, posted: j.createdAt };
    });
  },
  async ashby(id, get) {
    return list(JSON.parse(await get(`https://api.ashbyhq.com/posting-api/job-board/${id}`)).jobs).filter((j) => j.isListed !== false).map((j) => {
      const all = [j, ...(j.secondaryLocations ?? [])].map((l) => { const a = l.address?.postalAddress; return a ? [a.addressLocality ?? a.addressRegion, a.addressCountry].filter(Boolean).join(', ') : l.location; });
      return { title: j.title, url: j.jobUrl, place: all.find(inPH) ?? all[0], remote: j.workplaceType === 'Remote', kind: j.employmentType, posted: j.publishedAt };
    });
  },
  async bamboo(id, get) {
    return list(JSON.parse(await get(`https://${id}.bamboohr.com/careers/list`)).result).map((j) => ({ title: j.jobOpeningName, url: `https://${id}.bamboohr.com/careers/${j.id}`,
      place: [j.location?.city ?? j.atsLocation?.city, j.location?.state ?? j.atsLocation?.province, j.atsLocation?.country].filter(Boolean).join(', '), remote: j.locationType === '1', kind: j.employmentStatusLabel }));
  },
  async jazz(id, get) {
    const url = `https://${id}.applytojob.com/apply`, html = await get(url);
    return links(html, url, /^\/apply\/\w+\/[^/]+$/).map((a) => { const place = text(a.after.match(/fa-map-marker'?"?>\s*<\/i>([^<]*)/)?.[1]); return { title: text(a.inner), url: a.url, place: /^remote$/i.test(place) ? 'Philippines' : place, remote: /remote/i.test(place) }; });
  },
  async workable(id, get) {
    const out = [];
    for (let next = '', n = 0; next != null && n < 10; n++) {
      const j = JSON.parse(await get(`https://jobs.workable.com/api/v1/companies/${id}${next && `?pageToken=${encodeURIComponent(next)}`}`));
      out.push(...list(j.jobs).map((x) => ({ title: x.title, url: x.url, place: (x.locations ?? []).find(inPH) ?? x.locations?.[0], remote: x.workplace === 'remote', kind: x.employmentType, posted: x.created })));
      next = j.nextPageToken || null;
    }
    return out;
  },
  async manatal(url, get) {
    const out = new Map();
    for (let p = 1; p <= 10; p++) {
      const html = await get(p > 1 ? `${url}?page=${p}` : url), was = out.size;
      for (const a of links(html, url, /\/jobs?\/[\w-]+$/)) if (!out.has(a.url)) out.set(a.url, { title: text(a.tag.match(/data-job-title="([^"]*)"/)?.[1] ?? a.inner), url: a.url, place: text(a.after.match(/fa-map-marker-alt"\s*>\s*<\/i>([^<]*)/)?.[1]) || 'Philippines' });
      if (out.size === was || !html.includes(`page=${p + 1}`)) break;
    }
    return [...out.values()];
  },
  async site({ url, link, details, place = 'Philippines' }, get) {
    const out = [];
    for (const a of links(await get(url), url, link).slice(0, 60)) {
      const d = details ? posting(await get(a.url)) : null; if (details && !d) continue;
      out.push({ place, title: text(a.tag.match(/aria-label="View (.+?) vacancy"/)?.[1] ?? a.inner).replace(/\s+(Explore|More Details)$/, ''), ...Object.fromEntries(Object.entries(d ?? {}).filter(([, v]) => v)), url: a.url });
    }
    return out;
  },
};

// Not a job: an open invitation to send a resume.
const NOT_A_JOB = /general (application|opportunity)|talent (network|pool|community)|open application/i;
const abroadIn = (title) => [...ABROAD].some((c) => c.length > 3 && new RegExp(`(?<![\\p{L}])${c.replace(/[^\p{L}\s]/gu, '.')}(?![\\p{L}])`, 'iu').test(title));

// What a reader returned, cleaned: Philippine jobs, still open, one of each.
export function tidy(raw, now = Date.now()) {
  const seen = new Set();
  return raw.flatMap((j) => {
    const title = text(j.title).slice(0, 140), place = text(j.place).slice(0, 100), at = j.posted ? +new Date(j.posted) : NaN, posted = at <= now + DAY ? new Date(at).toISOString() : null;
    const key = `${title}|${place}`.toLowerCase();
    if (!title || NOT_A_JOB.test(title) || (/^philippines$/i.test(place) && abroadIn(title)) || !URL.canParse(j.url) || new URL(j.url).protocol !== 'https:' || !inPH(place) || (posted && now - at > OLDEST) || (j.until && +new Date(j.until) < now) || seen.has(key)) return [];
    seen.add(key);
    return [{ title, url: j.url, place: place.replace(/,\s*(Philippines|PH)$/i, ''), city: cityOf(place, title), remote: j.remote ? 1 : 0, kind: kindOf(j.kind), field: fieldOf(title), posted }];
  });
}

export async function sync(db, [slug, reader, where], get = read) {
  const s = await db.one("SELECT id FROM startups WHERE slug = ? AND status = 'live'", slug); if (!s) return null;
  const now = new Date().toISOString(), before = await db.one('SELECT ok FROM job_sources WHERE slug = ?', slug);
  const note = (ok, result) => db.run('INSERT INTO job_sources VALUES (?,?,?,?) ON CONFLICT (slug) DO UPDATE SET checked = excluded.checked, ok = COALESCE(excluded.ok, job_sources.ok), result = excluded.result', slug, now, ok, result);
  try {
    const raw = await READERS[reader](where, get);
    // An empty page is more often a redesign than a hiring freeze, so it counts as a failure. Unseen jobs then drop out after four days.
    if (!raw.length) throw new Error('No jobs found on the page');
    const jobs = tidy(raw);
    await db.tx(async (t) => {
      for (const j of jobs) await t.run(`INSERT INTO jobs (startup_id, source, url, title, place, city, remote, kind, field, posted, rank, seen, status) VALUES (?,'feed',?,?,?,?,?,?,?,?,?,?,'live')
        ON CONFLICT (url) DO UPDATE SET startup_id = excluded.startup_id, title = excluded.title, place = excluded.place, city = excluded.city, remote = excluded.remote, kind = excluded.kind, field = excluded.field, posted = excluded.posted, seen = excluded.seen`,
        // Undated jobs found on the first visit may be old, so they sort below fresh ones.
        s.id, j.url, j.title, j.place, j.city, j.remote, j.kind, j.field, j.posted, j.posted ?? (before?.ok ? now : new Date(Date.now() - 30 * DAY).toISOString()), now);
      await t.run("DELETE FROM jobs WHERE startup_id = ? AND source = 'feed' AND seen < ?", s.id, now);
    });
    await note(now, `${jobs.length} in the Philippines, ${raw.length} in all`); return jobs.length;
  } catch (e) { await note(null, `Failed: ${e.message}`.slice(0, 200)); return null; }
}

export async function syncAll(db, { all = false, get } = {}) {
  const last = new Map((await db.all('SELECT * FROM job_sources')).map((r) => [r.slug, r])), age = (t) => t ? Date.now() - new Date(t) : Infinity;
  const due = SOURCES.filter(([slug]) => { const r = last.get(slug); return all || (age(r?.ok) > 12 * HOUR && age(r?.checked) > 3 * HOUR); });
  await Promise.all(due.map((s) => sync(db, s, get)));
  await db.run("DELETE FROM jobs WHERE source = 'feed' AND seen < ?", new Date(Date.now() - 4 * DAY).toISOString());
  // Founder posts, with the poster's email, are removed a month after they end.
  await db.run("DELETE FROM jobs WHERE source = 'founder' AND expires < ?", new Date(Date.now() - 30 * DAY).toISOString());
  return due.length;
}

export function scheduleJobs(db) {
  let busy = false;
  const tick = async () => { if (busy) return; busy = true; try { await syncAll(db); } catch (e) { console.error('Jobs update:', e.message); } finally { busy = false; } };
  tick(); return setInterval(tick, 30 * 60_000);
}

if (import.meta.filename === process.argv[1]) {
  const db = await open(); await syncAll(db, { all: true });
  for (const r of await db.all('SELECT * FROM job_sources ORDER BY slug')) console.log(`${r.slug}: ${r.result}`);
  await db.close();
}

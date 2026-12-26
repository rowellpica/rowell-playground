// Adds articles from the JSON made by the pinoydev-news skill. Uploading a file twice changes nothing.
import { freeSlug, slugify } from './db.js';
import { host, nameKey } from './startups.js';
import { place, fillPlaces } from './places.js';
import { CATEGORIES } from './views.js';

const words = (t) => new Set(t.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter((w) => w.length > 2 && !/^(the|and|for|with|from|its|has|new|philippine|philippines|startups?)$/.test(w)));
// Two titles about the same event usually share most of their words.
export function sameStory(a, b) {
  const x = words(a), y = words(b), shared = [...x].filter((w) => y.has(w)).length;
  return shared >= 3 && shared / Math.min(x.size, y.size) >= 0.7;
}

const fail = (m) => Object.assign(new Error(m), { expected: true });
const text = (v, max) => typeof v === 'string' && v.trim() && v.length <= max ? v.trim() : null;

export async function importNews(db, data, { publish = true } = {}) {
  if (data?.format !== 'pinoydev-news' || data.version !== 1 || !Array.isArray(data.articles)) throw fail('This file was not made by the pinoydev-news skill.');
  if (data.articles.length > 100) throw fail('A file can hold up to 100 articles.');
  const rows = data.articles.map((a, n) => {
    const row = { kind: a?.feature === true ? 'feature' : 'summary', title: text(a?.title, 160), summary: text(a?.summary, 400), body: Array.isArray(a?.paragraphs) && a.paragraphs.length && a.paragraphs.every((p) => text(p, 3000)) ? a.paragraphs.map((p) => p.trim()).join('\n\n') : null,
      sources: Array.isArray(a?.sources) ? a.sources.map((s) => ({ name: text(s?.name, 80), title: text(s?.title, 400), url: URL.canParse(s?.url) && /^https?:$/.test(new URL(s.url).protocol) ? new URL(s.url).href : null, published: isNaN(new Date(s?.published ?? NaN)) ? null : new Date(s.published).toISOString() })) : [] };
    if (!row.title || !row.summary || !row.body || !row.sources.length || row.sources.some((s) => !s.name || !s.title || !s.url || !s.published)) throw fail(`Article ${n + 1} is missing something or is too long. Nothing was added.`);
    return row;
  });

  return db.tx(async (t) => {
    const titles = await t.all('SELECT title, created FROM articles'), near = (x, day) => Math.abs(new Date(x.created) - new Date(day)) < 30 * 864e5;
    const added = [], skipped = [];
    for (const a of rows) {
      // Dated by its newest report, so older stories do not appear as today's news. Features are dated when added.
      const created = a.kind === 'feature' ? new Date().toISOString() : new Date(Math.min(Date.now(), Math.max(...a.sources.map((s) => +new Date(s.published))))).toISOString();
      let used = false; for (const s of a.sources) used ||= !!(await t.one("SELECT 1 FROM items WHERE url = ? AND state = 'used'", s.url));
      const match = titles.find((x) => near(x, created) && sameStory(x.title, a.title))?.title;
      const why = used ? 'The site already used this report' : match ? `Looks the same as "${match}"` : null;
      if (why) { skipped.push({ title: a.title, why }); continue; }
      const slug = await freeSlug(t, 'articles', a.title);
      const { id } = await t.one("INSERT INTO articles (slug, title, summary, body, kind, status, created) VALUES (?,?,?,?,?,?,?) RETURNING id", slug, a.title, a.summary, a.body, a.kind, publish ? 'live' : 'draft', created);
      for (const s of a.sources) await t.run("INSERT INTO items (url, source, title, text, published, state, article_id) VALUES (?,?,?,'',?,'used',?) ON CONFLICT (url) DO UPDATE SET state = 'used', text = '', article_id = excluded.article_id", s.url, s.name, s.title, s.published, id);
      titles.push({ title: a.title, created }); added.push({ title: a.title, slug, live: publish });
    }
    return { added, skipped };
  });
}

// Sets where startups are based: [{ slug, city, province }]. What a founder wrote is kept, unless `all` is set.
export async function setPlaces(db, rows, { all = false } = {}) {
  const bad = rows.filter((r) => !place(r.city, r.province)); if (bad.length) throw fail(`Not in the list of places: ${bad.map((r) => `${r.slug} (${r.city}, ${r.province})`).join('; ')}`);
  return db.tx(async (t) => {
    let changed = 0; const missing = [];
    for (const r of rows) {
      const s = await t.one('SELECT id, source, city FROM startups WHERE slug = ?', r.slug), p = place(r.city, r.province);
      if (!s) { missing.push(r.slug); continue; }
      if (s.source === 'founder' && s.city && !all) continue;
      changed += await t.run('UPDATE startups SET city = ?, province = ?, region = ?, island = ? WHERE id = ?', p.city, p.province, p.region, p.island, s.id);
    }
    return { changed, missing };
  });
}

// One startup from a pinoydev-startups file, checked.
export function startupRow(s) {
  const optional = (k, max) => { if (s[k] == null || s[k] === '') return null; const v = text(s[k], max); if (!v) throw fail(`${k} must be text of up to ${max} characters`); return v; };
  const row = { name: text(s?.name, 60), tagline: text(s?.tagline, 100), story: text(s?.story, 1500), url: host(s?.url) && new URL(s.url).href, category: s?.category, city: optional('city', 60), province: optional('province', 60), founders: optional('founders', 160), founded: s?.founded ?? null };
  if (!row.name) throw fail('name must be 1 to 60 characters');
  if (!row.tagline) throw fail('tagline must be 1 to 100 characters');
  if (!row.story) throw fail('story must be 1 to 1500 characters');
  if (!row.url) throw fail('url must be the startup\'s own website');
  if (!CATEGORIES.includes(row.category)) throw fail(`category must be one of: ${CATEGORIES.join(', ')}`);
  if (row.founded !== null && !(Number.isInteger(row.founded) && row.founded >= 1950 && row.founded <= new Date().getFullYear())) throw fail('founded must be a year');
  return row;
}

// Adds startups found by the pinoydev-refresh skill. They wait in /admin unless `publish` is set.
// Each website is taken once only, so one deleted in /admin does not come back.
export async function importStartups(db, data, { publish = false } = {}) {
  if (data?.format !== 'pinoydev-startups' || data.version !== 1 || !Array.isArray(data.startups)) throw fail('This file was not made by scripts/startups-pack.js.');
  if (data.startups.length > 500) throw fail('A file can hold up to 500 startups.');
  const rows = data.startups.map(startupRow);
  return db.tx(async (t) => {
    const have = await t.all('SELECT name, url FROM startups'), hosts = new Set(have.map((s) => host(s.url))), names = new Set(have.map((s) => nameKey(s.name))), added = [], skipped = [];
    for (const s of rows) {
      const h = host(s.url), known = hosts.has(h) || names.has(nameKey(s.name)) || await t.one('SELECT 1 FROM seeded WHERE key = ?', `startup ${slugify(s.name)}`);
      if (known || !(await t.run('INSERT INTO seeded VALUES (?) ON CONFLICT DO NOTHING', `found ${h}`))) { skipped.push({ name: s.name, why: known ? 'Already listed, waiting or removed' : 'Sent before' }); continue; }
      await t.run("INSERT INTO startups (slug, name, tagline, url, category, city, founders, founded, story, source, status, created) VALUES (?,?,?,?,?,?,?,?,?,'pinoydev',?,?)", await freeSlug(t, 'startups', s.name), s.name, s.tagline, s.url, s.category, [s.city, s.province].filter(Boolean).join(', ') || null, s.founders, s.founded, s.story, publish ? 'live' : 'pending', new Date().toISOString());
      hosts.add(h); names.add(nameKey(s.name)); added.push({ name: s.name });
    }
    await fillPlaces(t);
    return { added, skipped };
  });
}

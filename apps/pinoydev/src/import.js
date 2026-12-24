// Adds articles from the JSON made by the pinoydev-news skill. Uploading a file twice changes nothing.
import { freeSlug } from './db.js';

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

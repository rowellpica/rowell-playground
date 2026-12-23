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

export function importNews(db, data, { publish = true } = {}) {
  if (data?.format !== 'pinoydev-news' || data.version !== 1 || !Array.isArray(data.articles)) throw fail('This file was not made by the pinoydev-news skill.');
  if (data.articles.length > 100) throw fail('A file can hold up to 100 articles.');
  const rows = data.articles.map((a, n) => {
    const row = { title: text(a?.title, 160), summary: text(a?.summary, 400), body: Array.isArray(a?.paragraphs) && a.paragraphs.length && a.paragraphs.every((p) => text(p, 3000)) ? a.paragraphs.map((p) => p.trim()).join('\n\n') : null,
      sources: Array.isArray(a?.sources) ? a.sources.map((s) => ({ name: text(s?.name, 80), title: text(s?.title, 400), url: URL.canParse(s?.url) && /^https?:$/.test(new URL(s.url).protocol) ? new URL(s.url).href : null, published: isNaN(new Date(s?.published ?? NaN)) ? null : new Date(s.published).toISOString() })) : [] };
    if (!row.title || !row.summary || !row.body || !row.sources.length || row.sources.some((s) => !s.name || !s.title || !s.url || !s.published)) throw fail(`Article ${n + 1} is missing something or is too long. Nothing was added.`);
    return row;
  });

  const seen = db.prepare("SELECT 1 FROM items WHERE url = ? AND state = 'used'");
  const titles = db.prepare('SELECT title, created FROM articles').all(), near = (t, day) => Math.abs(new Date(t.created) - new Date(day)) < 30 * 864e5;
  const added = [], skipped = [];
  db.exec('BEGIN IMMEDIATE');
  try {
    for (const a of rows) {
      // Dated by its newest report, so older stories do not appear as today's news.
      const created = new Date(Math.min(Date.now(), Math.max(...a.sources.map((s) => +new Date(s.published))))).toISOString();
      const match = titles.find((t) => near(t, created) && sameStory(t.title, a.title))?.title;
      const why = a.sources.some((s) => seen.get(s.url)) ? 'The site already used this report' : match ? `Looks the same as "${match}"` : null;
      if (why) { skipped.push({ title: a.title, why }); continue; }
      const slug = freeSlug(db, 'articles', a.title);
      const { lastInsertRowid: id } = db.prepare("INSERT INTO articles (slug, title, summary, body, kind, status, created) VALUES (?,?,?,?,'summary',?,?)").run(slug, a.title, a.summary, a.body, publish ? 'live' : 'draft', created);
      for (const s of a.sources) db.prepare("INSERT INTO items (url, source, title, text, published, state, article_id) VALUES (?,?,?,'',?,'used',?) ON CONFLICT(url) DO UPDATE SET state = 'used', text = '', article_id = excluded.article_id").run(s.url, s.name, s.title, s.published, id);
      titles.push({ title: a.title, created }); added.push({ title: a.title, slug, live: publish });
    }
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
  return { added, skipped };
}

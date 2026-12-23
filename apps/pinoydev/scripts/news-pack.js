// Step 3 of the pinoydev-news skill: checks news/draft.json and turns it into the file to upload.
import { readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { strayNumbers, longestCopy } from '../src/news.js';
import { sameStory } from '../src/import.js';

const dir = new URL('../news/', import.meta.url), at = (f) => new URL(f, dir);
const read = (f) => JSON.parse(readFileSync(at(f), 'utf8'));
const { candidates, already_covered: covered } = read('candidates.json'), draft = read('draft.json').articles;
const byId = new Map(candidates.map((c) => [c.id, c])), problems = [], used = new Set(), titles = [...covered];

const articles = draft.map((a, n) => {
  const bad = (m) => problems.push(`Article ${n + 1} (${a.title}): ${m}`);
  const src = (a.source_ids ?? []).map((id) => byId.get(id));
  if (!src.length || src.includes(undefined)) { bad('source_ids must be ids from candidates.json'); return; }
  for (const s of src) { if (used.has(s.id)) bad(`report ${s.id} is used twice`); used.add(s.id); }
  if (!a.title || a.title.length > 90) bad('title must be 1 to 90 characters');
  if (!a.summary || a.summary.length > 200) bad('summary must be 1 to 200 characters');
  if (!Array.isArray(a.paragraphs) || !a.paragraphs.length || a.paragraphs.some((p) => typeof p !== 'string' || !p.trim())) { bad('paragraphs must be a list of text'); return; }
  const same = titles.find((t) => sameStory(t, a.title ?? '')); if (same) bad(`looks the same as "${same}"`); titles.push(a.title ?? '');
  const all = [a.title, a.summary, ...a.paragraphs].join('\n'), stray = strayNumbers(all, src.map((s) => `${s.title}\n${s.text}\n${s.published}`).join('\n'));
  if (stray.length) bad(`numbers not in the reports: ${stray.join(', ')}`);
  const copied = Math.max(...src.map((s) => longestCopy(all, s.text))); if (copied > 14) bad(`copies ${copied} words in a row from a report`);
  if (!src.some((s) => a.paragraphs.join(' ').includes(s.source))) bad(`name the source in the text (${src.map((s) => s.source).join(', ')})`);
  return { title: a.title, summary: a.summary, paragraphs: a.paragraphs, sources: src.map((s) => ({ name: s.source, title: s.title, url: s.url, published: s.published })) };
});
if (problems.length) { console.error('Fix these in news/draft.json, then run this again:\n- ' + problems.join('\n- ')); process.exit(1); }

const now = new Date(), day = new Date(+now + 8 * 36e5).toISOString().slice(0, 10);
if (articles.length) {
  let name = `pinoydev-news-${day}.json`; for (let n = 2; existsSync(at(name)); n++) name = `pinoydev-news-${day}-${n}.json`;
  writeFileSync(at(name), JSON.stringify({ format: 'pinoydev-news', version: 1, created: now.toISOString(), articles }, null, 2));
  console.log(`${articles.length} articles ready to upload: ${fileURLToPath(at(name))}`);
} else console.log('No stories worth publishing this time, so there is no file to upload.');

// Remember every story looked at, chosen or not, so the next run starts from what is new.
const seen = existsSync(at('seen.json')) ? read('seen.json') : { urls: {}, titles: [] };
for (const c of candidates) seen.urls[c.url] = day;
for (const [u, d] of Object.entries(seen.urls)) if (now - new Date(d) > 60 * 864e5) delete seen.urls[u];
seen.titles = [...seen.titles, ...articles.map((a) => a.title)].slice(-200);
writeFileSync(at('seen.json'), JSON.stringify(seen, null, 1));
rmSync(at('draft.json')); rmSync(at('candidates.json'));

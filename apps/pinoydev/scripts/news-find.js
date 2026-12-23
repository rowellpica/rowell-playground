// Step 1 of the pinoydev-news skill: saves on-topic stories that have not been handled before to news/candidates.json.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fetchStories } from '../src/news.js';

const dir = new URL('../news/', import.meta.url); mkdirSync(dir, { recursive: true });
const read = (f, or) => existsSync(new URL(f, dir)) ? JSON.parse(readFileSync(new URL(f, dir), 'utf8')) : or;
const site = process.env.SITE || read('config.json', {}).site || 'http://localhost:3000';
const seen = read('seen.json', { urls: {}, titles: [] });

let known = { urls: [], titles: [] };
try {
  const r = await fetch(new URL('/known.json', site), { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`status ${r.status}`);
  known = await r.json(); console.log(`Checked against ${site}: ${known.urls.length} reports already used.`);
} catch (e) { console.log(`WARNING: could not reach ${site} (${e.cause?.code ?? e.message}). Using only the history in news/seen.json; the site still checks on upload.`); }

const old = new Set([...known.urls, ...Object.keys(seen.urls)]);
const stories = (await fetchStories(console.log, { days: Number(process.env.DAYS) || 4 })).filter((s) => s.ai);
const fresh = stories.filter((s) => !old.has(s.url)).map(({ ai, ...s }, n) => ({ id: n + 1, ...s }));
writeFileSync(new URL('candidates.json', dir), JSON.stringify({ already_covered: [...new Set([...known.titles, ...seen.titles.slice(-60)])], candidates: fresh }, null, 1));
console.log(`\n${fresh.length} new, ${stories.length - fresh.length} seen before. Saved news/candidates.json`);
for (const s of fresh) console.log(`  ${s.id}. [${s.source}, ${s.text.length} characters] ${s.title}`);

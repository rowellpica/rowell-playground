// Checks news/startups-draft.json and turns it into the file for: node scripts/live.js startups FILE
import { readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { strayNumbers, longestCopy } from '../src/news.js';
import { startupRow } from '../src/import.js';
import { host } from '../src/startups.js';

const at = (f) => new URL(`../news/${f}`, import.meta.url), read = (f) => JSON.parse(readFileSync(at(f), 'utf8'));
const { candidates } = read('startups-candidates.json'), { startups = [], skip = [] } = read('startups-draft.json');
const byId = new Map(candidates.map((c) => [c.id, c])), problems = [], count = new Map();
for (const s of [...startups, ...skip]) count.set(s.id, (count.get(s.id) ?? 0) + 1);
for (const c of candidates) if (count.get(c.id) !== 1) problems.push(`${c.id}. ${c.name}: must be in either "startups" or "skip", once`);
for (const s of skip) if (!s.why) problems.push(`Skipped ${s.id}: say why`);

const rows = startups.flatMap((s) => {
  const c = byId.get(s.id), bad = (m) => problems.push(`${s.id}. ${s.name}: ${m}`);
  if (!c) { bad('id is not in startups-candidates.json'); return []; }
  const { id, ...rest } = s, row = { ...rest, url: c.url }, text = `${c.name}\n${c.place ?? ''}\n${c.about ?? ''}\n${c.site_text}`;
  try { startupRow(row); } catch (e) { bad(e.message); return []; }
  const written = [s.tagline, s.story, s.founded].filter(Boolean).join('\n'), stray = strayNumbers(written, text);
  if (stray.length) bad(`numbers not in the sources: ${stray.join(', ')}`);
  const copied = longestCopy(`${s.tagline}\n${s.story}`, text); if (copied > 10) bad(`copies ${copied} words in a row`);
  for (const f of ['city', 'province', 'founders']) for (const part of (s[f] ?? '').split(/,\s*/).filter(Boolean)) if (!text.toLowerCase().includes(part.toLowerCase())) bad(`${f} "${part}" is not in the sources`);
  return [row];
});
if (problems.length) { console.error('Fix these in news/startups-draft.json, then run this again:\n- ' + problems.join('\n- ')); process.exit(1); }

const now = new Date(), day = new Date(+now + 8 * 36e5).toISOString().slice(0, 10);
if (rows.length) {
  let name = `pinoydev-startups-${day}.json`; for (let n = 2; existsSync(at(name)); n++) name = `pinoydev-startups-${day}-${n}.json`;
  writeFileSync(at(name), JSON.stringify({ format: 'pinoydev-startups', version: 1, created: now.toISOString(), startups: rows }, null, 2));
  console.log(`${rows.length} startups ready: ${fileURLToPath(at(name))}`);
} else console.log('No startups worth adding this time, so there is no file.');
const seen = existsSync(at('startups-seen.json')) ? read('startups-seen.json') : {};
for (const s of startups) seen[host(byId.get(s.id).url)] = { day, what: 'sent' };
for (const s of skip) seen[host(byId.get(s.id).url)] = { day, what: `skipped: ${s.why}` };
writeFileSync(at('startups-seen.json'), JSON.stringify(seen, null, 1));
rmSync(at('startups-draft.json')); rmSync(at('startups-candidates.json'));

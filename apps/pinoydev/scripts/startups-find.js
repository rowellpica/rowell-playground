// Startups step of the pinoydev-refresh skill: saves startups that are not listed yet to news/startups-candidates.json.
//   node scripts/startups-find.js ["Name=https://website" ...]   names given here come first (startups met in the news)
// LIMIT=25 is how many to bring at a time. The rest wait for the next run. LOCAL=1 compares with the local database.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { SOURCES, fresh, clean, host, nameKey, readSite, each } from '../src/startups.js';
import { STARTERS } from '../src/starters.js';
import { listings } from './live.js';

const dir = new URL('../news/', import.meta.url); mkdirSync(dir, { recursive: true });
const memory = new URL('startups-seen.json', dir), seen = existsSync(memory) ? JSON.parse(readFileSync(memory, 'utf8')) : {};
const limit = Number(process.env.LIMIT) || 25, day = new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);
const { startups, found: before } = await listings();

const leads = process.argv.slice(2).map((a) => { const at = a.indexOf('='), url = a.slice(at + 1); if (at < 1 || !host(url)) { console.error(`Not "Name=https://website": ${a}`); process.exit(1); } return { name: a.slice(0, at).trim(), url, from: 'news' }; });
const found = [...leads];
for (const [i, r] of (await Promise.allSettled(Object.values(SOURCES).map((f) => f()))).entries()) {
  const name = Object.keys(SOURCES)[i];
  if (r.status === 'fulfilled') { found.push(...r.value); console.log(`${name}: ${r.value.length} startups`); } else console.log(`${name}: FAILED, ${r.reason.message}`);
}

// Websites that did not open and startups that had not launched are tried again after a month. Everything else is looked at once.
const done = Object.entries(seen).filter(([, s]) => !(/^(did not open|skipped: not launched)/.test(s.what) && Date.now() - new Date(s.day) > 30 * 864e5)).map(([h]) => h);
const hosts = new Set([...startups.map((s) => host(s.url)), ...STARTERS.map((s) => host(s[1])), ...before, ...done]), names = new Set([...startups.map((s) => s.name), ...STARTERS.map((s) => s[0])].map(nameKey));
const waiting = fresh(found, { hosts, names }), candidates = [];
let opened = 0;
while (candidates.length < limit && opened < waiting.length) {
  const batch = waiting.slice(opened, opened += limit - candidates.length);
  for (const [i, r] of (await each(batch, 20, async (s) => {
    const r = await readSite(s.url), to = r.moved && host(r.moved);
    // Moved to a new address: use that one.
    if (!to || hosts.has(to)) return r;
    const again = await readSite(r.moved); if (!again.problem) { hosts.add(to); s.url = clean(r.moved); } return again;
  })).entries()) {
    const { added, ...s } = batch[i];
    if (r.moved && hosts.has(host(r.moved))) seen[host(s.url)] = { day, what: 'already listed' };
    else if (r.problem) { seen[host(s.url)] = { day, what: 'did not open' }; console.log(`Left out ${s.name} (${s.url}): ${r.problem}`); }
    else candidates.push({ id: candidates.length + 1, ...s, site_text: r.refused ? '' : r.text, ...(r.refused && { note: 'The website refuses automated readers. Use only "about", and skip it if that is empty.' }) });
  }
}
writeFileSync(memory, JSON.stringify(seen, null, 1));
writeFileSync(new URL('startups-candidates.json', dir), JSON.stringify({ candidates }, null, 1));
console.log(`\n${candidates.length} to look at now, ${Math.max(0, waiting.length - opened)} more for later runs. Saved news/startups-candidates.json`);
for (const c of candidates) console.log(`  ${c.id}. ${c.name} (${c.url}) from ${c.from}`);

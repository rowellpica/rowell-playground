// Opens the website of every startup on the live site and lists the ones that seem dead. Changes nothing on the site.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { visit, each } from '../src/startups.js';
import { listings } from './live.js';

const dir = new URL('../news/', import.meta.url); mkdirSync(dir, { recursive: true });
const file = new URL('startups-down.json', dir), old = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}, day = new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);
const live = (await listings()).startups.filter((s) => s.status === 'live');
const first = await each(live, 20, async (s) => ({ ...s, ...(await visit(s.url)) })), unsure = first.filter((s) => s.unsure);
let bad = first.filter((s) => s.problem);
// A second try, more gently, so that one slow moment is not taken for a dead website.
bad = (await each(bad, 6, async (s) => ({ ...s, ...(await visit(s.url)) }))).filter((s) => s.problem);
if (bad.length > live.length / 3) { console.error(`${bad.length} of ${live.length} websites failed, so the problem is probably this internet connection. Nothing was recorded.`); process.exit(1); }
const down = Object.fromEntries(bad.map((s) => [s.slug, { since: old[s.slug]?.since ?? day, problem: s.problem }]));
writeFileSync(file, JSON.stringify(down, null, 1));
console.log(`Websites that work: ${live.length - bad.length - unsure.length} of ${live.length}`);
if (unsure.length) console.log(`Could not tell (open in a browser): ${unsure.map((s) => `${s.name} ${s.url}`).join(', ')}`);
for (const s of bad.sort((a, b) => down[a.slug].since.localeCompare(down[b.slug].since))) console.log(`  ${s.name} (${s.url}): ${s.problem}. First seen ${down[s.slug].since}`);

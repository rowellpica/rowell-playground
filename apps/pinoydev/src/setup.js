// First run: adds the starter directory and the posts from the old WordPress site. Safe to run again.
import { readFileSync, existsSync } from 'node:fs';
import { open, slugify } from './db.js';
import { plain } from './news.js';
import { STARTERS } from './starters.js';
import { PROFILES } from './profiles.js';

const db = open();
const addS = db.prepare("INSERT OR IGNORE INTO startups (slug, name, url, category, tagline, city, source, status, created) VALUES (?,?,?,?,?,?,'pinoydev','live',?)");
let n = 0;
for (const [name, url, cat, tag, city] of STARTERS) n += Number(addS.run(slugify(name), name, url, cat, tag, city ?? null, new Date().toISOString()).changes);

// Fills in details only on listings PinoyDev wrote. Anything a founder sent is left alone.
const fill = db.prepare("UPDATE startups SET story = ?, founded = COALESCE(founded, ?), founders = COALESCE(NULLIF(founders, ''), ?), city = COALESCE(NULLIF(city, ''), ?) WHERE slug = ? AND source = 'pinoydev'");
for (const [name, [text, more = {}]] of Object.entries(PROFILES)) if (!fill.run(text, more.founded ?? null, more.founders ?? null, more.city ?? null, slugify(name)).changes) console.log(`No PinoyDev listing for the profile of ${name}`);
// Its web address expired, so the listing led nowhere (2026-12-24).
db.prepare("DELETE FROM startups WHERE slug = 'denarii' AND source = 'pinoydev'").run();

let m = 0;
const file = new URL('../old-site/posts.json', import.meta.url);
if (existsSync(file)) {
  const addA = db.prepare("INSERT OR IGNORE INTO articles (slug, title, summary, body, kind, status, created) VALUES (?,?,?,?,'archive','live',?)");
  const go = db.prepare('INSERT OR IGNORE INTO redirects VALUES (?,?)');
  for (const p of JSON.parse(readFileSync(file, 'utf8'))) {
    const old = new URL(p.link).pathname.replace(/\/$/, '');
    if (p.slug === 'hello-world') { go.run(old, '/about'); continue; }
    // Text only: nothing else from the old site is trusted.
    const paras = plain(p.content.rendered).split('\n').filter(Boolean);
    const first = paras[0] ?? '';
    m += Number(addA.run(p.slug, plain(p.title.rendered), first.length > 200 ? first.slice(0, 197).replace(/\s\S*$/, '') + '…' : first, paras.join('\n\n'), new Date(p.date_gmt + 'Z').toISOString()).changes);
    if (old !== `/news/${p.slug}`) go.run(old, `/news/${p.slug}`);
  }
}
console.log(`Added ${n} startups and ${m} old posts.`);

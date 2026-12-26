// First run: adds the starter directory and the posts from the old WordPress site. Safe to run again.
import { readFileSync, existsSync } from 'node:fs';
import { open, slugify } from './db.js';
import { plain } from './news.js';
import { STARTERS } from './starters.js';
import { PROFILES } from './profiles.js';
import { fillPlaces } from './places.js';

const db = await open();
// Each starter is added once only, so one deleted in /admin stays deleted.
const isNew = (key) => db.run('INSERT INTO seeded VALUES (?) ON CONFLICT DO NOTHING', key);
let n = 0;
for (const [name, url, cat, tag, city] of STARTERS) if (await isNew(`startup ${slugify(name)}`))
  n += await db.run("INSERT INTO startups (slug, name, url, category, tagline, city, source, status, created) VALUES (?,?,?,?,?,?,'pinoydev','live',?) ON CONFLICT DO NOTHING", slugify(name), name, url, cat, tag, city ?? null, new Date().toISOString());

// Fills in details only on listings PinoyDev wrote. Anything a founder sent is left alone.
const fill = "UPDATE startups SET story = ?, founded = COALESCE(founded, ?), founders = COALESCE(NULLIF(founders, ''), ?), city = CASE WHEN region IS NULL THEN COALESCE(NULLIF(city, ''), ?) ELSE city END WHERE slug = ? AND source = 'pinoydev'";
for (const [name, [text, more = {}]] of Object.entries(PROFILES)) await db.run(fill, text, more.founded ?? null, more.founders ?? null, more.city ?? null, slugify(name));
// Its web address expired, so the listing led nowhere (2026-12-24).
await db.run("DELETE FROM startups WHERE slug = 'denarii' AND source = 'pinoydev'");
await fillPlaces(db);

let m = 0;
const file = new URL('../old-site/posts.json', import.meta.url);
if (existsSync(file)) {
  const go = (path, target) => db.run('INSERT INTO redirects VALUES (?,?) ON CONFLICT DO NOTHING', path, target);
  for (const p of JSON.parse(readFileSync(file, 'utf8'))) {
    const old = new URL(p.link).pathname.replace(/\/$/, '');
    if (p.slug === 'hello-world') { await go(old, '/about'); continue; }
    // Text only: nothing else from the old site is trusted.
    const paras = plain(p.content.rendered).split('\n').filter(Boolean);
    const first = paras[0] ?? '';
    if (await isNew(`article ${p.slug}`)) m += await db.run("INSERT INTO articles (slug, title, summary, body, kind, status, created) VALUES (?,?,?,?,'archive','live',?) ON CONFLICT DO NOTHING", p.slug, plain(p.title.rendered), first.length > 200 ? first.slice(0, 197).replace(/\s\S*$/, '') + '…' : first, paras.join('\n\n'), new Date(p.date_gmt + 'Z').toISOString());
    if (old !== `/news/${p.slug}`) await go(old, `/news/${p.slug}`);
  }
}
console.log(`Added ${n} startups and ${m} old posts.`);
await db.close();

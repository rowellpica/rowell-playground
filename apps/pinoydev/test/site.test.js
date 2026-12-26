import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import { open } from '../src/db.js';
import { app } from '../src/server.js';
import { importNews, importStartups, setPlaces } from '../src/import.js';
import { place } from '../src/places.js';
import { host, clean, nameKey, fresh, fromDatabase, visit, readSite } from '../src/startups.js';
import { country } from '../src/geo.js';
import { tidy, sync, posting, links, inPH, READERS } from '../src/jobs.js';
import { stats, botName, today } from '../src/stats.js';
import { refusesAI, strayNumbers, longestCopy, parseFeed, plain, write } from '../src/news.js';

// Runs on SQLite in memory, or on Postgres in a schema of its own: TEST_DATABASE_URL=postgres://... npm test
let where = ':memory:', drop = async () => {};
if (process.env.TEST_DATABASE_URL) {
  const pool = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL }), name = `test_${process.pid}_${Date.now()}`;
  await pool.query(`CREATE SCHEMA ${name}`); drop = async () => { await pool.query(`DROP SCHEMA ${name} CASCADE`); await pool.end(); };
  const u = new URL(process.env.TEST_DATABASE_URL); u.searchParams.set('options', `-c search_path=${name}`); where = u.href;
}
const db = await open(where); let server, base;
const now = new Date().toISOString();
(await db.run("INSERT INTO startups (slug,name,tagline,url,category,source,status,created) VALUES ('acme','Acme','Does things','https://acme.ph/','Fintech','pinoydev','live',?)", now));
(await db.run("INSERT INTO redirects VALUES ('/events/old','/news/new')"));
before(async () => { server = app(db, { adminPassword: 'pw', locate: () => 'PH' }); await new Promise((r) => server.listen(0, r)); base = `http://localhost:${server.address().port}`; });
after(async () => { await new Promise((r) => { server.close(r); server.closeAllConnections(); }); await db.close(); await drop(); });
const get = (p, headers) => fetch(base + p, { redirect: 'manual', headers });
const post = (p, body = {}, headers = {}) => fetch(base + p, { method: 'POST', redirect: 'manual', body: new URLSearchParams(body), headers: { origin: base, ...headers } });
const good = { name: 'Bago <b>', tagline: 'New "thing"', url: 'https://bago.ph', category: 'AI', email: 'a@b.co', revenue: '₱50,000', story: '<script>x</script>' };

test('pages load', async () => { for (const p of ['/', '/startups', '/startups/acme', '/news', '/jobs', '/jobs/post', '/jobs?q=%25&city=x&field=Data', '/submit', '/about', '/feed.xml', '/sitemap.xml', '/robots.txt', '/static/style.css', '/admin']) assert.equal((await get(p)).status, 200, p); });
test('odd input gives 404, not a crash', async () => { for (const p of ['/nope', '/static/../package.json', '/static/%2e%2e/package.json', '/news/x', '/startups/%27']) assert.equal((await get(p)).status, 404, p); assert.equal((await get("/startups?q=%25'%22&sort=x&category=y")).status, 200); });
test('old posts redirect and spam pages are gone', async () => {
  const r = await get('/events/old/'); assert.equal(r.status, 301); assert.equal(r.headers.get('location'), '/news/new');
  for (const p of ['/goods/detail/K1', '/?goods/detail/K1', '/sitemap-5.xml', '/?sitemap-719.xml']) assert.equal((await get(p)).status, 410, p);
});
test('votes toggle and count once per visitor', async () => {
  const votes = async () => (await db.one("SELECT votes FROM startups WHERE slug='acme'")).votes;
  const cookie = (await post('/startups/acme/vote')).headers.get('set-cookie').split(';')[0]; assert.equal(await votes(), 1);
  await post('/startups/acme/vote', {}, { cookie }); assert.equal(await votes(), 0);
  await post('/startups/acme/vote', {}, { cookie: 'v=forged.sig' }); assert.equal(await votes(), 1);
});
test('posts from other sites are refused', async () => { assert.equal((await post('/startups/acme/vote', {}, { origin: 'https://evil.example' })).status, 403); });
test('a listing is checked, hidden until approved, and escaped', async () => {
  for (const bad of [{ url: 'javascript:alert(1)' }, { email: '' }, { category: 'x' }, { revenue: 'lots' }, { founded: '3000' }]) assert.equal((await post('/submit', { ...good, ...bad })).status, 422);
  assert.equal((await post('/submit', good)).status, 200);
  assert.equal((await get('/startups/bago-b')).status, 404);
  const id = (await db.one("SELECT id FROM startups WHERE slug='bago-b'")).id;
  await post(`/admin/startups/${id}/live`); assert.equal((await get('/startups/bago-b')).status, 404, 'needs login');
  assert.equal((await post('/admin/login', { password: 'no' })).status, 401);
  const cookie = (await post('/admin/login', { password: 'pw' })).headers.get('set-cookie').split(';')[0];
  assert.match(await (await get('/admin', { cookie })).text(), /a@b\.co/);
  await post(`/admin/startups/${id}/live`, {}, { cookie });
  const t = await (await get('/startups/bago-b')).text();
  assert.match(t, /₱50,000 a month/); assert.doesNotMatch(t, /<script>|<b>|a@b\.co/);
});
test("a founder's version replaces ours", async () => {
  await post('/submit', { ...good, name: 'Acme', url: 'https://www.acme.ph/' });
  const id = (await db.one("SELECT id FROM startups WHERE status='pending'")).id;
  const cookie = (await post('/admin/login', { password: 'pw' })).headers.get('set-cookie').split(';')[0];
  await post(`/admin/startups/${id}/live`, {}, { cookie });
  const rows = (await db.all("SELECT slug, source, votes FROM startups WHERE name='Acme'")).map((r) => ({ ...r })); assert.deepEqual(rows, [{ slug: 'acme', source: 'founder', votes: 1 }]);
});
test('robots rules', () => {
  assert.ok(refusesAI('User-agent: GPTBot\nUser-agent: ClaudeBot\nDisallow: /')); assert.ok(refusesAI('User-agent: *\nDisallow: /'));
  assert.ok(!refusesAI('User-agent: GPTBot\nDisallow: /\n\nUser-agent: *\nDisallow: /wp-admin/')); assert.ok(!refusesAI('User-agent: *\nDisallow:'));
});
test('fact and copy checks', () => {
  assert.deepEqual(strayNumbers('Raised ₱1,500,000 in 2026 from 7 funds.', 'P1500000 raised, 2026.'), ['7']); assert.deepEqual(strayNumbers('$2.50', '$2.5'), []);
  assert.equal(longestCopy('He said the cat sat on the mat today', 'Yes, the cat sat on the mat.'), 6);
  assert.equal(plain('<p>A&amp;B &#8217;s</p><script>x</script>'), 'A&B ’s');
});
test('feeds: only links to the source itself', () => {
  const item = (l) => `<item><title><![CDATA[T]]></title><link>${l}</link><description>d</description><pubDate>${new Date().toUTCString()}</pubDate></item>`;
  assert.deepEqual(parseFeed(`<rss><channel>${item('https://www.a.ph/1?utm_source=x')}${item('https://evil.ph/2')}${item('javascript:1')}</channel></rss>`, { name: 'A', host: 'a.ph' }).map((i) => i.url), ['https://www.a.ph/1']);
});
test('writing: publishes good summaries, holds back doubtful ones', async () => {
  const add = async (...v) => (await db.one("INSERT INTO items (url,source,title,text,published,state) VALUES (?,'S',?,?,?,'new') RETURNING id", ...v)).id;
  const a = await add('https://s.ph/a', 'Alpha raises 5M', 'Startup Alpha raised 5M.', now), b = await add('https://s.ph/b', 'Beta', 'Startup Beta launched.', now); await add('https://s.ph/c', 'Gamma', 'Other startup.', now);
  const replies = [{ stories: [{ item_ids: [Number(a), 9999] }, { item_ids: [Number(b), Number(a)] }] }, { title: 'Alpha gets 5M', summary: 's', paragraphs: ['p'] }, { title: 'Beta has 300 users', summary: 's', paragraphs: ['p'] }];
  const client = { beta: { messages: { parse: async () => ({ stop_reason: 'end_turn', parsed_output: replies.shift() }) } } };
  assert.equal(await write(db, client, () => {}), 2);
  assert.equal((await db.one("SELECT status FROM articles WHERE slug='alpha-gets-5m'")).status, 'live');
  assert.match((await db.one("SELECT status || note n FROM articles WHERE slug='beta-has-300-users'")).n, /draft.*300/);
  assert.equal((await db.one("SELECT state FROM items WHERE url='https://s.ph/c'")).state, 'skipped');
  assert.match(await (await get('/news/alpha-gets-5m')).text(), /https:\/\/s\.ph\/a/);
});

test('uploading news: needs login, adds once, skips the same event, rejects bad files', async () => {
  const send = (data, cookie, raw) => { const f = new FormData(); f.set('file', new Blob([raw ?? JSON.stringify(data)]), 'n.json'); f.set('publish', '1'); return fetch(base + '/admin/import', { method: 'POST', body: f, headers: { origin: base, cookie } }); };
  const src = (url) => [{ name: 'S', title: 'T', url, published: now }];
  const file = { format: 'pinoydev-news', version: 1, created: now, articles: [{ title: 'Delta opens a Cebu office for farmers', summary: 's', paragraphs: ['p <i>'], sources: src('https://s.ph/d') }, { title: 'Delta opens Cebu office serving farmers', summary: 's', paragraphs: ['p'], sources: src('https://t.ph/d') }] };
  const count = async () => (await db.one('SELECT count(*) n FROM articles')).n, before = await count();
  assert.equal((await send(file, '')).status, 404); assert.equal(await count(), before);
  const cookie = (await post('/admin/login', { password: 'pw' })).headers.get('set-cookie').split(';')[0];
  assert.match(await (await send(file, cookie)).text(), /1 article added[\s\S]*Looks the same/); assert.equal(await count(), before + 1);
  assert.match(await (await send(file, cookie)).text(), /0 articles added[\s\S]*already used/); assert.equal(await count(), before + 1);
  assert.equal((await send(null, cookie, 'junk')).status, 422);
  const bad = structuredClone(file); bad.articles[0].sources = src('https://s.ph/new'); bad.articles[0].title = 'Totally different subject here'; bad.articles[1].sources[0].url = 'javascript:1';
  assert.equal((await send(bad, cookie)).status, 422); assert.equal(await count(), before + 1, 'all or nothing');
  assert.ok((await (await get('/known.json')).json()).urls.includes('https://s.ph/d'));
});

test('analytics: people, repeat visits, bots and junk', async () => {
  await db.exec('DELETE FROM views; DELETE FROM loads');
  const ua = 'Mozilla/5.0 (Macintosh) Safari/605', hit = (p, h = {}) => post(`/hit?p=${encodeURIComponent(p)}`, {}, { 'user-agent': ua, ...h });
  const cookie = (await hit('/startups/acme')).headers.get('set-cookie').split(';')[0];
  await hit('/startups/acme/', { cookie }); await hit('/', { cookie }); await hit('/startups/acme');
  await hit('/nope'); await hit('/news/<script>'); await hit('/', { 'user-agent': 'Googlebot/2.1' });
  await get('/', { 'user-agent': ua }); await get('/', { 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1)' }); await get('/nope', { 'user-agent': ua });
  const r = await stats(db).report(7);
  assert.deepEqual({ ...r.now }, { visitors: 2, views: 4 });
  assert.deepEqual(r.startups.map((s) => [s.title, s.visitors, s.views]), [['Acme', 2, 3]]);
  assert.deepEqual(r.countries.map((c) => ({ ...c })), [{ country: 'PH', visitors: 2, views: 4 }]);
  assert.deepEqual(r.traffic.bots.map((b) => ({ ...b })), [{ name: 'Google', n: 1 }]);
  assert.equal(r.daily.length, 7); assert.equal(r.daily.at(-1).day, today()); assert.equal(r.daily.at(-1).views, 4);
  assert.doesNotMatch(await (await get('/admin/analytics')).text(), /Popular startups/, 'needs login');
  const admin = (await post('/admin/login', { password: 'pw' })).headers.get('set-cookie').split(';')[0];
  await hit('/', { cookie: admin }); assert.equal((await stats(db).report(7)).now.views, 4, 'admin not counted');
  const t = await (await get('/admin/analytics?days=7', { cookie: admin })).text(); assert.match(t, /Philippines/); assert.match(t, /Popular startups/);
});
test('countries and bot names', () => {
  assert.equal(country('112.198.1.1'), 'PH'); assert.equal(country('::ffff:112.198.1.1'), 'PH'); assert.equal(country('2001:4451::1'), 'PH'); assert.equal(country('8.8.8.8'), 'US'); assert.equal(country('2404:6800::1') !== '', true);
  for (const x of ['127.0.0.1', '::1', 'junk', '', '192.168.1.2']) assert.equal(country(x), '');
  assert.equal(botName('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Version/18.0 Mobile/15E148 Safari/604.1'), null);
  assert.equal(botName('Mozilla/5.0 (Linux; Android 14) Chrome/130 Mobile Safari/537.36 [FBAN/FB4A]'), null);
  assert.equal(botName(''), 'No browser name'); assert.equal(botName('curl/8'), 'Scripts and tools'); assert.equal(botName('SomethingBot/1'), 'Other bots');
});

test('links to other websites open a new tab, our own do not', async () => {
  let outside = 0;
  for (const p of ['/', '/startups/acme', '/news', '/jobs', '/about']) for (const [a, url] of (await (await get(p)).text()).matchAll(/<a [^>]*href="([^"]*)"[^>]*>/g)) {
    const other = /^https?:/.test(url) && !url.startsWith('http://localhost:3000'); outside += other;
    assert.equal(a.includes('target="_blank"'), other, `${p}: ${a}`); if (other) assert.match(a, /rel="[^"]*noopener/);
  }
  assert.ok(outside >= 5);
});
test('SEO: every public page is described, and the sitemap follows the database', async () => {
  const map = await (await get('/sitemap.xml')).text(), urls = [...map.matchAll(/<loc>([^<]+)/g)].map((m) => m[1].replace(/&amp;/g, '&').replace('http://localhost:3000', ''));
  assert.ok(urls.includes('/startups/acme') && urls.includes('/news/alpha-gets-5m') && urls.includes('/startups?category=AI')); assert.ok(!urls.some((u) => /beta-has|admin/.test(u)), 'no drafts or admin');
  const titles = new Set(), descriptions = new Set();
  for (const u of urls) {
    const r = await get(u), t = await r.text(); assert.equal(r.status, 200, u);
    const title = t.match(/<title>([^<]+)/)[1], d = t.match(/name="description" content="([^"]+)/)[1];
    assert.ok(!titles.has(title) && (d === 's' || !descriptions.has(d)), `unique: ${u} ${title} ${d}`); titles.add(title); descriptions.add(d);
    assert.equal(t.match(/rel="canonical" href="([^"]+)/)[1].replace(/&amp;/g, '&'), 'http://localhost:3000' + u); assert.equal(t.match(/<h1/g).length, 1, u);
    for (const [, j] of t.matchAll(/ld\+json">(.*?)<\/script>/gs)) JSON.parse(j);
  }
  assert.match(await (await get('/startups?q=x')).text(), /noindex/); assert.match(await (await get('/startups?sort=new')).text(), /canonical" href="http:\/\/localhost:3000\/startups"/);
  (await db.run("INSERT INTO articles (slug,title,summary,body,kind,status,created) VALUES ('xss','</script><script>x','s','b','summary','live',?)", now));
  assert.doesNotMatch(await (await get('/news/xss')).text(), /<script>x/); assert.match(await (await get('/sitemap.xml')).text(), /news\/xss/); assert.equal((await get('/static/share.png')).status, 200);
});

test('database: a failed transaction leaves nothing, others wait, search ignores capitals, big numbers fit', async () => {
  await assert.rejects(db.tx(async (t) => { await t.run("INSERT INTO redirects VALUES ('/tx','/x')"); throw new Error('stop'); }), /stop/);
  assert.equal(await db.one("SELECT 1 FROM redirects WHERE path = '/tx'"), undefined);
  await Promise.all(Array.from({ length: 20 }, (_, i) => db.tx((t) => t.run('INSERT INTO loads VALUES (?,?,1) ON CONFLICT (day, bot) DO UPDATE SET n = loads.n + 1', '2000-01-01', 'x'))));
  assert.equal((await db.one("SELECT n FROM loads WHERE day = '2000-01-01'")).n, 20);
  assert.match(await (await get('/startups?q=ACM')).text(), /Acme/);
  await db.run("UPDATE startups SET revenue = ? WHERE slug = 'acme'", 99999999999); assert.equal((await db.one("SELECT revenue FROM startups WHERE slug = 'acme'")).revenue, 99999999999);
});
test('admin password can be a hash', async () => {
  const { scryptSync } = await import('node:crypto'), hash = `00ff:${scryptSync('long $ecret#1', Buffer.from('00ff', 'hex'), 32).toString('hex')}`;
  const s = app(db, { adminHash: hash }); await new Promise((r) => s.listen(0, r)); const at = `http://localhost:${s.address().port}`;
  const login = async (password) => (await fetch(at + '/admin/login', { method: 'POST', redirect: 'manual', headers: { origin: at }, body: new URLSearchParams({ password }) })).status;
  assert.equal(await login('long $ecret#1'), 303); assert.equal(await login('no'), 401); assert.equal(await login(''), 401); s.closeAllConnections(); s.close();
});

const ph = (more) => ({ title: 'Data Analyst', url: 'https://j.co/1', place: 'Taguig City, Metro Manila, Philippines', posted: now, ...more });
test('jobs: only open Philippine ones, once each', () => {
  assert.deepEqual(tidy([ph(), ph({ url: 'https://j.co/2' }), ph({ title: 'Abroad', place: 'Singapore, Singapore' }), ph({ title: 'SF', place: 'San Francisco, United States', remote: true }), ph({ title: 'No place', place: '' }), ph({ title: 'Legal Counsel (Malaysia)', place: 'Philippines' }), ph({ title: 'General Application - Join Us' }), ph({ title: 'Old', posted: '2020-01-01' }), ph({ title: 'Closed', until: '2020-01-01' }), ph({ title: 'Bad', url: 'javascript:alert(1)' })]),
    [{ title: 'Data Analyst', url: 'https://j.co/1', place: 'Taguig City, Metro Manila', city: 'Taguig', remote: 0, kind: null, field: 'Data', posted: now }]);
  for (const no of ['Remote', '', 'Los Angeles', 'Los Angeles, United States', 'Santa Rosa, California', 'Hong Kong, SAR', 'Singapore, Singapore']) assert.equal(inPH(no), false, no);
  for (const yes of ['Angeles City, Pampanga', 'Philippines', 'BGC', 'Cebu City', 'Bohol, Central Visayas', 'Makati, Metro Manila']) assert.equal(inPH(yes), true, yes);
});
test('jobs: readers', async () => {
  const l = await READERS.lever('x', async () => JSON.stringify([{ text: 'A', hostedUrl: 'https://l/1', country: 'CN', categories: { location: 'Shanghai', allLocations: ['Shanghai', 'Taguig City, Metro Manila, Philippines'] } }, { text: 'B', hostedUrl: 'https://l/2', country: 'PH', categories: { location: 'Any' } }, { text: 'C', hostedUrl: 'https://l/3', country: 'SG', categories: { location: 'Singapore' } }]));
  assert.deepEqual(tidy(l).map((j) => j.title), ['A', 'B']);
  await assert.rejects(READERS.lever('x', async () => '{"ok":false}'), /layout/);
  assert.equal(posting('<script type="application/ld+json">{"@graph":[{"@type":"JobPosting","title":"Nurse &amp; more","jobLocation":{"address":{"addressLocality":"Makati","addressCountry":"PH"}}}]}</script>').place, 'Makati, Philippines');
  assert.deepEqual(links('<a href="/job/1">One</a> x <a href="https://evil.co/job/2">Two</a><a href="/job/3">Three</a>', 'https://a.co/', /^\/job\//).map((a) => a.url), ['https://a.co/job/1', 'https://a.co/job/3']);
});
test('jobs: a check adds, updates and removes, and a broken page keeps what we had', async () => {
  const feed = (...titles) => async () => JSON.stringify(titles.map((t) => ({ text: t, hostedUrl: `https://l.co/${t}`, country: 'PH', createdAt: Date.now(), categories: { location: 'Makati' } }))), src = ['acme', 'lever', 'x'];
  const have = async () => (await db.all("SELECT title FROM jobs WHERE source = 'feed' ORDER BY title")).map((r) => r.title);
  assert.equal(await sync(db, src, feed('One', 'Two')), 2); await new Promise((r) => setTimeout(r, 5));
  await sync(db, src, feed('Two', 'Three')); assert.deepEqual(await have(), ['Three', 'Two']);
  await sync(db, src, feed()); await sync(db, src, async () => { throw new Error('down'); }); assert.deepEqual(await have(), ['Three', 'Two']);
  assert.match((await db.one("SELECT result FROM job_sources WHERE slug = 'acme'")).result, /down/);
  assert.equal(await sync(db, ['nobody', 'lever', 'x'], feed('One')), null);
  assert.match(await (await get('/jobs?city=Makati')).text(), /Three/); assert.doesNotMatch(await (await get('/jobs?city=Cebu')).text(), /Three/); assert.match(await (await get('/startups/acme')).text(), /Open jobs/);
});
test('jobs: a founder post waits for approval, then ends', async () => {
  const j = { startup: 'acme', title: 'Chef <i>', city: 'Makati', kind: 'Full-time', url: 'https://acme.ph/jobs/chef', email: 'boss@acme.ph' };
  for (const bad of [{ startup: 'nobody' }, { city: 'Singapore' }, { city: '' }, { url: 'javascript:alert(1)' }, { kind: 'x' }, { email: '' }]) assert.equal((await post('/jobs/post', { ...j, ...bad })).status, 422, JSON.stringify(bad));
  assert.equal((await post('/jobs/post', j)).status, 200); assert.equal((await post('/jobs/post', j)).status, 422, 'sent twice');
  assert.doesNotMatch(await (await get('/jobs')).text(), /Chef/);
  const { id } = await db.one("SELECT id FROM jobs WHERE title = 'Chef <i>'"); await post(`/admin/jobs/${id}/live`); assert.doesNotMatch(await (await get('/jobs')).text(), /Chef/, 'needs login');
  const cookie = (await post('/admin/login', { password: 'pw' })).headers.get('set-cookie').split(';')[0]; assert.match(await (await get('/admin', { cookie })).text(), /boss@acme\.ph/);
  await post(`/admin/jobs/${id}/live`, {}, { cookie }); const t = await (await get('/jobs')).text(); assert.match(t, /Chef &lt;i&gt;/); assert.doesNotMatch(t, /boss@/);
  await db.run('UPDATE jobs SET expires = ? WHERE id = ?', '2020-01-01', id); assert.doesNotMatch(await (await get('/jobs')).text(), /Chef/);
});
test('features: label, picture, and no AI or archive note', async () => {
  const src = [{ name: 'Acme', title: 'Home', url: 'https://acme.ph/feature', published: '2020-01-01' }];
  const r = await importNews(db, { format: 'pinoydev-news', version: 1, articles: [{ feature: true, title: 'Inside the Zebra workshop', summary: 'A profile.', paragraphs: ['Hello <b>', '![A page](/static/share.png)', '![x](https://evil.co/a.png)'], sources: src }] });
  const t = await (await get(`/news/${r.added[0].slug}`)).text();
  assert.match(t, /Featured</); assert.match(t, /<img src="\/static\/share\.png\?v=\w+" alt="A page">/); assert.match(t, /Hello &lt;b&gt;/); assert.doesNotMatch(t, /AI wrote|archive\.|img src="https/);
  const home = await (await get('/')).text(); assert.match(home, /class="spot card"><img src="\/static\/share\.png/); assert.equal(home.split('Inside the Zebra workshop').length, 2, 'on the home page once'); assert.match(home, /style\.css\?v=\w{10}"/);
  assert.match(await (await get('/news')).text(), /Featured</); assert.equal((await db.one('SELECT created FROM articles WHERE slug = ?', r.added[0].slug)).created.slice(0, 4), now.slice(0, 4));
});
test('caching: pages are always checked, versioned files are kept, other versions are not', async () => {
  const cache = async (p) => (await get(p)).headers.get('cache-control');
  const t = await (await get('/')).text(), files = [...t.matchAll(/"(?:http:\/\/[^/"]+)?(\/static\/(?!fonts)[^"]+)"/g)].map((m) => m[1]).filter((f) => !f.endsWith('/share.png'));
  assert.ok(files.length >= 4); for (const f of files) { assert.match(f, /\?v=\w{10}$/); assert.match(await cache(f), /max-age=31536000, immutable/, f); }
  assert.match(await (await get('/sitemap.xml')).text(), /sitemap\.css\?v=\w{10}"/);
  for (const p of ['/', '/news', '/static/style.css', '/static/style.css?v=old']) assert.equal(await cache(p), 'no-cache', p);
  assert.equal(await cache('/admin/analytics'), 'no-cache'); assert.match(await cache('/static/fonts/barlow-latin-700-normal.woff2'), /31536000/);
});

test('found startups: wait for approval, come once, stay deleted, and give way to the founder', async () => {
  const one = (name, url, more) => ({ name, url, tagline: 'Does a thing', category: 'AI', story: 'It does a thing.', ...more }), send = (...startups) => importStartups(db, { format: 'pinoydev-startups', version: 1, startups });
  const r = await send(one('Zeta', 'https://zeta.ph'), one('Zeta Inc.', 'https://zeta2.ph'), one('Acme two', 'https://www.acme.ph/x'), one('Omega', 'https://omega.ph', { city: 'Cebu', founded: 2020 }));
  assert.deepEqual([r.added.map((s) => s.name), r.skipped.length], [['Zeta', 'Omega'], 2]);
  assert.equal((await get('/startups/zeta')).status, 404, 'hidden until approved');
  const cookie = (await post('/admin/login', { password: 'pw' })).headers.get('set-cookie').split(';')[0], id = async (slug) => (await db.one('SELECT id FROM startups WHERE slug = ?', slug))?.id;
  assert.match(await (await get('/admin', { cookie })).text(), /Found by PinoyDev/);
  await post(`/admin/startups/${await id('zeta')}/live`, {}, { cookie }); assert.match(await (await get('/startups/zeta')).text(), /PinoyDev wrote this listing/);
  await post('/submit', { ...good, name: 'Omega', url: 'https://www.omega.ph/' }); await post(`/admin/startups/${await id('omega-2')}/live`, {}, { cookie });
  assert.deepEqual((await db.all("SELECT slug, source, status FROM startups WHERE name = 'Omega'")).map((x) => ({ ...x })), [{ slug: 'omega', source: 'founder', status: 'live' }]);
  await send(one('Theta', 'https://theta.ph')); await post(`/admin/startups/${await id('theta')}/delete`, {}, { cookie });
  assert.equal((await send(one('Theta', 'https://theta.ph'))).added.length, 0, 'a deleted one stays deleted');
  await importStartups(db, { format: 'pinoydev-startups', version: 1, startups: [one('Kappa', 'https://kappa.ph')] }, { publish: true }); assert.equal((await get('/startups/kappa')).status, 200);
  for (const bad of [{ url: 'javascript:1' }, { url: 'https://facebook.com/x' }, { category: 'x' }, { story: '' }, { founded: '2020' }, { city: 5 }]) await assert.rejects(send(one('Fine', 'https://fine.ph'), one('Bad', 'https://bad.ph', bad)));
  assert.equal(await id('fine'), undefined, 'all or nothing');
});
test('found startups: only new Philippine ones with their own website', () => {
  assert.equal(host('https://www.a.ph/x'), 'a.ph'); for (const u of ['http://127.0.0.1', 'http://localhost', 'https://a.ph:81', 'https://m.facebook.com/a', 'ftp://a.ph', null]) assert.equal(host(u), null, u);
  assert.equal(nameKey('Tala PH, Inc.'), nameKey('tala')); assert.equal(nameKey('Tala | Loans for all'), 'tala'); assert.notEqual(nameKey('Philly'), nameKey('ly'));
  const row = (name, category, country) => ({ name, website_url: `https://${name}.com`, category: { name: category }, location: { country }, tagline: name });
  const list = fromDatabase([row('one', 'Education & Learning', null), row('two', 'Venture Capital Firms', 'Philippines'), row('three', 'Payments & Fintech', 'Singapore'), row('four', 'Payments & Fintech', 'Philippines')]); assert.deepEqual(list.map((s) => s.name), ['one', 'four']);
  assert.deepEqual(fresh([...list, list[0], { name: 'New', url: 'https://listed.ph', from: 'news' }, { name: 'Five', url: 'https://five.io', from: 'news' }], { hosts: new Set(['listed.ph']), names: new Set() }).map((s) => s.name), ['Five', 'four', 'one']);
});
test('websites: dead, parked, moved, refused and fine', async () => {
  const page = (body, { status = 200, url = 'https://a.ph/' } = {}) => async () => ({ ok: status < 400, status, url, text: async () => body }), fails = (code) => async () => { throw Object.assign(new Error(), { cause: { code } }); };
  const said = async (f) => (await visit('https://www.a.ph', f)).problem;
  assert.match(await said(fails('ENOTFOUND')), /no longer exists/); assert.match(await said(fails('CERT_HAS_EXPIRED')), /certificate/); assert.match(await said(page('', { status: 404 })), /404/);
  assert.equal((await visit('https://a.ph', fails('UNABLE_TO_GET_ISSUER_CERT_LOCALLY'))).unsure, true); assert.equal(clean('https://a.ph/?utm_source=x&id=1'), 'https://a.ph/?id=1');
  assert.match(await said(page('<p>Buy this domain</p>')), /for sale/); assert.match(await said(page('x', { url: 'https://b.com/' })), /leads to b\.com/);
  assert.match(await said(page('<title>A - Service Discontinued</title>')), /expired/); assert.equal(await said(page('', { status: 403 })), null); assert.equal(await said(page('x', { url: 'https://app.a.ph/' })), null);
  assert.match((await visit('https://a.ph', page('<title>A</title><meta name="description" content="Rice for all"><script>no()</script>'))).text, /^A\nRice for all$/);
  assert.equal((await readSite('https://a.ph', page('User-agent: *\nDisallow: /'))).refused, true);
});

test('places: city to province, region and island group', async () => {
  const is = (args, city, province, region, island) => assert.deepEqual(place(...args), { city, province, region, island }, args.join());
  is(['Makati City'], 'Makati', 'Metro Manila', 'National Capital Region', 'Luzon'); is(['Cebu City'], 'Cebu City', 'Cebu', 'Central Visayas', 'Visayas'); is(['Cebu'], null, 'Cebu', 'Central Visayas', 'Visayas');
  is(['Davao City'], 'Davao City', 'Davao del Sur', 'Davao Region', 'Mindanao'); is(['Plaridel, Bulacan'], 'Plaridel', 'Bulacan', 'Central Luzon', 'Luzon'); is(['', 'Metro Manila'], null, 'Metro Manila', 'National Capital Region', 'Luzon');
  is(['Parañaque'], 'Parañaque', 'Metro Manila', 'National Capital Region', 'Luzon'); is(['Bacolod'], 'Bacolod', 'Negros Occidental', 'Negros Island Region', 'Visayas'); is(['Bicol'], null, null, 'Bicol Region', 'Luzon'); is(['Quezon City'], 'Quezon City', 'Metro Manila', 'National Capital Region', 'Luzon');
  is(['Naga', 'Cebu'], 'Naga', 'Cebu', 'Central Visayas', 'Visayas'); is(['Puerto Princesa'], 'Puerto Princesa', 'Palawan', 'Mimaropa', 'Luzon'); for (const x of [['San Isidro'], ['Naga City'], ['Singapore'], [''], ['Makati', 'Cebu'], [null]]) assert.equal(place(...x), null, x.join());
  await post('/submit', { ...good, name: 'Sigma Labs', url: 'https://sigmalabs.ph', city: 'Iloilo City' });
  const s = await db.one("SELECT id, city, province, region, island FROM startups WHERE slug = 'sigma-labs'"); assert.deepEqual([s.city, s.province, s.region, s.island], ['Iloilo City', 'Iloilo', 'Western Visayas', 'Visayas']);
  await setPlaces(db, [{ slug: 'zeta', city: 'Tagum', province: 'Davao del Norte' }, { slug: 'sigma-labs', city: 'Makati' }, { slug: 'gone', city: 'Makati' }]); assert.equal((await db.one("SELECT city FROM startups WHERE slug = 'sigma-labs'")).city, 'Iloilo City', 'the founder knows best');
  const t = await (await get('/startups/zeta')).text(); assert.match(t, /Tagum, Davao del Norte/); assert.match(t, /Davao Region, Mindanao/); assert.match(await (await get('/startups?q=mindanao')).text(), /Zeta/);
  await assert.rejects(setPlaces(db, [{ slug: 'zeta', city: 'Atlantis' }]));
});

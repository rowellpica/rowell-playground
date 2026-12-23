import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { open } from '../src/db.js';
import { app } from '../src/server.js';
import { country } from '../src/geo.js';
import { stats, botName, today } from '../src/stats.js';
import { refusesAI, strayNumbers, longestCopy, parseFeed, plain, write } from '../src/news.js';

const db = open(':memory:'); let server, base;
const now = new Date().toISOString();
db.prepare("INSERT INTO startups (slug,name,tagline,url,category,source,status,created) VALUES ('acme','Acme','Does things','https://acme.ph/','Fintech','pinoydev','live',?)").run(now);
db.prepare("INSERT INTO redirects VALUES ('/events/old','/news/new')").run();
before(async () => { server = app(db, { adminPassword: 'pw', locate: () => 'PH' }); await new Promise((r) => server.listen(0, r)); base = `http://localhost:${server.address().port}`; });
after(() => server.close());
const get = (p, headers) => fetch(base + p, { redirect: 'manual', headers });
const post = (p, body = {}, headers = {}) => fetch(base + p, { method: 'POST', redirect: 'manual', body: new URLSearchParams(body), headers: { origin: base, ...headers } });
const good = { name: 'Bago <b>', tagline: 'New "thing"', url: 'https://bago.ph', category: 'AI', email: 'a@b.co', revenue: '₱50,000', story: '<script>x</script>' };

test('pages load', async () => { for (const p of ['/', '/startups', '/startups/acme', '/news', '/submit', '/about', '/feed.xml', '/sitemap.xml', '/robots.txt', '/static/style.css', '/admin']) assert.equal((await get(p)).status, 200, p); });
test('odd input gives 404, not a crash', async () => { for (const p of ['/nope', '/static/../package.json', '/static/%2e%2e/package.json', '/news/x', '/startups/%27']) assert.equal((await get(p)).status, 404, p); assert.equal((await get("/startups?q=%25'%22&sort=x&category=y")).status, 200); });
test('old posts redirect and spam pages are gone', async () => {
  const r = await get('/events/old/'); assert.equal(r.status, 301); assert.equal(r.headers.get('location'), '/news/new');
  for (const p of ['/goods/detail/K1', '/?goods/detail/K1', '/sitemap-5.xml', '/?sitemap-719.xml']) assert.equal((await get(p)).status, 410, p);
});
test('votes toggle and count once per visitor', async () => {
  const votes = () => db.prepare("SELECT votes FROM startups WHERE slug='acme'").get().votes;
  const cookie = (await post('/startups/acme/vote')).headers.get('set-cookie').split(';')[0]; assert.equal(votes(), 1);
  await post('/startups/acme/vote', {}, { cookie }); assert.equal(votes(), 0);
  await post('/startups/acme/vote', {}, { cookie: 'v=forged.sig' }); assert.equal(votes(), 1);
});
test('posts from other sites are refused', async () => { assert.equal((await post('/startups/acme/vote', {}, { origin: 'https://evil.example' })).status, 403); });
test('a listing is checked, hidden until approved, and escaped', async () => {
  for (const bad of [{ url: 'javascript:alert(1)' }, { email: '' }, { category: 'x' }, { revenue: 'lots' }, { founded: '3000' }]) assert.equal((await post('/submit', { ...good, ...bad })).status, 422);
  assert.equal((await post('/submit', good)).status, 200);
  assert.equal((await get('/startups/bago-b')).status, 404);
  const id = db.prepare("SELECT id FROM startups WHERE slug='bago-b'").get().id;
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
  const id = db.prepare("SELECT id FROM startups WHERE status='pending'").get().id;
  const cookie = (await post('/admin/login', { password: 'pw' })).headers.get('set-cookie').split(';')[0];
  await post(`/admin/startups/${id}/live`, {}, { cookie });
  const rows = db.prepare("SELECT slug, source, votes FROM startups WHERE name='Acme'").all().map((r) => ({ ...r })); assert.deepEqual(rows, [{ slug: 'acme', source: 'founder', votes: 1 }]);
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
  const add = db.prepare("INSERT INTO items (url,source,title,text,published,state) VALUES (?,'S',?,?,?,'new')");
  const a = add.run('https://s.ph/a', 'Alpha raises 5M', 'Startup Alpha raised 5M.', now).lastInsertRowid, b = add.run('https://s.ph/b', 'Beta', 'Startup Beta launched.', now).lastInsertRowid; add.run('https://s.ph/c', 'Gamma', 'Other startup.', now);
  const replies = [{ stories: [{ item_ids: [Number(a), 9999] }, { item_ids: [Number(b), Number(a)] }] }, { title: 'Alpha gets 5M', summary: 's', paragraphs: ['p'] }, { title: 'Beta has 300 users', summary: 's', paragraphs: ['p'] }];
  const client = { beta: { messages: { parse: async () => ({ stop_reason: 'end_turn', parsed_output: replies.shift() }) } } };
  assert.equal(await write(db, client, () => {}), 2);
  assert.equal(db.prepare("SELECT status FROM articles WHERE slug='alpha-gets-5m'").get().status, 'live');
  assert.match(db.prepare("SELECT status || note n FROM articles WHERE slug='beta-has-300-users'").get().n, /draft.*300/);
  assert.equal(db.prepare("SELECT state FROM items WHERE url='https://s.ph/c'").get().state, 'skipped');
  assert.match(await (await get('/news/alpha-gets-5m')).text(), /https:\/\/s\.ph\/a/);
});

test('uploading news: needs login, adds once, skips the same event, rejects bad files', async () => {
  const send = (data, cookie, raw) => { const f = new FormData(); f.set('file', new Blob([raw ?? JSON.stringify(data)]), 'n.json'); f.set('publish', '1'); return fetch(base + '/admin/import', { method: 'POST', body: f, headers: { origin: base, cookie } }); };
  const src = (url) => [{ name: 'S', title: 'T', url, published: now }];
  const file = { format: 'pinoydev-news', version: 1, created: now, articles: [{ title: 'Delta opens a Cebu office for farmers', summary: 's', paragraphs: ['p <i>'], sources: src('https://s.ph/d') }, { title: 'Delta opens Cebu office serving farmers', summary: 's', paragraphs: ['p'], sources: src('https://t.ph/d') }] };
  const count = () => db.prepare('SELECT count(*) n FROM articles').get().n, before = count();
  assert.equal((await send(file, '')).status, 404); assert.equal(count(), before);
  const cookie = (await post('/admin/login', { password: 'pw' })).headers.get('set-cookie').split(';')[0];
  assert.match(await (await send(file, cookie)).text(), /1 article added[\s\S]*Looks the same/); assert.equal(count(), before + 1);
  assert.match(await (await send(file, cookie)).text(), /0 articles added[\s\S]*already used/); assert.equal(count(), before + 1);
  assert.equal((await send(null, cookie, 'junk')).status, 422);
  const bad = structuredClone(file); bad.articles[0].sources = src('https://s.ph/new'); bad.articles[0].title = 'Totally different subject here'; bad.articles[1].sources[0].url = 'javascript:1';
  assert.equal((await send(bad, cookie)).status, 422); assert.equal(count(), before + 1, 'all or nothing');
  assert.ok((await (await get('/known.json')).json()).urls.includes('https://s.ph/d'));
});

test('analytics: people, repeat visits, bots and junk', async () => {
  db.exec('DELETE FROM views; DELETE FROM loads');
  const ua = 'Mozilla/5.0 (Macintosh) Safari/605', hit = (p, h = {}) => post(`/hit?p=${encodeURIComponent(p)}`, {}, { 'user-agent': ua, ...h });
  const cookie = (await hit('/startups/acme')).headers.get('set-cookie').split(';')[0];
  await hit('/startups/acme/', { cookie }); await hit('/', { cookie }); await hit('/startups/acme');
  await hit('/nope'); await hit('/news/<script>'); await hit('/', { 'user-agent': 'Googlebot/2.1' });
  await get('/', { 'user-agent': ua }); await get('/', { 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1)' }); await get('/nope', { 'user-agent': ua });
  const r = stats(db).report(7);
  assert.deepEqual({ ...r.now }, { visitors: 2, views: 4 });
  assert.deepEqual(r.startups.map((s) => [s.title, s.visitors, s.views]), [['Acme', 2, 3]]);
  assert.deepEqual(r.countries.map((c) => ({ ...c })), [{ country: 'PH', visitors: 2, views: 4 }]);
  assert.deepEqual(r.traffic.bots.map((b) => ({ ...b })), [{ name: 'Google', n: 1 }]);
  assert.equal(r.daily.length, 7); assert.equal(r.daily.at(-1).day, today()); assert.equal(r.daily.at(-1).views, 4);
  assert.doesNotMatch(await (await get('/admin/analytics')).text(), /Popular startups/, 'needs login');
  const admin = (await post('/admin/login', { password: 'pw' })).headers.get('set-cookie').split(';')[0];
  await hit('/', { cookie: admin }); assert.equal(stats(db).report(7).now.views, 4, 'admin not counted');
  const t = await (await get('/admin/analytics?days=7', { cookie: admin })).text(); assert.match(t, /Philippines/); assert.match(t, /Popular startups/);
});
test('countries and bot names', () => {
  assert.equal(country('112.198.1.1'), 'PH'); assert.equal(country('::ffff:112.198.1.1'), 'PH'); assert.equal(country('2001:4451::1'), 'PH'); assert.equal(country('8.8.8.8'), 'US'); assert.equal(country('2404:6800::1') !== '', true);
  for (const x of ['127.0.0.1', '::1', 'junk', '', '192.168.1.2']) assert.equal(country(x), '');
  assert.equal(botName('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Version/18.0 Mobile/15E148 Safari/604.1'), null);
  assert.equal(botName('Mozilla/5.0 (Linux; Android 14) Chrome/130 Mobile Safari/537.36 [FBAN/FB4A]'), null);
  assert.equal(botName(''), 'No browser name'); assert.equal(botName('curl/8'), 'Scripts and tools'); assert.equal(botName('SomethingBot/1'), 'Other bots');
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
  db.prepare("INSERT INTO articles (slug,title,summary,body,kind,status,created) VALUES ('xss','</script><script>x','s','b','summary','live',?)").run(now);
  assert.doesNotMatch(await (await get('/news/xss')).text(), /<script>x/); assert.match(await (await get('/sitemap.xml')).text(), /news\/xss/); assert.equal((await get('/static/share.png')).status, 200);
});

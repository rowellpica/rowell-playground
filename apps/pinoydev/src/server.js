import { createServer } from 'node:http';
import { createHmac, randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { open, freeSlug } from './db.js';
import { schedule } from './news.js';
import * as V from './views.js';
import { importNews } from './import.js';
import { stats, botName } from './stats.js';
import { country } from './geo.js';
import { fillPlaces } from './places.js';
import { scheduleJobs, fieldOf, cityOf, JOB_CITIES, JOB_FIELDS } from './jobs.js';

const TYPES = { '.png': 'image/png', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const CSP = "default-src 'none'; style-src 'self'; script-src 'self'; connect-src 'self'; font-src 'self'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'";

// The hacked WordPress site advertised thousands of shop pages. 410 tells search engines to forget them.
const isSpam = (url) => /^\/(goods|sitemap-\d+\.xml)/.test(url.pathname) || /^\?(goods|sitemap)/.test(url.search);

export function checkStartup(f) {
  const t = (k, max) => String(f.get(k) ?? '').replace(/\r/g, '').trim().slice(0, max);
  const v = { name: t('name', 60), tagline: t('tagline', 100), url: t('url', 200), category: t('category', 40), city: t('city', 60), founders: t('founders', 160), founded: t('founded', 4), revenue: t('revenue', 14), story: t('story', 6000), email: t('email', 160) };
  const errors = [], year = new Date().getFullYear();
  if (!v.name) errors.push('Enter the startup name.');
  if (!v.tagline) errors.push('Say what it does in one line.');
  const u = URL.canParse(v.url) ? new URL(v.url) : null;
  if (!u || !/^https?:$/.test(u.protocol) || !u.hostname.includes('.') || u.username) errors.push('Enter a full website address, starting with https://.');
  if (!V.CATEGORIES.includes(v.category)) errors.push('Choose a category.');
  if (v.founded && !(/^\d{4}$/.test(v.founded) && +v.founded >= 1950 && +v.founded <= year)) errors.push(`Enter the year as four digits, up to ${year}.`);
  const revenue = v.revenue.replace(/[₱,\s]/g, '');
  if (revenue && !/^\d{1,11}$/.test(revenue)) errors.push('Enter monthly revenue as a whole number, such as 50000.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) errors.push('Enter an email address we can reply to.');
  return { v, errors, row: { ...v, founded: v.founded ? +v.founded : null, revenue: revenue ? +revenue : null } };
}

export function checkJob(f) {
  const t = (k, max) => String(f.get(k) ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
  const v = { startup: t('startup', 100), title: t('title', 100), city: t('city', 40), remote: f.get('remote') === '1' ? 1 : 0, kind: t('kind', 20), url: t('url', 400), email: t('email', 160) }, errors = [];
  if (!v.startup) errors.push('Choose your startup.');
  if (!v.title) errors.push('Enter the job title.');
  if (!v.remote && !JOB_CITIES.includes(v.city)) errors.push('Choose where the job is, or mark it as remote.');
  if (v.city && !JOB_CITIES.includes(v.city)) v.city = '';
  if (!V.JOB_KINDS.includes(v.kind)) errors.push('Choose the type of job.');
  const u = URL.canParse(v.url) ? new URL(v.url) : null;
  if (!u || u.protocol !== 'https:' || !u.hostname.includes('.') || u.username) errors.push('Enter the full address of the job post, starting with https://.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) errors.push('Enter an email address we can reply to.');
  return { v, errors };
}

export function app(db, { base = 'http://localhost:3000', adminPassword = '', adminHash = '', secret = randomBytes(32).toString('hex'), trustProxy = false, contact = '', locate = country } = {}) {
  const count = stats(db);
  const secure = base.startsWith('https:');
  const { all, one, run } = db;
  const sign = (s) => createHmac('sha256', secret).update(s).digest('base64url');
  const same = (a, b) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
  // adminHash is "salt:scrypt hash" in hex, made by pinoydev-admin on the server.
  const correct = (typed) => { const [salt, hash] = adminHash.split(':'); return hash ? same(scryptSync(typed, Buffer.from(salt, 'hex'), 32).toString('hex'), hash) : !!adminPassword && same(typed, adminPassword); };
  const sealed = (value) => `${value}.${sign(value)}`;
  const unseal = (c) => { const i = (c ?? '').lastIndexOf('.'); return i > 0 && same(c.slice(i + 1), sign(c.slice(0, i))) ? c.slice(0, i) : null; };
  const cookie = (name, value, age) => `${name}=${value}; Path=/; Max-Age=${age}; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}`;

  const hits = new Map();
  setInterval(() => { for (const [k, x] of hits) if (x.until < Date.now()) hits.delete(k); }, 60_000).unref();
  const limited = (key, max, ms) => { let x = hits.get(key); if (!x || x.until < Date.now()) hits.set(key, x = { n: 0, until: Date.now() + ms }); return ++x.n > max; };

  const NAMES = "SELECT slug, name FROM startups WHERE status = 'live' ORDER BY lower(name)";
  const SOURCES = "SELECT url, source, title, published FROM items WHERE article_id = ?";
  const JOBS = "SELECT j.*, s.name, s.slug, s.category FROM jobs j JOIN startups s ON s.id = j.startup_id WHERE j.status = 'live' AND s.status = 'live' AND (j.expires IS NULL OR j.expires > ?)";
  const openJobs = (more = '', ...p) => all(`${JOBS} ${more}`, new Date().toISOString(), ...p);
  const LINKS = "SELECT url, source, title, published FROM items WHERE state = 'link' ORDER BY published DESC LIMIT 8";

  // Read from the database on every request, so new startups and articles appear at once.
  const sitePages = async () => {
    const s = await all("SELECT slug, category, created FROM startups WHERE status = 'live' ORDER BY created DESC, id"), a = await all("SELECT slug, created FROM articles WHERE status = 'live' ORDER BY created DESC, id");
    const newest = [s[0]?.created, a[0]?.created].filter(Boolean).sort().at(-1), groups = new Map();
    for (const x of s) if (!groups.has(x.category)) groups.set(x.category, x.created);
    return [['/', newest], ['/startups', s[0]?.created], ['/news', a[0]?.created], ['/jobs'], ['/jobs/post'], ['/about'], ['/submit'], ...[...groups].map(([c, at]) => [`/startups?category=${encodeURIComponent(c)}`, at]),
      ...s.map((x) => [`/startups/${x.slug}`, x.created]), ...a.map((x) => [`/news/${x.slug}`, x.created])];
  };
  // Structured data that helps search engines understand each page.
  const org = { '@type': 'Organization', '@id': `${base}/#org`, name: 'PinoyDev', url: `${base}/`, logo: `${base}/static/share.png` };
  const crumbs = (...list) => ({ '@type': 'BreadcrumbList', itemListElement: list.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: base + p })) });

  async function handle(req, res) {
    const url = new URL(req.url, 'http://x'), path = url.pathname.replace(/(.)\/+$/, '$1');
    const ip = (trustProxy && req.headers['x-forwarded-for']?.split(',').pop().trim()) || req.socket.remoteAddress;
    const cookies = Object.fromEntries((req.headers.cookie ?? '').split(/;\s*/).map((c) => [c.slice(0, c.indexOf('=')), c.slice(c.indexOf('=') + 1)]));
    const send = (status, body, headers = {}) => { res.writeHead(status, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache', ...headers }); res.end(req.method === 'HEAD' ? undefined : body); };
    const go = (to, status = 303, headers = {}) => send(status, '', { location: to, ...headers });
    const html = async (title, body, o = {}) => {
      // Page loads by people's browsers and by bots. Leaves out admins, errors, and pages our own script fetches.
      if (req.method === 'GET' && !o.status && !isAdmin && !path.startsWith('/admin') && !req.headers['sec-purpose'] && ['document', undefined].includes(req.headers['sec-fetch-dest'])) await count.load(req.headers['user-agent']);
      return page(title, body, o);
    };
    const page = (title, body, o) => send(o.status ?? 200, V.page({ title: title ? `${title} | PinoyDev` : 'Philippine startups: directory and news | PinoyDev', description: o.description ?? 'A directory of startups built in the Philippines, with daily news about them.', path, body, noindex: o.noindex, base, canonical: o.canonical, type: o.type, published: o.published, ld: o.ld }), o.headers);
    const missing = () => html('Page not found', V.message('Page not found', 'That page does not exist, or it was removed.'), { status: 404, noindex: true });
    const tooMany = () => html('Too many tries', V.message('Too many tries', 'Wait a few minutes, then try again.'), { status: 429, noindex: true });
    let m;

    if (isSpam(url)) return send(410, 'Gone', { 'content-type': 'text/plain' });
    if (path === '/healthz') return send(200, 'ok', { 'content-type': 'text/plain' });
    const voter = unseal(cookies.v), isAdmin = (adminPassword || adminHash) && Number(unseal(cookies.a)?.split(':')[1]) > Date.now();

    if (req.method === 'POST') {
      // Forms only work from our own pages.
      const from = req.headers.origin ?? '';
      if (!URL.canParse(from) || new URL(from).host !== req.headers.host) return html('Not allowed', V.message('That did not work', 'Open the page again and retry.'), { status: 403, noindex: true });
      const upload = path === '/admin/import' && isAdmin;
      if (path === '/hit') {
        const seen = (url.searchParams.get('p') ?? '').replace(/(.)\/+$/, '$1'), [, dir, slug] = seen.match(/^\/(news|startups)\/([a-z0-9-]+)$/) ?? [];
        const real = dir ? await one(`SELECT 1 FROM ${dir === 'news' ? 'articles' : 'startups'} WHERE slug = ? AND status = 'live'`, slug) : ['/', '/startups', '/news', '/jobs', '/jobs/post', '/about', '/submit'].includes(seen);
        if (!real || isAdmin || botName(req.headers['user-agent']) || limited(`hit ${ip}`, 300, 6e4)) return send(204);
        const who = /^[a-f0-9]{24}$/.test(cookies.u ?? '') ? cookies.u : randomBytes(12).toString('hex');
        await count.view(who, seen, locate(ip));
        return send(204, undefined, { 'set-cookie': cookie('u', who, 31536000) });
      }
      let size = 0; const chunks = [];
      for await (const c of req) { if ((size += c.length) > (upload ? 2_000_000 : 40_000)) { res.writeHead(413, { connection: 'close' }); return res.end(); } chunks.push(c); }
      if (upload) {
        const data = await new Response(Buffer.concat(chunks), { headers: { 'content-type': req.headers['content-type'] ?? '' } }).formData().catch(() => null);
        let result;
        try { result = await importNews(db, JSON.parse(await data.get('file').text()), { publish: data.get('publish') === '1' }); }
        catch (e) { result = { error: e.expected ? e.message : 'That is not a JSON file. Choose the file made by the pinoydev-news skill.' }; }
        return html('Upload news', V.imported(result), { status: result.error ? 422 : 200, noindex: true });
      }
      const form = new URLSearchParams(Buffer.concat(chunks).toString());

      if (m = path.match(/^\/startups\/([a-z0-9-]+)\/vote$/)) {
        const s = await one("SELECT id FROM startups WHERE slug = ? AND status = 'live'", m[1]);
        if (!s) return missing();
        if (limited(`vote ${ip}`, 40, 36e5)) return tooMany();
        const who = voter ?? randomBytes(12).toString('hex');
        if (!(await run('DELETE FROM votes WHERE startup_id = ? AND voter = ?', s.id, who))) await run('INSERT INTO votes VALUES (?,?) ON CONFLICT DO NOTHING', s.id, who);
        await run('UPDATE startups SET votes = (SELECT count(*) FROM votes WHERE startup_id = startups.id) WHERE id = ?', s.id);
        const ref = req.headers.referer, back = ref && URL.canParse(ref) && new URL(ref).host === req.headers.host ? new URL(ref) : null;
        return go(back ? '/' + (back.pathname + back.search).replace(/^\/+/, '') : `/startups/${m[1]}`, 303, { 'set-cookie': cookie('v', sealed(who), 31536000) });
      }
      if (path === '/submit') {
        const thanks = () => html('Sent', V.message('Thanks, we have it', 'We will read it and email you if we have a question.'), { noindex: true });
        if (form.get('company_fax')) return thanks();
        const { v, errors, row: r } = checkStartup(form);
        if (errors.length) return html('Add your startup', V.submit({ v, errors }), { status: 422, noindex: true });
        if (limited(`submit ${ip}`, 5, 36e5)) return tooMany();
        await run("INSERT INTO startups (slug, name, tagline, url, category, city, founders, founded, revenue, story, email, source, status, created) VALUES (?,?,?,?,?,?,?,?,?,?,?,'founder','pending',?)",
          await freeSlug(db, 'startups', r.name), r.name, r.tagline, new URL(r.url).href, r.category, r.city || null, r.founders || null, r.founded, r.revenue, r.story || null, r.email, new Date().toISOString());
        await fillPlaces(db);
        return thanks();
      }
      if (path === '/jobs/post') {
        const thanks = () => html('Sent', V.message('Thanks, we have it', 'We will check the job and email you if we have a question.'), { noindex: true });
        if (form.get('company_fax')) return thanks();
        const { v, errors } = checkJob(form), s = await one("SELECT id FROM startups WHERE slug = ? AND status = 'live'", v.startup);
        if (v.startup && !s) errors.push('Choose a startup from the list.');
        if (!errors.length && await one('SELECT 1 FROM jobs WHERE url = ?', new URL(v.url).href)) errors.push('That job post is already on the site or waiting for review.');
        if (errors.length) return html('Post a job', V.postJob({ v, errors, startups: await all(NAMES) }), { status: 422, noindex: true });
        if (limited(`job ${ip}`, 10, 36e5)) return tooMany();
        const at = new Date().toISOString();
        await run("INSERT INTO jobs (startup_id, source, url, title, place, city, remote, kind, field, posted, rank, status, email) VALUES (?,'founder',?,?,?,?,?,?,?,?,?,'pending',?) ON CONFLICT DO NOTHING", s.id, new URL(v.url).href, v.title, v.city || 'Philippines', v.city || null, v.remote, v.kind, fieldOf(v.title), at, at, v.email);
        return thanks();
      }
      if (path === '/admin/login') {
        if (limited(`login ${ip}`, 8, 9e5)) return tooMany();
        if (!correct(form.get('password') ?? '')) return html('Admin', V.login(true), { status: 401, noindex: true });
        return go('/admin', 303, { 'set-cookie': cookie('a', sealed(`admin:${Date.now() + 7 * 864e5}`), 604800) });
      }
      if (isAdmin && (m = path.match(/^\/admin\/jobs\/(\d+)\/(live|delete)$/))) {
        const at = Date.now();
        if (m[2] === 'delete') await run("DELETE FROM jobs WHERE id = ? AND source = 'founder'", +m[1]);
        else await run("UPDATE jobs SET status = 'live', posted = ?, rank = ?, expires = ? WHERE id = ? AND status = 'pending'", new Date(at).toISOString(), new Date(at).toISOString(), new Date(at + 30 * 864e5).toISOString(), +m[1]);
        return go('/admin');
      }
      if (isAdmin && (m = path.match(/^\/admin\/(startups|articles)\/(\d+)\/(live|draft|delete)$/))) {
        const [, table, id, does] = m;
        if (does === 'delete') await run(`DELETE FROM ${table} WHERE id = ? AND status != 'live'`, +id);
        else if (does === 'live' && table === 'startups') {
          // Approving a founder's version replaces the listing we made for the same website.
          const s = await one('SELECT * FROM startups WHERE id = ?', +id), site = (u) => new URL(u).hostname.replace(/^www\./, '');
          const ours = s?.source === 'founder' && (await all("SELECT * FROM startups WHERE source = 'pinoydev' AND id != ?", s.id)).find((o) => site(o.url) === site(s.url));
          await db.tx(async (t) => {
            if (ours) {
              await t.run('UPDATE votes SET startup_id = ? WHERE startup_id = ? AND voter NOT IN (SELECT voter FROM votes WHERE startup_id = ?)', s.id, ours.id, s.id);
              await t.run('UPDATE jobs SET startup_id = ? WHERE startup_id = ?', s.id, ours.id);
              await t.run('DELETE FROM startups WHERE id = ?', ours.id); await t.run('UPDATE startups SET slug = ?, votes = ? WHERE id = ?', ours.slug, ours.votes, s.id);
            }
            await t.run("UPDATE startups SET status = 'live' WHERE id = ?", +id);
          });
        } else await run(`UPDATE ${table} SET status = ? WHERE id = ?`, does === 'live' ? 'live' : table === 'startups' ? 'pending' : 'draft', +id);
        return go('/admin');
      }
      return missing();
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(405, '', { allow: 'GET, HEAD, POST' });

    if (m = path.match(/^\/static\/((?:fonts\/)?[a-z0-9-]+(\.[a-z0-9]+))$/)) {
      const file = TYPES[extname(m[1])] && await readFile(new URL(`../public/${m[1]}`, import.meta.url)).catch(() => null);
      return file ? send(200, file, { 'content-type': TYPES[extname(m[1])], // Our pages ask for files with the current version, so those can be kept for a year. Any other version is checked each time.
        'cache-control': m[1].startsWith('fonts/') || url.searchParams.get('v') === V.V ? 'public, max-age=31536000, immutable' : 'no-cache' }) : missing();
    }
    const voted = new Set(voter ? (await all('SELECT startup_id FROM votes WHERE voter = ?', voter)).map((r) => r.startup_id) : []);

    if (path === '/') {
      const feature = await one("SELECT * FROM articles WHERE status = 'live' AND kind = 'feature' ORDER BY created DESC, id DESC LIMIT 1");
      return html('', V.home({ feature,
      // Ties are reshuffled each day (Manila time) so every startup gets a turn on the front page.
      top: await all("SELECT * FROM startups WHERE status = 'live' ORDER BY votes DESC, (id * ?) % 9973, id LIMIT 10", 1009 + 7 * (Math.floor((Date.now() + 288e5) / 864e5) % 1000)),
      news: await all("SELECT * FROM articles WHERE status = 'live' AND id != ? ORDER BY created DESC LIMIT 6", feature?.id ?? 0), links: await all(LINKS), jobs: V.mixed(await openJobs('ORDER BY j.rank DESC, j.id LIMIT 200')).slice(0, 5),
      count: (await one("SELECT count(*) n FROM startups WHERE status = 'live'")).n, used: (await all("SELECT category c FROM startups WHERE status = 'live' GROUP BY c ORDER BY count(*) DESC, c")).map((r) => r.c), voted }), {
      description: `Find ${(await one("SELECT count(*) n FROM startups WHERE status = 'live'")).n} startups built in the Philippines, from fintech to farming, and read short daily news about Filipino founders.`,
      ld: [org, { '@type': 'WebSite', name: 'PinoyDev', url: `${base}/`, publisher: { '@id': org['@id'] } }] });
    }
    if (path === '/startups') {
      const q = (url.searchParams.get('q') ?? '').trim().slice(0, 60), used = (await all("SELECT DISTINCT category c FROM startups WHERE status = 'live' ORDER BY c")).map((r) => r.c);
      const category = used.find((c) => c === url.searchParams.get('category')) ?? '', sort = ['new', 'revenue'].find((s) => s === url.searchParams.get('sort')) ?? 'votes';
      const like = `%${q.toLowerCase().replace(/[\\%_]/g, '\\$&')}%`;
      const list = await all(`SELECT * FROM startups WHERE status = 'live' AND (? = '' OR category = ?) AND (lower(name) LIKE ? ESCAPE '\\' OR lower(tagline) LIKE ? ESCAPE '\\' OR lower(coalesce(city, '') || ' ' || coalesce(province, '') || ' ' || coalesce(region, '') || ' ' || coalesce(island, '')) LIKE ? ESCAPE '\\')
        ORDER BY ${{ votes: 'votes DESC,', new: '', revenue: 'revenue IS NULL, revenue DESC,' }[sort]} created DESC, id LIMIT 500`, category, category, like, like, like);
      const at = category ? `/startups?category=${encodeURIComponent(category)}` : '/startups';
      return html(category ? `${category} startups in the Philippines` : 'List of startups in the Philippines', V.startups({ list, q, category, sort, used, voted }), { noindex: !!q, canonical: at,
        description: V.clip(`${list.length} ${category ? `${category} ` : ''}startup${list.length === 1 ? '' : 's'} in the Philippines${list.length ? `, including ${list.slice(0, 4).map((s) => s.name).join(', ')}` : ''}. See what each one does and vote for your favorites.`),
        ld: [crumbs(['Startups', '/startups'], ...(category ? [[category, at]] : [])), { '@type': 'ItemList', numberOfItems: list.length, itemListElement: list.slice(0, 50).map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: `${base}/startups/${s.slug}` })) }] });
    }
    if (m = path.match(/^\/startups\/([a-z0-9-]+)$/)) {
      const s = await one("SELECT * FROM startups WHERE slug = ? AND status = 'live'", m[1]);
      if (!s) return missing();
      const word = new RegExp(`(?<![\\p{L}\\p{N}])${s.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'u'); // whole name, same capitals
      const related = (await all("SELECT * FROM articles WHERE status = 'live' ORDER BY created DESC LIMIT 1000")).filter((a) => word.test(a.title + '\n' + a.body)).slice(0, 5);
      const kind = s.category === 'Other' ? 'startup' : `${s.category} startup`, at = `/startups/${s.slug}`;
      return html(`${s.name}: ${kind} in the Philippines`, V.startup({ s, voted, related, jobs: await openJobs('AND j.startup_id = ? ORDER BY j.rank DESC, j.id LIMIT 100', s.id), similar: await all("SELECT slug, name, tagline FROM startups WHERE status = 'live' AND category = ? AND id != ? ORDER BY votes DESC, (id * 1009 + ?) % 97, id LIMIT 5", s.category, s.id, s.id * 31) }), {
        description: V.clip(`${s.name}: ${s.tagline.replace(/[.\s]+$/, '')}. ${kind[0].toUpperCase()}${kind.slice(1)} ${V.wherePlace(s) ? `based in ${V.wherePlace(s)}` : 'in the Philippines'}${s.founders ? `, founded by ${s.founders}` : ''}.`),
        ld: [crumbs(['Startups', '/startups'], [s.name, at]), { '@type': 'Organization', name: s.name, url: s.url, description: s.tagline, ...(s.founded && { foundingDate: String(s.founded) }), ...((s.city || s.region) && { address: { '@type': 'PostalAddress', ...(s.city && { addressLocality: s.city }), ...(s.region && { addressRegion: s.province ?? s.region }), addressCountry: 'PH' } }) }] });
    }
    if (path === '/news') {
      const p = Math.min(1000, Math.max(1, parseInt(url.searchParams.get('page')) || 1));
      const list = await all("SELECT * FROM articles WHERE status = 'live' ORDER BY created DESC LIMIT 21 OFFSET ?", (p - 1) * 20);
      return html(p > 1 ? `Philippine startup news, page ${p}` : 'Philippine startup news', V.news({ list: list.slice(0, 20), links: p === 1 ? await all(LINKS) : [], p, more: list.length > 20 }), { canonical: p > 1 ? `/news?page=${p}` : '/news', noindex: !list.length, ld: [crumbs(['News', '/news'])], description: 'Short summaries of news about startups, founders and funding in the Philippines, with links to the original reports.' });
    }
    if (m = path.match(/^\/news\/([a-z0-9-]+)$/)) {
      const a = await one("SELECT * FROM articles WHERE slug = ? AND status = 'live'", m[1]);
      if (a) {
        const sources = await all(SOURCES, a.id), at = `/news/${a.slug}`;
        return html(a.title, V.article({ a, sources }), { description: V.clip(a.summary), type: 'article', published: a.created,
          ld: [crumbs(['News', '/news'], [a.title, at]), { '@type': 'NewsArticle', headline: a.title, description: a.summary, datePublished: a.created, mainEntityOfPage: base + at, image: `${base}/static/share.png`, author: org, publisher: org, ...(sources.length && { isBasedOn: sources.map((s) => s.url) }) }] });
      }
    }
    if (path === '/jobs') {
      const every = await openJobs('ORDER BY j.rank DESC, j.id LIMIT 1000'), pick = (k, from) => from.find((x) => x === url.searchParams.get(k)) ?? '';
      const q = (url.searchParams.get('q') ?? '').trim().slice(0, 60), low = q.toLowerCase(), city = pick('city', [...JOB_CITIES, 'Remote']), field = pick('field', JOB_FIELDS);
      const found = every.filter((j) => (!field || j.field === field) && (!city || (city === 'Remote' ? j.remote : j.city === city)) && (!low || `${j.title} ${j.name} ${j.place}`.toLowerCase().includes(low)));
      const checked = (await one('SELECT max(ok) at FROM job_sources')).at, teams = new Set(every.map((j) => j.slug)).size;
      return html('Startup jobs in the Philippines', V.jobs({ list: V.mixed(found), q, city, field, checked, cities: [...JOB_CITIES, 'Remote'].filter((c) => c === 'Remote' ? every.some((j) => j.remote) : every.some((j) => j.city === c)), fields: JOB_FIELDS.filter((f) => every.some((j) => j.field === f)) }), { canonical: '/jobs', noindex: !!(q || city || field),
        ld: [crumbs(['Jobs', '/jobs'])], description: every.length ? `${every.length} open job${every.length === 1 ? '' : 's'} at ${teams} Philippine startup${teams === 1 ? '' : 's'}, checked daily. Filter by city, remote work and type of work, then apply on the startup's own page.` : 'Open jobs at startups in the Philippines.' });
    }
    if (path === '/jobs/post') return html('Post a startup job', V.postJob({ v: { startup: url.searchParams.get('startup') ?? '' }, startups: await all(NAMES) }), { description: 'Post a job at your Philippine startup for free. Each post is checked first and stays up for 30 days.' });
    if (path === '/submit') {
      const s = await one("SELECT name, tagline, url, category FROM startups WHERE slug = ? AND status = 'live'", url.searchParams.get('update') ?? '');
      return html('Add your startup', V.submit({ v: s }), { description: 'List your startup on PinoyDev for free. Open to startups based in the Philippines or started by Filipinos.' });
    }
    if (path === '/about') return html('About', V.about(contact), { description: 'How PinoyDev lists Philippine startups, writes its daily news summaries, handles corrections and protects your data.' });
    if (path === '/feed.xml' || path === '/feed') return send(200, V.rss(base, await all("SELECT * FROM articles WHERE status = 'live' ORDER BY created DESC LIMIT 30")), { 'content-type': 'application/rss+xml; charset=utf-8' });
    if (path === '/sitemap.xml') return send(200, V.sitemap(base, await sitePages()), { 'content-type': 'application/xml; charset=utf-8' });
    // What the pinoydev-news skill reads to leave out stories the site already has.
    if (path === '/known.json') return send(200, JSON.stringify({ urls: (await all("SELECT url FROM items WHERE state = 'used' ORDER BY id DESC LIMIT 2000")).map((r) => r.url), titles: (await all("SELECT title FROM articles WHERE status = 'live' ORDER BY created DESC LIMIT 60")).map((r) => r.title) }), { 'content-type': 'application/json' });
    if (path === '/robots.txt') return send(200, `User-agent: *\nDisallow: /admin\n\nSitemap: ${base}/sitemap.xml\n`, { 'content-type': 'text/plain' });
    if (path === '/admin/analytics') {
      if (!isAdmin) return html('Admin', V.login(false), { noindex: true });
      const days = [7, 30, 90].find((d) => d === Number(url.searchParams.get('days'))) ?? 30;
      return html('Analytics', V.analytics(await count.report(days)), { noindex: true, headers: { 'cache-control': 'no-store' } });
    }
    if (path === '/admin') {
      if (!isAdmin) return html('Admin', V.login(false), { noindex: true });
      return html('Admin', V.admin({ pending: await all("SELECT * FROM startups WHERE status = 'pending' ORDER BY created"),
        drafts: await Promise.all((await all("SELECT * FROM articles WHERE status = 'draft' ORDER BY created DESC")).map(async (a) => ({ ...a, sources: await all(SOURCES, a.id) }))),
        live: await all("SELECT * FROM articles WHERE status = 'live' ORDER BY created DESC LIMIT 20"), runs: await all('SELECT * FROM runs ORDER BY day DESC LIMIT 7'),
        jobs: await all("SELECT j.*, s.name, s.slug FROM jobs j JOIN startups s ON s.id = j.startup_id WHERE j.source = 'founder' ORDER BY j.status DESC, j.rank DESC"), sources: await all('SELECT * FROM job_sources ORDER BY slug') }), { noindex: true, headers: { 'cache-control': 'no-store' } });
    }
    const old = await one('SELECT target FROM redirects WHERE path = ?', path);
    return old ? go(old.target, 301) : missing();
  }

  return createServer({ requestTimeout: 20_000 }, (req, res) => {
    res.setHeader('content-security-policy', CSP); res.setHeader('x-content-type-options', 'nosniff'); res.setHeader('referrer-policy', 'strict-origin-when-cross-origin');
    handle(req, res).catch((e) => { console.error(e); if (!res.headersSent) res.writeHead(500, { 'content-type': 'text/plain' }); res.end('Something went wrong. Try again in a minute.'); });
  });
}

if (import.meta.filename === process.argv[1]) {
  const db = await open(), port = Number(process.env.PORT || 3000), base = process.env.BASE_URL || `http://localhost:${port}`;
  if (!process.env.ADMIN_PASSWORD && !process.env.ADMIN_HASH) console.log('ADMIN_PASSWORD is not set, so /admin is closed.');
  const server = app(db, { base, adminPassword: process.env.ADMIN_PASSWORD, adminHash: process.env.ADMIN_HASH, secret: process.env.SECRET, trustProxy: process.env.TRUST_PROXY === '1', contact: process.env.CONTACT_EMAIL }).listen(port, () => console.log(`PinoyDev on ${base}`));
  if (process.env.NEWS !== '0') schedule(db);
  if (process.env.JOBS !== '0') scheduleJobs(db);
  for (const sig of ['SIGTERM', 'SIGINT']) process.once(sig, () => { server.close(async () => { await db.close(); process.exit(0); }); server.closeIdleConnections(); setTimeout(() => process.exit(0), 5000).unref(); });
}

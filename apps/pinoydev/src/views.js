import { wherePlace } from './places.js';
export { wherePlace };
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { JOB_CITIES } from './jobs.js';
// Changes whenever a file in public/ does, so browsers never mix new pages with old styles or pictures.
const PUBLIC = new URL('../public/', import.meta.url);
export const V = readdirSync(PUBLIC, { withFileTypes: true }).filter((f) => f.isFile()).map((f) => f.name).sort().reduce((x, f) => x.update(readFileSync(new URL(f, PUBLIC))), createHash('sha256')).digest('hex').slice(0, 10);
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
const show = (v) => v == null || v === false ? '' : Array.isArray(v) ? v.map(show).join('') : v instanceof Safe ? v.s : String(v).replace(/[&<>"']/g, (c) => ESC[c]);
export const h = (parts, ...vals) => new Safe(parts.reduce((out, p, i) => out + show(vals[i - 1]) + p));

export const CATEGORIES = ['Fintech', 'Commerce', 'Business tools', 'Jobs', 'Health', 'Agriculture', 'Logistics', 'Education', 'Media', 'Games', 'Developer tools', 'AI', 'Climate', 'Travel', 'Hardware', 'Government', 'Other'];
const day = (iso) => new Date(iso).toLocaleDateString('en-PH', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric', year: 'numeric' });
const pesos = (n) => '₱' + Number(n).toLocaleString('en-PH');
const host = (u) => new URL(u).hostname.replace(/^www\./, '');
// In articles, a line like ![What it shows](/static/name.png) is a picture from public/.
const PICTURE = /^!\[([^\]]+)\]\((\/static\/[a-z0-9-]+\.png)\)$/;
const body = (t) => t.split(/\n+/).filter(Boolean).map((p) => { const m = p.match(PICTURE); return m ? h`<figure><img src="${m[2]}?v=${V}" alt="${m[1]}"><figcaption>${m[1]}</figcaption></figure>` : h`<p>${p}</p>`; });
const paras = (t) => (t ?? '').split(/\n+/).filter(Boolean).map((p) => h`<p>${p}</p>`);
const tone = (cat) => 't' + (Math.max(0, CATEGORIES.indexOf(cat)) % 5);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

// Text for search results: whole words, about as long as Google shows.
export const clip = (t, max = 158) => { t = t.replace(/\s+/g, ' ').trim(); return t.length <= max ? t : t.slice(0, max - 1).replace(/[\s,;:.]+\S*$/, '') + '…'; };

// Links to other websites open a new tab. Done on the finished page, so no link can miss it.
const newTabs = (html, base) => html.replace(/<a (?=[^>]*\bhref="(https?:\/\/[^"]*)")(?![^>]*\btarget=)/g, (a, url) => `${url}/`.startsWith(`${base}/`) ? a : '<a target="_blank" ');

export function page({ title, description, path, body, noindex, base, canonical = path, type = 'website', published, ld }) {
  const url = base + canonical;
  const nav = [['/startups', 'Startups'], ['/jobs', 'Jobs'], ['/news', 'News'], ['/about', 'About']];
  return newTabs(h`<!DOCTYPE html>
<html lang="en-PH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${description}">
${noindex ? h`<meta name="robots" content="noindex">` : h`<link rel="canonical" href="${url}"><meta name="robots" content="max-image-preview:large">`}
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:site_name" content="PinoyDev"><meta property="og:type" content="${type}"><meta property="og:url" content="${url}"><meta property="og:locale" content="en_PH">
<meta property="og:image" content="${base}/static/share.png?v=${V}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="PinoyDev: startups built in the Philippines"><meta name="twitter:card" content="summary_large_image">
${published && h`<meta property="article:published_time" content="${published}">`}${ld && !noindex && new Safe(`<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }).replace(/</g, '\\u003c')}</script>`)}
<link rel="icon" href="/static/icon.svg?v=${V}"><link rel="alternate" type="application/rss+xml" title="PinoyDev news" href="/feed.xml">
<link rel="preload" href="/static/fonts/barlow-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<meta name="theme-color" content="#0b1826"><link rel="stylesheet" href="/static/style.css?v=${V}"><script src="/static/app.js?v=${V}" defer></script></head><body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap"><a class="logo" href="/">Pinoy<span>Dev</span></a>
<nav aria-label="Main">${nav.map(([u, t]) => h`<a href="${u}"${path.startsWith(u) ? h` aria-current="page"` : ''}>${t}</a>`)}</nav>
<a class="btn" href="/submit">Add your startup</a></div></header>
<main id="main" class="wrap">${body}</main>
<footer class="wrap foot"><p>PinoyDev lists startups built in the Philippines and the news about them.</p><p><a href="/submit">Add your startup</a> <a href="/jobs/post">Post a job</a> <a href="/feed.xml">RSS</a> <a href="/about">About and corrections</a></p></footer>
</body></html>`.toString(), base);
}

const row = (s, voted) => h`<li class="startup">
<div class="plate ${tone(s.category)}" aria-hidden="true">${s.name.replace(/[^\p{L}\p{N}]/gu, '').slice(0, 2).toUpperCase()}</div>
<div class="what"><h3><a href="/startups/${s.slug}">${s.name}</a></h3><p>${s.tagline}</p>
<p class="meta"><a href="/startups?category=${encodeURIComponent(s.category)}">${s.category}</a>${(s.city || s.province || s.region) && h`<span>${s.city || s.province || s.region}</span>`}${s.revenue != null && h`<span class="money">${pesos(s.revenue)} a month</span>`}</p></div>
${vote(s, voted)}</li>`;
const vote = (s, voted) => h`<form method="post" action="/startups/${s.slug}/vote"><button class="vote" aria-pressed="${voted.has(s.id) ? 'true' : 'false'}" aria-label="${voted.has(s.id) ? 'Remove your vote for' : 'Vote for'} ${s.name}, ${plural(s.votes, 'vote')}"><svg viewBox="0 0 12 8" aria-hidden="true"><path d="M6 0l6 8H0z"/></svg>${s.votes}</button></form>`;
const featured = (a) => a.kind === 'feature' && h`<span class="tag">Featured</span>`;
const story = (a) => h`<li><time datetime="${a.created}">${day(a.created)}${featured(a)}</time><h3><a href="/news/${a.slug}">${a.title}</a></h3><p>${a.summary}</p></li>`;
const link = (i) => h`<li><a href="${i.url}" rel="noopener">${i.title}</a> <span>${i.source}, ${day(i.published)}</span></li>`;

export const JOB_KINDS = ['Full-time', 'Part-time', 'Contract', 'Internship'];
// Newest first, but no startup takes more than two places in a row of ten while others are waiting.
export const mixed = (list) => { const out = [], wait = [...list]; while (wait.length) { const recent = out.slice(-9), i = wait.findIndex((j) => recent.filter((r) => r.slug === j.slug).length < 2); out.push(...wait.splice(Math.max(0, i), 1)); } return out; };
const job = (j, own) => h`<li class="startup job"><div class="what"><h3><a href="${j.url}" rel="noopener ugc">${j.title}</a></h3>
<p class="meta">${!own && h`<a href="/startups/${j.slug}">${j.name}</a>`}<span>${j.place}</span>${j.remote ? h`<span class="money">Remote</span>` : ''}${j.kind && h`<span>${j.kind}</span>`}${j.posted && h`<time datetime="${j.posted}">${day(j.posted)}</time>`}</p></div></li>`;

const chips = (used, current) => h`<nav class="chips" aria-label="Categories"><a href="/startups"${current === '' ? h` aria-current="page"` : ''}>All</a>${used.map((c) => h`<a href="/startups?category=${encodeURIComponent(c)}"${c === current ? h` aria-current="page"` : ''}>${c}</a>`)}</nav>`;

// The newest feature, above the lists. Its picture is the first one in the article.
const spotlight = (a) => { const pic = a.body.split(/\n+/).map((p) => p.match(PICTURE)).find(Boolean); return h`<article class="spot card">${pic && h`<img src="${pic[2]}?v=${V}" alt="">`}<div><p class="meta">${featured(a)}<time datetime="${a.created}">${day(a.created)}</time></p><h2><a href="/news/${a.slug}">${a.title}</a></h2><p>${a.summary}</p></div></article>`; };
export const home = ({ feature, top, news, links, jobs = [], count, used, voted }) => h`
<section class="hero"><h1>Startups built in the Philippines</h1><p>See who is building what, and follow the news.</p>
<form class="search" action="/startups" role="search"><input type="search" name="q" aria-label="Search startups" placeholder="Search ${count} startups" maxlength="60"><button class="btn">Search</button></form></section>
${chips(used)}
${feature && spotlight(feature)}
<div class="split"><section><div class="head"><h2>Startups</h2><a href="/startups">See all ${count}</a></div><ul class="list panel">${top.map((s) => row(s, voted))}</ul></section>
<section>${jobs.length > 0 && h`<div class="head"><h2>New jobs</h2><a href="/jobs">See all</a></div><ul class="list panel">${jobs.map((j) => job(j))}</ul>`}<div class="head"><h2>News</h2><a href="/news">See all</a></div><ul class="stories panel">${news.map(story)}</ul>
${links.length > 0 && h`<div class="head"><h2>Headlines elsewhere</h2></div><ul class="links panel">${links.map(link)}</ul>`}</section></div>`;

export const startups = ({ list, q, category, sort, used, voted }) => h`
<div class="head big"><h1>${category || 'Startups'}</h1><p id="count" role="status">${plural(list.length, 'startup')}</p></div>
${chips(used, category)}
<form class="filters" action="/startups" data-live>${category && h`<input type="hidden" name="category" value="${category}">`}<label>Search<input type="search" name="q" value="${q}" maxlength="60"></label>
<label>Sort by<select name="sort">${[['votes', 'Most votes'], ['new', 'Newest'], ['revenue', 'Highest revenue']].map(([v, t]) => h`<option value="${v}"${v === sort ? h` selected` : ''}>${t}</option>`)}</select></label>
<button class="btn">Show</button></form>
<div id="results">${list.length ? h`<ul class="list grid">${list.map((s) => row(s, voted))}</ul>` : h`<p class="empty">No startups match. <a href="/startups">Show all startups</a> or <a href="/submit">add one</a>.</p>`}</div>`;

const options = (label, name, all, list, now) => h`<label>${label}<select name="${name}"><option value="">${all}</option>${list.map((x) => h`<option${x === now ? h` selected` : ''}>${x}</option>`)}</select></label>`;
export const jobs = ({ list, q, city, field, cities, fields, checked }) => h`
<div class="head big"><h1>Jobs</h1><p id="count" role="status">${plural(list.length, 'open job')}</p></div>
<p class="lead intro">Work at a Philippine startup. Every job here is based in the country or remote for people living in it. <a href="/jobs/post">Post a job for free</a>.</p>
<form class="filters" action="/jobs" data-live><label>Search<input type="search" name="q" value="${q}" maxlength="60" placeholder="Job title or startup"></label>
${options('Place', 'city', 'Anywhere in the Philippines', cities, city)}${options('Type of work', 'field', 'All types', fields, field)}<button class="btn">Show</button></form>
<div id="results">${list.length ? h`<ul class="list grid">${list.map((j) => job(j))}</ul>` : h`<p class="empty">No jobs match. <a href="/jobs">Show all jobs</a>.</p>`}</div>
<p class="note">Jobs come from the startups' own careers pages${checked && `, last checked ${day(checked)}`}. You apply on their page, and closed jobs are removed at the next check.</p>`;

export const startup = ({ s, voted, related, jobs = [], similar = [] }) => h`<article class="detail">
<div class="title"><div class="plate ${tone(s.category)}" aria-hidden="true">${s.name.replace(/[^\p{L}\p{N}]/gu, '').slice(0, 2).toUpperCase()}</div><div><h1>${s.name}</h1><p class="lead">${s.tagline}</p></div>${vote(s, voted)}</div>
<dl><div><dt>Website</dt><dd><a href="${s.url}" rel="noopener ugc">${host(s.url)}</a></dd></div><div><dt>Category</dt><dd><a href="/startups?category=${encodeURIComponent(s.category)}">${s.category}</a></dd></div>
${wherePlace(s) && h`<div><dt>Based in</dt><dd>${wherePlace(s)}</dd></div>`}${s.region && h`<div><dt>Region</dt><dd>${s.region}, ${s.island}</dd></div>`}${s.founders && h`<div><dt>Founders</dt><dd>${s.founders}</dd></div>`}${s.founded && h`<div><dt>Started</dt><dd>${s.founded}</dd></div>`}
${s.revenue != null && h`<div><dt>Revenue, reported by founder</dt><dd class="money">${pesos(s.revenue)} a month</dd></div>`}</dl>
${s.story ? h`<h2>${s.source === 'pinoydev' ? `About ${s.name}` : 'The story'}</h2><div class="prose">${paras(s.story)}</div>` : ''}
${s.source === 'pinoydev' && h`<p class="note">PinoyDev wrote this listing from public information. If this is your startup, <a href="/submit?update=${s.slug}">send the full story</a>.</p>`}
${jobs.length > 0 && h`<h2>Open jobs</h2><ul class="list panel">${jobs.slice(0, 8).map((j) => job(j, true))}</ul>${jobs.length > 8 && h`<p class="pager"><a href="/jobs?q=${encodeURIComponent(s.name)}">See all ${jobs.length} jobs</a></p>`}`}
${related.length > 0 && h`<h2>In the news</h2><ul class="stories panel">${related.map(story)}</ul>`}
${similar.length > 0 && h`<h2>${s.category === 'Other' ? 'More startups' : `More in ${s.category}`}</h2><ul class="links panel">${similar.map((o) => h`<li><a href="/startups/${o.slug}">${o.name}</a><p>${o.tagline}</p></li>`)}</ul>`}</article>`;

export const news = ({ list, links, p, more }) => h`<div class="head big"><h1>News</h1></div>
<div class="split"><ul class="stories panel wide">${list.map(story)}</ul><aside>${links.length > 0 && h`<div class="head"><h2>Headlines elsewhere</h2></div><ul class="links panel">${links.map(link)}</ul>`}</aside></div>
<p class="pager">${p > 1 && h`<a href="/news?page=${p - 1}">Newer</a>`} ${more && h`<a href="/news?page=${p + 1}">Older</a>`}</p>`;

export const article = ({ a, sources }) => h`<article class="prose read"><h1>${a.title}</h1><p class="meta"><time datetime="${a.created}">${day(a.created)}</time>${featured(a)}</p>
${a.kind !== 'archive' && h`<p class="lead">${a.summary}</p>`}${body(a.body)}
${sources.length > 0 && h`<section class="sources"><h2>${a.kind === 'feature' ? 'Sources' : sources.length > 1 ? 'Read the full reports' : 'Read the full report'}</h2><ul class="links">${sources.map(link)}</ul></section>`}
${a.kind === 'summary' ? h`<p class="note">AI wrote this summary from the reporting above. <a href="/about">Tell us about a mistake</a>.</p>` : a.kind === 'archive' && h`<p class="note">From the PinoyDev archive.</p>`}</article>`;

const field = (label, name, v, attrs = '', hint = '') => h`<label>${label}${hint && h`<small>${hint}</small>`}<input name="${name}" value="${v[name]}" ${new Safe(attrs)}></label>`;
export const submit = ({ v = {}, errors = [] }) => h`<div class="narrow"><h1>Add your startup</h1><p class="lead">For startups based in the Philippines or started by Filipinos. We read each one before it goes live.</p>
${errors.length > 0 && h`<div class="errors" role="alert"><p>Please fix:</p><ul>${errors.map((e) => h`<li>${e}</li>`)}</ul></div>`}
<form class="form" method="post" action="/submit">
${field('Startup name', 'name', v, 'required maxlength="60"')}
${field('What it does, in one line', 'tagline', v, 'required maxlength="100"')}
${field('Website', 'url', v, 'required type="url" maxlength="200" placeholder="https://"')}
<label>Category<select name="category" required><option value="">Choose one</option>${CATEGORIES.map((c) => h`<option${c === v.category ? h` selected` : ''}>${c}</option>`)}</select></label>
${field('City', 'city', v, 'maxlength="60"', 'Optional')}
${field('Founders', 'founders', v, 'maxlength="160"', 'Optional')}
${field('Year started', 'founded', v, 'inputmode="numeric" maxlength="4"', 'Optional')}
${field('Monthly revenue in pesos', 'revenue', v, 'inputmode="numeric" maxlength="14"', 'Optional, and shown publicly')}
<label>Your story<small>Optional. How it started, who pays, what worked and what didn't.</small><textarea name="story" rows="8" maxlength="6000">${v.story}</textarea></label>
${field('Your email', 'email', v, 'required type="email" maxlength="160"', 'Never shown. We only use it about this listing.')}
<label class="trap" aria-hidden="true">Leave this empty<input name="company_fax" tabindex="-1" autocomplete="off"></label>
<button class="btn">Send for review</button></form></div>`;

export const postJob = ({ v = {}, errors = [], startups }) => h`<div class="narrow"><h1>Post a job</h1><p class="lead">Free, for startups listed on PinoyDev. The job must be in the Philippines, or remote for people living here. We check each post, and it stays up for 30 days.</p>
${errors.length > 0 && h`<div class="errors" role="alert"><p>Please fix:</p><ul>${errors.map((e) => h`<li>${e}</li>`)}</ul></div>`}
<form class="form" method="post" action="/jobs/post">
<label><span>Startup <small>Not listed yet? <a href="/submit">Add it first</a>.</small></span><select name="startup" required><option value="">Choose one</option>${startups.map((s) => h`<option value="${s.slug}"${s.slug === v.startup ? h` selected` : ''}>${s.name}</option>`)}</select></label>
${field('Job title', 'title', v, 'required maxlength="100"')}
${options('City or province', 'city', 'Choose one', JOB_CITIES, v.city)}
<label class="check"><input type="checkbox" name="remote" value="1"${v.remote ? h` checked` : ''}> Can be done remotely from anywhere in the Philippines</label>
<label>Type of job<select name="kind" required><option value="">Choose one</option>${JOB_KINDS.map((k) => h`<option${k === v.kind ? h` selected` : ''}>${k}</option>`)}</select></label>
${field('Link to the job post', 'url', v, 'required type="url" maxlength="400" placeholder="https://"', 'Where people read more and apply')}
${field('Your work email', 'email', v, 'required type="email" maxlength="160"', 'Never shown. We only use it about this job.')}
<label class="trap" aria-hidden="true">Leave this empty<input name="company_fax" tabindex="-1" autocomplete="off"></label>
<button class="btn">Send for review</button></form></div>`;

export const message = (title, text) => h`<div class="narrow"><h1>${title}</h1><p class="lead">${text}</p><p><a href="/">Go to the home page</a></p></div>`;

export const about = (email) => h`<div class="prose read"><h1>About PinoyDev</h1>
<p>PinoyDev is a directory of startups built in the Philippines, with a daily summary of the news about them.</p>
<h2>Listings</h2><p>Founders add their own startups, and we read each one before it appears. We also add companies we find ourselves, some of them through <a href="https://startupdatabase.ph/" rel="noopener">StartupDatabase.ph</a>; those pages say that PinoyDev wrote them. Revenue figures come from founders and we do not check them.</p>
<h2>News</h2><p>Each day we look at public news feeds and AI writes short summaries of stories about Philippine startups. Every summary links to the original reporting, which has the full story. When a publisher asks AI crawlers to stay away, we show only its headline and a link.</p><p>Articles marked Featured are longer profiles of one startup by PinoyDev, based mostly on what the startup publishes about itself.</p>
<h2>Jobs</h2><p>We read open jobs from the careers pages of startups listed here, at least once a day, and show only those in the Philippines. Founders can also post jobs, which we check first. We are not a recruiter: you apply on the startup's own page. Never pay anyone to apply for a job.</p>
<h2>Corrections and removals</h2><p>${email ? h`Email <a href="mailto:${email}">${email}</a> to correct a story, change a listing, or have one removed. Publishers can also ask us to stop using their feed.` : 'A contact address will be added here before launch.'}</p>
<h2>Your data</h2><p>If you add a startup or post a job we keep your email to contact you about it, and never show it. Voting sets a cookie so you can change your vote.</p><p>We count visits ourselves with a second cookie holding a random number. We store the pages seen, the day and the country, not your internet address, and delete them after 400 days. Nothing is shared with other companies, and there are no ads.</p><p>Country data comes from <a href="https://www.nro.net/" rel="noopener">the NRO</a> (<a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener">CC BY 4.0</a>), prepared by <a href="https://github.com/sapics/ip-location-db" rel="noopener">ip-location-db</a>.</p></div>`;

export const login = (bad) => h`<div class="narrow"><h1>Admin</h1>${bad && h`<div class="errors" role="alert"><p>That password is not right.</p></div>`}<form class="form" method="post" action="/admin/login"><label>Password<input type="password" name="password" required autocomplete="current-password"></label><button class="btn">Log in</button></form></div>`;
const act = (kind, id, does, text, cls = 'plain') => h`<form method="post" action="/admin/${kind}/${id}/${does}"><button class="btn ${cls}">${text}</button></form>`;
export const admin = ({ pending, drafts, live, runs, jobs = [], sources = [] }) => h`<div class="head big"><h1>Admin</h1><a href="/admin/analytics">Analytics</a></div>
<h2>Upload news</h2><form class="form card" method="post" action="/admin/import" enctype="multipart/form-data"><label>News file<small>The JSON made by the pinoydev-news skill. Stories already on the site are left out.</small><input type="file" name="file" accept=".json,application/json" required></label><label class="check"><input type="checkbox" name="publish" value="1" checked> Publish right away</label><button class="btn">Upload</button></form>
<h2>Startups to review (${pending.length})</h2>${pending.map((s) => h`<div class="card"><h3>${s.name}</h3><p>${s.tagline}</p><p class="meta"><a href="${s.url}" rel="noopener noreferrer">${s.url}</a><span>${s.category}</span><span>${wherePlace(s)}</span><span>${s.founders}</span><span>${s.founded}</span><span>${s.revenue != null && pesos(s.revenue)}</span><span>${s.source === 'pinoydev' ? 'Found by PinoyDev' : s.email}</span></p>${paras(s.story)}<div class="acts">${act('startups', s.id, 'live', 'Approve', '')}${act('startups', s.id, 'delete', 'Delete')}</div></div>`)}
<h2>Jobs sent by founders (${jobs.filter((j) => j.status === 'pending').length} to review)</h2>${jobs.map((j) => h`<div class="card"><h3>${j.title}</h3><p class="meta"><span>${j.name}</span><span>${j.place}</span><span>${j.remote ? 'Remote' : ''}</span><span>${j.kind}</span><a href="${j.url}" rel="noopener noreferrer">${j.url}</a><span>${j.email}</span>${j.expires && h`<span>Shown until ${day(j.expires)}</span>`}</p><div class="acts">${j.status === 'pending' && act('jobs', j.id, 'live', 'Approve for 30 days', '')}${act('jobs', j.id, 'delete', 'Delete')}</div></div>`)}
<h2>Careers pages</h2><ul class="links">${sources.map((r) => h`<li><a href="/startups/${r.slug}">${r.slug}</a> <span>${r.result}. Last worked ${r.ok ? day(r.ok) : 'never'}.</span></li>`)}</ul>
<h2>News drafts (${drafts.length})</h2>${drafts.map((a) => h`<div class="card"><h3>${a.title}</h3>${featured(a)}${a.note && h`<p class="errors">Held back: ${a.note}</p>`}<p>${a.summary}</p>${body(a.body)}<ul class="links">${a.sources.map(link)}</ul><div class="acts">${act('articles', a.id, 'live', 'Publish', '')}${act('articles', a.id, 'delete', 'Delete')}</div></div>`)}
<h2>Latest news</h2><ul class="links">${live.map((a) => h`<li class="acts"><a href="/news/${a.slug}">${a.title}</a>${act('articles', a.id, 'draft', 'Take down')}</li>`)}</ul>
<h2>Daily runs</h2><ul class="links">${runs.map((r) => h`<li>${r.day}: ${r.finished ? r.result : `failed, ${r.result}`}</li>`)}</ul>`;

const num = (n) => Number(n).toLocaleString('en-PH');
const places = new Intl.DisplayNames('en', { type: 'region' });
const place = (c) => { try { return c && c !== 'ZZ' ? places.of(c) : 'Unknown'; } catch { return 'Unknown'; } };
const share = (n, all) => all ? (n && n / all < 0.01 ? 'under 1%' : `${Math.round(100 * n / all)}%`) : '0%';
const table = (caption, first, cols, rows, empty) => h`<section><h2>${caption}</h2>${rows.length ? h`<div class="panel"><table><thead><tr><th scope="col">${first}</th>${cols.map((c) => h`<th scope="col">${c}</th>`)}</tr></thead><tbody>${rows.map(([name, ...v]) => h`<tr><th scope="row">${name}</th>${v.map((x) => h`<td>${typeof x === 'number' ? num(x) : x}</td>`)}</tr>`)}</tbody></table></div>` : h`<p class="panel none">${empty}</p>`}</section>`;
const tile = (label, value, note) => h`<div class="tile"><dt>${label}</dt><dd>${num(value)}</dd><p>${note}</p></div>`;
const PAGES = { '/': 'Home', '/startups': 'Startup list', '/news': 'News list', '/jobs': 'Jobs', '/jobs/post': 'Post a job', '/about': 'About', '/submit': 'Add your startup' };

export const analytics = (r) => {
  const { traffic: t } = r, loads = t.people + t.unsure + t.botTotal, pages = (list) => list.map((p) => [h`<a href="${p.path}">${p.title ?? PAGES[p.path] ?? p.path}</a>`, p.visitors, p.views]);
  const line = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' });
  return h`<div class="analytics"><div class="head big"><h1>Analytics</h1><a href="/admin">Back to admin</a></div>
<nav class="chips" aria-label="Period">${[7, 30, 90].map((d) => h`<a href="/admin/analytics?days=${d}"${d === r.days ? h` aria-current="page"` : ''}>Last ${d} days</a>`)}</nav>
<dl class="tiles">${tile('Visitors', r.now.visitors, `${num(r.before.visitors)} in the ${r.days} days before`)}${tile('Page views', r.now.views, `${num(r.before.views)} in the ${r.days} days before`)}${tile('Visitors today', r.today.visitors, plural(r.today.views, 'page view'))}${tile('Bot page loads', t.botTotal, `${share(t.botTotal, loads)} of all page loads`)}</dl>
<section class="panel plot"><div class="head"><h2>Each day</h2><p class="legend"><span><i class="key s0"></i>Page views</span><span><i class="key s1"></i>Visitors</span></p></div><div id="chart"></div>
<details><summary>Show as a table</summary><table id="daily"><thead><tr><th scope="col">Day</th><th scope="col">Visitors</th><th scope="col">Page views</th></tr></thead><tbody>${r.daily.map((d) => h`<tr data-day="${d.day}" data-views="${d.views}" data-visitors="${d.visitors}"><th scope="row">${line(d.day)}</th><td>${num(d.visitors)}</td><td>${num(d.views)}</td></tr>`)}</tbody></table></details></section>
<div class="pair">${table('Popular startups', 'Startup', ['Visitors', 'Views'], pages(r.startups), 'No startup pages viewed in this period.')}${table('Popular news', 'Article', ['Visitors', 'Views'], pages(r.news), 'No articles viewed in this period.')}
${table('Countries', 'Country', ['Visitors', 'Share'], r.countries.map((c) => [place(c.country), c.visitors, share(c.visitors, r.now.visitors)]), 'No visitors in this period.')}${table('People or bots', 'Page loads', ['Loads', 'Share'], loads ? [['People', t.people, share(t.people, loads)], ['Not confirmed', t.unsure, share(t.unsure, loads)], ['Known bots', t.botTotal, share(t.botTotal, loads)]] : [], 'No traffic in this period.')}
${table('Bots by name', 'Bot', ['Loads'], t.bots.map((b) => [b.name, b.n]), 'No known bots in this period.')}${table('Other pages', 'Page', ['Visitors', 'Views'], pages(r.other), 'No other pages viewed in this period.')}</div>
<div class="note"><p>A visitor is one browser, so the same person on a phone and a laptop counts as two. Visitors, page views, popular pages and countries leave out bots and your own visits while logged in here.</p><p>"Not confirmed" loads look like a browser but never ran the page's script. They are often bots in disguise, and sometimes people who block scripts or leave quickly. Days follow Manila time.${r.since && ` Counting began on ${line(r.since)}.`}</p></div>
<script src="/static/analytics.js?v=${V}" defer></script></div>`;
};

export const imported = (r) => h`<div class="narrow"><h1>${r.error ? 'Nothing was uploaded' : `${plural(r.added.length, 'article')} added`}</h1>${r.error ? h`<p class="errors" role="alert">${r.error}</p>` : h`
${r.added.length > 0 && h`<ul class="links panel">${r.added.map((a) => h`<li>${a.live ? h`<a href="/news/${a.slug}">${a.title}</a>` : h`${a.title} <span>Saved as a draft</span>`}</li>`)}</ul>`}
${r.skipped.length > 0 && h`<h2>Left out (${r.skipped.length})</h2><ul class="links panel">${r.skipped.map((a) => h`<li>${a.title} <span>${a.why}</span></li>`)}</ul>`}`}<p><a href="/admin">Back to admin</a></p></div>`;

export const rss = (base, list) => h`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>PinoyDev</title><link>${base}</link><description>News about startups in the Philippines</description>${list.map((a) => h`<item><title>${a.title}</title><link>${base}/news/${a.slug}</link><guid>${base}/news/${a.slug}</guid><pubDate>${new Date(a.created).toUTCString()}</pubDate><description>${a.summary}</description></item>`)}</channel></rss>`.toString();
export const sitemap = (base, paths) => h`<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/css" href="/static/sitemap.css?v=${V}"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(([p, at]) => h`<url><loc>${base}${p}</loc>${at && h`<lastmod>${at}</lastmod>`}</url>
`)}</urlset>
`.toString();

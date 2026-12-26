{
try { localStorage.setItem('own', '1'); } catch {}      // leaves your own visits out of the count
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const num = n => Number(n).toLocaleString('en-US');
const some = (n, one) => `${num(n)} ${one}${n === 1 ? '' : 's'}`;
const date = (s, o = {}) => new Date(s + 'T00:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', ...o });
const names = new Intl.DisplayNames(['en'], { type: 'region' });
const country = c => { try { return c ? names.of(c) : 'Not known'; } catch { return c; } };
let days = 30, rows = [], at = null;

function list(id, items, empty) {
  const top = Math.max(1, ...items.map(i => i[1]));
  $(id).innerHTML = items.map(([name, n, note]) => `<li><span class="row"><span>${esc(name)}${note ? `<small>${esc(note)}</small>` : ''}</span><b>${num(n)}</b></span><i style="width:${n / top * 100}%"></i></li>`).join('') || `<li class="none">${empty}</li>`;
}

function chart() {
  const max = Math.max(...rows.map(r => r.visits)), raw = Math.max(1, max / 3), p = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].find(m => m * p >= raw) * p, top = Math.max(step, Math.ceil(max / step) * step), ticks = [];
  for (let v = 0; v <= top; v += step) ticks.push(v);
  const every = Math.ceil(rows.length / Math.max(2, Math.floor($('chart').clientWidth / 80)));
  $('chart').innerHTML = `<div class="plot">${ticks.map(v => `<span class="tick" style="bottom:${v / top * 100}%">${num(v)}</span>`).join('')}<div class="bars">${rows.map((r, i) => `<span class="slot"><i style="height:${r.visits / top * 100}%"></i>${(rows.length - 1 - i) % every === 0 ? `<small class="${i === rows.length - 1 ? 'end' : ''}">${date(r.day)}</small>` : ''}</span>`).join('')}</div></div><div class="tip" hidden></div>`;
}
function point(i) {
  at = i; const tip = $('chart').querySelector('.tip'), slots = [...$('chart').querySelectorAll('.slot')];
  slots.forEach((s, k) => s.classList.toggle('on', k === i)); tip.hidden = i === null; if (i === null) return;
  const r = rows[i]; tip.innerHTML = `<b>${some(r.visits, 'visit')}</b><br>${some(r.views, 'page view')}<br>${date(r.day, { weekday: 'short' })}`;
  const box = $('chart').getBoundingClientRect(), s = slots[i].getBoundingClientRect(), x = s.left - box.left + s.width / 2;
  tip.style.left = Math.max(0, Math.min(box.width - tip.offsetWidth, x > box.width / 2 ? x - tip.offsetWidth - 10 : x + 10)) + 'px';
}
$('chart').onpointermove = e => { const b = $('chart').querySelector('.bars')?.getBoundingClientRect(); if (b) point(Math.max(0, Math.min(rows.length - 1, Math.floor((e.clientX - b.left) / b.width * rows.length)))); };
$('chart').onpointerleave = $('chart').onblur = () => rows.length && point(null);
$('chart').onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && rows.length) { e.preventDefault(); point(Math.max(0, Math.min(rows.length - 1, (at ?? rows.length) + d))); } };

async function load() {
  const want = days;
  try {
    const r = await fetch('/admin/api/visits?days=' + days); if (!r.ok) throw 0;
    const d = await r.json(); if (want !== days) return;
    rows = d.daily; const city = s => d.cities[s] ?? s, fact = (name, n, note) => `<div><dt>${name}</dt><dd>${num(n)}<small>${note}</small></dd></div>`;
    const robots = d.robots.reduce((s, r) => s + r[1], 0), clicks = d.clicks.reduce((s, c) => s + c[1], 0);
    const old = n => d.since && d.since < d.daily[0].day ? `${num(n)} in the ${days} days before` : `Last ${days} days`;
    $('facts').innerHTML = fact('Visits', d.now.visits, old(d.before.visits)) + fact('Page views', d.now.views, old(d.before.views)) + fact('Visits today', d.today.visits, some(d.today.views, 'page view')) + fact('Booking clicks', clicks, `Last ${days} days`);
    $('since').textContent = d.since ? `Counting began ${date(d.since, { year: 'numeric' })}. Robots are left out.` : 'Counting has begun. No visits yet.';
    $('daily').innerHTML = '<thead><tr><th>Day</th><th>Visits</th><th>Page views</th></tr></thead><tbody>' + [...rows].reverse().map(r => `<tr><td>${date(r.day, { year: 'numeric' })}</td><td>${num(r.visits)}</td><td>${num(r.views)}</td></tr>`).join('') + '</tbody>';
    list('places', d.places.map(([s, n]) => [city(s), n]), 'None yet.');
    list('clicks', d.clicks.map(([s, n]) => { const [to, place] = s.split(' '); return [`${city(place)} on ${to === 'trip' ? 'Trip.com' : 'Google Flights'}`, n]; }), 'None yet.');
    list('sources', d.sources.map(([s, n]) => [s || 'Direct or not known', n]), 'No visits yet.');
    list('countries', d.countries.map(([c, n]) => [country(c), n]), 'No visits yet.');
    const seen = t => 'Last seen ' + new Date(t).toLocaleString('en-US', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    list('robots', [...d.robots.map(([b, n, t]) => [b, n, seen(t)]), ...(d.unsure ? [['Not confirmed', d.unsure, 'Probably robots']] : [])], 'No robots yet.');
    chart();
  } catch { $('since').textContent = 'Could not load the numbers. Reload the page to try again.'; }
}
$('days').onchange = e => { days = +e.target.value; at = null; load(); };
let w = $('chart').clientWidth; addEventListener('resize', () => { if (rows.length && $('chart').clientWidth !== w) { w = $('chart').clientWidth; chart(); } });
load(); setInterval(() => { if (!document.hidden && at === null) load(); }, 60000);
}

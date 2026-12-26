{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const peso = n => '₱' + Number(n).toLocaleString('en-PH');
const day = s => new Date(s + 'T00:00:00Z');
const fmt = (s, o) => day(s).toLocaleDateString('en-US', { timeZone: 'UTC', ...o });
const short = s => fmt(s, { weekday: 'short', month: 'short', day: 'numeric' });
const iso = d => d.toISOString().slice(0, 10);
const cheapest = list => [...list].sort((a, b) => a.price - b.price || (a.out < b.out ? -1 : a.out > b.out ? 1 : a.nights - b.nights));
// Counts visits without cookies. Your own are left out once you have opened the private page in this browser.
let own = false; try { own = !!localStorage.getItem('own'); } catch {}
const tell = d => { if (!navigator.webdriver) fetch('/hit', { method: 'POST', keepalive: true, body: JSON.stringify(d) }).catch(() => {}); };
tell(own ? { k: 'own' } : { k: 'view', ref: document.referrer });
let places = {}, slug, nights = 0, picked;

// Days that have already gone by are dropped, in case the daily check has stopped.
const today = new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);
const trips = (p, n = nights) => p.trips.filter(t => t.out >= today && (!n || t.nights === n));
const middle = list => { const a = list.map(t => t.price).sort((x, y) => x - y), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };

function pass(p, list) {
  const t = picked, under = Math.round((1 - t.price / middle(list)) * 100);
  const words = under >= 15 ? 'Good fare: ' : '';
  const verdict = under > 0 ? `${words}${under}% below the usual fare for these dates` : under < 0 ? `${-under}% above the usual fare for these dates` : 'About the usual fare for these dates';
  const f = p.flight && p.flight.out === t.out && p.flight.back === t.back && p.flight.price <= t.price * 1.05 ? p.flight : null;
  const trip = `https://ph.trip.com/flights/showfarefirst?dcity=mnl&acity=${encodeURIComponent(p.trip)}&ddate=${t.out}&rdate=${t.back}&triptype=rt&class=y&quantity=1&locale=en-PH&curr=PHP`;
  const google = 'https://www.google.com/travel/flights?curr=PHP&q=' + encodeURIComponent(`Flights from MNL to ${p.airport} on ${t.out} through ${t.back}`);
  const when = new Date(p.checkedFor?.[t.nights] ?? p.checked).toLocaleString('en-US', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  $('pass').innerHTML = `<div><p class="label">Manila to ${esc(p.city)} (${esc(p.airport)}) and back</p>
    <p class="price">${peso(t.price)}</p><p class="verdict ${under >= 15 ? 'good' : ''}">${verdict}</p>
    <dl class="legs"><div><dt>Leave</dt><dd>${short(t.out)}</dd></div><div><dt>Return</dt><dd>${short(t.back)}</dd></div><div><dt>Stay</dt><dd>${t.nights} nights</dd></div>
    ${f ? `<div><dt>Flight out</dt><dd>${esc(f.airlines.join(' + '))}, ${f.stops ? f.stops + (f.stops > 1 ? ' stops' : ' stop') : 'nonstop'}</dd></div>` : ''}</dl></div>
    <div class="buy"><a data-to="trip" href="${esc(trip)}" target="_blank" rel="noopener">Check on Trip.com</a><a data-to="google" href="${esc(google)}" target="_blank" rel="noopener">See on Google Flights</a><p>Fare checked ${esc(when)}, Manila time. Trip.com may show a different price.</p></div>`;
}

function calendar(p, list) {
  const best = new Map();
  for (const t of cheapest(list)) if (!best.has(t.out)) best.set(t.out, t);
  const sorted = [...best.values()].map(t => t.price).sort((a, b) => a - b);
  const heat = v => Math.min(4, Math.floor(sorted.indexOf(v) / sorted.length * 5));
  const months = [...new Set([...best.keys()].map(d => d.slice(0, 7)))].sort();
  $('cal').innerHTML = months.map(m => {
    const first = day(m + '-01'), cells = Array(first.getUTCDay()).fill('<span></span>');
    for (const d = new Date(first); iso(d).startsWith(m); d.setUTCDate(d.getUTCDate() + 1)) {
      const s = iso(d), t = best.get(s);
      cells.push(t ? `<button class="h${heat(t.price)}" data-out="${s}" data-n="${t.nights}" aria-pressed="${picked.out === s}" aria-label="${short(s)}, ${peso(t.price)}"><small>${d.getUTCDate()}</small><b>${(t.price / 1000).toFixed(1)}</b></button>` : `<span class="off">${d.getUTCDate()}</span>`);
    }
    // Leave out weeks with no fares at all.
    const weeks = []; while (cells.length) weeks.push(cells.splice(0, 7));
    return `<div class="month"><h3>${fmt(m + '-01', { month: 'long', year: 'numeric' })}</h3><div class="week">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(w => `<span>${w}</span>`).join('')}${weeks.filter(w => w.some(c => c.startsWith('<button'))).flat().join('')}</div></div>`;
  }).join('');
}

function draw() {
  const p = places[slug], list = trips(p);
  $('main').hidden = false;
  $('places').innerHTML = Object.entries(places).map(([s, q]) => [s, q, cheapest(trips(q))[0]]).filter(r => r[2]).sort((a, b) => a[2].price - b[2].price)
    .map(([s, q, t]) => `<button data-place="${esc(s)}" aria-current="${s === slug}"><span><b>${esc(q.city)}</b><small>${short(t.out)} to ${short(t.back)}</small></span><strong>${peso(t.price)}</strong></button>`).join('');
  if (!list.length) {
    $('pass').innerHTML = '<p class="wait"><b>No current fares for this trip.</b><br>Try another destination or length of stay.</p>';
    $('cal').innerHTML = $('top').innerHTML = ''; return;
  }
  const order = cheapest(list);
  picked = list.find(t => picked && t.out === picked.out && t.nights === picked.nights) || order[0];
  pass(p, list); calendar(p, list);
  $('top').innerHTML = order.slice(0, 10).map(t => `<li><button data-out="${t.out}" data-n="${t.nights}"><span>${short(t.out)} to ${short(t.back)}<small>${t.nights} nights</small></span><strong>${peso(t.price)}</strong></button></li>`).join('');
}

function go(s) { slug = s; if (!own) tell({ k: 'place', place: s }); picked = null; $('place').value = s; draw(); }
function up() { $('pass').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }

$('pass').onclick = e => { const a = e.target.closest('a[data-to]'); if (a && !own) tell({ k: 'click', to: a.dataset.to, place: slug }); };
$('place').onchange = e => { location.hash = e.target.value; };
$('nights').onchange = e => { nights = +e.target.value; picked = null; draw(); };
onhashchange = () => { const s = location.hash.slice(1); if (Object.hasOwn(places, s) && s !== slug) go(s); };
$('main').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.place) { location.hash = b.dataset.place; up(); return; }
  const inCal = $('cal').contains(b);
  picked = places[slug].trips.find(t => t.out === b.dataset.out && t.nights === +b.dataset.n);
  draw(); up();
  document.querySelector(`#${inCal ? 'cal' : 'top'} [data-out="${b.dataset.out}"][data-n="${b.dataset.n}"]`)?.focus({ preventScroll: true });
};

fetch('/data/fares.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : r.status === 404 ? { places: {} } : Promise.reject()).then(d => {
  places = d.places; const all = Object.keys(places);
  if (!all.length) { $('place').innerHTML = '<option>No fares yet</option>'; $('pass').innerHTML = '<p class="wait"><b>No fares yet.</b><br>The first check has not run. Please come back later.</p>'; return; }
  $('place').innerHTML = all.map(s => `<option value="${esc(s)}">${esc(places[s].city)}</option>`).join('');
  $('place').disabled = false;
  const s = location.hash.slice(1); go(Object.hasOwn(places, s) ? s : all.includes('osaka') ? 'osaka' : all[0]);
}).catch(() => { $('pass').innerHTML = '<p class="wait"><b>The fares could not be loaded.</b><br>Check your connection and reload the page.</p>'; });
}

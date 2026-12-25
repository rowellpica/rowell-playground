{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const peso = n => '₱' + Number(n).toLocaleString('en-PH');
const when = s => new Date(s).toLocaleString('en-US', { timeZone: 'Asia/Manila', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const WHO = { schedule: 'Scheduled', admin: 'Manual, from this page', command: 'Manual, from the terminal' };
const RESULT = { ok: 'Done', failed: 'Problem', running: 'Running' };
let left = null, credit = null, data, timer, wasRunning = false;

const chosen = () => [...document.querySelectorAll('#places input:checked')].map(i => i.value);
const city = s => data.places.find(p => p.slug === s)?.city ?? s;

function button() {
  const picks = chosen(), cost = data.places.filter(p => picks.includes(p.slug)).reduce((n, p) => n + p.cost, 0);
  const short = left !== null && left - cost < data.keep;
  $('go').disabled = data.running || !cost || short;
  $('go').textContent = data.running ? 'Checking now' : !cost ? 'Choose a destination' : short ? 'Not enough searches left' : `Check fares (up to ${cost} searches)`;
}

function draw() {
  const d = data;
  $('state').textContent = d.running ? 'A check is running now.' : 'No check is running.';
  const bad = [...d.problems, credit?.problem].filter(Boolean), html = bad.map(b => `<p>${esc(b)}</p>`).join('');
  $('alerts').hidden = !bad.length;
  if ($('alerts').innerHTML !== html) $('alerts').innerHTML = html;
  $('facts').innerHTML = `<div><dt>Next scheduled check</dt><dd>${d.next ? esc(when(d.next)) : 'Not known'}<small>${esc(d.nextPlaces.map(city).join(' and '))}, ${d.nextCost} searches</small></dd></div>
    <div><dt>Searches left this month</dt><dd>${left ?? 'Not known'}${credit?.renews ? `<small>Renews ${esc(new Date(credit.renews + 'T00:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' }))}</small>` : ''}</dd></div>`;
  const on = document.querySelector('#places input') ? chosen() : [];
  const focus = document.activeElement?.id;
  $('places').innerHTML = d.places.map(p => `<label><input type="checkbox" id="p-${esc(p.slug)}" value="${esc(p.slug)}" ${on.includes(p.slug) ? 'checked' : ''}><span><b>${esc(p.city)}</b><small>${p.checked ? 'Checked ' + esc(when(p.checked)) : 'Not checked yet'}</small></span><strong>${p.price ? peso(p.price) : ''}</strong></label>`).join('');
  if (focus?.startsWith('p-')) $(focus)?.focus();
  $('runs').innerHTML = d.runs.map(r => {
    const got = r.done.map(x => x.error ? `${city(x.place)}: ${x.error}` : `${city(x.place)} ${peso(x.price)}`);
    const text = [got.join(', ') || (r.status === 'running' ? r.todo.map(city).join(', ') : ''), r.note].filter(Boolean).join('. ');
    return `<li><p><b>${esc(when(r.started))}</b></p><p class="${esc(r.status)}">${RESULT[r.status] ?? ''}</p><p class="sub">${esc(WHO[r.by] ?? r.by)}${r.left === null ? '' : `, ${esc(r.left)} searches left after`}</p><p class="sub">${esc(text)}</p></li>`;
  }).join('') || '<li><p>No checks recorded yet. They will be listed here from now on.</p></li>';
  // Drawn once, so a refresh never clears what is being typed.
  if (!$('keys').children.length) $('keys').innerHTML = d.keys.map(k => `<form class="key" data-name="${esc(k.name)}"><label for="k-${esc(k.name)}"><b>${esc(k.label)}</b><small>${esc(k.note)}</small></label><div><input id="k-${esc(k.name)}" type="password" autocomplete="off" spellcheck="false" required><button>Save</button></div><p role="status"></p></form>`).join('');
  for (const k of d.keys) $('k-' + k.name).placeholder = k.end ? `Saved, ends in ${k.end}` : 'Not set';
  button();
}

async function load() {
  clearTimeout(timer);
  try {
    const r = await fetch('/admin/api/status'); if (!r.ok) throw 0;
    data = await r.json();
    if (left === null || (wasRunning && !data.running)) { credit = await (await fetch('/admin/api/left')).json(); left = credit.left; }
    wasRunning = data.running; draw();
  } catch { $('state').textContent = 'Could not load. Trying again shortly.'; }
  timer = setTimeout(load, wasRunning ? 3000 : 60000);
}

$('keys').onsubmit = async e => {
  e.preventDefault();
  const f = e.target, box = f.querySelector('input'), msg = f.querySelector('p'), b = f.querySelector('button');
  b.disabled = true; msg.className = ''; msg.textContent = 'Checking the key';
  try {
    const r = await fetch('/admin/api/key', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Travel': '1' }, body: JSON.stringify({ name: f.dataset.name, key: box.value.trim() }) });
    const a = await r.json();
    msg.className = r.ok ? 'ok' : 'failed'; msg.textContent = r.ok ? 'Saved' : a.error ?? 'Not saved.';
    if (r.ok) { box.value = ''; left = null; load(); }
  } catch { msg.className = 'failed'; msg.textContent = 'Could not save the key. Try again.'; }
  b.disabled = false;
};
$('places').onchange = button;
$('form').onsubmit = async e => {
  e.preventDefault(); $('msg').textContent = ''; $('go').disabled = true;
  try {
    const r = await fetch('/admin/api/check', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Travel': '1' }, body: JSON.stringify({ places: chosen() }) });
    if (!r.ok) $('msg').textContent = (await r.json()).error;
  } catch { $('msg').textContent = 'Could not start the check. Try again.'; }
  load();
};
load();
}

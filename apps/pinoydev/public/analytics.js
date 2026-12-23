// Draws the daily chart from the table under it, so the numbers are readable without this script too.
const box = document.getElementById('chart'), rows = [...document.querySelectorAll('#daily tbody tr')].map((r) => ({ day: r.dataset.day, label: r.cells[0].textContent, v: [+r.dataset.views, +r.dataset.visitors] }));
const NAMES = ['Page views', 'Visitors'], NS = 'http://www.w3.org/2000/svg';
const el = (name, attrs, parent, text) => { const e = document.createElementNS(NS, name); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; parent.append(e); return e; };
const tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true;
let at = null, place;

function draw() {
  const W = box.clientWidth, H = 260, L = 44, R = 14, T = 12, B = 30;
  const max = Math.max(4, ...rows.map((r) => r.v[0])), raw = max / 4, p = 10 ** Math.floor(Math.log10(raw)), step = Math.max(1, [1, 2, 5, 10].find((m) => m * p >= raw) * p), top = Math.ceil(max / step) * step;
  const x = (i) => L + (W - L - R) * i / (rows.length - 1), y = (v) => H - B - (H - T - B) * v / top;
  const svg = el('svg', { width: W, height: H, role: 'img', tabindex: 0, 'aria-label': 'Page views and visitors per day. Use the left and right arrow keys to read each day.' }, document.createElement('div'));
  for (let v = 0; v <= top; v += step) { el('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), class: 'grid-line' }, svg); el('text', { x: L - 10, y: y(v) + 5, 'text-anchor': 'end' }, svg, v.toLocaleString()); }
  const every = Math.ceil(rows.length / Math.max(2, Math.floor((W - L) / 90)));
  rows.forEach((r, i) => { if ((rows.length - 1 - i) % every === 0) el('text', { x: x(i), y: H - 6, 'text-anchor': i === rows.length - 1 ? 'end' : i === 0 ? 'start' : 'middle' }, svg, r.label.replace(/,.*/, '')); });
  const cross = el('line', { y1: T, y2: H - B, class: 'cross' }, svg);
  NAMES.forEach((_, s) => el('polyline', { points: rows.map((r, i) => `${x(i)},${y(r.v[s])}`).join(' '), class: `line s${s}` }, svg));
  const dots = NAMES.map((_, s) => el('circle', { r: 5, class: `dot s${s}` }, svg));
  place = (i) => {
    const on = i != null, k = on ? i : rows.length - 1; at = i; tip.hidden = !on; cross.style.display = on ? '' : 'none';
    dots.forEach((d, s) => { d.setAttribute('cx', x(k)); d.setAttribute('cy', y(rows[k].v[s])); });
    if (!on) return;
    cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i));
    tip.replaceChildren(Object.assign(document.createElement('p'), { textContent: rows[i].label }), ...NAMES.map((n, s) => { const d = document.createElement('div'), key = document.createElement('i'), b = document.createElement('b'); key.className = `key s${s}`; b.textContent = rows[i].v[s].toLocaleString(); d.append(key, b, ` ${n}`); return d; }));
    tip.style.left = `${Math.min(W - tip.offsetWidth, Math.max(0, x(i) + (x(i) > W / 2 ? -tip.offsetWidth - 14 : 14)))}px`;
  };
  svg.addEventListener('pointermove', (e) => place(Math.max(0, Math.min(rows.length - 1, Math.round((e.clientX - svg.getBoundingClientRect().left - L) / (W - L - R) * (rows.length - 1))))));
  svg.addEventListener('pointerleave', () => place(null)); svg.addEventListener('blur', () => place(null)); svg.addEventListener('focus', () => at ?? place(rows.length - 1));
  svg.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); place(Math.max(0, Math.min(rows.length - 1, (at ?? rows.length - 1) + d))); } });
  box.replaceChildren(svg, tip); place(null);
}
draw(); let w = box.clientWidth; addEventListener('resize', () => { if (box.clientWidth !== w) { w = box.clientWidth; draw(); } });

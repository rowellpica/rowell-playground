import { rng } from '../engine'
const K = '#2b1522'
const st = (w = 4) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const HOUSES = [
  { x: 30, w: 210, h: 330, c: '#e98f6b', roof: '#a8432f' }, { x: 232, w: 180, h: 260, c: '#f3cf7a', roof: '#6f8f9b' }, { x: 404, w: 240, h: 380, c: '#7fb8b0', roof: '#4a6f79' },
  { x: 640, w: 190, h: 280, c: '#f2a7a0', roof: '#94503f' }, { x: 826, w: 220, h: 350, c: '#b9a3d6', roof: '#6b5590' }, { x: 1042, w: 190, h: 270, c: '#f0b26a', roof: '#8a4b34' },
]
const win = (x: number, y: number, w = 48, h = 56) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#4a3550" ${st(4)}/><rect class="lit" x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffd76a" ${st(4)}/><path d="M${x + w / 2} ${y} v${h} M${x} ${y + h / 2} h${w}" ${st(3)}/></g>`

function banderitas(day: number): string {
  const C = ['#e2476b', '#ffc531', '#23b0a0', '#5b8de0', '#f28a1c', '#b45fd0'], rows = [[120, 210, 70], [60, 150, 90], [190, 120, 60], [30, 70, 80], [240, 270, 60], [150, 40, 70], [90, 240, 80]]
  return rows.slice(0, day).map(([a, b, sag], n) => {
    const P = (t: number) => { const cy = (a + b) / 2 + sag * 2; return [1200 * t, (1 - t) * (1 - t) * a + 2 * t * (1 - t) * cy + t * t * b] }
    let f = ''
    for (let i = 0; i < 26; i++) { const [x, y] = P((i + 0.5) / 26); f += `<path d="M${x - 15} ${y} h30 l-15 34Z" fill="${C[(i + n) % 6]}" stroke="${K}" stroke-width="2.5" stroke-linejoin="round" class="flag" style="animation-delay:${-(i * 0.17 + n)}s"/>` }
    return `<path d="M0 ${a} Q600 ${(a + b) / 2 + sag * 2} 1200 ${b}" fill="none" ${st(2.5)}/>${f}`
  }).join('')
}

export function street(day: number, lights: boolean): string {
  const r = rng(42)
  const houses = HOUSES.map((h, i) => {
    const top = 640 - h.h
    let g = `<rect x="${h.x}" y="${top}" width="${h.w}" height="${h.h}" fill="${h.c}" ${st(4.5)}/><rect x="${h.x}" y="${top}" width="${h.w}" height="${h.h}" fill="url(#hs)"/>`
    g += `<path d="M${h.x - 18} ${top + 4} L${h.x + 18} ${top - 46} H${h.x + h.w - 18} L${h.x + h.w + 18} ${top + 4}Z" fill="${h.roof}" ${st(4.5)}/>`
    for (let x = h.x + 26; x < h.x + h.w - 18; x += 22) g += `<path d="M${x} ${top - 44} l-4 46" stroke="${K}" stroke-width="2" opacity=".35"/>`
    g += win(h.x + 26, top + 36) + win(h.x + h.w - 76, top + 36)
    if (h.h > 300) g += win(h.x + 26, top + 140) + win(h.x + h.w - 76, top + 140)
    if (i === 2) g += `<rect x="${h.x + 30}" y="520" width="${h.w - 60}" height="120" fill="#33284a" ${st(4.5)}/><rect x="${h.x + 20}" y="470" width="${h.w - 40}" height="44" rx="5" fill="#5b5fd0" ${st(4.5)}/><text x="${h.x + h.w / 2}" y="502" text-anchor="middle" font-family="Lilita One" font-size="28" fill="#fff">JEP’S COMSHOP</text>`
    else g += `<rect x="${h.x + h.w / 2 - 28}" y="548" width="56" height="92" fill="#7a4a32" ${st(4.5)}/><circle cx="${h.x + h.w / 2 + 16}" cy="598" r="4" fill="#ffd34d"/>`
    return g
  }).join('')
  const wires = [250, 268, 290].map((y, i) => `<path d="M-10 ${y - 30} Q300 ${y + 50} 560 ${y - 40 + i * 6} Q880 ${y + 60} 1210 ${y - 20}" fill="none" stroke="${K}" stroke-width="3"/>`).join('')
  const laundry = ['#fff', '#e2476b', '#ffd34d', '#5b8de0'].map((c, i) => `<path class="flag" d="M${862 + i * 40} 396 h28 v${34 + (i % 2) * 12} h-28Z" fill="${c}" ${st(3)}/>`).join('')
  const tarp = `<g transform="translate(40 470) rotate(-2)"><rect width="190" height="84" fill="#fff6d8" ${st(4)}/><rect width="190" height="22" fill="#d23b34"/><text x="95" y="17" text-anchor="middle" font-family="Lilita One" font-size="15" fill="#fff">MALIGAYANG PISTA!</text><circle cx="36" cy="54" r="21" fill="#d69a6a" ${st(3)}/><path d="M15 48 Q18 28 38 29 Q58 30 57 48 Q36 40 15 48Z" fill="#1b1216"/><path d="M26 60 q10 9 20 0" fill="#fff" ${st(2.5)}/><circle cx="29" cy="52" r="2.4"/><circle cx="43" cy="52" r="2.4"/><text x="124" y="48" text-anchor="middle" font-family="Lilita One" font-size="21" fill="#1d5a90">KAP. BOYET</text><text x="124" y="68" text-anchor="middle" font-family="Lilita One" font-size="${day >= 3 ? 13 : 12}" fill="${K}">${day >= 3 ? 'MAG-INGAT <tspan fill="#d2202f">NG</tspan> MABUTI!' : 'SERBISYONG MAY NGITI'}</text></g>`
  const trike = `<g transform="translate(905 540)"><path d="M0 30 Q6 -26 70 -26 H126 Q142 -26 142 0 V76 H4Z" fill="#2f7fc1" ${st(5)}/><path d="M18 24 Q24 -8 60 -8 H84 V34 H18Z" fill="#cfeef5" ${st(4)}/><rect x="4" y="44" width="138" height="14" fill="#ffd34d" ${st(3)}/><text x="112" y="36" text-anchor="middle" font-family="Lilita One" font-size="17" fill="#fff">IDOL</text><path d="M142 20 H186 L200 -4 M168 20 V66" fill="none" ${st(7)}/><circle cx="46" cy="82" r="23" fill="#3a2a35" ${st(5)}/><circle cx="46" cy="82" r="9" fill="#d9dde6"/><circle cx="178" cy="80" r="25" fill="#3a2a35" ${st(5)}/><circle cx="178" cy="80" r="9" fill="#d9dde6"/></g>`
  let stars = ''; for (let i = 0; i < 46; i++) stars += `<circle cx="${r() * 1200}" cy="${r() * 300}" r="${1 + r() * 2.2}" fill="#fff" opacity="${0.4 + r() * 0.6}"/>`
  const bulbs = lights ? `<g class="bulbs">${Array.from({ length: 24 }, (_, i) => `<circle cx="${25 + i * 50}" cy="${330 + Math.sin(i * 0.9) * 16}" r="9" fill="${['#ffd34d', '#ff7fa5', '#7fe3d0', '#ffb15c'][i % 4]}" ${st(2.5)} style="animation-delay:${-i * 0.3}s"/>`).join('')}</g>` : ''
  return `<svg class="street" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="hs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="${K}" stop-opacity=".2"/></linearGradient></defs>
  <g class="stars">${stars}<circle cx="960" cy="110" r="46" fill="#fff6d8"/><circle cx="942" cy="100" r="8" fill="#eadfb8"/><circle cx="974" cy="124" r="11" fill="#eadfb8"/></g>
  <g class="clouds"><path d="M120 150 q10 -44 58 -36 q26 -40 72 -14 q52 -8 50 40 q-6 20 -34 18 H146 q-30 0 -26 -8Z" fill="#fff" opacity=".85"/><path d="M780 90 q8 -34 46 -28 q22 -30 58 -10 q40 -6 40 32 q-6 16 -28 14 H800 q-24 0 -20 -8Z" fill="#fff" opacity=".8"/></g>
  <g class="far"><path d="M-10 640 V430 Q90 340 200 400 Q300 300 420 390 Q560 300 700 392 Q820 310 940 400 Q1070 330 1210 420 V640Z" fill="#5d9c7d"/></g>
  <path d="M556 640 V120 M524 150 H590 M530 176 H584" fill="none" stroke="${K}" stroke-width="15"/><path d="M556 640 V120" stroke="#8a6a55" stroke-width="7"/>
  ${houses}${wires}${laundry}${banderitas(day)}${bulbs}${tarp}
  <path d="M0 636 H1200 V900 H0Z" fill="#b9a89a"/><path d="M0 636 H1200 V668 H0Z" fill="#d8c8b4" ${st(4)}/><path d="M80 760 h150 M420 790 h190 M800 750 h160" stroke="#a08f82" stroke-width="7" stroke-linecap="round"/>
  ${trike}</svg>`
}

import type { CharId, Expr } from '../types'
import { rng } from '../engine'
import { crush } from '../i18n'

const INK = '#2b1522'
const o = (w = 5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const line = (d: string, w = 4, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const fill = (d: string, c: string, w = 5) => `<path d="${d}" fill="${c}" ${w ? o(w) : ''}/>`
const flat = (d: string, c: string, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${op}"` : ''}/>`
const el = (x: number, y: number, rx: number, ry: number, c: string, w = 0, op = 1) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${w ? o(w) : ''}${op < 1 ? ` opacity="${op}"` : ''}/>`

interface Face { skin: string; shade: string; w: number; top: number; jaw: number; cw: number; eyeY: number; gap: number; eye: number; brow: string; browW: number; blush: string; lash?: boolean; old?: number; lip?: string; nose?: 'round' | 'long' | 'wide' | 'small'; tooth?: 'gold' | 'gap'; mouthY?: number }

/** Turns a face into a cute one: wider, shorter, with big low-set eyes. */
const cute = (f: Face): Face => ({ ...f, w: f.w * 1.06 + 4, jaw: f.jaw - 10, cw: f.cw * 1.12 + 4, eye: f.eye * 0.55 + 14.5, gap: f.gap + 8, eyeY: f.eyeY + 14, mouthY: (f.mouthY ? f.mouthY - 4 : f.eyeY + 62) })

/** Head outline: half width w, crown at top, chin at jaw, chin roundness cw. */
const head = (f: Face) => `M${200 - f.w} 190 C${200 - f.w - 4} ${f.top} ${200 + f.w + 4} ${f.top} ${200 + f.w} 190 C${200 + f.w} ${f.jaw - 45} ${200 + f.cw} ${f.jaw} 200 ${f.jaw} C${200 - f.cw} ${f.jaw} ${200 - f.w} ${f.jaw - 45} ${200 - f.w} 190Z`

function eyes(f: Face, ex: Expr): string {
  const y = f.eyeY, s = f.eye, out: string[] = []
  const wide = ex === 'shock' ? 1.28 : ex === 'worried' ? 1.06 : 1
  const look = ex === 'sly' ? 5 : ex === 'sad' ? -2 : 0, ly = ex === 'sad' ? 4 : 0
  for (const d of [-1, 1]) {
    const x = 200 + d * f.gap
    if (ex === 'happy') { out.push(line(`M${x - s} ${y + 4} Q${x} ${y - s * 1.15} ${x + s} ${y + 4}`, 6.5)); if (f.lash) out.push(line(`M${x + d * s} ${y + 3} l${d * 9} -5`, 4.5)); continue }
    const rx = s * wide * 0.94, ry = s * 1.14 * wide, p = ex === 'shock' ? s * 0.44 : s * 0.8
    out.push(`<g class="eye">${el(x, y, rx, ry, '#fffaf2', 3.5)}<g class="pupil">${el(x + look, y + ly + 1, p, p * 1.14, INK)}${el(x + look, y + ly + p * 0.5, p * 0.62, p * 0.5, '#8a4a34')}${el(x + look + p * 0.32, y + ly - p * 0.42, p * 0.36, p * 0.4, '#fff')}${el(x + look - p * 0.4, y + ly + p * 0.45, p * 0.17, p * 0.17, '#fff')}</g>`)
    // upper lid: lowered for sly, slanted for angry and sad
    const lid = ex === 'sly' ? ry * 0.75 : ex === 'angry' ? ry * 0.5 : ex === 'sad' ? ry * 0.42 : f.old ? ry * 0.13 : 0
    if (lid) { const inn = ex === 'angry' ? 7 : ex === 'sad' ? -7 : 0; const a = y - ry + lid, L = a + (d > 0 ? inn : -inn), R = a + (d > 0 ? -inn : inn); out.push(`<path d="M${x - rx - 3} ${y - ry - 4} H${x + rx + 3} V${R} L${x - rx - 3} ${L}Z" fill="${f.skin}"/>`, line(`M${x - rx - 1} ${L} L${x + rx + 1} ${R}`, 4.5)) }
    else out.push(line(`M${x - rx - 1} ${y - ry * 0.45} Q${x} ${y - ry * 1.28} ${x + rx + 1} ${y - ry * 0.45}`, 5.5))
    if (f.lash) out.push(line(`M${x + d * rx} ${y - ry * 0.5} l${d * 10} -7 M${x + d * rx} ${y - ry * 0.15} l${d * 10} -1`, 4))
    out.push('</g>')
    if (f.old) out.push(line(`M${x - s * 0.8} ${y + ry + 7} Q${x} ${y + ry + 13} ${x + s * 0.8} ${y + ry + 6}`, 2.6, f.shade))
  }
  // brows
  const by = y - s * 1.15 - 19 + (ex === 'shock' ? -13 : ex === 'angry' ? 9 : ex === 'happy' ? -5 : 0)
  const tilt = { normal: 0, happy: -2, worried: -10, angry: 12, sly: 0, sad: -9, shock: -3 }[ex]
  for (const d of [-1, 1]) { const x = 200 + d * f.gap, raise = ex === 'sly' && d === 1 ? -13 : 0; out.push(line(`M${x - d * (s + 3)} ${by + tilt + raise} Q${x} ${by - 9 + raise} ${x + d * (s + 7)} ${by - tilt * 0.35 + raise + 2}`, f.browW, f.brow)) }
  if (ex === 'sad') out.push(`<path class="tear" d="M${200 + f.gap + s * 0.7} ${y + s + 5} q-8 13 0 18 q8 -5 0 -18Z" fill="#8fd3f0" ${o(2.5)}/>`)
  if (ex === 'worried' || ex === 'shock') out.push(`<path d="M${200 + f.w - 8} ${y - 48} q-10 17 1 22 q11 -5 -1 -22Z" fill="#a9def5" ${o(2.5)}/>`)
  return out.join('')
}

function mouth(f: Face, ex: Expr): string {
  const y = f.mouthY ?? f.eyeY + 64, dark = '#5c1524', tongue = '#e8697a', lip = f.lip
  const m: Record<Expr, string> = {
    normal: line(`M178 ${y} Q200 ${y + 11} 222 ${y}`, 5.5, lip ?? INK),
    happy: `<path d="M168 ${y - 6} Q200 ${y + 4} 232 ${y - 6} Q228 ${y + 33} 200 ${y + 34} Q172 ${y + 33} 168 ${y - 6}Z" fill="${dark}" ${o(5)}/><path d="M174 ${y - 2} Q200 ${y + 6} 226 ${y - 2} L224 ${y + 8} Q200 ${y + 14} 176 ${y + 8}Z" fill="#fffaf2"/>${f.tooth === 'gold' ? `<rect x="205" y="${y + 1}" width="11" height="11" rx="2" fill="#ffc531"/>` : f.tooth === 'gap' ? `<rect x="194" y="${y}" width="12" height="13" fill="${dark}"/>` : ''}${el(200, y + 27, 14, 6, tongue)}`,
    worried: line(`M176 ${y + 7} q8 -10 16 -2 t16 0 t16 -3`, 5.5, lip ?? INK),
    angry: line(`M176 ${y + 10} Q200 ${y - 8} 224 ${y + 10}`, 6, lip ?? INK),
    sly: line(`M176 ${y + 2} Q204 ${y + 14} 228 ${y - 9}`, 5.5, lip ?? INK) + line(`M229 ${y - 16} q7 6 2 13`, 3.5),
    sad: line(`M181 ${y + 9} Q200 ${y - 5} 219 ${y + 9}`, 5.5, lip ?? INK),
    shock: `<ellipse cx="200" cy="${y + 9}" rx="15" ry="21" fill="${dark}" ${o(5)}/>${el(200, y + 21, 9, 6, tongue)}`,
  }
  // a second, open mouth that flaps while the text types out
  return `<g class="mouth-still">${m[ex]}</g><g class="mouth-talk">${ex === 'happy' ? m.happy : `<ellipse cx="200" cy="${y + 5}" rx="17" ry="12" fill="${dark}" stroke="${lip ?? INK}" stroke-width="5"/>${el(200, y + 11, 10, 4.5, tongue)}`}</g>`
}

function nose(f: Face) { const y = f.eyeY + 25; return f.nose === 'long' ? line(`M202 ${y - 10} Q211 ${y + 8} 195 ${y + 7}`, 4, f.shade) : f.nose === 'wide' ? line(`M188 ${y + 2} Q200 ${y + 12} 212 ${y + 2}`, 4.5, f.shade) : f.nose === 'small' ? line(`M195 ${y} Q200 ${y + 6} 205 ${y}`, 4, f.shade) : line(`M190 ${y + 3} Q200 ${y + 11} 210 ${y + 2}`, 4.5, f.shade) }

const ears = (f: Face) => [-1, 1].map(d => `<path d="M${200 + d * (f.w - 5)} 188 q${d * 27} -14 ${d * 23} 16 q${d * -3} 24 ${d * -25} 19Z" fill="${f.skin}" ${o()}/>` + line(`M${200 + d * (f.w + 6)} 194 q${d * 8} 5 ${d * 1} 15`, 3, f.shade)).join('')
const cheeks = (f: Face) => el(200 - f.gap - 19, f.eyeY + 33, 17, 11, f.blush, 0, 0.6) + el(200 + f.gap + 19, f.eyeY + 33, 17, 11, f.blush, 0, 0.6)
const neck = (f: Face, w = 30) => `<path d="M${200 - w} ${f.jaw - 30} V348 Q200 372 ${200 + w} 348 V${f.jaw - 30}Z" fill="${f.skin}" ${o()}/><path d="M${200 - w + 2} ${f.jaw - 6} Q200 ${f.jaw + 26} ${200 + w - 2} ${f.jaw - 6} V${f.jaw - 26} H${200 - w + 2}Z" fill="${f.shade}" opacity=".6"/>`
const faceOf = (f: Face, ex: Expr) => `${ears(f)}<path d="${head(f)}" fill="${f.skin}" ${o(5.5)}/>${cheeks(f)}${nose(f)}<g class="eyes">${eyes(f, ex)}</g>${mouth(f, ex)}`
/** Shoulders. */
const body = (w: number, y: number, c: string, neckW = 34) => `<path d="M${200 - neckW} ${y} C${200 - w * 0.7} ${y + 14} ${200 - w} ${y + 40} ${200 - w - 8} 480 H${200 + w + 8} C${200 + w} ${y + 40} ${200 + w * 0.7} ${y + 14} ${200 + neckW} ${y} Q200 ${y + 40} ${200 - neckW} ${y}Z" fill="${c}" ${o(5.5)}/>`
const glasses = (f: Face, r: number, c = INK, round = true) => [-1, 1].map(d => round ? `<circle cx="${200 + d * f.gap}" cy="${f.eyeY + 1}" r="${r}" fill="#fff" fill-opacity=".16" stroke="${c}" stroke-width="5"/>` : `<rect x="${200 + d * f.gap - r}" y="${f.eyeY - r * 0.72}" width="${r * 2}" height="${r * 1.5}" rx="11" fill="#fff" fill-opacity=".16" stroke="${c}" stroke-width="5"/>`).join('') + line(`M${200 - f.gap + r} ${f.eyeY - 3} Q200 ${f.eyeY - 12} ${200 + f.gap - r} ${f.eyeY - 3}`, 5, c)

type Draw = (ex: Expr) => string
const DRAW: Record<Exclude<CharId, 'tao'>, Draw> = {
  bebang(ex) {
    const f = cute({ skin: '#e3a474', shade: '#c07f55', w: 92, top: 84, jaw: 304, cw: 70, eyeY: 186, gap: 40, eye: 16, brow: '#4a2230', browW: 6, blush: '#e8637a', lash: true, lip: '#c8203f', nose: 'wide' })
    const curl = (x: number, y: number, r: number) => `<g transform="rotate(${r} ${x} ${y})"><rect x="${x - 29}" y="${y - 17}" width="58" height="34" rx="16" fill="#ff8fb4" ${o()}/>${line(`M${x - 12} ${y - 15} v30 M${x + 3} ${y - 15} v30 M${x + 17} ${y - 14} v28`, 3.5, '#d65785')}</g>`
    const flower = (x: number, y: number, c: string) => [0, 72, 144, 216, 288].map(a => `<circle cx="${x + 10 * Math.cos(a * Math.PI / 180)}" cy="${y + 10 * Math.sin(a * Math.PI / 180)}" r="7.5" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="5" fill="#ffd34d"/>`
    return `${flat('M104 200 C84 60 316 60 296 200 L300 250 Q200 290 100 250Z', '#3a1c28')}§${neck(f, 38)}${body(142, 338, '#e2376a', 52)}
    ${flower(106, 420, '#ffd0de')}${flower(160, 440, '#fff')}${flower(250, 424, '#ffd0de')}${flower(300, 450, '#fff')}${flower(206, 462, '#ffd0de')}
    ${line('M148 350 Q200 408 252 350', 7, '#fff3')}§${faceOf(f, ex)}
    <path d="M106 176 C112 104 160 92 200 92 C240 92 288 104 294 176 C262 146 226 138 200 140 C174 138 138 146 106 176Z" fill="#3a1c28" ${o()}/>
    ${curl(200, 92, 0)}${curl(142, 106, -26)}${curl(258, 106, 26)}${curl(108, 150, -62)}${curl(292, 150, 62)}
    ${[-1, 1].map(d => `<circle cx="${200 + d * 107}" cy="232" r="12" fill="none" stroke="#ffc531" stroke-width="6"/>`).join('')}
    §<g class="fan"><g class="paperfan"><path d="M318 440 L262 350 A104 104 0 0 1 382 344Z" fill="#ffe08a" ${o()}/>${line('M318 440 L282 340 M318 440 L306 332 M318 440 L332 331 M318 440 L358 336', 3, '#c98a1b')}${[[292, 362], [321, 352], [351, 360]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#d2323c" ${o(3)}/>${line(`M${x} ${y} q5 -5 0 -7 q-8 1 -6 8 q5 6 11 1`, 2.2)}`).join('')}</g><path d="M302 480 Q296 440 318 432 Q342 432 340 480Z" fill="${f.skin}" ${o()}/></g>`
  },
  tonyo(ex) {
    const f = cute({ skin: '#b9764a', shade: '#8d5230', w: 84, top: 92, jaw: 312, cw: 78, eyeY: 194, gap: 37, eye: 13.5, brow: '#1f1014', browW: 11, blush: '#c9573d', nose: 'wide', old: 1, mouthY: 266 })
    return `§${neck(f, 42)}${body(160, 336, '#2f7fc1', 60)}
    <path d="M140 342 Q200 420 260 342 L272 352 Q204 452 128 352Z" fill="#fff6e6" ${o(4)}/>${line('M96 480 L112 380 M304 480 L288 380', 5, '#1d5a90')}
    <text x="222" y="470" text-anchor="middle" font-family="Lilita One" font-size="40" fill="#ffe08a">TODA</text><path d="M136 344 Q118 400 134 470 L166 470 Q152 404 160 356Z" fill="#fff6e6" ${o(4)}/>${line('M136 440 L160 440 M134 452 L162 452', 4, '#59b7c9')}§
    ${flat('M112 200 Q106 130 200 118 Q294 130 288 200 L284 226 Q276 170 200 168 Q124 170 116 226Z', '#241318')}
    ${faceOf(f, ex)}
    ${fill('M150 246 Q174 230 200 243 Q226 230 250 246 Q242 262 222 257 Q208 255 200 252 Q192 255 178 257 Q158 262 150 246Z', '#241318', 0)}
    <path d="M110 162 C108 74 292 74 290 162 Q200 134 110 162Z" fill="#d23b34" ${o(5.5)}/><path d="M104 164 Q200 122 296 164 Q300 184 288 184 Q200 150 112 184 Q100 184 104 164Z" fill="#a82a27" ${o()}/>
    <text x="200" y="128" text-anchor="middle" font-family="Lilita One" font-size="30" fill="#fff">IDOL</text>`
  },
  lovely(ex) {
    const f = cute({ skin: '#eeb88f', shade: '#cc8d65', w: 78, top: 92, jaw: 298, cw: 48, eyeY: 190, gap: 36, eye: 17, brow: '#6b2c20', browW: 5.5, blush: '#ff7d94', lash: true, lip: '#e0245e', nose: 'small' })
    const seq = Array.from({ length: 46 }, (_, i) => { const x = 92 + (i * 53) % 222, y = 372 + (i * 37) % 108; return `<circle cx="${x}" cy="${y}" r="${4 + i % 3}" fill="${['#ffe0fb', '#ff9ff0', '#fff', '#d56be0'][i % 4]}"/>` }).join('')
    return `<path d="M110 190 C90 66 310 66 290 190 C300 260 336 300 318 392 C300 420 262 400 256 372 L144 372 C138 400 100 420 82 392 C64 300 100 260 110 190Z" fill="#9c3f24" ${o(5.5)}/>${line('M100 270 Q86 330 98 388 M300 270 Q314 330 302 388 M118 300 Q106 340 116 384', 4, '#c9653a')}§
    ${neck(f, 27)}${body(120, 344, '#b03ac0', 50)}<g clip-path="url(#seq)">${seq}</g><clipPath id="seq"><path d="M150 344 C116 358 80 384 74 480 H326 C320 384 284 358 250 344 Q200 396 150 344Z"/></clipPath>§
    ${faceOf(f, ex)}${el(236, 240, 3.6, 3.6, INK)}
    <path d="M118 196 C112 110 160 88 214 92 C270 96 290 140 284 200 C270 168 248 146 216 134 C196 160 150 160 118 196Z" fill="#b34a2a" ${o()}/>${line('M206 104 Q168 120 144 152 M232 108 Q256 124 268 152', 4, '#d97a4a')}
    <path d="M120 128 Q200 62 282 130 L274 146 Q200 84 128 144Z" fill="#ffd34d" ${o()}/>
    ${[-1, 1].map(d => `<circle cx="${200 + d * 92}" cy="244" r="19" fill="none" stroke="#ffc531" stroke-width="6"/>`).join('')}`
  },
  marivic(ex) {
    const f = cute({ skin: '#dba67c', shade: '#b47d56', w: 74, top: 96, jaw: 306, cw: 44, eyeY: 194, gap: 35, eye: 13.5, brow: '#8d8590', browW: 5.5, blush: '#e08a7a', nose: 'long', old: 1, lip: '#b3485a' })
    return `<g transform="translate(0 20)"><circle cx="200" cy="82" r="40" fill="#b9b3bd" ${o(5.5)}/>${line('M174 78 Q200 58 226 80 M180 94 Q200 78 222 96', 4, '#8d8590')}${line('M160 64 L246 96', 6, '#d23b34')}</g>§
    ${neck(f, 25)}${body(116, 340, '#4e9a5b', 44)}${fill('M156 346 L200 404 L244 346 L258 358 L206 428 L194 428 L142 358Z', '#e8f3dc')}<path d="M136 346 Q126 420 140 480 H164 Q148 420 156 352Z" fill="#ffd34d" ${o(4)}/><path d="M264 346 Q274 420 260 480 H236 Q252 420 244 352Z" fill="#ffd34d" ${o(4)}/>${[372, 392, 412, 432, 452, 470].map(y => line(`M137 ${y} h10 M253 ${y} h10`, 3)).join('')}§
    ${faceOf(f, ex)}
    <path d="M120 204 C108 96 292 96 280 204 C274 160 244 130 200 130 C156 130 126 160 120 204Z" fill="#c8c2cb" ${o()}/>${line('M200 128 Q160 134 134 174 M200 128 Q240 134 266 174 M200 116 V128', 4, '#8d8590')}
    ${glasses(f, 31, '#a8432f', false)}${line('M140 200 Q112 250 130 330 M260 200 Q288 250 270 330', 3, '#a8432f')}`
  },
  jepoy(ex) {
    const f = cute({ skin: '#cd8f61', shade: '#a26a42', w: 76, top: 94, jaw: 302, cw: 52, eyeY: 198, gap: 35, eye: 15.5, brow: '#1d1420', browW: 7, blush: '#d9694f', nose: 'round' })
    return `<path d="M92 210 C70 50 330 50 308 210 C314 290 292 340 262 362 H138 C108 340 86 290 92 210Z" fill="#474bb8" ${o(5.5)}/>§${neck(f, 28)}${body(134, 344, '#5b5fd0', 54)}
    ${line('M158 372 V436 M242 372 V430', 5, '#fff')}<path d="M130 480 Q134 446 164 446 H236 Q266 446 270 480Z" fill="#474bb8" ${o(4)}/><path d="M110 344 Q200 420 290 344" fill="none" stroke="${INK}" stroke-width="20"/><path d="M110 344 Q200 420 290 344" fill="none" stroke="#e8e6f5" stroke-width="10"/><rect x="88" y="318" width="40" height="54" rx="14" fill="#2bd1b0" ${o()}/><rect x="272" y="318" width="40" height="54" rx="14" fill="#2bd1b0" ${o()}/>§
    ${faceOf(f, ex)}
    <path d="M116 206 C104 100 160 84 206 88 C270 90 294 128 286 200 C278 184 272 172 262 160 L252 186 L238 154 L222 188 L204 152 L184 190 L172 156 L150 192 L142 168 C130 180 122 192 116 206Z" fill="#231726" ${o()}/>
    <path d="M100 214 C80 62 320 62 300 214" fill="none" stroke="#474bb8" stroke-width="20"/><path d="M90 212 C68 48 332 48 310 212 M112 208 C96 84 304 84 288 208" fill="none" ${o(5)}/>
    <g transform="translate(12 18) rotate(-12 250 246)"><rect x="236" y="240" width="28" height="12" rx="5" fill="#ffe0bd" ${o(3)}/></g>`
  },
  kap(ex) {
    const f = cute({ skin: '#d69a6a', shade: '#ab7046', w: 94, top: 90, jaw: 316, cw: 86, eyeY: 190, gap: 39, eye: 14, brow: '#1b1216', browW: 9, blush: '#e07a5a', nose: 'wide', tooth: 'gold', mouthY: 258 })
    return `§${neck(f, 50)}${body(162, 338, '#fbf3dc', 64)}
    ${line('M200 392 V480', 4, '#c9b98c')}${line('M172 400 V470 M228 400 V470 M150 410 V474 M250 410 V474', 3, '#dccb9c')}${[418, 446, 472].map(y => el(200, y, 4.5, 4.5, '#c9a24a', 2)).join('')}
    ${fill('M136 344 L200 394 L166 420 L122 356Z', '#fff9ea')}${fill('M264 344 L200 394 L234 420 L278 356Z', '#fff9ea')}${line('M126 350 Q140 420 168 440 M274 350 Q262 420 176 440', 7, '#d23b34')}<rect x="132" y="430" width="72" height="50" rx="6" fill="#fff" ${o(4)}/><circle cx="152" cy="454" r="11" fill="${f.skin}"/><path d="M172 448 h24 M172 462 h18" ${o(4)}/>§
    ${faceOf(f, ex)}${line('M158 304 Q200 326 242 304', 4, f.shade)}
    <path d="M102 190 C92 120 116 62 214 56 C290 54 318 110 298 190 C294 164 286 146 270 134 C240 144 190 148 150 128 C124 142 108 162 102 190Z" fill="#1b1216" ${o()}/>${line('M140 98 Q196 66 262 88 M150 114 Q204 88 272 108', 6, '#5b4650')}`
  },
  buknoy(ex) {
    const f = cute({ skin: '#c88655', shade: '#9b6038', w: 88, top: 108, jaw: 302, cw: 72, eyeY: 212, gap: 40, eye: 18, brow: '#1f1218', browW: 7, blush: '#e36a4c', nose: 'small', tooth: 'gap', mouthY: 264 })
    return `§${neck(f, 24)}${body(98, 330, '#ffc531', 44)}${line('M118 480 Q116 390 150 352 M282 480 Q284 390 250 352', 6, '#d23b34')}<text x="200" y="440" text-anchor="middle" font-family="Lilita One" font-size="50" fill="#d23b34">7</text>§
    ${faceOf(f, ex)}
    <path d="M108 214 C92 96 160 82 204 84 C262 84 306 104 292 214 C288 190 282 178 276 172 Q200 156 124 172 C116 180 112 196 108 214Z" fill="#1f1218" ${o()}/>${line('M196 84 Q188 58 206 48 M206 84 Q216 64 228 62', 6)}
    <g transform="translate(-10 26) rotate(24 148 246)"><rect x="128" y="239" width="40" height="15" rx="7" fill="#ffd9b0" ${o(3)}/>${line('M144 243 v7 M151 243 v7', 2.5)}</g>`
  },
  sir(ex) {
    const f = cute({ skin: '#d9a57d', shade: '#ab7651', w: 70, top: 92, jaw: 322, cw: 46, eyeY: 194, gap: 34, eye: 12.5, brow: '#a9a4ab', browW: 7, blush: '#cf8f78', nose: 'long', old: 1, mouthY: 270 })
    return `§${neck(f, 25)}${body(122, 344, '#f4f6fb', 44)}${line('M200 396 V480', 3.5, '#c3c9d8')}${[420, 452].map(y => el(200, y, 4.5, 4.5, '#c3c9d8', 2)).join('')}
    ${fill('M154 346 L200 392 L170 418 L138 356Z', '#fff')}${fill('M246 346 L200 392 L230 418 L262 356Z', '#fff')}
    <path d="M232 430 H288 V480 H232Z" fill="#e7ebf5" ${o(4)}/><rect x="246" y="404" width="10" height="44" rx="4" fill="#d2202f" ${o(3)}/><rect x="264" y="408" width="10" height="40" rx="4" fill="#2b4fae" ${o(3)}/>§
    ${faceOf(f, ex)}${line('M148 246 Q154 264 164 270 M252 246 Q246 264 236 270', 3.5, f.shade)}
    <path d="M124 208 C114 160 118 92 204 86 C282 84 290 150 276 208 C274 178 266 158 252 142 C222 150 184 142 164 120 C150 146 132 170 124 208Z" fill="#e4e1e6" ${o()}/>${line('M168 112 Q210 134 256 130 M178 102 Q220 116 262 116', 4, '#b8b3bd')}
    ${glasses(f, 31, '#3b2d3d')}${line('M141 192 L128 188 M259 192 L272 188', 5, '#3b2d3d')}`
  },
  lola(ex) {
    const f = cute({ skin: '#dfac85', shade: '#b57f5b', w: 86, top: 96, jaw: 306, cw: 68, eyeY: 194, gap: 38, eye: 13.5, brow: '#cfc9d1', browW: 6, blush: '#ea8f86', nose: 'wide', old: 1, lip: '#b04e5c' })
    const dot = Array.from({ length: 22 }, (_, i) => `<circle cx="${86 + (i * 61) % 232}" cy="${372 + (i * 29) % 106}" r="6" fill="#ffd9d0"/>`).join('')
    return `<g transform="translate(0 20)"><circle cx="200" cy="80" r="37" fill="#f0edf2" ${o(5.5)}/>${line('M178 76 Q200 60 222 78', 4, '#c3bdc8')}<g>${[0, 60, 120, 180, 240, 300].map(a => el(238 + 10 * Math.cos(a / 57.3), 72 + 10 * Math.sin(a / 57.3), 7, 7, '#fff', 2.5)).join('')}${el(238, 72, 5, 5, '#ffd34d')}</g></g>§
    ${neck(f, 34)}${body(136, 340, '#b8546a', 52)}${dot}${fill('M148 344 Q200 420 252 344 L268 354 Q202 452 132 354Z', '#f7e3c8')}§
    ${faceOf(f, ex)}${line('M124 224 q8 4 6 12 M276 224 q-8 4 -6 12 M176 134 Q200 128 224 134', 3, f.shade)}
    <path d="M110 200 C96 92 304 92 290 200 C282 156 246 128 200 128 C154 128 118 156 110 200Z" fill="#f0edf2" ${o()}/>${line('M200 126 Q156 132 128 172 M200 126 Q244 132 272 172', 4, '#c3bdc8')}
    ${[-1, 1].map(d => el(200 + d * 104, 226, 6, 6, '#fff6e0', 3)).join('')}`
  },
  mira(ex) {
    const f = cute({ skin: '#e9b48c', shade: '#c48a62', w: 77, top: 92, jaw: 298, cw: 46, eyeY: 192, gap: 36, eye: 17.5, brow: '#2a1a24', browW: 5, blush: '#ff8b8b', lash: true, lip: '#d4495c', nose: 'small' })
    const petal = [0, 72, 144, 216, 288].map(a => el(272 + 13 * Math.cos(a / 57.3), 134 + 13 * Math.sin(a / 57.3), 10, 10, '#fff', 3)).join('')
    return `<path d="M108 190 C88 62 312 62 292 190 C296 250 330 270 314 320 C334 350 316 392 290 396 C274 402 262 390 256 372 L144 372 C138 390 126 402 110 396 C84 392 66 350 86 320 C70 270 104 250 108 190Z" fill="#33202c" ${o(5.5)}/>${line('M100 250 Q86 300 102 344 Q92 366 108 382 M300 250 Q314 300 298 344 Q308 366 292 382', 4, '#5d3d4e')}§
    ${neck(f, 26)}${body(116, 344, '#ffc93c', 50)}${line('M150 348 Q200 412 250 348', 9, '#fff')}${[[120, 430], [160, 456], [208, 436], [252, 460], [288, 426]].map(([x, y]) => el(x, y, 7, 7, '#fff')).join('')}§
    ${faceOf(f, ex)}
    <path d="M116 206 C106 104 160 84 206 86 C262 88 296 122 284 206 C278 172 262 146 238 128 C214 162 150 164 116 206Z" fill="#33202c" ${o()}/>${line('M224 100 Q180 116 146 152 M244 108 Q264 124 274 152', 4, '#5d3d4e')}
    ${petal}${el(272, 134, 7, 7, '#ffd34d', 2.5)}`
  },
  tala(ex) {
    const f = cute({ skin: '#cf9466', shade: '#a56e45', w: 80, top: 94, jaw: 300, cw: 56, eyeY: 194, gap: 36, eye: 16.5, brow: '#3a1f1a', browW: 6.5, blush: '#ec6f5a', lash: true, lip: '#c44a4a', nose: 'round' })
    const pts = Array.from({ length: 10 }, (_, i) => { const a = (i * 36 - 90) / 57.3, r = i % 2 ? 9 : 20; return `${(134 + r * Math.cos(a)).toFixed(1)} ${(142 + r * Math.sin(a)).toFixed(1)}` }).join(' L')
    return `<path d="M104 200 C82 58 318 58 296 200 C304 250 306 282 296 306 Q274 326 252 306 L148 306 Q126 326 104 306 C94 282 96 250 104 200Z" fill="#5a2d22" ${o(5.5)}/>§
    ${neck(f, 27)}${body(122, 344, '#d8483e', 48)}${fill('M140 480 V408 Q200 392 260 408 V480Z', '#4f7fc4')}${line('M150 410 L140 352 M250 410 L260 352', 15, INK)}${line('M150 410 L140 352 M250 410 L260 352', 8, '#4f7fc4')}${el(151, 414, 7, 7, '#ffd34d', 3)}${el(249, 414, 7, 7, '#ffd34d', 3)}<path d="M176 434 H224 V462 Q200 474 176 462Z" fill="#6b98d8" ${o(3.5)}/>§
    ${faceOf(f, ex)}${[[150, 240], [161, 247], [142, 249], [250, 240], [239, 247], [258, 249]].map(([x, y]) => el(x, y, 2.6, 2.6, '#a05a38')).join('')}
    <path d="M110 214 C98 96 160 82 206 84 C268 86 304 116 290 214 C284 194 280 180 270 166 Q198 170 130 164 C120 178 114 194 110 214Z" fill="#5a2d22" ${o()}/>${line('M170 104 Q160 134 164 156 M206 100 V158 M240 106 Q248 134 242 158', 4, '#86493a')}
    <path d="M${pts}Z" fill="#ffd34d" ${o(3.5)}/>`
  },
  bea(ex) {
    const f = cute({ skin: '#f0c39c', shade: '#cb966c', w: 75, top: 94, jaw: 298, cw: 46, eyeY: 194, gap: 35, eye: 15.5, brow: '#1c1a2a', browW: 5, blush: '#ff9a90', lash: true, lip: '#c9566a', nose: 'small' })
    return `${[-1, 1].map(d => `<circle cx="${200 + d * 78}" cy="104" r="35" fill="#23223a" ${o(5.5)}/>${line(`M${200 + d * 78 - 18} 98 q18 -16 36 2`, 4, '#4d4c72')}`).join('')}${line('M296 60 L262 122', 13, INK)}${line('M296 60 L262 122', 7, '#ffc531')}${line('M262 122 l-3 6', 6, '#f3d9b8')}§
    ${neck(f, 25)}${body(116, 342, '#3f8f8a', 46)}${fill('M156 346 L200 420 L244 346 L236 338 Q200 366 164 338Z', '#fff')}<path d="M188 384 L200 376 L212 384 L206 396 L212 430 L200 442 L188 430 L194 396Z" fill="#d8483e" ${o(3.5)}/>${line('M200 446 V480', 4, '#2c6d69')}§
    ${faceOf(f, ex)}
    <path d="M118 206 C106 100 160 86 200 86 C240 86 294 100 282 206 C280 186 276 176 270 166 L262 172 L244 160 L226 172 L206 160 L188 172 L168 160 L150 172 L132 164 C124 178 120 192 118 206Z" fill="#23223a" ${o()}/>${line('M200 88 V120 M172 100 Q160 116 158 138 M228 100 Q240 116 242 138', 4, '#4d4c72')}
    ${glasses(f, 32, '#3a2b4a')}`
  },
  dani(ex) {
    const f = cute({ skin: '#b97a4d', shade: '#8f5630', w: 78, top: 94, jaw: 304, cw: 54, eyeY: 194, gap: 36, eye: 15.5, brow: '#1f1216', browW: 7, blush: '#e0604a', lash: true, lip: '#a83c40', nose: 'round' })
    return `<path d="M232 84 C300 34 372 90 346 180 C340 230 318 262 300 270 C312 220 300 170 262 140Z" fill="#2b1a1c" ${o(5.5)}/>${line('M270 80 Q326 96 322 190', 4, '#5a3a38')}§
    ${neck(f, 29)}${body(126, 342, '#3567c9', 50)}${line('M150 348 Q200 404 250 348', 9, '#fff')}${line('M96 400 Q92 440 90 480 M304 400 Q308 440 310 480', 7, '#ffd34d')}<text x="200" y="466" text-anchor="middle" font-family="Lilita One" font-size="62" fill="#fff" stroke="${INK}" stroke-width="3">9</text>§
    ${faceOf(f, ex)}
    <path d="M114 200 C104 94 160 82 202 82 C246 82 298 96 286 200 C280 164 262 140 236 130 Q200 122 164 130 C138 140 120 164 114 200Z" fill="#2b1a1c" ${o()}/>${line('M190 86 Q168 100 160 124 M214 86 Q236 100 246 124', 4, '#5a3a38')}
    <path d="M112 172 Q200 112 288 172 L284 152 Q200 92 116 152Z" fill="#fff" ${o(4)}/>${line('M118 160 Q200 102 282 160', 4, '#d8483e')}
    <g transform="rotate(14 262 244)"><rect x="246" y="238" width="30" height="12" rx="5" fill="#ffe0bd" ${o(3)}/></g>`
  },
}

/** Case 4 when the player is a woman: the same four friends as men. */
const BOYS: Partial<Record<CharId, Draw>> = {
  mira(ex) {
    const f = cute({ skin: '#e9b48c', shade: '#c48a62', w: 78, top: 92, jaw: 304, cw: 54, eyeY: 192, gap: 36, eye: 16, brow: '#2a1a24', browW: 8, blush: '#ff8b8b', nose: 'small' })
    return `<path d="M108 214 C84 60 316 60 292 214 Q286 262 262 268 H138 Q114 262 108 214Z" fill="#33202c" ${o(5.5)}/>§
    ${neck(f, 32)}${body(130, 344, '#ffc93c', 54)}${fill('M150 346 L200 398 L166 424 L132 358Z', '#fff')}${fill('M250 346 L200 398 L234 424 L268 358Z', '#fff')}${line('M200 400 V480', 4, '#d99a1c')}${[428, 456].map(y => el(200, y, 4.5, 4.5, '#fff', 2)).join('')}§
    ${faceOf(f, ex)}
    <path d="M112 212 C96 100 152 74 206 78 C266 78 308 108 288 212 C286 186 278 168 266 158 C258 172 240 172 232 152 C220 174 196 174 188 150 C176 172 154 172 146 156 C126 170 118 190 112 212Z" fill="#33202c" ${o()}/>${line('M176 100 Q154 116 146 142 M226 98 Q248 114 254 142', 5, '#33202c')}${line('M178 98 Q158 112 150 136 M224 96 Q246 110 254 136', 4, '#5d3d4e')}`
  },
  tala(ex) {
    const f = cute({ skin: '#cf9466', shade: '#a56e45', w: 82, top: 94, jaw: 306, cw: 62, eyeY: 194, gap: 37, eye: 15.5, brow: '#3a1f1a', browW: 9, blush: '#ec6f5a', nose: 'round' })
    const pts = Array.from({ length: 10 }, (_, i) => { const a = (i * 36 - 90) / 57.3, r = i % 2 ? 9 : 20; return `${(200 + r * Math.cos(a)).toFixed(1)} ${(440 + r * Math.sin(a)).toFixed(1)}` }).join(' L')
    return `§${neck(f, 34)}${body(136, 342, '#d8483e', 54)}${fill('M64 480 Q70 400 142 356 L160 480Z', '#4f7fc4')}${fill('M336 480 Q330 400 258 356 L240 480Z', '#4f7fc4')}<path d="M${pts}Z" fill="#ffd34d" ${o(3.5)}/>§
    ${faceOf(f, ex)}${[[150, 240], [161, 247], [142, 249], [250, 240], [239, 247], [258, 249]].map(([x, y]) => el(x, y, 2.6, 2.6, '#a05a38')).join('')}
    <path d="M108 206 C92 92 160 76 210 78 C276 78 308 116 292 206 C288 184 284 170 276 160 C240 168 190 160 160 128 C152 150 128 166 118 172 C112 184 110 194 108 206Z" fill="#5a2d22" ${o()}/>${line('M176 96 Q210 134 262 142 M210 92 Q236 116 270 122', 4, '#86493a')}`
  },
  bea(ex) {
    const f = cute({ skin: '#f0c39c', shade: '#cb966c', w: 76, top: 94, jaw: 304, cw: 50, eyeY: 194, gap: 35, eye: 14.5, brow: '#1c1a2a', browW: 7, blush: '#ff9a90', nose: 'long' })
    return `${line('M296 64 L262 126', 13, INK)}${line('M296 64 L262 126', 7, '#ffc531')}§
    ${neck(f, 29)}${body(126, 342, '#3f8f8a', 50)}${fill('M154 346 L200 420 L246 346 L236 338 Q200 366 164 338Z', '#fff')}<path d="M190 380 H210 L206 396 L214 446 L200 462 L186 446 L194 396Z" fill="#d8483e" ${o(3.5)}/>§
    ${faceOf(f, ex)}
    <path d="M114 208 C102 98 158 80 202 80 C250 80 298 100 286 208 C284 184 276 166 262 154 C232 158 196 150 176 126 C164 146 140 158 128 172 C120 184 116 196 114 208Z" fill="#23223a" ${o()}/>${line('M182 98 Q212 128 258 134 M168 104 Q150 124 134 150', 4, '#4d4c72')}
    ${glasses(f, 32, '#3a2b4a')}`
  },
  dani(ex) {
    const f = cute({ skin: '#b97a4d', shade: '#8f5630', w: 82, top: 94, jaw: 310, cw: 66, eyeY: 194, gap: 37, eye: 14.5, brow: '#1f1216', browW: 10, blush: '#e0604a', nose: 'wide' })
    return `§${neck(f, 38)}${body(148, 340, '#3567c9', 58)}${line('M142 346 Q200 410 258 346', 9, '#fff')}${line('M84 400 Q78 440 76 480 M316 400 Q322 440 324 480', 7, '#ffd34d')}<text x="200" y="466" text-anchor="middle" font-family="Lilita One" font-size="62" fill="#fff" stroke="${INK}" stroke-width="3">9</text>§
    ${faceOf(f, ex)}
    <path d="M110 200 C96 130 116 104 128 108 L136 80 L160 92 L176 62 L200 84 L224 60 L240 90 L266 78 L272 108 C290 110 302 136 290 200 C282 166 262 146 236 138 Q200 130 164 138 C138 146 118 166 110 200Z" fill="#2b1a1c" ${o()}/>
    <path d="M108 176 Q200 116 292 176 L288 156 Q200 96 112 156Z" fill="#fff" ${o(4)}/>${line('M114 164 Q200 106 286 164', 4, '#d8483e')}
    <g transform="rotate(14 262 244)"><rect x="246" y="238" width="30" height="12" rx="5" fill="#ffe0bd" ${o(3)}/></g>`
  },
}

/** An ordinary customer, different for every seed. */
function anyone(seed: number, ex: Expr): string {
  const r = rng(seed), pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)]
  const [skin, shade] = pick([['#e6b088', '#bd8159'], ['#cf9365', '#a3683f'], ['#b67748', '#8b5230'], ['#dba277', '#b37650']])
  const hair = pick(['#241419', '#3a2220', '#1c1a26', '#5a3222']), cloth = pick(['#e8743b', '#2fa58f', '#d64f7a', '#4f7ed6', '#8fb339', '#f0b429', '#7d5bbf']), fem = r() < 0.5
  const f = cute({ skin, shade, w: 74 + r() * 18, top: 92, jaw: 298 + r() * 16, cw: 46 + r() * 30, eyeY: 192 + r() * 8, gap: 34 + r() * 6, eye: 13 + r() * 4, brow: hair, browW: 5 + r() * 5, blush: '#e4705f', lash: fem, lip: fem ? '#c23f55' : undefined, nose: pick(['round', 'wide', 'small', 'long']) })
  const L = 200 - f.w - 6, R = 200 + f.w + 6, style = Math.floor(r() * 3)
  const back = fem ? style === 0 ? `<path d="M${L} 180 C${L - 10} 70 ${R + 10} 70 ${R} 180 L${R + 14} 372 H${L - 14}Z" fill="${hair}" ${o(5.5)}/>` : style === 1 ? `<circle cx="200" cy="104" r="36" fill="${hair}" ${o(5.5)}/>` : `<path d="M${R - 30} 130 Q${R + 70} 150 ${R + 34} 290 Q${R + 10} 250 ${R - 20} 200Z" fill="${hair}" ${o(5.5)}/>` : ''
  const top = `M${L + 2} 200 C${L - 8} 86 ${R + 8} 86 ${R - 2} 200 `
  const front = fem ? `<path d="${top}C${R - 14} 160 236 136 ${pick([170, 200, 230])} 134 C164 136 ${L + 14} 160 ${L + 2} 200Z" fill="${hair}" ${o()}/>` : style === 0 ? `<path d="${top}L${R - 14} 158 Q200 132 ${L + 14} 158Z" fill="${hair}" ${o()}/>` : style === 1 ? `<path d="M${L + 4} 168 C${L} 84 ${R} 84 ${R - 4} 168 Q200 138 ${L + 4} 168Z" fill="${cloth}" ${o()}/><path d="M${L + 2} 166 Q200 130 ${R - 2} 166 L${R - 6} 182 Q200 150 ${L + 6} 182Z" fill="${shade}" ${o()}/>` : `<path d="${top}L${R - 16} 170 L236 142 L220 164 L200 138 L178 164 L160 142 L${L + 16} 172Z" fill="${hair}" ${o()}/>`
  const print = pick(['', `<path d="M60 410 H340 M54 446 H346" stroke="#fff" stroke-width="13" opacity=".5"/>`, `<circle cx="200" cy="440" r="26" fill="#fff" opacity=".7"/>`])
  const bw = 116 + r() * 30, cid = 'c' + seed
  return `${back}§${neck(f, 30)}${body(bw, 340, cloth, 48)}<clipPath id="${cid}"><rect x="${200 - bw + 8}" y="380" width="${bw * 2 - 16}" height="100"/></clipPath><g clip-path="url(#${cid})">${print}</g>§${faceOf(f, ex)}${front}${r() < 0.22 ? glasses(f, 31, '#3b2d3d') : ''}`
}

const SKIN: Record<Exclude<CharId, 'tao'>, string> = { bebang: '#e3a474', tonyo: '#b9764a', lovely: '#eeb88f', marivic: '#dba67c', jepoy: '#cd8f61', kap: '#d69a6a', buknoy: '#c88655', sir: '#d9a57d', lola: '#dfac85', mira: '#e9b48c', tala: '#cf9466', bea: '#f0c39c', dani: '#b97a4d' }
const hand = (side: 'l' | 'r', skin: string) => `<g class="hand h${side}"><path d="M${side === 'l' ? 74 : 326} 470 m-24 0 q-3 -34 23 -34 q27 0 25 34 q-22 14 -48 0Z" fill="${skin}" ${o(5)}/><path d="M${side === 'l' ? 66 : 318} 442 v13 M${side === 'l' ? 80 : 332} 442 v13" ${o(3)}/></g>`

/** Big head on a small body. The head, body and hands are separate so each can move. */
export function portrait(id: CharId, ex: Expr = 'normal', seed = 1): string {
  const src = id === 'tao' ? anyone(seed, ex) : ((crush.boys && BOYS[id]) || DRAW[id])(ex), [back, bod, hd, front = ''] = src.split('§')
  const skin = id === 'tao' ? /fill="(#\w+)" stroke/.exec(bod)![1] : SKIN[id], kid = id === 'buknoy'
  return `<svg xmlns="http://www.w3.org/2000/svg" class="person p-${id} ex-${ex}" viewBox="0 0 400 480" aria-hidden="true"><g ${kid ? 'transform="translate(42 104) scale(.79)"' : ''}><g class="hop">
  <g class="headg"><g transform="translate(200 362) scale(1.27) translate(-200 -304)">${back}</g></g>
  <g class="bodyg"><g transform="translate(200 480) scale(.88) translate(-200 -480)">${bod}</g></g>
  <g class="headg"><g transform="translate(200 362) scale(1.27) translate(-200 -304)">${hd}</g></g>
  ${front}${hand('l', skin)}${id === 'bebang' ? '' : hand('r', skin)}</g></g></svg>`
}
/** Just the head, for small round pictures. */
export const badge = (id: CharId, ex: Expr = 'normal') => portrait(id, ex).replace('viewBox="0 0 400 480"', id === 'buknoy' ? 'viewBox="70 120 260 260"' : 'viewBox="30 40 340 340"')

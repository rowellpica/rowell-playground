/** Cloth, faces and hair strands, drawn on canvases. */
import * as THREE from 'three'
import type { Look } from './life'
import { EYE, fine, MOUTH } from './body'
import { CELL, EYES, eyeCut, eyeX } from './face'
const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const }
const finish = (c: HTMLCanvasElement, wrap = true) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t }
export const shade = (c: string, k: number) => '#' + [1, 3, 5].map(i => { const v = parseInt(c.slice(i, i + 2), 16); return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k * 0.8)).toString(16).padStart(2, '0') }).join('')
export const CLOTH = 0.95 // metres of cloth in one texture
export interface Cut { pat: Look['pat']; c2: string; knit?: boolean; denim?: boolean; front?: 'buttons' | 'zip' | 'polo' | 'barong' | 'suit' | 'number' | 'pouch' | 'open'; pocket?: boolean; hem?: number }
/** One piece of cloth. For tops the middle is the chest, and height h is at (h - 0.55) / 0.95. */
export function cloth(color: string, o: Cut) {
  const S = 512, m = S / CLOTH, [c, g] = canvas(S * fine.q, S * fine.q), a = o.c2, dark = shade(color, -0.35), Y = (h: number) => S - (h - 0.55) * m, X = (x: number) => S / 2 + x * m; let seed = 7; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647
  g.scale(fine.q, fine.q); g.fillStyle = color; g.fillRect(0, 0, S, S); const each = (n: number, f: (x: number, y: number, i: number) => void) => { const d = S / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) f((i + 0.5 + (j % 2) * 0.5) * d % S, (j + 0.5) * d, i + j * n) }
  switch (o.pat) {
    case 'stripes': g.fillStyle = a; for (let i = 0; i < 24; i++) g.fillRect(i * S / 24, 0, S / 60, S); break
    case 'breton': g.fillStyle = a; for (let i = 0; i < 20; i++) g.fillRect(0, i * S / 20, S, S / 50); break
    case 'checks': g.globalAlpha = 0.55; for (let i = 0; i < 10; i++) { g.fillStyle = a; g.fillRect(i * S / 10, 0, S / 24, S); g.fillRect(0, i * S / 10, S, S / 24); g.fillStyle = shade(a, 0.5); g.fillRect(i * S / 10 + S / 15, 0, 3, S); g.fillRect(0, i * S / 10 + S / 15, S, 3) } break
    case 'gingham': g.globalAlpha = 0.5; g.fillStyle = a; for (let i = 0; i < 28; i += 2) { g.fillRect(i * S / 28, 0, S / 28, S); g.fillRect(0, i * S / 28, S, S / 28) } break
    case 'dots': g.fillStyle = a; each(16, (x, y) => { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill() }); break
    case 'floral': each(9, (x, y, i) => { x += r() * 18 - 9; y += r() * 18 - 9; g.fillStyle = shade(i % 3 ? '#5f8f5a' : color, i % 3 ? 0 : -0.25); g.beginPath(); g.ellipse(x + 13, y + 9, 10, 4, 0.7, 0, 7); g.fill(); g.fillStyle = i % 2 ? a : shade(a, 0.4); for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.sin(k * 1.257) * 7, y + Math.cos(k * 1.257) * 7, 6, 0, 7); g.fill() } g.fillStyle = '#f3cf68'; g.beginPath(); g.arc(x, y, 3.6, 0, 7); g.fill() }); break
    case 'leaves': each(7, (x, y, i) => { g.save(); g.translate(x, y); g.rotate(i * 1.9); g.fillStyle = i % 2 ? a : shade(a, 0.3); for (let k = -3; k < 4; k++) { g.beginPath(); g.ellipse(k * 6, -Math.abs(k) * 3 + 10, 4, 20, k * 0.35, 0, 7); g.fill() } g.restore() }); break
    case 'inabel': for (let j = 0; j < 8; j++) { const y = j * S / 8; g.fillStyle = a; g.fillRect(0, y, S, 6); g.fillStyle = shade(a, 0.45); g.fillRect(0, y + 10, S, 3); for (let i = 0; i < 16; i++) { const x = (i + 0.5) * S / 16, q = y + 39; g.fillStyle = i % 2 ? a : shade(a, 0.45); g.beginPath(); g.moveTo(x, q - 15); g.lineTo(x + 13, q); g.lineTo(x, q + 15); g.lineTo(x - 13, q); g.fill(); g.fillStyle = color; g.fillRect(x - 3, q - 3, 6, 6) } } break
    case 'sun': g.fillStyle = a; g.save(); g.translate(X(0), Y(1.24)); g.beginPath(); g.arc(0, 0, 25, 0, 7); g.fill(); for (let i = 0; i < 8; i++) { g.rotate(PI4); g.beginPath(); g.moveTo(-7, -31); g.lineTo(0, -58); g.lineTo(7, -31); g.fill() } g.restore(); break
    case 'wave': g.strokeStyle = a; g.lineWidth = 7; g.lineCap = 'round'; for (let j = 0; j < 3; j++) { g.beginPath(); for (let i = 0; i <= 40; i++) { const x = X(-0.1 + i * 0.005), y = Y(1.27 - j * 0.035) + Math.sin(i * 0.63) * 7; i ? g.lineTo(x, y) : g.moveTo(x, y) } g.stroke() } g.fillStyle = shade(a, 0.4); g.beginPath(); g.arc(X(0.05), Y(1.315), 12, 0, 7); g.fill(); break
    case 'number': g.fillStyle = a; g.font = '800 92px "Baloo 2 Variable", sans-serif'; g.textAlign = 'center'; g.fillText('18', X(0), Y(1.17)); g.fillText('18', 0, Y(1.2)); g.fillText('18', S, Y(1.2)); break
  }
  g.globalAlpha = 1
  if (o.denim) { g.globalAlpha = 0.07; g.lineWidth = 1; for (let i = 0; i < 2600; i++) { g.strokeStyle = r() < 0.55 ? '#fff' : '#000'; g.beginPath(); const x = r() * S, y = r() * S; g.moveTo(x, y); g.lineTo(x + (i % 2 ? 0.6 : 2), y + (i % 2 ? 9 : 2.5)); g.stroke() } g.globalAlpha = 1 }
  if (o.knit) { g.globalAlpha = 0.17; g.strokeStyle = '#000'; g.lineWidth = 1.4; for (let x = 0; x < S; x += 9) for (let y = 0; y < S; y += 9) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4.5, y + 6); g.lineTo(x + 9, y); g.stroke() } g.globalAlpha = 1 }
  // soft folds
  for (let i = 0; i < 26; i++) { const x = r() * S, y = r() * S, w = 30 + r() * 50, q = g.createRadialGradient(0, 0, 0, 0, 0, w), k = r() < 0.6 ? '0,0,0' : '255,255,255'; q.addColorStop(0, `rgba(${k},.08)`); q.addColorStop(1, `rgba(${k},0)`); g.save(); g.translate(x, y); g.rotate(r() - 0.5); g.scale(1, 0.16); g.fillStyle = q; g.fillRect(-w, -w, w * 2, w * 2); g.restore() }
  const line = (x1: number, y1: number, x2: number, y2: number, w = 1.6, k = dark) => { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); g.moveTo(X(x1), Y(y1)); g.lineTo(X(x2), Y(y2)); g.stroke() }, dot = (x: number, y: number, k: string, s = 3.4) => { g.fillStyle = k; g.beginPath(); g.arc(X(x), Y(y), s, 0, 7); g.fill() }
  if (o.hem) line(-1, o.hem + 0.018, 1, o.hem + 0.018, 1.2)
  if (o.front === 'buttons' || o.front === 'barong') { line(-0.014, 1.45, -0.014, 0.6); line(0.016, 1.45, 0.016, 0.6); for (let y = 1.39; y > 0.7; y -= 0.075) dot(0.001, y, shade(color, 0.55)) }
  if (o.front === 'polo') { line(-0.016, 1.45, -0.016, 1.27); line(0.016, 1.45, 0.016, 1.27); line(-0.016, 1.27, 0.016, 1.27); for (const y of [1.38, 1.33, 1.29]) dot(0, y, shade(color, 0.6)) }
  if (o.front === 'zip') { line(0, 1.46, 0, 0.6, 5, '#c9ccd2'); line(0, 1.46, 0, 0.6, 1.4, '#5a5d66') }
  if (o.front === 'pouch') { g.strokeStyle = dark; g.lineWidth = 1.8; g.beginPath(); g.moveTo(X(-0.1), Y(0.93)); g.lineTo(X(-0.1), Y(0.99)); g.lineTo(X(-0.06), Y(1.06)); g.lineTo(X(0.06), Y(1.06)); g.lineTo(X(0.1), Y(0.99)); g.lineTo(X(0.1), Y(0.93)); g.stroke(); for (const s of [-1, 1]) line(s * 0.025, 1.4, s * 0.03, 1.27, 3.5, shade(color, 0.5)) }
  if (o.pocket) { g.strokeStyle = dark; g.lineWidth = 1.5; for (const s of o.denim ? [-1, 1] : [1]) { g.strokeRect(X(s * 0.085 - 0.035), Y(1.315), 0.07 * m, 0.075 * m); if (o.denim) { line(s * 0.085 - 0.035, 1.293, s * 0.085 + 0.035, 1.293); dot(s * 0.085, 1.285, '#c9a35a', 2.4) } } }
  if (o.front === 'barong') { g.strokeStyle = '#c4a566'; g.lineWidth = 1.7; for (const s of [-1, 1]) for (let y = 1.37; y > 0.88; y -= 0.042) { g.beginPath(); g.ellipse(X(s * 0.052), Y(y), 9, 6.5, s * 0.6, 0, 7); g.stroke(); g.beginPath(); g.moveTo(X(s * 0.03), Y(y + 0.018)); g.quadraticCurveTo(X(s * 0.085), Y(y), X(s * 0.03), Y(y - 0.018)); g.stroke(); dot(s * 0.052, y, '#e2cc97', 2.4) } }
  if (o.front === 'suit') { g.fillStyle = '#fbfaf6'; g.beginPath(); g.moveTo(X(-0.062), Y(1.5)); g.lineTo(X(0), Y(1.14)); g.lineTo(X(0.062), Y(1.5)); g.fill(); g.fillStyle = a; g.beginPath(); g.moveTo(X(-0.013), Y(1.455)); g.lineTo(X(0.013), Y(1.455)); g.lineTo(X(0.009), Y(1.42)); g.lineTo(X(0.016), Y(1.2)); g.lineTo(X(0), Y(1.15)); g.lineTo(X(-0.016), Y(1.2)); g.lineTo(X(-0.009), Y(1.42)); g.fill(); for (const s of [-1, 1]) { g.fillStyle = shade(color, 0.09); g.strokeStyle = shade(color, -0.55); g.lineWidth = 2; g.beginPath(); g.moveTo(X(s * 0.062), Y(1.5)); g.lineTo(X(s * 0.105), Y(1.34)); g.lineTo(X(s * 0.082), Y(1.325)); g.lineTo(X(s * 0.088), Y(1.3)); g.lineTo(X(0), Y(1.13)); g.closePath(); g.fill(); g.stroke(); line(s * 0.07, 1.02, s * 0.13, 1.03, 2.6, shade(color, -0.55)) } line(0, 1.13, 0.012, 0.8, 2, shade(color, -0.55)); dot(0.006, 1.09, shade(color, -0.6)); dot(0.006, 1.02, shade(color, -0.6)); g.fillStyle = '#fbfaf6'; g.fillRect(X(0.075), Y(1.29), 22, 6) }
  return finish(c)
}
const PI4 = Math.PI / 4, bumps = new Map<string, THREE.Texture>()
/** Soft creases in cloth, as height: where tops bend at the arms and waist, and trousers at the hips, knees and ankles. Shared by everyone. */
export function folds(kind: 'top' | 'low' | 'skirt') {
  const had = bumps.get(kind); if (had) return had; const S = 512, [c, g] = canvas(S, S), m = S / CLOTH; g.fillStyle = '#808080'; g.fillRect(0, 0, S, S); let s = 21; const r = () => (s = s * 16807 % 2147483647) / 2147483647
  /** One crease, drawn across the seam too. u runs around the body, h is the height. */
  const crease = (u: number, h: number, u2: number, h2: number, w: number, k: number, bend = 0) => { for (const o of [-S, 0, S]) for (const q of [0, 1]) { const x = u * S + o, y = S - (h - 0.55) * m, X = u2 * S + o, Y = S - (h2 - 0.55) * m, d = q * w * 0.85; g.strokeStyle = q ? `rgba(0,0,0,${k})` : `rgba(255,255,255,${k})`; g.lineWidth = w; g.filter = `blur(${(w * 0.42).toFixed(1)}px)`; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y + d); g.quadraticCurveTo((x + X) / 2 + (Y - y) * bend, (y + Y) / 2 + d + Math.abs(X - x) * bend, X, Y + d); g.stroke() } g.filter = 'none' }
  if (kind === 'top') {
    for (const e of [0.27, 0.73]) { const q = e < 0.5 ? 1 : -1; for (let i = 0; i < 5; i++) crease(e + q * 0.01, 1.3 - i * 0.012, e + q * (0.07 + r() * 0.06), 1.27 - i * 0.045, 9 + r() * 6, 0.3, 0.12); for (let i = 0; i < 4; i++) crease(e - q * 0.01, 1.29 - i * 0.02, e - q * (0.07 + r() * 0.05), 1.22 - i * 0.04, 9, 0.24, 0.1) }
    for (let i = 0; i < 16; i++) { const u = r(), h = 0.96 + r() * 0.15, w = 0.05 + r() * 0.09; crease(u, h, u + w, h + (r() - 0.5) * 0.045, 8 + r() * 7, 0.3, 0.25) } for (let i = 0; i < 9; i++) { const u = i / 9 + r() * 0.05; crease(u, 0.88, u + (r() - 0.5) * 0.03, 0.97 + r() * 0.05, 12, 0.2) }
    for (let i = 0; i < 9; i++) { const u = r() * 0.3, h = 1.06 + r() * 0.15; crease(u, h, u + 0.07 + r() * 0.05, h + (r() - 0.5) * 0.035, 8, 0.34, 0.2) }
  } else if (kind === 'low') {
    const v = (h: number) => h > 0.55 ? h : h + CLOTH // the lower leg wraps to the top of the picture
    for (let i = 0; i < 6; i++) { crease(0.02 + r() * 0.03, 0.86 - i * 0.012, 0.13 + r() * 0.07, 0.8 - i * 0.02 + r() * 0.05, 9, 0.34, 0.15); crease(0.5 - r() * 0.03, 0.87 - i * 0.012, 0.36 + r() * 0.05, 0.8 - i * 0.02, 9, 0.3, 0.12) }
    for (let i = 0; i < 12; i++) { const u = r() * 0.5, h = 0.43 + r() * 0.11; crease(u, v(h), u + 0.06 + r() * 0.08, v(h) + (r() - 0.5) * 0.02, 7, 0.34, 0.2) } for (let i = 0; i < 12; i++) { const u = r() * 0.5, h = 0.09 + r() * 0.1; crease(u, v(h), u + 0.07 + r() * 0.08, v(h) + (r() - 0.5) * 0.02, 7, 0.32, 0.25) } for (let i = 0; i < 6; i++) { const u = r() * 0.5; crease(u, 0.6 + r() * 0.1, u + 0.04, 0.7 + r() * 0.1, 11, 0.16, 0.1) }
  } else for (let i = 0; i < 14; i++) { const u = i / 14 + r() * 0.03; crease(u, 0.56, u + (r() - 0.5) * 0.02, 1.2 + r() * 0.2, 12, 0.22) }
  const t = finish(c); t.colorSpace = THREE.NoColorSpace; bumps.set(kind, t); return t
}
/** A bright edge where a surface turns away, so people stand out from whatever is behind them. */
const RIM = `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
  vec3 rUp = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ); float edge = pow( 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) ), 3.2 ) * smoothstep( -0.5, 0.6, dot( normal, rUp ) );
  reflectedLight.directDiffuse += edge * ( diffuseColor.rgb * 0.75 + 0.1 ) * directionalLights[ 0 ].color * 0.34;
#endif
`
export const rimmed = <T extends THREE.Material>(m: T): T => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', RIM) }; m.customProgramCacheKey = () => 'rim'; return m }
/** Skin lets a little light through: shadows turn soft and warm instead of grey. */
export function skinMat(color: string, over: THREE.MeshStandardMaterialParameters = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.62, vertexColors: true, envMapIntensity: 1.1, ...over })
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;', 'float turned = dot( geometryNormal, directLight.direction ); vec3 thru = vec3( 0.42, 0.17, 0.12 ); vec3 soft = saturate( ( vec3( turned ) + thru ) / ( 1.0 + thru ) ); vec3 irradiance = soft * soft * ( 3.0 - 2.0 * soft ) * 0.35 * directLight.color + soft * 0.62 * directLight.color;')).replace('#include <lights_fragment_end>', RIM) }
  m.customProgramCacheKey = () => 'skin'; return m
}
/** Gives hair the band of light that real strands have, broken up by the strands themselves. */
export function gloss<T extends THREE.MeshStandardMaterial>(m: T): T {
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', `${RIM}
#if NUM_DIR_LIGHTS > 0
  vec3 hUp = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ), hT = normalize( hUp - normal * dot( hUp, normal ) + vec3( 1e-4 ) ), hL = directionalLights[ 0 ].direction, hH = normalize( hL + normalize( vViewPosition ) );
  float hs = dot( hT, hH ), hw = sqrt( max( 0.0, 1.0 - hs * hs ) ), hd = smoothstep( -0.15, 0.55, dot( normal, hL ) ), grain = dot( diffuseColor.rgb, vec3( 0.33 ) );
  reflectedLight.directDiffuse *= mix( 0.78, 1.28, smoothstep( -0.5, 0.9, dot( normal, hUp ) ) ); reflectedLight.directSpecular += hd * ( pow( hw, 90.0 ) * 0.5 + pow( hw, 14.0 ) * 0.09 ) * ( diffuseColor.rgb * 2.6 + grain * 0.55 + 0.01 ) * directionalLights[ 0 ].color * 0.42;
#endif`) }
  m.customProgramCacheKey = () => 'hair'; return m
}
/** Hair strands run along the height of the picture. */
export function strands(color: string, gray = 0) {
  color = mixc(color, '#c9c5cb', Math.min(1, gray) * 0.92); const [c, g] = canvas(256, 256), q = new THREE.Color(color).getHSL({ h: 0, s: 0, l: 0 }); g.fillStyle = color; g.fillRect(0, 0, 256, 256); let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647
  for (let i = 0; i < 110; i++) { const k = r(), t = new THREE.Color().setHSL(q.h, q.s, Math.max(0.01, Math.min(0.95, q.l * (0.82 + k * 0.4) + (k > 0.8 ? 0.03 : 0)))); const silver = r() < gray * 0.35; g.strokeStyle = silver ? shade('#c3bfc3', k * 0.5 - 0.3) : '#' + t.getHexString(); g.globalAlpha = silver ? 0.5 : 0.34; g.lineWidth = 2 + r() * 9; const x = r() * 256; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + r() * 6 - 3, 85, x + r() * 6 - 3, 170, x, 256); g.stroke() }
  return finish(c)
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const mixc = (a: string, b: string, t: number) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0')).join('')
const light = (c: string) => [1, 3, 5].reduce((n, i) => n + parseInt(c.slice(i, i + 2), 16), 0) / 765
/** Four faces in a row: calm, saying oh, laughing, talking. Brows, cheeks, nose, mouth and beard; the eyes have their own sheet. */
export function faceSheet(l: Look, age: number) {
  const N = 512, big = fine.q >= 0.8 ? 1.5 : 1, [c, g] = canvas(N * 4 * big, N * big), m = N / 0.16, kid = age < 13, fem = l.body === 'fem' && !kid, glam = l.makeup === 'glam', bold = l.makeup === 'bold', made = l.makeup !== 'none' && !kid, pale = light(l.skin) > 0.5
  const deep = mixc(l.skin, '#5a1d14', 0.6), rosy = pale ? '#ff7f7a' : '#d9574c', lip = mixc(l.skin, bold ? '#cf1f36' : glam ? '#d14f78' : '#e0606a', bold ? 0.9 : made ? 0.75 : 0.5), old = Math.max(0, Math.min(1, (age - 42) / 30)), hair = mixc(l.hair, '#b5b1b6', Math.max(0, Math.min(1, (age - 44) / 24))), brow = mixc(shade(hair, -0.12), '#4a2a1e', 0.22), ink = '#5b1f1c'
  g.scale(big, big); g.lineCap = g.lineJoin = 'round'
  for (let f = 0; f < 4; f++) {
    g.save(); g.beginPath(); g.rect(f * N, 0, N, N); g.clip(); g.translate(f * N + N / 2, N / 2); const X = (x: number) => x * m, Y = (y: number) => -(y + 0.028) * m; let s0 = 5; const r = () => (s0 = s0 * 16807 % 2147483647) / 2147483647
    const glow = (x: number, y: number, w: number, h: number, col: string, a: number, hard = 0.3) => { g.save(); g.translate(X(x), Y(y)); g.scale(1, h / w); const q = g.createRadialGradient(0, 0, 0, 0, 0, w * m); q.addColorStop(0, col); q.addColorStop(hard, col); q.addColorStop(1, col + '00'); g.globalAlpha = a; g.fillStyle = q; g.fillRect(-w * m, -w * m, w * 2 * m, w * 2 * m); g.restore(); g.globalAlpha = 1 }
    const line = (col: string, w: number, a: number, ...p: number[]) => { g.strokeStyle = col; g.lineWidth = w * m; g.globalAlpha = a; g.beginPath(); g.moveTo(X(p[0]), Y(p[1])); p.length > 4 ? g.quadraticCurveTo(X(p[2]), Y(p[3]), X(p[4]), Y(p[5])) : g.lineTo(X(p[2]), Y(p[3])); g.stroke(); g.globalAlpha = 1 }
    // round rosy cheeks
    for (const s of [-1, 1]) { glow(s * 0.0545, -0.0515, 0.0165, 0.0095, rosy, (kid ? 0.6 : fem ? 0.5 : 0.32) + (made ? 0.1 : 0) + (l.mark === 'blush' ? 0.3 : 0) + (f === 2 ? 0.12 : 0), 0.12); if (l.mark === 'blush') for (const d of [-1, 0, 1]) line(mixc(rosy, '#c8303a', 0.4), 0.0011, 0.7, s * 0.0545 + d * 0.0055 - 0.0012, -0.0535, s * 0.0545 + d * 0.0055 + 0.0012, -0.0485) }
    if (l.mark === 'freckles') for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, x = s * (0.043 + (i % 7) * 0.0037), y = -0.0485 - (i * 5 % 4) * 0.0028; g.globalAlpha = 0.62; g.fillStyle = mixc(l.skin, '#8a4526', 0.75); g.beginPath(); g.arc(X(x), Y(y), 0.00095 * m, 0, 7); g.fill() }
    g.globalAlpha = 1; if (l.mark === 'mole') { g.fillStyle = '#4a261c'; g.beginPath(); g.arc(X(0.03), Y(-0.0625), 0.0014 * m, 0, 7); g.fill() }
    if (l.mark === 'dimples') for (const s of [-1, 1]) line(deep, 0.0013, 0.6, s * 0.0215, MOUTH + 0.005, s * 0.0238, MOUTH + 0.001, s * 0.0215, MOUTH - 0.003)
    if (old > 0.2) { for (const s of [-1, 1]) { line(deep, 0.0011, 0.45 * old, s * 0.0135, -0.047, s * 0.0215, -0.05, s * 0.0225, -0.0575); line(deep, 0.001, 0.4 * old, s * 0.031, -0.0455, s * 0.042, -0.0495, s * 0.053, -0.0455); for (const d of [0, 1]) line(deep, 0.001, 0.4 * old, s * 0.0655, -0.017 - d * 0.005, s * 0.0715, -0.0155 - d * 0.0075) } if (old > 0.5) for (const d of [0, 1]) line(deep, 0.001, 0.25 * old, -0.02, 0.0385 + d * 0.0055, 0, 0.0405 + d * 0.0055, 0.02, 0.0385 + d * 0.0055) }
    // beards are clean flat shapes with a few strands
    if (l.beard !== 'none' && age > 17) {
      const stub = l.beard === 'stubble', full = l.beard === 'full' || stub, p = new Path2D(), M = (x: number, y: number) => p.moveTo(X(x), Y(y)), Q = (a: number, b: number, x: number, y: number) => p.quadraticCurveTo(X(a), Y(b), X(x), Y(y))
      if (l.beard !== 'goatee') { M(0, -0.0478); Q(0.013, -0.0462, 0.0235, -0.056); Q(0.0125, -0.0535, 0, -0.0528); Q(-0.0125, -0.0535, -0.0235, -0.056); Q(-0.013, -0.0462, 0, -0.0478) }
      if (l.beard === 'goatee') { M(-0.0125, -0.0695); Q(0, -0.0665, 0.0125, -0.0695); Q(0.0135, -0.083, 0, -0.0865); Q(-0.0135, -0.083, -0.0125, -0.0695) }
      if (full) { M(-0.09, -0.1); Q(-0.074, -0.066, -0.052, -0.0655); Q(-0.036, -0.0635, -0.0235, -0.056); Q(-0.026, -0.0705, 0, -0.0725); Q(0.026, -0.0705, 0.0235, -0.056); Q(0.036, -0.0635, 0.052, -0.0655); Q(0.074, -0.066, 0.09, -0.1); p.lineTo(X(0.09), Y(-0.12)); p.lineTo(X(-0.09), Y(-0.12)); p.closePath() }
      g.fillStyle = shade(hair, 0.04); g.globalAlpha = stub ? 0.24 : 1; g.fill(p); g.save(); g.clip(p); g.globalAlpha = stub ? 0.12 : 0.35; for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 0.17, y = -0.03 - r() * 0.075; g.strokeStyle = shade(hair, i % 2 ? 0.22 : -0.25); g.lineWidth = 2.4; g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x * 1.03), Y(y - 0.009)); g.stroke() } g.restore(); g.globalAlpha = 1 }
    // a button nose
    const nw = 0.0026 + l.nose * 0.0026; glow(0, -0.0415, nw + 0.0045, 0.0052, rosy, 0.38, 0.1); line(deep, 0.0013, 0.55, -nw, -0.0468, 0, -0.0485, nw, -0.0468); glow(-0.0008, -0.0395, 0.0018, 0.0014, '#ffffff', 0.55)
    // short bold brows
    for (const s of [-1, 1]) {
      const cut = eyeCut(l, age), ex = s * eyeX(l), B = { soft: [0.0027, 0.0042], full: [0.0041, 0.0036], thin: [0.0017, 0.0048], arched: [0.0026, 0.0078] }[l.brow], up = EYE.y + 0.0262 + (cut.up - 0.0262) * 0.6 + 0.0092 + (f === 2 ? 0.002 : 0), by = (t: number) => up + B[1] * Math.sin(Math.pow(t, l.brow === 'arched' ? 1.35 : 1) * 2.9) - t * 0.0015, bx = (t: number) => ex + s * (-0.0135 + t * 0.0275), bh = (t: number) => B[0] * (kid ? 0.75 : 1) * Math.pow(Math.sin(0.35 + t * 2.55), 0.7) * (1 - 0.35 * t)
      g.fillStyle = brow; g.beginPath(); for (let i = 0; i <= 20; i++) g.lineTo(X(bx(i / 20)), Y(by(i / 20) + bh(i / 20))); for (let i = 20; i >= 0; i--) g.lineTo(X(bx(i / 20)), Y(by(i / 20) - bh(i / 20))); g.fill(); g.strokeStyle = brow; g.lineWidth = 0.001 * m; g.closePath(); g.stroke()
    }
    // the mouth: a small curved smile, or an open one with a tongue
    const w = (0.0112 + l.lips * 0.0035) * (kid ? 0.88 : 1), y = MOUTH, tint = made || l.lips > 0.62
    if (f === 0) { if (tint) { const h = 0.0022 + l.lips * 0.0026; g.fillStyle = lip; g.beginPath(); g.moveTo(X(-w * 0.92), Y(y + 0.0022)); g.bezierCurveTo(X(-w * 0.5), Y(y + h * 0.7), X(-w * 0.2), Y(y + h * 0.9), X(0), Y(y + h * 0.25)); g.bezierCurveTo(X(w * 0.2), Y(y + h * 0.9), X(w * 0.5), Y(y + h * 0.7), X(w * 0.92), Y(y + 0.0022)); g.bezierCurveTo(X(w * 0.5), Y(y - 0.003 - h * 1.35), X(-w * 0.5), Y(y - 0.003 - h * 1.35), X(-w * 0.92), Y(y + 0.0022)); g.fill(); glow(-w * 0.15, y - 0.0032 - h * 0.35, 0.003, 0.0011, '#ffffff', made ? 0.55 : 0.25) } line(ink, 0.0018, 0.92, -w, y + 0.0028, 0, y - 0.0052, w, y + 0.0028) }
    else { const wide = f === 2 ? w * 1.3 : f === 1 ? w * 0.58 : w * 0.88, top = f === 2 ? 0.0042 : f === 1 ? 0.004 : 0.0028, low = f === 2 ? 0.0165 : f === 1 ? 0.0105 : 0.0098; g.beginPath(); if (f === 1) g.ellipse(0, Y(y - 0.003), wide * m, 0.0068 * m, 0, 0, 7); else { g.moveTo(X(-wide), Y(y + top)); g.quadraticCurveTo(X(0), Y(y + top - 0.0045), X(wide), Y(y + top)); g.bezierCurveTo(X(wide * 0.95), Y(y - low), X(-wide * 0.95), Y(y - low), X(-wide), Y(y + top)) } g.closePath(); g.fillStyle = '#8f2a35'; g.fill(); g.save(); g.clip(); g.fillStyle = '#ff8f92'; g.beginPath(); g.ellipse(0, Y(y - low * 0.86), wide * 0.62 * m, 0.0052 * m, 0, 0, 7); g.fill(); if (f === 2) { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(X(-wide), Y(y + 0.006)); g.lineTo(X(wide), Y(y + 0.006)); g.lineTo(X(wide * 0.8), Y(y - 0.0002)); g.quadraticCurveTo(X(0), Y(y - 0.004), X(-wide * 0.8), Y(y - 0.0002)); g.fill() } g.restore(); g.strokeStyle = tint ? lip : ink; g.lineWidth = (tint ? 0.0026 : 0.0016) * m; g.stroke() }
    g.restore()
  }
  const t = finish(c, false); t.repeat.x = 0.25; return t
}
/** Every picture of the eyes: columns as listed in EYES, the left eye above the right one. */
export function eyeSheet(l: Look, age: number) {
  const big = fine.q >= 0.8 ? 1 : fine.q > 0.5 ? 0.6 : 0.5, N = 320, V = N * CELL.h / CELL.w, [c, g] = canvas(Math.round(N * EYES.count * big), Math.round(V * 2 * big)), m = N / CELL.w, kid = age < 13, fem = l.body === 'fem', glam = l.makeup === 'glam', made = l.makeup !== 'none' && !kid, cut = eyeCut(l, age), { w, dn, tilt } = cut
  const hsl = new THREE.Color(l.eyes).getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace), tone = (L: number, sat = 1) => '#' + new THREE.Color().setHSL(hsl.h, Math.min(0.85, hsl.s * sat * (hsl.h < 0.12 ? 0.74 : 1) + 0.06), Math.max(0.03, Math.min(0.92, L)), THREE.SRGBColorSpace).getHexString(), mid = Math.max(0.27, Math.min(0.5, hsl.l + 0.06)), ink = age >= 60 ? '#54423e' : mixc('#26120f', l.hair, 0.12), deep = mixc(l.skin, '#5a1d14', 0.6), thick = (fem ? 0.0044 : 0.0036) * (glam ? 1.15 : 1)
  g.scale(big, c.height / (V * 2)); g.lineCap = g.lineJoin = 'round'
  for (let row = 0; row < 2; row++) for (let f = 0; f < EYES.count; f++) {
    const s = row ? -1 : 1; g.save(); g.beginPath(); g.rect(f * N, row * V, N, V); g.clip(); g.translate(f * N + N / 2, row * V + V / 2); const X = (x: number) => s * x * m, Y = (y: number) => -y * m
    /** The upper edge, from the inner corner to the outer one. */
    const open = f === EYES.sleepy ? 0.56 : f === EYES.down ? 0.86 : 1, up = cut.up * open, y0 = -cut.up * 0.1, y1 = tilt, ctl = [[-w * 1.0, lerp(-dn * 0.35, up * 1.28, Math.min(1, open + 0.1))], [w * 0.92, up * 1.33 + tilt]], top = (t: number, o = 0): [number, number] => { const n = 1 - t, k = [n * n * n, 3 * n * n * t, 3 * n * t * t, t * t * t]; return [-w * k[0] + ctl[0][0] * k[1] + ctl[1][0] * k[2] + w * k[3], y0 * k[0] + ctl[0][1] * k[1] + ctl[1][1] * k[2] + y1 * k[3] + o] }
    const spikes = (at: (t: number) => [number, number], ts: number[], dir = 1) => { g.fillStyle = ink; for (const [i, t] of ts.entries()) { const [x, y] = at(t), n = (kid ? 0.0048 : glam ? 0.0088 : made ? 0.0075 : 0.0062) * (0.8 + i * 0.16), d = 0.0026; g.beginPath(); g.moveTo(X(x - d), Y(y + 0.001)); g.quadraticCurveTo(X(x + n * 0.45), Y(y + dir * n * 0.25), X(x + n * 0.95), Y(y + dir * n * 0.8)); g.quadraticCurveTo(X(x + n * 0.75), Y(y), X(x + d * 0.8), Y(y - 0.0022)); g.fill() } }
    if (f === EYES.shut || f === EYES.happy) { // one curved line: down when asleep, up when laughing
      const joy = f === EYES.happy, at = (t: number): [number, number] => { const x = lerp(-w * 1.02, w * 1.04, t), b = Math.sin(t * Math.PI); return joy ? [x, -dn * 0.42 + b * cut.up * 0.62 + tilt * t] : [x, -dn * 0.3 - b * dn * 0.34 + tilt * t] }
      g.strokeStyle = ink; for (let i = 0; i < 24; i++) { const a = at(i / 24), b = at((i + 1) / 24); g.lineWidth = thick * m * (0.55 + 0.6 * Math.sin((i + 0.5) / 24 * Math.PI)); g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.lineTo(X(b[0]), Y(b[1])); g.stroke() }
      if (fem || kid) spikes(at, [0.84, 0.98], joy ? 0.4 : -0.35); g.restore(); continue }
    if (made) { g.save(); g.filter = `blur(${5 * big}px)`; g.globalAlpha = glam ? 0.6 : 0.32; g.strokeStyle = glam ? '#a8487c' : '#d07a62'; g.lineWidth = 0.007 * m; g.beginPath(); for (let i = 3; i <= 24; i++) { const [x, y] = top(i / 24, 0.0035); g.lineTo(X(x), Y(y)) } g.stroke(); g.restore() }
    const shape = new Path2D(); for (let i = 0; i <= 30; i++) { const [x, y] = top(i / 30); shape.lineTo(X(x), Y(y)) } shape.bezierCurveTo(X(w * 0.97), Y(-dn * 1.33), X(-w * 0.84), Y(-dn * 1.33), X(-w), Y(y0)); shape.closePath()
    g.save(); g.clip(shape); const white = g.createLinearGradient(0, Y(cut.up), 0, Y(-dn)); white.addColorStop(0, '#cfc6d6'); white.addColorStop(0.38, '#fbf8fa'); white.addColorStop(1, '#ffffff'); g.fillStyle = white; g.fillRect(-N, -N, N * 2, N * 2)
    // the iris: dark above, bright below, with big lights
    const gx = f === EYES.left ? 0.0048 : f === EYES.right ? -0.0048 : 0, cx = gx * m - s * 0.0012 * m, cy = Y((f === EYES.down ? -0.0058 : -0.0006) + (cut.up - dn) * 0.4), rx = w * 0.79 * m, ry = (cut.up + dn) * 0.455 * m, oval = (x: number, y: number, a: number, b: number, rot = 0) => { g.beginPath(); g.ellipse(x, y, a, b, rot, 0, 7); g.fill() }
    g.fillStyle = tone(mid * 0.3); oval(cx, cy, rx, ry); const q = g.createLinearGradient(0, cy - ry, 0, cy + ry); q.addColorStop(0, tone(mid * 0.36)); q.addColorStop(0.42, tone(mid * 0.85, 1.1)); q.addColorStop(0.78, tone(mid * 1.45, 1.25)); q.addColorStop(1, tone(Math.min(0.84, mid * 1.85), 1.3)); g.fillStyle = q; oval(cx, cy, rx * 0.88, ry * 0.91)
    g.fillStyle = tone(mid * 0.16); oval(cx, cy - ry * 0.05, rx * 0.46, ry * 0.48); g.globalAlpha = 0.55; g.fillStyle = tone(Math.min(0.9, mid * 2.1), 1.3); g.beginPath(); g.ellipse(cx, cy + ry * 0.08, rx * 0.74, ry * 0.76, 0, 0.35, Math.PI - 0.35); g.ellipse(cx, cy - ry * 0.02, rx * 0.72, ry * 0.6, 0, Math.PI - 0.3, 0.3, true); g.fill(); g.globalAlpha = 1
    const dim = g.createLinearGradient(0, Y(up), 0, Y(up - 0.016)); dim.addColorStop(0, 'rgba(30,10,24,.6)'); dim.addColorStop(1, 'rgba(30,10,24,0)'); g.fillStyle = dim; g.fillRect(-N, -N, N * 2, N * 2)
    g.fillStyle = '#ffffff'; oval(cx - rx * 0.36, cy - ry * (f === EYES.sleepy ? 0.05 : 0.42), rx * 0.31, ry * 0.25, -0.25); oval(cx + rx * 0.4, cy + ry * 0.42, rx * 0.16, ry * 0.13); g.globalAlpha = 0.85; oval(cx + rx * 0.24, cy - ry * 0.56, rx * 0.09, ry * 0.075); g.globalAlpha = 1
    g.restore()
    // lash line, thickest towards the outer corner, with a little wing
    g.fillStyle = ink; g.beginPath(); for (let i = 0; i <= 30; i++) { const t = i / 30, [x, y] = top(t, -0.0006); g.lineTo(X(x), Y(y)) } g.lineTo(X(w + (fem ? 0.0052 : 0.0026)), Y(y1 + (fem ? 0.0046 : 0.0012))); for (let i = 30; i >= 0; i--) { const t = i / 30, [x, y] = top(t), k = thick * (0.35 + 0.85 * Math.sin(Math.min(1, 0.12 + t) * 1.75)); g.lineTo(X(x + (t - 0.5) * k * 0.9), Y(y + k)) } g.closePath(); g.fill()
    if (fem || kid) spikes(t => top(t, thick * 0.7), glam ? [0.62, 0.77, 0.91] : [0.74, 0.9])
    g.strokeStyle = ink; g.globalAlpha = fem ? 0.75 : 0.5; g.lineWidth = 0.0014 * m; g.beginPath(); for (let i = 0; i <= 12; i++) { const t = lerp(0.0, 0.5, i / 12), n = 1 - t; g.lineTo(X(w * n * n * n + 3 * w * 0.97 * n * n * t - 3 * w * 0.84 * n * t * t - w * t * t * t), Y(y1 * n * n * n - 3 * dn * 1.33 * n * n * t - 3 * dn * 1.33 * n * t * t + y0 * t * t * t)) } g.stroke()
    g.globalAlpha = 0.5; g.strokeStyle = deep; g.lineWidth = 0.0012 * m; g.beginPath(); for (let i = 0; i <= 16; i++) { const [x, y] = top(lerp(0.22, 0.86, i / 16), thick + 0.0034); g.lineTo(X(x), Y(y)) } g.stroke(); g.globalAlpha = 1; g.restore()
  }
  return finish(c, false)
}

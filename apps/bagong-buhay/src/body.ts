/** The human figure: a skeleton, and smooth surfaces that clothes can be cut from. Metres, facing +z, arms down. */
import * as THREE from 'three'
import type { Look } from './life'
export const B = { hips: 0, spine: 1, chest: 2, neck: 3, head: 4, arm: 5, elbow: 7, wrist: 9, leg: 11, knee: 13, ankle: 15 } as const
export const PI = Math.PI, TAU = PI * 2
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t, sat = (t: number) => Math.max(0, Math.min(1, t)), smooth = (a: number, b: number, v: number) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t) }, bell = (v: number, w: number) => Math.exp(-(v * v) / (w * w))
export type P3 = [number, number, number]
export type Skin = (x: number, y: number, z: number) => [number, number][]
/** How much detail to build: people seen from afar need far less. */
export const fine = { q: 1 }
/** A smooth patch: f gives position and texture place for column i and row j, both from 0 to 1. */
export function patch(nu: number, nv: number, f: (u: number, v: number) => [number, number, number, number, number], skin: Skin, o: { closed?: boolean; flip?: boolean } = {}) {
  if (nu > 12) nu = Math.max(12, Math.round(nu * fine.q)); if (nv > 10) nv = Math.max(10, Math.round(nv * fine.q)); const pos: number[] = [], uv: number[] = [], si: number[] = [], sw: number[] = [], ix: number[] = [], w = nu + 1
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [x, y, z, s, t] = f(i / nu, j / nv); pos.push(x, y, z); uv.push(s, t); const k = skin(x, y, z).filter(q => q[1] > 0.001).slice(0, 4), sum = k.reduce((n, q) => n + q[1], 0) || 1; for (let q = 0; q < 4; q++) { si.push(k[q]?.[0] ?? 0); sw.push((k[q]?.[1] ?? 0) / sum) } }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * w + i, b = a + 1, c = a + w, d = c + 1; if (o.flip) ix.push(a, d, b, a, c, d); else ix.push(a, b, d, a, d, c) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(ix); g.computeVertexNormals()
  if (o.closed) { const n = g.attributes.normal as THREE.BufferAttribute, a = new THREE.Vector3(), b = new THREE.Vector3(); for (let j = 0; j <= nv; j++) { a.fromBufferAttribute(n, j * w); b.fromBufferAttribute(n, j * w + nu); a.add(b).normalize(); n.setXYZ(j * w, a.x, a.y, a.z); n.setXYZ(j * w + nu, a.x, a.y, a.z) } }
  return g
}
const at = (t: number[][], y: number) => { let i = 0; while (i < t.length - 2 && y > t[i + 1][0]) i++; const a = t[Math.max(0, i - 1)], b = t[i], c = t[i + 1], d = t[Math.min(t.length - 1, i + 2)], u = sat((y - b[0]) / (c[0] - b[0])), h = c[0] - b[0]; return b.slice(1).map((v, k) => { const q = k + 1, m0 = i ? (c[q] - a[q]) / (c[0] - a[0]) * h : c[q] - v, m1 = i < t.length - 2 ? (d[q] - v) / (d[0] - b[0]) * h : c[q] - v, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * c[q] + (u3 - u2) * m1 }) }
// height, half width, half depth, forward shift
const FEM = [[0.8, 0.05, 0.05, -0.008], [0.86, 0.138, 0.098, -0.01], [0.93, 0.152, 0.114, -0.01], [1, 0.136, 0.104, -0.002], [1.09, 0.116, 0.091, 0.003], [1.18, 0.12, 0.092, 0.005], [1.265, 0.133, 0.102, 0.01], [1.33, 0.139, 0.096, 0.006], [1.385, 0.139, 0.08, -0.002], [1.425, 0.116, 0.064, -0.008], [1.455, 0.074, 0.056, -0.008], [1.49, 0.054, 0.053, -0.004], [1.56, 0.052, 0.052, 0.002]]
const MASC = [[0.8, 0.05, 0.05, -0.006], [0.86, 0.134, 0.096, -0.008], [0.93, 0.143, 0.11, -0.008], [1, 0.136, 0.104, -0.001], [1.09, 0.13, 0.097, 0.003], [1.18, 0.14, 0.1, 0.005], [1.265, 0.155, 0.108, 0.008], [1.33, 0.161, 0.104, 0.005], [1.385, 0.16, 0.086, -0.002], [1.425, 0.132, 0.07, -0.008], [1.455, 0.084, 0.06, -0.008], [1.49, 0.06, 0.059, -0.004], [1.56, 0.058, 0.058, 0.002]]
const ARM = [[0.86, 0.021, 0.024], [0.9, 0.032, 0.033], [0.98, 0.039, 0.039], [1.07, 0.043, 0.043], [1.13, 0.044, 0.044], [1.22, 0.047, 0.048], [1.32, 0.049, 0.054], [1.365, 0.048, 0.056], [1.4, 0.039, 0.047], [1.418, 0.023, 0.029], [1.426, 0.001, 0.001]]
const LEG = [[0.05, 0.042, 0.047, -0.01], [0.09, 0.042, 0.045, -0.011], [0.18, 0.046, 0.05, -0.01], [0.3, 0.052, 0.057, -0.01], [0.4, 0.054, 0.058, -0.006], [0.49, 0.057, 0.061, 0], [0.6, 0.063, 0.067, 0.002], [0.74, 0.071, 0.079, 0], [0.85, 0.078, 0.095, -0.006], [0.92, 0.074, 0.102, -0.009], [0.97, 0.056, 0.088, -0.008]]
export class Figure {
  f: number; b: number; shoulder: number; kid: number
  constructor(l: Look, age: number) { this.kid = 1 - smooth(9, 17, age); this.f = lerp(l.body === 'fem' ? 1 : 0, 0.35, this.kid); this.b = lerp(l.build, 1, this.kid); this.shoulder = lerp(0.162, 0.142, this.f) - this.kid * 0.01 }
  /** A point on the trunk. a is the angle from the front, out is how far the cloth sits from the skin. */
  torso(a: number, y: number, out = 0): P3 {
    const m = at(MASC, y), w = at(FEM, y), q = m.map((v, i) => lerp(v, w[i], this.f)), belly = (this.b - 1) * bell(y - 1.06, 0.15), flat = this.kid * bell(y - 1.27, 0.2), wide = lerp(1, this.b, 0.55 * smooth(1.46, 1.36, y)) * (1 + this.kid * 0.1 * smooth(1.46, 1.36, y))
    const rx = q[0] * wide * (1 - flat * 0.07) + belly * 0.1 + out, rz = q[1] * wide * (1 - flat * 0.1) + belly * 0.12 + out, s = Math.sin(a), c = Math.cos(a), n = 2 + 0.5 * smooth(1.42, 1.34, y), k = Math.pow(Math.pow(Math.abs(s), n) + Math.pow(Math.abs(c), n), -1 / n)
    let z = c * k * rz + q[2] + belly * 0.05; const x = s * k * rx
    if (c > 0) { const adult = 1 - this.kid; z += adult * (this.f * 0.011 * (bell(x - 0.068, 0.045) + bell(x + 0.068, 0.045)) * bell(y - 1.265, 0.055) + (1 - this.f) * 0.003 * (bell(x - 0.08, 0.05) + bell(x + 0.08, 0.05)) * bell(y - 1.29, 0.05)) } else z -= 0.012 * (bell(x - 0.075, 0.05) + bell(x + 0.075, 0.05)) * bell(y - 0.89, 0.06)
    return [x, y, z]
  }
  arm(side: number, a: number, y: number, out = 0): P3 { const [rx, rz] = at(ARM, y), k = lerp(0.98, 0.82, this.f) * lerp(1, this.b, 0.6) * (1 + this.kid * 0.1), t = (1.4 - y) / 0.52; return [side * (this.shoulder - 0.016 + 0.045 * t - 0.022 * smooth(1.33, 1.426, y)) + Math.sin(a) * (rx * k + out), y, Math.cos(a) * (rz * k + out) - 0.006 - 0.01 * Math.sin(sat(t) * PI) + 0.012 * t] }
  /** Trousers and shorts as one piece: each leg grows into its half of the hips, meeting at the middle seam. out gives the ease. */
  trouser(side: number, a: number, y: number, out: number, waist: number): P3 {
    const w = 0.62, b = ((a * side + PI / 2 + TAU) % TAU), inner = b < w || b > TAU - w, lift = smooth(0.75, 0.9, y), L = this.leg(side, a, Math.min(y, 0.965), out); if (lift <= 0) return L
    const h = Math.max(y, 0.925 - (0.925 - y) * 0.12), f = this.torso(0.012, h, waist)[2], k = this.torso(PI - 0.012, h, waist)[2], mid = (f + k) / 2, p: P3 = inner ? [0, y, b <= w ? lerp(mid, f, b / w) : lerp(mid, k, (TAU - b) / w)] : this.torso(sat((b - w) / (TAU - 2 * w)) * PI, h, waist)
    const T: P3 = [side * Math.abs(p[0]), y, p[2]]; return [lerp(L[0], T[0], lift), y, lerp(L[2], T[2], lift)]
  }
  leg(side: number, a: number, y: number, out = 0): P3 { const [rx, rz, z] = at(LEG, y), k = lerp(1.02, 1, this.f) * lerp(1, this.b, 0.6) * (1 + this.kid * 0.1); return [side * lerp(0.076, 0.08, smooth(0, 0.9, y)) + Math.sin(a) * (rx * k + out), y, Math.cos(a) * (rz * k + out) + z] }
}
// Which bones carry each part
export const onTrunk: Skin = (x, y) => { const up = smooth(1.0, 1.12, y), top = smooth(1.14, 1.28, y), nk = smooth(1.44, 1.5, y), hd = smooth(1.5, 1.57, y), arm = 0.55 * smooth(0.12, 0.2, Math.abs(x)) * smooth(1.27, 1.37, y), thigh = 0.5 * smooth(0.94, 0.8, y) * smooth(0, 0.07, Math.abs(x)), s = x > 0 ? 0 : 1; if (hd > 0) return [[B.neck, 1 - hd], [B.head, hd]]; if (nk > 0) return [[B.chest, 1 - nk], [B.neck, nk]]; if (y < 1.0) return [[B.hips, 1 - thigh], [B.leg + s, thigh]]; return [[B.hips, 1 - up], [B.spine, up * (1 - top)], [B.chest, up * top * (1 - arm)], [B.arm + s, arm * top]] }
export const onArm = (side: number): Skin => (_x, y) => { const s = side > 0 ? 0 : 1, c = 0.4 * smooth(1.36, 1.43, y), e = smooth(1.165, 1.095, y), w = smooth(0.895, 0.865, y); return [[B.chest, c], [B.arm + s, (1 - c) * (1 - e)], [B.elbow + s, e * (1 - w)], [B.wrist + s, w]] }
export const onLeg = (side: number): Skin => (_x, y) => { const s = side > 0 ? 0 : 1, h = 0.75 * smooth(0.82, 0.97, y), k = smooth(0.545, 0.455, y), a = smooth(0.11, 0.07, y); return [[B.hips, h], [B.leg + s, (1 - h) * (1 - k)], [B.knee + s, k * (1 - a)], [B.ankle + s, a]] }
export const onTrouser = (side: number): Skin => (x, y, z) => { if (y < 0.76) return onLeg(side)(x, y, z); const s = side > 0 ? 0 : 1, h = smooth(0.8, 0.985, y), own = lerp(1, smooth(-0.06, 0.06, side * x), smooth(0.76, 0.85, y)); return [[B.hips, h], [B.leg + s, (1 - h) * own], [B.leg + 1 - s, (1 - h) * (1 - own)]] }
/** Skirts hang from the hips and follow both legs. */
export const onSkirt: Skin = (x, y) => { const h = smooth(0.78, 0.96, y), r = smooth(-0.09, 0.09, x), k = smooth(0.52, 0.42, y) * 0.8; return h > 0.999 ? [[B.hips, 1]] : h > 0.01 ? [[B.hips, h], [B.leg, (1 - h) * r], [B.leg + 1, (1 - h) * (1 - r)]] : [[B.leg, r * (1 - k)], [B.leg + 1, (1 - r) * (1 - k)], [B.knee, r * k], [B.knee + 1, (1 - r) * k]] }
export const on = (bone: number): Skin => () => [[bone, 1]]
/** A tapered tube through points. flat squashes it, which suits hair and fingers. */
export function tube(p: P3[], r: (t: number) => number, skin: Skin, flat = 1, n = 8, face?: P3) {
  if (fine.q < 1) n = Math.max(4, n - 3)
  const c = new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(...q))), seg = Math.max(5, Math.round(p.length * 4 * (fine.q < 1 ? 0.5 : 1))), rows = Array.from({ length: seg + 1 }, (_, i) => { const o = c.getPoint(i / seg), t = c.getTangent(i / seg), out = face ? o.clone().sub(new THREE.Vector3(...face)) : new THREE.Vector3(0.3, 0.2, 1), s = new THREE.Vector3().crossVectors(t, out).normalize(), u = new THREE.Vector3().crossVectors(s, t).normalize(); return { o, s, u } })
  return patch(n, seg, (u, v) => { const q = rows[Math.round(v * seg)], a = u * TAU, k = r(v), x = Math.cos(a) * k, y = Math.sin(a) * k * flat; return [q.o.x + q.s.x * x + q.u.x * y, q.o.y + q.s.y * x + q.u.y * y, q.o.z + q.s.z * x + q.u.z * y, u, v] }, skin, { closed: true, flip: true })
}

// ---- the head, in its own space: the middle of the skull is 0, 0, 0
export interface Face { f: number; kid: number; nose: number; lips: number; jaw: number; old?: number; wide?: number; ex?: number }
export const HEAD_Y = 0.088, HEAD_Z = 0.014, EYE = { x: 0.0425, y: -0.02 }, MOUTH = -0.0585, /** How far out the ears sit. */ EAR = 0.0925
/** A chibi head: wide and round, with full cheeks, a small soft chin and only a hint of a nose. */
export function skull(d: P3, q: Face): P3 {
  const [x, y, z] = d, low = sat(-y), front = smooth(-0.1, 0.5, z), jaw = lerp(0.24, 0.02, q.jaw) + q.f * 0.05 - q.kid * 0.06
  let X = x * (0.097 + q.kid * 0.002) * (1 - jaw * Math.pow(low, 1.8)) * (1 + 0.13 * bell(y + 0.72, 0.3)), Z = z > 0 ? 0.089 * Math.pow(z, 0.86) : z * 0.103; const Y = y * (y > 0 ? 0.112 : 0.088 - q.kid * 0.004)
  X *= 1 + 0.05 * bell(y + 0.4, 0.28) * smooth(-0.5, 0.2, z) + ((q.wide ?? 0.5) - 0.5) * 0.12 * smooth(0.25, -0.35, y) * smooth(-0.6, 0.1, z); if (y > 0) { X *= 1 + 0.07 * smooth(0.3, 0.85, y); Z *= 1 + 0.06 * smooth(0.35, 0.85, y) }
  if (z < 0) Z *= 1 - 0.38 * smooth(0.25, 0.95, low)
  if (front > 0) { Z += low * 0.006 * front; Z += bell(X, 0.0056 + q.nose * 0.0042) * bell(Y + 0.0425, 0.006) * front * (0.0052 + q.nose * 0.0042); Z += bell(X, 0.018) * bell(Y + 0.08, 0.012) * front * (0.0035 + q.jaw * 0.002); Z += bell(Math.abs(X) - 0.052, 0.022) * bell(Y + 0.046, 0.018) * front * (0.0035 + q.kid * 0.0025) }
  if (q.old) X *= 1 + 0.04 * q.old * bell(Y + 0.068, 0.018)
  return [X, Y, Z]
}
export const dir = (a: number, p: number): P3 => [Math.sin(p) * Math.sin(a), Math.cos(p), Math.sin(p) * Math.cos(a)]

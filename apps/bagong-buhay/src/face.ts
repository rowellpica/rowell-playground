/** The chibi face: a smooth toy-like head, with large painted eyes that swap pictures to blink, look about and laugh. */
import * as THREE from 'three'
import { B, bell, dir, EYE, lerp, MOUTH, patch, PI, skull, smooth, TAU, type Face, type P3, type Skin } from './body'
import type { Look } from './life'
export const F = { lidUp: 17, lidLow: 18, eye: 19, jaw: 21, corner: 22, brow: 24, grip: 25, bend: 27, hair: 29 } as const
/** The pictures of an eye, side by side on its sheet. */
export const EYES = { open: 0, left: 1, right: 2, down: 3, shut: 4, happy: 5, sleepy: 6, count: 7 } as const
/** The size of one eye picture on the face. */
export const CELL = { w: 0.07, h: 0.078 }
/** Eyes can sit a little closer or further apart. */
export const eyeX = (l: Look) => EYE.x + (l.gap - 0.5) * 0.009
export interface EyeCut { w: number; up: number; dn: number; tilt: number }
/** Half the width of an eye, its height above and below the middle, and how far the outer corner rises. */
export function eyeCut(l: Look, age: number): EyeCut {
  const kid = 1 - smooth(8, 16, age), fem = l.body === 'fem', [w, h, tilt] = { round: [1, 1.05, 0], almond: [1.08, 0.86, 0.002], soft: [1.03, 0.95, -0.0035], cat: [1.08, 0.9, 0.0055] }[l.eyeShape], e = lerp(fem ? 1 : 0.92, 1.07, kid) * (0.86 + l.eyeSize * 0.28), old = 1 - smooth(50, 72, age) * 0.14
  return { w: 0.0202 * e * w, up: 0.0262 * e * h * old, dn: 0.0222 * e * h * old, tilt }
}
/** How strongly each part of the face follows the small bones. */
const pull = (X: number, Y: number, Z: number): [number, number][] => {
  const f = smooth(0.0, 0.05, Z), x = Math.abs(X), s = X > 0 ? 0 : 1, jaw = f * smooth(MOUTH + 0.001, MOUTH - 0.012, Y) * smooth(0.07, 0.03, x), corner = f * 0.85 * bell(x - 0.0145, 0.01) * bell(Y - MOUTH - 0.002, 0.012), brow = f * smooth(EYE.y + 0.026, EYE.y + 0.034, Y) * smooth(EYE.y + 0.075, EYE.y + 0.05, Y) * smooth(0.085, 0.066, x)
  const sum = Math.max(1, jaw + corner + brow); return [[B.head, Math.max(0, 1 - jaw - corner - brow)], [F.jaw, jaw / sum], [F.corner + s, corner / sum], [F.brow, brow / sum]]
}
export function buildFace(l: Look, q: Face, up: number, fwd: number, k: number, add: (g: THREE.BufferGeometry, m: THREE.Material) => void, skin: THREE.Material, paint: THREE.Material, eyes: THREE.Material): P3[] {
  const ex = q.ex ?? EYE.x, ey = EYE.y, W: Skin = (x, y, z) => pull(x / k, (y - up) / k, (z - fwd) / k), out = (p: P3): P3 => [p[0] * k, p[1] * k + up, p[2] * k + fwd]
  /** The point of the face straight in front of x, y. */
  const onFace = (x: number, y: number): P3 => { let a = Math.asin(Math.max(-0.95, Math.min(0.95, x / 0.097))), p = Math.acos(Math.max(-0.95, Math.min(0.95, y / 0.11))), s = skull(dir(a, p), q); for (let i = 0; i < 12; i++) { a += (x - s[0]) / 0.1; p -= (y - s[1]) / 0.112; s = skull(dir(a, p), q) } return s }
  add(patch(72, 64, (u, v) => { const t = u * TAU - PI, a = t - 0.45 * Math.sin(t), p = Math.max(0.001, Math.min(PI - 0.001, (1 - v) * PI)); return [...out(skull(dir(a, p), q)), 0.5, 0.5] as any }, W, { closed: true }), skin)
  // brows, cheeks and mouth: a painted layer that fades out before its edge
  const uvOf = (x: number, y: number) => [0.5 + x / 0.16, 0.5 + (y + 0.028) / 0.16] as const, fade: number[] = [], mask = patch(60, 60, (u, v) => { const a = lerp(-1.2, 1.2, u), p = lerp(2.9, 0.98, v), s = skull(dir(a, p), q); fade.push(1, 1, 1, smooth(0, 0.14, u) * smooth(1, 0.86, u) * smooth(0, 0.05, v) * smooth(1, 0.9, v)); return [s[0] * k * 1.004, s[1] * k + up, s[2] * k + fwd + 0.0008, ...uvOf(s[0], s[1])] as any }, W)
  mask.setAttribute('color', new THREE.Float32BufferAttribute(fade, 4)); add(mask, paint)
  for (const s of [1, -1]) add(patch(16, 16, (u, v) => { const p = onFace(s * ex + (u - 0.5) * CELL.w, ey + (v - 0.5) * CELL.h); return [p[0] * k * 1.004, p[1] * k + up, p[2] * k + fwd + 0.0035, u / EYES.count, (v + (s > 0 ? 1 : 0)) / 2] }, () => [[F.eye + (s > 0 ? 0 : 1), 1]]), eyes)
  const at = (x: number, y: number, z: number) => out([x, y, z])
  return [at(0, ey, 0.05), at(0, ey, 0.05), at(ex, ey, 0.05), at(-ex, ey, 0.05), at(0, -0.02, 0.005), at(0.0145, MOUTH, 0.07), at(-0.0145, MOUTH, 0.07), at(0, 0.025, 0.08)]
}

/** Shared soft materials and a few shape helpers for rooms and furniture. */
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const mats = new Map<string, THREE.MeshStandardMaterial>()
export const mat = (c: string, glow = 0) => { const k = c + glow; let m = mats.get(k); if (!m) mats.set(k, m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.72, emissive: glow ? c : '#000', emissiveIntensity: glow })); return m }
/** Things seen from afar use simpler shapes. */
export const coarse = { on: false }
const geos = new Map<string, THREE.BufferGeometry>()
const geo = (k: string, f: () => THREE.BufferGeometry) => { let g = geos.get(k); if (!g) geos.set(k, g = f()); return g }
export function mesh(to: THREE.Object3D, g: THREE.BufferGeometry, c: string, x = 0, y = 0, z = 0, _line = true, glow = 0) {
  const m = new THREE.Mesh(g, mat(c, glow)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; to.add(m); return m
}
export const box = (to: THREE.Object3D, c: string, w: number, h: number, d: number, x = 0, y = 0, z = 0, r = 0.04) => mesh(to, geo(`b${w},${h},${d},${r}${coarse.on}`, () => coarse.on ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1))), c, x, y, z)
export const ball = (to: THREE.Object3D, c: string, rx: number, ry = rx, rz = rx, x = 0, y = 0, z = 0) => { const m = mesh(to, geo('s' + coarse.on, () => coarse.on ? new THREE.SphereGeometry(1, 9, 6) : new THREE.SphereGeometry(1, 24, 18)), c, x, y, z); m.scale.set(rx, ry, rz); return m }
export const cyl = (to: THREE.Object3D, c: string, a: number, b: number, h: number, x = 0, y = 0, z = 0, n = 20) => mesh(to, geo(`c${a},${b},${h},${n}${coarse.on}`, () => new THREE.CylinderGeometry(a, b, h, coarse.on && Math.max(a, b) < 0.3 ? Math.min(n, 9) : n)), c, x, y, z)
export const pill = (to: THREE.Object3D, c: string, r: number, h: number, x = 0, y = 0, z = 0) => mesh(to, geo(`p${r},${h}`, () => new THREE.CapsuleGeometry(r, h, 5, 14)), c, x, y, z)
export const ring = (to: THREE.Object3D, c: string, r: number, t: number, x = 0, y = 0, z = 0, arc = Math.PI * 2) => mesh(to, geo(`t${r},${t},${arc}${coarse.on}`, () => new THREE.TorusGeometry(r, t, coarse.on ? 5 : 10, 28, arc)), c, x, y, z)
export const part = (to: THREE.Object3D, k: string, f: () => THREE.BufferGeometry, c: string, x = 0, y = 0, z = 0) => mesh(to, geo(k, f), c, x, y, z)
export const group = (to: THREE.Object3D, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); to.add(g); return g }

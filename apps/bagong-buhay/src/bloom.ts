/** Roses with real petals, drawn many at a time. */
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export type Bud = [x: number, y: number, z: number, size: number]
const petal = (wide: number, tall: number, open: number, turn: number, base: number) => { // a cupped petal that leans out by open and curls back at the rim
  const g = new THREE.PlaneGeometry(1, 1, 4, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = p.getY(i) + 0.5, w = wide * Math.sin(0.5 + v * 1.9) * (1 - 0.1 * v), a = u * w, lean = open * v + 0.5 * open * v * v, r = base + tall * Math.sin(lean) * v + 0.02; p.setXYZ(i, Math.sin(a / Math.max(0.3, base + 0.35)) * (r + 0.12), tall * v * Math.cos(lean * 0.7) - 0.05 * u * u, Math.cos(a / Math.max(0.3, base + 0.35)) * (r + 0.12) - 0.12) } g.rotateY(turn); return g }
let rose: THREE.BufferGeometry | null = null, leaf: THREE.BufferGeometry | null = null
const shape = () => { if (rose) return rose; const l: THREE.BufferGeometry[] = []; for (const [n, wide, tall, open, base] of [[3, 0.42, 0.72, 0.12, 0.06], [4, 0.5, 0.74, 0.42, 0.14], [5, 0.56, 0.72, 0.85, 0.2], [6, 0.56, 0.66, 1.3, 0.24]]) for (let i = 0; i < n; i++) l.push(petal(wide, tall, open, i / n * 6.283 + n, base)); rose = mergeGeometries(l)!; rose.computeVertexNormals()
  const p = rose.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = 0.62 + 0.42 * Math.min(1, Math.hypot(p.getX(i), p.getZ(i)) * 0.9 + p.getY(i) * 0.35); c.fill(k, i * 3, i * 3 + 3) } rose.setAttribute('color', new THREE.BufferAttribute(c, 3)); return rose }
const sprig = () => { if (leaf) return leaf; const l: THREE.BufferGeometry[] = []; for (let i = 0; i < 3; i++) { const g = new THREE.PlaneGeometry(1, 1, 2, 4), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const v = p.getY(j) + 0.5, u = p.getX(j); p.setXYZ(j, u * 0.62 * Math.sin(v * 2.9 + 0.12), 0.05 - v * v * 0.3 + Math.abs(u) * 0.2, 0.45 + v * 1.15) } g.rotateY(i * 2.1 + 0.5); l.push(g) } leaf = mergeGeometries(l)!; leaf.computeVertexNormals(); return leaf }
const PETAL = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }), GREEN = new THREE.MeshStandardMaterial({ color: '#5f9458', roughness: 0.7, side: THREE.DoubleSide })
/** Roses at the spots, facing away from the point given by out. Colours repeat in order. */
export function roses(to: THREE.Object3D, colors: string[], spots: Bud[], out: (s: Bud) => [number, number, number] = () => [0, 1, 0.5], leaves = true) {
  const m = new THREE.InstancedMesh(shape(), PETAL, spots.length), q = new THREE.InstancedMesh(sprig(), GREEN, leaves ? spots.length : 0), o = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color()
  spots.forEach((s, i) => { o.position.set(s[0], s[1], s[2]); o.quaternion.setFromUnitVectors(up, new THREE.Vector3(...out(s)).normalize()); o.rotateY(i * 2.4); o.scale.setScalar(s[3]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(colors[i % colors.length])); if (leaves) q.setMatrixAt(i, o.matrix) })
  m.castShadow = true; m.frustumCulled = q.frustumCulled = false; m.raycast = q.raycast = () => {}; to.add(m); if (leaves) to.add(q); return m
}
/** A round bunch: spots spread over a dome. */
export const bunch = (n: number, r: number, size: number, x = 0, y = 0, z = 0): Bud[] => Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n, a = i * 2.4, s = Math.sqrt(1 - (1 - t) * (1 - t)); return [x + Math.sin(a) * s * r, y + (1 - t) * r, z + Math.cos(a) * s * r, size * (0.88 + (i % 3) * 0.1)] })

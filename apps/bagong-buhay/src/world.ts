/** Everything on screen that is not text: the home, the people in it, the mirror room and the event venues. */
import * as THREE from 'three'
import { ITEMS } from './catalog'
import { foot, household, plainLook, visitors, size, type Life, type Look, type Person, type Placed } from './life'
import { model } from './models'
import { Actor } from './person'
import { AT_HOME, deed, type DeedId } from './doing'
import { bake, tree, AREA, PLACES, SPOTS, Town, type PlaceId, type Spot } from './town'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { ball, box, cyl, group, mat, mesh, ring } from './shapes'
import { bunch, roses, type Bud } from './bloom'
const V = (x: number, z: number, y = 0) => new THREE.Vector3(x, y, z)
/** An unseen block around each piece, so thin ones are easy to tap and drag. */
const GRAB = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })
export type Hit = { person: string } | { item: number } | { place: PlaceId } | { floor: THREE.Vector3 } | null
let leafMap: THREE.Texture | null = null
/** A petal shape, so falling petals are not squares. */
const petalMap = () => { if (leafMap) return leafMap; const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.translate(24, 24); g.rotate(0.6); g.beginPath(); g.moveTo(0, 21); g.bezierCurveTo(-22, 4, -15, -20, -3, -17); g.quadraticCurveTo(0, -12, 3, -17); g.bezierCurveTo(15, -20, 22, 4, 0, 21); g.fill(); return leafMap = new THREE.CanvasTexture(c) }
const cloths = new Map<string, THREE.MeshStandardMaterial>(), cloth = (c: string) => { let m = cloths.get(c); if (!m) cloths.set(c, m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, side: THREE.DoubleSide })); return m }
const photos = new Map<string, THREE.Material>(), photo = (url: string) => { let m = photos.get(url); if (!m) { const t = new THREE.TextureLoader().load(url); t.colorSpace = THREE.SRGBColorSpace; photos.set(url, m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })) } return m }
/** A little painting, for walls without family photos yet. */
const scenery = (n: number) => photos.get('art' + n) ?? (() => { const c = document.createElement('canvas'); c.width = 160; c.height = 120; const g = c.getContext('2d')!, [sky, far, near, sun] = [['#ffd9a0', '#e08a5f', '#4f8f88', '#fff3d0'], ['#bfe6ee', '#7fb0a0', '#5a9450', '#ffd75e'], ['#f6c9c0', '#9a7fb8', '#5b5f9a', '#fff0d8']][n % 3]; g.fillStyle = sky; g.fillRect(0, 0, 160, 120); g.fillStyle = sun; g.beginPath(); g.arc(112, 38, 14, 0, 7); g.fill(); for (const [col, y, a, f] of [[far, 70, 20, 0.04], [near, 92, 10, 0.06]] as const) { g.fillStyle = col; g.beginPath(); g.moveTo(0, 120); for (let x = 0; x <= 160; x += 4) g.lineTo(x, y + Math.sin(x * f + n * 2) * a); g.lineTo(160, 120); g.fill() } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }); photos.set('art' + n, m); return m })()
const FLAKE = new THREE.PlaneGeometry(1.7, 1.7), flakes = new Map<string, THREE.MeshStandardMaterial>(), petals = (c: string) => { let m = flakes.get(c); if (!m) flakes.set(c, m = new THREE.MeshStandardMaterial({ color: c, map: petalMap(), alphaTest: 0.4, side: THREE.DoubleSide })); return m }
/** What a small picture shows. */
export type Shot = 'head' | 'top' | 'full' | 'low' | 'feet'
export class World {
  gl: THREE.WebGLRenderer; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(22, 1, 0.3, 420)
  actors = new Map<string, Actor>(); mode: 'home' | 'mirror' | 'stage' = 'home'; decorating = false; picked = -1
  view: 'home' | 'block' = 'home'; /** Whoever you are talking to stays put. */ engaged = ''; /** The neighbour invited into your home. */ visiting = ''; /** While true your own character waits for you. */ hold = false
  private town = new Town(); private folk = new THREE.Group(); private solid = new Set<string>(); private pan = V(0, 0); private leaf: THREE.Group | null = null; private hour = 12
  onTap: (h: Hit, x: number, y: number) => void = () => {}; onMoved: () => void = () => {}; onDrop: (i: Placed, x: number, z: number) => boolean = () => false
  private home = new THREE.Group(); private set = new THREE.Group(); private walls: { g: THREE.Group; n: THREE.Vector3 }[] = []; private things = new Map<number, THREE.Group>(); private cast: Actor[] = []; private mirror: Actor | null = null
  private yaw = 0.74; private tilt = 0.6; private homeYaw = 0.74; private close = false; /** In the vows, the side the camera looks from. */ private vow: number | null = null; private small = false; private near = false; private pitch = 0.6; private zoom = 1; private aim = V(0, 0); private dist = 14; private s!: Life; private sun: THREE.DirectionalLight; private sky: THREE.HemisphereLight; private bits: THREE.Points | null = null; private bitsColor = ''; private marker: THREE.Mesh; private wander = 4; private last = 0; private inset = { right: 0, bottom: 0, top: 0 }
  constructor(canvas: HTMLCanvasElement) {
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: false }); this.gl.shadowMap.enabled = true; this.gl.shadowMap.type = THREE.PCFSoftShadowMap; this.gl.toneMapping = THREE.NeutralToneMapping; this.gl.toneMappingExposure = 1.02; const pm = new THREE.PMREMGenerator(this.gl); this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; this.scene.environmentIntensity = 0.42
    this.sky = new THREE.HemisphereLight('#fff6e6', '#b89a8a', 1.15); this.sun = new THREE.DirectionalLight('#fff0d0', 2.3); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.normalBias = 0.03; const c = this.sun.shadow.camera; c.left = c.bottom = -10; c.right = c.top = 10; c.far = 50; this.sun.position.set(7, 13, 8)
    this.marker = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#2f9c8f', transparent: true, opacity: 0.45, depthWrite: false })); this.marker.visible = false
    this.scene.fog = new THREE.Fog('#d3e8dc', 120, 260); this.scene.add(this.sky, this.sun, this.sun.target, this.home, this.town.group, this.folk, this.set, this.marker); this.input(canvas); addEventListener('resize', () => this.resize()); this.resize(); requestAnimationFrame(t => this.frame(t))
  }
  /** Keeps the view centred in the part of the screen that no panel covers. */
  cover(right: number, bottom: number, top = 0) { this.inset = { right, bottom, top }; this.resize() }
  resize() { const w = innerWidth, h = innerHeight; this.gl.setPixelRatio(Math.min(devicePixelRatio, 2)); this.gl.setSize(w, h, false); this.cam.aspect = w / h; const { right, bottom, top } = this.inset; if (right || bottom || top) this.cam.setViewOffset(w, h, right / 2, (bottom - top) / 2, w, h); else this.cam.clearViewOffset(); this.cam.updateProjectionMatrix() }
  private show(on: boolean) { if (!on && this.job) { clearTimeout(this.job.timer); this.wake(this.job.a); this.job = null } this.home.visible = this.town.group.visible = this.folk.visible = on; this.scene.fog = on ? this.fog : null }
  private fog = new THREE.Fog('#d3e8dc', 120, 260)
  /** Sunlight, lamps and lit windows for the hour. */
  time(h: number) { this.hour = h; this.tell(); const dark = h < 5 || h >= 19 ? 1 : h < 7 || h >= 17.5 ? 0.45 : 0; this.sky.color.set(dark > 0.9 ? '#8f9be0' : dark ? '#ffdcc0' : '#fff6e6'); this.sky.intensity = 1.15 - dark * 0.45; this.sun.color.set(dark > 0.9 ? '#a9b8ff' : dark ? '#ffc48a' : '#fff0d0'); this.sun.intensity = 2.3 - (dark > 0.9 ? 1.35 : dark * 0.4); this.scene.environmentIntensity = 0.42 - dark * 0.14; this.fog.color.set(dark > 0.9 ? '#5a5f94' : dark ? '#ffd9ae' : '#d3e8dc'); this.town.night(dark > 0.9 ? 1 : dark * 0.6) }
  setView(v: 'home' | 'block') { this.view = v; this.zoom = 1; this.pan.set(0, 0, 0) }
  private centre(i: { kind: string; x: number; z: number; r: number }) { const f = foot(i.kind, i.r), n = size(this.s) / 2; return V(i.x + f.w / 2 - n, i.z + f.d / 2 - n) }
  private get half() { return (size(this.s) - 1) / 2 }
  inside(p: THREE.Vector3) { return Math.abs(p.x) < this.half + 0.5 && Math.abs(p.z) < this.half + 0.5 }

  // ---- home
  build(s: Life) {
    this.s = s; this.clear(this.home); this.walls = []; this.things.clear(); this.fence(); const n = size(s), h = 2.6
    const base = box(this.home, '#6b4636', n + 0.5, 0.4, n + 0.5, 0, -0.215, 0, 0.1); base.name = 'floor'
    for (let i = 0; i < n * 2; i++) { const m = mesh(this.home, new THREE.BoxGeometry(n, 0.02, 0.48), s.floor, 0, 0, -n / 2 + 0.25 + i * 0.5, false); m.name = 'floor'; m.castShadow = false; if (i % 2) { const c = new THREE.Color(s.floor).multiplyScalar(0.93); m.material = mat('#' + c.getHexString()) } }
    for (let k = 0; k < 4; k++) {
      const g = group(this.home), a = k * Math.PI / 2; g.rotation.y = a; g.userData.solid = true; const z = -n / 2 - 0.08
      const wall = (x: number, y: number, w: number, hh: number) => { mesh(g, new THREE.BoxGeometry(w, hh, 0.14), s.wall, x, y, z, false).castShadow = false }
      if (k === 0) { const dx = n / 2 - 0.5; wall(-0.5, h / 2, n - 1, h); wall(dx, h - 0.25, 1, 0.5); const leaf = group(g, dx + 0.43, 0, z); box(leaf, '#8a5a3c', 0.86, 2.08, 0.07, -0.43, 1.05, 0); for (const q of [1, -1]) ball(leaf, '#d9b45a', 0.04, 0.04, 0.04, -0.75, 1, q * 0.07); this.leaf = leaf; box(g, '#e0ae74', 0.5, 0.02, 0.4, dx, 0.02, z + 0.4, 0.005) } else wall(0, h / 2, n + 0.28, h)
      box(g, '#fff6e4', k === 0 ? n - 1 : n, 0.14, 0.05, k === 0 ? -0.5 : 0, 0.08, z + 0.09, 0.02); box(g, '#fff6e4', n + 0.3, 0.12, 0.22, 0, h + 0.05, z, 0.03)
      for (let i = 0; i < Math.max(1, Math.floor(n / 3.5)); i++) { const x = k === 0 ? -n / 4 + i * 2.4 - 0.2 : (i - (Math.floor(n / 3.5) - 1) / 2) * 3; if (x > n / 2 - 1.8) continue; box(g, '#fff6e4', 1.4, 1.1, 0.08, x, 1.55, z + 0.06, 0.03); mesh(g, new THREE.PlaneGeometry(1.24, 0.94), '#bfe6ee', x, 1.55, z + 0.105, false, 0.35).castShadow = false; for (let q = -1; q < 2; q++) box(g, '#fff6e4', 0.04, 0.94, 0.03, x + q * 0.32, 1.55, z + 0.115, 0.01); box(g, '#fff6e4', 1.24, 0.04, 0.03, x, 1.55, z + 0.115, 0.01) }
      this.trim(g, k, z, n)
      this.walls.push({ g, n: V(-Math.sin(a), -Math.cos(a)) })
    }
    for (const i of s.items) this.thing(i); box(this.home, '#c9c3b6', 1.1, 0.12, 0.9, n / 2 - 0.5, -0.06, -n / 2 - 0.55, 0.02); this.people()
  }
  private hands: THREE.Group[] = []
  /** Curtains, a clock that tells the right time, and framed pictures from the family album. */
  private trim(wall: THREE.Group, k: number, z: number, n: number) {
    const g = group(wall)
    const many = Math.max(1, Math.floor(n / 3.5)), at: number[] = []; for (let i = 0; i < many; i++) { const x = k === 0 ? -n / 4 + i * 2.4 - 0.2 : (i - (Math.floor(n / 3.5) - 1) / 2) * 3; if (x <= n / 2 - 1.8) at.push(x) }
    const w = new THREE.Color(this.s.wall).getHSL({ h: 0, s: 0, l: 0 }), tone = '#' + new THREE.Color().setHSL((w.h + (w.h > 0.05 && w.h < 0.2 ? 0.92 : 0.5)) % 1, 0.42, 0.66).getHexString()
    for (const x of at) { const rod = cyl(g, '#8a5a3c', 0.018, 0.018, 1.95, x, 2.2, z + 0.17, 8); rod.rotation.z = Math.PI / 2; for (const q of [1, -1]) { ball(g, '#8a5a3c', 0.035, 0.035, 0.035, x + q * 0.99, 2.2, z + 0.17)
      const c = new THREE.PlaneGeometry(1, 1, 22, 8), p = c.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = 0.5 - p.getY(i), tie = Math.exp(-Math.pow((v - 0.66) / 0.2, 2)), wide = 0.4 - 0.2 * tie; p.setXYZ(i, q * (0.93 - u * wide), 2.2 - v * 1.32, 0.17 + Math.sin(u * 26) * (0.022 - 0.008 * tie) + 0.01 * v) } c.computeVertexNormals(); const m = mesh(g, c, tone, x, 0, z, false); m.material = cloth(tone); box(g, '#fff6e4', 0.23, 0.045, 0.075, x + q * 0.83, 2.2 - 0.66 * 1.32, z + 0.18, 0.02) } }
    if (k === 0) { const c = group(wall, n / 2 - 0.5, 2.34, z + 0.09), r = cyl(c, '#8a5a3c', 0.17, 0.17, 0.05, 0, 0, 0, 28), f = cyl(c, '#fffaf0', 0.145, 0.145, 0.052, 0, 0, 0.003, 28); r.rotation.x = f.rotation.x = Math.PI / 2; for (let i = 0; i < 12; i++) box(c, '#3a2c2a', 0.007, i % 3 ? 0.014 : 0.026, 0.004, Math.sin(i * Math.PI / 6) * 0.122, Math.cos(i * Math.PI / 6) * 0.122, 0.031, 0.001); this.hands = [[0.075, 0.013], [0.112, 0.008]].map(([len, t], i) => { const h = group(c, 0, 0, 0.034 + i * 0.004); box(h, '#3a2c2a', t, len, 0.004, 0, len / 2 - 0.01, 0, 0.001); return h }); this.tell() }
    const spots = [0.4, -0.4, 1.3, -1.3, 2, -2, 2.6, -2.6, 3.3, -3.3].filter(x => Math.abs(x) < n / 2 - 0.35 && at.every(o => Math.abs(o - x) > 1.3) && (k || x < n / 2 - 1.35)), shots = this.s.album.flatMap(p => p.img ?? []); spots.slice(0, 2).forEach((x, i) => { const shot = shots[shots.length - 1 - (k * 2 + i)]; const f = group(g, x, 1.62 + (i ? 0.08 : 0), z + 0.09); box(f, i ? '#fffaf0' : '#8a5a3c', 0.5, 0.4, 0.04, 0, 0, 0, 0.012); box(f, '#fffdf6', 0.44, 0.34, 0.044, 0, 0, 0.001, 0.004); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.285), shot ? photo(shot) : scenery(k + i)); m.position.z = 0.025; f.add(m) }); bake(g)
  }
  private tell() { const d = new Date(), m = d.getMinutes() / 60; if (this.hands[0]) { this.hands[0].rotation.z = -(d.getHours() % 12 + m) / 12 * Math.PI * 2; this.hands[1].rotation.z = -m * Math.PI * 2 } }
  private thing(i: Placed) { const g = model(i.kind), t = ITEMS[i.kind]; if (!t.flat) { const grab = new THREE.Mesh(new THREE.BoxGeometry(t.w - 0.15, 1, t.d - 0.15), GRAB); grab.position.y = 0.5; g.add(grab) } g.position.copy(this.centre(i)); g.rotation.y = -i.r * Math.PI / 2; g.userData.item = i.uid; this.home.add(g); this.things.set(i.uid, g) }
  /** Brings the drawn furniture in line with the save. */
  furnish() { for (const g of this.things.values()) g.removeFromParent(); this.things.clear(); for (const i of this.s.items) this.thing(i); this.fence(); this.settle(); this.mark() }
  private mark() { const i = this.s?.items.find(o => o.uid === this.picked); this.marker.visible = !!i && this.decorating; if (i) { const f = foot(i.kind, i.r); this.marker.scale.set(f.w, 1, f.d); this.marker.position.copy(this.centre(i)).setY(0.035) } }
  pick(uid: number) { this.picked = uid; this.mark() }
  private clear(g: THREE.Object3D) { for (const c of [...g.children]) if (!(c.userData.actor)) c.removeFromParent() }
  people() {
    const out = visitors(this.s).filter(p => p.age >= 3).slice(0, 11), want = new Map([...household(this.s), ...out].map(p => [p.id, p])); for (const [id, a] of this.actors) if (!want.has(id)) { a.dispose(); this.actors.delete(id) }
    for (const p of want.values()) this.dress(p); this.settle()
  }
  dress(p: Person) {
    const old = this.actors.get(p.id), stage = p.age < 18 ? p.age : p.age < 42 ? 18 : Math.min(81, Math.floor(p.age / 3) * 3), key = JSON.stringify(p.look) + stage + (p.partner ? 'ring' : '') + (p.id === this.s.me); if (old?.root.userData.key === key) return old
    const a = new Actor({ ...p.look, ring: !!p.partner }, p.age, p.id === this.s.me ? 0.85 : 0.55); a.id = p.id; a.root.userData = { person: p.id, key, next: performance.now() + 500 + Math.random() * 5000 }
    if (old) { this.wake(old); a.root.position.copy(old.root.position); a.root.rotation.copy(old.root.rotation); old.dispose() } else if (p.home) a.root.position.copy(this.free()); else { const q = SPOTS[Math.floor(Math.random() * SPOTS.length)]; a.root.position.set(q.x, 0, q.z) }
    this.folk.add(a.root); this.actors.set(p.id, a); return a
  }
  private fence() { this.solid.clear(); const h = (size(this.s) - 1) / 2; for (const i of this.s.items) if (!ITEMS[i.kind].flat) { const f = foot(i.kind, i.r); for (let x = 0; x < f.w; x++) for (let z = 0; z < f.d; z++) this.solid.add(i.x + x - h + ',' + (i.z + z - h)) } }
  private settle() { // babies stay in the crib, and nobody ends up inside a table
    const cribs = this.s.items.filter(i => i.kind === 'crib'); let k = 0
    for (const [id, a] of this.actors) { const p = this.s.people[id]; if (!p) continue; if (p.age < 3) { const c = cribs[k++ % Math.max(1, cribs.length)]; if (c) a.root.position.copy(this.centre(c)).setY(0.42); else a.root.position.setY(0); a.pose = 'idle' } else { this.wake(a); const c = this.cell(a.root.position); if (this.shut(c.x, c.z)) { a.root.position.copy(this.free()); a.walk([]) } } }
  }
  private cell(p: THREE.Vector3) { return { x: Math.round(p.x), z: Math.round(p.z) } }
  private shut(x: number, z: number) { const h = this.half; if (Math.abs(x) <= h && Math.abs(z) <= h) return this.solid.has(x + ',' + z); return x < AREA.x0 || x > AREA.x1 || z < AREA.z0 || z > AREA.z1 || this.town.blocked.has(x + ',' + z) }
  /** Whether a person can step from one square to the next. The only way in or out of the home is the door. */
  private open(ax: number, az: number, bx: number, bz: number): boolean {
    if (this.shut(bx, bz)) return false; const h = this.half, i = Math.abs(ax) <= h && Math.abs(az) <= h, o = Math.abs(bx) <= h && Math.abs(bz) <= h; if (i !== o && !(ax === h && bx === h && Math.min(az, bz) === -h - 1)) return false
    return ax === bx || az === bz || (this.open(ax, az, bx, az) && this.open(bx, az, bx, bz) && this.open(ax, az, ax, bz) && this.open(ax, bz, bx, bz))
  }
  private free(near?: THREE.Vector3) { const h = this.half, o: THREE.Vector3[] = []; for (let x = -h; x <= h; x++) for (let z = -h; z <= h; z++) if (!this.shut(x, z) && !(x === h && z === -h) && (!near || near.distanceTo(V(x, z)) < 3)) o.push(V(x, z)); return o[Math.floor(Math.random() * o.length)]?.clone() ?? V(h, -h) }
  private straight(a: THREE.Vector3, b: THREE.Vector3) { const n = Math.ceil(a.distanceTo(b) / 0.2); let c = this.cell(a); for (let i = 1; i <= n; i++) { const d = this.cell(a.clone().lerp(b, i / n)); if ((d.x !== c.x || d.z !== c.z) && !this.open(c.x, c.z, d.x, d.z)) return false; c = d } return true }
  private route(from: THREE.Vector3, goals: Set<string>) {
    const a = this.cell(from), start = a.x + ',' + a.z, cost = new Map([[start, 0]]), came = new Map<string, string>(), heap: [number, number, number][] = [[0, a.x, a.z]]
    const push = (v: [number, number, number]) => { let i = heap.push(v) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p } }, pop = () => { const top = heap[0], l = heap.pop()!; if (heap.length) { heap[0] = l; let i = 0; for (;;) { let m = i; for (const c of [i * 2 + 1, i * 2 + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m } } return top }
    while (heap.length) {
      const [d, x, z] = pop(), k = x + ',' + z; if (d > cost.get(k)!) continue
      if (goals.has(k)) { const p: THREE.Vector3[] = []; for (let q = k; q !== start; q = came.get(q)!) { const [i, j] = q.split(',').map(Number); p.unshift(V(i, j)) } const out: THREE.Vector3[] = []; let at = V(a.x, a.z); for (let i = 0; i < p.length;) { let j = Math.min(p.length - 1, i + 24); while (j > i && !this.straight(at, p[j])) j--; out.push(p[j]); at = p[j]; i = j + 1 } return out }
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { if (!i && !j) continue; if (!this.open(x, z, x + i, z + j)) continue; const road = z + j < -9 && z + j > -14 ? 0.7 : 0, n = d + (i && j ? 1.415 : 1) + road, q = x + i + ',' + (z + j); if (n < (cost.get(q) ?? 1e9) - 1e-6) { cost.set(q, n); came.set(q, k); push([n, x + i, z + j]) } }
    }
    return null
  }
  /** Gets somebody up from a chair or bed. */
  private wake(a: Actor) { const u = a.root.userData; a.stop(); a.root.rotation.x = 0; if (u.back) { a.root.position.copy(u.back); u.back = null } if (a.pose !== 'idle' && a.pose !== 'walk') a.pose = 'idle'; a.seat = 0; a.look = null; u.next = performance.now() + 9000 + Math.random() * 5000 }
  private go(a: Actor, goals: THREE.Vector3[], then?: () => void) { this.wake(a); const p = this.route(a.root.position, new Set(goals.map(g => { const c = this.cell(g); return c.x + ',' + c.z }))); if (!p) return false; let n = 0, at = a.root.position; for (const q of p) { n += q.distanceTo(at); at = q } a.speed = n > 6 ? 3.3 : 1.45; a.walk(p, then); return true }
  /** Sits, lies or stands at a spot until something else happens. */
  private rest(a: Actor, at: THREE.Vector3, face: number, pose: Actor['pose'], seat: number, secs: number) { const u = a.root.userData; u.back = a.root.position.clone(); a.look = null; if (pose === 'sit' || pose === 'lie') { a.root.position.copy(at); a.root.rotation.y = face } else a.look = a.root.position.clone().add(V(Math.sin(face), Math.cos(face))); a.pose = pose; a.seat = seat; u.next = performance.now() + secs * 1000 }
  /** Walks somebody to a piece of furniture. Gives false if there is no way to reach it. */
  goItem(id: string, uid: number, then: () => void) {
    const a = this.actors.get(id), i = this.s.items.find(o => o.uid === uid); if (!a || !i) return false; const f = foot(i.kind, i.r), h = this.half, g: THREE.Vector3[] = []; for (let x = -1; x <= f.w; x++) for (let z = -1; z <= f.d; z++) if ((x < 0 || x === f.w) !== (z < 0 || z === f.d)) { const p = V(i.x + x - h, i.z + z - h); if (this.inside(p)) g.push(p) }
    const c = this.centre(i); return this.go(a, g, () => { a.look = c; then() })
  }
  goPerson(id: string, other: string, then: () => void) {
    const a = this.actors.get(id), b = this.actors.get(other); if (!a || !b) return false; this.wake(b); b.walk([]); if (this.s.people[other].age < 3) { const c = this.s.items.find(i => i.kind === 'crib'); if (c) return this.goItem(id, c.uid, then) }
    this.engaged = other; const c = this.cell(b.root.position), near = (l: number[][]) => l.map(([x, z]) => V(c.x + x, c.z + z)).filter(p => this.inside(p) === this.inside(b.root.position)), done = () => { a.look = b.root.position; b.look = a.root.position; b.happy = 1.5; then() }
    return this.go(a, near([[1, -1], [-1, 1]]), done) || this.go(a, near([[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]), done)
  }
  goFloor(id: string, to: THREE.Vector3) { const a = this.actors.get(id); if (!a) return false; for (const r of [0, 1, 2]) { const o: THREE.Vector3[] = []; for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) o.push(V(to.x + x, to.z + z)); if (this.go(a, o)) return true } return false }
  goPlace(id: string, p: PlaceId, then: () => void) { const a = this.actors.get(id), q = PLACES[p]; if (!a) return false; return this.go(a, [V(q.x, q.z), V(q.x + 1, q.z), V(q.x - 1, q.z)], then) }
  // ---- doing things, up close
  /** The first of these camera directions with nothing in the way, or the one with the least. */
  private clearView(at: THREE.Vector3, yaws: number[], skip?: THREE.Object3D) {
    let best = yaws[0], least = 99; const ray = new THREE.Raycaster(); ray.far = 8; const over = [...this.things.values()].filter(o => o !== skip)
    for (const y of yaws) { let n = 0; for (const [x, h] of [[0, 1.5], [0.2, 1.3], [-0.2, 1.3], [0, 0.8], [0.4, 1.1], [-0.4, 1.1], [0.62, 1], [-0.62, 1]]) { ray.set(new THREE.Vector3(at.x + Math.cos(y) * x, h, at.z - Math.sin(y) * x), new THREE.Vector3(Math.sin(y) * 0.955, 0.296, Math.cos(y) * 0.955)); if (ray.intersectObjects([...over, this.town.group], true).some(q => q.distance > 0.7)) n++ } if (n < least) { least = n; best = y } if (!n) break }
    return best
  }
  private job: { a: Actor; id: DeedId; timer: number; done: () => void; yaw: number; to: number | null } | null = null
  /** Shows somebody doing a job or chore for a few seconds. uid is the furniture they use, if any. */
  perform(id: string, what: DeedId, secs: number, done: () => void, uid?: number) {
    const a = this.actors.get(id)!, yaw = this.yaw; let to: number | null = null; this.view = 'home'; this.pan.set(0, 0, 0); this.zoom = 1
    if (uid !== undefined) { this.useItem(a, uid, secs + 9); const i = this.s.items.find(o => o.uid === uid)!, c = this.centre(i), use = ITEMS[i.kind].use, face = use === 'sit' ? a.root.rotation.y : Math.atan2(c.x - a.root.position.x, c.z - a.root.position.z); const turns = use === 'sleep' ? [0, 0.4, -0.4, 0.8, -0.8].map(k => yaw + k) : [use === 'sit' ? 0.45 : 1.15, use === 'sit' ? -0.45 : -1.15, use === 'sit' ? 0.9 : 0.8, use === 'sit' ? -0.9 : -0.8, use === 'sit' ? 0 : 1.5, use === 'sit' ? 0 : -1.5].map(k => { const d = face + k - yaw; return yaw + Math.atan2(Math.sin(d), Math.cos(d)) }).sort((p, q) => Math.abs(p - yaw) - Math.abs(q - yaw)); to = this.clearView(a.root.position, turns, this.things.get(uid)) }
    else if (what === 'swing') { this.rest(a, V(31.3, -4), 0, 'sit', 0.52, secs + 9); a.path = []; to = 0.12 }
    else { to = this.clearView(a.root.position, [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1].map(k => yaw + k)); a.pose = 'idle'; a.look = a.root.position.clone().add(V(Math.sin(to - 0.45), Math.cos(to - 0.45)).multiplyScalar(3)); a.root.userData.next = performance.now() + secs * 1000 + 9000 }
    a.start(what); this.job = { a, id: what, done, yaw, to, timer: window.setTimeout(() => this.finish(), secs * 1000) }
  }
  /** Ends what is being done, now. */
  finish() { const j = this.job; if (!j) return; this.job = null; clearTimeout(j.timer); if (j.to !== null) this.yaw = j.yaw; this.town.swing.rotation.x = 0; this.wake(j.a); j.a.happy = 1.5; j.done() }
  /** Skips the rest of a walk. */
  hurry(id: string) { const a = this.actors.get(id), p = a?.path.at(-1); if (!a || !p) return; a.root.position.set(p.x, 0, p.z); const f = a.then; a.path = []; a.then = null; a.pose = 'idle'; f?.() }
  /** Two people reacting to each other for a moment. */
  react(id: string, what: DeedId, other: string, reply: DeedId) { for (const [i, w] of [[id, what], [other, reply]] as const) { const a = this.actors.get(i); if (a && this.s.people[i].age >= 3) { a.pose = 'idle'; a.start(w, deed(w).secs) } } }
  private useItem(a: Actor, uid: number, secs: number) { const i = this.s.items.find(o => o.uid === uid)!, u = ITEMS[i.kind].use, c = this.centre(i), sit = u === 'sit', lie = u === 'sleep', at = a.root.position; this.rest(a, c, sit || lie ? -i.r * Math.PI / 2 : Math.atan2(c.x - at.x, c.z - at.z), sit ? 'sit' : lie ? 'lie' : i.kind === 'karaoke' ? 'dance' : 'use', sit ? (i.kind === 'sofa' ? 0.58 : 0.48) : lie ? (i.kind === 'bed' ? 0.57 : 0.43) : 0, secs); if (AT_HOME[i.kind] && i.kind !== 'crib') a.start(AT_HOME[i.kind]) }
  /** An invited neighbour comes in from the street. */
  arrive(p: Person, then: () => void) { this.visiting = p.id; const a = this.actors.get(p.id) ?? this.dress(p); this.wake(a); a.walk([]); if (!this.inside(a.root.position) && a.root.position.distanceTo(V(2, -8)) > 9) a.root.position.set(2, 0, -8); this.go(a, [this.free()], () => { a.pose = 'wave'; a.happy = 2; this.engaged = p.id; setTimeout(() => { if (a.pose === 'wave') a.pose = 'idle' }, 1500); then() }) }
  /** A free place in your home to wait for a visitor. */
  hearth() { return this.free() }
  leave(id: string) { if (this.visiting === id) this.visiting = ''; const a = this.actors.get(id); if (a) this.go(a, [V(2, -8)]) }
  guest() { return this.visiting }
  hearts(id: string, color = '#ff6f8b') { const a = this.actors.get(id); if (a) { this.burst(a.root.position.clone().setY(1.9), color); a.happy = 2.5 } }

  // ---- mirror and venues
  showHome() { this.end(); if (this.mode !== 'home') this.yaw = this.homeYaw; this.mode = 'home'; this.show(true); this.time(this.hour); this.mark() }
  showMirror(l: Look, age: number, near = false) { this.near = near; if (this.mode !== 'mirror') { this.end(); this.mode = 'mirror'; this.show(false); this.marker.visible = false; this.light('#fff6e6', '#fff0d0'); cyl(this.set, '#f2b134', 1.1, 1.2, 0.16, 0, -0.08, 0, 40); cyl(this.set, '#fff6e4', 0.98, 0.98, 0.03, 0, 0.01, 0, 40); this.yaw = 0.25 } this.small = age < 3; const past = this.mirror, spin = past?.root.rotation.y ?? 0, moment = past?.moment; past?.root.removeFromParent(); if (past) setTimeout(() => past.dispose(), 250); // the next one takes over its graphics programs first
    this.mirror = new Actor(l, age); this.mirror.root.position.y = 0.02; this.mirror.root.rotation.y = spin; if (moment) this.mirror.moment = moment; this.mirror.happy = 0.8; this.mirror.warmth = 0.85; this.set.add(this.mirror.root) }
  private end() { if (this.mode === 'home') this.homeYaw = this.yaw; this.close = false; this.vow = null; this.clear(this.set); for (const a of this.cast) a.dispose(); this.cast = []; this.mirror?.dispose(); this.mirror = null; if (this.bits) { this.bits.removeFromParent(); this.bits = null } this.bitsColor = '' }
  private light(sky: string, sun: string) { this.sky.intensity = 1.15; this.sun.intensity = 2.3; this.scene.environmentIntensity = 0.42; this.sky.color.set(sky); this.sun.color.set(sun) }
  private venue(id: string, c: string) {
    const g = this.set
    const ground = (col: string) => cyl(g, col, 7.4, 7.7, 0.4, 0, -0.21, 0, 60)
    if (id === 'hall') { ground('#cfc6b4'); box(g, '#f2e3c2', 8, 3.4, 0.2, 0, 1.7, -4.3); box(g, '#2f9c8f', 8, 0.5, 0.24, 0, 0.25, -4.28); for (const x of [-3, 3]) box(g, '#fffaf0', 0.4, 3.4, 0.5, x, 1.7, -4.1); for (let i = 0; i < 34; i++) { const x = -5.5 + i * 0.34, row = i % 2; const m = mesh(g, new THREE.ConeGeometry(0.11, 0.26, 3), ['#e8623d', '#f2b134', '#2f9c8f', c][i % 4], x, 3 - Math.sin((i / 33) * Math.PI) * 0.7, row ? -2.2 : 0.6, false); m.rotation.x = Math.PI } }
    if (id === 'garden') { const lawn: Bud[] = []; ground('#86b56a'); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; if (Math.cos(a) > 0.6) continue; const x = Math.sin(a) * 6, z = Math.cos(a) * 6; tree(g, x, z, 0.92 + i % 3 * 0.1, i % 5 === 2 ? 2 : 0) } for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 4.2 + (i % 5) * 0.4; for (let k = 0; k < 4; k++) lawn.push([Math.sin(a + k * 0.05) * (r + k % 2 * 0.17), 0.06 + k % 3 * 0.03, Math.cos(a + k * 0.05) * (r + k % 2 * 0.17) * 0.95, 0.08 + k % 3 * 0.018]) } roses(g, [c, '#fffaf0', c, '#ffd98a', '#fffaf0'], lawn); for (let i = 0; i < 26; i++) mesh(g, new THREE.SphereGeometry(0.055, 8, 8), '#ffe6a0', -4.4 + i * 0.352, 3.1 - Math.abs(Math.sin(i / 25 * Math.PI * 3)) * 0.5, -1 + (i % 2) * 0.1, false, 0.9) }
    if (id === 'beach') { ground('#f3dfb0'); const sea = cyl(g, '#4fb5c4', 13, 13, 0.1, 0, -0.32, -12, 60); sea.castShadow = false; (sea as THREE.Mesh).material = new THREE.MeshBasicMaterial({ color: '#5cc3cf' }); cyl(g, '#d9f2ee', 7.9, 7.9, 0.06, 0, -0.25, -0.5, 60); for (const [x, z, k] of [[-4.8, -2.6, 1], [5, -3, -1], [5.6, 1.4, -1]]) { for (let i = 0; i < 7; i++) cyl(g, '#a9764a', 0.12, 0.15, 0.5, x + k * i * i * 0.022, 0.22 + i * 0.46, z, 10); for (let i = 0; i < 7; i++) { const a = i * 0.9, l = ball(g, '#4f9a5a', 0.2, 0.05, 0.85, x + k * 0.95 + Math.sin(a) * 0.7, 3.25, z + Math.cos(a) * 0.7); l.rotation.set(0.35, a, 0, 'YXZ') } } mesh(g, new THREE.SphereGeometry(1.6, 24, 16), '#ffb45e', 0, 1.1, -18, false, 0.9) }
  }
  private person(p: { look: Look; age: number }, x: number, z: number, face = 0, detail = 1) { const a = new Actor(p.look, p.age, detail); a.root.position.set(x, 0, z); a.root.rotation.y = face; this.set.add(a.root); this.cast.push(a); return a }
  showWedding(venue: string, color: string, me: Person, love: Person, guests: Person[]) {
    this.end(); this.mode = 'stage'; this.show(false); this.marker.visible = false; this.yaw = 0.06; this.light(venue === 'beach' ? '#ffe0c4' : '#fff6e6', venue === 'beach' ? '#ffc27a' : '#fff0d0'); this.venue(venue, color); const g = this.set, chairs: THREE.Object3D[] = []
    mesh(g, new THREE.BoxGeometry(1.3, 0.03, 6.4), '#fffaf0', 0, 0.02, 0.9, false); const arch = ring(g, '#fffaf0', 1.15, 0.07, 0, 1.25, -2.9, Math.PI); arch.name = 'arch'; for (const s of [-1, 1]) cyl(g, '#fffaf0', 0.07, 0.07, 1.25, s * 1.15, 0.62, -2.9)
    const tones = [color, '#fffaf0', color, '#ffe3c2', '#fffaf0'], arc: Bud[] = []; for (let i = 0; i <= 44; i++) for (let k = 0; k < 2; k++) { const a = i / 44 * Math.PI, j = Math.sin(i * 7.3 + k * 2.1), r = 1.15 + j * 0.07 + (k ? 0.08 : -0.03); arc.push([Math.cos(a) * r, 1.25 + Math.sin(a) * r, -2.84 + (k ? -0.04 : 0.05) + Math.sin(i * 3.1) * 0.03, 0.085 + (i * 5 + k * 3) % 4 * 0.014]) }
    for (const s of [-1, 1]) for (let i = 0; i < 16; i++) arc.push([s * (1.15 + Math.sin(i * 5.1) * 0.07), 0.12 + i * 0.075, -2.83 + Math.cos(i * 4.3) * 0.05, 0.08 + (i * 3) % 4 * 0.012]); roses(g, tones, arc, s => [s[0] * 0.5, Math.max(0, s[1] - 1.2) * 0.6, 1.1])
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { cyl(g, '#fbf4e6', 0.1, 0.08, 0.4, s * 0.82, 0.2, -1.1 + i * 1.35); roses(g, tones, bunch(11, 0.15, 0.075, s * 0.82, 0.42, -1.1 + i * 1.35), q => [(q[0] - s * 0.82) * 5, (q[1] - 0.38) * 5, (q[2] + 1.1 - i * 1.35) * 5]) }
    for (let i = 0; i < 70; i++) { const m = mesh(g, FLAKE, i % 3 ? color : '#fff4e6', Math.sin(i * 12.9) * 0.6, 0.038, -2 + (i * 0.618 % 1) * 5.9, false); m.rotation.set(-1.4, i, 0, 'YXZ'); m.scale.setScalar(0.05); m.castShadow = false; m.material = petals(i % 3 ? color : '#fff4e6') }
    guests.slice(0, 10).forEach((p, i) => { const s = i % 2 ? 1 : -1, row = Math.floor(i / 2) % 3, col = i >= 6 ? 1 : 0, x = s * (1.55 + col * 0.95), z = -1 + row * 1.35, ch = model('monobloc'); ch.position.set(x, 0, z); ch.rotation.y = Math.PI; g.add(ch); chairs.push(ch); const a = this.person(p, x, z, Math.PI, 0.55); if (p.age >= 3) { a.pose = 'sit'; a.seat = 0.48 } else a.root.position.y = 0.45 })
    const o = this.person({ look: plainLook({ outfit: 'barong', bottom: 'slacks', low: '#2b2c32', shoes: 'loafers', shoeC: '#2b2c32', glasses: 'round', hair: '#8b8f96', style: 'swept', build: 1.12 }), age: 56 }, 0, -3.15); o.pose = 'talk'
    const b = this.person(love, 0.42, -2.1, 0), a = this.person(me, 0, 3.7, Math.PI); a.pose = 'hold'; const f = group(a.root, 0, 1.06, 0.33); f.rotation.x = 0.5; roses(f, tones, bunch(15, 0.115, 0.056), q => [q[0] * 9, q[1] * 9 + 0.15, q[2] * 9]); cyl(f, '#7fa872', 0.022, 0.03, 0.2, 0, -0.09, 0, 10); cyl(f, color, 0.032, 0.032, 0.05, 0, -0.07, 0, 12); for (const s of [1, -1]) { const r = box(f, color, 0.014, 0.2, 0.003, s * 0.02, -0.19, 0.03, 0.001); r.rotation.z = s * 0.12 }
    for (const p of [a, b]) { const l = p === a ? me.look : love.look; if (l.outfit === 'suit' || l.outfit === 'barong') { const q = new THREE.Group(); roses(q, [color], [[0, 0, 0, 0.03], [0.018, -0.02, -0.004, 0.02]], () => [0.1, 0.3, 1]); p.pin(q, 0.075, 1.3, l.body === 'fem' ? 0.142 : 0.128) } } o.pose = 'talk'; a.speed = 1
    return {
      walk: (done: () => void) => a.walk([V(-0.42, -2.1)], () => { a.look = b.root.position; b.look = a.root.position; g.attach(f); f.position.set(-0.82, 0.68, -1.1); f.rotation.set(0.2, 0.4, 0.3); a.pose = b.pose = 'hands'; this.vow = 0.06; done() }),
      say: (who: 'me' | 'love' | 'host') => { for (const q of [a, b, o]) q.talking = 0; (who === 'me' ? a : who === 'love' ? b : o).talking = 3.5; a.happy = b.happy = 99; this.vow = who === 'me' ? 0.62 : who === 'love' ? -0.62 : 0.06 },
      cheer: () => { this.vow = null; this.yaw = Math.max(-0.25, Math.min(0.25, this.yaw)); this.close = true; a.walk([V(-0.235, -2.1)], () => { a.pose = 'hug' }); b.walk([V(0.235, -2.1)], () => { b.pose = 'hug' }); a.happy = b.happy = 99; for (const q of this.cast.slice(0, -3)) { q.seat = 0; q.pose = 'cheer'; q.happy = 99; } this.petals(color); this.burst(V(0, -2.1, 1.9), '#ff6f8b') },
      dance: () => { this.close = false; for (const c of chairs) c.visible = false; const o = V(0, 0.4), go = (q: Actor, to: THREE.Vector3) => { q.look = o; q.seat = 0; q.speed = 2; q.root.position.y = 0; q.walk([to], () => { q.pose = 'dance' }) }; go(a, V(-0.42, 0.4)); go(b, V(0.42, 0.4)); a.look = b.root.position; b.look = a.root.position; const rest = this.cast.filter(q => q !== a && q !== b); rest.forEach((q, i) => { const t = 0.95 + (i + 0.5) / rest.length * 4.38; go(q, V(Math.sin(t) * 2.1, 0.4 + Math.cos(t) * 1.7)) }) },
    }
  }
  /** One of them goes down on one knee, and the other can hardly believe it. */
  canSee(id: string) { const a = this.s && this.actors.get(this.s.me), b = this.actors.get(id); return !!a && !!b && a.root.position.distanceTo(b.root.position) < 2.2 }
  propose(from: string, to: string, done: () => void) { const a = this.actors.get(from)!, b = this.actors.get(to)!; this.vow = null; a.walk([]); b.walk([]); a.look = b.root.position; b.look = a.root.position; a.root.userData.next = b.root.userData.next = performance.now() + 14000; a.start('propose', 5.4); setTimeout(() => { if (this.actors.get(to) === b) b.start('overjoyed', 4.4) }, 1300); setTimeout(() => { this.hearts(to); done() }, 4300) }
  /** Only for checking looks: two rows of people. */
  private still: [THREE.Vector3, number, number] | null = null
  lineup(looks: Look[], ages: number[] = []) { this.end(); this.mode = 'stage'; this.show(false); cyl(this.set, '#cfc6b4', 9, 9, 0.1, 0, -0.06, 0, 60); looks.forEach((look, i) => { const a = this.person({ look, age: ages[i] ?? 25 }, (i % 6 - 2.5) * 0.85, i < 6 ? 0 : -30); a.pose = 'idle' }) }
  get lined() { return this.cast }
  unstill() { this.still = null }
  lineupView(n: string) { const row = +n.slice(-1), z = n.startsWith('row') || n.startsWith('back') ? (row === 2 ? -30 : 0) : row === 3 ? -30 : 0, face = n.startsWith('face'); this.still = [V(face ? (row === 2 ? 1.27 : -1.27) : 0, z, face ? 1.55 : 0.88), face ? 3.6 : 8.2, n.startsWith('back') ? Math.PI : 0.0] }
  showDate(me: Person, love: Person) { this.end(); this.mode = 'stage'; this.show(false); this.marker.visible = false; this.yaw = 0.3; this.light('#ffe6d6', '#ffcf94'); this.venue('garden', '#f08a9b'); const t = model('table'); this.set.add(t); const s = [this.person(me, -0.72, 0, Math.PI / 2), this.person(love, 0.72, 0, -Math.PI / 2)]; s.forEach((a, i) => { const c = model('monobloc'); c.position.set(i ? 0.78 : -0.78, 0, 0); c.rotation.y = a.root.rotation.y; this.set.add(c); a.pose = 'sit'; a.seat = 0.48; a.happy = 99; a.talking = i ? 3 : 0 }) }
  private petals(color: string) { const n = 260, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([(Math.random() - 0.5) * 10, Math.random() * 6, (Math.random() - 0.5) * 9], i * 3); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); this.bits = new THREE.Points(g, new THREE.PointsMaterial({ color, size: 0.12, map: petalMap(), alphaTest: 0.4 })); this.bitsColor = color; this.set.add(this.bits) }
  private parted = false
  private puffs: { m: THREE.Mesh; v: THREE.Vector3; t: number }[] = []
  private burst(at: THREE.Vector3, color: string) { const s = new THREE.Shape(); s.moveTo(0, -0.1); s.bezierCurveTo(-0.2, 0.05, -0.1, 0.18, 0, 0.07); s.bezierCurveTo(0.1, 0.18, 0.2, 0.05, 0, -0.1); const g = new THREE.ShapeGeometry(s), m = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }); for (let i = 0; i < 9; i++) { const q = new THREE.Mesh(g, m); q.position.copy(at); this.scene.add(q); this.puffs.push({ m: q, v: V((Math.random() - 0.5) * 1.1, (Math.random() - 0.5) * 1.1, 0.7 + Math.random() * 0.8), t: 1.5 + Math.random() * 0.5 }) } }
  /** Small pictures of clothes and hair waiting to be taken, one a frame. */
  booth: { look: Look; age: number; shot: Shot; done: (url: string) => void }[] = []
  private studio: THREE.Scene | null = null; private lens = new THREE.PerspectiveCamera(20, 1, 0.1, 20); private print: HTMLCanvasElement | null = null
  private portrait() {
    const j = this.booth.shift(); if (!j) return; if (!this.studio) { const s = this.studio = new THREE.Scene(); s.environment = this.scene.environment; s.environmentIntensity = 0.42; s.add(new THREE.HemisphereLight('#fff6e6', '#c9b49a', 1.25)); const d = new THREE.DirectionalLight('#fff0d0', 2.3); d.position.set(3, 5, 6); s.add(d); /* these two stay, so the graphics programs they share with the rest are built only once */ for (const o of [{ outfit: 'sweater', layer: 'leather', bottom: 'jeans', hat: 'veil', streak: 'bold', pat: 'dots' }, { outfit: 'camisa', layer: 'cardigan', bottom: 'pleated', glasses: 'shades', jewel: 'hoops' }] as Partial<Look>[]) { const a = new Actor(plainLook(o), 25, 0.4); a.root.name = 'keep'; a.root.position.x = 60; s.add(a.root) } this.print = document.createElement('canvas'); this.print.width = this.print.height = 176 }
    const a = new Actor(j.look, j.age, 0.6), h = a.height, [y, d, turn] = { head: [h * 0.8, 2.5, 0.35], top: [h * 0.46, 2.3, 0.3], full: [h * 0.52, 4.7, 0.3], low: [h * 0.2, 2.1, 0.35], feet: [0.08, 1.3, 0.75] }[j.shot]; a.root.rotation.y = turn; a.still(); this.studio.add(a.root); const k = h / 1.5, r = this.gl.getPixelRatio(), px = 176 / r; this.lens.position.set(0, y + (j.shot === 'feet' ? 0.5 : 0.12) * k, d * k); this.lens.lookAt(0, y, 0)
    const bg = this.studio.background; this.gl.setViewport(0, 0, px, px); this.gl.setScissor(0, 0, px, px); this.gl.setScissorTest(true); this.gl.render(this.studio, this.lens); this.gl.setScissorTest(false); this.gl.setViewport(0, 0, innerWidth, innerHeight); this.studio.background = bg; for (const o of this.studio.children) if (o.name === 'keep') o.visible = false
    const c = this.print!, g = c.getContext('2d')!; g.clearRect(0, 0, 176, 176); g.drawImage(this.gl.domElement, 0, this.gl.domElement.height - 176, 176, 176, 0, 0, 176, 176); a.root.removeFromParent(); a.dispose(); j.done(c.toDataURL('image/webp', 0.86))
  }
  /** A picture for the family album. */
  snap(): string { this.draw(); const s = this.gl.domElement, c = document.createElement('canvas'); c.width = 400; c.height = 300; const g = c.getContext('2d')!; g.fillStyle = '#ffd9a8'; g.fillRect(0, 0, 400, 300); const k = Math.min(s.width / 4, s.height / 3), cx = s.width * (1 - this.inset.right / innerWidth) / 2, cy = s.height * (1 - (this.inset.bottom - this.inset.top) / innerHeight) / 2; g.drawImage(s, Math.max(0, cx - k * 2), Math.max(0, cy - k * 1.5), k * 4, k * 3, 0, 0, 400, 300); return c.toDataURL('image/jpeg', 0.72) }

  // ---- camera and input
  private draw() { this.gl.render(this.scene, this.cam) }
  private frame(now: number) {
    requestAnimationFrame(t => this.frame(t)); if (this.booth.length && this.mode === 'mirror') this.portrait(); const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now; if (!this.s && this.mode === 'home') return
    if (this.mode === 'home') { const self = this.actors.get(this.s.me), n = this.s.needs; if (self) { const low = Math.min(n.food, n.fun, n.social, n.energy); self.gloom = Math.max(0, Math.min(1, (34 - low) / 12)); self.tired = Math.max(0, Math.min(1, (40 - n.energy) / 18)) } for (const a of this.actors.values()) { a.update(dt); if (!a.root.userData.back && this.s.people[a.id]?.age >= 3) a.root.position.y = this.inside(a.root.position) ? 0 : -0.03 } this.stroll(dt); this.town.update(dt, size(this.s)); if (this.leaf) { const d = V(this.half, -this.half - 0.55); let near = false; for (const a of this.actors.values()) if (a.path.length && a.root.position.distanceTo(d) < 1.5) near = true; this.leaf.rotation.y += ((near ? 1.75 : 0) - this.leaf.rotation.y) * Math.min(1, dt * 7) } } for (const a of this.cast) a.update(dt); this.mirror?.update(dt)
    for (const g of this.things.values()) { const f = g.getObjectByName('spin'), w = g.getObjectByName('swim'); if (f) f.rotation.z -= dt * 14; if (w) { w.position.x = Math.sin(now / 1400) * 0.16; w.position.y = 0.95 + Math.sin(now / 700) * 0.03 } }
    if (this.bits && this.bitsColor) { const p = this.bits.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - dt * 0.8; if (y < 0) y = 6; p.setXYZ(i, p.getX(i) + Math.sin(now / 600 + i) * dt * 0.3, y, p.getZ(i)) } p.needsUpdate = true }
    this.puffs = this.puffs.filter(q => { q.t -= dt; q.m.position.addScaledVector(q.v, dt); q.m.quaternion.copy(this.cam.quaternion); q.m.scale.setScalar(Math.min(1, q.t * 1.6)); if (q.t <= 0) { q.m.removeFromParent(); return false } return true })
    const n = this.s && this.mode === 'home' ? size(this.s) : 0, w = innerWidth - this.inset.right, h = innerHeight - this.inset.bottom - this.inset.top, narrow = Math.max(1, 0.95 * h / w), scale = innerHeight / Math.max(200, h), self = this.s && this.actors.get(this.s.me), away = !!self && this.mode === 'home' && this.view === 'home' && !this.decorating && !this.inside(self.root.position), mate = this.mode === 'home' && this.engaged && self && !self.path.length ? this.actors.get(this.engaged) : null, near = !!mate && mate.root.position.distanceTo(self!.root.position) < 2.2, job = this.job, aim = this.mode === 'home' ? (job ? job.a.root.position.clone().setY((job.a.pose === 'lie' ? 0.6 : job.a.pose === 'sit' ? 0.85 : 0.86) * Math.max(0.6, Math.min(1, job.a.height / 1.5))) : near ? self!.root.position.clone().add(mate!.root.position).multiplyScalar(0.5).setY(1.0 * Math.max(0.5, Math.min(1, mate!.height / 1.5))) : this.view === 'block' ? V(0, -3) : away ? V(self!.root.position.x, self!.root.position.z, 0.9) : V(0, 0, 0.7)).add(this.pan) : this.mode === 'mirror' ? V(0, 0, this.small ? 0.3 : this.near ? this.mirror!.height * 0.8 : this.mirror!.height * 0.51) : this.vow !== null ? V(0, -2.15, 1.02) : this.close ? V(0, -2.1, 0.85) : V(0, -0.5, 1)
    const base = this.mode === 'home' ? (job ? 6.2 : near ? 6.6 : this.view === 'block' ? 88 : away ? 20 : n * 3.1 + 7) : this.mode === 'mirror' ? (this.small ? 3 : (this.near ? 3.1 : 6) * (0.25 + 0.75 * this.mirror!.height / 1.5)) * (narrow > 1 ? (this.near ? 0.8 : 1.02) : 1) : this.vow !== null ? 3.7 : this.close ? 7.4 : 16, want = base * (this.mode === 'mirror' ? 1 : Math.min(this.mode === 'home' ? (job || near ? 1.15 : this.view === 'block' ? 1.25 : 1.9) : this.vow !== null ? 1.5 : this.close ? 1.3 : 1.45, narrow)) * scale / this.zoom, e = 1 - Math.exp(-dt * (this.mode === 'home' ? 3.2 : 6)); this.dist += (want - this.dist) * e; this.aim.lerp(aim, e)
    if (this.vow !== null && this.mode === 'stage') this.yaw += (this.vow - this.yaw) * e * 0.6
    if (job && job.to !== null) this.yaw += (job.to - this.yaw) * e; if (job?.id === 'swing') { const k = -Math.sin(now / 1000 * 2.1) * 0.5; this.town.swing.rotation.x = k; job.a.root.position.set(31.3, 2.5 - Math.cos(k) * 2.5, -4.17 - Math.sin(k) * 2.5); job.a.root.rotation.set(k, 0, 0) }
    const p = this.mode === 'mirror' ? 0.08 : (this.tilt += ((this.mode === 'stage' ? (this.vow !== null ? 0.13 : this.close ? 0.2 : 0.32) : job ? 0.3 : near ? 0.2 : this.pitch) - this.tilt) * e); this.cam.position.set(Math.sin(this.yaw) * Math.cos(p), Math.sin(p), Math.cos(this.yaw) * Math.cos(p)).multiplyScalar(this.dist).add(this.aim); this.cam.lookAt(this.aim); if (this.mode === 'stage' && this.cast.length > 3) { /* nobody's head hides the vows */ const to = this.aim.clone().sub(this.cam.position).normalize(); this.cast.slice(0, -3).forEach(q => { q.root.visible = this.vow === null || q.root.position.clone().setY(1).sub(this.cam.position).normalize().dot(to) < 0.8 }) } this.fog.near = this.dist + 55; this.fog.far = this.dist + 190
    if (this.still) { const [o, d, y] = this.still; this.cam.position.set(o.x + Math.sin(y) * d, o.y + d * 0.06, o.z + Math.cos(y) * d); this.cam.lookAt(o) }
    this.sun.position.copy(this.aim).add(new THREE.Vector3(9, 17, 10)); this.sun.target.position.copy(this.aim); const reach = this.mode !== 'home' ? 9 : this.dist > 45 ? 44 : 17, sc = this.sun.shadow.camera; if (sc.right !== reach) { sc.left = sc.bottom = -reach; sc.right = sc.top = reach; sc.far = 90; sc.near = -40; sc.updateProjectionMatrix() } if (this.mode === 'home') this.town.clear(this.cam.position, this.aim)
    if (near || this.parted) { this.parted = near; const r = new THREE.Ray(), b = new THREE.Box3(), v = V(0, 0), who = near ? [self!, mate!].flatMap(a => [0.35, 0.7, 0.93].map(k => a.root.position.clone().setY(a.height * k))) : []; for (const g of this.things.values()) { g.visible = true; if (!near) continue; b.setFromObject(g).expandByScalar(0.06); g.visible = !who.some(p => { r.set(p, v.copy(this.cam.position).sub(p).normalize().clone()); const h = r.intersectBox(b, new THREE.Vector3()); return !!h && !b.containsPoint(p) && h.distanceTo(p) < this.cam.position.distanceTo(p) }) } }
    const c = V(this.cam.position.x, this.cam.position.z).normalize(); for (const q of this.walls) q.g.visible = q.n.dot(c) < 0.12
    this.draw()
  }
  /** Nobody stands around for long. Everyone finds something to do, you included. */
  private stroll(dt: number) {
    this.wander -= dt; if (this.wander > 0 || this.decorating) return; this.wander = 0.4; const now = performance.now(), taken = new Set<Spot>([...this.actors.values()].map(a => a.root.userData.spot).filter(Boolean)), self = this.actors.get(this.s.me)
    if (self) for (const a of this.actors.values()) { // neighbours turn and wave as you pass
      const u = a.root.userData, p = this.s.people[a.id]; if (a === self || !p || p.home || p.age < 3 || a.path.length || a.busy || a.pose !== 'idle' || a.id === this.engaged || now < (u.hi ?? 0) || a.root.position.distanceTo(self.root.position) > 2.8) continue
      u.hi = now + 45000; u.next = Math.max(u.next, now + 3500); a.look = self.root.position; a.pose = 'wave'; setTimeout(() => { if (a.pose === 'wave') { a.pose = 'idle'; a.look = null } }, 2000)
    }
    for (const a of this.actors.values()) {
      const u = a.root.userData, p = this.s.people[a.id], mine = a.id === this.s.me; if (!p || p.age < 3 || a.path.length || now < u.next || a.id === this.engaged || (mine && (this.hold || this.engaged))) continue
      const inn = this.inside(a.root.position), stay = mine ? inn : p.home ? Math.random() < 0.6 : this.visiting === a.id; u.spot = null
      if (stay) {
        const seats = this.s.items.filter(i => ['sit', 'fun', 'eat', 'study', 'sleep'].includes(ITEMS[i.kind].use ?? '') && !(ITEMS[i.kind].use === 'sleep' && (this.hour > 6 && this.hour < 21)) && ![...this.actors.values()].some(o => o !== a && o.root.position.distanceTo(this.centre(i)) < 0.8)), i = seats[Math.floor(Math.random() * seats.length)]
        if (i && Math.random() < 0.65 && this.goItem(a.id, i.uid, () => this.useItem(a, i.uid, 7 + Math.random() * 8))) continue; if (this.go(a, [this.free()])) u.next = now + 4000 + Math.random() * 5000
      } else {
        const near = SPOTS.filter(q => !taken.has(q) && (!mine || a.root.position.distanceTo(V(q.x, q.z)) < 14)), q = near[Math.floor(Math.random() * near.length)]; if (!q) continue; u.spot = q; taken.add(q); this.go(a, [V(q.x, q.z)], () => { this.rest(a, V(q.x, q.z), q.face, q.pose, q.seat ?? 0, 9 + Math.random() * 14); if (q.pose === 'use') a.start(q.z === -16 ? 'snack' : q.z > 10 ? 'water' : 'sweep') }); if (!mine && !p.home) a.speed = 1.5; break
      }
    }
  }
  private ray(x: number, y: number) { const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), this.cam); return r }
  private ground(x: number, y: number) { return this.ray(x, y).ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3()) }
  /** What was tapped. A piece that is only for show gives way to something useful right behind it. */
  hit(x: number, y: number): Hit {
    let show: Hit = null
    next: for (const h of this.ray(x, y).intersectObjects([this.home, this.folk, this.town.group], true)) {
      for (let q: THREE.Object3D | null = h.object; q; q = q.parent) if (!q.visible) continue next; if (h.object.name === 'floor') return show ?? { floor: h.point }
      for (let o: THREE.Object3D | null = h.object; o; o = o.parent) { const u = o.userData; if (u.person) { if (this.decorating) continue next; return { person: u.person } } if (u.item) { const i = this.s.items.find(q => q.uid === u.item); if (this.decorating || !i || ITEMS[i.kind].use) return { item: u.item }; show ??= { item: u.item }; continue next } if (show) return show; if (u.place) return { place: u.place }; if (u.ground) return { floor: h.point }; if (u.solid) { if (o.parent === this.home) return null; return { floor: V(h.point.x, h.point.z) } } }
    }
    return show
  }
  /** Where a person or piece is on screen. */
  screen(h: { person?: string; item?: number; top?: boolean }) { const o = h.person ? this.actors.get(h.person)?.root : this.things.get(h.item ?? -1); if (!o) return null; const v = o.position.clone().setY(o.position.y + (h.top ? this.actors.get(h.person!)!.height + 0.12 : h.person ? 0.8 : 0.4)).project(this.cam); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight } }
  private input(el: HTMLCanvasElement) {
    const slide = (dx: number, dy: number) => { const k = this.dist * 0.00042 * (900 / innerHeight), c = Math.cos(this.yaw), q = Math.sin(this.yaw); this.pan.add(V(-dx * k * c - dy * k * q * 1.6, dx * k * q - dy * k * c * 1.6)); this.pan.clampLength(0, 45) }; el.addEventListener('contextmenu', e => e.preventDefault())
    const down = new Map<number, { x: number; y: number }>(); let moved = 0, drag: { i: Placed; dx: number; dz: number; x: number; z: number } | null = null, pinch = 0
    el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); down.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; pinch = 0; if (this.mode === 'home' && this.decorating && down.size === 1) { const h = this.hit(e.clientX, e.clientY), p = this.ground(e.clientX, e.clientY); if (h && 'item' in h && p) { const i = this.s.items.find(o => o.uid === h.item)!; this.pick(i.uid); this.onMoved(); const c = this.centre(i); drag = { i, dx: c.x - p.x, dz: c.z - p.z, x: i.x, z: i.z } } } else drag = null })
    el.addEventListener('pointermove', e => {
      const p = down.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy)
      if (down.size === 2) { const [a, b] = [...down.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) this.zoom = THREE.MathUtils.clamp(this.zoom * d / pinch, 0.3, 4); pinch = d; slide(dx / 2, dy / 2); return } if (e.buttons === 2) { slide(dx, dy); return }
      if (drag) { const g = this.ground(e.clientX, e.clientY); if (g) { const f = foot(drag.i.kind, drag.i.r), n = size(this.s), x = THREE.MathUtils.clamp(Math.round(g.x + drag.dx + n / 2 - f.w / 2), 0, n - f.w), z = THREE.MathUtils.clamp(Math.round(g.z + drag.dz + n / 2 - f.d / 2), 0, n - f.d); drag.x = x; drag.z = z; const o = this.things.get(drag.i.uid)!; o.position.copy(this.centre({ ...drag.i, x, z })).setY(0.12); this.marker.position.copy(o.position).setY(0.035) } return }
      if (moved < 6) return; if (this.mirror) this.mirror.root.rotation.y += dx * 0.012; else { this.yaw -= dx * 0.007; this.pitch = THREE.MathUtils.clamp(this.pitch + dy * 0.005, 0.14, 1.3) }
    })
    const up = (e: PointerEvent) => { if (!down.delete(e.pointerId)) return; if (drag) { const d = drag; drag = null; if (e.type === 'pointerup') this.onDrop(d.i, d.x, d.z); this.furnish(); this.onMoved(); return } if (moved < 8 && e.type === 'pointerup' && this.mode === 'home') this.onTap(this.hit(e.clientX, e.clientY), e.clientX, e.clientY) }
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('wheel', e => { e.preventDefault(); this.zoom = THREE.MathUtils.clamp(this.zoom * Math.exp(-e.deltaY * 0.0012), 0.3, 4) }, { passive: false })
  }
}

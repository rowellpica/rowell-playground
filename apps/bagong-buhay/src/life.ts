/** The rules of the game. No drawing and no clock here: the time is always passed in, so every rule can be tested. */
import { BEARDS, BODIES, BOTTOMS, BROWS, CLOTHES, EYES, EYESHAPES, FLOORS, GLASSES, HAIRS, HAIRSTYLES, HATS, HOMES, ITEMS, JEWELS, LAYERS, MAKEUPS, MARKS, OUTFITS, PATTERNS, SHOES, SKINS, STREAKS, VENUES, WALLS } from './catalog'
import { EVENTS, type Fx } from './events'

type Key<T> = keyof T
export interface Look { /** Worn by the married. Worked out when drawing, never saved. */ ring?: boolean;
  skin: string; hair: string; style: Key<typeof HAIRSTYLES>; eyes: string; body: Key<typeof BODIES>; build: number; nose: number; lips: number; jaw: number; eyeShape: Key<typeof EYESHAPES>; eyeSize: number; brow: Key<typeof BROWS>; mark: Key<typeof MARKS>; makeup: Key<typeof MAKEUPS>; beard: Key<typeof BEARDS>; wide: number; gap: number; height: number; streak: Key<typeof STREAKS>; streakC: string
  outfit: Key<typeof OUTFITS>; top: string; pat: Key<typeof PATTERNS>; pat2: string; bottom: Key<typeof BOTTOMS>; low: string; lowPat: Key<typeof PATTERNS>; layer: Key<typeof LAYERS>; layerC: string
  shoes: Key<typeof SHOES>; shoeC: string; hat: Key<typeof HATS>; hatC: string; glasses: Key<typeof GLASSES>; jewel: Key<typeof JEWELS>
}
export const TRAITS = {
  cheerful: 'Cheerful: people warm to you faster', hardworking: 'Hardworking: better pay', romantic: 'Romantic: love grows faster',
  bookish: 'Bookish: finishes college sooner', foodie: 'Foodie: meals lift your fun', homebody: 'Homebody: your home cheers you more',
} as const
export type Trait = keyof typeof TRAITS
export interface Person { id: string; name: string; age: number; look: Look; traits: Trait[]; family: boolean; parents: string[]; partner?: string; home: boolean; past?: boolean; gen: number }
export type Stage = 'none' | 'dating' | 'engaged' | 'married'
export interface Bond { friend: number; heart: number; stage: Stage; today: number }
export interface Placed { uid: number; kind: string; x: number; z: number; r: number; at?: number }
export type Job = 'none' | 'college' | 'cafe' | 'office' | 'shop'
export interface Photo { year: number; age: number; text: string; img?: string }
export interface Life {
  format: 4; seed: number; day: string; year: number; skip: number; last: number
  people: Record<string, Person>; me: string; gen: number; nextId: number
  money: number; needs: { energy: number; food: number; fun: number; social: number }
  job: Job; level: number; shifts: number; study: number; degree: boolean; shopAt: number; did: { shift: number; nap: number; play: number; places?: Record<string, number> }
  tier: number; wall: string; floor: string; items: Placed[]; stored: Record<string, number>; owned: string[]
  bonds: Record<string, Bond>; due?: { year: number; adopted: boolean }
  event: { id: string; who: string; done: boolean }; next: string; seen: string[]
  goal: number; album: Photo[]; news: string[]
}
export const HOUR = 3600e3, DAY = 24 * HOUR, ADULT = 18, ELDER = 75, MAX_TALKS = 6, SHIFTS = 2, PLANT = 4 * HOUR, SHOP_FULL = 8 * HOUR
export const clamp = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v))
export const dayKey = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
export const rnd = (s: { seed: number }) => { s.seed = (s.seed + 0x6d2b79f5) | 0; let t = Math.imul(s.seed ^ (s.seed >>> 15), 1 | s.seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const pick = <T>(s: { seed: number }, a: readonly T[]) => a[Math.floor(rnd(s) * a.length)]
const keys = <T extends object>(o: T) => Object.keys(o) as (keyof T)[]

const NAMES = ['Mika', 'Paolo', 'Tala', 'Jun', 'Bea', 'Andoy', 'Luz', 'Rafael', 'Ines', 'Dado', 'Amihan', 'Gab', 'Celia', 'Marco', 'Ligaya', 'Nico', 'Trina', 'Isko', 'Pia', 'Elmo', 'Jaya', 'Kiko', 'Rosa', 'Migs']
export const plainLook = (o: Partial<Look> = {}): Look => ({ skin: SKINS[2], hair: HAIRS[0], style: 'short', eyes: EYES[0], body: 'masc', build: 1, nose: 0.5, lips: 0.5, jaw: 0.5, eyeShape: 'round', eyeSize: 0.5, brow: 'soft', mark: 'none', makeup: 'none', beard: 'none', outfit: 'tee', top: CLOTHES[0], pat: 'plain', pat2: CLOTHES[10], bottom: 'jeans', low: '#35609c', lowPat: 'plain', layer: 'none', layerC: CLOTHES[11], shoes: 'sneakers', shoeC: CLOTHES[0], hat: 'none', hatC: CLOTHES[3], glasses: 'none', jewel: 'none', wide: 0.5, gap: 0.5, height: 0.5, streak: 'none', streakC: '#d9a65a', ...o })
/** Clothes that go together, with a third of people in dresses when that suits them. */
function randomClothes(s: { seed: number }, body: Look['body']) {
  const fem = body === 'fem', dress = fem && rnd(s) < 0.3, chance = (n: number) => rnd(s) < n, top = pick(s, CLOTHES)
  const outfit = dress ? pick(s, ['dress', 'sundress', 'fitted', 'maxi', 'slip', 'shirtdress'] as const) : pick(s, fem ? (['tee', 'tank', 'crop', 'shirt', 'longsleeve', 'turtleneck', 'sweater', 'hoodie', 'blouse', 'boxy', 'ringer', 'halter', 'offshoulder'] as const) : (['tee', 'boxy', 'polo', 'shirt', 'camisa', 'longsleeve', 'sweater', 'hoodie', 'jersey', 'tank', 'ringer', 'raglan', 'henley'] as const))
  const bottom = pick(s, fem ? (['jeans', 'skinny', 'wide', 'flare', 'leggings', 'shorts', 'skirt', 'pleated', 'midi', 'slacks'] as const) : (['jeans', 'slacks', 'joggers', 'cargo', 'shorts', 'wide'] as const)), layered = !dress && !['hoodie', 'sweater', 'turtleneck', 'jersey', 'blouse', 'halter', 'offshoulder'].includes(outfit) && chance(0.35)
  return { outfit, top, pat: chance(0.5) ? pick(s, ['stripes', 'breton', 'checks', 'gingham', 'dots', 'floral', 'leaves', 'inabel', 'sun', 'wave'] as const) : 'plain' as const, pat2: pick(s, CLOTHES.filter(c => c !== top)), bottom, low: ['jeans', 'skinny', 'flare'].includes(bottom) ? pick(s, ['#35609c', '#26304f', '#7fb4d6', '#2b2c32'] as const) : pick(s, CLOTHES), lowPat: ['skirt', 'pleated', 'midi'].includes(bottom) && chance(0.4) ? pick(s, ['checks', 'floral', 'dots', 'inabel'] as const) : 'plain' as const, layer: layered ? pick(s, ['denim', 'bomber', 'blazer', 'cardigan', 'flannel', 'vest', 'leather'] as const) : 'none' as const, layerC: pick(s, CLOTHES), shoes: pick(s, fem ? (['sneakers', 'slippers', 'loafers', 'heels', 'boots'] as const) : (['sneakers', 'hightops', 'slippers', 'loafers', 'boots'] as const)), shoeC: pick(s, CLOTHES) }
}
export function randomLook(s: { seed: number }): Look {
  const body = pick(s, ['fem', 'masc'] as const), fem = body === 'fem'
  return { skin: pick(s, SKINS.slice(0, 5)), hair: pick(s, HAIRS.slice(0, 5)), eyes: pick(s, EYES), body, build: 0.88 + rnd(s) * 0.3, nose: rnd(s), lips: rnd(s), jaw: rnd(s), eyeShape: pick(s, keys(EYESHAPES)), eyeSize: 0.3 + rnd(s) * 0.6, brow: pick(s, fem ? (['soft', 'thin', 'arched'] as const) : (['soft', 'full'] as const)), mark: rnd(s) < 0.55 ? pick(s, ['freckles', 'mole', 'dimples', 'blush'] as const) : 'none', makeup: fem ? pick(s, ['none', 'soft', 'soft', 'glam', 'bold'] as const) : 'none', beard: !fem && rnd(s) < 0.35 ? pick(s, ['stubble', 'moustache', 'goatee', 'full'] as const) : 'none',
    style: pick(s, fem ? (['bob', 'long', 'ponytail', 'bun', 'wavy', 'braid', 'fringe', 'curly', 'buns', 'pixie', 'halfup', 'lowbun', 'curtain'] as const) : (['short', 'spiky', 'swept', 'curly', 'fade', 'curtain', 'undercut', 'short', 'swept'] as const)), ...randomClothes(s, body), hat: rnd(s) < 0.15 ? pick(s, fem ? (['cap', 'bucket', 'beanie', 'headband', 'beret', 'bow'] as const) : (['cap', 'bucket', 'beanie'] as const)) : 'none', hatC: pick(s, CLOTHES), glasses: rnd(s) < 0.2 ? pick(s, fem ? (['round', 'square', 'cat'] as const) : (['round', 'square'] as const)) : 'none', jewel: rnd(s) < 0.3 ? pick(s, fem ? (['hoops', 'pendant', 'pearls', 'studs', 'choker'] as const) : (['watch'] as const)) : 'none', wide: rnd(s), gap: rnd(s), height: rnd(s), streak: rnd(s) < 0.2 ? pick(s, ['soft', 'bold'] as const) : 'none', streakC: pick(s, ['#d9a65a', '#a8622f', '#b8433a', '#c76b8f']) }
}
const traitsFor = (s: { seed: number }): Trait[] => { const a = pick(s, keys(TRAITS)); let b = a; while (b === a) b = pick(s, keys(TRAITS)); return [a, b] }
function add(s: Life, p: Partial<Person> & { age: number }): Person {
  const used = new Set(Object.values(s.people).map(q => q.name)), free = NAMES.filter(n => !used.has(n))
  const q: Person = { name: pick(s, free.length ? free : NAMES), look: randomLook(s), traits: traitsFor(s), family: false, parents: [], home: false, gen: s.gen, ...p, id: `p${s.nextId++}` }
  return s.people[q.id] = q
}
function newNeighbours(s: Life, n = 6) { for (let i = 0; i < n; i++) add(s, { age: ADULT + Math.floor(rnd(s) * 6) }) }

export function newLife(name: string, look: Look, traits: Trait[], path: 'college' | 'cafe' | 'shop', now: number, seed = now | 0): Life {
  const s: Life = {
    format: 4, seed, day: dayKey(now), year: 1, skip: 0, last: now, people: {}, me: '', gen: 1, nextId: 1, money: 3000,
    needs: { energy: 90, food: 70, fun: 60, social: 50 }, job: path, level: 1, shifts: 0, study: 0, degree: false, shopAt: now, did: { shift: 0, nap: 0, play: 0 },
    tier: 0, wall: WALLS[0], floor: FLOORS[0], items: [], stored: {}, owned: [], bonds: {}, event: { id: '', who: '', done: true }, next: '', seen: [], goal: 0, album: [], news: [],
  }
  s.me = add(s, { name, look, traits, age: ADULT, family: true, home: true }).id
  newNeighbours(s)
  s.items = [{ uid: 1, kind: 'mattress', x: 0, z: 0, r: 0 }, { uid: 2, kind: 'monobloc', x: 3, z: 3, r: 2 }, { uid: 3, kind: 'stove', x: 2, z: 0, r: 0 }]; s.owned = ['mattress', 'monobloc', 'stove']; s.nextId = 100
  s.next = 'welcome'; drawEvent(s)
  return s
}
export const me = (s: Life) => s.people[s.me]
export const bond = (s: Life, id: string): Bond => (s.bonds[id] ??= { friend: s.people[id]?.family ? 80 : 5, heart: 0, stage: 'none', today: 0 })
export const has = (s: Life, t: Trait) => me(s).traits.includes(t)
export const partnerOf = (s: Life) => Object.keys(s.bonds).find(id => s.bonds[id].stage !== 'none')
export const children = (s: Life, id = s.me) => Object.values(s.people).filter(p => p.parents.includes(id))
export const household = (s: Life) => Object.values(s.people).filter(p => p.home && !p.past)
export const visitors = (s: Life) => Object.values(s.people).filter(p => !p.home && !p.past)
export const charm = (s: Life) => s.items.reduce((n, i) => n + ITEMS[i.kind].charm, 0)
export const mood = (s: Life) => { const n = s.needs; return Math.round(clamp((n.energy + n.food + n.fun + n.social) / 4 + Math.min(20, charm(s) / 5) * (has(s, 'homebody') ? 1.5 : 1))) }
const lift = (s: Life) => 0.8 + mood(s) / 250

/** Catches up with the clock. Needs never fall below 25 while away, and at most one year passes per visit. */
export function tick(s: Life, now: number): boolean {
  const h = Math.max(0, now - s.last) / HOUR; s.last = Math.max(s.last, now)
  if (h) { const n = s.needs, drop = (v: number, k: number) => v <= 25 ? v : Math.max(25, v - k * h); n.energy = clamp(n.energy + 12 * h); n.food = drop(n.food, 2); n.fun = drop(n.fun, 1.5); n.social = drop(n.social, 1.5) }
  if (dayKey(now) <= s.day) return false
  s.day = dayKey(now); s.year++; s.did = { shift: 0, nap: 0, play: 0 }; s.news = []
  for (const p of Object.values(s.people)) if (!p.past) { p.age++; if (p.age === ADULT && p.parents.length) s.news.push(`${p.name} is 18 now, and can lead the family's next chapter.`); else if (p.age === 3 && p.home) s.news.push(`${p.name} is out of the crib and running around.`); else if (p.age === 13 && p.home) s.news.push(`${p.name} is a teenager.`) }
  for (const b of Object.values(s.bonds)) b.today = 0
  if (s.job === 'college' && s.study >= 100) graduate(s)
  if (s.due && s.year >= s.due.year) birth(s)
  if (s.year % 6 === 0) { const p = add(s, { age: Math.max(ADULT, me(s).age - 3 + Math.floor(rnd(s) * 6)) }); s.news.push(`${p.name} has moved in next door.`) }
  drawEvent(s); return true
}
function graduate(s: Life) { s.degree = true; s.job = 'office'; s.level = 1; s.shifts = 0; s.study = 0; s.news.push('You graduated, and an office has hired you!') }

// ---- the daily event
function drawEvent(s: Life) {
  const ok = (id: string) => { const e = EVENTS[id]; return !!e && (!e.when || e.when(s)) }
  const pool = Object.keys(EVENTS).filter(id => !EVENTS[id].only && ok(id) && !s.seen.includes(id))
  if (!pool.length) { s.seen = s.seen.slice(-8); pool.push(...Object.keys(EVENTS).filter(id => !EVENTS[id].only && ok(id) && !s.seen.includes(id))) }
  const id = ok(s.next) ? s.next : pick(s, pool), folk = visitors(s).filter(p => p.age >= ADULT && !p.family), mine = folk.sort((a, b) => bond(s, b.id).friend - bond(s, a.id).friend).slice(0, 4)
  s.event = { id, who: mine.length ? pick(s, mine).id : s.me, done: false }; s.seen.push(id)
  const later = pool.filter(p => p !== id); s.next = later.length ? pick(s, later) : 'visit'
}
export function applyFx(s: Life, f: Fx) {
  s.money = Math.max(0, s.money + (f.money ?? 0)); for (const k of ['energy', 'food', 'fun', 'social'] as const) s.needs[k] = clamp(s.needs[k] + (f[k] ?? 0))
  if (f.friend && s.event.who !== s.me) { const b = bond(s, s.event.who); b.friend = clamp(b.friend + f.friend) }
  if (f.gift) s.stored[f.gift] = (s.stored[f.gift] ?? 0) + 1
}
export function choose(s: Life, i: number): string {
  const c = EVENTS[s.event.id].choices[i]; if (s.event.done) return c.result
  if ((c.fx.money ?? 0) + s.money < 0) return ''
  s.event.done = true; applyFx(s, c.fx); if (c.then) s.next = c.then; return c.result
}

// ---- needs and work
export const napCost = 2
export function use(s: Life, uid: number, now: number): string {
  const it = s.items.find(i => i.uid === uid)!, n = s.needs
  switch (ITEMS[it.kind].use) {
    case 'sleep': if (s.did.nap >= napCost) return 'You have slept enough today. Energy also comes back while you are away.'; s.did.nap++; n.energy = clamp(n.energy + 40); return 'A good nap. +40 energy'
    case 'eat': { if (n.food > 90) return 'You are full.'; const free = it.kind === 'stove', cost = free ? 60 : 120; if (s.money < cost) { n.food = clamp(n.food + 25); return 'Lugaw from the neighbour, on the house. +25 food' } s.money -= cost; n.food = clamp(n.food + (free ? 40 : 60)); if (has(s, 'foodie')) n.fun = clamp(n.fun + 10); return `${pickLine(s, ['Sinigang', 'Adobo', 'Tortang talong', 'Pancit', 'Tinola'])} for ₱${cost}. Delicious.` }
    case 'fun': if (n.energy < 5) return 'Too tired to play.'; n.energy -= 5; s.did.play++; n.fun = clamp(n.fun + (s.did.play > 5 ? 5 : ITEMS[it.kind].rare ? 35 : 22)); return 'That was fun!'
    case 'study': if (s.job !== 'college') { n.fun = clamp(n.fun + 12); return 'You read a good chapter.' } return shift(s, now)
    case 'sit': n.energy = clamp(n.energy + 1); n.fun = clamp(n.fun + 2); return 'Ahh. Sitting down is nice.'
    case 'grow': { const at = it.at ?? 0; if (at && now - at < PLANT) return `Ready to pick in ${wait(PLANT - now + at)}.`; const first = !at; it.at = now; if (first) return 'Watered! Come back in 4 hours for calamansi.'; s.money += 350; return 'You sold a basket of calamansi. +₱350' }
  }
  return ''
}
const pickLine = (s: Life, a: string[]) => pick(s, a)
export const wait = (ms: number) => { const m = Math.max(1, Math.ceil(ms / 60000)); return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m` }
export const JOBS: Record<Job, { name: string; pay: number }> = { none: { name: 'Between jobs', pay: 0 }, college: { name: 'College student', pay: 350 }, cafe: { name: 'Café crew', pay: 950 }, office: { name: 'Office staff', pay: 1900 }, shop: { name: 'Shop owner', pay: 0 } }
export const pay = (s: Life) => Math.round(JOBS[s.job].pay * (1 + 0.2 * (s.level - 1)) * lift(s) * (has(s, 'hardworking') ? 1.15 : 1) / 10) * 10
export const shopEarned = (s: Life, now: number) => Math.round(Math.min(1, Math.max(0, now - s.shopAt) / SHOP_FULL) * 2300 * (1 + 0.2 * (s.level - 1)) * (has(s, 'hardworking') ? 1.15 : 1) / 10) * 10
export function shift(s: Life, now: number): string {
  if (s.job === 'shop') { const got = shopEarned(s, now); if (got < 50) return 'No sales to collect yet. The shop earns while you are away.'; s.money += got; s.shopAt = now; return up(s, `Collected ₱${got.toLocaleString()} from the shop.`) }
  if (s.did.shift >= SHIFTS) return 'You are done for today. Come back tomorrow.'
  if (s.needs.energy < 25) return 'You need 25 energy for this. Take a nap first.'
  const got = pay(s); s.needs.energy -= 25; s.did.shift++; s.money += got
  if (s.job === 'college') { s.study = clamp(s.study + (has(s, 'bookish') ? 17 : 12.5)); if (s.study >= 100) { graduate(s); return s.news.pop()! } return `Class done, ${Math.round(s.study)}% of your degree. Your part-time job paid ₱${got}.` }
  return up(s, `Shift done. +₱${got.toLocaleString()}`)
}
function up(s: Life, t: string) { s.shifts++; if (s.shifts >= 5 * s.level && s.level < 10) { s.shifts = 0; s.level++; return `${t} You were promoted to level ${s.level}!` } return t }
export function setJob(s: Life, j: Job, now: number) { if (j === s.job || (j === 'office' && !s.degree)) return; s.job = j; s.level = 1; s.shifts = 0; s.study = 0; s.shopAt = now }

/** What each place in town gives. Some help is only needed so many times a day. */
export const VISITS: Record<string, { label: string; cost: number; most: number; energy: number; food: number; fun: number; social: number; money: number; text: string }> = {
  store: { label: 'Buy merienda', cost: 40, most: 9, energy: 0, food: 25, fun: 4, social: 5, money: 0, text: 'Pandesal, an ice-cold drink, and the latest news.' },
  cafe: { label: 'Have a coffee', cost: 110, most: 2, energy: 18, food: 5, fun: 10, social: 8, money: 0, text: 'Strong coffee, and a table by the window.' },
  hall: { label: 'Help the barangay', cost: 0, most: 1, energy: -15, food: 0, fun: 5, social: 20, money: 350, text: 'You sorted relief goods with the neighbours. They paid you ₱350.' },
  court: { label: 'Shoot some hoops', cost: 0, most: 4, energy: -8, food: -5, fun: 25, social: 8, money: 0, text: 'Nothing but net. Well, once.' },
  park: { label: 'Relax by the fountain', cost: 0, most: 4, energy: 5, food: 0, fun: 12, social: 5, money: 0, text: 'The breeze is lovely here.' },
  swing: { label: 'Play on the swings', cost: 0, most: 4, energy: -3, food: 0, fun: 18, social: 5, money: 0, text: 'You are never too old for this.' },
  chapel: { label: 'Light a candle', cost: 0, most: 1, energy: 5, food: 0, fun: 10, social: 10, money: 0, text: 'A quiet moment, just for you.' },
  school: { label: 'Read in the library', cost: 0, most: 2, energy: -4, food: 0, fun: 12, social: 3, money: 0, text: 'You found a book you had been looking for.' },
}
export function visit(s: Life, id: string): { ok: boolean; text: string } {
  const v = VISITS[id], done = s.did.places ??= {}, n = s.needs; if ((done[id] ?? 0) >= v.most) return { ok: false, text: 'You have done that enough today.' }; if (s.money < v.cost) return { ok: false, text: `You need ₱${v.cost}.` }; if (n.energy + v.energy < 3) return { ok: false, text: 'You are too tired for that.' }
  done[id] = (done[id] ?? 0) + 1; s.money += v.money - v.cost; n.energy = clamp(n.energy + v.energy); n.food = clamp(n.food + v.food); n.fun = clamp(n.fun + v.fun); n.social = clamp(n.social + v.social); return { ok: true, text: v.text }
}
/** Where each job is done. */
export const WORKPLACE: Partial<Record<Job, string>> = { cafe: 'cafe', shop: 'store', college: 'school', office: 'hall' }

// ---- people
export type Talk = 'chat' | 'joke' | 'gift' | 'play' | 'flirt' | 'date'
export const TALKS: Record<Talk, { label: string; friend: number; heart: number; cost: number }> = {
  chat: { label: 'Chat', friend: 6, heart: 1, cost: 0 }, joke: { label: 'Tell a joke', friend: 8, heart: 1, cost: 0 }, gift: { label: 'Give a snack', friend: 14, heart: 4, cost: 200 },
  play: { label: 'Play together', friend: 9, heart: 0, cost: 0 }, flirt: { label: 'Flirt', friend: 2, heart: 9, cost: 0 }, date: { label: 'Go on a date', friend: 8, heart: 20, cost: 600 },
}
/** Romance is only ever between two adults who are not family, and with one partner at a time. */
export function canRomance(s: Life, id: string) { const p = s.people[id], b = bond(s, id), mine = partnerOf(s); return id !== s.me && !p.past && p.age >= ADULT && me(s).age >= ADULT && (b.stage !== 'none' || !p.family) && (!mine || mine === id) }
export function talks(s: Life, id: string): Talk[] {
  const p = s.people[id], b = bond(s, id); if (p.age < ADULT) return p.age < 3 ? ['play'] : ['chat', 'joke', 'play', 'gift']
  const t: Talk[] = ['chat', 'joke', 'gift']; if (canRomance(s, id) && b.friend >= 25) t.push('flirt'); if (b.stage !== 'none') t.push('date'); return t
}
export function talk(s: Life, id: string, k: Talk): { ok: boolean; text: string } {
  const b = bond(s, id), t = TALKS[k]
  if (!talks(s, id).includes(k)) return { ok: false, text: 'Not yet.' }
  if (b.today >= MAX_TALKS) return { ok: false, text: `${s.people[id].name} has had a full day. Try again tomorrow.` }
  if (s.money < t.cost) return { ok: false, text: `You need ₱${t.cost}.` }
  if (s.needs.energy < 3) return { ok: false, text: 'You are too tired. Take a nap first.' }
  s.money -= t.cost; s.needs.energy -= 3; b.today++
  const m = lift(s) * (has(s, 'cheerful') ? 1.2 : 1); b.friend = clamp(b.friend + t.friend * m); if (canRomance(s, id)) b.heart = clamp(b.heart + t.heart * lift(s) * (has(s, 'romantic') ? 1.3 : 1))
  s.needs.social = clamp(s.needs.social + 10); s.needs.fun = clamp(s.needs.fun + (k === 'joke' || k === 'play' || k === 'date' ? 10 : 3))
  return { ok: true, text: '' }
}
/** The next step in a love story, if they are ready for it. */
export function nextStep(s: Life, id: string): { to: Stage; label: string; need: number; cost: number } | null {
  if (!canRomance(s, id)) return null; const b = bond(s, id)
  if (b.stage === 'none') return b.friend >= 25 ? { to: 'dating', label: 'Ask to be together', need: 30, cost: 0 } : null
  if (b.stage === 'dating') return { to: 'engaged', label: 'Propose with a ring', need: 65, cost: 1500 }
  return null
}
export function step(s: Life, id: string): string {
  const n = nextStep(s, id); if (!n) return ''; const b = bond(s, id), p = s.people[id]
  if (b.heart < n.need) return `${p.name} is not ready yet. Love needs to reach ${n.need}.`
  if (s.money < n.cost) return `The ring costs ₱${n.cost.toLocaleString()}.`
  s.money -= n.cost; b.stage = n.to; return n.to === 'dating' ? `${p.name} said yes! You are together.` : `${p.name} said yes! Time to plan a wedding.`
}
export function breakUp(s: Life, id: string) { const b = bond(s, id); if (b.stage === 'dating' || b.stage === 'engaged') { b.stage = 'none'; b.heart = 10; b.friend = Math.max(20, b.friend - 25) } }
export function wed(s: Life, id: string, venue: number): string {
  const b = bond(s, id), v = VENUES[venue]; if (b.stage !== 'engaged') return 'You are not engaged.'; if (s.money < v.price) return `The ${v.name.toLowerCase()} costs ₱${v.price.toLocaleString()}.`
  s.money -= v.price; b.stage = 'married'; b.friend = b.heart = 100; const p = s.people[id]; p.home = p.family = true; p.partner = s.me; me(s).partner = id; s.needs.fun = s.needs.social = 100; return ''
}
export function planBaby(s: Life, adopted: boolean): string {
  const id = partnerOf(s); if (!id || s.bonds[id].stage !== 'married') return 'Get married first.'; if (s.due) return 'A child is already on the way.'
  if (!s.items.some(i => i.kind === 'crib')) return 'You need a crib in your home first.'; if (children(s).filter(c => c.home).length >= 4) return 'Your home is full.'
  if (!adopted && (me(s).age > 48 || s.people[id].age > 48)) return 'You could adopt a child instead.'
  s.due = { year: s.year + 1, adopted }; return ''
}
const mix = (a: string, b: string, t: number) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')
const CHILD = { build: 1, beard: 'none', makeup: 'none', hat: 'none', glasses: 'none', jewel: 'none', layer: 'none', shoes: 'sneakers' } as const
/** A child's looks come from both parents. */
export function blend(s: { seed: number }, a: Look, b: Look): Look {
  const p = <K extends keyof Look>(k: K): Look[K] => (rnd(s) < 0.5 ? a : b)[k], near = (k: 'nose' | 'lips' | 'jaw' | 'eyeSize' | 'wide' | 'gap' | 'height') => { const t = rnd(s); return a[k] * t + b[k] * (1 - t) }, r = randomLook(s)
  return { ...r, skin: mix(a.skin, b.skin, 0.3 + rnd(s) * 0.4), hair: p('hair'), eyes: p('eyes'), nose: near('nose'), lips: near('lips'), jaw: near('jaw'), eyeShape: p('eyeShape'), eyeSize: near('eyeSize'), wide: near('wide'), gap: near('gap'), height: near('height'), streak: 'none', brow: p('brow'), mark: p('mark'), ...CHILD }
}
function birth(s: Life) {
  const id = partnerOf(s) ?? s.me, adopted = s.due!.adopted, a = me(s), b = s.people[id]; delete s.due
  const inherit: Trait[] = [pick(s, a.traits)]; const other = b.traits.filter(t => t !== inherit[0]); inherit.push(other.length ? pick(s, other) : pick(s, keys(TRAITS).filter(t => t !== inherit[0])))
  const c = add(s, { age: 0, look: adopted ? { ...randomLook(s), ...CHILD } : blend(s, a.look, b.look), traits: inherit, family: true, parents: [s.me, id], home: true, gen: s.gen + 1 }); s.news.unshift(`baby:${c.id}`)
}

// ---- the next generation
export const heirs = (s: Life) => children(s).filter(c => c.age >= ADULT && !c.past)
export function godchild(s: Life): Person { return add(s, { age: ADULT, family: true, parents: [s.me], gen: s.gen + 1, home: true }) }
export function passOn(s: Life, id: string, now: number) {
  const old = me(s), h = s.people[id]; if (!heirs(s).some(p => p.id === id)) return
  for (const p of Object.values(s.people)) { if (p.home && p.id !== id) p.home = false; if (!p.family) p.past = true; if (p.gen < old.gen) p.past = true }
  h.home = true; s.me = id; s.gen = h.gen; s.bonds = {}; delete s.due; s.job = 'cafe'; s.level = 1; s.shifts = 0; s.study = 0; s.degree = false; s.shopAt = now; s.needs = { energy: 90, food: 80, fun: 70, social: 60 }
  for (const p of Object.values(s.people)) if (!p.past && p.id !== id) bond(s, p.id)
  newNeighbours(s); s.next = 'visit'; drawEvent(s)
}

// ---- home
export const size = (s: Life) => HOMES[s.tier].size
export const foot = (kind: string, r: number) => { const i = ITEMS[kind]; return r % 2 ? { w: i.d, d: i.w } : { w: i.w, d: i.d } }
export function fits(s: Life, kind: string, x: number, z: number, r: number, uid = -1) {
  const f = foot(kind, r), n = size(s), flat = !!ITEMS[kind].flat; if (x < 0 || z < 0 || x + f.w > n || z + f.d > n) return false
  if (!flat && x + f.w > n - 1 && z === 0) return false // keep the doorway clear
  return s.items.every(o => { if (o.uid === uid || !!ITEMS[o.kind].flat !== flat) return true; const g = foot(o.kind, o.r); return x + f.w <= o.x || o.x + g.w <= x || z + f.d <= o.z || o.z + g.d <= z })
}
export function place(s: Life, kind: string): Placed | null {
  if (!s.stored[kind]) return null
  for (const r of [0, 1]) for (let z = 0; z < size(s); z++) for (let x = 0; x < size(s); x++) if (fits(s, kind, x, z, r)) { const p = { uid: s.nextId++, kind, x, z, r }; s.items.push(p); if (!--s.stored[kind]) delete s.stored[kind]; return p }
  return null
}
export function store(s: Life, uid: number) { const i = s.items.findIndex(o => o.uid === uid); if (i < 0) return; const [o] = s.items.splice(i, 1); s.stored[o.kind] = (s.stored[o.kind] ?? 0) + 1 }
export function sell(s: Life, kind: string) { if (!s.stored[kind]) return; if (!--s.stored[kind]) delete s.stored[kind]; s.money += Math.round(ITEMS[kind].price / 2) }
export function buy(s: Life, kind: string) { const i = ITEMS[kind]; if (s.money < i.price || !stock(s).includes(kind)) return false; s.money -= i.price; s.stored[kind] = (s.stored[kind] ?? 0) + 1; if (!s.owned.includes(kind)) s.owned.push(kind); return true }
/** The basics are always on sale. Five other pieces and one rare piece change every day. */
export function stock(s: Life): string[] {
  const q = { seed: [...s.day].reduce((n, c) => Math.imul(n, 31) + c.charCodeAt(0) | 0, 7) }, month = +s.day.slice(5, 7), all = Object.keys(ITEMS)
  const draw = (a: string[], n: number) => { const o: string[] = []; a = [...a]; while (o.length < n && a.length) o.push(a.splice(Math.floor(rnd(q) * a.length), 1)[0]); return o }
  return [...all.filter(k => ITEMS[k].months?.includes(month)), ...draw(all.filter(k => ITEMS[k].rare), 1), ...draw(all.filter(k => !ITEMS[k].rare && !ITEMS[k].always && !ITEMS[k].months), 5), ...all.filter(k => ITEMS[k].always)]
}
export function moveUp(s: Life) { const h = HOMES[s.tier + 1]; if (!h || s.money < h.price) return false; s.money -= h.price; s.tier++; return true }

// ---- goals
export const GOALS: { text: string; pay: number; done: (s: Life) => boolean }[] = [
  { text: 'Finish a work shift or class', pay: 300, done: s => s.shifts > 0 || s.study > 0 || s.level > 1 || s.degree },
  { text: 'Buy a new piece of furniture', pay: 400, done: s => s.owned.length > 3 },
  { text: 'Make a friend (friendship 25)', pay: 500, done: s => Object.values(s.bonds).some(b => b.friend >= 25) },
  { text: 'Start dating someone', pay: 1500, done: s => !!partnerOf(s) || !!me(s).partner },
  { text: 'Reach home charm 25', pay: 1500, done: s => charm(s) >= 25 },
  { text: 'Get engaged', pay: 3000, done: s => ['engaged', 'married'].includes(s.bonds[partnerOf(s) ?? '']?.stage) || !!me(s).partner },
  { text: 'Hold your wedding', pay: 4000, done: s => !!me(s).partner },
  { text: 'Welcome a child', pay: 4000, done: s => children(s).length > 0 || s.gen > 1 },
  { text: 'Move to an apartment', pay: 3000, done: s => s.tier >= 1 },
  { text: 'Own a rare piece', pay: 3000, done: s => s.owned.some(k => ITEMS[k].rare) },
  { text: 'Move to a house', pay: 8000, done: s => s.tier >= 2 },
  { text: 'Start the next generation', pay: 10000, done: s => s.gen > 1 },
]
export function checkGoal(s: Life): string { const g = GOALS[s.goal]; if (!g?.done(s)) return ''; s.goal++; s.money += g.pay; return `Goal done: ${g.text}. +₱${g.pay.toLocaleString()}` }

import { all, both } from './i18n'
import type { CharId, Expr, ItemId, Order, State, UpId } from './types'

// ---------- script language ----------
export type Op =
  | { t: 'say'; who: CharId; ex: Expr; text: string }
  | { t: 'me'; text: string }
  | { t: 'narr'; text: string }
  | { t: 'clue' | 'set' | 'rumor'; id: string }
  | { t: 'heart'; who: CharId; n: number }
  | { t: 'money'; n: number }
  | { t: 'utang'; who: CharId; n: number }
  | { t: 'order'; order: Order }
  | { t: 'fx'; name: string }
  | { t: 'menu'; hub: number; next: string; opts: Opt[] }
  | { t: 'back' } | { t: 'end' }
  | { t: 'goto'; to: string }
  | { t: 'if'; cond: string; to: string }
export interface Opt { label: string; cond: string; to: string; kind: '' | 'share' | 'press' }
export interface Scene { id: string; who: CharId; ops: Op[]; labels: Record<string, number> }

const CHARS = new Set(['bebang', 'tonyo', 'lovely', 'marivic', 'jepoy', 'kap', 'buknoy', 'sir', 'lola', 'mira', 'tala', 'bea', 'dani', 'tao'])
const EXPR = new Set(['normal', 'happy', 'worried', 'angry', 'sly', 'sad', 'shock'])

export function parseScene(id: string, who: CharId, src: string): Scene {
  const ops: Op[] = [], labels: Record<string, number> = {}
  let menu: Extract<Op, { t: 'menu' }> | null = null
  const bad = (l: string, why: string): never => { throw new Error(`${id}: ${why}: "${l}"`) }
  for (const raw of src.split('\n')) {
    const l = raw.trim()
    if (!l || l.startsWith('//')) continue
    if (l.startsWith('*')) {
      if (!menu) bad(l, 'option outside a menu')
      const m = /^\*([!$]?)\s+(.*?)(?:\s+\|\s+(.*?))?\s+->\s+(\w+)$/.exec(l) ?? bad(l, 'bad option')
      menu!.opts.push({ kind: m[1] === '$' ? 'share' : m[1] === '!' ? 'press' : '', label: both(m[2]), cond: m[3] ?? '', to: m[4] })
      continue
    }
    menu = null
    let m: RegExpExecArray | null
    if ((m = /^:(\w+)$/.exec(l))) { if (m[1] in labels) bad(l, 'label twice'); labels[m[1]] = ops.length }
    else if ((m = /^me: (.+)$/.exec(l))) ops.push({ t: 'me', text: both(m[1]) })
    else if ((m = /^-- (.+)$/.exec(l))) ops.push({ t: 'narr', text: both(m[1]) })
    else if ((m = /^(\w+)(?:\/(\w+))?: (.+)$/.exec(l))) {
      if (!CHARS.has(m[1]) || (m[2] && !EXPR.has(m[2]))) bad(l, 'unknown speaker')
      ops.push({ t: 'say', who: m[1] as CharId, ex: (m[2] ?? 'normal') as Expr, text: both(m[3]) })
    }
    else if ((m = /^\+(clue|set|rumor) (\w+)$/.exec(l))) ops.push({ t: m[1] as 'clue', id: m[2] })
    else if ((m = /^\+heart (\w+) (-?\d+)$/.exec(l))) ops.push({ t: 'heart', who: m[1] as CharId, n: +m[2] })
    else if ((m = /^\+money (-?\d+)$/.exec(l))) ops.push({ t: 'money', n: +m[1] })
    else if ((m = /^\+utang (\w+) (\d+)$/.exec(l))) ops.push({ t: 'utang', who: m[1] as CharId, n: +m[2] })
    else if ((m = /^\+fx (\w+)$/.exec(l))) ops.push({ t: 'fx', name: m[1] })
    else if ((m = /^order (.+?) pay (\d+) \| (.+)$/.exec(l))) {
      const items = m[1].split(' ').map(p => { const [i, n] = p.split(':'); if (!(i in PRICE)) bad(l, 'unknown item'); return { id: i as ItemId, n: +(n ?? 1) } })
      const o = { items, pay: +m[2], say: both(m[3]) }
      if (o.pay < total(o)) bad(l, `pays ${o.pay} for ${total(o)}`)
      ops.push({ t: 'order', order: o })
    }
    else if ((m = /^ask (\d+) -> (\w+)$/.exec(l))) { menu = { t: 'menu', hub: +m[1], next: m[2], opts: [] }; ops.push(menu) }
    else if (l === 'choice') { menu = { t: 'menu', hub: 0, next: '', opts: [] }; ops.push(menu) }
    else if ((m = /^goto (\w+)$/.exec(l))) ops.push({ t: 'goto', to: m[1] })
    else if ((m = /^if (.+) -> (\w+)$/.exec(l))) ops.push({ t: 'if', cond: m[1], to: m[2] })
    else if (l === 'back') ops.push({ t: 'back' })
    else if (l === 'end') ops.push({ t: 'end' })
    else bad(l, 'cannot read')
  }
  for (const o of ops) {
    const need = o.t === 'goto' || o.t === 'if' ? [o.to] : o.t === 'menu' ? [...o.opts.map(x => x.to), ...(o.next ? [o.next] : [])] : []
    for (const n of need) if (!(n in labels)) throw new Error(`${id}: no label ${n}`)
  }
  return { id, who, ops, labels }
}

// ---------- shop ----------
export const PRICE: Record<ItemId, number> = { kape: 10, pandesal: 3, itlog: 9, bigas: 52, sardinas: 28, pancit: 18, toyo: 14, chichirya: 11, kendi: 1, softdrink: 20, shampoo: 8, sabon: 12, kandila: 7, load: 50, icecandy: 6 }
export const total = (o: { items: { id: ItemId; n: number }[] }) => o.items.reduce((s, i) => s + PRICE[i.id] * i.n, 0)
export const GAMOT = 65
export const UPS: Record<UpId, { name: string; price: number; text: string }> = all({
  bangko: { name: 'Bangko sa labas || A bench outside', price: 160, text: 'May mauupuan, may makukuwento. +1 tanong kapag limitado ang tanong. || A place to sit is a place to talk. +1 question when questions are limited.' },
  radyo: { name: 'Lumang radyo || An old radio', price: 110, text: 'Mas masaya ang namimili. Doble ang tip. || Happier customers. Double tips.' },
  fan: { name: 'Bentilador || An electric fan', price: 90, text: 'Hindi mainit ang ulo ng nakapila. Mas mahaba ang oras para sa tip. || Cooler heads in line. More time to earn a tip.' },
  icebox: { name: 'Ice candy', price: 130, text: 'Bagong paninda. May dagdag na bibili araw-araw. || Something new to sell. More orders every day.' },
  estante: { name: 'Mas malaking estante || Bigger shelves', price: 80, text: 'Mas maraming kasya sa bawat paninda. || Room for one more pack of everything.' },
  lalagyan: { name: 'Lalagyan ng tinapay || A bread box', price: 60, text: 'Hindi na nasasayang ang pandesal sa gabi. || Pandesal stays fresh overnight.' },
  parol: { name: 'Mga ilaw ng pista || Fiesta lights', price: 60, text: 'Pampaganda lang. Pero ang ganda, e. || Only for looks. But what looks.' },
})

// ---------- state ----------
export const newDay = (): State['today'] => ({ sales: 0, tips: 0, utang: 0, bayad: 0, run: 0, tab: 0, miss: 0, perfect: 0, best: 0 })
export function newState(name: string, seed = Math.floor(Math.random() * 1e9), no: 1 | 2 | 3 | 4 = 1, flags: string[] = []): State {
  return {
    v: 1, case: no, name: name.trim().slice(0, 14) || 'Apo', seed, day: 1, step: 0, phase: 'day', money: 150, clues: [], insights: [], flags: [...flags], heart: {}, rumors: [], ups: [], utang: [], suspects: [], visited: '', ending: '',
    stats: { served: 0, perfect: 0, streak: 0, best: 0, asked: 0, shared: 0, utang: 0, tries: 0 },
    today: newDay(),
  }
}
export const has = (a: string[], x: string) => a.includes(x)
export const add = (a: string[], x: string) => { if (!a.includes(x)) { a.push(x); return true } return false }
export const heart = (s: State, c: CharId) => s.heart[c] ?? 2

export function test(cond: string, s: State): boolean {
  if (!cond) return true
  return cond.split('&').every(part => {
    let p = part.trim(), neg = false
    if (p.startsWith('!')) { neg = true; p = p.slice(1) }
    const [k, v] = p.split(':')
    let r: boolean
    if (k === 'clue') r = has(s.clues, v)
    else if (k === 'ins') r = has(s.insights, v)
    else if (k === 'flag') r = has(s.flags, v)
    else if (k === 'rumor') r = has(s.rumors, v)
    else if (k === 'up') r = has(s.ups, v)
    else if (k === 'core') r = coreCount(s) >= +v
    else if (k === 'money') r = s.money >= +v
    else if (k === 'heart') { const m = /^(\w+)>=(\d)$/.exec(v)!; r = heart(s, m[1] as CharId) >= +m[2] }
    else throw new Error('bad condition ' + part)
    return neg ? !r : r
  })
}

/** How many of the insights that point to what really happened. Core ones are registered by the cases. */
export const CORE = new Set<string>()
export const coreCount = (s: State) => s.insights.filter(i => CORE.has(i)).length

// ---------- running a scene ----------
export interface OrderResult { perfect: boolean; tip: number; lost: number; /** what was really sold, when something was sold out */ got?: Order }
export interface IO {
  say(who: CharId, ex: Expr, text: string): Promise<void>
  me(text: string): Promise<void>
  narr(text: string): Promise<void>
  choose(opts: Opt[], left: number): Promise<number>
  order(o: Order): Promise<OrderResult>
  clue(id: string): Promise<void>
  heart(who: CharId, n: number): void
  money(n: number): void
  fx(name: string): Promise<void>
  soldOut?(who: CharId): Promise<void>
}

const DONE = both('Wala na po. Salamat! || That’s all. Thank you!')

/** Text goes to the screen untranslated and with {me} still in it, so it can follow a change of language. */
export async function runScene(sc: Scene, s: State, io: IO): Promise<void> {
  let i = 0, guard = 0, cross = 0
  let hub: { at: number; left: number; used: Set<number> } | null = null
  while (i < sc.ops.length) {
    if (++guard > 2000) throw new Error(sc.id + ': loops forever')
    const o = sc.ops[i]
    switch (o.t) {
      case 'say': await io.say(o.who, o.ex, o.text); break
      case 'me': await io.me(o.text); break
      case 'narr': await io.narr(o.text); break
      case 'clue': if (add(s.clues, o.id)) await io.clue(o.id); break
      case 'set': add(s.flags, o.id); break
      case 'rumor': if (add(s.rumors, o.id)) s.stats.shared++; break
      case 'heart': s.heart[o.who] = Math.max(0, Math.min(5, heart(s, o.who) + o.n)); io.heart(o.who, o.n); break
      case 'money': s.money += o.n; if (o.n > 0) s.today.bayad += o.n; io.money(o.n); break
      case 'utang': s.utang.push({ who: o.who, amt: o.n, day: s.day }); s.today.utang += o.n; s.stats.utang++; break
      case 'fx': await io.fx(o.name); break
      case 'order': {
        const r = await io.order(o.order); applyOrder(s, o.order, r)
        // Sold out: the neighbor gets it at the mini-mart and comes back. Less trust, and less time for questions.
        if (r.got) { cross = 1; s.heart[sc.who] = Math.max(0, heart(s, sc.who) - 1); io.heart(sc.who, -1); await io.soldOut?.(sc.who) }
        break
      }
      case 'menu': {
        if (o.hub) {
          if (!hub || hub.at !== i) hub = { at: i, left: Math.max(1, o.hub + (has(s.ups, 'bangko') ? 1 : 0) - cross), used: new Set() }
          const live = o.opts.map((op, n) => ({ op, n })).filter(x => !hub!.used.has(x.n) && test(x.op.cond, s))
          if (!live.length || hub.left <= 0) { i = sc.labels[o.next]; hub = null; continue }
          const pick = await io.choose([...live.map(x => x.op), { label: DONE, cond: '', to: o.next, kind: '' }], hub.left)
          if (pick >= live.length) { i = sc.labels[o.next]; hub = null; continue }
          hub.used.add(live[pick].n); hub.left--; s.stats.asked++
          i = sc.labels[live[pick].op.to]; continue
        }
        const live = o.opts.filter(op => test(op.cond, s))
        if (!live.length) throw new Error(sc.id + ': menu with nothing to choose')
        i = sc.labels[live[await io.choose(live, 0)].to]; continue
      }
      case 'back': if (!hub) throw new Error(sc.id + ': back without a hub'); i = hub.at; continue
      case 'goto': i = sc.labels[o.to]; continue
      case 'if': if (test(o.cond, s)) { i = sc.labels[o.to]; continue } break
      case 'end': return
    }
    i++
  }
}

export function applyOrder(s: State, o: Order, r: OrderResult) {
  const sold = r.got ?? o, t = total(sold)
  if (s.stock) for (const i of sold.items) s.stock[i.id] = Math.max(0, (s.stock[i.id] ?? 0) - i.n)
  s.fame = Math.max(0, Math.min(100, (s.fame ?? 50) + (r.got ? (sold.items.length ? -6 : -12) : r.perfect ? 3 : 1)))
  if (r.got) s.today.miss++
  if (!sold.items.length) { s.stats.streak = 0; return }
  s.money += t + r.tip - r.lost
  s.today.sales += t; s.today.tips += r.tip - r.lost
  s.stats.served++
  if (r.perfect) { s.stats.perfect++; s.stats.streak++; s.stats.best = Math.max(s.stats.best, s.stats.streak); s.today.perfect++; s.today.best = Math.max(s.today.best, Math.min(s.stats.streak, s.today.perfect)) } else s.stats.streak = 0
}

export function closeDay(s: State) {
  const gamot = s.money >= GAMOT ? GAMOT : 0
  s.money -= gamot
  if (!gamot) add(s.flags, 'walang_gamot')
  return { ...s.today, gamot }
}

/** Small seeded random so a day's extra customers stay the same after a reload. */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

import { closeDay, newDay, PRICE, total } from './engine'
import { all, both, t as tr } from './i18n'
import { extra } from './story/extras'
import { caseOf } from './story/cases'
import type { ItemId, Order, State } from './types'

/** How many come in one pack from the market. */
export const PACK: Record<ItemId, number> = { kape: 6, pandesal: 10, itlog: 6, bigas: 2, sardinas: 3, pancit: 4, toyo: 3, chichirya: 4, kendi: 12, softdrink: 4, shampoo: 6, sabon: 3, kandila: 4, load: 2, icecandy: 8 }
const IDS = Object.keys(PACK) as ItemId[]
/** Market prices are 55% of what the store charges. */
export const packCost = (id: ItemId) => Math.round(PRICE[id] * PACK[id] * 0.55)
export const capOf = (s: State, id: ItemId) => PACK[id] * (s.ups.includes('estante') ? 4 : 3)
export const have = (s: State, id: ItemId) => s.stock?.[id] ?? 0
export const sells = (s: State, id: ItemId) => id !== 'icecandy' || s.ups.includes('icebox')
export const isLow = (n: number, id: ItemId) => n <= PACK[id] / 3

/** The day's customers. A good name brings one more stranger, a bad one loses one. */
export function queueOf(s: State, day = s.day): string[] {
  const q = [...caseOf(s).days[day - 1].queue], d = s.draw ?? 0
  if (d > 0) q.splice(q.length - 1, 0, 'x')
  if (d < 0 && q.includes('x')) q.splice(q.lastIndexOf('x'), 1)
  return q
}
/** What a day's customers will ask for, and how many of them. */
export function needs(s: State, day: number) {
  const n: Partial<Record<ItemId, number>> = {}, who: Partial<Record<ItemId, number>> = {}, at = { ...s, day }
  queueOf(s, day).forEach((q, i) => { for (const o of q === 'x' ? [extra(at, i).order] : caseOf(s).scenes[q].ops.flatMap(o => o.t === 'order' ? [o.order] : [])) for (const x of o.items) { n[x.id] = (n[x.id] ?? 0) + x.n; who[x.id] = (who[x.id] ?? 0) + 1 } })
  return { n, who }
}
/** The four things most people will want tomorrow: Lola's note. */
export function wanted(s: State, day: number): ItemId[] { const { n, who } = needs(s, day); return (Object.keys(n) as ItemId[]).sort((a, b) => who[b]! - who[a]! || n[b]! / PACK[b] - n[a]! / PACK[a]).slice(0, 4) }

/** Fills in what older saves do not have. The shelves always hold enough for the day the player starts on. */
export function setUp(s: State): State {
  s.today = { ...newDay(), ...s.today }; s.fame ??= 50; s.tabs ??= []; s.draw ??= 0
  if (!s.stock) { const n = needs(s, s.day).n; s.stock = {}; for (const id of IDS) if (sells(s, id)) s.stock[id] = Math.max(Math.ceil(PACK[id] / 2), (n[id] ?? 0) + 1) }
  return s
}

// ---------- sold out ----------
export const shortOf = (s: State, o: Order) => o.items.map(i => ({ id: i.id, n: i.n - have(s, i.id) })).filter(i => i.n > 0)
/** The mini-mart charges half more than the store does. */
export const runCost = (short: Order['items']) => Math.ceil(total({ items: short }) * 1.5)
export function run(s: State, short: Order['items']) { const c = runCost(short); s.money -= c; s.today.run += c; for (const i of short) s.stock![i.id] = have(s, i.id) + i.n }
export const left = (s: State, o: Order): Order => ({ ...o, say: '', items: o.items.map(i => ({ id: i.id, n: Math.min(i.n, have(s, i.id)) })).filter(i => i.n > 0) })

// ---------- the store's good name ----------
export const fame = (s: State, n: number) => { s.fame = Math.max(0, Math.min(100, (s.fame ?? 50) + n)) }
export const stars = (s: State) => Math.max(1, Math.ceil((s.fame ?? 50) / 20))

// ---------- a goal for the day ----------
const GOALS: { text: string; now: (s: State) => number; need: number }[] = all([
  { text: 'Apat na bentang mabilis at eksakto || Make 4 quick and exact sales', now: (s: State) => s.today.perfect, need: 4 },
  { text: 'Tatlong sunod na walang mali || Get 3 perfect sales in a row', now: (s: State) => s.today.best, need: 3 },
  { text: 'Umabot sa ₱200 ang benta || Sell ₱200 worth', now: (s: State) => s.today.sales, need: 200 },
])
const FULL = { text: both('Walang uuwi nang kulang ang nabili || Never run out of what people want'), now: (s: State) => s.today.miss ? 0 : 1, need: 1 }
export const PRIZE = 25
/** No goal on the last day: nobody counts the cash box that night. */
export const goalOf = (s: State) => s.day >= caseOf(s).days.length ? null : (s.seed + s.day) % 4 === 0 && s.day > 1 ? FULL : GOALS[(s.seed + s.day) % 3]
export const goalDone = (s: State) => { const g = goalOf(s); return !!g && g.now(s) >= g.need }

// ---------- closing time ----------
export function settle(s: State) {
  const goal = goalDone(s) ? PRIZE : 0; s.money += goal
  const due = (s.tabs ?? []).filter(t => t.day < s.day), paid = due.filter(t => t.pays).reduce((a, t) => a + t.amt, 0), lost = due.filter(t => !t.pays).reduce((a, t) => a + t.amt, 0)
  s.tabs = (s.tabs ?? []).filter(t => t.day >= s.day); s.money += paid
  const stale = s.ups.includes('lalagyan') ? 0 : have(s, 'pandesal'); if (s.stock && stale) s.stock.pandesal = 0
  s.draw = (s.fame ?? 50) >= 65 ? 1 : (s.fame ?? 50) < 30 ? -1 : 0
  const r = closeDay(s), poor = s.money < 40 && IDS.reduce((a, id) => a + have(s, id) * PRICE[id], 0) < 60
  if (poor && s.stock) for (const id of ['kape', 'pandesal', 'kendi'] as ItemId[]) s.stock[id] = have(s, id) + PACK[id]
  return { ...r, goal, paid, lost, stale, gift: poor }
}
/** Buys packs, if there is money and room. */
export function restock(s: State, id: ItemId, packs = 1): boolean {
  if (s.money < packCost(id) * packs || have(s, id) + PACK[id] * packs > capOf(s, id)) return false
  s.money -= packCost(id) * packs; s.stock![id] = have(s, id) + PACK[id] * packs; return true
}
export const listOf = (ids: ItemId[], names: Record<ItemId, string>) => { const p = ids.map(i => i === 'chichirya' ? names[i] : tr(names[i]).toLowerCase()); return p.length > 1 ? p.slice(0, -1).join(', ') + tr(' at ', ' and ') + p.at(-1) : p[0] ?? '' }

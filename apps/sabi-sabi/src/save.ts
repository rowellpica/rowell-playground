import { newDay, newState, UPS } from './engine'
import { queueOf, setUp } from './stock'
import { ENDING_IDS, type EndingId } from './story/case'
import { CASES, CLUES, INSIGHTS } from './story/cases'
import { PEOPLE } from './story/people'
import type { State } from './types'

/*
 * Progress must survive every update. The rules:
 * - A case keeps its number for ever. Clues, connections, scenes, endings and upgrades keep their ids (test/released.json checks this).
 *   If an id really must change, add it to RENAMED.
 * - To change the shape of the saved file, raise FORMAT and add a step to STEPS. Never edit an old step.
 * - Anything this version does not understand is kept, not deleted.
 */
export const FORMAT = 2
export interface Options { speed?: number; lang?: 'en' | 'fil'; sound?: boolean; music?: boolean }
export interface Doc {
  format: number
  /** goes up with every save, so the newest of two copies is known without trusting the clock */
  n: number
  /** one game in progress for each case, by case number */
  runs: Record<string, State>
  /** where "Replay from Thursday" starts */
  points: Record<string, State>
  endings: Record<string, string[]>
  opts: Options; pick: number; name: string
}
/** Old id -> new id, for clues, connections and upgrades that had to be renamed after a release. */
export const RENAMED: Record<string, string> = {}

const KEY = 'sabi-sabi:progress', ASIDE = 'sabi-sabi:aside'
type Json = Record<string, any>
const obj = (x: unknown): x is Json => !!x && typeof x === 'object' && !Array.isArray(x)
const objs = (x: unknown): Json => obj(x) ? x : {}
const read = (k: string): unknown => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') } catch { return null } }
const raw = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }

/** Format 1 (versions 1.0 to 1.3) was several separate keys and a single game in progress. */
function format1(): Json | null {
  const save = read('sabi-sabi:save'), seen = read('sabi-sabi:endings'), opts = read('sabi-sabi:opts'), pick = read('sabi-sabi:case')
  const d: Json = { format: 1, n: 0, save, seen, opts, pick, fri: {} }
  try { for (let i = 0; i < localStorage.length; i++) { const m = /^sabi-sabi:friday(\d*)$/.exec(localStorage.key(i)!); if (m) d.fri[m[1] || '1'] = read(m[0]) } } catch { /* no storage */ }
  return save || seen || opts || pick || Object.keys(d.fri).length ? d : null
}
/** STEPS[n] turns format n into format n + 1. */
const STEPS: Record<number, (d: Json) => Json> = {
  1: d => {
    const endings: Record<string, string[]> = {}
    for (const e of Array.isArray(d.seen) ? d.seen : []) { const m = /^(?:(\d+):)?(\w+)$/.exec(String(e)); if (m) (endings[m[1] ?? '1'] ??= []).push(m[2]) }
    const points: Json = {}; for (const [k, v] of Object.entries(objs(d.fri))) if (obj(v)) points[k] = v
    return { format: 2, n: 1, runs: obj(d.save) ? { [d.save.case ?? 1]: d.save } : {}, points, endings, opts: objs(d.opts), pick: +d.pick || 1, name: obj(d.save) ? String(d.save.name ?? '') : '' }
  },
}
/** Brings any older copy up to date. A copy from a newer app keeps its extra parts. */
export function upgrade(d: unknown): Doc | null {
  if (!obj(d) || !(d.format >= 1)) return null
  let x: Json = d; while (x.format < FORMAT) x = STEPS[x.format](x)
  return { ...x, format: x.format, n: +x.n || 0, runs: objs(x.runs), points: objs(x.points), endings: objs(x.endings), opts: objs(x.opts), pick: +x.pick || 1, name: String(x.name ?? '') }
}

export let doc: Doc = blank()
function blank(): Doc { return { format: FORMAT, n: 0, runs: {}, points: {}, endings: {}, opts: {}, pick: 1, name: '' } }
/** The phone app also keeps a copy in its own files. See native.ts. */
let mirror: (text: string) => void = () => {}

/** Finds the player's progress: the newest good copy wins. copies are the texts of the phone app's own files. */
export function open(copies: (string | null)[] = [], toFile: (text: string) => void = () => {}) {
  mirror = toFile
  const parse = (t: string | null) => { try { return upgrade(JSON.parse(t ?? 'null')) } catch { return null } }
  const here = raw(KEY), all = [parse(here), ...copies.map(parse)].filter(d => d !== null)
  if (here && !parse(here)) try { localStorage.setItem(ASIDE, here) } catch { /* full */ } // unreadable: keep it where it can be looked at
  const best = all.sort((a, b) => b.n - a.n)[0]
  doc = best ?? upgrade(format1()) ?? blank()
  if (best || doc.n) persist() // so both places hold it. The old keys stay where they are.
}
export function persist() {
  doc.n++; const text = JSON.stringify(doc)
  try { localStorage.setItem(KEY, text) } catch { /* private window: the game still runs */ }
  mirror(text)
}

// ---------- the game in progress ----------
/** A copy, so that saving a setting in the middle of a talk never saves half a talk. */
const copy = (s: State): State => JSON.parse(JSON.stringify(s))
export function putRun(s: State) { s.todo = s.phase === 'day' ? queueOf(s).slice(s.step) : undefined; const no = s.case ?? 1; doc.runs[no] = copy(s); doc.pick = no; doc.name = s.name; persist() }
export function dropRun(no: number) { delete doc.runs[no]; persist() }
export function putPoint(s: State) { doc.points[s.case ?? 1] = copy(s); persist() }
export const getRun = (no: number) => repair(doc.runs[no])
export const getPoint = (no: number) => repair(doc.points[no])

export const seen = (no: number): EndingId[] => ENDING_IDS.filter(e => (Array.isArray(doc.endings[no]) ? doc.endings[no] : []).includes(e))
export function sawEnding(no: number, e: EndingId) { const l = Array.isArray(doc.endings[no]) ? doc.endings[no] : doc.endings[no] = []; if (!l.includes(e)) { l.push(e); persist() } }

const list = (x: unknown, ok: (k: string) => boolean) => [...new Set((Array.isArray(x) ? x : []).map(k => RENAMED[k] ?? k))].filter(k => typeof k === 'string' && ok(k))
/** Makes a game from any earlier version playable in this one, or returns null if this version does not have that case. */
export function repair(old: unknown): State | null {
  if (!obj(old)) return null
  const c = CASES.find(c => c.no === (old.case ?? 1)); if (!c) return null
  const base = newState(String(old.name ?? ''), +old.seed || 1, c.no, c.flags), known = (k: string) => k in PEOPLE
  const s = { ...base, ...JSON.parse(JSON.stringify(old)), case: c.no, stats: { ...base.stats, ...objs(old.stats) }, today: { ...newDay(), ...objs(old.today) } } as State
  s.clues = list(old.clues, k => k in CLUES); s.insights = list(old.insights, k => k in INSIGHTS); s.ups = list(old.ups, k => k in UPS) as State['ups']
  s.flags = list(old.flags, () => true); s.rumors = list(old.rumors, known); s.heart = objs(old.heart)
  s.utang = (Array.isArray(old.utang) ? old.utang : []).filter(u => obj(u) && known(u.who)); s.suspects = (Array.isArray(old.suspects) ? old.suspects : []).map(x => known(x) ? x : 'none')
  const last = c.days.length; s.day = Math.min(last, Math.max(1, Math.floor(+s.day) || 1)); s.money = Math.max(0, +s.money || 0)
  if (s.phase === 'end' ? !ENDING_IDS.includes(s.ending as EndingId) : s.phase !== 'night' || s.day === last) { s.phase = 'day'; s.ending = '' }
  setUp(s); place(s, Array.isArray(old.todo) ? old.todo : null)
  return s
}
/** Finds the player's place again if an update added or removed scenes on the day they stopped. */
function place(s: State, todo: string[] | null) {
  const q = queueOf(s); s.step = Math.min(q.length, Math.max(0, Math.floor(+s.step) || 0))
  if (!todo || s.phase !== 'day' || q.slice(s.step).join() === todo.join()) return
  const k = todo.findIndex(x => x !== 'x' && q.includes(x))
  let at = k < 0 ? q.length : q.indexOf(todo[k]); for (let n = (k < 0 ? todo : todo.slice(0, k)).filter(x => x === 'x').length; n > 0 && q[at - 1] === 'x'; n--) at--
  s.step = at
}

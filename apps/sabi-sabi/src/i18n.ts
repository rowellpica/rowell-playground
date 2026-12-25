// Two languages, side by side. Story text is written "Filipino || English" on one line, so neither can be changed without seeing the other.
export type Lang = 'en' | 'fil'
export const lang = { now: 'en' as Lang }
const EN = new Map<string, string>()

/** Remembers the English half and returns the Filipino half, which is the key. */
export function both(s: string): string {
  const [f, e] = s.split(' || ')
  if (!e) return s
  if (EN.has(f) && EN.get(f) !== e) throw new Error(`Two English versions of "${f}": "${EN.get(f)}" and "${e}"`)
  EN.set(f, e); return f
}
/** The same for every piece of text inside an object or list. */
export function all<T>(x: T): T {
  if (typeof x === 'string') return both(x) as T
  if (Array.isArray(x)) return x.map(all) as T
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, all(v)])) as T
  return x
}
export const english = (f: string) => EN.get(f)
/** Case 4 only: who the player has a crush on. Words are written {she/he}; the five names below change by themselves. */
export const crush = { boys: false }
const BOY: Record<string, string> = { Mira: 'Miro', Tala: 'Teo', Bea: 'Ben', Dani: 'Dan', Yumi: 'Yuri', YUMI: 'YURI' }
export const swap = (s: string) => { s = s.replace(/\{([^{}/]+)\/([^{}/]+)\}/g, (_, g, b) => crush.boys ? b : g); return crush.boys ? s.replace(/\b(Mira|Tala|Bea|Dani|Yumi|YUMI)\b/g, n => BOY[n]) : s }
/** t(key) for story text, t(filipino, english) for screen text. */
export const t = (f: string, e?: string) => swap(lang.now === 'fil' ? f : e ?? EN.get(f) ?? f)

const heard = new Set<() => void>()
/** Runs when the language changes. Returns a function that stops listening. */
export const onLang = (f: () => void) => { heard.add(f); return () => { heard.delete(f) } }
export function setLang(l: Lang) { lang.now = l; if (typeof document !== 'undefined') document.documentElement.lang = l; for (const f of [...heard]) f() }

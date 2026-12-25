/** Progress is one record, with a second copy of the last good one. To change its shape, raise FORMAT and add a step: never drop old saves. */
import { plainLook, type Life } from './life'
const KEY = 'bagong-buhay', COPY = KEY + '.copy', FORMAT = 4
const STEPS: Record<number, (s: any) => any> = {
  // 1 to 2: people became realistic and clothes became separate pieces. Everyone keeps their colours, hair and outfit.
  1: s => {
    for (const p of Object.values<any>(s.people)) {
      const { extra, ...l } = p.look, fem = extra !== 'beard' && (extra === 'flower' || ['dress', 'gown'].includes(l.outfit) || ['bob', 'long', 'ponytail', 'buns'].includes(l.style))
      p.look = plainLook({ ...l, body: fem ? 'fem' : 'masc', bottom: l.outfit === 'barong' ? 'slacks' : 'jeans', beard: extra === 'beard' ? 'full' : 'none', hat: extra === 'cap' || extra === 'flower' ? extra : 'none', glasses: extra === 'glasses' ? 'round' : 'none' })
    }
    return s
  },
  // 2 to 3: more detail in the face.
  2: s => { for (const p of Object.values<any>(s.people)) p.look = plainLook({ ...p.look, makeup: p.look.body === 'fem' && p.age > 17 ? 'soft' : 'none' }); return s },
  // 3 to 4: face width, eye spacing, height and highlights. Everyone starts in the middle, so nobody changes.
  3: s => { for (const p of Object.values<any>(s.people)) p.look = plainLook(p.look); return s },
} // STEPS[4] will turn a format 4 save into format 5
export function read(text: string | null): Life | null {
  try { let s = JSON.parse(text ?? 'null'); while (s && s.format < FORMAT) s = { ...STEPS[s.format](s), format: s.format + 1 }; return s?.people?.[s.me] && Array.isArray(s.items) ? s : null } catch { return null }
}
export const load = () => read(localStorage.getItem(KEY)) ?? read(localStorage.getItem(COPY))
let copied = 0, erased = false
export function save(s: Life): boolean {
  if (erased) return true // the page saves once more as it closes, which would bring the old life back
  const put = (t: string) => { localStorage.setItem(KEY, t); if (Date.now() - copied > 60000) { localStorage.setItem(COPY, t); copied = Date.now() } }
  try { put(JSON.stringify(s)); return true } catch {
    // Storage is full: let go of the oldest pictures, keeping every caption.
    localStorage.removeItem(COPY); let n = Math.ceil(s.album.filter(p => p.img).length / 3); for (const p of s.album) if (n && p.img) { delete p.img; n-- }
    try { put(JSON.stringify(s)); return true } catch { return false }
  }
}
export function erase() { erased = true; localStorage.removeItem(KEY); localStorage.removeItem(COPY) }

import { all, both } from '../i18n'
import type { Scene } from '../engine'
import type { CharId, Expr, State } from '../types'

export type Kind = 'nakita' | 'sabi' | 'gamit'
export interface Clue { title: string; text: string; kind: Kind; icon: string; from: string }
export interface Insight { a: string; b: string; title: string; text: string; core: boolean }
/** In the queue, 'x' is an ordinary customer. night 'visit' lets the player choose one house. */
export interface Day { name: string; title: string; weather: 'araw' | 'ulan' | 'brownout'; queue: string[]; night: string }
export type EndingId = 'nang_buo' | 'totoo' | 'sagot' | 'mali' | 'sabi'
export const ENDING_IDS: EndingId[] = ['nang_buo', 'totoo', 'sagot', 'mali', 'sabi']
export type Line = [CharId | 'me' | '--', Expr, string]
export interface Case {
  /** Never changes and is never reused: saved games point to it. */
  no: number; title: string; pitch: string; culprit: CharId
  month: string; date: number; lastDay: string
  days: Day[]; scenes: Record<string, Scene>
  clues: Record<string, Clue>; insights: Record<string, Insight>
  /** Other pairs of clues that prove the same thing. */
  pairs: [string, string, string][]
  suspects: CharId[]; flags: string[]
  bios: Partial<Record<CharId, { job?: string; bio?: string }>>
  /** What strangers repeat once the player has spread gossip about someone. */
  rumors: Partial<Record<CharId, string>>; chat: string[]
  deskTip: string; visitLead: string; hour: [string, string]
  accuse: { q: string; lead: string; none: string; secret: string }
  proof: { when: { q: string; opts: string[]; right: number }; how: { q: string; right: string[] }; why: { q: string; right: string[] } }
  endings: Record<EndingId, { title: string; line: string; tone: 'good' | 'mid' | 'sad' }>
  gather(s: State): Line[]; confess: Line[]; after(s: State): Line[]; exposed(s: State): Line[]; covered(s: State): Line[]; wrong(who: CharId, s: State): Line[]; weak(right: boolean, s: State): Line[]
  cast: CharId[]; outro: string
}
export const makeCase = (c: Case): Case => ({ ...all({ ...c, scenes: null, gather: null, confess: null, after: null, exposed: null, covered: null, wrong: null, weak: null }) as unknown as Case, scenes: c.scenes, gather: c.gather, confess: c.confess, after: c.after, exposed: c.exposed, covered: c.covered, wrong: c.wrong, weak: c.weak })

/** Reads finale lines: "who/face: text", "me: text" or "-- text". */
export const L = (src: string): Line[] => src.trim().split('\n').filter(l => l.trim()).map(l => {
  l = l.trim()
  if (l.startsWith('-- ')) return ['--', 'normal', both(l.slice(3))]
  if (l.startsWith('me: ')) return ['me', 'normal', both(l.slice(4))]
  const m = /^(\w+)(?:\/(\w+))?: (.+)$/.exec(l)!
  return [m[1] as CharId, (m[2] ?? 'normal') as Expr, both(m[3])]
})

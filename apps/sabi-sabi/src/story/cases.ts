import type { CharId, State } from '../types'
import { add, CORE, coreCount, has } from '../engine'
import { both } from '../i18n'
import type { Case, Clue, EndingId, Insight } from './case'
import { CASE1 } from './case1'
import { CASE2 } from './case2'
import { CASE3 } from './case3'
import { CASE4 } from './case4'

/** Add a new case at the end, with the next free number. Then follow "Add a new case" in README.md. */
export const CASES: Case[] = [CASE1, CASE2, CASE3, CASE4]
export const caseOf = (s: State) => CASES.find(c => c.no === (s.case ?? 1))!
export const CLUES: Record<string, Clue> = Object.assign({}, ...CASES.map(c => c.clues))
export const INSIGHTS: Record<string, Insight> = Object.assign({}, ...CASES.map(c => c.insights))
for (const [k, i] of Object.entries(INSIGHTS)) if (i.core) CORE.add(k)
/** Every pair that proves the same thing. The desk must never call good thinking wrong. */
const PAIRS: [string, string, string][] = [...Object.entries(INSIGHTS).map(([k, i]): [string, string, string] => [i.a, i.b, k]), ...CASES.flatMap(c => c.pairs)]
export const findInsight = (x: string, y: string) => PAIRS.find(([a, b]) => (a === x && b === y) || (a === y && b === x))?.[2]
/** A pair the player already holds for this insight. */
export const pairFor = (k: string, held: string[]) => PAIRS.find(([a, b, i]) => i === k && held.includes(a) && held.includes(b))
export const coreOf = (c: Case) => Object.values(c.insights).filter(i => i.core).length

export function decide(s: State, accused: CharId | 'none', score: number): EndingId {
  if (accused === caseOf(s).culprit) return score >= 2 || coreCount(s) >= 4 || has(s.flags, 'nagtapat') ? 'totoo' : 'sabi'
  if (accused === 'none') return has(s.flags, 'plano_lihim') ? 'sagot' : 'sabi'
  return 'mali'
}
export const autoEnding = (s: State): EndingId | '' => has(s.flags, 'plano_sama') ? 'nang_buo' : ''
export const finish = (s: State, e: EndingId) => { s.ending = e; s.phase = 'end'; add(s.flags, 'tapos') }

const RANK = {
  marites: ['Certified Marites || Certified Gossip', 'Walang lihim na ligtas sa bintana mo. || No secret is safe at your window.'],
  detective: ['Detective ng Kanto || Corner Detective', 'Nakita mo ang hindi napansin ng lahat. || You saw what everyone else missed.'],
  suki: ['Suki ng Bayan || Everyone’s Favorite', 'Mas marami kang kaibigan kaysa paninda. || You have more friends than things to sell.'],
  libingan: ['Libingan ng Lihim || Vault of Secrets', 'Kinuwento nila sa iyo. Doon natapos. || They told you. It ended there.'],
  hari: ['Hari ng Sukli || Change Champion', 'Hindi kailangan ng calculator. || No calculator needed.'],
  usisero: ['Usisero, Level 1 || Nosy, Level 1', 'Nagtatanong. Minsan, tama pa. || Asks questions. Sometimes even the right ones.'],
}
for (const r of Object.values(RANK)) { r[0] = both(r[0]); r[1] = both(r[1]) }
/** A nickname for how the week was played, shown on the share card. */
export function rank(s: State): { title: string; text: string } {
  const c = caseOf(s), r = s.rumors.length >= 3 ? RANK.marites
    : s.insights.length >= Object.keys(c.insights).length - 1 ? RANK.detective
    : s.stats.utang >= 1 && !s.rumors.length && Object.values(s.heart).filter(h => (h ?? 0) >= 4).length >= 3 ? RANK.suki
    : !s.rumors.length ? RANK.libingan : s.stats.perfect >= c.days.length * 3.4 ? RANK.hari : RANK.usisero
  return { title: r[0], text: r[1] }
}

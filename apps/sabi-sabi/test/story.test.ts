import { describe, expect, it } from 'vitest'
import { crush, english, lang, swap, t } from '../src/i18n'
import { ENDING_IDS, type Case, type Line } from '../src/story/case'
import { autoEnding, CASES, CLUES, coreOf, decide, findInsight, INSIGHTS, pairFor, rank } from '../src/story/cases'
import { askFor, extra } from '../src/story/extras'
import { PEOPLE } from '../src/story/people'
import { add, applyOrder, coreCount, newDay, newState, rng, runScene, test as cond, total, type IO, type Opt } from '../src/engine'
import { capOf, left, needs, queueOf, setUp, settle, shortOf } from '../src/stock'
import { stockUp } from '../src/ui/shop'
import type { CharId, ItemId, State } from '../src/types'

type Pick = (o: Opt[], s: State) => number
async function play(c: Case, seed: number, pick: Pick, think: number, visit: CharId, buys = true) {
  const s = setUp(newState('Test', seed, c.no, c.flags)), r = rng(seed)
  const io: IO = { say: async () => {}, me: async () => {}, narr: async () => {}, choose: async o => pick(o, s), clue: async () => {}, heart() {}, money() {}, fx: async () => {}, order: async o => { const p = r() < 0.8; if (shortOf(s, o).length) { out++; return { perfect: false, tip: 0, lost: 0, got: left(s, o) } } return { perfect: p, tip: p ? 2 : 0, lost: 0 } } }
  let out = 0
  const seen: string[] = []
  for (const [d, day] of c.days.entries()) {
    s.day = d + 1; s.today = newDay()
    for (const [i, q] of queueOf(s).entries()) q === 'x' ? applyOrder(s, extra(s, i).order, shortOf(s, extra(s, i).order).length ? { perfect: false, tip: 0, lost: 0, got: left(s, extra(s, i).order) } : { perfect: true, tip: 2, lost: 0 }) : (await runScene(c.scenes[q], s, io), seen.push(q))
    if (d === c.days.length - 1) break
    settle(s); if (buys) stockUp(s); expect(s.money).toBeGreaterThanOrEqual(0)
    for (const k of Object.keys(c.insights)) if (pairFor(k, s.clues) && r() < think) add(s.insights, k)
    await runScene(c.scenes[day.night === 'visit' ? 'v_' + visit : day.night], s, io)
  }
  return Object.assign(s, { out })
}
const best: Pick = o => { const i = o.findIndex(x => x.kind === 'press'); return i >= 0 ? i : 0 }

const visitors = (c: Case) => c.suspects.filter(x => x !== 'lola')
/** Every finale line, in every branch. */
function finales(c: Case): Line[] {
  const out: Line[] = [...c.confess]
  for (const flags of [[], ['bebang_bawi', 'plano_lihim', 'g_inamin', 'm_tikim', 'm_luto'], ['puso_tala'], ['puso_bea', 'nagtapat'], ['puso_dani', 'nagtapat', 'plano_lihim'], ['puso_mira', 'nagtapat', 'plano_lihim'], ['puso_mira', 'nagtapat', 'plano_sabi'], ['puso_lola']]) for (const h of [0, 5]) {
    const s = newState('x', 1, c.no, flags); s.money = h * 200; for (const p of Object.keys(PEOPLE) as CharId[]) s.heart[p] = h
    out.push(...c.gather(s), ...c.after(s), ...c.covered(s), ...c.exposed(s), ...c.weak(true, s), ...c.weak(false, s), ...c.suspects.filter(w => w !== c.culprit).flatMap(w => c.wrong(w, s)))
  }
  return out
}

describe.each(CASES.map(c => [c.no, c] as const))('case %i', (_, c) => {
  it('uses only clues, flags and speakers that exist', () => {
    const flags = new Set<string>(c.flags), used = new Set<string>()
    for (const sc of Object.values(c.scenes)) for (const o of sc.ops) {
      if (o.t === 'clue') expect(c.clues, `${sc.id} ${o.id}`).toHaveProperty(o.id)
      if (o.t === 'set') flags.add(o.id)
      for (const k of o.t === 'if' ? [o.cond] : o.t === 'menu' ? o.opts.map(x => x.cond) : []) for (const p of k.split('&')) if (p.trim()) {
        cond(p, newState('x')); const [t, v] = p.trim().replace('!', '').split(':')
        if (t === 'clue') expect(c.clues).toHaveProperty(v)
        if (t === 'ins') expect(c.insights).toHaveProperty(v)
        if (t === 'flag') used.add(v)
      }
      if (o.t === 'rumor') expect(c.rumors, `${sc.id}: strangers repeat gossip about ${o.id}`).toHaveProperty(o.id)
    }
    for (const f of used) expect([...flags]).toContain(f)
    const played = new Set<string>()
    for (const d of c.days) for (const q of [...d.queue, d.night]) if (q && q !== 'x' && q !== 'visit') { expect(c.scenes).toHaveProperty(q); played.add(q) }
    for (const w of visitors(c)) { expect(c.scenes).toHaveProperty('v_' + w); played.add('v_' + w) }
    expect(Object.keys(c.scenes).filter(k => !played.has(k))).toEqual([])
    for (const i of Object.values(c.insights)) { expect(c.clues).toHaveProperty(i.a); expect(c.clues).toHaveProperty(i.b) }
    for (const [a, b, i] of c.pairs) { expect(c.clues).toHaveProperty(a); expect(c.clues).toHaveProperty(b); expect(findInsight(a, b)).toBe(i) }
    for (const k of [...c.proof.how.right, ...c.proof.why.right]) expect(c.clues).toHaveProperty(k)
    expect(coreOf(c)).toBe(5); expect(Object.keys(c.endings)).toEqual(ENDING_IDS)
  })
  it('has English for every line, and both fit the bubble', () => {
    const texts: [string, string][] = []
    for (const sc of Object.values(c.scenes)) for (const o of sc.ops) {
      if ('text' in o) texts.push([sc.id, o.text]); if (o.t === 'order') texts.push([sc.id, o.order.say]); if (o.t === 'menu') for (const x of o.opts) texts.push([sc.id, x.label])
    }
    for (const l of finales(c)) texts.push(['finale', l[2]])
    for (const x of Object.values(c.clues)) texts.push(['clue', x.title], ['clue', x.text]); for (const x of Object.values(c.insights)) texts.push(['insight', x.title])
    for (const d of c.days) texts.push(['day', d.name], ['day', d.title])
    for (const e of Object.values(c.endings)) texts.push(['ending', e.title], ['ending', e.line])
    const same = /^(Genoveva Salonga|100% polyester|Balitang Kanto)$/
    for (const [id, f] of texts) {
      if (/[a-z]/i.test(f) && !same.test(f)) expect(english(f), `${id}: no English for "${f}"`).toBeTruthy()
      expect(f, id).not.toContain('||'); for (const boys of [false, true]) for (const x of [f, english(f) ?? '']) { crush.boys = boys; expect(swap(x)).not.toMatch(/\{(?!me\})/); expect(swap(x).length, `${id}: ${x}`).toBeLessThanOrEqual(145) }
      crush.boys = false
    }
  })
  it('lets every clue be found, and never gets stuck', async () => {
    const found = new Set<string>(), ins = new Set<string>(), v = visitors(c)
    for (let n = 0; n < 1500; n++) {
      const r = rng(n + 5), s = await play(c, n, o => Math.floor(r() * o.length), r(), v[n % v.length])
      s.clues.forEach(k => found.add(k)); s.insights.forEach(k => ins.add(k)); expect(rank(s).title).toBeTruthy()
    }
    expect([...found].sort()).toEqual(Object.keys(c.clues).sort()); expect([...ins].sort()).toEqual(Object.keys(c.insights).sort())
  })
  it('can always be solved by a careful player, whatever they ask', async () => {
    for (let n = 0; n < 400; n++) {
      const r = rng(n + 9), s = await play(c, n, o => Math.floor(r() * o.length), 1, c.culprit)
      expect(coreCount(s), 'seed ' + n).toBeGreaterThanOrEqual(3); expect(s.flags).toContain('nagtapat')
    }
  })
  it('can still be solved, and never goes broke, by someone who never restocks', async () => {
    let out = 0
    for (let n = 0; n < 400; n++) { const r = rng(n + 9), s = await play(c, n, o => Math.floor(r() * o.length), 1, c.culprit, false); out += s.out; expect(s.money).toBeGreaterThanOrEqual(0); expect(coreCount(s), 'seed ' + n).toBeGreaterThanOrEqual(3); expect(s.flags).toContain('nagtapat') }
    expect(out / 400).toBeGreaterThan(3)
  })
  it('gives a careful shopkeeper enough money and shelf space', async () => {
    const end: number[] = []; let out = 0
    for (let n = 0; n < 400; n++) { const s = await play(c, n, best, 1, c.culprit); end.push(s.money); out += s.out }
    end.sort((a, b) => a - b); console.log(`case ${c.no} money at the end: ${end[4]} ${end[200]} ${end[395]}, sold out ${out / 400} a week`); expect(end[4]).toBeGreaterThan(60); expect(out / 400).toBeLessThan(0.5)
    for (let n = 0; n < 200; n++) { const s = setUp(newState('x', n, c.no)); expect(queueOf(s).filter((q, i) => q === 'x' && shortOf(s, extra(s, i).order).length)).toEqual([]); s.draw = 1; for (let d = 2; d <= c.days.length; d++) { const { n: need } = needs(s, d); for (const i of Object.keys(need) as ItemId[]) expect(need[i], `${i} day ${d}`).toBeLessThanOrEqual(capOf(s, i)) } }
  })
  it('has something to connect on the first night at the desk', async () => {
    for (let n = 0; n < 200; n++) {
      const r = rng(n), s = newState('x', n, c.no, c.flags), io: IO = { say: async () => {}, me: async () => {}, narr: async () => {}, choose: async o => Math.floor(r() * o.length), clue: async () => {}, heart() {}, money() {}, fx: async () => {}, order: async () => ({ perfect: true, tip: 0, lost: 0 }) }
      for (const q of [...c.days[0].queue, c.days[0].night, ...c.days[1].queue]) if (q !== 'x') await runScene(c.scenes[q], s, io)
      expect(Object.keys(c.insights).some(k => pairFor(k, s.clues)), 'seed ' + n).toBe(true)
    }
  })
  it('reaches all five endings', async () => {
    const s = await play(c, 1, best, 1, c.culprit); expect(autoEnding(s)).toBe('nang_buo')
    expect(decide(s, c.culprit, 3)).toBe('totoo'); expect(decide(s, c.suspects.find(x => x !== c.culprit)!, 3)).toBe('mali')
    const z = newState('x', 1, c.no); expect(decide(z, c.culprit, 1)).toBe('sabi'); expect(decide(z, 'none', 0)).toBe('sabi')
    z.flags.push('plano_lihim'); expect(decide(z, 'none', 0)).toBe('sagot')
  })
  it('makes extra customers who can pay, in both languages, and who do not repeat each other', () => {
    for (let seed = 0; seed < 200; seed++) { const s = newState('x', seed, c.no); let last = ''
      for (const [d, day] of c.days.entries()) { s.day = d + 1; day.queue.forEach((v, i) => { if (v !== 'x') return
        const e = extra(s, i); expect(e.order.pay).toBeGreaterThanOrEqual(total(e.order)); expect(english(e.chat)).toBeTruthy()
        for (const l of ['en', 'fil'] as const) { lang.now = l; expect(askFor(e.order.items)).not.toMatch(/undefined/) } lang.now = 'en'
        if (day.weather !== 'ulan') { expect(e.chat).not.toBe(last); last = e.chat } }) } }
  })
})
describe('rules', () => {
  it('remembers in Case 4 what the player promised', () => {
    const c = CASES[3], says = (f: string[], g: (s: State) => Line[]) => { const s = newState('x', 1, 4, f); for (const w of ['mira', 'tala'] as CharId[]) s.heart[w] = 4; return g(s).map(l => l[2]).join('\n') }
    expect(says(['nagtapat', 'plano_lihim'], c.exposed)).toMatch(/Nangako ka/); expect(says(['nagtapat', 'plano_sabi'], c.exposed)).toMatch(/Sana ako ang nagsabi/); expect(says([], c.exposed)).toMatch(/Sana tinanong mo muna ako/)
    expect(says(['nagtapat', 'plano_lihim', 'puso_mira'], c.covered)).not.toMatch(/dilaw na bagong tali/); expect(says(['nagtapat', 'puso_mira'], c.after)).toMatch(/dilaw na bagong tali/)
    expect(findInsight('l_bago', 'l_kahon')).toBeUndefined()
  })
  it('swaps the four friends in Case 4, and nobody else', () => {
    crush.boys = true; const c = CASES[3], all = [...Object.values(c.scenes).flatMap(s => s.ops.flatMap(o => 'text' in o ? [o.text] : [])), ...finales(c).map(l => l[2])].map(x => t(x)); crush.boys = false
    for (const x of all) { expect(x).not.toMatch(/\b(Mira|Tala|Bea|Dani|Yumi|daughter|girl|lady)\b/); if (/\b(she|her|hers)\b/i.test(x)) expect(x).toMatch(/Tell her: The new family|put the garland on Lola|Everyone laughed/) }
  })
  it('never finds the gown or the cat twice', () => {
    for (const c of [CASES[1], CASES[2]]) { const s = newState('x', 1, c.no, ['plano_lihim']), home = /gown sa pinto|gown was on the|Limang pusa|Umuwi si Muning|Nasa kusina ko|Kunin na natin/
      for (const l of [...c.exposed(s), ...c.weak(true, s), ...c.weak(false, s), ...c.suspects.filter(w => w !== c.culprit).flatMap(w => c.wrong(w, s))]) expect(l[2]).not.toMatch(home) }
  })
  it('starts in English', () => { expect(lang.now).toBe('en') })
  it('keeps clue names apart between cases', () => { expect(Object.keys(CLUES)).toHaveLength(CASES.reduce((n, c) => n + Object.keys(c.clues).length, 0)); expect(Object.keys(INSIGHTS)).toHaveLength(32) })
  it('believes the player once the culprit has confessed to them', () => {
    const s = newState('x'); add(s.flags, 'nagtapat'); expect(decide(s, 'sir', 0)).toBe('totoo'); expect(decide(newState('x'), 'sir', 1)).toBe('sabi')
  })
  it('opens saves made before there were three cases', () => { const s = newState('x'); delete s.case; expect(decide(s, 'sir', 3)).toBe('totoo') })
  it('lets gossip about Lovely reach her', () => { const q = CASES[0].days[3].queue; expect(q.indexOf('d4_marivic')).toBeLessThan(q.indexOf('d4_lovely')) })
})

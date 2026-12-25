import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { beforeEach, describe, expect, it } from 'vitest'
import { newState, UPS } from '../src/engine'
import * as saves from '../src/save'
import { queueOf } from '../src/stock'
import { CASES } from '../src/story/cases'

const mem = new Map<string, string>()
Object.assign(globalThis, { localStorage: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k), key: (i: number) => [...mem.keys()][i] ?? null, get length() { return mem.size } } })
const KEY = 'sabi-sabi:progress', phone = (d: Record<string, string>) => { mem.clear(); for (const [k, v] of Object.entries(d)) mem.set(k, v) }
beforeEach(() => mem.clear())

describe('updates from real older versions', () => {
  const dir = new URL('./saves/', import.meta.url), extra = process.env.OLD_SAVES
  const files = [...readdirSync(dir).map(f => new URL(f, dir)), ...(extra ? readdirSync(extra).map(v => new URL(`file://${extra}/${v}/all.json`)) : [])]
  it.each(files.map(f => [f.pathname.split('/').slice(-2).join('/'), f] as const))('%s keeps everything', (_, f) => {
    let n = 0
    for (const d of (JSON.parse(readFileSync(f, 'utf8')) as any[]).flat()) {
      phone(d); saves.open(); n++
      const o = JSON.parse(d['sabi-sabi:save']), s = saves.getRun(o.case)!
      for (const k of ['name', 'seed', 'day', 'step', 'phase', 'money', 'clues', 'insights', 'flags', 'heart', 'rumors', 'ups', 'utang', 'suspects', 'visited', 'ending', 'stats'] as const) expect(s[k], k).toEqual(o[k])
      const ended = (JSON.parse(d['sabi-sabi:endings'] ?? '[]') as string[]); expect(CASES.reduce((a, c) => a + saves.seen(c.no).length, 0)).toBe(ended.length)
      if (d['sabi-sabi:opts']) expect(saves.doc.opts).toMatchObject(JSON.parse(d['sabi-sabi:opts']))
      const fri = d['sabi-sabi:friday' + (o.case > 1 ? o.case : '')]; if (fri) expect(saves.getPoint(o.case)!.clues).toEqual(JSON.parse(fri).clues)
      const first = JSON.stringify(saves.getRun(o.case)); saves.open(); expect(JSON.stringify(saves.getRun(o.case))).toBe(first)
    }
    expect(n).toBeGreaterThan(8)
  })
})

describe('progress', () => {
  const run = (no: number, day = 2, step = 0) => { const s = newState('Rowi', 7, no, CASES.find(c => c.no === no)!.flags); s.day = day; s.step = step; return s }
  it('keeps a game for every case at once', () => {
    saves.open(); for (const c of CASES) saves.putRun(run(c.no, 3)); saves.sawEnding(2, 'totoo'); saves.dropRun(1); saves.open()
    expect(saves.getRun(1)).toBeNull(); for (const c of CASES.slice(1)) expect(saves.getRun(c.no)!.day).toBe(3); expect(saves.seen(2)).toEqual(['totoo'])
  })
  it('comes back from the phone’s own file when the web view was cleared, and takes the newest copy', () => {
    const file: string[] = []; saves.open([], t => file.push(t)); saves.putRun(run(1, 2)); saves.putRun(run(1, 4)); saves.sawEnding(3, 'mali')
    mem.clear(); saves.open([file[0], file.at(-1)!]); expect(saves.getRun(1)!.day).toBe(4); expect(saves.seen(3)).toEqual(['mali'])
    saves.open([file[0], '{"broken', null]); expect(saves.getRun(1)!.day).toBe(4)
    mem.set(KEY, '{"half a fi'); saves.open([file.at(-1)!]); expect(saves.getRun(1)!.day).toBe(4); expect(mem.get('sabi-sabi:aside')).toBe('{"half a fi')
  })
  it('keeps what it does not know: a case or a file from a newer version', () => {
    saves.open(); saves.putRun(run(1)); const d = JSON.parse(mem.get(KEY)!); d.format = 9; d.runs[77] = { v: 1, case: 77, day: 2 }; d.endings[77] = ['totoo']; d.hats = ['red']; d.n = 500; mem.set(KEY, JSON.stringify(d))
    saves.open(); expect(saves.getRun(77)).toBeNull(); saves.putRun(run(2)); const after = JSON.parse(mem.get(KEY)!)
    expect(after).toMatchObject({ format: 9, hats: ['red'], endings: { 77: ['totoo'] } }); expect(after.runs[77].day).toBe(2); expect(saves.getRun(1)!.day).toBe(2)
  })
  it('finds the player’s place again when a day gets new scenes or loses some', () => {
    const c = CASES[1], q = c.days[1].queue, was = [...q]
    try {
      for (let step = 0; step <= was.length; step++) {
        q.splice(0, 99, ...was); saves.open(); const s = run(2, 2, step); saves.putRun(s); const next = queueOf(s).slice(step).find(x => x !== 'x')
        q.unshift('x', 'x'); let r = saves.getRun(2)!; expect(queueOf(r).slice(r.step), 'added ' + step).toEqual(was.slice(step))
        q.splice(0, 99, ...was.filter(x => x !== next)); r = saves.getRun(2)!; const rest = queueOf(r).slice(r.step).filter(x => x !== 'x'); expect(rest, 'removed ' + step).toEqual(was.slice(step).filter(x => x !== 'x' && x !== next))
      }
    } finally { q.splice(0, 99, ...was) }
  })
  it('never breaks on a damaged game', () => {
    for (const bad of [null, 5, [], {}, { day: 99, phase: 'night' }, { case: 2, day: -3, step: 'x', clues: 'no', heart: null, stats: 4, today: [], utang: [null, { who: 'nobody' }], suspects: ['ghost'], ups: ['jet'] }, { phase: 'end', ending: 'huh' }, { case: 40 }]) {
      const s = saves.repair(bad); if (!s) continue
      expect(s.day).toBeGreaterThan(0); expect(queueOf(s).length).toBeGreaterThanOrEqual(s.step); expect(s.stock).toBeTruthy(); expect(s.stats.served).toBe(0)
    }
  })
})

/** Everything players' saved games may point to. `npm run release` adds the new things; nothing may ever leave. */
describe('released things', () => {
  const file = new URL('./released.json', import.meta.url)
  const now = { upgrades: Object.keys(UPS), cases: Object.fromEntries(CASES.map(c => [c.no, { days: c.days.length, clues: Object.keys(c.clues), insights: Object.keys(c.insights), endings: Object.keys(c.endings), scenes: Object.keys(c.scenes) }])) }
  type Rel = typeof now
  const old: Rel | null = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null
  it('still has every id that was ever released', () => {
    expect(new Set(CASES.map(c => c.no)).size, 'two cases share a number').toBe(CASES.length); if (!old) return
    const gone = (a: string[], b: string[]) => a.filter(x => !b.includes(saves.RENAMED[x] ?? x))
    expect(gone(old.upgrades, now.upgrades)).toEqual([])
    for (const [no, o] of Object.entries(old.cases)) { const c = now.cases[no]; expect(c, `case ${no} is gone`).toBeTruthy(); expect(c.days, `case ${no} days`).toBeGreaterThanOrEqual(o.days); for (const k of ['clues', 'insights', 'endings', 'scenes'] as const) expect(gone(o[k], c[k]), `case ${no}: ${k} that saved games need`).toEqual([]) }
  })
  it('keeps the app’s identity, or phones would see a different app with no progress', () => {
    const c = JSON.parse(readFileSync(new URL('../capacitor.config.json', import.meta.url), 'utf8')); expect(c.appId).toBe('com.sabisabi.store'); expect(c.server).toEqual({ androidScheme: 'https', iosScheme: 'capacitor', hostname: 'localhost' })
  })
  it.runIf(process.env.RELEASE)('writes down what is released now', () => { writeFileSync(file, JSON.stringify(now, null, 1) + '\n') })
})

import { expect, test } from 'vitest'
import { EVENTS } from '../src/events'
import * as L from '../src/life'
import { read } from '../src/save'
const T = new Date(2026, 5, 1, 9).getTime()
const start = (seed = 5) => L.newLife('Ana', L.randomLook({ seed }), ['cheerful', 'romantic'], 'cafe', T, seed)
const wedded = (seed = 5) => { const s = start(seed), id = L.visitors(s)[0].id; L.bond(s, id).friend = 90; L.bond(s, id).heart = 90; s.money = 90000; L.step(s, id); L.step(s, id); expect(L.wed(s, id, 1)).toBe(''); return { s, id } }
test('a year passes once per new day, and being away is never punished', () => {
  const s = start(); expect(L.me(s).age).toBe(18); expect(L.tick(s, T + L.HOUR)).toBe(false); expect(L.tick(s, T + 40 * L.DAY)).toBe(true)
  expect(L.me(s).age).toBe(19); expect(Math.min(...Object.values(s.needs))).toBeGreaterThanOrEqual(25); expect(L.tick(s, T)).toBe(false)
})
test('romance needs two adults who are not family, one at a time', () => {
  const { s, id } = wedded(), other = L.visitors(s)[0]; expect(L.canRomance(s, other.id)).toBe(false); s.stored.crib = 1; L.place(s, 'crib'); expect(L.planBaby(s, false)).toBe(''); L.tick(s, T + L.DAY)
  const kid = L.children(s)[0]; expect(kid.parents).toEqual([s.me, id]); kid.age = 30; expect(L.canRomance(s, kid.id)).toBe(false); expect(L.talks(s, kid.id)).not.toContain('flirt')
  const t = start(), teen = L.visitors(t)[0]; teen.age = 17; L.bond(t, teen.id).friend = 100; expect(L.talks(t, teen.id)).not.toContain('flirt'); expect(L.nextStep(t, teen.id)).toBeNull()
})
test('a love story takes days, not minutes, but not weeks', () => {
  const s = start(9), id = L.visitors(s)[0].id; let now = T, days = 1
  while (L.bond(s, id).stage !== 'engaged' && days < 30) { s.needs.energy = 100; s.money = 9000; L.step(s, id); const t = L.talks(s, id), k = t.includes('date') ? 'date' : t.includes('flirt') ? 'flirt' : 'joke'; if (!L.talk(s, id, k).ok) { now += L.DAY; days++; L.tick(s, now) } }
  expect(days).toBeGreaterThanOrEqual(2); expect(days).toBeLessThan(8)
})
test('a child grows up and leads the next generation', () => {
  const { s } = wedded(); s.stored.crib = 1; L.place(s, 'crib'); L.planBaby(s, true); let now = T; for (let i = 0; i < 19; i++) L.tick(s, now += L.DAY)
  const h = L.heirs(s)[0]; expect(h.age).toBe(18); const old = s.me, cash = s.money; L.passOn(s, h.id, now); expect(s.me).toBe(h.id); expect(s.gen).toBe(2); expect(s.money).toBe(cash)
  expect(L.canRomance(s, old)).toBe(false); expect(L.household(s).length).toBe(1); expect(L.visitors(s).filter(p => !p.family).length).toBe(6)
})
test('three generations of play never break a rule', () => {
  for (let seed = 1; seed < 25; seed++) { const s = start(seed); let now = T
    for (let d = 0; d < 170; d++) { now += L.DAY; L.tick(s, now); expect(EVENTS[s.event.id], s.event.id).toBeTruthy(); L.choose(s, EVENTS[s.event.id].choices.length - 1); L.shift(s, now); L.shift(s, now)
      const love = L.partnerOf(s) ?? L.visitors(s).find(p => L.canRomance(s, p.id))?.id; if (love) { for (const k of ['chat', 'joke', 'flirt', 'date'] as const) L.talk(s, love, k); L.step(s, love); if (s.bonds[love]?.stage === 'engaged') L.wed(s, love, 0); s.needs.energy = 90 }
      if (!s.items.some(i => i.kind === 'crib') && L.buy(s, 'crib')) L.place(s, 'crib'); if (L.children(s).length < 2) L.planBaby(s, false); while (L.checkGoal(s)); L.moveUp(s)
      if (L.me(s).age > 60 && L.heirs(s).length) L.passOn(s, L.heirs(s)[0].id, now); expect(s.money).toBeGreaterThanOrEqual(0) }
    expect(s.gen).toBeGreaterThan(2); expect(read(JSON.stringify(s))).toEqual(s) }
})
test('furniture never overlaps, leaves the room or blocks the door', () => {
  const s = start(); s.stored = { sofa: 9, lamp: 40 }; while (L.place(s, 'sofa')); while (L.place(s, 'lamp'));
  for (const i of s.items) expect(L.fits(s, i.kind, i.x, i.z, i.r, i.uid)).toBe(true); expect(s.items.some(i => i.x === 4 && i.z === 0)).toBe(false)
})
test('the shop has the basics and one rare piece each day', () => { const s = start(); expect(L.stock(s)).toEqual(L.stock(s)); expect(L.stock(s)).toContain('crib'); expect(L.stock(s).length).toBeGreaterThanOrEqual(14) })
test('damaged saves are refused', () => { for (const t of [null, '', '{', '{}', '{"format":1}']) expect(read(t)).toBeNull() })
test('families saved by the first version keep their looks', () => {
  const s: any = JSON.parse(JSON.stringify(start())); s.format = 1
  for (const p of Object.values<any>(s.people)) p.look = { skin: '#dba277', hair: '#3d2620', style: 'ponytail', eyes: '#3b2418', outfit: 'dress', top: '#e8623d', low: '#33363f', extra: 'glasses', build: 1.1 }
  const n = read(JSON.stringify(s))!, l = L.me(n).look; expect(n.format).toBe(4); expect(l.eyeShape).toBe('round'); expect(l).toMatchObject({ style: 'ponytail', outfit: 'dress', top: '#e8623d', glasses: 'round', body: 'fem', build: 1.1 }); expect(Object.values(l).every(v => v !== undefined)).toBe(true); expect('extra' in l).toBe(false)
})
test('places in town help, cost and run out for the day', () => {
  const s = start(); s.money = 100; expect(L.visit(s, 'cafe').ok).toBe(false); expect(L.visit(s, 'hall').ok).toBe(true); expect(s.money).toBe(450); expect(L.visit(s, 'hall').ok).toBe(false); L.tick(s, T + L.DAY); expect(L.visit(s, 'hall').ok).toBe(true)
  for (const k in L.VISITS) for (let i = 0; i < 20; i++) L.visit(s, k); expect(s.money).toBeGreaterThanOrEqual(0); expect(Math.min(...Object.values(s.needs))).toBeGreaterThanOrEqual(0)
})

// Screenshots of the screens that matter: node tools/scenes.mjs <out folder> <phone|desktop>
import { launch } from './browser.mjs'
const [out, kind] = process.argv.slice(2), phone = kind === 'phone', b = await launch()
const clues = ['brownout', 'lola', 'count', 'tin', 'didal', 'bayad', 'live', 'post', 'cp', 'tape', 'kalansing', 'kulungan', 'text', 'names', 'nang', 'sulat', 'litrato', 'cora']
const run = async (name, st, stop, max = 60, after) => {
  const p = await (await b.newContext({ viewport: phone ? { width: +(process.env.W ?? 412), height: +(process.env.H ?? 860) } : { width: 1440, height: 860 }, hasTouch: phone, isMobile: phone })).newPage()
  p.on('pageerror', e => console.log(name, 'ERR', e.message)); await p.goto('http://localhost:5188/#test'); await p.waitForSelector('.new', { timeout: 8000 }); if (process.env.L === 'fil') await p.click('.langs [data-l=fil]')
  await p.evaluate(([st, clues]) => { sabi.pace.k = 0.05; Object.assign(sabi.state, { name: 'Rowi', money: 640, ups: ['radyo', 'fan', 'parol'], clues, suspects: ['bebang', 'tonyo', 'none', 'marivic', 'sir'], ...st }); sabi.run() }, [st, clues])
  for (let i = 0; i < max * 8; i++) {
    await p.waitForTimeout(40); if (await p.locator(stop).count()) break
    await p.evaluate(() => { const s = [...document.querySelectorAll('.sheet')].at(-1); if (s) { (s.querySelector('.go') ?? s.querySelector('[data-c=none]') ?? s.querySelector('.choices button') ?? s.querySelector('.clue'))?.click(); return } if (document.querySelector('.serving')) { const n = window.need, give = document.querySelector('.give'); if (!n || !give) return
        if (document.querySelector('.coins')) { let w = n.want; for (const c of [200, 100, 50, 20, 10, 5, 1]) while (w >= c) { document.querySelector(`.coin[data-c="${c}"]`).click(); w -= c } } else for (const i of n.items) for (let k = 0; k < i.n; k++) document.querySelector(`.good[data-id=${i.id}]`).click()
        document.querySelector('.give').click(); return } const c = document.querySelector('.talk .choices button'); if (c) c.click(); else document.querySelector('.talk')?.click() })
  }
  if (!await p.locator(stop).count()) console.log(name, 'never saw', stop)
  if (after) { await p.evaluate(async () => { const m = await import('/src/story/cases.ts'); const i = Object.values(m.INSIGHTS).find(i => sabi.state.clues.includes(i.a) && sabi.state.clues.includes(i.b)); window.pairs = [i.a, i.b] }); await p.evaluate(after) }
  await p.waitForTimeout(700); await p.screenshot({ path: `${out}/${kind}-s-${name}.png` }); await p.close()
}
const c2 = { case: 2, flags: ['lola_home'], suspects: ['lovely', 'tonyo', 'none', 'bebang'], clues: ['g_bintana', 'g_susi', 'g_lovely', 'g_wala', 'g_videoke', 'g_bigkis', 'g_live', 'g_sequin', 'g_tela', 'g_sachet', 'g_larawan', 'g_reyna78', 'g_bidyo', 'g_presyo', 'g_balot', 'g_trapal', 'g_pamaypay', 'g_pangalan'] }
const c3 = { case: 3, flags: ['lola_home', 'walang_pusa'], suspects: ['tonyo', 'lovely', 'kap', 'kap'], clues: ['m_huli', 'm_kariton', 'm_siopao', 'm_kalmot', 'm_tinik', 'm_zero', 'm_pompom', 'm_bulaklak', 'm_preno', 'm_sardinas', 'm_ayaw', 'm_baboy', 'm_allergy', 'm_ilaw', 'm_buhok', 'm_litrato', 'm_slogan', 'm_tag'] }
const all = [
  ['c2desk', { ...c2, day: 3, phase: 'night' }, '.desk'], ['c3desk', { ...c3, day: 3, phase: 'night' }, '.desk'], ['c2day', { ...c2, day: 1, step: 0 }, '.bubble.say'], ['c3day', { ...c3, day: 1, step: 0 }, '.bubble.say'], ['c3choice', { ...c3, day: 4, step: 1 }, '.talk .choices', 80],
  ['c2end', { ...c2, day: 5, step: 3, phase: 'end', ending: 'nang_buo', insights: ['g_kanto', 'g_upuan', 'g_sachet', 'g_genoveva', 'g_sabi78', 'g_suot'] }, '.nothing', 2], ['c3end', { ...c3, day: 5, step: 3, phase: 'end', ending: 'mali', flags: ['mali_tonyo'], insights: ['m_plastik'] }, '.nothing', 2], ['c3finale', { ...c3, day: 5, step: 9 }, '.bubble.say'],
  ['settings', { day: 3, step: 1 }, '.bubble.say', 40, () => document.querySelector('.gear').click()],
  ['choices', { day: 2, step: 0 }, '.talk .choices'], ['clue', { day: 1, step: 0, clues: [] }, '.pop'], ['sum', { day: 3, phase: 'night' }, '.sum'],
  ['desk', { day: 3, phase: 'night' }, '.desk'], ['faces', { day: 3, phase: 'night' }, '.faces'], ['visit', { day: 6, phase: 'night' }, '.visit'],
  ['rain', { day: 4, step: 0 }, '.bubble.say'], ['brown', { day: 5, step: 0 }, '.brownout'], ['accuse', { day: 7, step: 99 }, '.accuse'], ['ending', { day: 7, step: 99, phase: 'end', ending: 'nang_buo', insights: ['x'] }, '.nothing', 2],
  ['coins', { day: 1, step: 1, clues: [] }, '.coins'], ['share', { day: 2, step: 0 }, '.choices .share', 90], ['finale', { day: 7, step: 99 }, '.bubble.say'], ['proof', { day: 7, step: 99 }, '.proof', 90, () => {}], ['bag', { day: 3, step: 1 }, '.bag'], ['candle', { day: 5, step: 0 }, '.brownout .bubble.say', 60],
  ['notes', { day: 3, step: 1, insights: ['x'].slice(1) }, '.bubble.say', 40, () => document.querySelector('.book').click()], ['people', { day: 3, step: 1, rumors: ['tonyo'], utang: [{ who: 'sir', amt: 52, day: 3 }] }, '.bubble.say', 40, () => { document.querySelector('.book').click(); document.querySelectorAll('.tabs button')[1].click() }],
  ['shop', { day: 3, phase: 'night', ups: ['radyo'] }, '.desk', 40, () => document.querySelector('.shopup').click()],
  ['aha', { day: 3, phase: 'night' }, '.desk', 40, () => { const need = window.pairs; document.querySelector(`.board [data-id="${need[0]}"]`).click(); document.querySelector(`.board [data-id="${need[1]}"]`).click() }],
]
const want = process.argv[4]?.split(',') // e.g. coins,share
await Promise.all(all.filter(a => !want || want.includes(a[0])).map(a => run(...a)))
await b.close()

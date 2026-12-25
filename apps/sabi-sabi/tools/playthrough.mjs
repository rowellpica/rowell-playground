// Plays whole weeks in a real browser: npm run play   (needs `npm run dev -- --port 5188` running, or pass a URL)
import { launch } from './browser.mjs'
const url = (process.argv[2] ?? 'http://localhost:5188/') + '#test', b = await launch()
let bad = 0
const only = process.env.ONLY // fast | real
/** One whole case with no waiting. Also collects every word shown, to catch the wrong language on screen. */
const fast = async (no, lang, name, plan, want) => {
  const p = await (await b.newContext()).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(url); await p.waitForSelector('.new', { timeout: 8000 })
  if (await p.evaluate(() => document.documentElement.lang) !== 'en') errs.push('did not start in English')
  await p.click(`.langs [data-l=${lang}]`); await p.click(`.cases [data-n="${no}"]`)
  await p.evaluate(plan => { sabi.pace.k = 0; window.shown = new Set()
    new MutationObserver(() => { for (const e of document.querySelectorAll('.bubble p, .choices span, .sheet h2, .sheet p, .sheet button, .slip p, .daycard, .chip.day, .sheet li, .sheet dt, .stamp')) window.shown.add(e.textContent) }).observe(document.body, { childList: true, subtree: true, characterData: true })
    window.sex = plan.sex ?? 'lalaki'; window.lazy = !!plan.lazy; window.pick = (o, r) => { const f = o.findIndex(x => x.to === plan.say), k = o.findIndex(x => x.kind === 'press'); r(f >= 0 ? f : plan.random ? Math.floor(Math.random() * o.length) : k >= 0 ? k : 0) }
    Object.defineProperty(window, 'who', { get: () => { const s = [...document.querySelectorAll('.sheet')].at(-1); return s.matches('.visit') ? plan.visit : s.matches('.accuse') ? plan.accuse : 'none' }, configurable: true })
    document.querySelector('.new').click() }, plan)
  await p.waitForSelector('.ending h1', { timeout: 30000 }).catch(() => {}); const st = await p.evaluate(() => ({ end: sabi.state.ending, title: document.querySelector('.ending h1')?.textContent, clues: sabi.state.clues.length, ins: sabi.state.insights.length, money: sabi.state.money, day: sabi.state.day }))
  const wrong = await p.evaluate(l => [...window.shown].filter(t => l === 'en' ? /\b(ang|mga|hindi|kung|sa|po|ko|mo|ni|si|niya|ako)\b/i.test(t.replace(/“[^”]*”|MAY NG|BISYONG MAY/g, '')) : /\b(the|and|you|is|was|with|they|what)\b/i.test(t.replace(/“[^”]*”|thank you/gi, ''))), lang)
  const ok = st.end === want && !errs.length && !wrong.length; if (!ok) bad++
  console.log(ok ? 'ok  ' : 'BAD ', `case ${no} ${lang}`, name, '->', JSON.stringify(st), errs.join(' | '), wrong.slice(0, 6).join(' ## ')); await p.close()
}
if (only !== 'real') for (const [no, who, other] of [[1, 'sir', 'tonyo'], [2, 'bebang', 'lovely'], [3, 'kap', 'tonyo'], [4, 'mira', 'tala']]) await Promise.all(['en', 'fil'].flatMap(l => [
  fast(no, l, 'persuade', { say: 'sama', visit: who, accuse: 'none' }, 'nang_buo'), fast(no, l, 'tell everyone', { say: 'sabi', visit: who, accuse: who }, 'totoo'), fast(no, l, 'keep the secret', { say: 'lihim', visit: who, accuse: 'none' }, 'sagot'),
  fast(no, l, 'blame the wrong one', { say: 'xx', visit: 'jepoy', accuse: other, random: true }, 'mali'), fast(no, l, 'say nothing', { say: 'xx', visit: 'none', accuse: 'none', random: true }, 'sabi'),
]))
// One real day: every tap, every bag, every coin.
if (only !== 'fast') await Promise.all([['desktop keys', { width: 1440, height: 860 }, 1], ['desktop keys', { width: 1440, height: 860 }, 2], ['phone taps', { width: 390, height: 780 }, 3], ['small phone', { width: 360, height: 640 }, 2], ['phone sideways', { width: 844, height: 390 }, 3], ["phone case four", { width: 412, height: 860 }, 4], ["desktop keys", { width: 1440, height: 860 }, 4]].filter((x, i) => (!process.env.N || process.env.N.split(",").includes(String(i))) && !process.env.KIND || x[0] === process.env.KIND).map(async ([kind, vp, no]) => {
  const p = await (await b.newContext({ viewport: vp, hasTouch: !kind.startsWith('desk'), isMobile: !kind.startsWith('desk') })).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(url); await p.waitForSelector('.new', { timeout: 8000 })
  await p.evaluate(() => { sabi.pace.k = 0.02 }); await p.click(`.cases [data-n="${no}"]`); await p.fill('input', 'Rowi'); await p.click('.new'); let served = 0, day = 0
  const keys = kind.startsWith('desk'), T0 = Date.now()
  while (Date.now() - T0 < 100000) {
    const v = await p.evaluate(() => { const s = [...document.querySelectorAll('.sheet')].at(-1); return { d: sabi.state.day, sheet: !!s, go: !!s?.querySelector('.go'), bag: !!document.querySelector('.serving .bag') && !document.querySelector('.coins'), coins: !!document.querySelector('.coins'), ch: !!document.querySelector('.talk .choices'), b: !!document.querySelector('.bubble'), need: window.need } })
    day = v.d; if (day > 2) break
    const click = q => p.locator(q).first().click({ timeout: 1500 }).catch(e => errs.push(q + ' ' + e.message.split('\n').slice(0, 1)))
    if (v.sheet) { if (await p.locator(".restock").count()) { for (let k = 0; k < 40; k++) { const q = p.locator(".stock.out .buy:not(:disabled), .stock.low .buy:not(:disabled)"); if (!await q.count()) break; await q.first().click({ timeout: 1500 }) } }
      if (await p.locator('[data-g]').count()) await click('[data-g=babae]'); else if (v.go) keys ? await p.keyboard.press('Enter') : await p.locator('.sheet .go').last().click({ timeout: 1500 }).catch(() => {}); else await click('.sheet [data-c=none]') }
    else if (v.bag) { const ids = await p.evaluate(() => [...document.querySelectorAll('.good')].map(g => g.dataset.id)); for (const i of v.need.items) for (let n = 0; n < i.n; n++) keys ? await p.keyboard.press('QWERTASDFGZXCVB'[ids.indexOf(i.id)]) : await click(`.good[data-id=${i.id}]`); keys ? await p.keyboard.press('Enter') : await click('.give'); served++; if (!v.need.want) await p.waitForTimeout(60) }
    else if (v.coins) { let w = v.need.want; for (const c of [200, 100, 50, 20, 10, 5, 1]) while (w >= c) { keys ? await p.keyboard.press(String([1, 5, 10, 20, 50, 100, 200].indexOf(c) + 1)) : await click(`.coin[data-c="${c}"]`); w -= c } keys ? await p.keyboard.press('Enter') : await click('.give'); await p.waitForTimeout(60) }
    else if (v.ch) keys ? await p.keyboard.press('1') : await click('.talk .choices button')
    else if (v.b) keys ? await p.keyboard.press('Space') : await p.locator('.talk').click({ timeout: 800 }).catch(() => {})
    await p.waitForTimeout(8)
  }
  const s = await p.evaluate(() => ({ perfect: sabi.state.stats.perfect, served: sabi.state.stats.served, money: sabi.state.money })), ok = day > 2 && !errs.length && s.served - s.perfect <= 3; if (!ok) { bad++; await p.screenshot({ path: `${process.env.TMPDIR ?? "."}/sabi-${kind.replace(' ', '-')}.png` }) }
  console.log(ok ? 'ok  ' : 'BAD ', 'case', no, kind, 'reached day', day, `in ${Math.round((Date.now() - T0) / 1000)}s`, JSON.stringify(s), [...new Set(errs)].slice(0, 4).join(' | ')); await p.close()
}))
if (only !== 'real') await Promise.all(['en', 'fil'].flatMap(l => [['persuade', 'sama', 'none', 'nang_buo'], ['tell everyone', 'sabi', 'mira', 'totoo'], ['keep the secret', 'lihim', 'none', 'sagot']].map(([n, say, accuse, want]) => fast(4, l, n + ' (as a woman)', { say, visit: 'mira', accuse, sex: 'babae' }, want))))
if (only !== 'real') await Promise.all([[1, 'sir'], [2, 'bebang'], [3, 'kap'], [4, 'mira']].map(([no, who], i) => fast(no, i % 2 ? 'fil' : 'en', 'never restocks', { say: 'sama', visit: who, accuse: 'none', lazy: true }, 'nang_buo')))
await b.close(); process.exit(bad ? 1 : 0)

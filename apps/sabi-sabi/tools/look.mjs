// Plays with real clicks and saves screenshots: node tools/look.mjs <out folder> <phone|desktop> [steps]
import { launch } from './browser.mjs'
const [out, kind, max = 60, day = 1, step = 0] = process.argv.slice(2)
const size = { phone: { width: 412, height: 915 }, small: { width: 360, height: 640 }, desktop: { width: 1440, height: 860 }, wide: { width: 915, height: 412 } }[kind]
const b = await launch(), p = await b.newPage({ viewport: size, deviceScaleFactor: kind === 'desktop' ? 1 : 1.5, hasTouch: kind !== 'desktop', isMobile: kind !== 'desktop' })
p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log('LOG', m.text()))
await p.goto('http://localhost:5188/#test'); await p.waitForTimeout(700); await p.screenshot({ path: `${out}/${kind}-title.png` })
if (+day > 1) { await p.evaluate(([d, s]) => { const x = sabi.state; Object.assign(x, { day: d, step: s, name: 'Rowi', money: 640, ups: ['radyo', 'fan', 'parol'], clues: ['brownout', 'lola', 'count', 'tin', 'didal', 'bayad', 'live', 'post', 'cp', 'tape', 'kalansing', 'kulungan', 'text', 'names', 'nang', 'sulat', 'litrato', 'cora'] }); sabi.run() }, [+day, +step]) }
else { await p.fill('input', 'Rowi'); await p.click('.new'); await p.waitForTimeout(400); await p.screenshot({ path: `${out}/${kind}-how.png` }); await p.click('.go') }
await p.waitForTimeout(1000); await p.screenshot({ path: `${out}/${kind}-day.png` }); await p.waitForTimeout(1500)
const seen = {}; const shot = async k => { seen[k] = (seen[k] ?? 0) + 1; if (seen[k] <= 2) { await p.waitForTimeout(350); await p.screenshot({ path: `${out}/${kind}-${k}${seen[k]}.png` }) } }
for (let i = 0; i < +max; i++) {
  await p.waitForTimeout(160)
  const st = await p.evaluate(() => { const s = [...document.querySelectorAll('.sheet')].at(-1); return s ? 'sheet:' + s.className.replace(/sheet|can-close/g, '').trim() : document.querySelector('.serving .coins') ? 'coins' : document.querySelector('.serving .bag') ? 'bag' : document.querySelector('.talk .choices') ? 'choices' : document.querySelector('.bubble') ? 'talk' : 'none' })
  if (st.startsWith('sheet')) { await shot(st.slice(6).split(' ')[0] || 'sheet'); const g = await p.$('.sheet .go') ?? await p.$('.sheet [data-c=none], .sheet .choices button, .sheet .clue'); if (!g) break; await g.click(); continue }
  if (st === 'choices') { await shot('choices'); await p.click('.talk .choices button'); continue }
  if (st === 'bag') { const need = await p.evaluate(() => window.__need ?? null); await shot('bag'); break }
  if (st === 'talk') { await shot('talk'); await p.click('.talk .bubble'); }
}
console.log(JSON.stringify(seen)); await b.close()

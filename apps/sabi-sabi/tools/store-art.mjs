// Draws the pictures for the Google Play page: node tools/store-art.mjs   (needs `npm run dev -- --port 5188`)
import { launch } from './browser.mjs'
const out = new URL('../store/', import.meta.url).pathname, b = await launch(), bad = []
const clues = ['brownout', 'lola', 'count', 'tin', 'didal', 'bayad', 'live', 'post', 'cp', 'tape']
const base = { name: 'Alex', money: 640, ups: ['radyo', 'fan', 'parol'], clues, suspects: ['bebang', 'tonyo', 'none', 'marivic', 'sir'] }
const open = async () => { const p = await (await b.newContext({ viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5, hasTouch: true, isMobile: true })).newPage(); p.on('pageerror', e => bad.push(e.message)); await p.goto('http://localhost:5188/#test'); await p.waitForSelector('.new'); return p }
const shot = async (name, st, stop, after) => {
  const p = await open()
  if (st) { await p.evaluate(st => { sabi.pace.k = 0.05; Object.assign(sabi.state, st); sabi.run() }, { ...base, ...st })
    for (let i = 0; i < 500 && !await p.locator(stop).count(); i++) { await p.waitForTimeout(30); await p.evaluate(() => { const s = [...document.querySelectorAll('.sheet')].at(-1); if (s) { (s.querySelector('.go') ?? s.querySelector('[data-g]') ?? s.querySelector('[data-c=none]'))?.click(); return }
      if (document.querySelector('.coins')) { let w = window.need.want; for (const c of [200, 100, 50, 20, 10, 5, 1]) while (w >= c) { document.querySelector(`.coin[data-c="${c}"]`)?.click(); w -= c } document.querySelector('.give')?.click(); return }
      const n = window.need, give = document.querySelector('.give'); if (document.querySelector('.serving') && n && give) { if (!document.querySelector('.coins') && window.bagged !== n) for (const i of n.items) for (let k = 0; k < i.n; k++) document.querySelector(`.good[data-id=${i.id}]`).click(); window.bagged = n; give.click(); return }
      const c = document.querySelector('.talk .choices button'); if (c) c.click(); else document.querySelector('.talk')?.click() }) }
    if (!await p.locator(stop).count()) bad.push(name + ' never saw ' + stop)
    if (after) await p.evaluate(after) }
  await p.waitForTimeout(900); await p.screenshot({ path: `${out}phone-${name}.png` }); await p.context().close()
}
await Promise.all([shot('1-title'), shot('2-talk', { day: 2, step: 0 }, '.talk .choices'), shot('3-sell', { day: 1, step: 1, clues: [] }, '.serving .bag', () => { const i = need.items[0]; document.querySelector(`.good[data-id=${i.id}]`).click() }),
  shot('4-change', { day: 1, step: 1, clues: [] }, '.coins', async () => { for (let i = 0; i < 40 && !document.querySelector('.coin[data-c="5"]'); i++) await new Promise(r => setTimeout(r, 50)); document.querySelector('.coin[data-c="5"]')?.click() }), shot('5-clues', { day: 3, step: 1 }, '.bubble.say', () => document.querySelector('.book').click()), shot('6-connect', { day: 3, phase: 'night' }, '.desk')])
const p = await open(), faces = await p.evaluate(async () => { const A = await import('/src/art/people.ts'); return ['lola', 'tala', 'bebang', 'jepoy', 'kap'].map((c, i) => A.badge(c, ['happy', 'happy', 'sly', 'happy', 'shock'][i])) })
await p.setViewportSize({ width: 1024, height: 500 }); const q = await b.newContext({ viewport: { width: 1024, height: 500 } }).then(c => c.newPage()); await q.goto('http://localhost:5188/'); await q.waitForSelector('.new')
await q.evaluate(async f => { document.body.innerHTML = `<style>*{animation:none!important}html,body{margin:0;width:1024px;height:500px;overflow:hidden;position:static}.bg{position:absolute;inset:0;background:repeating-conic-gradient(from 0deg at 50% 80%,#14665d 0 10deg,#0f574f 10deg 20deg)}.mouth-talk{display:none}
  .sg{position:absolute;left:212px;top:44px;width:600px;height:212px;box-sizing:border-box;background:#d2323c;border:8px solid #2b1522;box-shadow:inset 0 0 0 7px #fff3d6,0 10px 0 #0a3c37;border-radius:24px;transform:rotate(-2deg);text-align:center;font:400 82px/84px Shrikhand;padding-top:12px;color:#fff3d6;text-shadow:4px 5px 0 #2b1522}.sg i{color:#ffc531;display:block}
  .f{position:absolute;bottom:-14px;width:228px;height:228px}.f svg{width:100%;height:100%;display:block}</style><div class="bg"></div>${f.map((s, i) => `<div class="f" style="left:${-2 + i * 200}px;z-index:${i === 2 ? 2 : 1};${i === 2 ? 'transform:scale(1.08);transform-origin:bottom' : ''}">${s}</div>`).join('')}<div class="sg"><i>Sabi-Sabi</i>Store</div>`; await document.fonts.load('80px Shrikhand') }, faces)
await q.screenshot({ path: out + 'feature-1024x500.png' }); await b.close(); console.log(bad.length ? bad : 'store/ pictures ready')

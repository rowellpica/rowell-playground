/** The character creator's tabs, on a desktop and a phone, and how long the small pictures take. creator.mjs <folder> */
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
setTimeout(() => { console.log('FAILED: too slow'); process.exit(1) }, 45000).unref()
const out = resolve(process.argv[2] ?? 'shots'); mkdirSync(out, { recursive: true })
const b = await chromium.launch({ channel: 'chrome', timeout: 15000, args: ['--use-angle=metal', '--enable-gpu'] })
for (const phone of [false, true]) {
  const p = await b.newPage(phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 800 } }); p.on('pageerror', e => console.log('error', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text())); p.setDefaultTimeout(8000)
  await p.goto('file://' + resolve('dist/index.html') + '#test'); await p.waitForTimeout(900)
  for (const t of ['Hair', 'Clothes', 'Extras']) { const t0 = Date.now(); await p.locator('.tabs').getByRole('button', { name: t }).click(); await p.waitForFunction(() => !game.world.booth.length); const n = await p.locator('.pics img[src]').count(), all = await p.locator('.pics img').count(); console.log(phone ? 'phone' : 'desk', t, `${n} of ${all} pictures in`, Date.now() - t0, 'ms'); await p.waitForTimeout(500); await p.screenshot({ path: `${out}/${phone ? 'p' : 'd'}-${t}.png` }); if (t === 'Clothes') { await p.evaluate(() => { document.querySelector('#sheet').scrollTop = 900 }); await p.waitForTimeout(150); await p.screenshot({ path: `${out}/${phone ? 'p' : 'd'}-${t}2.png` }) } }
}
await b.close()

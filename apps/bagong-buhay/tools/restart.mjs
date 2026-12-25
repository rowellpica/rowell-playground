/** Checks that Family, Start over really erases the life and brings back the character creator. */
import { chromium } from 'playwright-core'
import { resolve } from 'node:path'
setTimeout(() => { console.log('FAILED: took too long'); process.exit(1) }, 60000).unref()
const b = await chromium.launch({ channel: 'chrome', timeout: 15000, args: ['--use-angle=metal', '--enable-gpu'] }), p = await b.newPage({ viewport: { width: 1280, height: 800 } })
p.setDefaultTimeout(9000)
const saved = () => p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('bagong-buhay')))
try {
  await p.goto('file://' + resolve('dist/index.html') + '#test'); await p.fill('#nm', 'Ana')
  await p.locator('#sheet .go:visible').last().click(); await p.waitForFunction(() => game.world.mode === 'home'); await p.waitForTimeout(1500)
  if (await p.locator('.x:visible').count()) await p.locator('.x:visible').first().click()
  console.log('before:', await saved())
  await p.locator('#dock').getByText('Family').click(); await p.getByText('Erase this family').click(); await p.getByText('Tap again to erase').click()
  await p.waitForTimeout(3000); const left = await saved(), made = await p.locator('#nm').count()
  console.log('after:', left, 'creator showing:', !!made); if (left.length || !made) { console.log('FAILED: the old life came back'); process.exitCode = 1 } else console.log('restart works')
} catch (e) { console.log('FAILED', e.message.slice(0, 500)); process.exitCode = 1 }
await b.close()

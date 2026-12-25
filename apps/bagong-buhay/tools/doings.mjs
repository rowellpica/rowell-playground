/** Photographs every job and chore while it is being done, three pages at a time. node tools/doings.mjs <folder> */
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
setTimeout(() => { console.log('FAILED: too slow'); process.exit(1) }, 58000).unref()
const out = resolve(process.argv[2] ?? 'shots'), clip = { x: 210, y: 90, width: 480, height: 560 }; mkdirSync(out, { recursive: true })
const b = await chromium.launch({ channel: 'chrome', timeout: 15000, args: ['--use-angle=metal', '--enable-gpu'] }); let done = 0
await Promise.all([0, 1, 2].map(async part => {
  const p = await b.newPage({ viewport: { width: 900, height: 720 } }), g = (f, a) => p.evaluate(f, a), shot = n => p.screenshot({ path: `${out}/${n}.png`, clip }).then(() => done++); p.setDefaultTimeout(8000); p.on('pageerror', e => console.log('error', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text()))
  await p.goto('file://' + resolve('dist/index.html') + '#test'); await p.fill('#nm', 'Ana'); await p.getByRole('button', { name: 'Start my life' }).click(); await p.locator('.x').click(); await p.waitForTimeout(400)
  const only = process.argv[3]?.split(','), ids = (await g(() => { const w = game.world; game.s.items = game.s.items.filter(i => i.kind !== 'monobloc'); game.home(); w.hold = true; w.actors.get(game.s.me).root.position.set(0, 0, 1); return Object.keys(game.DEEDS).filter(k => !['sleep', 'swing'].includes(k)) })).filter(k => !only || only.includes(k)).filter((_, i) => i % 3 === part)
  for (const id of ids) { await g(id => { game.world.finish(); game.world.perform(game.s.me, id, 9, () => {}) }, id); await p.waitForTimeout(id === ids[0] ? 2200 : 1050); await shot(id) }
  if (part === 0) { await g(() => { game.world.finish(); game.world.perform(game.s.me, 'swing', 9, () => {}) }); await p.waitForTimeout(2300); await shot('swing') }
  if (part === 1) { await g(() => { game.world.finish(); game.world.actors.get(game.s.me).root.position.set(0, 0, 0); game.world.perform(game.s.me, 'sleep', 9, () => {}, game.s.items.find(i => i.kind === 'mattress').uid) }); await p.waitForTimeout(2300); await shot('sleep'); await g(() => { game.world.finish(); const a = game.world.actors.get(game.s.me); a.walk([]) }); await p.waitForTimeout(500); if (await g(() => game.world.actors.get(game.s.me).loose.some(o => o.g.drawRange.count !== Infinity))) console.log('FAILED: shoes and hats did not go back on') }
}))
console.log(done, 'photographed'); await b.close()

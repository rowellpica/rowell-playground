/** Close looks at hands, shoes, backs and hems. details.mjs <folder> */
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
setTimeout(() => { console.log('FAILED: too slow'); process.exit(1) }, 45000).unref()
const out = resolve(process.argv[2] ?? 'shots'); mkdirSync(out, { recursive: true })
const people = [{ body: 'fem', ring: true, outfit: 'sundress', pat: 'floral', shoes: 'slippers', shoeC: '#c8452f', style: 'long' }, { body: 'masc', outfit: 'shirt', top: '#7fb4d6', bottom: 'slacks', low: '#a47a55', shoes: 'loafers', shoeC: '#33241c' }, { body: 'fem', outfit: 'crop', top: '#eab43c', bottom: 'jeans', layer: 'denim', layerC: '#7fb4d6', shoes: 'heels', shoeC: '#8c2f45', style: 'ponytail' }, { body: 'masc', outfit: 'boxy', top: '#26304f', bottom: 'cargo', low: '#7a9b4e', shoes: 'hightops', jewel: 'watch', skin: '#9a6240' }, { body: 'fem', outfit: 'turtleneck', top: '#8c2f45', bottom: 'pleated', low: '#a47a55', lowPat: 'checks', layer: 'blazer', layerC: '#2b2c32', shoes: 'boots', shoeC: '#2b2c32', style: 'bob' }, { body: 'masc', outfit: 'tee', pat: 'breton', bottom: 'shorts', low: '#d8c7a8', shoes: 'sneakers' }]
const VIEWS = { hand: [0.16, 0.86, 0.1, 0.8, 0.9], feet: [0, 0.14, 0, 1.15, 0.55], waist: [0, 1.12, 0, 1.9, 0.35], back: [0, 1.0, 0, 3.6, 2.7] }
const b = await chromium.launch({ channel: 'chrome', timeout: 15000, args: ['--use-angle=metal', '--enable-gpu'] })
await Promise.all([[0, 1, 2], [3, 4, 5]].map(async ids => {
  const p = await b.newPage({ viewport: { width: 560, height: 560 } }); p.on('pageerror', e => console.log('error', e.message)); await p.goto('file://' + resolve('dist/index.html') + '#test'); await p.waitForFunction(() => window.game?.world)
  await p.evaluate(all => { document.querySelector('#sheet').hidden = true; document.body.classList.remove('open'); game.world.cover(0, 0); const { L, world } = game; world.lineup(all.map(o => L.plainLook({ skin: '#dba277', hair: '#3d2620', ...o }))) }, people); await p.waitForTimeout(500)
  for (const i of ids) for (const [n, v] of Object.entries(VIEWS)) { await p.evaluate(([i, v]) => { game.world.lineupView('face1'); const a = game.world.lined, s = game.world.still; a.forEach((q, j) => { q.root.visible = j === i; q.stand(-1) }); s[0].set(a[i].root.position.x + v[0], v[1], v[2]); s[1] = v[3]; s[2] = v[4] }, [i, v]); await p.waitForTimeout(130); await p.screenshot({ path: `${out}/d-${n}-${i}.png` }) }
})); await b.close()

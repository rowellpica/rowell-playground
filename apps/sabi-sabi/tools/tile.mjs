// Puts several screenshots side by side: node tools/tile.mjs out.png height a.png b.png ...
import { readFileSync } from 'node:fs'
import { launch } from './browser.mjs'
const [out, h, ...f] = process.argv.slice(2), b = await launch(), p = await b.newPage({ viewport: { width: 1500, height: 100 } })
await p.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;gap:6px;background:#888;width:max-content;max-width:1900px">${f.map(x => `<img style="height:${h}px" src="data:image/png;base64,${readFileSync(x).toString('base64')}">`).join('')}`)
await p.locator('body').screenshot({ path: out }); await b.close()

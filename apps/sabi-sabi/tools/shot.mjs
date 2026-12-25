import { launch } from './browser.mjs'
const [url, out, w = 1400, h = 740] = process.argv.slice(2)
const b = await launch(), p = await b.newPage({ viewport: { width: +w, height: +h } })
p.on('pageerror', e => console.log('ERR', e.message)); await p.goto(url); await p.waitForTimeout(700); await p.screenshot({ path: out }); await b.close()

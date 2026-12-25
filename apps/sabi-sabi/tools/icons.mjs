// Draws the app icon, start screen and web icon from the game's own art: node tools/icons.mjs (needs `npm run dev -- --port 5188`)
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { launch } from './browser.mjs'
const b = await launch(), p = await b.newPage(); await p.goto('http://localhost:5188/'); await p.waitForSelector('.new', { timeout: 8000 })
const svg = await p.evaluate(async () => { const m = await import('/src/art/people.ts'); return m.badge('bebang', 'sly') })
const shot = async (w, h, html, file, clear) => { const q = await b.newPage({ viewport: { width: w, height: h } }); await q.setContent(`<style>.mouth-talk{visibility:hidden}*{margin:0}body{width:${w}px;height:${h}px;overflow:hidden;position:relative}svg{position:absolute;display:block}</style>${html}`); await q.screenshot({ path: file, omitBackground: clear }); await q.close() }
const face = (s, k, y = 0) => `<div style="position:absolute;width:${s * k}px;height:${s * k}px;left:${s * (1 - k) / 2}px;top:${s * ((1 - k) / 2 + y)}px">${svg.replace('<svg ', '<svg width="100%" height="100%" ')}</div>`
const rays = 'background:repeating-conic-gradient(from 0deg at 50% 62%,#ffc531 0 12deg,#ffb31f 12deg 24deg)'
mkdirSync('public', { recursive: true }); mkdirSync('store', { recursive: true })
for (const [f, s] of [['public/icon.png', 192], ['store/icon-512.png', 512]]) await shot(s, s, `<div style="position:absolute;inset:0;${rays}"></div>${face(s, 0.98, 0.06)}`, f)
const res = 'android/app/src/main/res'
if (existsSync(res)) {
  for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
    await shot(108 * k, 108 * k, face(108 * k, 0.72, 0.03), `${res}/mipmap-${d}/ic_launcher_foreground.png`, true)
    for (const [n, r] of [['ic_launcher', '22%'], ['ic_launcher_round', '50%']]) await shot(48 * k, 48 * k, `<div style="position:absolute;inset:0;overflow:hidden;border-radius:${r};${rays}">${face(48 * k, 0.94, 0.05)}</div>`, `${res}/mipmap-${d}/${n}.png`, true)
  }
  for (const d of readdirSync(res)) if (/^drawable-(land|port)/.test(d)) rmSync(`${res}/${d}/splash.png`, { force: true })
  writeFileSync(`${res}/values/ic_launcher_background.xml`, '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#FFC531</color>\n</resources>\n')
}
await b.close()

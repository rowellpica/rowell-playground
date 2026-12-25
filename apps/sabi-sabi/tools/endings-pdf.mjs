// Makes docs/ENDINGS.pdf, a guide to every ending: node tools/endings-pdf.mjs   (needs `npm run dev -- --port 5188`)
import { readFileSync } from 'node:fs'
import { launch } from './browser.mjs'
const D = JSON.parse(readFileSync(new URL('../docs/endings.json', import.meta.url), 'utf8'))
const b = await launch(), p = await b.newPage(); await p.goto('http://localhost:5188/'); await p.waitForSelector('.new'); await p.evaluate(() => document.fonts.ready)
await p.evaluate(async D => {
  const C = await import('/src/story/cases.ts'), I = await import('/src/i18n.ts'), A = await import('/src/art/people.ts'), P = await import('/src/story/people.ts'); I.setLang('en')
  const t = x => I.t(x), KIND = ['nang_buo', 'totoo', 'sagot', 'mali', 'sabi'], MOOD = { good: 'Happy', mid: 'Bittersweet', sad: 'Sad' }
  const face = (c, ex) => `<i class="f">${A.badge(c, ex)}</i>`
  const total = C.CASES.length * 5
  const cover = `<section class="cover1"><h1><span>Sabi-Sabi</span> <span>Store</span></h1><h2>All ${total} endings</h2><div class="heads">${['bebang', 'mira', 'lola', 'kap', 'tala'].map(c => face(c, 'happy')).join('')}</div>
    <p class="warn"><b>Spoilers.</b> This guide gives away every culprit. Don’t show it to anyone who will test the game.</p>
    <h3>How an ending is decided</h3><p>Every case has five endings, and all four cases use the same rules. On the last night before the big event you visit one person. The next evening, the whole street asks you who did it.</p>
    <table><tr><th>Ending</th><th>What you do</th><th>Mood</th></tr>${D.rules.map(([a, b, c]) => `<tr><td><b>${a}</b></td><td>${b}</td><td>${c}</td></tr>`).join('')}</table>
    <p><b>Key connections</b> are pairs of clues you join at night. Each case has five that point to the culprit.</p>
    <p><b>Enough proof</b> means any one of these: two of the three final questions right, four key connections found, or a private confession the night before.</p></section>`
  const pages = C.CASES.map(c => `<section><div class="hd"><b>Case ${c.no}</b><h2>${t(c.title)}</h2><p>${D.cases[c.no].setup}</p></div>
    <div class="truth">${face(c.culprit, 'sad')}<p><b>The culprit is ${t(P.PEOPLE[c.culprit].name)}.</b> ${D.cases[c.no].truth}</p></div>
    ${KIND.map((k, i) => { const e = c.endings[k]; return `<article class="m-${e.tone}"><div class="num">${i + 1}</div><div><h3>${t(e.title)} <em>${MOOD[e.tone]}</em></h3><p class="q">“${t(e.line)}”</p><p>${D.ends[c.no + '-' + k]}</p><p class="howto"><b>How to get it:</b> ${D.how[k].replaceAll('{c}', t(P.PEOPLE[c.culprit].name)).replaceAll('{lead}', D.cases[c.no].event)}</p></div></article>` }).join('')}</section>`)
  I.crush.boys = false; const girls = ['tala', 'bea', 'dani', 'mira'].map(c => face(c, 'happy')); I.crush.boys = true; const boys = ['tala', 'bea', 'dani', 'mira'].map(c => face(c, 'happy')); I.crush.boys = false
  const extra = `<section><div class="hd"><b>Case 4 extra</b><h2>Who gets the garland?</h2><p>${D.garland.lead}</p></div>
    <table class="pick4"><tr><th>If you’re a man</th><th>If you’re a woman</th><th>Who they are</th><th>If they say yes</th></tr>${D.garland.rows.map((r, i) => `<tr><td>${girls[i]}<b>${r[0]}</b></td><td>${boys[i]}<b>${r[1]}</b></td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</table>
    <h3>What the garland changes</h3><ul>${D.garland.notes.map(n => `<li>${n}</li>`).join('')}</ul></section>`
  document.head.insertAdjacentHTML('beforeend', `<style>@page{size:A4;margin:0}html,body{background:#fff!important;height:auto!important;overflow:visible!important;position:static!important;user-select:text}*{animation:none!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    body{font:500 10.6pt/1.42 "Grandstander Variable",sans-serif;color:#2b1522;margin:0}section{box-sizing:border-box;width:210mm;height:296.5mm;padding:10mm 15mm 8mm;break-after:page;overflow:hidden;background:#fff9ec;border-top:7mm solid #14665d}section:last-child{break-after:auto}
    h1{font:400 50pt/1 Shrikhand;color:#d2323c;margin:3mm 0 1mm}h2{font:400 24pt/1.1 Shrikhand;color:#d2323c;margin:0 0 2mm}h3{font:400 13.5pt/1.2 "Lilita One";margin:0 0 1mm}p{margin:0 0 2mm}.hd b{font:400 11pt "Lilita One";color:#14665d}
    .cover1 h3{margin-top:6mm}.heads{display:flex;gap:4mm;margin:5mm 0}.f{display:inline-block;width:17mm;height:17mm;border-radius:50%;overflow:hidden;background:#8fd6c9;border:.7mm solid #2b1522;flex:none}.f svg{width:100%;height:100%;display:block}.heads .f{width:28mm;height:28mm}.mouth-talk{display:none}
    .warn{background:#ffe08a;border:.6mm solid #2b1522;border-radius:3mm;padding:3mm 4mm}table{border-collapse:collapse;width:100%;margin:3mm 0 5mm}td,th{text-align:left;vertical-align:middle;padding:2.4mm 2.5mm;border-bottom:.3mm solid #cbb79a}th{font:400 10.5pt "Lilita One";color:#14665d}
    .truth{display:flex;gap:4mm;align-items:center;background:#e2f1ea;border-radius:3mm;padding:3mm 4mm;margin:2mm 0 3.5mm}.truth p{margin:0}
    article{display:flex;gap:4mm;background:#fff;border:.6mm solid #2b1522;border-radius:3mm;padding:3mm 4mm 2mm;margin-bottom:2.5mm}article>div:last-child{flex:1}article p{margin:0 0 1.2mm}.num{font:400 20pt/1 Shrikhand;width:8mm;flex:none;color:#d2323c}.m-good{background:#fff0b8}.m-sad{background:#e4e5f2}em{font:600 9pt "Grandstander Variable";float:right;color:#6b5560}.q{font-style:italic;color:#6b4a40}.howto{font-size:9.8pt}
    .pick4 td:nth-child(-n+2){text-align:center;width:27mm}.pick4 td b{display:block}.pick4 .f{width:20mm;height:20mm}ul{margin:0;padding-left:5mm}li{margin-bottom:2mm}</style>`)
  document.body.innerHTML = cover + pages.join('') + extra; document.title = 'Sabi-Sabi Store: all endings'; await Promise.all(['1em Shrikhand', '1em "Lilita One"', '1em "Grandstander Variable"'].map(f => document.fonts.load(f)))
  for (const s of document.querySelectorAll('section')) if (s.scrollHeight > s.clientHeight + 1) throw new Error('page too full: ' + s.querySelector('h2').textContent + ' ' + (s.scrollHeight - s.clientHeight))
}, D)
await p.pdf({ path: new URL('../docs/ENDINGS.pdf', import.meta.url).pathname, preferCSSPageSize: true, printBackground: true, tagged: true }); await b.close(); console.log('docs/ENDINGS.pdf')

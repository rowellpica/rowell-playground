// Prints a whole case as text, for proofreading: node tools/transcript.mjs [case 1-3] [en|fil]
import { launch } from './browser.mjs'
const [no = '1', lang = 'en'] = process.argv.slice(2), b = await launch(), p = await b.newPage(); await p.goto('http://localhost:5188/')
console.log(await p.evaluate(async ([no, l]) => {
  const E = await import('/src/engine.ts'), C = await import('/src/story/cases.ts'), I = await import('/src/i18n.ts'), out = [], w = x => out.push(x); I.setLang(l)
  const c = C.CASES[no - 1], s = E.newState('Rowi', 3, c.no, c.flags), t = x => I.t(x).replaceAll('{me}', 'Rowi')
  const io = { say: (a, e, x) => w(`${a} (${e}): ${t(x)}`), me: x => w(`  ME: ${t(x)}`), narr: x => w(`  -- ${t(x)}`), clue: k => w(`  [CLUE ${t(c.clues[k].title)}: ${t(c.clues[k].text)}]`), heart: (a, n) => w(`  [${a} ${n > 0 ? '+' : ''}${n}]`), money: n => w(`  [₱${n}]`), fx: n => w(`  [${n}]`), order: o => { w(`  ORDER: ${t(o.say)}`); return { perfect: true, tip: 1, lost: 0 } },
    choose: o => { let k = o.findIndex(x => x.kind === 'press'); if (k < 0) k = 0; w('  ? ' + o.map((x, i) => (i === k ? '>' : '') + `${x.kind[0] === 's' ? '$' : ''}${t(x.label)}`).join(' | ')); return k } }
  for (const [i, d] of c.days.entries()) { w(`\n==== ${t(d.name)}: ${t(d.title)}`); s.day = i + 1; for (const q of d.queue) if (q !== 'x') { w('--- ' + q); await E.runScene(c.scenes[q], s, io) } for (const k of Object.keys(c.insights)) if (C.pairFor(k, s.clues)) E.add(s.insights, k); if (d.night) { const n = d.night === 'visit' ? 'v_' + c.culprit : d.night; w('--- night ' + n); await E.runScene(c.scenes[n], s, io) } }
  for (const [n, ls] of Object.entries({ GATHERING: c.gather(s), CONFESSES: [...c.confess, ...c.after(s)], EXPOSED: c.exposed(s), SECRET: c.covered(s), ...Object.fromEntries(c.suspects.filter(x => x !== c.culprit).map(x => ['WRONG ' + x, c.wrong(x, s)])), 'NO PROOF': c.weak(true, s), 'SAID NOTHING': c.weak(false, s) })) { w(`\n==== ${n}`); for (const x of ls) w(`${x[0]}: ${t(x[2])}`) }
  return out.join('\n')
}, [no, lang])); await b.close()

import { add, applyOrder, coreCount, GAMOT, has, heart, newDay, newState, runScene, total, UPS, type IO, type Opt } from '../engine'
import { fame, goalDone, goalOf, left as leftOf, PRIZE, queueOf, run as dash, settle, setUp, shortOf, stars } from '../stock'
import type { OrderResult } from '../engine'
import type { CharId, Expr, Order, State, UpId } from '../types'
import { crush, lang, onLang, setLang, t as tr, type Lang } from '../i18n'
import { ENDING_IDS, type EndingId, type Kind, type Line } from '../story/case'
import * as C from '../story/cases'
import { CASES, caseOf, CLUES, coreOf, findInsight, INSIGHTS, pairFor } from '../story/cases'
import { askFor, extra } from '../story/extras'
import { PEOPLE } from '../story/people'
import { badge, portrait } from '../art/people'
import { cat, fan, icon, item, ITEM_NAME, radyo } from '../art/things'
import { street } from '../art/street'
import { both } from '../i18n'
import { apply, blip, play, sfx, vol, wake } from '../audio'
import * as saves from '../save'
import { shareCard } from './card'
import { counts, market, serve, shelf, soldOut } from './shop'
import { $, $$, esc, h, pace, peso, sleep } from './dom'

const KIND: Record<Kind, [string, string]> = { nakita: ['NAKITA', 'SEEN'], sabi: ['SABI LANG', 'HEARSAY'], gamit: ['EBIDENSYA', 'EVIDENCE'] }
// English unless the player chose Filipino, whatever language the phone is in.
const opts = { speed: 1, lang: 'en' as Lang }
const keep = () => { Object.assign(saves.doc.opts, { speed: opts.speed, lang: opts.lang, ...vol }); saves.persist() }
const speak = (l: Lang) => { opts.lang = l; keep(); setLang(l) }
function recall() { const o = saves.doc.opts; if ([0, 1, 2].includes(o.speed!)) opts.speed = o.speed!; if (o.lang === 'fil' || o.lang === 'en') opts.lang = o.lang; vol.sound = o.sound ?? vol.sound; vol.music = o.music ?? vol.music }

let S: State, app: HTMLElement
/** Story text for the screen, in the language in use. */
const say = (raw: string) => esc(tr(raw).replaceAll('{me}', S.name))
const seenIn = (no: number) => saves.seen(no).length
/** In Case 3 the cat is the mystery, so nothing on screen may show her until she is home. */
const noCat = () => has(S.flags, 'walang_pusa') && !(has(S.flags, 'plano_lihim') && S.day === caseOf(S).days.length)
let onStage: { id: CharId; ex: Expr; seed: number } | null = null
/** Lines said in the current talk, so a tap that came too fast can be looked up. */
let log: (() => string)[] = []

// ---------- frame ----------
export function boot(el: HTMLElement) {
  app = el; recall(); setLang(opts.lang); onLang(words)
  addEventListener('keydown', e => {
    if (e.repeat) return
    const sheet = document.querySelector('.sheet:last-of-type')
    if (e.key === 'Escape') { if (sheet?.matches('.can-close')) $('.x', sheet).click(); else if (!sheet && S?.phase === 'day') notebook(); return }
    if (/^[1-9]$/.test(e.key) && !(document.activeElement instanceof HTMLInputElement)) { const c = $$('.choices button', sheet ?? app)[+e.key - 1]; if (c) { e.preventDefault(); c.click() } return }
    if ((e.key === ' ' || e.key === 'Enter') && !(e.target as HTMLElement).closest('button,input')) { const b = document.querySelector<HTMLElement>('.sheet:last-of-type .go'); if (b) { e.preventDefault(); b.click() } else if (next) { e.preventDefault(); next() } }
  })
  addEventListener('pointerdown', wake); addEventListener('keydown', wake)
  document.addEventListener('visibilitychange', () => { if (document.hidden) play(''); else mood() })
  title()
}

function frame() {
  app.innerHTML = `<main class="game"><section class="scene"><div class="sky"></div><div class="world"></div><div class="rain"></div><div class="stand"></div>
    <div class="front"><div class="hang">${hang()}</div><i class="post l"></i><i class="post r"></i><div class="counter"><span class="muning">${cat}</span><span class="ups"></span></div></div><div class="dark"></div><div class="floaters"></div>
    <header><div class="chip day"></div><div class="chip money" title="${tr('Laman ng kaha', 'Cash box')}"></div><span class="grow"></span><button class="chip book" aria-label="${tr('Listahan', 'Notebook')}">${icon('list')}<b></b><kbd>Esc</kbd></button><button class="chip gear" aria-label="${tr('Mga setting', 'Settings')}">☰</button></header></section>
    <section class="panel"><div class="wallsign" aria-hidden="true"></div><div class="talk"></div><div class="shop"></div></section></main>`
  $('.book').onclick = () => notebook(); $('.gear').onclick = settings
  $('.scene').onclick = e => { if (!(e.target as HTMLElement).closest('button')) { if ((e.target as HTMLElement).closest('.muning')) meow(); next?.() } }
  $('.talk').onclick = e => { if (!(e.target as HTMLElement).closest('button')) next?.() }
  new ResizeObserver(() => $('.game')?.style.setProperty('--ph', $('.panel').offsetHeight + 'px')).observe($('.panel'))
  dress()
}
const hang = () => (['shampoo', 'kape', 'chichirya', 'shampoo', 'kape', 'chichirya', 'shampoo', 'kape', 'chichirya', 'shampoo'] as const).map((id, i) => `<span style="--d:${i * -0.7}s">${item(id)}${item(id)}${i % 3 === 1 ? '' : item(id)}</span>`).join('')
let meows = 0
function meow() { sfx('heart'); floater(['Meow.', 'Prrr…', tr('Nakita niya. Hindi siya magsasalita.', 'She saw it all. She won’t talk.'), 'Meow?', tr('Tulog ulit.', 'Asleep again.')][meows++ % 5], 'cat') }

/** Street, weather, lights and the things bought for the store. */
function dress() {
  const c = caseOf(S), d = c.days[S.day - 1], g = $('.game'), night = S.phase === 'night'
  g.dataset.weather = d.weather; g.classList.toggle('night', night); g.classList.toggle('nocat', noCat()); g.classList.toggle('nofan', c.no === 2) // she left it at the videoke
  const w = $('.world'), key = S.day + '|' + S.ups.includes('parol'); if (w.dataset.k !== key) { w.dataset.k = key; w.innerHTML = street(c.no === 1 ? S.day : c.no === 2 ? 7 : c.no === 4 ? 5 : 3, S.ups.includes('parol')) }
  g.style.setProperty('--t', String(night ? 1 : Math.min(1, S.step / queueOf(S).length)))
  $('.ups').innerHTML = (S.ups.includes('radyo') ? `<span class="radyo">${radyo}</span>` : '') + (S.ups.includes('fan') ? `<span class="bent">${fan}</span>` : '')
  $('.shop').innerHTML = shelf(S); counts(S); $$('.good').forEach(b => { (b as HTMLButtonElement).disabled = true })
  words(); hud(); mood()
}
/** The words around the scene. Runs again when the language changes. The store sign stays in Filipino: it is a clue. */
function words() {
  if (!document.querySelector('.game:not(.title)')) return
  const c = caseOf(S), d = c.days[S.day - 1], left = c.days.length - S.day, fixed = c.no > 1 || S.day > 1 || S.step > 4
  $('.day').innerHTML = `<b>${tr(d.name)}</b><small>${left ? tr(`${left} araw pa`, `${left} day${left > 1 ? 's' : ''} left`) : tr(c.lastDay)}</small>`
  $('.wallsign').innerHTML = `<div class="cal"><b>${tr(c.month)}</b><i>${c.date + S.day}</i><small>${tr(d.name)}</small></div><p>BAWAL<br>UMUTANG<br><span class="${fixed ? 'fixed' : ''}">NG${fixed ? '<em>nang</em>' : ''}</span> WALANG<br>PAALAM</p>`
  $$('.good:not([data-off])').forEach(b => { const n = tr(ITEM_NAME[b.dataset.id as keyof typeof ITEM_NAME]); $('b', b).textContent = n; b.setAttribute('aria-label', n) }); counts(S)
}
function hud() { $('.money').textContent = peso(S.money); const n = $('.book b'); n.textContent = String(S.clues.length); n.hidden = !S.clues.length }
function mood() { if (!S || !document.querySelector('.game')) return play(document.querySelector('.title') ? 'day' : ''); play(S.phase === 'night' ? 'night' : S.day === caseOf(S).days.length ? 'pista' : caseOf(S).days[S.day - 1].weather === 'ulan' ? 'rain' : 'day') }
const save = () => saves.putRun(S)

// ---------- the person at the window ----------
async function enter(id: CharId, ex: Expr = 'normal', seed = 1) {
  if (onStage?.id === id && onStage.seed === seed) { if (onStage.ex !== ex) { onStage.ex = ex; face(id, ex, seed) } return }
  if (onStage) await leave(true)
  onStage = { id, ex, seed }; face(id, ex, seed)
  const st = $('.stand'), phone = id === 'lola' && !has(S.flags, 'lola_home'); st.className = `stand in ${phone ? 'phone' : ''}`; sfx(phone ? 'tap' : 'enter')
  await sleep(430); st.classList.remove('in')
}
const face = (id: CharId, ex: Expr, seed: number) => { $$('.crowd [data-who]').forEach(c => c.classList.toggle('gone', c.dataset.who === id)); $('.stand').innerHTML = portrait(id, ex, seed) }
async function leave(fast = false) { if (!onStage) return; const st = $('.stand'); st.classList.add('out'); await sleep(fast ? 170 : 330); st.innerHTML = ''; st.className = 'stand'; onStage = null }

function floater(text: string, kind = '') { const f = h(`<span class="floater ${kind}">${esc(text)}</span>`); $('.floaters')?.append(f); setTimeout(() => f.remove(), 1900) }

// ---------- talking ----------
let next: (() => void) | null = null
const tap = () => new Promise<void>(r => { if (!pace.k) return r(); next = () => { next = null; sfx('tap'); r() } })

let hushBubble = () => {}
/** name and text are story text: they are looked up again if the language changes while they are on screen. */
async function bubble(kind: string, name: string, color: string, raw: string, pitch: number) {
  hushBubble(); const el = $('.talk'), who = () => kind === 'me' ? esc(S.name) : esc(tr(name)); log.push(() => `<p class="${kind}">${name ? `<b style="--c:${color}">${who()}</b> ` : ''}${say(raw)}</p>`)
  el.innerHTML = `<div class="bubble ${kind}" style="--c:${color}" aria-live="polite">${name ? `<b class="who">${who()}</b>` : ''}<p></p><i class="more">▼</i></div>`
  const p = $('p', el), b = $('.bubble', el), st = $('.stand')
  hushBubble = onLang(() => { p.innerHTML = say(raw); if (name) $('.who', b).innerHTML = who() })
  if (pace.k && opts.speed) {
    // every letter is laid out at once and revealed in turn, so words never jump to the next line
    p.innerHTML = tr(raw).replaceAll('{me}', S.name).replaceAll("'", '’').split(/(\s+)/).map(w => /^\s+$/.test(w) ? ' ' : `<span class="w">${[...w].map(c => `<s>${esc(c)}</s>`).join('')}</span>`).join('')
    const ls = $$('s', p); let i = 0, skip = false; next = () => { skip = true }
    if (pitch) st.classList.add('talking')
    while (i < ls.length && !skip) { const c = ls[i].textContent!; ls[i++].className = 'on'; if (pitch && i % 2 && /\w/.test(c)) blip(pitch); await sleep((/[.!?…]/.test(c) ? 210 : /[,:]/.test(c) ? 100 : 24) / opts.speed) }
    st.classList.remove('talking')
  }
  p.innerHTML = say(raw); b.classList.add('done'); await tap()
}

function choose(o: Opt[], left: number): Promise<number> {
  return new Promise(r => {
    const el = $('.talk'); el.querySelector('.choices')?.remove(); $('.bubble', el)?.classList.remove('done')
    const box = h('<div class="choices"></div>'); let hush = () => {}
    const done = (i: number) => { hush(); box.remove(); r(i) }
    const draw = () => {
      box.innerHTML = `${left ? `<p class="left">${tr('Tanong na natitira:', 'Questions left:')} <b>${'●'.repeat(left)}</b></p>` : ''}${o.map((x, i) => `<button class="${x.kind}"><kbd>${i + 1}</kbd>${x.kind === 'share' ? `<em>${tr('TSISMIS', 'GOSSIP')}</em>` : x.kind === 'press' ? `<em>${tr('USISA', 'DIG')}</em>` : ''}<span>${say(x.label)}</span></button>`).join('')}`
      $$('button', box).forEach((b, i) => b.onclick = () => { sfx('tap'); done(i) })
    }
    draw(); hush = onLang(draw); el.append(box); el.scrollTop = 1e4
    if (!pace.k) (window as unknown as { pick: (o: Opt[], n: (i: number) => void) => void }).pick(o, done)
  })
}

async function doOrder(o: Order, honest: boolean, neighbor = true): Promise<OrderResult> {
  const g = $('.game'), was = onStage && { ...onStage }, short = shortOf(S, o); let got: Order | undefined, rush = false; g.classList.add('serving')
  if (short.length) {
    if (was) { onStage!.ex = 'worried'; face(was.id, 'worried', was.seed) }
    const how = pace.k ? await soldOut($('.talk'), S, o, short, neighbor) : 'sorry'
    if (how === 'run') { const before = S.money; dash(S, short); rush = true; hud(); floater(peso(S.money - before), 'minus'); counts(S) }
    else { got = leftOf(S, o); o = got }
  }
  if (!o.items.length) { g.classList.remove('serving'); return { perfect: false, tip: 0, lost: 0, got } }
  const goal = goalDone(S)
  const r = pace.k ? await serve($('.talk'), S, o, honest, rush, (ok, line) => {
    if (!was) return; const ex: Expr = ok ? 'happy' : 'worried'; onStage!.ex = ex; face(was.id, ex, was.seed); if (line) floater(line, 'say')
  }) : { perfect: true, tip: 2, lost: 0 }
  setTimeout(() => { counts(S); if (!goal && goalDone(S) && goalOf(S)!.need > 1) { sfx('good'); floater(tr('Naabot ang layunin ngayon!', 'Today’s goal reached!'), 'plus') } })
  g.classList.remove('serving'); return got ? { ...r, perfect: false, tip: 0, got } : r
}

const AWAY = both('Binili nila ang kulang sa mini-mart, saka bumalik. Nagmamadali na sila ngayon. || They got the rest at the mini-mart and came back. Now they’re in a hurry.')
const io: IO = {
  async say(who, ex, text) { await enter(who, ex); await bubble('say', PEOPLE[who].name, PEOPLE[who].color, text, PEOPLE[who].pitch * (crush.boys && CRUSHES.has(who) ? 0.68 : 1)) },
  me: text => bubble('me', S.name, '#0f7a6c', text, 0),
  narr: text => bubble('narr', '', '#fff', text, 0),
  choose,
  async order(o) { const r = await doOrder(o, true); setTimeout(hud); return r },
  async clue(id) { hud(); await clueCard(id) },
  async soldOut(who) {
    if (who !== 'lola') await enter(who, 'worried')
    await bubble('narr', '', '#fff', AWAY, 0)
  },
  heart(who, n) { sfx(n > 0 ? 'heart' : 'hurt'); floater(n > 0 ? `${'♥'.repeat(Math.min(2, n))} ${tr(`Tiwala ni ${PEOPLE[who].name}`, `${PEOPLE[who].name} trusts you more`)}` : tr(`Bumaba ang tiwala ni ${PEOPLE[who].name}`, `${PEOPLE[who].name} trusts you less`), n > 0 ? 'plus' : 'minus') },
  money(n) { setTimeout(hud); sfx(n > 0 ? 'cash' : 'coin'); floater((n > 0 ? '+' : '') + peso(n), n > 0 ? 'plus' : 'minus') },
  async fx(name) {
    sfx(name)
    if (name === 'brownout') { $('.game').classList.add('brownout'); await sleep(900) }
    if (name === 'ring') await sleep(500)
  },
}

// ---------- sheets ----------
function sheet(cls: string, inner: string, close = false): HTMLElement {
  const el = h(`<div class="sheet ${cls} ${close ? 'can-close' : ''}" role="dialog" aria-modal="true"><div class="paper">${close ? `<button class="x" aria-label="${tr('Isara', 'Close')}">✕</button>` : ''}${inner}</div></div>`)
  app.append(el); if (close) { $('.x', el).onclick = () => { sfx('tap'); el.remove() }; el.onclick = e => { if (e.target === el) el.remove() } }
  return el
}
const go = (el: HTMLElement, sel = '.go') => new Promise<void>(r => { const b = $(sel, el); b.onclick = () => { sfx('tap'); el.remove(); r() }; if (!pace.k) b.click() })

const card = (id: string, extra = '') => { const c = CLUES[id]; return `<div class="clue ${c.kind} ${extra}" data-id="${id}"><span class="ic">${icon(c.icon)}</span><div><b>${say(c.title)}</b><p>${say(c.text)}</p><small>${say(c.from)}</small></div><span class="stamp">${tr(...KIND[c.kind])}</span></div>` }

async function clueCard(id: string) {
  sfx('clue'); const b = $('.book'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump')
  await go(sheet('pop', `<h3>${tr('Nadagdag sa listahan', 'Added to your notebook')}</h3>${card(id)}<button class="big go">${tr('Isulat', 'Write it down')}</button>`))
}

function notebook(tab = 'clue') {
  sfx('bill'); const el = sheet('book-sheet', '', true), p = $('.paper', el)
  const draw = (t: string) => {
    p.querySelectorAll('.tabs,.page').forEach(x => x.remove())
    p.append(h(`<nav class="tabs">${[['clue', `${tr('Bakas', 'Clues')} (${S.clues.length})`], ['tao', tr('Mga tao', 'People')], ['log', tr('Usapan', 'Talk')]].map(([k, n]) => `<button data-t="${k}" class="${k === t ? 'on' : ''}">${n}</button>`).join('')}</nav>`))
    const page = h('<div class="page"></div>'), goal = goalOf(S)
    if (t === 'clue') page.innerHTML = (goal ? `<p class="goal ${goalDone(S) ? 'ok' : ''}"><b>${tr('Layunin ngayon', 'Today’s goal')}</b> ${say(goal.text)} <em>${goalDone(S) ? '✓' : goal.need > 1 ? `${goal.now(S)}/${goal.need}` : ''}</em></p>` : '') + (S.insights.length ? `<h4>${tr('Napagtanto mo', 'What you worked out')}</h4><div class="ins">${S.insights.map(i => `<p><b>${say(INSIGHTS[i].title)}</b> ${say(INSIGHTS[i].text)}</p>`).join('')}</div>` : '') + (S.clues.length ? `<h4>${tr('Mga bakas', 'Clues')}</h4><div class="grid">${[...S.clues].reverse().map(c => card(c)).join('')}</div>` : `<p class="empty">${tr('Wala pang nakasulat. Makinig ka muna.', 'Nothing written yet. Listen first.')}</p>`)
    if (t === 'tao') page.innerHTML = `<div class="people">${([...caseOf(S).suspects.filter(x => x !== 'lola'), 'buknoy', 'lola'] as CharId[]).map(c => { const bio = { ...PEOPLE[c], ...caseOf(S).bios[c] }; const u = S.utang.filter(x => x.who === c).reduce((a, x) => a + x.amt, 0); return `<div class="pers">${badge(c)}<div><b>${tr(PEOPLE[c].name)}</b><small>${c === 'bebang' && !has(S.clues, 'g_pangalan') ? '' : esc(tr(PEOPLE[c].full)) + ' · '} ${say(bio.job)}</small><p>${say(bio.bio)}</p>${c === 'lola' ? '' : `<span class="hearts" aria-label="${tr(`Tiwala: ${heart(S, c)} sa 5`, `Trust: ${heart(S, c)} of 5`)}">${'♥'.repeat(heart(S, c))}<i>${'♥'.repeat(5 - heart(S, c))}</i></span>`}${u ? `<em>${tr('Utang', 'Owes')}: ${peso(u)}</em>` : ''}${has(S.rumors, c) ? `<em class="r">${tr('Ikinalat mo', 'You spread gossip')}</em>` : ''}</div></div>` }).join('')}</div>`
    if (t === 'log') page.innerHTML = `<div class="log">${log.slice(-40).map(f => f()).join('') || `<p class="empty">${tr('Wala pang usapan ngayon.', 'No talk yet today.')}</p>`}</div>`
    p.append(page); if (t === 'log') page.scrollTop = 1e6
    $$('.tabs button', p).forEach(b => b.onclick = () => { sfx('tap'); draw(b.dataset.t!) })
  }
  draw(tab)
}

function settings() {
  const el = sheet('small', `<h2>${tr('Pahinga muna', 'Take a break')}</h2><div class="set"><button data-k="lang">${tr('Wika', 'Language')} <b>${tr('Filipino', 'English')}</b></button><button data-k="sound">${tr('Tunog', 'Sound')} <b></b></button><button data-k="music">${tr('Musika', 'Music')} <b></b></button><button data-k="speed">${tr('Bilis ng usapan', 'Talking speed')} <b></b></button><button data-k="how">${tr('Paano maglaro', 'How to play')}</button><button data-k="privacy">${tr('Patakaran sa privacy', 'Privacy policy')}</button><button data-k="home">${tr('Bumalik sa simula', 'Back to the title')}</button></div><p class="fine">${tr('Kusang nagse-save ang laro sa bawat bagong namimili.', 'The game saves itself with every new customer.')}</p>`, true)
  const draw = () => { $('[data-k=sound] b', el).textContent = vol.sound ? tr('Bukas', 'On') : tr('Patay', 'Off'); $('[data-k=music] b', el).textContent = vol.music ? tr('Bukas', 'On') : tr('Patay', 'Off'); $('[data-k=speed] b', el).textContent = { 0: tr('Agad', 'Instant'), 1: 'Normal', 2: tr('Mabilis', 'Fast') }[opts.speed]!; keep(); apply() }
  $$('button[data-k]', el).forEach(b => b.onclick = () => {
    const k = b.dataset.k!; if (k === 'lang') { sfx('tap'); el.remove(); speak(lang.now === 'en' ? 'fil' : 'en'); return settings() }
    if (k === 'sound' || k === 'music') vol[k] = !vol[k]; if (k === 'speed') opts.speed = (opts.speed + 1) % 3
    if (k === 'how') return void how(); if (k === 'privacy') return void privacy(); if (k === 'home') { el.remove(); location.reload(); return } draw(); sfx('tap')
  }); draw()
}
const how = () => go(sheet('small how', `<h2>${tr('Paano maglaro', 'How to play')}</h2>
  <ol><li>${tr('<b>Magbenta.</b> Basahin ang hinihingi, ilagay sa supot, at suklian nang tama. Kapag mabilis at walang mali, may tip.', '<b>Sell.</b> Read the order, fill the bag, and give the right change. Be quick and exact to earn a tip.')}</li>
  <li>${tr('<b>Mamili gabi-gabi.</b> Kapag naubusan ka, tatakbo ka sa mahal na mini-mart o mawawalan ng tiwala.', '<b>Restock every night.</b> If you run out, you pay extra at the mini-mart or lose people’s trust.')}</li>
  <li>${tr('<b>Mag-usisa.</b> Limitado ang tanong sa bawat tao, kaya piliin. Laging itanong: nakita ba nila, o sinabi lang?', '<b>Ask.</b> You only get a few questions per person, so choose well. Always wonder: did they see it, or is it <i>sabi-sabi</i>, just hearsay?')}</li>
  <li>${tr('<b>Mag-ingat sa tsismis.</b> Puwede mong ikuwento ang nalaman mo. May matutuwa. May masasaktan.', '<b>Be careful with gossip.</b> You can pass on what you learn. Someone will love it. Someone will get hurt.')}</li>
  <li>${tr('<b>Pagdugtungin.</b> Tuwing gabi, pumili ng dalawang bakas na magkaugnay para may mapagtanto ka.', '<b>Connect.</b> Each night, pick two clues that belong together to work something out.')}</li></ol><button class="big go">${tr('Sige', 'Got it')}</button>`))

/** Google Play wants this inside the app too. Keep it the same as games.pinoydev.net/sabi-sabi/privacy (../games-site). */
const privacy = () => go(sheet('small how', `<h2>${tr('Patakaran sa privacy', 'Privacy policy')}</h2>
  <p>${tr('Walang kinokolekta at walang ipinapadalang impormasyon tungkol sa iyo ang Sabi-Sabi Store.', 'Sabi-Sabi Store does not collect or send any information about you.')}</p>
  <p>${tr('Ang pangalang inilagay mo, ang mga setting at ang laro mo ay nasa telepono mo lang. Maaaring isama ng telepono ang mga iyon sa sarili nitong backup.', 'The name you type, your settings and your saved games stay on your device. Your phone may include them in its own backup.')}</p>
  <p>${tr('Walang ads, walang account at walang pagsubaybay. Kung ishe-share mo ang resulta mo, ikaw ang pipili kung saan ito mapupunta.', 'There are no ads, no accounts and no tracking. If you share your result, you choose where it goes.')}</p>
  <p>${tr('Para mabura ang lahat, tanggalin ang app. May tanong? Sumulat sa support@pinoydev.net. Ang buong patakaran: games.pinoydev.net/sabi-sabi/privacy', 'To delete everything, remove the app. Questions? Write to support@pinoydev.net. The full policy: games.pinoydev.net/sabi-sabi/privacy')}</p><button class="big go">${tr('Sige', 'Got it')}</button>`))

// ---------- night ----------
async function summary() {
  const name = caseOf(S).days[S.day - 1].name, g = goalOf(S), r = settle(S), row = (a: string, b: number, c = '') => `<li class="${c}"><span>${a}</span><b>${b > 0 && c !== 'tot' ? '+' : ''}${peso(b)}</b></li>`
  await go(sheet('sum', `<h2>${tr(`Kuwenta ng ${name}`, `${tr(name)}’s accounts`)}</h2><ul>${row(tr('Benta', 'Sales'), r.sales)}${r.tips ? row(tr('Tip', 'Tips'), r.tips) : ''}${r.bayad ? row(tr('Nagbayad ng utang', 'Other cash in'), r.bayad) : ''}${r.utang ? `<li class="u"><span>${tr('Pinautang (nasa listahan)', 'Sold on credit (on the list)')}</span><b>${peso(r.utang)}</b></li>` : ''}${r.paid ? row(tr('Nagbayad ang nangutang', 'Credit paid back'), r.paid) : ''}${r.goal ? row(tr('Naabot ang layunin', 'Goal reached'), r.goal) : ''}${r.run ? row(tr('Takbo sa mini-mart', 'Mini-mart runs'), -r.run) : ''}${r.gamot ? row(tr('Gamot ni Lola', 'Lola’s medicine'), -r.gamot) : `<li class="bad"><span>${tr('Gamot ni Lola', 'Lola’s medicine')} (${peso(GAMOT)})</span><b>${tr('Kinapos', 'Not enough')}</b></li>`}${r.tab ? `<li class="u"><span>${tr('Bukas daw magbabayad', 'Say they’ll pay tomorrow')}</span><b>${peso(r.tab)}</b></li>` : ''}${r.lost ? `<li class="bad"><span>${tr('Hindi na bumalik para magbayad', 'Never came back to pay')}</span><b>${peso(r.lost)}</b></li>` : ''}<li class="tot"><span>${tr('Laman ng kaha', 'Cash box')}</span><b>${peso(S.money)}</b></li></ul>
    <div class="fame"><b>${tr('Pangalan ng tindahan', 'The store’s good name')} <em aria-label="${stars(S)}/5">${'★'.repeat(stars(S))}<i>${'★'.repeat(5 - stars(S))}</i></em></b><p>${r.miss ? tr(`${r.miss} ang nabitin sa paninda. `, `${r.miss} ${r.miss > 1 ? 'people' : 'person'} couldn’t get what they wanted. `) : ''}${S.draw! > 0 ? tr('May dagdag na mamimili bukas.', 'One more customer will come tomorrow.') : S.draw! < 0 ? tr('May mamimiling lilipat sa mini-mart bukas.', 'One customer will go to the mini-mart tomorrow.') : tr('Karaniwang dami ng tao bukas.', 'The usual crowd tomorrow.')}</p>${g && !r.goal ? `<p>${tr('Hindi naabot ang layunin', 'Goal missed')}: ${say(g.text)}.</p>` : ''}${r.stale ? `<p>${tr(`Tumigas ang ${r.stale} pandesal. Kinain ng mga kalapati.`, `${r.stale} pandesal went stale. The pigeons were pleased.`)}</p>` : ''}</div>${r.gamot ? '' : `<p class="fine">${tr('Tumawag ang botika. Sila muna raw ang bahala sa gamot ngayong gabi.', 'The pharmacy called. They’ll cover tonight’s medicine for now.')}</p>`}<button class="big go">${tr('Mamili para bukas', 'Go restock')}</button>`))
  await market(sheet('restock', ''), S, r.gift, () => { hud(); counts(S) })
}

const possible = () => Object.keys(INSIGHTS).filter(k => !has(S.insights, k) && pairFor(k, S.clues))

/** The evening desk: join clues, fix up the store, then sleep. */
async function desk() {
  let picks: string[] = [], misses = 0, hint = ''
  const el = sheet('desk', ''), p = $('.paper', el); let msg = S.day === 2 ? tr(caseOf(S).deskTip) : ''
  await new Promise<void>(done => {
    const draw = () => {
      const left = possible().length, top = p.querySelector('.board')?.scrollTop ?? 0
      p.innerHTML = `<h2>${tr('Pagdugtungin ang mga bakas', 'Connect the clues')}</h2><p class="lead ${left ? '' : 'none'}">${msg ? esc(msg) : left ? tr(`May <b>${left}</b> pang puwedeng pagdugtungin ngayong gabi.`, left > 1 ? `There are <b>${left}</b> connections to find tonight.` : 'There is <b>one</b> connection to find tonight.') : tr('Wala nang magkadugtong sa ngayon. Bukas ulit.', 'Nothing more to connect for now. Try again tomorrow.')}</p>
      <div class="board">${[...S.clues].reverse().map(c => card(c, `${picks.includes(c) ? 'on' : ''} ${hint === c ? 'hint' : ''}`)).join('')}</div>
      ${S.insights.length ? `<div class="got">${S.insights.map(i => `<span>${say(INSIGHTS[i].title)}</span>`).join('')}</div>` : ''}
      <footer>${misses >= 2 && left && !hint ? `<button class="mid cathelp">${noCat() ? badge('lola') : cat}<span>${noCat() ? tr('Itanong kay Lola', 'Ask Lola') : tr('Itanong kay Muning', 'Ask Muning the cat')}</span></button>` : ''}<button class="mid shopup">${tr('Ayusin ang tindahan', 'Fix up the store')}</button><button class="big go">${tr('Matulog', 'Go to sleep')}</button></footer>`
      $('.board', p).scrollTop = top
      $$('.board .clue', p).forEach(c => { c.tabIndex = 0; c.setAttribute('role', 'button'); c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); c.click() } }; c.onclick = () => pick(c.dataset.id!) })
      $('.shopup', p).onclick = () => { sfx('tap'); upgrades() }; $('.go', p).onclick = () => { sfx('tap'); done() }
      const ch = p.querySelector<HTMLElement>('.cathelp'); if (ch) ch.onclick = () => { hint = pairFor(possible()[0], S.clues)![0]; msg = noCat() ? tr('Itinuro ni Lola ang isang papel. Baka doon magsimula.', 'Lola pointed at one of the notes. Maybe start there.') : tr('Umupo si Muning sa isang papel. Baka doon magsimula.', 'Muning sat down on one of the notes. Maybe start there.'); picks = []; sfx('heart'); draw(); $('.hint', p)?.scrollIntoView({ block: 'center' }) }
    }
    const pick = async (id: string) => {
      picks = picks.includes(id) ? picks.filter(x => x !== id) : [...picks, id]; sfx('tap'); draw()
      if (picks.length < 2) return
      S.stats.tries++; const k = findInsight(picks[0], picks[1]); picks = []
      if (k && !has(S.insights, k)) { S.insights.push(k); misses = 0; hint = ''; msg = ''; await aha(k) }
      else { misses++; sfx('bad'); msg = k ? tr('Napagdugtong mo na ’yan.', 'You already connected those.') : [tr('Magkaiba yata ng kuwento ’yan.', 'Those seem to be from different stories.'), tr('Hindi magkadugtong. Parang tsinelas na magkaiba ang pares.', 'They don’t match. Like two odd slippers.'), tr('Hmm. Hindi. Pero ang galing sana.', 'Hmm. No. It would have been brilliant, though.'), tr('Pilit. Parang pantalon noong high school.', 'That’s a squeeze. Like your high school pants.')][misses % 4] }
      await sleep(180); draw()
    }
    draw(); if (!pace.k) { for (const k of possible()) S.insights.push(k); done() }
  }); el.remove()
}
async function aha(k: string) {
  sfx('aha'); const i = INSIGHTS[k]
  await go(sheet('pop aha', `<div class="pair">${icon(CLUES[i.a].icon)}<b>+</b>${icon(CLUES[i.b].icon)}</div><h2>${say(i.title)}</h2><p>${say(i.text)}</p><button class="big go">Aha!</button>`))
}
function upgrades() {
  const el = sheet('ups-sheet', '', true), p = $('.paper', el)
  const draw = () => {
    p.querySelectorAll('.body').forEach(x => x.remove())
    p.append(h(`<div class="body"><h2>${tr('Ayusin ang tindahan', 'Fix up the store')}</h2><p class="lead">${tr('Laman ng kaha', 'Cash box')}: <b>${peso(S.money)}</b></p>${(Object.keys(UPS) as UpId[]).map(u => { const own = S.ups.includes(u), x = UPS[u]; return `<button class="up ${own ? 'own' : ''}" data-u="${u}" ${own || S.money < x.price ? 'disabled' : ''}><b>${say(x.name)}</b><p>${say(x.text)}</p><i>${own ? tr('Nabili na', 'Bought') : peso(x.price)}</i></button>` }).join('')}</div>`))
    $$('.up', p).forEach(b => b.onclick = () => { const u = b.dataset.u as UpId; S.money -= UPS[u].price; S.ups.push(u); if (u === 'icebox') S.stock!.icecandy = 8; sfx('cash'); draw(); dress() })
  }
  draw()
}

function faces(title: string, lead: string, who: (CharId | 'none')[], none: string, cls = ''): Promise<CharId | 'none'> {
  const el = sheet('faces ' + cls, `<h2>${esc(title)}</h2><p class="lead">${esc(lead)}</p><div class="face-grid">${who.map(c => c === 'none' ? '' : `<button data-c="${c}">${badge(c)}<b>${tr(PEOPLE[c].name)}</b></button>`).join('')}</div><button class="mid" data-c="none">${esc(none)}</button>`)
  return new Promise(r => { $$('button[data-c]', el).forEach(b => b.onclick = () => { sfx('tap'); el.remove(); r(b.dataset.c as CharId) }); if (!pace.k) $(`[data-c=${(window as unknown as { who: string }).who}]`, el).click() })
}

async function night() {
  S.phase = 'night'; save(); await leave(); $('.talk').innerHTML = ''; $('.game').classList.remove('brownout'); sfx('close'); dress(); await sleep(500)
  await summary(); hud()
  if (S.clues.length > 2 && S.day > 1) await desk()
  S.suspects.push(await faces(tr('Sino ang pinaghihinalaan mo?', 'Who do you suspect?'), tr('Lihim mo lang ito. Puwedeng magbago bukas.', 'It’s your secret. You can change your mind tomorrow.'), caseOf(S).suspects.filter(c => c !== 'lola' || S.day < 5), tr('Wala pa akong masabi', 'I can’t say yet')))
  const c = caseOf(S), d = c.days[S.day - 1]; log = []
  if (d.night === 'visit') {
    const v = await faces(tr('Isa lang ang mapupuntahan mo ngayong gabi', 'You can only visit one house tonight'), tr(c.visitLead), c.suspects.filter(c => c !== 'lola'), tr('Matulog na lang', 'Just go to sleep'), 'visit'); S.visited = v
    if (v !== 'none') { sfx('knock'); await sleep(600); await enter(v); await runScene(c.scenes['v_' + v], S, io) }
  } else await runScene(c.scenes[d.night], S, io)
  await leave(); S.day++; S.step = 0; S.phase = 'day'; S.today = newDay()
  if (S.day === c.days.length - 1) saves.putPoint(S)
  save(); $('.talk').innerHTML = ''
}

// ---------- the week ----------
async function dayCard() {
  const g = goalOf(S), d = caseOf(S).days[S.day - 1], el = h(`<div class="daycard"><small>${tr(`Ika-${S.day} araw`, `Day ${S.day}`)}</small><h1>${tr(d.name)}</h1><p>${say(d.title)}</p>${g ? `<em>${tr('Layunin', 'Goal')}: ${say(g.text)}<br>${tr('Premyo', 'Prize')}: ${peso(PRIZE)}</em>` : ''}</div>`); app.append(el); await sleep(g ? 2600 : 1900); el.classList.add('bye'); await sleep(400); el.remove()
}
const CRUSHES = new Set<CharId>(['mira', 'tala', 'bea', 'dani'])
/** Case 4 begins by asking who is playing: a man meets four women, a woman meets four men. */
async function who() {
  const el = sheet('small who', `<h2>${tr('Bago tayo magsimula', 'Before we start')}</h2><p class="lead">${tr('May bagong crush ka sa kasong ito. Ikaw ba ay…', 'In this case, you have a new crush. Are you…')}</p><div class="btns"><button class="big" data-g="lalaki">${tr('Lalaki', 'A man')}</button><button class="big" data-g="babae">${tr('Babae', 'A woman')}</button></div>`)
  const g = await new Promise<string>(r => { $$('[data-g]', el).forEach(b => b.onclick = () => { sfx('tap'); el.remove(); r(b.dataset.g!) }); if (!pace.k) $(`[data-g=${(window as unknown as { sex?: string }).sex ?? 'lalaki'}]`, el).click() })
  add(S.flags, 'ako_' + g); save()
}
async function run() {
  setUp(S); crush.boys = has(S.flags, 'ako_babae'); frame()
  if (caseOf(S).no === 4 && !S.flags.some(f => f.startsWith('ako_'))) { await who(); crush.boys = has(S.flags, 'ako_babae') }
  if (S.phase === 'end') return ending(S.ending as EndingId)
  while (true) {
    if (S.phase === 'day') {
      dress(); if (S.step === 0) await dayCard()
      const q = queueOf(S)
      while (S.step < q.length) {
        dress(); log = []; const id = q[S.step]
        if (id === 'x') await stranger(); else { const sc = caseOf(S).scenes[id]; if (sc.ops[0].t === 'say' || sc.ops[0].t === 'if') await enter(sc.who); await runScene(sc, S, io) }
        await leave(); $('.talk').innerHTML = ''; S.step++; save(); hud(); await sleep(260)
      }
      if (S.day === caseOf(S).days.length) return finale()
    }
    await night()
  }
}
const NOTAB = both('Pasensya na, bayad po muna. || Sorry, cash only.'), BYE = both('Ay, ganoon? Sige, babalik ako ’pag may pera na. || Oh. All right, I’ll come back when I have money.')
const SOME = both('Ito lang ang meron? Sige na nga. Sa mini-mart na ang iba. || That’s all you have? Fine. I’ll get the rest at the mini-mart.'), NONE = both('Wala? Tindahan ba ’to o bintana lang? || Nothing? Is this a store, or just a window?')
async function stranger() {
  const e = extra(S, S.step); await enter('tao', 'normal', e.look)
  await bubble('say', PEOPLE.tao.name, PEOPLE.tao.color, e.open, 0.8 + (e.look % 7) / 10)
  if (e.tab) {
    const p = PEOPLE.tao, amt = peso(total(e.order)), what = (l: Lang) => { const w = askFor(e.order.items, l).replace(/(, please)?\.$/, ''); return w[0].toLowerCase() + w.slice(1) }; await bubble('say', p.name, p.color, e.tab.line, 0.8 + (e.look % 7) / 10)
    const yes = await choose([{ label: both(`Sige, ililista ko: ${what('fil')}, ${amt}. || All right, I’ll write it down: ${what('en')}, ${amt}.`), cond: '', to: 'tab', kind: '' }, { label: NOTAB, cond: '', to: 'cash', kind: '' }], 0)
    if (yes) { fame(S, -2); await enter('tao', 'sad', e.look); return bubble('say', p.name, p.color, BYE, 0.8 + (e.look % 7) / 10) }
  }
  const r = await doOrder(e.order, e.look % 2 === 0, false); applyOrder(S, e.order, r)
  if (e.tab) { const t = total(r.got ?? e.order); S.money -= t + r.tip; S.today.sales -= t; S.today.tips -= r.tip; if (t) { S.today.tab += t; S.tabs!.push({ amt: t, day: S.day, pays: e.tab.pays }); fame(S, 3) } }
  hud(); if (r.got) { await enter('tao', 'sad', e.look); return bubble('say', PEOPLE.tao.name, PEOPLE.tao.color, r.got.items.length ? SOME : NONE, 0.8 + (e.look % 7) / 10) }
  await enter('tao', 'happy', e.look); await bubble('say', PEOPLE.tao.name, PEOPLE.tao.color, e.chat, 0.8 + (e.look % 7) / 10)
}

async function lines(ls: Line[]) { for (const [who, ex, text] of ls) { if (who === '--') await io.narr(text); else if (who === 'me') await io.me(text); else await io.say(who, ex, text) } }
async function finale() {
  const c = caseOf(S); add(S.flags, 'lola_home'); $('.game').classList.add('fiesta'); $('.game').style.setProperty('--t', '.92'); log = []
  const all: CharId[] = c.no === 4 ? ['bebang', 'bea', 'kap', 'mira', 'sir', 'tala', 'jepoy', 'dani', 'buknoy', 'lola'] : ['tonyo', 'marivic', 'kap', 'lovely', 'sir', 'jepoy', 'bebang', 'buknoy', 'lola']
  const crowd = (ex: (c: CharId, i: number) => Expr) => all.map((c, i) => portrait(c, ex(c, i)).replace('<svg ', `<svg data-who="${c}" `)).join('')
  $('.stand').before(h(`<div class="crowd">${crowd((_, i) => i % 3 ? 'normal' : 'worried')}</div>`))
  $('.crowd [data-who=lola]').classList.add('gone')
  await dayCardText(c.hour)
  await lines(c.gather(S))
  let e = C.autoEnding(S)
  if (e) { await lines(c.confess); play('pista'); $('.game').classList.remove('nocat', 'nofan'); $('.crowd').innerHTML = crowd(w => w === c.culprit ? 'sad' : 'happy'); await lines(c.after(S)) }
  else {
    await leave(); const secret = has(S.flags, 'plano_lihim')
    const who = await faces(tr(c.accuse.q), tr(c.accuse.lead), c.suspects, tr(secret ? c.accuse.secret : c.accuse.none), 'accuse')
    const right = who === c.culprit, score = right ? await proof() : 0
    e = C.decide(S, who, score)
    await lines(e === 'totoo' ? c.exposed(S) : e === 'sagot' ? c.covered(S) : e === 'mali' ? [[who as CharId, 'shock', '…'], ...c.wrong(who as CharId, S)] : c.weak(right, S))
    if (e === 'mali') add(S.flags, 'mali_' + who)
  }
  C.finish(S, e); save(); await leave(); ending(e)
}
async function dayCardText([a, b]: [string, string]) { const el = h(`<div class="daycard"><small>${tr(caseOf(S).lastDay)}</small><h1>${say(a)}</h1><p>${say(b)}</p></div>`); app.append(el); sfx('bell'); await sleep(2000); el.classList.add('bye'); await sleep(400); el.remove() }

async function proof(): Promise<number> {
  const Q = caseOf(S).proof; let n = 0
  const a = await new Promise<number>(r => { const el = sheet('proof', `<h2>${say(Q.when.q)}</h2><p class="lead">${tr('Tahimik ang lahat. Hinihintay ka nila.', 'Everyone is quiet. They’re waiting for you.')}</p><div class="choices">${Q.when.opts.map((o, i) => `<button><kbd>${i + 1}</kbd><span>${say(o)}</span></button>`).join('')}</div>`); $$('.choices button', el).forEach((b, i) => b.onclick = () => { sfx('tap'); el.remove(); r(i) }); if (!pace.k) $$('.choices button', el)[1].click() })
  if (a === Q.when.right) n++
  for (const q of [Q.how, Q.why]) {
    const c = await new Promise<string>(r => { const el = sheet('desk proof', `<h2>${say(q.q)}</h2><p class="lead">${tr('Pumili ng isang bakas mula sa listahan.', 'Choose one clue from your notebook.')}</p><div class="board">${[...S.clues].reverse().map(x => card(x)).join('')}</div>`); $$('.clue', el).forEach(b => { b.tabIndex = 0; b.onkeydown = e => { if (e.key === 'Enter') b.click() }; b.onclick = () => { sfx('tap'); el.remove(); r(b.dataset.id!) } }); if (!pace.k) ($$('.clue', el).find(b => q.right.includes(b.dataset.id!)) ?? $('.clue', el)).click() })
    if (q.right.includes(c)) n++
  }
  return n
}

// ---------- ending ----------
function ending(e: EndingId) {
  const c = caseOf(S); saves.sawEnding(c.no, e)
  const E = c.endings[e], r = C.rank(S), fri = saves.getPoint(c.no), after = CASES[CASES.indexOf(c) + 1] as typeof c | undefined; play(E.tone === 'good' ? 'pista' : 'night')
  $('.game').classList.add('over', 'fiesta')
  const solved = e === 'nang_buo' || e === 'totoo' || e === 'sagot', left = coreOf(c) - coreCount(S), late = c.days[c.days.length - 2].name
  const blamed = S.flags.find(f => f.startsWith('mali_'))?.slice(5) as CharId | undefined
  const el = sheet('ending t-' + E.tone, `<small class="n">${tr(`Kaso ${c.no}, wakas ${ENDING_IDS.indexOf(e) + 1} ng 5`, `Case ${c.no}, ending ${ENDING_IDS.indexOf(e) + 1} of 5`)}</small><h1>${say(E.title)}</h1><p class="line">${say(E.line)}</p>
    <div class="cast">${(e === 'nang_buo' ? c.cast : e === 'mali' ? [blamed ?? 'lola'] : e === 'sabi' ? ['lola' as CharId] : ['lola' as CharId, c.culprit]).map(x => badge(x, E.tone === 'good' ? 'happy' : 'sad')).join('')}</div>
    <div class="rank"><b>${say(r.title)}</b><p>${say(r.text)}</p></div>
    <div class="track"><small>${tr('Pinaghinalaan mo bawat gabi', 'Who you suspected each night')}</small><div>${S.suspects.map((x, i) => `<span>${x === 'none' ? '<i>?</i>' : badge(x)}<em>${tr(c.days[i].name).slice(0, 3)}</em></span>`).join('')}</div></div>
    <dl><div><dt>${tr('Bakas', 'Clues')}</dt><dd>${S.clues.length}/${Object.keys(c.clues).length}</dd></div><div><dt>${tr('Napagtanto', 'Worked out')}</dt><dd>${S.insights.length}/${Object.keys(c.insights).length}</dd></div><div><dt>${tr('Tsismis na ikinalat', 'Gossip spread')}</dt><dd>${S.rumors.length}</dd></div><div><dt>${tr('Pinakamahabang sunod', 'Best streak')}</dt><dd>${S.stats.best}</dd></div><div><dt>${tr('Mga wakas na nakita', 'Endings seen')}</dt><dd>${seenIn(c.no)}/5</dd></div></dl>
    ${solved ? '' : `<p class="fine">${left > 2 ? tr(`May ${left} mahalagang bagay ka pang hindi napagtanto.`, `There are ${left} important things you haven’t worked out yet.`) : tr('Malapit ka na. Hawak mo na halos lahat.', 'You’re close. You already have almost everything.')}</p>`}
    <div class="btns"><button class="big share">${tr('I-share ang resulta', 'Share your result')}</button>${after ? `<button class="mid nextcase">${tr('Susunod na kaso', 'Next case')}: ${say(after.title)}</button>` : ''}${fri ? `<button class="mid fri">${tr(`Ulitin mula ${late}`, `Replay from ${tr(late)}`)}</button>` : ''}<button class="mid again">${tr('Bagong simula', 'Start over')}</button></div>
    <p class="fine">${say(c.outro)}</p>`)
  const home = (no: number) => { saves.doc.pick = no; saves.persist(); location.reload() }
  $('.share', el).onclick = () => void shareCard(S, e)
  $('.nextcase', el)?.addEventListener('click', () => home(after!.no))
  $('.fri', el)?.addEventListener('click', () => { S = fri!; save(); el.remove(); void run() })
  $('.again', el).onclick = () => { saves.dropRun(c.no); home(c.no) }
}

// ---------- title ----------
const going = (no: number) => { const r = saves.getRun(no); return !!r && r.phase !== 'end' }
function title() {
  crush.boys = false
  const typed = document.querySelector<HTMLInputElement>('.menu input')?.value
  let pick = (CASES.find(c => c.no === saves.doc.pick) ?? CASES[0]).no, old: State | null = null
  S = newState('Apo', 5); S.day = 7
  app.innerHTML = `<main class="game title fiesta"><section class="scene"><div class="sky"></div><div class="world">${street(6, true)}</div><div class="crowd">${(['tonyo', 'marivic', 'kap', 'lovely', 'sir', 'jepoy', 'bebang', 'buknoy'] as CharId[]).map((c, i) => portrait(c, (['normal', 'normal', 'happy', 'happy', 'worried', 'normal', 'sly', 'happy'] as Expr[])[i])).join('')}</div>
  <div class="langs" role="group" aria-label="Language">${([['en', 'English'], ['fil', 'Filipino']] as [Lang, string][]).map(([l, n]) => `<button data-l="${l}" class="${lang.now === l ? 'on' : ''}" aria-pressed="${lang.now === l}">${n}</button>`).join('')}</div></section>
  <section class="menu"><h1 class="sign"><small>${tr('Tindahan ni Lola Caring', 'Lola Caring’s corner store')}</small><span>Sabi-Sabi</span><span>Store</span></h1><p class="tag">${tr('Sino ang nakakita? <br>Sino ang nagsabi lang?', 'Who saw it? <br>Who only heard it?')}</p>
  <button class="big cont" hidden></button>
  <form><div class="cases ${CASES.length > 4 ? 'many' : ''}" role="group" aria-label="${tr('Mga kaso', 'Cases')}">${CASES.map(c => `<button type="button" data-n="${c.no}" class="${going(c.no) ? 'going' : ''}"><i>${c.no}</i><b>${say(c.title)}</b><small aria-label="${tr(`${seenIn(c.no)} sa 5 wakas`, `${seenIn(c.no)} of 5 endings`)}">${'★'.repeat(seenIn(c.no))}${'☆'.repeat(5 - seenIn(c.no))}</small></button>`).join('')}</div><p class="pitch"></p>
  <label>${tr('Ano’ng pangalan mo?', 'What’s your name?')}<input maxlength="14" value="${esc(typed ?? (saves.doc.name === 'Apo' ? '' : saves.doc.name))}" placeholder="Apo" autocomplete="off" autocapitalize="words"></label><button class="big new"></button></form></section></main>`
  $$('.langs button').forEach(b => b.onclick = () => { wake(); sfx('tap'); speak(b.dataset.l as Lang); title() })
  let sure = false
  const mark = () => { $$('.cases button').forEach(b => { const on = +b.dataset.n! === pick; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)) }); $('.pitch').innerHTML = say(CASES.find(c => c.no === pick)!.pitch)
    // Every case keeps its own game in progress, so starting another one erases nothing.
    old = saves.getRun(pick); sure = false; const c = $('.cont'), n = $('.new'); c.hidden = !old; n.classList.toggle('second', !!old); n.textContent = old ? tr(`Ulitin ang Kaso ${pick}`, `Restart Case ${pick}`) : tr('Buksan ang tindahan', 'Open the store')
    if (old) c.innerHTML = `${tr('Ituloy', 'Continue')}<small>${tr(`Kaso ${pick}`, `Case ${pick}`)}, ${old.phase === 'end' ? tr('tingnan ang wakas', 'see the ending') : tr(caseOf(old).days[old.day - 1].name)}</small>` }
  $$('.cases button').forEach(b => b.onclick = () => { wake(); sfx('tap'); pick = +b.dataset.n!; saves.doc.pick = pick; saves.persist(); mark() }); mark(); if (CASES.length > 4) $('.cases .on').scrollIntoView({ inline: 'center', block: 'nearest' })
  $('.cont').onclick = () => { wake(); S = old!; void run() }
  $('form').onsubmit = async e => { e.preventDefault(); wake(); if (old && old.phase !== 'end' && !sure) { sure = true; $('.new').textContent = tr(`Uulit ang Kaso ${pick} sa simula. Sigurado?`, `Case ${pick} starts over. Sure?`); return } const k = CASES.find(c => c.no === pick)!; S = newState($<HTMLInputElement>('input').value, undefined, k.no, k.flags); save(); frame(); if (pace.k) await how(); void run() }
}

/** Android's back button: closes what is open. Says whether the app may close. */
export function back(): boolean { const s = [...document.querySelectorAll('.sheet.can-close')].at(-1); if (s) { s.remove(); return false } if (document.querySelector('.game:not(.title)') && !document.querySelector('.sheet')) { settings(); return false } return !!document.querySelector('.title') }
export const debug = { get state() { return S }, set state(s: State) { S = s }, run, pace, title }

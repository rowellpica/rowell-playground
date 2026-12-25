import '@fontsource-variable/baloo-2/index.css'
import './style.css'
import { BEARDS, BODIES, BOTTOMS, BROWS, CLOTHES, DRESSES, EYES, EYESHAPES, FLOORS, FORMAL, GLASSES, HAIRS, HAIRSTYLES, HATS, HOMES, ITEMS, JEWELS, LAYERS, MAKEUPS, MARKS, MOTIFS, PATTERNS, SHOES, SKINS, STREAKS, TOPS, VENUES, WALLS } from './catalog'
import { EVENTS } from './events'
import * as L from './life'
import { erase, load, save } from './save'
import { AT_HOME, DEEDS, deed, forChoice, type DeedId } from './doing'
import { PLACES, type PlaceId } from './town'
import { type Shot, World } from './world'

const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!, sheet = $('#sheet'), dock = $('#dock'), hud = $('#hud')
const esc = (t: string) => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), peso = (n: number) => `₱${Math.round(n).toLocaleString('en')}`
const world = new World($<HTMLCanvasElement>('#view'))
let s: L.Life, busy = false, view = '', acts: Record<string, (v: string, el: HTMLElement) => void> = {}
const now = () => Date.now() + (s?.skip ?? 0), P = (id: string) => s.people[id], first = (id: string) => esc(P(id).name)
let warned = false
const keep = () => { let g = ''; while ((g = L.checkGoal(s))) say(g); if (!save(s) && !warned) { warned = true; say('This browser is not letting the game save.') } bars() }
function say(t: string) { if (!t) return; const d = document.createElement('div'); d.textContent = t; const box = $('#say'); while (box.children.length > 1) box.firstChild!.remove(); box.append(d); setTimeout(() => d.remove(), 2600 + t.length * 35) }
function bubble(id: string, t: string) { const at = world.screen({ person: id, top: true }); if (!at) return; const d = document.createElement('div'); d.textContent = t; d.style.left = Math.max(125, Math.min(innerWidth - 125, at.x)) + 'px'; d.style.top = Math.max(150, at.y) + 'px'; $('#pop').replaceChildren(d); const a = world.actors.get(id); if (a) a.talking = 1.8; setTimeout(() => d.remove(), 3000) }
/** Opens the side panel. Buttons carry data-a (which action) and data-v (its value). */
function open(name: string, html: string, on: typeof acts, close = true) {
  const same = view === name && !sheet.hidden, top = sheet.scrollTop; view = name; acts = { ...on, close: shut }; sheet.innerHTML = (close ? '<button class="x quiet" data-a="close" aria-label="Close">×</button>' : '') + html; if (sheet.hidden) sheet.hidden = false; sheet.scrollTop = same ? top : 0
  document.body.classList.add('open'); cover(); drawDock()
}
function shut() { world.engaged = ''; world.hold = false; sheet.hidden = true; view = ''; acts = {}; world.decorating = false; world.pick(-1); document.body.classList.remove('open'); cover(); drawDock() }
const cover = () => { const wide = innerWidth >= 820, on = !sheet.hidden; world.cover(on && wide ? 384 : 0, wide ? 0 : on ? innerHeight * 0.5 : 80, wide || hud.hidden ? 0 : 90) }
addEventListener('resize', cover)
document.addEventListener('click', e => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-a]'); if (b && !(b as HTMLButtonElement).disabled) (acts[b.dataset.a!] ?? docks[b.dataset.a!])?.(b.dataset.v ?? '', b) })
addEventListener('keydown', e => { if (e.key === 'Escape' && sheet.querySelector('.x')) shut() })
const btn = (a: string, v: string, t: string, c = '', off = false) => `<button data-a="${a}" data-v="${v}" class="${c}" ${off ? 'disabled' : ''}>${t}</button>`
const bar = (v: number, c = '') => `<span class="bar wide"><i class="${c}" style="width:${v}%"></i></span>`

function bars() {
  const p = L.me(s), n = s.needs
  hud.innerHTML = `<div class="card who"><b>${esc(p.name)}, ${p.age}</b><span>Generation ${s.gen}</span></div><div class="card cash">${peso(s.money)}</div><div class="card needs">${([['Energy', n.energy], ['Food', n.food], ['Fun', n.fun], ['Social', n.social]] as const).map(([t, v]) => `<div class="need">${t}<span class="bar" role="meter" aria-label="${t}" aria-valuenow="${Math.round(v)}"><i class="${v < 35 ? 'low' : ''}" style="width:${v}%"></i></span></div>`).join('')}</div>`; if (hud.hidden && world.mode === 'home') { hud.hidden = false; cover() }
}
const docks: Record<string, () => void> = { today, people, work, decorate, family }
function drawDock() { dock.innerHTML = !s || world.mode !== 'home' ? '' : ([['today', 'Today'], ['people', 'People'], ['work', 'Work'], ['decorate', 'Decorate'], ['family', 'Family']] as const).map(([k, t]) => btn(k, '', t, `${view === k ? 'on' : ''} ${k === 'today' && !s.event.done ? 'dot' : ''}`)).join(''); const v = $('#view-btn'); v.hidden = !s || world.mode !== 'home' || world.decorating; v.textContent = world.view === 'home' ? 'See the block' : 'Back home' }
$('#view-btn').onclick = () => { world.setView(world.view === 'home' ? 'block' : 'home'); drawDock() }
function sky() { const h = new Date(now()).getHours(); document.documentElement.style.setProperty('--sky', h < 5 || h >= 20 ? '#4a4688,#c78fb0' : h < 9 ? '#ffb997,#ffeac4' : h < 16 ? '#8fd6e8,#eaf6dc' : '#ff9d7a,#ffdf9e'); world.time(new Date(now()).getHours() + new Date(now()).getMinutes() / 60) }
const remember = (text: string, img = true) => s.album.push({ year: s.year, age: L.me(s).age, text, img: img ? world.snap() : undefined })

// ---- character editor
function swatches(k: string, list: readonly string[], on: string) { return `<div class="sw">${list.map(c => `<button data-a="set" data-v="${k}:${c}" class="${on === c ? 'on' : ''}" style="background:${c}" aria-label="${k} ${c}"></button>`).join('')}</div>` }
const chips = (k: string, list: Record<string, string>, on: string) => `<div class="chips">${Object.entries(list).map(([v, t]) => btn('set', `${k}:${v}`, t, on === v ? 'on' : '')).join('')}</div>`
interface Edit { title: string; name: string; look: L.Look; age: number; done: (name: string, l: L.Look) => void; intro?: string; extra?: () => string; on?: typeof acts; label?: string; ready?: () => boolean }
type Tab = 'you' | 'face' | 'hair' | 'clothes' | 'extras'
/** Choices shown as small pictures of the person wearing them. */
const prints = new Map<string, string>(), latest = new Map<string, string>(); let wanted: { key: string; look: L.Person['look']; shot: Shot; at: string }[] = []
const pics = (k: string, list: Record<string, string>, l: L.Person['look'], shot: Shot | ((v: string) => Shot), base: Partial<L.Person['look']> = {}) => `<div class="pics">${Object.entries(list).map(([v, t]) => { const look = { ...l, ...base, [k]: v }, s = typeof shot === 'function' ? shot(v) : shot, at = `${k}:${v}`, key = s + JSON.stringify(look), src = prints.get(key); if (!src) wanted.push({ key, look, shot: s, at }); const old = src ?? latest.get(at); return btn('set', at, `<img alt="" data-p="${at}" ${old ? `src="${old}"` : ''}>${t}`, (l as unknown as Record<string, string>)[k] === v ? 'on' : '') }).join('')}</div>`
const develop = (age: number) => { if (prints.size > 500) prints.clear(); world.booth = wanted.map(w => ({ look: w.look, age, shot: w.shot, done: url => { prints.set(w.key, url); latest.set(w.at, url); const i = sheet.querySelector<HTMLImageElement>(`img[data-p="${w.at}"]`); if (i) i.src = url } })); wanted = [] }
const slider = (k: string, name: string, v: number, lo = 0, hi = 1) => `<h2><label for="s-${k}">${name}</label></h2><input id="s-${k}" data-k="${k}" type="range" min="${lo}" max="${hi}" step="0.05" value="${v}">`
function editor(e: Edit) {
  hud.hidden = true; const l = { ...e.look }, kid = e.age < 3, grown = e.age >= 18; let name = e.name, tab: Tab = 'you'
  const tabs: Record<Tab, string> = { you: 'About', face: 'Face', hair: 'Hair', clothes: 'Clothes', extras: 'Extras' }, frock = () => l.outfit in DRESSES
  const body: Record<Tab, () => string> = {
    you: () => `<h2><label for="nm">Name</label></h2><input id="nm" type="text" maxlength="14" autocomplete="off" value="${esc(name)}"><div class="row" style="margin-top:10px">${btn('roll', '', 'Surprise me', 'quiet')}</div>${kid ? '' : `<h2>Body</h2>${chips('body', BODIES, l.body)}${slider('build', 'Build', l.build, 0.85, 1.25)}${grown ? slider('height', 'Height', l.height) : ''}`}${e.extra?.() ?? ''}`,
    face: () => `<h2>Skin</h2>${swatches('skin', SKINS.includes(l.skin) ? SKINS : [l.skin, ...SKINS], l.skin)}<h2>Eye colour</h2>${swatches('eyes', EYES, l.eyes)}<h2>Eye shape</h2>${chips('eyeShape', EYESHAPES, l.eyeShape)}${slider('eyeSize', 'Eye size', l.eyeSize)}${slider('gap', 'Eye spacing', l.gap)}<h2>Brows</h2>${chips('brow', BROWS, l.brow)}<h2>Details</h2>${chips('mark', MARKS, l.mark)}${grown ? `<h2>Makeup</h2>${chips('makeup', MAKEUPS, l.makeup)}` : ''}${slider('wide', 'Face width', l.wide)}${kid ? '' : slider('nose', 'Nose', l.nose) + slider('lips', 'Lips', l.lips) + slider('jaw', 'Jaw', l.jaw)}${grown ? `<h2>Facial hair</h2>${pics('beard', BEARDS, l, 'head', { hat: 'none' })}` : ''}`,
    hair: () => `${kid ? '' : `<h2>Style</h2>${pics('style', HAIRSTYLES, l, 'head', { hat: 'none' })}`}<h2>Colour</h2>${swatches('hair', HAIRS, l.hair)}${kid ? '' : `<h2>Highlights</h2>${chips('streak', STREAKS, l.streak)}${l.streak === 'bold' ? `<h2>Highlight colour</h2>${swatches('streakC', HAIRS, l.streakC)}` : ''}`}`,
    clothes: () => kid ? `<h2>Pyjamas</h2>${swatches('top', CLOTHES, l.top)}<h2>Pattern</h2>${chips('pat', { plain: 'Dots', stripes: 'Stripes', checks: 'Checks', floral: 'Floral', leaves: 'Leaves' }, l.pat)}` : `<h2>Tops</h2>${pics('outfit', TOPS, l, 'top', { layer: 'none', hat: 'none' })}<h2>Dresses</h2>${pics('outfit', DRESSES, l, 'full', { layer: 'none', hat: 'none' })}<h2>${frock() ? 'Dress' : 'Top'} colour</h2>${swatches('top', CLOTHES, l.top)}<h2>Pattern</h2>${chips('pat', PATTERNS, l.pat)}${l.pat === 'plain' ? '' : `<h2>Pattern colour</h2>${swatches('pat2', CLOTHES, l.pat2)}`}<h2>Layer on top</h2>${pics('layer', LAYERS, l, 'top', { hat: 'none' })}${l.layer === 'none' ? '' : `<h2>Layer colour</h2>${swatches('layerC', CLOTHES, l.layerC)}`}${frock() ? '' : `<h2>Bottoms</h2>${pics('bottom', BOTTOMS, l, 'low')}<h2>Bottoms colour</h2>${swatches('low', CLOTHES, l.low)}<h2>Bottoms pattern</h2>${chips('lowPat', Object.fromEntries(Object.entries(PATTERNS).filter(([k]) => !['sun', 'wave', 'number'].includes(k))), l.lowPat)}`}`,
    extras: () => `<h2>Shoes</h2>${pics('shoes', SHOES, l, 'feet', { outfit: 'tee', bottom: 'shorts', layer: 'none', hat: 'none' })}<h2>Shoe colour</h2>${swatches('shoeC', CLOTHES, l.shoeC)}<h2>On the head</h2>${pics('hat', HATS, l, 'head')}<h2>Accent colour</h2>${swatches('hatC', CLOTHES, l.hatC)}<h2>Glasses</h2>${pics('glasses', GLASSES, l, 'head')}<h2>Jewellery</h2>${pics('jewel', JEWELS, l, v => v === 'watch' ? 'low' : 'head')}`,
  }
  const draw = () => {
    const top = sheet.scrollTop; world.showMirror(l, e.age, tab === 'face' || tab === 'hair')
    open('editor-' + tab, `<h1>${e.title}</h1>${tab === 'you' && e.intro ? `<p class="soft">${e.intro}</p>` : ''}<div class="chips tabs">${(Object.keys(tabs) as Tab[]).filter(k => !kid || k !== 'extras').map(k => btn('tab', k, tabs[k], tab === k ? 'on' : '')).join('')}</div>${body[tab]()}<div class="col foot">${btn('ok', '', e.label ?? 'Save changes', 'go', e.ready ? !e.ready() : false)}</div>`, {
      tab: v => { tab = v as Tab; draw(); sheet.scrollTop = 0 }, set: v => { const [k, x] = v.split(/:(.*)/); (l as any)[k] = x; draw() }, roll: () => { Object.assign(l, L.randomLook({ seed: Math.random() * 1e9 | 0 }), grown ? {} : { beard: 'none' }); draw() },
      ok: () => { name = name.trim(); if (!name) { say('Give them a name first.'); tab = 'you'; draw(); $('#nm').focus(); return } e.done(name, l) },
      ...Object.fromEntries(Object.entries(e.on ?? {}).map(([k, f]) => [k, (v: string, el: HTMLElement) => { f(v, el); draw() }])),
    }, false); sheet.scrollTop = top; develop(e.age)
    const nm = document.querySelector<HTMLInputElement>('#nm'); if (nm) nm.oninput = () => { name = nm.value }
    let wait = 0; sheet.querySelectorAll<HTMLInputElement>('input[type=range]').forEach(i => { i.oninput = () => { (l as any)[i.dataset.k!] = +i.value; if (!wait) wait = requestAnimationFrame(() => { wait = 0; world.showMirror(l, e.age, tab === 'face') }) } })
  }
  draw()
}
function edit(id: string, title: string, intro = '', then = () => {}) { const p = P(id); editor({ title, intro, name: p.name, look: p.look, age: p.age, done: (n, l) => { p.name = n; p.look = l; home();  keep(); shut(); then() } }) }
function home() { document.body.classList.remove('stage'); sky(); world.showHome(); world.build(s); bars(); drawDock() }

function begin() {
  let traits: L.Trait[] = ['cheerful', 'hardworking'], path: 'college' | 'cafe' | 'shop' = 'cafe'
  const paths = { cafe: ['Work at a café', 'Steady pay from the first day'], college: ['Go to college', 'Less money now, a better job later'], shop: ['Open a small shop', 'Earns while you are away'] } as const
  editor({
    title: 'You are 18. Who are you?', intro: 'One bag, one small room, and a whole life ahead. Drag to turn around.', name: '', look: L.randomLook({ seed: Date.now() | 0 }), age: 18, label: 'Start my life',
    extra: () => `<h2>Pick two traits</h2><div class="col">${Object.entries(L.TRAITS).map(([k, t]) => { const [a, b] = t.split(': '); return btn('trait', k, `${a}<small>${b[0].toUpperCase() + b.slice(1)}</small>`, 'pick ' + (traits.includes(k as L.Trait) ? 'on' : '')) }).join('')}</div><h2>First step</h2><div class="col">${Object.entries(paths).map(([k, t]) => btn('path', k, `${t[0]}<small>${t[1]}</small>`, 'pick ' + (path === k ? 'on' : ''))).join('')}</div>`,
    on: { trait: v => { const t = v as L.Trait; traits = traits.includes(t) ? traits.filter(q => q !== t) : [...traits, t].slice(-2) }, path: v => { path = v as typeof path } }, ready: () => traits.length === 2,
    done: (name, look) => { s = L.newLife(name, look, traits, path, Date.now()); shut(); home(); world.setView('block'); drawDock(); setTimeout(() => { if (world.view === 'block') { world.setView('home'); drawDock() } }, 3600); setTimeout(() => { if (world.mode === 'home') { remember('My first day here'); keep() } }, 6000); today() },
  })
}

// ---- today
function today() {
  const e = EVENTS[s.event.id], who = first(s.event.who), fill = (t: string) => t.replaceAll('{who}', who), g = L.GOALS[s.goal], n = EVENTS[s.next]
  open('today', `<h1>${e.title}</h1><p>${fill(e.text)}</p><div class="col">${e.choices.map((c, i) => btn('pick', String(i), fill(c.label), 'go', s.event.done)).join('')}</div>${s.event.done ? '<p class="soft small" style="margin-top:12px">Done for today.</p>' : ''}
    ${g ? `<h2>Next goal</h2><div class="line"><div><b>${g.text}</b><small>Reward ${peso(g.pay)}</small></div></div>` : ''}
    <div class="tease"><b>Tomorrow:</b> ${n && s.event.done ? n.tease.replaceAll('{who}', 'A neighbour') || 'Somebody will knock.' : 'finish today first.'} You will be ${L.me(s).age + 1}.</div>
    <h2>Testing</h2><p class="soft small">Each new day is one year. Use this to try the game without waiting.</p><div class="row">${btn('skip', '', 'Skip to tomorrow', 'quiet')}</div>`, {
    pick: v => { if (!L.choose(structuredClone(s), +v)) return say('You do not have enough money for that.'); perform(forChoice(e.choices[+v].label), null, () => { const r = L.choose(s, +v)!; world.hearts(s.me, '#ffc233'); keep(); today(); const p = document.createElement('p'); p.textContent = r.replaceAll('{who}', P(s.event.who).name); p.style.fontWeight = '700'; sheet.querySelector('h1')!.after(p) }) },
    skip: () => { s.skip += L.DAY; view = ''; morning() },
  })
}
function morning() {
  $('#say').replaceChildren()
  const g = world.guest(); if (g) world.leave(g); if (!L.tick(s, now())) return; sky(); const news = s.news.splice(0); world.people(); keep()
  const baby = news.find(n => n.startsWith('baby:'))?.slice(5), rest = news.filter(n => !n.startsWith('baby:'))
  const next = () => { rest.forEach((n, i) => setTimeout(() => say(n), i * 900)); L.me(s).age >= L.ELDER ? elder() : today() }
  if (baby) { const p = P(baby); edit(baby, 'A new family member!', `Looks come from the family. Traits: ${p.traits.map(t => L.TRAITS[t].split(':')[0].toLowerCase()).join(' and ')}. Change anything you like.`, () => { world.hearts(baby); world.hearts(s.me); setTimeout(() => { remember(`${p.name} joins the family`); keep(); next() }, 900) }) } else next()
}

// ---- people
const relation = (id: string) => { const p = P(id), b = L.bond(s, id), m = L.me(s); return b.stage === 'married' ? 'Married to you' : b.stage === 'engaged' ? 'Engaged to you' : b.stage === 'dating' ? 'Together with you' : p.parents.includes(s.me) ? 'Your child' : m.parents.includes(id) ? 'Your parent' : p.family && p.parents.some(q => m.parents.includes(q)) ? 'Your sibling' : p.family ? 'Family' : b.friend >= 60 ? 'Close friend' : b.friend >= 25 ? 'Friend' : 'Neighbour' }
function people() {
  const row = (p: L.Person) => `<div class="line"><div><b>${esc(p.name)}, ${p.age}</b><small>${relation(p.id)}</small>${bar(L.bond(s, p.id).friend, 'gold')}</div>${btn('meet', p.id, 'Talk')}</div>`, ids = L.household(s).filter(p => p.id !== s.me), out = L.visitors(s).sort((a, b) => L.bond(s, b.id).friend - L.bond(s, a.id).friend)
  open('people', `<h1>People</h1>${ids.length ? `<h2>At home</h2><div class="col">${ids.map(row).join('')}</div>` : ''}<h2>Around town</h2><p class="soft small">You will walk over to them. You can also tap anyone you see.</p><div class="col">${out.map(row).join('')}</div>`, { meet: id => meet(id) })
}
function meet(id: string) {
  if (busy) return; if (world.actors.has(id)) { busy = true; shut(); if (!world.goPerson(s.me, id, () => { busy = false; person(id) })) { busy = false; say('You cannot reach them. Move something out of the way.') } return }
  invite(id)
}
function invite(id: string) { const g = world.guest(); if (g && g !== id) world.leave(g); shut(); say(`${P(id).name} is coming over.`); world.goFloor(s.me, world.hearth()); world.arrive(P(id), () => { bubble(id, 'Hello! Nice place.'); busy = true; if (!world.goPerson(s.me, id, () => { busy = false; person(id) })) busy = false }) }
const LINES: Record<L.Talk, string[]> = {
  chat: ['The rice is cheaper on Tuesdays. Remember that.', 'I dreamed that I was a jeepney.', 'Do you ever miss home?', 'My plant has a new leaf!', 'You have a very calm face. I like it.'], joke: ['Ha! I am telling everyone that one.', 'That was terrible. Another!', 'Stop, my stomach hurts!'], gift: ['For me? You did not have to!', 'You remembered my favourite!', 'I will share it. Maybe.'],
  play: ['Again! Again!', 'I win! You let me win?', 'One more round!'], flirt: ['You are making me forget what I was saying.', 'Say that again. Slowly.', 'You have something in your eye. Stars, I think.'], date: ['Let us stay a little longer.'],
}
function person(id: string) {
  const p = P(id), b = L.bond(s, id), love = L.canRomance(s, id), n = L.nextStep(s, id), wife = b.stage === 'married', left = L.MAX_TALKS - b.today, editable = (p.home && id !== s.me) || b.stage !== 'none'
  world.engaged = id
  const together = () => { const was = b.stage; say(L.step(s, id)); if (b.stage !== was) { world.hearts(id); world.hearts(s.me); setTimeout(() => { remember(b.stage === 'engaged' ? `${p.name} said yes!` : `The day ${p.name} and I got together`); keep() }, 500) } keep(); person(id) }
  open('person', `<h1>${esc(p.name)}, ${p.age}</h1><p class="soft">${relation(id)}. ${p.traits.map(t => L.TRAITS[t].split(':')[0]).join(', ')}.</p><div>Friendship ${Math.round(b.friend)}${bar(b.friend, 'gold')}</div>${love && (b.friend >= 25 || b.heart > 20) ? `<div style="margin-top:8px">Love ${Math.round(b.heart)}${bar(b.heart, 'heart')}</div>` : ''}
    <h2>Spend time together</h2><div class="row">${L.talks(s, id).map(k => btn('talk', k, L.TALKS[k].label + (L.TALKS[k].cost ? ` (${peso(L.TALKS[k].cost)})` : ''), k === 'flirt' || k === 'date' ? 'love' : '', left <= 0)).join('')}</div><p class="soft small" style="margin-top:8px">${left > 0 ? `${left} left today` : `${esc(p.name)} has had a full day. Come back tomorrow.`}</p>
    ${n ? `<h2>Your story</h2><div class="col">${btn('step', '', `${n.label}${n.cost ? ` (${peso(n.cost)})` : ''}<small>${b.heart >= n.need ? 'They are ready' : `Needs love ${n.need}`}</small>`, 'love', b.heart < n.need)}</div>` : ''}${b.stage === 'engaged' ? `<h2>Your story</h2><div class="col">${btn('wedding', '', 'Plan the wedding', 'love')}</div>` : ''}
    ${wife ? `<h2>Grow the family</h2>${s.due ? '<p>A child arrives tomorrow. Is the crib ready?</p>' : `<div class="row">${btn('baby', '', 'Have a baby', 'love')}${btn('adopt', '', 'Adopt a child', 'love')}</div><p class="soft small" style="margin-top:8px">You need a crib. The child arrives the next day.</p>`}` : ''}
    <div class="col" style="margin-top:20px">${editable ? btn('edit', '', `Change ${esc(p.name)}'s look`, 'quiet') : ''}${p.home || p.age < 3 ? '' : world.guest() === id ? btn('bye', '', 'Say goodbye', 'quiet') : btn('invite', '', 'Invite to your home', 'quiet')}${b.stage === 'dating' || b.stage === 'engaged' ? btn('split', '', 'Go back to being friends', 'quiet') : ''}</div>`, {
    talk: v => { const k = v as L.Talk, r = L.talk(s, id, k); if (!r.ok) return say(r.text); keep(); if (k === 'date') return date(id); const l = p.age < 3 ? ['Goo!', 'Ba ba!', 'Hee hee!'] : LINES[k]; bubble(id, l[Math.random() * l.length | 0]); const show: Record<Exclude<L.Talk, 'date'>, [DeedId, DeedId]> = { chat: ['story', 'nod'], joke: ['joke', 'laugh'], gift: ['give', 'thanks'], play: ['juggle', 'laugh'], flirt: ['flower', 'thanks'] }; world.react(s.me, p.age < 3 ? 'baby' : show[k][0], id, show[k][1]); if (k !== 'chat') world.hearts(id, k === 'flirt' ? '#ff6f8b' : '#ffc233'); person(id) },
    step: () => { const next = L.nextStep(s, id); if (next?.to !== 'engaged' || next.cost > s.money || b.heart < next.need || !world.canSee(id)) return together(); busy = true; open('asking', `<h1>${esc(p.name)}, will you marry me?</h1><p class="soft">Nobody breathes for a second.</p>`, {}, false); world.propose(s.me, id, () => { busy = false; together() }) },
    wedding: () => plan(id), baby: () => child(id, false), adopt: () => child(id, true), edit: () => edit(id, `${esc(p.name)}'s look`), bye: () => { shut(); world.leave(id) }, invite: () => invite(id),
    split: (_v, el) => { if (el.dataset.sure) { L.breakUp(s, id); keep(); person(id) } else { el.dataset.sure = '1'; el.textContent = 'Tap again to be sure' } },
  })
}
function child(id: string, adopt: boolean) { const r = L.planBaby(s, adopt); if (r) return say(r); world.hearts(id); world.hearts(s.me); say(adopt ? 'The papers are signed. Your child arrives tomorrow!' : 'You are having a baby! Come back tomorrow.'); keep(); person(id) }
function script(html: string, label: string, next: () => void) { const d = document.createElement('div'); d.className = 'script'; d.innerHTML = `<p>${html}</p>`; const b = document.createElement('button'); b.className = 'go'; b.textContent = label; b.onclick = () => { d.remove(); next() }; d.append(b); document.querySelector('.script')?.remove(); document.body.append(d); b.focus() }
function stage() { shut(); hud.hidden = true; $('#pop').replaceChildren(); $('#say').replaceChildren(); document.body.classList.add('stage'); cover() }
function date(id: string) { stage(); world.showDate(L.me(s), P(id)); drawDock(); script(`<b>${first(id)}:</b> ${LINES.date[0]}`, 'Walk home together', () => { home(); person(id) }) }

// ---- the wedding
function plan(id: string) {
  let v = 0, color: string = MOTIFS[0], mine: keyof typeof FORMAL = L.me(s).look.body === 'fem' ? 'gown' : 'barong', theirs: keyof typeof FORMAL = P(id).look.body === 'fem' ? 'gown' : 'barong'; const wear = FORMAL, formal = (p: L.Person, w: keyof typeof FORMAL): L.Person => ({ ...p, look: { ...p.look, outfit: w, top: w === 'suit' ? '#26304f' : w === 'terno' ? '#f6ead0' : '#fffaf2', pat: 'plain', layer: 'none', bottom: 'slacks', low: w === 'suit' ? '#26304f' : '#2b2c32', lowPat: 'plain', shoes: w === 'suit' || w === 'barong' ? 'loafers' : 'heels', shoeC: w === 'suit' || w === 'barong' ? '#2b2c32' : '#f4f1ea', hat: w === 'gown' ? 'veil' : w === 'terno' ? 'flower' : 'none', hatC: color, pat2: color } })
  const draw = () => open('plan', `<h1>Your wedding</h1><p class="soft">Everybody you know is invited. It happens today.</p><h2>Where</h2><div class="col">${VENUES.map((q, i) => btn('venue', String(i), `${q.name}, ${peso(q.price)}<small>${q.note}</small>`, 'pick ' + (v === i ? 'on' : ''))).join('')}</div><h2>Motif</h2><div class="sw">${MOTIFS.map(c => `<button data-a="color" data-v="${c}" class="${c === color ? 'on' : ''}" style="background:${c}" aria-label="Motif ${c}"></button>`).join('')}</div>
    <h2>You will wear</h2><div class="chips">${Object.entries(wear).map(([k, t]) => btn('mine', k, t, mine === k ? 'on' : '')).join('')}</div><h2>${first(id)} will wear</h2><div class="chips">${Object.entries(wear).map(([k, t]) => btn('theirs', k, t, theirs === k ? 'on' : '')).join('')}</div><div class="col" style="margin-top:22px">${btn('go', '', `Get married (${peso(VENUES[v].price)})`, 'love')}</div>`, {
    venue: x => { v = +x; draw() }, color: x => { color = x; draw() }, mine: x => { mine = x as typeof mine; draw() }, theirs: x => { theirs = x as typeof theirs; draw() },
    go: () => { const guests = [...L.household(s), ...L.visitors(s)].filter(p => p.id !== s.me && p.id !== id).sort((a, b) => L.bond(s, b.id).friend - L.bond(s, a.id).friend), r = L.wed(s, id, v); if (r) return say(r); keep(); ceremony(id, VENUES[v].id, color, formal(L.me(s), mine), formal(P(id), theirs), guests) },
  }); draw()
}
async function ceremony(id: string, venue: string, color: string, a: L.Person, b: L.Person, guests: L.Person[]) {
  stage(); if (venue === 'beach') document.documentElement.style.setProperty('--sky', '#ff9d7a,#ffdf9e'); const w = world.showWedding(venue, color, a, b, guests), me = esc(a.name), you = esc(b.name), line = (html: string, label: string) => new Promise<void>(r => script(html, label, r)); drawDock()
  await line(`Everyone turns around. ${you} is waiting for you.`, 'Walk down the aisle'); await new Promise<void>(r => w.walk(r)); w.say('host')
  await line(`<b>Officiant:</b> Friends, ${me} and ${you} met as neighbours. Look at them now.`, 'Say your vow'); w.say('me')
  await line(`<b>${me}:</b> I arrived here with one bag. You are the reason I unpacked it.`, 'Listen'); w.say('love')
  await line(`<b>${you}:</b> I only came to say hello. I think I will stay for all of it.`, '"I do"'); w.cheer(); setTimeout(() => { remember(`${a.name} and ${b.name}'s wedding`); keep() }, 1100)
  await line('You are married! Somebody is already asking about babies.', 'Start the party'); w.dance()
  await line(`The dancing goes on until late. ${you} is moving in with you.`, 'Go home together')
  world.visiting = ''; home(); keep(); person(id)
}

// ---- work
function work() {
  const j = L.JOBS[s.job], shop = s.job === 'shop', left = L.SHIFTS - s.did.shift
  open('work', `<h1>${j.name}</h1><p class="soft">${s.job === 'college' ? `Your degree is ${Math.round(s.study)}% done.` : `Level ${s.level}. ${5 * s.level - s.shifts} more ${shop ? 'collections' : 'shifts'} to the next level.`}</p>${bar(s.job === 'college' ? s.study : s.shifts / (5 * s.level) * 100, 'gold')}
    <div class="col" style="margin-top:16px">${btn('shift', '', shop ? `Collect ${peso(L.shopEarned(s, now()))}<small>Fills up in 8 hours, even while you are away</small>` : `${s.job === 'college' ? 'Go to class' : 'Work a shift'}, about ${peso(L.pay(s))}<small>${left} left today, uses 25 energy</small>`, 'go', !shop && left <= 0)}</div><p class="soft small" style="margin-top:10px">Your mood is ${L.mood(s)}. A better mood means better pay${shop ? ' at other jobs' : ''}.</p>
    <h2>Change direction</h2><div class="col">${(['cafe', 'shop', 'college', 'office'] as const).filter(k => k !== s.job && !(k === 'college' && s.degree)).map(k => btn('job', k, `${L.JOBS[k].name}<small>${{ cafe: 'Steady pay from day one', shop: 'Earns while you are away', college: 'Finish it to work in an office', office: s.degree ? 'The best pay' : 'Needs a college degree' }[k]}</small>`, '', k === 'office' && !s.degree)).join('')}</div><p class="soft small" style="margin-top:8px">A new job starts at level 1.</p>`, {
    shift: toWork, job: (v, el) => { if (!el.dataset.sure) { el.dataset.sure = '1'; el.innerHTML = `Switch to ${L.JOBS[v as L.Job].name}?<small>Tap again to be sure</small>`; return } L.setJob(s, v as L.Job, now()); keep(); work() },
  })
}

// ---- decorating
let tab: 'shop' | 'mine' | 'room' = 'shop'
function decorate() {
  world.decorating = true; if (world.view !== 'home') world.setView('home'); const it = s.items.find(i => i.uid === world.picked), up = HOMES[s.tier + 1], stored = Object.entries(s.stored)
  const list = tab === 'shop' ? `<p class="soft small">New pieces arrive every day.</p><div class="col">${L.stock(s).map(k => { const i = ITEMS[k]; return `<div class="line"><div><b>${i.name} ${i.rare ? '<span class="tag">Rare</span>' : i.months ? '<span class="tag pink">Season</span>' : ''}</b><small>${peso(i.price)}, charm ${i.charm}</small></div>${btn('buy', k, 'Buy', 'go', s.money < i.price)}</div>` }).join('')}</div>`
    : tab === 'mine' ? (stored.length ? `<div class="col">${stored.map(([k, n]) => `<div class="line"><div><b>${ITEMS[k].name}${n > 1 ? ` ×${n}` : ''}</b><small>Sells for ${peso(ITEMS[k].price / 2)}</small></div>${btn('sell', k, 'Sell', 'quiet')}${btn('put', k, 'Place', 'go')}</div>`).join('')}</div>` : '<p class="soft">Storage is empty. Pieces you take out of the room come here.</p>')
      : `<h2>Walls</h2><div class="sw">${WALLS.map(c => `<button data-a="wall" data-v="${c}" class="${c === s.wall ? 'on' : ''}" style="background:${c}" aria-label="Wall ${c}"></button>`).join('')}</div><h2>Floor</h2><div class="sw">${FLOORS.map(c => `<button data-a="floor" data-v="${c}" class="${c === s.floor ? 'on' : ''}" style="background:${c}" aria-label="Floor ${c}"></button>`).join('')}</div><h2>${HOMES[s.tier].name}</h2>${up ? `<div class="col">${btn('up', '', `Move to ${up.name === 'House' ? 'a house' : 'an apartment'}, ${peso(up.price)}<small>${up.size} by ${up.size} squares. Your things come along.</small>`, 'go', s.money < up.price)}</div>` : '<p class="soft">The biggest home there is.</p>'}`
  open('decorate', `<h1>Decorate</h1><p class="soft">Charm ${L.charm(s)}. Drag a piece to move it.</p>${it ? `<div class="line" style="margin-bottom:14px"><div><b>${ITEMS[it.kind].name}</b><small>Selected</small></div>${btn('turn', '', 'Turn')}${btn('store', '', 'Store', 'quiet')}</div>` : ''}<div class="chips" style="margin-bottom:12px">${btn('tab', 'shop', 'Shop', tab === 'shop' ? 'on' : '')}${btn('tab', 'mine', `Storage${stored.length ? ` (${stored.reduce((n, q) => n + q[1], 0)})` : ''}`, tab === 'mine' ? 'on' : '')}${btn('tab', 'room', 'Room', tab === 'room' ? 'on' : '')}</div>${list}`, {
    tab: v => { tab = v as typeof tab; decorate() }, buy: k => { if (!L.buy(s, k)) return; put(k) }, put, sell: k => { L.sell(s, k); keep(); decorate() },
    turn: () => { for (const d of [1, 2, 3]) { const r = (it!.r + d) % 4; if (L.fits(s, it!.kind, it!.x, it!.z, r, it!.uid)) { it!.r = r; break } if (d === 3) say('No space to turn here.') } world.furnish(); keep() }, store: () => { L.store(s, it!.uid); world.pick(-1); world.furnish(); keep(); decorate() },
    wall: v => { s.wall = v; world.build(s); keep(); decorate() }, floor: v => { s.floor = v; world.build(s); keep(); decorate() },
    up: () => { if (!L.moveUp(s)) return; world.build(s); say(`Welcome to your new ${HOMES[s.tier].name.toLowerCase()}!`); setTimeout(() => { remember(`Our new ${HOMES[s.tier].name.toLowerCase()}`); keep() }, 1200); keep(); decorate() },
  })
}
function put(k: string) { const p = L.place(s, k); if (p) { world.furnish(); world.pick(p.uid) } else say('No room for it. It is in your storage.'); keep(); decorate() }
world.onMoved = () => decorate()
world.onDrop = (i, x, z) => { const ok = L.fits(s, i.kind, x, z, i.r, i.uid); if (ok) { i.x = x; i.z = z; keep() } else say(z === 0 && x + L.foot(i.kind, i.r).w >= L.size(s) ? 'Keep the doorway clear.' : 'Something is already there.'); return ok }

// ---- family
function family() {
  const gens = new Map<number, L.Person[]>(); for (const p of Object.values(s.people)) if (p.family) gens.set(p.gen, [...(gens.get(p.gen) ?? []), p]); const h = L.heirs(s), kid = L.children(s).filter(p => p.age < L.ADULT).sort((a, b) => b.age - a.age)[0]
  open('family', `<h1>Family</h1>${[...gens].sort((a, b) => a[0] - b[0]).map(([g, ps]) => `<div class="gen"><b>Generation ${g}</b>${ps.map(p => `<div class="line"><div><b>${esc(p.name)}${p.past ? '' : `, ${p.age}`}</b><small>${p.id === s.me ? 'You' : p.past ? 'Remembered with love' : relation(p.id)}${p.partner && P(p.partner) && p.id !== s.me && p.partner !== s.me ? `, married to ${first(p.partner)}` : ''}</small></div>${p.home && !p.past ? btn('look', p.id, 'Edit') : ''}</div>`).join('')}</div>`).join('')}
    <h2>The next generation</h2>${h.length ? `<p class="soft">Continue as one of your children. They keep the home and the money, and start their own story.</p><div class="col">${h.map(p => btn('heir', p.id, `Continue as ${esc(p.name)}`, 'go')).join('')}</div>` : `<p class="soft">${kid ? `${esc(kid.name)} can take over at 18, in ${18 - kid.age} days.` : 'When a child of yours turns 18, you can continue as them.'}</p>`}
    <h2>Album</h2><div class="album">${[...s.album].reverse().map((q, i) => `<figure class="${i ? '' : 'first'}">${q.img ? `<img src="${q.img}" alt="">` : ''}<figcaption>${esc(q.text)}, age ${q.age}</figcaption></figure>`).join('')}</div><div class="row" style="margin-top:12px">${btn('photo', '', 'Take a photo now', 'quiet')}</div><h2>Start over</h2><div class="row">${btn('reset', '', 'Erase this family', 'quiet')}</div>`, {
    look: id => edit(id, id === s.me ? 'Your look' : `${first(id)}'s look`), heir: heir, photo: () => { remember('An ordinary day'); keep(); family() }, reset: (_v, el) => { if (!el.dataset.sure) { el.dataset.sure = '1'; el.textContent = 'Everything will be lost. Tap again to erase' } else { erase(); location.reload() } },
  })
}
function heir(id: string, el?: HTMLElement) { if (el && !el.dataset.sure) { el.dataset.sure = '1'; el.innerHTML = `Leave ${esc(L.me(s).name)}'s story here?<small>You cannot go back. Tap again to continue as ${first(id)}</small>`; return } const old = L.me(s).name; L.passOn(s, id, now()); shut(); for (const a of world.actors.values()) a.dispose(); world.actors.clear(); home(); say(`${old} has moved to a quiet house by the sea.`); setTimeout(() => { remember(`${P(id).name}'s story begins`); keep() }, 800); keep(); today() }
function elder() { const h = L.heirs(s); open('elder', `<h1>A life well lived</h1><p>${esc(L.me(s).name)} is ${L.me(s).age}, and is thinking about a quiet house by the sea. It may be time for somebody younger to take the keys.</p><div class="col">${(h.length ? h.map(p => btn('heir', p.id, `Continue as ${esc(p.name)}`, 'go')) : [btn('god', '', 'Hand the keys to a godchild', 'go')]).join('')}${btn('later', '', 'Not yet', 'quiet')}</div>`, { heir: id => heir(id), god: () => heir(L.godchild(s).id), later: () => today() }, false) }

// ---- showing what you told them to do
let running = 0
function card(text: string, secs = 0) { const c = $('#doing'); c.hidden = !text; if (text) { c.innerHTML = `<div><b>${esc(text)}</b><i${secs ? ` style="animation-duration:${secs}s"` : ' class="wait"'}></i></div><button>Skip</button>`; c.querySelector('button')!.onclick = () => { const n = running; world.hurry(s.me); if (n === running) world.finish() } } document.body.classList.toggle('doing', !!text) }
/** Walks there, shows the work being done, then gives the result. trial says no before anybody sets off. */
function perform(what: DeedId, go: ((then: () => void) => boolean) | null, done: () => void, uid?: number) {
  const d = deed(what), n = ++running; busy = true; shut(); world.hold = true; const over = () => { if (n !== running) return; card(''); busy = world.hold = false; done() }, begin = () => { if (n !== running) return; card(d.text || 'Together', d.secs); world.perform(s.me, what, d.secs, over, uid) }
  if (!go) return begin(); card('On the way'); if (!go(begin)) { card(''); busy = world.hold = false; say('You cannot get there. Move something out of the way.') }
}
/** Tries a rule on a copy first, so a "not now" is said right away and not after a long walk. */
function refused(f: (t: L.Life) => string): string { const t = structuredClone(s), text = f(t), key = (q: L.Life) => JSON.stringify([q.money, q.needs, q.did, q.study, q.items]); return key(t) === key(s) ? text : '' }
const DUTY: Record<L.Job, [PlaceId, DeedId]> = { none: ['hall', 'relief'], cafe: ['cafe', 'barista'], shop: ['store', 'sell'], college: ['school', 'study'], office: ['hall', 'office'] }, OUTING: Record<PlaceId, DeedId> = { store: 'snack', cafe: 'coffee', hall: 'relief', school: 'read', court: 'hoops', park: 'birds', swing: 'swing', chapel: 'candle' }
function toWork() { const no = refused(t => L.shift(t, now())); if (no) return say(no); const [where, what] = DUTY[s.job]; perform(what, then => world.goPlace(s.me, where, then), () => { say(L.shift(s, now())); world.hearts(s.me, '#ffc233'); keep(); world.goFloor(s.me, world.hearth()) }) }

// ---- places in town
function place(id: PlaceId) {
  const v = L.VISITS[id], q = PLACES[id], job = L.WORKPLACE[s.job] === id, left = v.most - (s.did.places?.[id] ?? 0), go = (then: () => void) => { busy = true; shut(); if (!world.goPlace(s.me, id, then)) { busy = false; say('You cannot get there.') } }
  open('place', `<h1>${q.name}</h1><div class="col">${btn('visit', '', `${v.label}${v.cost ? ` (${peso(v.cost)})` : ''}<small>${left > 0 ? [v.food > 0 ? 'Food' : '', v.fun > 9 ? 'Fun' : '', v.social > 9 ? 'Social' : '', v.energy > 0 ? 'Energy' : '', v.money ? peso(v.money) : ''].filter(Boolean).join(', ') : 'Enough for today'}</small>`, 'go', left <= 0)}${job ? btn('job', '', `${s.job === 'shop' ? 'Collect your sales' : s.job === 'college' ? 'Go to class' : 'Work a shift'}<small>This is where you ${s.job === 'college' ? 'study' : 'work'}</small>`, 'go', s.job !== 'shop' && s.did.shift >= L.SHIFTS) : ''}${btn('walk', '', 'Just walk there', 'quiet')}</div>`, {
visit: () => { const no = refused(t => L.visit(t, id).text); if (no) return say(no); perform(OUTING[id], then => world.goPlace(s.me, id, then), () => { const r = L.visit(s, id); say(r.text); if (r.ok) world.hearts(s.me, '#ffc233'); keep() }) }, job: toWork, walk: () => go(() => { busy = false }),
  })
}

// ---- tapping things in the room
world.onTap = h => {
  if (!s || busy || !h) return; if (world.decorating) { if (!('item' in h)) { world.pick(-1); decorate() } return }
  if (world.engaged) shut(); if ('floor' in h) { if (!world.goFloor(s.me, h.floor)) say('You cannot get there.'); return } if ('place' in h) return place(h.place); if ('person' in h) { if (h.person === s.me) { world.actors.get(s.me)!.happy = 1; bubble(s.me, L.mood(s) > 65 ? 'Life is good.' : L.mood(s) > 45 ? 'I am all right.' : 'I need a little care.'); return } return meet(h.person) }
  const i = s.items.find(o => o.uid === h.item)!, u = ITEMS[i.kind].use; if (!u) return say(`${ITEMS[i.kind].name}. It makes the room nicer.`)
  if (u === 'baby') { const b = L.household(s).find(p => p.age < 3); return b ? meet(b.id) : say(s.due ? 'Almost time. Your child arrives tomorrow.' : 'An empty crib, for now.') }
  if (u === 'dress') { busy = true; if (!world.goItem(s.me, i.uid, () => { busy = false; edit(s.me, 'Your look') })) { busy = false; say('You cannot reach it. Move something out of the way.') } return }
  const no = u === 'sit' ? '' : refused(t => L.use(t, i.uid, now())); if (no) return say(no)
  const what = u === 'eat' && i.kind === 'stove' ? 'cook' : AT_HOME[i.kind] ?? 'relax', back = view; perform(what, then => world.goItem(s.me, i.uid, then), () => { say(L.use(s, i.uid, now())); keep(); if (back === 'today') today() }, i.uid)
}

const old = load(); if (old) { s = old; sky(); home(); if (L.dayKey(now()) > s.day) morning(); else { L.tick(s, now()); keep(); if (!s.event.done) today() } } else { document.documentElement.style.setProperty('--sky', '#8fd6e8,#eaf6dc'); begin() }
setInterval(() => { if (!s || busy || world.mode !== 'home') return; if (L.dayKey(now()) > s.day) { if (!view) morning() } else { L.tick(s, now()); keep() } }, 30000)
addEventListener('visibilitychange', () => { if (!s || world.mode !== 'home') return; if (document.hidden) save(s); else if (L.dayKey(now()) > s.day && !busy) morning() })
if (import.meta.env.DEV || location.hash === '#test') Object.assign(window, { game: { DEEDS, get s() { return s }, world, L, keep, home } })

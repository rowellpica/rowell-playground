import { PRICE, total, type OrderResult } from '../engine'
import type { ItemId, Order, State } from '../types'
import { cash, item, ITEM_NAME } from '../art/things'
import { sfx } from '../audio'
import { onLang, t as tr } from '../i18n'
import { askFor } from '../story/extras'
import { caseOf } from '../story/cases'
import { capOf, have, isLow, listOf, needs, PACK, packCost, restock, runCost, sells, wanted } from '../stock'
import { $, $$, esc, h, pace, peso, sleep } from './dom'

export const KEYS = 'QWERTASDFGZXCVB'
const COINS = [1, 5, 10, 20, 50, 100, 200]
export const ITEMS = Object.keys(PRICE) as ItemId[]

export function shelf(s: State): string {
  return `<div class="shelf">${ITEMS.map((id, i) => { const off = !sells(s, id); return `<button class="good" data-id="${id}" ${off ? 'data-off disabled' : ''} aria-label="${tr(ITEM_NAME[id])}, ${PRICE[id]} pesos"><kbd>${KEYS[i]}</kbd>${off ? '<span class="soon">?</span>' : item(id)}<b>${off ? '' : tr(ITEM_NAME[id])}</b><i>${off ? '' : '₱' + PRICE[id]}</i>${off ? '' : '<u class="qty"></u>'}</button>` }).join('')}</div>`
}
/** Writes how many are left on each shelf, less what is already in the bag. */
export function counts(s: State, bag?: Map<ItemId, number>) {
  $$('.good:not([data-off])').forEach(b => { const id = b.dataset.id as ItemId, n = have(s, id) - (bag?.get(id) ?? 0); $('.qty', b).textContent = n > 0 ? String(n) : tr('Ubos', 'Out'); b.classList.toggle('out', n <= 0); b.classList.toggle('low', n > 0 && isLow(n, id)) })
}

/** Something in the order is sold out: pay for a dash to the mini-mart, or say sorry. */
export function soldOut(root: HTMLElement, s: State, o: Order, short: Order['items'], neighbor: boolean): Promise<'run' | 'sorry'> {
  return new Promise(done => {
    const fee = runCost(short), can = s.money >= fee, all = short.length === o.items.length && short.every(x => have(s, x.id) <= 0); let hush = () => {}
    const draw = () => {
      root.innerHTML = `<div class="slip"><p>${esc((o.say ? tr(o.say) : askFor(o.items)).replaceAll('{me}', s.name))}</p></div>
        <div class="oops"><b>${tr('Naku, ubos na!', 'Oh no, sold out!')}</b><div>${short.map(x => `<span>${item(x.id)}<em>${tr(`kulang ng ${x.n}`, `${x.n} short`)}</em></span>`).join('')}</div></div>
        <div class="choices"><button ${can ? '' : 'disabled'}><kbd>1</kbd><span>${tr('Tumakbo sa mini-mart', 'Run to the mini-mart')}<small>${can ? tr(`Gagastos ka ng ${peso(fee)}. Walang tip.`, `Costs you ${peso(fee)}. No tip.`) : tr(`Kulang ang pera mo (${peso(fee)}).`, `You can’t afford it (${peso(fee)}).`)}</small></span></button>
        <button><kbd>2</kbd><span>${tr('“Pasensya na, ubos na po.”', '“Sorry, we’re out.”')}<small>${neighbor ? tr('Bababa ang tiwala. Mababawasan ang tanong mo.', 'They trust you less, and you get one less question.') : all ? tr('Aalis sila. Bababa ang pangalan ng tindahan.', 'They leave. The store’s good name drops.') : tr('Bibilhin nila ang mayroon. Bababa ang pangalan ng tindahan.', 'They buy what you have. The store’s good name drops.')}</small></span></button></div>`
      $$('.choices button', root).forEach((b, i) => b.onclick = () => { hush(); sfx(i ? 'hurt' : 'coin'); root.innerHTML = ''; done(i ? 'sorry' : 'run') })
    }
    sfx('bad'); draw(); hush = onLang(draw)
  })
}

/** The evening trip to the market. Nothing is bought unless the player taps it. */
export function market(el: HTMLElement, s: State, gift: boolean, changed: () => void): Promise<void> {
  return new Promise(done => {
    const p = $('.paper', el), cart = new Map<ItemId, number>(), ids = ITEMS.filter(i => sells(s, i)); let sure = false, hush = () => {}
    const cost = () => [...cart].reduce((a, [i, n]) => a + packCost(i) * n, 0), rain = caseOf(s).days[s.day]?.weather === 'ulan'
    const draw = () => {
      const top = p.querySelector('.stocks')?.scrollTop ?? 0, cash = s.money - cost(), n = (i: ItemId) => have(s, i) + (cart.get(i) ?? 0) * PACK[i], out = ids.filter(i => !n(i))
      p.innerHTML = `<h2>${tr('Mamili para bukas', 'Restock for tomorrow')}</h2><p class="lead">${gift ? tr('Nagpadala ang tindera sa palengke: kape, pandesal, kendi. “Bayaran mo ’pag mayaman ka na.”', 'A market vendor sent coffee, pandesal and candy. “Pay me when you’re rich.”') : `${rain ? tr('Uulan daw bukas. ', 'Rain tomorrow. ') : ''}${tr('Sabi ni Lola, hahanapin bukas:', 'Lola says people will want')} <b>${listOf(wanted(s, s.day + 1), ITEM_NAME)}</b>.`}</p>
        <div class="stocks">${ids.map(i => { const c = cart.get(i) ?? 0, full = n(i) + PACK[i] > capOf(s, i), no = full || cash < packCost(i); return `<div class="stock ${!n(i) ? 'out' : isLow(n(i), i) ? 'low' : ''} ${c ? 'inc' : ''}" data-id="${i}"><button class="buy" ${no ? 'disabled' : ''} aria-label="${tr(`Bumili ng ${PACK[i]} ${ITEM_NAME[i]}, ${packCost(i)} pesos`, `Buy ${PACK[i]} ${tr(ITEM_NAME[i])}, ${packCost(i)} pesos`)}">${item(i)}<b>${tr(ITEM_NAME[i])}</b><span class="n">${n(i) ? tr(`${n(i)} meron`, `${n(i)} left`) : tr('Ubos', 'Sold out')}</span><i>${full ? tr('Puno na', 'Full') : `+${PACK[i]} · ${peso(packCost(i))}`}</i></button>${c ? `<button class="less" aria-label="${tr('Ibalik ang isa', 'Put one back')}">−</button>` : ''}</div>` }).join('')}</div>
        <footer><p>${tr('Gastos', 'Cost')} <b>${peso(cost())}</b></p><p>${tr('Matitira', 'Cash left')} <b>${peso(cash)}</b></p><button class="big go">${sure && out.length ? tr(`Ubos pa ang ${out.length}. Sige lang?`, `${out.length} still sold out. Sure?`) : cart.size ? tr('Bilhin', 'Buy these') : tr('Huwag munang mamili', 'Skip restocking')}</button></footer>`
      $('.stocks', p).scrollTop = top
      $$('.stock', p).forEach(b => { const i = b.dataset.id as ItemId; $('.buy', b).onclick = () => { cart.set(i, (cart.get(i) ?? 0) + 1); sure = false; sfx('pick'); draw() }; const m = b.querySelector<HTMLElement>('.less'); if (m) m.onclick = () => { const c = cart.get(i)! - 1; c ? cart.set(i, c) : cart.delete(i); sfx('drop'); draw() } })
      $('.go', p).onclick = () => { if (out.length && !sure && out.some(i => cash >= packCost(i))) { sure = true; sfx('bad'); return draw() } hush(); for (const [i, c] of cart) restock(s, i, c); sfx(cart.size ? 'cash' : 'tap'); el.remove(); changed(); done() }
    }
    if (!pace.k) { if ((window as unknown as { lazy?: boolean }).lazy !== true) stockUp(s); el.remove(); return done() }
    draw(); hush = onLang(draw)
  })
}
/** What a careful player buys: enough for tomorrow, most wanted first. */
export function stockUp(s: State) { const { n } = needs(s, s.day + 1); for (const i of [...wanted(s, s.day + 1), ...ITEMS]) while (sells(s, i) && have(s, i) < (n[i] ?? 0) && restock(s, i)) { /* one more pack */ } }

/** Lets the player fill the bag, then count the change. */
export function serve(root: HTMLElement, s: State, o: Order, honest: boolean, rush: boolean, react: (ok: boolean, line: string) => void): Promise<OrderResult> {
  return new Promise(done => {
    const bag = new Map<ItemId, number>(), due = total(o), want = o.pay - due
    let perfect = true, late = rush, stage: 'bag' | 'change' = 'bag', given: number[] = []
    if ('sabi' in window) Object.assign(window, { need: { items: o.items, want } })
    const secs = 11 + o.items.length * 4 + (s.ups.includes('fan') ? 9 : 0)
    root.innerHTML = `<div class="slip"><p></p><div class="timer ${rush ? 'none' : ''}" title="${tr('Tip kapag mabilis', 'Be quick to earn a tip')}"><i style="animation-duration:${secs}s"></i></div></div>
      <div class="work"></div>`
    const work = $('.work', root), ask = () => { $('.slip p', root).innerHTML = esc((o.say ? tr(o.say) : askFor(o.items)).replaceAll('{me}', s.name)) }; ask()
    $('.timer i', root).onanimationend = () => { late = true } // stops with the bar when a menu is open
    const goods = $$<HTMLButtonElement>('.good:not([data-off])'), onGood = (e: Event) => put((e.currentTarget as HTMLElement).dataset.id as ItemId)
    const key = (e: KeyboardEvent) => {
      if (document.querySelector('.sheet') || e.metaKey || e.ctrlKey) return
      const k = e.key.toUpperCase()
      if (stage === 'bag') { const i = KEYS.indexOf(k); if (k.length === 1 && i >= 0) { const b = goods.find(g => g.dataset.id === ITEMS[i]); b?.click() } else if (k === 'BACKSPACE') { const l = [...bag.keys()].at(-1); if (l) take(l) } else if (k === 'ENTER') $('.give', work)?.click() }
      else { const i = +k - 1; if (COINS[i]) $$('.coin', work)[i]?.click(); else if (k === 'BACKSPACE') { given.pop(); tray() } else if (k === 'ENTER') $('.give', work)?.click() }
      if (k === 'ENTER' || k === 'BACKSPACE') e.preventDefault()
    }
    addEventListener('keydown', key)
    const put = (id: ItemId) => { if (stage !== 'bag') return; const n = (bag.get(id) ?? 0) + 1; if (n > 9) return; if (n > have(s, id)) return sfx('bad'); bag.set(id, n); sfx('pick'); draw() }
    const take = (id: ItemId) => { const n = (bag.get(id) ?? 0) - 1; n > 0 ? bag.set(id, n) : bag.delete(id); sfx('drop'); draw() }
    const draw = () => {
      counts(s, bag)
      work.innerHTML = `<div class="bag" aria-label="${tr('Supot', 'Bag')}">${bag.size ? [...bag].map(([id, n]) => `<button class="bagged" data-id="${id}" aria-label="${tr(`Alisin ang ${ITEM_NAME[id]}`, `Remove ${tr(ITEM_NAME[id])}`)}">${item(id)}${n > 1 ? `<b>×${n}</b>` : ''}</button>`).join('') : `<span>${tr('Pindutin ang paninda para ilagay sa supot', 'Tap items to put them in the bag')}</span>`}</div><button class="big give" ${bag.size ? '' : 'disabled'}>${tr('Ibigay', 'Hand it over')}</button>`
      $$('.bagged', work).forEach(b => b.onclick = () => take(b.dataset.id as ItemId)); $('.give', work).onclick = check
    }
    const check = () => {
      const less = o.items.some(i => (bag.get(i.id) ?? 0) < i.n), more = [...bag].some(([id, n]) => n > (o.items.find(i => i.id === id)?.n ?? 0))
      if (less || more) { perfect = false; sfx('bad'); root.classList.remove('shake'); void root.offsetWidth; root.classList.add('shake'); react(false, less && more ? tr('Ay, hindi ’yan ang hiningi ko.', 'Oh, that’s not what I asked for.') : less ? tr('Parang kulang pa.', 'I think something’s missing.') : tr('Sobra na ’yan. Hindi ko kayang bayaran.', 'That’s too much. I can’t pay for all that.')); return }
      goods.forEach(b => { b.disabled = true })
      if (!want) { sfx('coin'); return end(0) }
      stage = 'change'; sfx(o.pay >= 20 ? 'bill' : 'coin'); tray()
    }
    const tray = () => {
      const sum = given.reduce((a, b) => a + b, 0), more = want - sum
      work.innerHTML = `<div class="paid"><div><small>${tr('Bayad', 'Paid')}</small><span class="money">${bills(o.pay).map(cash).join('')}</span><b>${peso(o.pay)}</b></div><div><small>${tr('Halaga', 'Total')}</small><b>${peso(due)}</b></div><div class="sum"><small>${tr('Sukli', 'Change')}</small><b>${peso(want)}</b></div></div>
        <div class="guide ${more ? more < 0 ? 'over' : '' : 'exact'}" role="status"><i style="width:${Math.min(100, sum / want * 100)}%"></i><b>${more > 0 ? tr(`Kulang pa ng ${peso(more)}`, `${peso(more)} more to give`) : more ? tr(`Sobra ng ${peso(-more)}`, `${peso(-more)} too much`) : tr('Eksakto! Iabot na.', 'Exact! Hand it over.')}</b><small>${tr('Nabilang', 'Counted')} ${peso(sum)}</small></div>
        <div class="coins">${COINS.map((c, i) => `<button class="coin" data-c="${c}" aria-label="${c} pesos"><kbd>${i + 1}</kbd>${cash(c)}</button>`).join('')}<button class="undo" aria-label="${tr('Bawiin ang huli', 'Undo')}" ${given.length ? '' : 'disabled'}><kbd>⌫</kbd>↩</button></div>
        <button class="big give" ${sum ? '' : 'disabled'}>${tr('Iabot ang sukli', 'Give the change')}</button>`
      $$('.coin', work).forEach(b => b.onclick = () => { if (given.length > 14) return; given.push(+b.dataset.c!); sfx(+b.dataset.c! >= 20 ? 'bill' : 'coin'); tray() })
      $('.undo', work).onclick = () => { given.pop(); sfx('drop'); tray() }
      $('.give', work).onclick = () => {
        const d = sum - want
        if (d < 0) { perfect = false; sfx('bad'); react(false, tr('Kulang yata ang sukli ko.', 'I think my change is short.')) }
        else if (d > 0 && honest) { perfect = false; sfx('bad'); given = []; react(false, tr('Sobra ’to. Ibinabalik ko, ha. Bilangin mo ulit.', 'This is too much. I’m giving it back. Count it again.')); tray() }
        else end(d)
      }
    }
    const hush = onLang(() => { ask(); stage === 'bag' ? draw() : tray() })
    const end = async (lost: number) => {
      hush(); removeEventListener('keydown', key); goods.forEach(b => { b.removeEventListener('click', onGood); b.disabled = true })
      const ok = perfect && !late && !lost, streak = ok ? s.stats.streak + 1 : 0
      const tip = ok ? (Math.min(5, 1 + Math.floor(streak / 2))) * (s.ups.includes('radyo') ? 2 : 1) : 0
      sfx(lost ? 'coin' : perfect ? 'good' : 'coin')
      work.innerHTML = ''; work.append(h(`<p class="done ${ok ? 'ok' : ''}">${lost ? tr(`Napasobra ang sukli mo: ${peso(-lost)}`, `You gave too much change: ${peso(-lost)}`) : ok ? `${tr('Mabilis at eksakto!', 'Quick and exact!')} Tip: ${peso(tip)}${streak > 1 ? ` <em>${tr(`${streak} sunod`, `${streak} in a row`)}</em>` : ''}` : perfect ? tr('Eksakto!', 'Exact!') : tr('Ayos na.', 'That’ll do.')}</p>`))
      $('.timer', root)?.remove(); react(true, '')
      await sleep(850); done({ perfect: ok, tip, lost })
    }
    goods.forEach(b => { b.disabled = false; b.addEventListener('click', onGood) }); draw()
  })
}
const bills = (n: number) => { const a: number[] = []; for (const b of [500, 200, 100, 50, 20, 10, 5, 1]) while (n >= b && a.length < 4) { a.push(b); n -= b } return a }

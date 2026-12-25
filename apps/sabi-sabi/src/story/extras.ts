import { PRICE, rng, total } from '../engine'
import { all, lang } from '../i18n'
import type { ItemId, Order, State } from '../types'
import { caseOf } from './cases'

const FIL: Record<ItemId, string> = { kape: 'kape', pandesal: 'pandesal', itlog: 'itlog', bigas: 'kilong bigas', sardinas: 'sardinas', pancit: 'pancit', toyo: 'toyo', chichirya: 'Tsismaks', kendi: 'kendi', softdrink: 'softdrink', shampoo: 'shampoo', sabon: 'sabon', kandila: 'kandila', load: 'load na singkuwenta', icecandy: 'ice candy' }
const ENG: Record<ItemId, [string, string]> = { kape: ['coffee', 'coffees'], pandesal: ['pandesal', 'pandesal'], itlog: ['egg', 'eggs'], bigas: ['kilo of rice', 'kilos of rice'], sardinas: ['sardines', 'sardines'], pancit: ['noodles', 'noodles'], toyo: ['soy sauce', 'soy sauce'], chichirya: ['Tsismaks', 'Tsismaks'], kendi: ['candy', 'candies'], softdrink: ['soda', 'sodas'], shampoo: ['shampoo', 'shampoos'], sabon: ['soap', 'soaps'], kandila: ['candle', 'candles'], load: ['₱50 phone load', '₱50 phone loads'], icecandy: ['ice candy', 'ice candies'] }
const NUM = ['', 'isang', 'dalawang', 'tatlong', 'apat na', 'limang', 'anim na'], NUM_EN = ['', 'one', 'two', 'three', 'four', 'five', 'six']
/** What a stranger asks for, in the language in use. */
export function askFor(items: Order['items'], l = lang.now): string {
  const en = l === 'en', p = items.map(i => en ? `${NUM_EN[i.n]} ${ENG[i.id][i.n > 1 ? 1 : 0]}` : `${NUM[i.n]} ${FIL[i.id]}`)
  const say = p.length > 1 ? p.slice(0, -1).join(', ') + (en ? ' and ' : ' at ') + p.at(-1) : p[0]
  return say[0].toUpperCase() + say.slice(1) + (en ? ', please.' : '.')
}

const OPEN = all(['Pabili po! || Hello! Anyone there?', 'Tao po! || Knock knock!', 'Pabili nga. || Can I get something?', 'Uy, bukas pala. || Oh, you’re open.', 'Psst! Pabili. || Psst! Over here.'])
const CHAT = all([
  'Pakibilis, nasa kalan ang kawali. || Quickly, please. My pan’s on the stove.', 'Utos lang ni Mama. Ako ang laging inuutusan. || Mama sent me. It’s always me.', 'Huwag mong sasabihing nakita mo ako. Nasa meeting daw ako. || You never saw me. I’m supposed to be in a meeting.', 'Ang init! Pati anino ko, pinagpapawisan. || It’s so hot! Even my shadow is sweating.', 'Bayaran ko ngayon. Hindi ako nangungutang. Tuwing Martes. || I’m paying now. I never buy on credit. On Tuesdays.', 'Nakabili na ako kanina. Nakalimutan ko lang ’yong pakay ko. || I was here earlier. I forgot the one thing I came for.', 'Para sa pusa ’to. ’Yong bigas, akin. || This is for the cat. The rice is mine.', 'May sukli ka ba? Wala kasi laging may sukli. || Do you have change? Nobody ever has change.', 'Sabi ng horoscope ko, bibili raw ako ngayon. || My horoscope said I’d buy something today.', 'Kakanta ako mamaya sa videoke. Pakisabi sa kapitbahay, sorry na. || I’m singing at the videoke later. Please tell the neighbors I’m sorry.', 'Diet ako. Kaya isa-isa lang. || I’m on a diet. So just one at a time.', 'Kumusta si Lola Caring? Siya lang ang may alam ng timpla ko. || How’s Lola Caring? Only she knows how I like my coffee.', 'May practice kami ng sayaw. Ako ’yong nasa likod. ’Yong matangkad na mali-mali. || We have dance practice. I’m the one in the back. Tall, and always wrong.', 'Naghahanap ako ng jowa. Pero toyo muna. || I’m looking for love. But soy sauce first.', 'Bilisan mo, baka maabutan ako ng inutangan ko. || Hurry, before the person I owe catches up with me.',
])
const RAIN = all(['Ang lakas ng ulan! Pati medyas ko, may baha. || This rain! Even my socks are flooded.', 'Walang pasok! Sayang, may gawa akong assignment ngayon lang. || No classes! What a waste. For once I did my homework.', 'Tsinelas ko, inanod. Isa lang. Mas masakit kapag isa lang. || My slipper floated away. Just one. It hurts more when it’s just one.'])
const WET: ItemId[] = ['kape', 'pancit', 'sardinas', 'kandila']
/** How people ask to pay tomorrow. The exact ones mostly do. The vague ones mostly do not. */
const SURE = all(['Puwedeng bukas ang bayad? Sahod ko nang alas-dos, diyan lang sa panaderya. || Can I pay tomorrow? I get paid at two, right there at the bakery.', 'Naiwan ko ang pitaka ko. Bukas nang umaga, bago ako pumasok. Kilala ako ni Lola. || I left my wallet. Tomorrow morning, before work. Lola knows me.', 'Kulang ang dala ko. Isusulat ko ang pangalan at numero ko, o. Bukas ng tanghali. || I’m short today. Here, my name and number. Tomorrow at noon.'])
const VAGUE = all(['Ilista mo muna. Babayaran ko ’yan. Basta. Isang araw. || Put it on my tab. I’ll pay. You know. Someday.', 'Sabi nila, puwede raw umutang dito. Sabi lang naman nila. || They say you can buy on credit here. That’s just what they say.', 'Bukas na lang, ha? O sa isang linggo. Depende sa buwan. || I’ll pay tomorrow, okay? Or next week. Depends on the moon.'])
export interface Extra { open: string; chat: string; order: Order; look: number; /** asks to pay tomorrow */ tab?: { line: string; pays: boolean } }

export function extra(s: State, step: number): Extra {
  const r = rng(s.seed * 7 + s.day * 101 + step * 13), pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)]
  const wet = caseOf(s).days[s.day - 1].weather === 'ulan', base = (Object.keys(PRICE) as ItemId[]).filter(i => i !== 'icecandy'), pool = wet ? [...base, ...WET, ...WET] : base
  const kinds = Math.min(4, 1 + Math.floor(s.day / 2.5) + (r() < 0.45 ? 1 : 0))
  const items: { id: ItemId; n: number }[] = []
  while (items.length < kinds) {
    const id = pick(pool)
    if (items.some(i => i.id === id) || (id === 'load' && items.some(i => i.id === 'bigas'))) continue
    items.push({ id, n: ['bigas', 'load', 'sardinas'].includes(id) ? 1 : id === 'pandesal' || id === 'kendi' ? 2 + Math.floor(r() * 5) : 1 + Math.floor(r() * 2.4) })
  }
  // Its own dice, so buying the icebox does not change what everyone else wants.
  const ice = rng(s.seed + s.day * 31 + step * 7); if (s.ups.includes('icebox') && ice() < 0.55) items.push({ id: 'icecandy', n: 2 + Math.floor(ice() * 3) })
  const t = total({ items }), bills = [20, 50, 100, 200, 500].filter(b => b >= t)
  const pay = r() < 0.12 ? t : bills[r() < 0.75 ? 0 : Math.min(1, bills.length - 1)]
  const c = caseOf(s), rum = Object.entries(c.rumors).filter(([k]) => s.rumors.includes(k)).map(x => x[1]), all = [...c.chat, ...CHAT]
  const chat = rum.length && r() < 0.6 ? pick(rum) : c.days[s.day - 1].weather === 'ulan' && r() < 0.7 ? pick(RAIN) : all[(s.seed + s.day * 3 + Math.floor(step / 2)) % all.length]
  const open = pick(OPEN), look = Math.floor(r() * 1e6), d = rng(s.seed * 3 + s.day * 17 + step * 5), ask = d() < 0.24 && t <= 120 && t > 5 && (s.day > 1 || step > 3)
  const good = d() < 0.6, tab = ask ? { line: (good ? SURE : VAGUE)[Math.floor(d() * 3)], pays: d() < (good ? 0.92 : 0.2) } : undefined
  return { open, chat, look, order: { items, pay: ask ? t : pay, say: '' }, tab }
}

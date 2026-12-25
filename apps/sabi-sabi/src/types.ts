export type CharId = 'bebang' | 'tonyo' | 'lovely' | 'marivic' | 'jepoy' | 'kap' | 'buknoy' | 'sir' | 'lola' | 'mira' | 'tala' | 'bea' | 'dani' | 'tao'
export type Expr = 'normal' | 'happy' | 'worried' | 'angry' | 'sly' | 'sad' | 'shock'
export type ItemId = 'kape' | 'pandesal' | 'itlog' | 'bigas' | 'sardinas' | 'pancit' | 'toyo' | 'chichirya' | 'kendi' | 'softdrink' | 'shampoo' | 'sabon' | 'kandila' | 'load' | 'icecandy'
export type UpId = 'bangko' | 'radyo' | 'fan' | 'icebox' | 'parol' | 'estante' | 'lalagyan'

export interface State {
  v: 1
  /** missing in saves from before there was more than one case */
  case?: number
  name: string
  seed: number
  day: number
  /** index of the next step in the day's queue */
  step: number
  phase: 'day' | 'night' | 'end'
  /** who is still to come today, by name, in case an update changes the day's list */
  todo?: string[]
  money: number
  clues: string[]
  insights: string[]
  flags: string[]
  heart: Partial<Record<CharId, number>>
  rumors: string[]
  ups: UpId[]
  utang: { who: CharId; amt: number; day: number }[]
  suspects: (CharId | 'none')[]
  visited: CharId | 'none' | ''
  ending: string
  stats: { served: number; perfect: number; streak: number; best: number; asked: number; shared: number; utang: number; tries: number }
  today: { sales: number; tips: number; utang: number; bayad: number; /** spent at the mini-mart */ run: number; /** sold to strangers on credit */ tab: number; /** customers who found something sold out */ miss: number; perfect: number; best: number }
  /** The rest is missing in saves from before restocking; setUp() fills it in. */
  stock?: Partial<Record<ItemId, number>>
  /** The store's good name, 0 to 100, and what it does to today's crowd (-1, 0, 1). */
  fame?: number
  draw?: number
  /** Strangers who will pay tomorrow, or say so. */
  tabs?: { amt: number; day: number; pays: boolean }[]
}

export interface Order { items: { id: ItemId; n: number }[]; pay: number; say: string }

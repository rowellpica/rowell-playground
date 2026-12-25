/** Everything that can be bought or worn. Ids are stored in saves: never rename or remove one. */
export type Use = 'sleep' | 'eat' | 'fun' | 'study' | 'sit' | 'grow' | 'dress' | 'baby'
export interface Item { name: string; price: number; w: number; d: number; charm: number; use?: Use; flat?: boolean; rare?: boolean; always?: boolean; months?: number[] }
export const ITEMS: Record<string, Item> = {
  mattress: { name: 'Folding bed', price: 600, w: 1, d: 2, charm: 1, use: 'sleep', always: true },
  bed: { name: 'Double bed', price: 4500, w: 2, d: 2, charm: 6, use: 'sleep', always: true },
  monobloc: { name: 'Monobloc chair', price: 250, w: 1, d: 1, charm: 1, use: 'sit', always: true },
  stove: { name: 'Kitchen counter', price: 1800, w: 2, d: 1, charm: 3, use: 'eat', always: true },
  crib: { name: 'Crib', price: 1500, w: 1, d: 1, charm: 3, use: 'baby', always: true },
  calamansi: { name: 'Calamansi plant', price: 500, w: 1, d: 1, charm: 2, use: 'grow', always: true },
  lamp: { name: 'Floor lamp', price: 700, w: 1, d: 1, charm: 3, always: true },
  table: { name: 'Side table', price: 500, w: 1, d: 1, charm: 2, always: true },
  sofa: { name: 'Sofa', price: 3200, w: 2, d: 1, charm: 6, use: 'sit' },
  fridge: { name: 'Fridge', price: 4000, w: 1, d: 1, charm: 4, use: 'eat' },
  tv: { name: 'TV and stand', price: 3800, w: 2, d: 1, charm: 5, use: 'fun' },
  bookshelf: { name: 'Bookshelf', price: 2000, w: 1, d: 1, charm: 5, use: 'study' },
  desk: { name: 'Study desk', price: 2400, w: 2, d: 1, charm: 4, use: 'study' },
  wardrobe: { name: 'Wardrobe', price: 2200, w: 1, d: 1, charm: 4, use: 'dress' },
  dining: { name: 'Dining set', price: 3600, w: 2, d: 2, charm: 6, use: 'eat' },
  guitar: { name: 'Guitar', price: 1600, w: 1, d: 1, charm: 4, use: 'fun' },
  fan: { name: 'Electric fan', price: 900, w: 1, d: 1, charm: 2 },
  rug: { name: 'Round rug', price: 900, w: 2, d: 2, charm: 4, flat: true },
  banig: { name: 'Banig mat', price: 650, w: 2, d: 1, charm: 3, flat: true },
  monstera: { name: 'Monstera', price: 1100, w: 1, d: 1, charm: 5 },
  toybox: { name: 'Toy box', price: 1200, w: 1, d: 1, charm: 3, use: 'fun' },
  karaoke: { name: 'Karaoke machine', price: 7500, w: 1, d: 1, charm: 10, use: 'fun', rare: true },
  aquarium: { name: 'Aquarium', price: 6500, w: 2, d: 1, charm: 11, rare: true },
  carabao: { name: 'Golden carabao', price: 12000, w: 1, d: 1, charm: 18, rare: true },
  arcade: { name: 'Arcade cabinet', price: 9000, w: 1, d: 1, charm: 12, use: 'fun', rare: true },
  parol: { name: 'Standing parol', price: 1800, w: 1, d: 1, charm: 9, months: [9, 10, 11, 12] },
}
export const HOMES = [
  { name: 'Bedspace', size: 5, price: 0 },
  { name: 'Apartment', size: 7, price: 15000 },
  { name: 'House', size: 9, price: 60000 },
]
export const WALLS = ['#f2d9a8', '#a9d5c8', '#f4b8a8', '#b9c8ea', '#e8e2d4', '#c9b3dc', '#7fa98a', '#d98c6a']
export const FLOORS = ['#b97a4a', '#8a5a3c', '#d9b98a', '#c7cfd1', '#a8573f', '#6f8f86']
export const VENUES = [
  { id: 'hall', name: 'Barangay hall', price: 2000, note: 'Simple, with everyone you know' },
  { id: 'garden', name: 'Garden', price: 8000, note: 'Flowers and string lights' },
  { id: 'beach', name: 'Beach at sunset', price: 20000, note: 'White sand and warm light' },
] as const
export const MOTIFS = ['#f08a9b', '#f2b134', '#6fb7a8', '#8d7fc7', '#e8623d']
export const SKINS = ['#f7d6bb', '#efbf98', '#dba277', '#c08457', '#9a6240', '#6f432c', '#fbe3d0', '#e8b48a', '#b9764c', '#542f20']
export const HAIRS = ['#1f1a20', '#3d2620', '#6b3f28', '#a8622f', '#d9a65a', '#b8433a', '#5b6fb0', '#c9c5c8', '#c76b8f', '#4f7f6a', '#4a2c1c', '#8c4a2a', '#ecd9b0', '#7b2f3a']
export const EYES = ['#3b2418', '#6b4426', '#3f7a4c', '#3a6fa8', '#7a5aa8', '#8a6a34', '#6d7f8c', '#1e1512', '#2f7f86']
export const CLOTHES = ['#f4f1ea', '#d8c7a8', '#a47a55', '#c8452f', '#e98a4b', '#eab43c', '#7a9b4e', '#2f6b54', '#2f9c8f', '#7fb4d6', '#35609c', '#26304f', '#7d5a9e', '#e79aae', '#8c2f45', '#8b8f96', '#2b2c32']
// Wardrobe. Ids are stored in saves: add freely, never rename or remove.
export const HAIRSTYLES = { short: 'Short', spiky: 'Spiky', swept: 'Side swept', curly: 'Curly', bob: 'Bob', long: 'Long', ponytail: 'Ponytail', buns: 'Two buns', fade: 'Fade', bun: 'Top bun', wavy: 'Long wavy', braid: 'Braid', fringe: 'Long with fringe', curtain: 'Middle part', pixie: 'Pixie', halfup: 'Half up', lowbun: 'Low bun', undercut: 'Undercut', bald: 'Shaved' } as const
export const STREAKS = { none: 'None', soft: 'Soft', bold: 'Bold' } as const
export const TOPS = { tee: 'T-shirt', boxy: 'Oversized tee', tank: 'Tank top', crop: 'Crop top', polo: 'Polo', shirt: 'Button-down', camisa: 'Summer shirt', longsleeve: 'Long sleeve', turtleneck: 'Turtleneck', sweater: 'Sweater', hoodie: 'Hoodie', blouse: 'Puff blouse', jersey: 'Jersey', ringer: 'Ringer tee', raglan: 'Baseball tee', henley: 'Henley', halter: 'Halter top', offshoulder: 'Off-shoulder', barong: 'Barong', suit: 'Suit' } as const
export const DRESSES = { slip: 'Slip dress', shirtdress: 'Shirt dress', dress: 'Day dress', sundress: 'Sundress', fitted: 'Fitted dress', maxi: 'Maxi dress', terno: 'Filipiniana', gown: 'Gown' } as const
export const OUTFITS = { ...TOPS, ...DRESSES }
export const BOTTOMS = { jeans: 'Jeans', skinny: 'Skinny jeans', wide: 'Wide leg', flare: 'Flared jeans', leggings: 'Leggings', slacks: 'Slacks', joggers: 'Joggers', cargo: 'Cargo', shorts: 'Shorts', cycling: 'Cycling shorts', skirt: 'Short skirt', pleated: 'Pleated skirt', midi: 'Midi skirt' } as const
export const LAYERS = { none: 'None', denim: 'Denim jacket', bomber: 'Bomber', blazer: 'Blazer', cardigan: 'Cardigan', flannel: 'Open flannel', vest: 'Vest', leather: 'Leather jacket' } as const
export const PATTERNS = { plain: 'Plain', stripes: 'Stripes', breton: 'Sailor stripes', checks: 'Checks', gingham: 'Gingham', dots: 'Dots', floral: 'Floral', leaves: 'Leaves', inabel: 'Inabel weave', sun: 'Sun print', wave: 'Wave print', number: 'Number' } as const
export const SHOES = { sneakers: 'Sneakers', hightops: 'High tops', slippers: 'Tsinelas', loafers: 'Loafers', heels: 'Heels', boots: 'Boots' } as const
export const HATS = { none: 'None', cap: 'Cap', bucket: 'Bucket hat', beanie: 'Beanie', beret: 'Beret', bow: 'Bow', headband: 'Headband', flower: 'Flower', salakot: 'Salakot', veil: 'Veil' } as const
export const GLASSES = { none: 'None', round: 'Round', square: 'Square', shades: 'Sunglasses', cat: 'Cat eye' } as const
export const JEWELS = { none: 'None', hoops: 'Hoops', pendant: 'Pendant', pearls: 'Pearls', studs: 'Studs', choker: 'Choker', watch: 'Watch' } as const
export const BEARDS = { none: 'None', stubble: 'Stubble', moustache: 'Moustache', goatee: 'Goatee', full: 'Full beard' } as const
export const BODIES = { fem: 'Feminine', masc: 'Masculine' } as const
export const FORMAL = { barong: 'Barong', suit: 'Suit', gown: 'Gown', terno: 'Filipiniana' } as const
export const EYESHAPES = { round: 'Round', almond: 'Almond', soft: 'Soft', cat: 'Lifted' } as const
export const BROWS = { soft: 'Soft', full: 'Full', thin: 'Thin', arched: 'Arched' } as const
export const MARKS = { none: 'None', freckles: 'Freckles', mole: 'Beauty mark', dimples: 'Dimples', blush: 'Rosy cheeks' } as const
export const MAKEUPS = { none: 'None', soft: 'Natural', glam: 'Glam', bold: 'Red lip' } as const

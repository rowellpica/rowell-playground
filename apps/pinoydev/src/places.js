// Works out province, region and island group from a city or province, using the official list in places.json (PSGC, psgc.gitlab.io).
// Negros and Siquijor are in the Negros Island Region (2024) and Sulu in Zamboanga Peninsula (2025). Metro Manila stands in the province field for its cities.
import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('./places.json', import.meta.url), 'utf8'));
const VISAYAS = ['Western Visayas', 'Central Visayas', 'Eastern Visayas', 'Negros Island Region'], MINDANAO = ['Zamboanga Peninsula', 'Northern Mindanao', 'Davao Region', 'Soccsksargen', 'Caraga', 'BARMM'];
const islandOf = (region) => VISAYAS.includes(region) ? 'Visayas' : MINDANAO.includes(region) ? 'Mindanao' : 'Luzon';
const key = (s) => String(s ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\b(city of|city|municipality of|province of|province|philippines)\b/g, ' ').replace(/\s+/g, ' ').trim();

const provinces = new Map(Object.keys(DATA).map((p) => [key(p), p])), regions = new Map(Object.values(DATA).map((p) => [key(p.region), p.region])), cities = new Map();
for (const w of ['ncr', 'greater manila']) provinces.set(w, 'Metro Manila');
for (const [w, r] of [['bicol', 'Bicol Region'], ['car', 'Cordillera'], ['caraga region', 'Caraga']]) regions.set(w, r);
for (const [province, p] of Object.entries(DATA)) for (const city of p.cities) cities.set(key(city), [...(cities.get(key(city)) ?? []), { city, province, chartered: p.chartered?.includes(city) }]);
const whole = (city, province) => { const region = city === 'Isabela City' ? 'Zamboanga Peninsula' : DATA[province].region; return { city, province, region, island: islandOf(region) }; };

// place('Makati'), place('Plaridel', 'Bulacan'), place('Plaridel, Bulacan'), place(null, 'Cebu'). Null when it is unknown or could be several places.
export function place(city, province) {
  const parts = [city, province].flatMap((s) => String(s ?? '').split(',')).map((s) => ({ k: key(s), city: /\bcity\b/i.test(s) })).filter((p) => p.k);
  if (!parts.length) return null;
  const inside = parts.slice(1).map((p) => provinces.get(p.k)).find(Boolean), first = parts[0], found = cities.get(first.k) ?? [];
  if (inside) { const c = found.find((x) => x.province === inside); if (c) return whole(c.city, inside); if (parts.length > 1 && !provinces.has(first.k)) return null; }
  // "Cebu" and "Iloilo" alone are the province. "Cebu City" is the city.
  if (!first.city && provinces.has(first.k)) return whole(null, provinces.get(first.k));
  if (parts.length > 1 && !inside) { const r = parts.slice(1).map((p) => regions.get(p.k)).find(Boolean), c = r && found.filter((x) => DATA[x.province].region === r); if (c?.length === 1) return whole(c[0].city, c[0].province); if (!r) return null; }
  if (found.length === 1) return whole(found[0].city, found[0].province);
  // Towns often share a name with one real city, like Bacolod. Two cities with one name, like Naga, need the province.
  if (found.length > 1) { const c = found.filter((x) => x.chartered); return c.length === 1 ? whole(c[0].city, c[0].province) : null; }
  const region = regions.get(first.k); return region ? { city: null, province: null, region, island: islandOf(region) } : null;
}

// Fills in the rest wherever only a city is known. A place that is not in the list stays as it was written.
export async function fillPlaces(db) {
  let n = 0;
  for (const s of await db.all("SELECT id, city FROM startups WHERE region IS NULL AND city IS NOT NULL AND city != ''")) { const p = place(s.city); if (p) n += await db.run('UPDATE startups SET city = ?, province = ?, region = ?, island = ? WHERE id = ?', p.city, p.province, p.region, p.island, s.id); }
  return n;
}
export const wherePlace = (s) => [...new Set([s.city, s.province ?? s.region].filter(Boolean))].join(', ');

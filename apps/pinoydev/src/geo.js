// Which country an address belongs to, from a file on this server. No address is sent anywhere.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { isIP } from 'node:net';

let tables;
function load() {
  const file = (v) => readFileSync(createRequire(import.meta.url).resolve(`@ip-location-db/geo-whois-asn-country/geo-whois-asn-country-ipv${v}-num.csv`), 'latin1').trimEnd().split('\n');
  const build = (lines, Kind, num) => {
    const from = new Kind(lines.length), to = new Kind(lines.length), code = new Array(lines.length);
    lines.forEach((l, i) => { const [a, b, c] = l.split(','); from[i] = num(a); to[i] = num(b); code[i] = c.trim().slice(0, 2); });
    return { from, to, code };
  };
  // Countries are split well above /64, so the first half of an IPv6 address is enough.
  return { 4: build(file(4), Uint32Array, Number), 6: build(file(6), BigUint64Array, (s) => BigInt(s) >> 64n) };
}

function firstHalf(ip) {
  const [head, tail] = ip.split('%')[0].split('::'), a = head ? head.split(':') : [], b = tail ? tail.split(':') : [];
  const all = tail === undefined ? a : [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b];
  return all.slice(0, 4).reduce((n, g) => (n << 16n) | BigInt(parseInt(g, 16) || 0), 0n);
}

export function country(ip = '') {
  ip = ip.replace(/^::ffff:(?=\d+\.)/i, '');
  const v = isIP(ip);
  if (!v || /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1$|f[cd]|fe80)/i.test(ip)) return '';
  tables ??= load();
  const t = tables[v], n = v === 4 ? ip.split('.').reduce((x, p) => x * 256 + +p, 0) : firstHalf(ip);
  let lo = 0, hi = t.from.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (t.from[mid] <= n) lo = mid; else hi = mid - 1; }
  return t.from[lo] <= n && n <= t.to[lo] ? t.code[lo] : '';
}

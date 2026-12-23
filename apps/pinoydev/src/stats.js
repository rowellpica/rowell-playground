// Visitor counting. People are counted by a small script in the page, which most bots never run.
// Every page the server hands out is also counted, so the gap between the two shows likely bot traffic.
const BOTS = [[/googlebot|google-inspectiontool|googleother|storebot-google/i, 'Google'], [/bingbot|bingpreview/i, 'Bing'], [/gptbot|oai-searchbot|chatgpt/i, 'OpenAI'], [/claude|anthropic/i, 'Anthropic'], [/perplexity/i, 'Perplexity'],
  [/facebookexternalhit|facebot|meta-external/i, 'Facebook'], [/twitterbot/i, 'X (Twitter)'], [/linkedinbot/i, 'LinkedIn'], [/ahrefs/i, 'Ahrefs'], [/semrush/i, 'Semrush'], [/mj12bot/i, 'Majestic'], [/bytespider|tiktokspider/i, 'ByteDance'], [/petalbot/i, 'Huawei Petal'],
  [/applebot/i, 'Apple'], [/yandex/i, 'Yandex'], [/baiduspider/i, 'Baidu'], [/duckduck/i, 'DuckDuckGo'], [/amazonbot/i, 'Amazon'], [/uptime|pingdom|statuscake/i, 'Uptime monitors'], [/headless|phantomjs|puppeteer|playwright|selenium/i, 'Automated browsers'],
  [/curl|wget|python|go-http|java\/|okhttp|axios|node|ruby|perl|libwww|httpclient|scrapy/i, 'Scripts and tools'], [/bot\b|bot\/|crawl|spider|slurp|scan|preview|fetch/i, 'Other bots']];
export const botName = (ua) => !ua ? 'No browser name' : BOTS.find(([re]) => re.test(ua))?.[1] ?? (/^mozilla\/|^opera\//i.test(ua) ? null : 'Other bots');

const DAY = 864e5;
export const today = (back = 0) => new Date(Date.now() + 8 * 36e5 - back * DAY).toISOString().slice(0, 10); // Manila

export function stats(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS views (day TEXT, visitor TEXT, path TEXT, country TEXT, n INTEGER, PRIMARY KEY (day, visitor, path)) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS loads (day TEXT, bot TEXT, n INTEGER, PRIMARY KEY (day, bot)) WITHOUT ROWID; -- bot '' = looks like a normal browser`);
  const view = db.prepare('INSERT INTO views VALUES (?,?,?,?,1) ON CONFLICT DO UPDATE SET n = n + 1'), load = db.prepare('INSERT INTO loads VALUES (?,?,1) ON CONFLICT DO UPDATE SET n = n + 1');
  const clean = () => { db.prepare('DELETE FROM views WHERE day < ?').run(today(400)); db.prepare('DELETE FROM loads WHERE day < ?').run(today(400)); };
  clean(); setInterval(clean, DAY).unref();
  const all = (sql, ...p) => db.prepare(sql).all(...p), one = (sql, ...p) => db.prepare(sql).get(...p);
  const total = (a, b) => one('SELECT count(DISTINCT visitor) visitors, coalesce(sum(n), 0) views FROM views WHERE day BETWEEN ? AND ?', a, b);
  const popular = (table, dir, from) => all(`SELECT s.${table === 'startups' ? 'name' : 'title'} title, v.path, count(DISTINCT v.visitor) visitors, sum(v.n) views FROM views v JOIN ${table} s ON v.path = '/${dir}/' || s.slug
    WHERE v.day >= ? GROUP BY v.path ORDER BY views DESC, visitors DESC, title LIMIT 10`, from);
  return {
    view: (visitor, path, country) => view.run(today(), visitor, path, country),
    load: (ua) => load.run(today(), botName(ua) ?? ''),
    report(days) {
      const from = today(days - 1), found = new Map(all('SELECT day, count(DISTINCT visitor) visitors, sum(n) views FROM views WHERE day >= ? GROUP BY day', from).map((r) => [r.day, r]));
      const now = total(from, today()), served = one("SELECT coalesce(sum(n), 0) n FROM loads WHERE day >= ? AND bot = ''", from).n;
      const bots = all("SELECT bot name, sum(n) n FROM loads WHERE day >= ? AND bot != '' GROUP BY bot ORDER BY n DESC", from);
      return { days, now, before: total(today(2 * days - 1), today(days)), today: total(today(), today()), since: one('SELECT min(day) d FROM loads').d,
        daily: Array.from({ length: days }, (_, i) => { const day = today(days - 1 - i); return { day, visitors: 0, views: 0, ...found.get(day) }; }),
        news: popular('articles', 'news', from), startups: popular('startups', 'startups', from),
        other: all("SELECT path, count(DISTINCT visitor) visitors, sum(n) views FROM views WHERE day >= ? AND path NOT LIKE '/news/%' AND path NOT LIKE '/startups/%' GROUP BY path ORDER BY views DESC", from),
        countries: all('SELECT country, count(DISTINCT visitor) visitors, sum(n) views FROM views WHERE day >= ? GROUP BY country ORDER BY visitors DESC, views DESC LIMIT 15', from),
        traffic: { people: now.views, unsure: Math.max(0, served - now.views), bots, botTotal: bots.reduce((s, b) => s + b.n, 0) } };
    },
  };
}

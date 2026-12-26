"""Visitor counting. People are counted by a small script in the page, which most robots never run.
nginx also reports every homepage load, so robots are logged separately and never mixed with visits.
No cookies, and no internet address is ever stored."""
import array, bisect, datetime as dt, hashlib, ipaddress, json, re, secrets, socket, sqlite3, threading
from pathlib import Path
from urllib.parse import urlparse

MANILA = dt.timezone(dt.timedelta(hours=8))
VISIT_GAP = 30 * 60     # a new visit starts after this many quiet seconds
KEEP_DAYS = 400
BOTS = [(re.compile(p, re.I), n) for p, n in (
    (r"googlebot|google-inspectiontool|googleother|storebot-google", "Google"), (r"bingbot|bingpreview", "Bing"), (r"gptbot|oai-searchbot|chatgpt", "OpenAI"),
    (r"claude|anthropic", "Anthropic"), (r"perplexity", "Perplexity"), (r"facebookexternalhit|facebot|meta-external", "Facebook"), (r"twitterbot", "X (Twitter)"),
    (r"linkedinbot", "LinkedIn"), (r"whatsapp|telegrambot|viber|discordbot|slackbot", "Link previews in chat apps"), (r"ahrefs", "Ahrefs"), (r"semrush", "Semrush"), (r"mj12bot", "Majestic"),
    (r"bytespider|tiktokspider", "ByteDance"), (r"petalbot", "Huawei Petal"), (r"applebot", "Apple"), (r"yandex", "Yandex"), (r"baiduspider", "Baidu"),
    (r"duckduck(?!go/)", "DuckDuckGo"), (r"amazonbot", "Amazon"), (r"uptime|pingdom|statuscake", "Uptime monitors"), (r"headless|phantomjs|puppeteer|playwright|selenium", "Automated browsers"),
    (r"curl|wget|python|go-http|java/|okhttp|axios|node|ruby|perl|libwww|httpclient|scrapy", "Scripts and tools"), (r"bot\b|bot/|crawl|spider|slurp|scan|preview|fetch", "Other robots"))]


def bot_name(ua):
    """The robot's name, or None for what looks like a person's browser."""
    if not ua:
        return "No browser name"
    return next((n for p, n in BOTS if p.search(ua)), None if re.match(r"mozilla/|opera/", ua, re.I) else "Other robots")


class Countries:
    """Which country an address belongs to, from files on this server. Nothing is sent anywhere."""
    def __init__(self, folder):
        self.folder, self.tables = Path(folder), {}

    def table(self, v):
        if v not in self.tables:
            kind, shift = ("I", 0) if v == 4 else ("Q", 64)     # countries are split well above /64
            a, b, c = array.array(kind), array.array(kind), bytearray()
            with open(self.folder / f"geo-whois-asn-country-ipv{v}-num.csv", encoding="latin1") as f:
                for line in f:
                    x, y, z = line.rstrip("\n").split(",")
                    a.append(int(x) >> shift); b.append(int(y) >> shift); c += z[:2].ljust(2).encode()
            self.tables[v] = a, b, bytes(c)
        return self.tables[v]

    def find(self, ip):
        try:
            ip = ipaddress.ip_address(ip)
            ip = getattr(ip, "ipv4_mapped", None) or ip
            if not ip.is_global:
                return ""
            a, b, c = self.table(ip.version)
        except (ValueError, OSError):
            return ""
        n = int(ip) >> (0 if ip.version == 4 else 64)
        i = bisect.bisect_right(a, n) - 1
        return c[2 * i:2 * i + 2].decode() if i >= 0 and n <= b[i] else ""


class Stats:
    def __init__(self, file, countries):
        self.db, self.lock, self.countries = sqlite3.connect(file, check_same_thread=False, isolation_level=None), threading.Lock(), countries
        self.db.executescript("""
            CREATE TABLE IF NOT EXISTS visitors(day TEXT, visitor TEXT, country TEXT, source TEXT, visits INT, views INT, last INT, PRIMARY KEY(day, visitor));
            CREATE TABLE IF NOT EXISTS events(day TEXT, kind TEXT, name TEXT, n INT, PRIMARY KEY(day, kind, name));
            CREATE TABLE IF NOT EXISTS loads(day TEXT, bot TEXT, n INT, last INT, PRIMARY KEY(day, bot));
            CREATE TABLE IF NOT EXISTS salt(day TEXT PRIMARY KEY, value TEXT);""")

    def now(self):
        return dt.datetime.now(MANILA)

    def visitor(self, day, ip, ua):
        """A code for one browser that changes daily and cannot be traced back, because the day's secret is deleted."""
        row = self.db.execute("SELECT value FROM salt WHERE day = ?", (day,)).fetchone()
        if not row:
            row = (secrets.token_hex(32),)
            old = str(dt.date.fromisoformat(day) - dt.timedelta(days=KEEP_DAYS))
            self.db.execute("DELETE FROM salt")
            self.db.execute("INSERT INTO salt VALUES (?, ?)", (day, row[0]))
            for t in ("visitors", "events", "loads"):
                self.db.execute(f"DELETE FROM {t} WHERE day < ?", (old,))
        return hashlib.sha256(f"{row[0]}|{ip}|{ua}".encode()).hexdigest()[:20]

    def view(self, ip, ua, referrer, host):
        source = (urlparse(referrer).hostname or "") if isinstance(referrer, str) and len(referrer) < 2000 else ""
        source = re.sub(r"^(www|m|l|lm)\.", "", source)
        source = source if source != host and re.fullmatch(r"[a-z0-9.-]{3,80}", source) else ""
        with self.lock:
            now = self.now(); day, t = now.date().isoformat(), int(now.timestamp())
            who = self.visitor(day, ip, ua)
            old = self.db.execute("SELECT last FROM visitors WHERE day = ? AND visitor = ?", (day, who)).fetchone()
            if old:
                self.db.execute("UPDATE visitors SET views = views + 1, visits = visits + ?, last = ? WHERE day = ? AND visitor = ?", (t - old[0] > VISIT_GAP, t, day, who))
            else:
                self.db.execute("INSERT INTO visitors VALUES (?, ?, ?, ?, 1, 1, ?)", (day, who, self.countries.find(ip), source, t))

    def event(self, kind, name):
        with self.lock:
            self.db.execute("INSERT INTO events VALUES (?, ?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1", (self.now().date().isoformat(), kind, name))

    def load(self, bot):
        """One homepage load: a robot's name, '' for a browser, or 'own' for the owner."""
        with self.lock:
            now = self.now()
            self.db.execute("INSERT INTO loads VALUES (?, ?, 1, ?) ON CONFLICT DO UPDATE SET n = n + 1, last = excluded.last", (now.date().isoformat(), bot, int(now.timestamp())))

    def listen(self, port):
        """nginx reports homepage loads here, inside the server, without the visitor's address."""
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.bind(("127.0.0.1", port))
        while True:
            try:
                self.report_line(s.recv(8192))
            except (ValueError, KeyError, sqlite3.Error):
                pass

    def report_line(self, data):
        d = json.loads(data[data.index(b"{"):].decode("utf8", "replace"))
        if d["m"] == "GET" and d["s"] in (200, 304) and not d["p"]:     # p: the browser is only preloading
            self.load(bot_name(d["ua"]) or "")

    def report(self, days):
        today = self.now().date()
        day = lambda back: (today - dt.timedelta(days=back)).isoformat()
        start = day(days - 1)
        with self.lock:
            q = lambda sql, *a: self.db.execute(sql, a).fetchall()
            total = lambda a, b: dict(zip(("visits", "views", "visitors"), q("SELECT coalesce(sum(visits), 0), coalesce(sum(views), 0), count(*) FROM visitors WHERE day BETWEEN ? AND ?", a, b)[0]))
            found = {d: (v, p) for d, v, p in q("SELECT day, sum(visits), sum(views) FROM visitors WHERE day >= ? GROUP BY day", start)}
            group = lambda col: q(f"SELECT {col}, sum(visits) n FROM visitors WHERE day >= ? GROUP BY 1 ORDER BY n DESC, 1 LIMIT 12", start)
            events = lambda kind: q("SELECT name, sum(n) n FROM events WHERE day >= ? AND kind = ? GROUP BY 1 ORDER BY n DESC, 1", start, kind)
            loads = {b: (n, t) for b, n, t in q("SELECT bot, sum(n), max(last) FROM loads WHERE day >= ? GROUP BY 1", start)}
            now = total(start, day(0))
            return {"days": days, "now": now, "before": total(day(2 * days - 1), day(days)), "today": total(day(0), day(0)),
                    "since": q("SELECT min(day) FROM (SELECT day FROM loads UNION SELECT day FROM visitors)")[0][0],
                    "daily": [{"day": day(i), "visits": found.get(day(i), (0, 0))[0], "views": found.get(day(i), (0, 0))[1]} for i in range(days - 1, -1, -1)],
                    "countries": group("country"), "sources": group("source"), "places": events("place"), "clicks": events("click"),
                    "unsure": max(0, loads.get("", (0,))[0] - loads.get("own", (0,))[0] - now["views"]),
                    "robots": sorted(([b, n, dt.datetime.fromtimestamp(t, MANILA).isoformat()] for b, (n, t) in loads.items() if b not in ("", "own")), key=lambda r: -r[1])}

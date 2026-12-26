import datetime as dt, json, sys, tempfile, unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent / "admin"))
import stats
PHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1"


class Counting(unittest.TestCase):
    def setUp(self):
        d = tempfile.TemporaryDirectory(); self.addCleanup(d.cleanup); self.dir = Path(d.name)
        (self.dir / "geo-whois-asn-country-ipv4-num.csv").write_text("16777216,16777471,AU\n1920991232,1921056767,PH\n")
        (self.dir / "geo-whois-asn-country-ipv6-num.csv").write_text(f"{0x2400 << 112},{(0x2401 << 112) - 1},JP\n")
        self.s = stats.Stats(self.dir / "v.db", stats.Countries(self.dir)); self.addCleanup(self.s.db.close)
        self.t = dt.datetime(2026, 12, 26, 9, tzinfo=stats.MANILA); self.s.now = lambda: self.t

    def view(self, ip="114.128.0.5", ua=PHONE, ref="", after=0):
        self.t += dt.timedelta(minutes=after); self.s.view(ip, ua, ref, "travel.pinoydev.net")

    def test_visits_and_views(self):
        self.view(ref="https://www.facebook.com/x"); self.view(after=5); self.view(after=31); self.view(ip="2400::1", ref="https://travel.pinoydev.net/")
        r = self.s.report(7)
        self.assertEqual(r["now"], {"visits": 3, "views": 4, "visitors": 2}); self.assertEqual(r["daily"][-1], {"day": "2026-12-26", "visits": 3, "views": 4})
        self.assertEqual(r["countries"], [("PH", 2), ("JP", 1)]); self.assertEqual(r["sources"], [("facebook.com", 2), ("", 1)])
        self.t += dt.timedelta(days=7); self.assertEqual((self.s.report(7)["now"]["visits"], self.s.report(7)["before"]["visits"]), (0, 3))

    def test_no_address_is_stored(self):
        self.view(); self.t += dt.timedelta(days=1); self.view()
        rows = self.s.db.execute("SELECT * FROM visitors").fetchall()
        self.assertNotIn("114.128", str(rows)); self.assertNotIn("iPhone", str(rows)); self.assertNotEqual(rows[0][1], rows[1][1])
        self.assertEqual(self.s.db.execute("SELECT count(*) FROM salt").fetchone(), (1,))

    def test_robots_are_apart(self):
        line = lambda ua, **k: self.s.report_line(b"<190>Dec 26 09:00:00 travel: " + json.dumps({"s": 200, "m": "GET", "p": "", "ua": ua, **k}).encode())
        for _ in range(2): line("Mozilla/5.0 (compatible; Googlebot/2.1)")
        line(""); line("curl/8"); line(PHONE); line(PHONE); line(PHONE); line(PHONE, p="prefetch"); line(PHONE, m="HEAD"); line("Googlebot", s=404)
        self.view(); self.s.load("own"); r = self.s.report(30)
        self.assertEqual((r["now"]["views"], r["unsure"]), (1, 1)); self.assertEqual({b: n for b, n, _ in r["robots"]}, {"Google": 2, "No browser name": 1, "Scripts and tools": 1})

    def test_names(self):
        self.assertIsNone(stats.bot_name(PHONE)); self.assertIsNone(stats.bot_name("Mozilla/5.0 (iPhone) AppleWebKit DuckDuckGo/7 Safari/605"))
        self.assertEqual(stats.bot_name("something odd"), "Other robots")

    def test_country_edges(self):
        for ip in ("10.0.0.1", "bad", "", "9.9.9.9", "::1"): self.assertEqual(self.s.countries.find(ip), "")
        self.assertEqual(self.s.countries.find("::ffff:114.128.0.5"), "PH")


if __name__ == "__main__":
    unittest.main()

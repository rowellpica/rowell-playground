import datetime as dt, json, os, subprocess, sys, tempfile, threading, time, unittest, urllib.error, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse
ROOT = Path(__file__).parent.parent


class FakeSerpApi(BaseHTTPRequestHandler):
    def do_GET(self):
        u = urlparse(self.path); q = {k: v[0] for k, v in parse_qs(u.query).items()}
        if u.path == "/account.json":
            body = {"error": "Invalid API key"} if "bad" in q["api_key"] else {"total_searches_left": 200}
        elif q["engine"] == "google_flights":
            body = {"best_flights": [{"price": 15000, "flights": [{"airline": "Test Air"}]}]}
        else:
            time.sleep(.4); n = int(q["round_trip_days"]); d = dt.date.fromisoformat(q["date_range_start"])
            body = {"prices": [{"outbound_date": str(d), "return_date": str(d + dt.timedelta(n)), "price": 15000}]}
        b = json.dumps(body).encode(); self.send_response(200); self.end_headers(); self.wfile.write(b)

    def log_message(self, *a): pass


class Admin(unittest.TestCase):
    def setUp(self):
        api = ThreadingHTTPServer(("127.0.0.1", 0), FakeSerpApi); threading.Thread(target=api.serve_forever, daemon=True).start()
        s = ThreadingHTTPServer(("127.0.0.1", 0), FakeSerpApi); port = s.server_port; s.server_close()
        d = tempfile.TemporaryDirectory(); self.addCleanup(d.cleanup); self.addCleanup(api.shutdown)
        self.dir, self.base = Path(d.name), f"http://127.0.0.1:{port}"
        self.env = {**os.environ, "SERPAPI_KEY": "k", "SERPAPI_BASE": f"http://127.0.0.1:{api.server_port}", "FARES_FILE": f"{d.name}/fares.json", "PORT": str(port), "LOG_PORT": "0"}
        p = subprocess.Popen([sys.executable, "-I", ROOT / "admin/server.py"], env=self.env); self.addCleanup(p.wait); self.addCleanup(p.terminate)
        for _ in range(50):
            try: self.call("/admin/api/status"); break
            except urllib.error.URLError: time.sleep(.1)

    def call(self, path, body=None, headers={"X-Travel": "1"}):
        r = urllib.request.Request(self.base + path, data=None if body is None else json.dumps(body).encode(), headers=headers)
        try:
            with urllib.request.urlopen(r, timeout=10) as a: return a.status, json.load(a)
        except urllib.error.HTTPError as e:
            with e: return e.code, json.load(e)

    def test_manual_check(self):
        self.assertEqual(self.call("/admin/api/check", {"places": ["osaka"]}, {})[0], 403)
        for bad in ({"places": []}, {"places": ["--all"]}, {"places": [["x"]]}, [], {}):
            self.assertEqual(self.call("/admin/api/check", bad)[0], 400, bad)
        self.assertEqual(self.call("/admin/api/check", {"places": ["osaka", "tokyo"]})[0], 202)
        self.assertEqual(self.call("/admin/api/check", {"places": ["osaka"]})[0], 409)
        time.sleep(.3); s = self.call("/admin/api/status")[1]
        self.assertTrue(s["running"]); self.assertEqual(s["runs"][0]["status"], "running")
        for _ in range(60):
            s = self.call("/admin/api/status")[1]
            if not s["running"]: break
            time.sleep(.1)
        r = s["runs"][0]
        self.assertEqual((r["status"], r["by"], r["left"], len(r["done"]), len(s["runs"])), ("ok", "admin", 200, 2, 1))
        self.assertEqual(self.call("/admin/api/left")[1]["sources"][1]["left"], 200); self.assertEqual(self.call("/admin/../fares.py")[0], 404)

    def test_keys(self):
        good = "a" * 36 + "WXYZ"
        self.assertEqual(self.call("/admin/api/key", {"name": "serpapi", "key": good}, {})[0], 403)
        for n, k in (("serpapi", "bad" * 10), ("serpapi", "short"), ("other", good), ("serpapi", None), (["x"], good), ("serpapi", good + "&x=1")):
            self.assertEqual(self.call("/admin/api/key", {"name": n, "key": k})[0], 400)
        self.assertFalse((self.dir / "keys.json").exists())
        self.assertEqual(self.call("/admin/api/key", {"name": "serpapi", "key": good})[0], 200)
        self.assertEqual((self.dir / "keys.json").stat().st_mode & 0o777, 0o600)
        s = self.call("/admin/api/status")[1]
        self.assertEqual([k["end"] for k in s["keys"]], ["WXYZ", ""]); self.assertNotIn(good, json.dumps(s))

    def test_warnings(self):
        sys.path[:0] = [str(ROOT), str(ROOT / "admin")]
        import fares, server
        from unittest import mock
        now = dt.datetime(2026, 12, 27, 9, tzinfo=fares.MANILA)
        run = lambda by, hour, status, done, todo=("osaka",): {"by": by, "started": now.replace(hour=hour).isoformat(), "status": status, "todo": list(todo), "done": done, "note": ""}
        failed = run("schedule", 5, "failed", [{"place": "osaka", "error": "no fares came back"}])
        fixed = run("admin", 6, "ok", [{"place": "osaka", "price": 1}])
        with mock.patch.object(fares, "has_key", return_value=True):
            self.assertEqual(server.problems([failed], now, "x"), ["A scheduled check failed for Osaka. No fares came back"])
            self.assertEqual(server.problems([fixed, failed], now, "x"), [])
            self.assertEqual(server.problems([run("schedule", 5, "ok", [])], now + dt.timedelta(days=2), "x"), ["The last scheduled check did not run."])
            self.assertEqual(len(server.problems([], now, None)), 1)
        for out, want in (('[{"next":1798320864550141}]', "2026-12-27T05:34:24+08:00"), ('[{"next":null}]', None), ("[]", None), ("", None)):
            with mock.patch.object(server.subprocess, "run", return_value=mock.Mock(stdout=out)):
                self.assertEqual(server.next_check(), want)
        soon = str(dt.datetime.now(fares.MANILA).date() + dt.timedelta(days=20))
        t = tempfile.TemporaryDirectory(); self.addCleanup(t.cleanup)
        with mock.patch.object(fares, "OUT", Path(t.name) / "fares.json"), mock.patch.dict(os.environ, SERPAPI_KEY="k"), mock.patch.object(fares, "load", return_value={"places": {"osaka": {"checked": "x"}}}):
            for left, low in ((204, True), (205, False)):       # 20 days of 10 searches (Osaka 1 + airline, four new places 2 each), plus 5 kept back
                with mock.patch.object(fares, "get", return_value={"total_searches_left": left, "plan_renewal_date": soon}):
                    self.assertEqual(bool(server.credits()["sources"][1]["problem"]), low)
            with mock.patch.object(fares, "get", side_effect=fares.Failed("down")):
                self.assertIn("down", server.credits()["sources"][1]["problem"])

    def test_source_choice(self):
        for bad in ({"source": "ignav"}, {"source": "x"}, {}, [], {"source": ["ignav"]}):        # no Ignav key yet
            self.assertEqual(self.call("/admin/api/source", bad)[0], 400)
        (self.dir / "keys.json").write_text('{"ignav": "k"}')
        self.assertEqual(self.call("/admin/api/source", {"source": "ignav"}, {})[0], 403)
        self.assertEqual(self.call("/admin/api/source", {"source": "ignav"})[0], 200)
        s = self.call("/admin/api/status")[1]; self.assertEqual((s["source"], s["nextCost"]), ("ignav", 21))
        self.assertEqual(self.call("/admin/api/left")[1]["sources"][0]["left"], 1000)

    def test_visits(self):
        ua = {"User-Agent": "Mozilla/5.0 (X11; Linux) Firefox/140", "Origin": self.base, "X-Real-IP": "114.128.0.5"}
        def hit(body, **h):
            r = urllib.request.Request(self.base + "/hit", data=json.dumps(body).encode(), headers={**ua, **h})
            with urllib.request.urlopen(r, timeout=5) as a: self.assertEqual(a.status, 204)
        hit({"k": "view", "ref": "https://google.com/"}); hit({"k": "place", "place": "osaka"}); hit({"k": "click", "to": "trip", "place": "osaka"})
        hit({"k": "view"}, Origin="https://elsewhere.example"); hit({"k": "view"}, **{"User-Agent": "Googlebot"})
        for bad in ([], {}, {"k": ["view"]}, {"k": "place", "place": "<b>"}, {"k": "place", "place": ["osaka"]}, {"k": "click", "to": ["trip"], "place": "osaka"}): hit(bad)
        r = self.call("/admin/api/visits?days=7")[1]
        self.assertEqual((r["now"]["visits"], r["now"]["views"], r["places"], r["clicks"], len(r["daily"])), (1, 1, [["osaka", 1]], [["trip osaka", 1]], 7))

    def test_interrupted_check_is_not_shown_as_running(self):
        (self.dir / "runs.json").write_text(json.dumps([{"id": "1", "by": "schedule", "started": "2026-12-26T05:30:00+08:00", "status": "running", "todo": [], "done": [], "left": None, "note": ""}]))
        s = self.call("/admin/api/status")[1]; self.assertFalse(s["running"]); self.assertEqual(s["runs"][0]["status"], "failed")


if __name__ == "__main__":
    unittest.main()

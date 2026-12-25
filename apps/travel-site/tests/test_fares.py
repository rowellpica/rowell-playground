import contextlib, datetime as dt, io, json, os, sys, tempfile, unittest
from pathlib import Path
from unittest import mock
sys.path.insert(0, str(Path(__file__).parent.parent))
import fares


def fake(left=250, broken=()):
    def get(path, **p):
        get.calls.append((path, p))
        if path == "account.json":
            return {"total_searches_left": left}
        if p["arrival_id"] in broken:
            raise fares.Failed("down")
        if p["engine"] == "google_flights":
            leg = {"airline": "Cebu Pacific"}
            return {"best_flights": [{"price": 16000, "total_duration": 230, "flights": [leg]}],
                    "other_flights": [{"price": 15000, "total_duration": 500, "flights": [leg, {"airline": "Jetstar"}]}]}
        n, d, rows = p["round_trip_days"], p["date_range_start"], []
        while d <= p["date_range_end"]:
            rows.append({"outbound_date": str(d), "return_date": str(d + dt.timedelta(n)), "price": 15000 + d.day * 100 + n})
            d += dt.timedelta(1)
        return {"prices": rows + [{"outbound_date": "2020-01-01", "return_date": "2020-01-04", "price": 1}, {"outbound_date": rows[0]["outbound_date"]}]}
    get.calls = []
    return get


class Fares(unittest.TestCase):
    def run_main(self, get, *args):
        with mock.patch.object(fares, "get", get), mock.patch.object(sys, "argv", ["fares.py", *args]), \
             contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
            return fares.main()

    def setUp(self):
        self.dir = tempfile.TemporaryDirectory(); self.addCleanup(self.dir.cleanup)
        fares.OUT = Path(self.dir.name) / "data/fares.json"
        p = mock.patch.dict(os.environ, SERPAPI_KEY="secret-key"); p.start(); self.addCleanup(p.stop)

    def saved(self):
        return json.loads(fares.OUT.read_text())["places"]

    def test_window(self):
        self.assertEqual([str(d) for d in fares.window(dt.date(2026, 12, 26))], ["2027-02-06", "2027-03-20"])

    def test_first_run_fills_everything_then_rotates(self):
        get = fake(); self.assertEqual(self.run_main(get), 0)
        self.assertEqual(len(get.calls), 2 + 9); self.assertEqual(set(self.saved()), set(fares.PLACES))
        get = fake(); self.run_main(get); self.assertEqual(len(get.calls), 2 + 5)

    def test_trips(self):
        self.run_main(fake(), "osaka"); o = self.saved()["osaka"]
        self.assertEqual(len(o["trips"]), 86)       # 43 days, 3 and 4 nights; junk rows dropped
        self.assertEqual(o["flight"]["stops"], 1); self.assertEqual(o["flight"]["price"], 15000)
        self.assertEqual(len(o["history"]), 1)

    def test_removed_places_are_forgotten(self):
        fares.save({"places": {"atlantis": {"checked": "2026-01-01"}}})
        self.run_main(fake(), "osaka"); self.assertEqual(set(self.saved()), {"osaka"})

    def test_failure_keeps_old_fares(self):
        self.run_main(fake(), "osaka"); before = self.saved()
        self.assertEqual(self.run_main(fake(broken=["KIX"]), "osaka"), 1); self.assertEqual(self.saved(), before)

    def test_stops_when_allowance_is_low(self):
        get = fake(left=7); self.assertEqual(self.run_main(get, "osaka"), 1)
        self.assertEqual({c[0] for c in get.calls}, {"account.json"}); self.assertFalse(fares.OUT.exists())

    def test_key_not_in_errors(self):
        with mock.patch.object(fares, "BASE", "http://127.0.0.1:9"), self.assertRaises(fares.Failed) as e:
            fares.get("search")
        self.assertNotIn("secret-key", str(e.exception))


if __name__ == "__main__":
    unittest.main()

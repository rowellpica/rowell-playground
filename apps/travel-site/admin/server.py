#!/usr/bin/env python3
"""The private page at /admin. nginx asks for the password and passes requests here; this only listens on the server itself."""
import datetime as dt, json, os, re, subprocess, sys, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE.parent), str(HERE)]
import fares, stats

FILES = {"/admin/": ("index.html", "text/html"), "/admin/analytics": ("analytics.html", "text/html"), "/admin/analytics.js": ("analytics.js", "application/javascript"), "/admin/admin.js": ("admin.js", "application/javascript"), "/admin/admin.css": ("admin.css", "text/css")}
# name: (label, note)
KEYS = {"serpapi": ("SerpApi", "Google Flights fares"), "ignav": ("Ignav", "Live fares by date")}
starting = threading.Lock()
child = None
counts = None      # set when the server starts


def busy():
    if child and child.poll() is None:
        return True
    try:
        with fares.only_one():
            return False
    except fares.Failed:
        return True


def next_check():
    try:
        out = subprocess.run(["systemctl", "list-timers", "travel-fares.timer", "-o", "json"], capture_output=True, text=True, timeout=5).stdout
        return dt.datetime.fromtimestamp(json.loads(out)[0]["next"] / 1e6, fares.MANILA).isoformat(timespec="seconds")     # it counts microseconds
    except (OSError, ValueError, LookupError, TypeError, subprocess.TimeoutExpired):
        return None


def problems(log, now, next_run):
    """What needs attention, newest failure first. A failure is dropped once the same destinations are checked again."""
    out, fixed = [], set()
    if not any(map(fares.has_key, fares.SOURCES)):
        out.append("No API key is saved, so no checks can run.")
    elif log and log[0].get("backup"):
        out.append(f"The last check used the backup service. {log[0]['backup']}.")
    for r in log:
        good = {d["place"] for d in r["done"] if "price" in d}
        missed = [fares.PLACES[s][0] for s in r["todo"] if s in fares.PLACES and s not in good | fixed]
        if r["status"] == "failed" and missed and now - dt.datetime.fromisoformat(r["started"]) < dt.timedelta(days=7):
            why = r["note"] or next((d["error"] for d in r["done"] if "error" in d), "")
            kind = "scheduled" if r["by"] == "schedule" else "manual"
            out.append(f"A {kind} check failed for {', '.join(missed)}. {why[:1].upper() + why[1:]}".strip())
            break
        fixed |= good
    planned = next((r for r in log if r["by"] == "schedule"), None)
    if planned and now - dt.datetime.fromisoformat(planned["started"]) > dt.timedelta(hours=26):
        out.append("The last scheduled check did not run.")
    if not next_run:
        out.append("The daily schedule is not running on the server.")
    return out


def daily_cost(name):
    return sum(fares.cost(s, n, name) for s, n in fares.plan(fares.load()["places"], name).items())


def credits():
    """What is left at each service. Asking is free."""
    out, first = [], fares.source()
    for name, (label, *_) in fares.SOURCES.items():
        c = {"name": name, "label": label, "left": None, "renews": None, "problem": "", "key": fares.has_key(name)}
        out.append(c)
        if not c["key"]:
            continue
        if name == "ignav":
            c["left"] = fares.left(name)
            days = max(0, c["left"] - fares.KEEP_SEARCHES) // daily_cost(name)
            c["days"] = days
            if name == first and days < 7:
                c["problem"] = f"Ignav's free requests last about {days} more days. " + ("SerpApi takes over after that." if fares.has_key("serpapi") else "Checks stop after that.")
            continue
        try:
            a = fares.get("account.json")
        except fares.Failed as e:
            c["problem"] = f"Could not read the SerpApi account: {e}"
            continue
        c["left"], today = a.get("total_searches_left"), dt.datetime.now(fares.MANILA).date()
        try:
            renews = dt.date.fromisoformat(str(a.get("plan_renewal_date"))[:10])
            days = max(0, (renews - today).days)
        except ValueError:
            renews, days = None, 10
        c["renews"] = renews and renews.isoformat()
        need = days * daily_cost(name) + fares.KEEP_SEARCHES
        if name == first and c["left"] is not None and c["left"] < need:
            c["problem"] = (f"SerpApi searches are low: {c['left']} left, and the daily checks need about {need} "
                            + (f"until they renew on {renews:%b} {renews.day}." if renews else "for the next 10 days."))
    return {"sources": out}


def status():
    running, places, log = busy(), fares.load()["places"], fares.runs()[::-1]
    for i, r in enumerate(log):
        if r["status"] == "running" and (i or not running):     # the server restarted during that check
            r.update(status="failed", note="Interrupted before it finished.")
    next_run = next_check()
    first = fares.source()
    todo, saved = fares.plan(places), {"serpapi": fares.api_key(), **fares.keys()}
    return {"running": running, "next": next_run, "problems": problems(log, dt.datetime.now(fares.MANILA), next_run), "nextPlaces": list(todo), "nextNights": sorted({n for v in todo.values() for n in v}), "nextCost": daily_cost(first), "source": first, "sources": [{"name": k, "label": v[0]} for k, v in fares.SOURCES.items()], "keep": fares.KEEP_SEARCHES,
            "places": [{"slug": s, "city": p[0], "cost": fares.cost(s), "checked": places.get(s, {}).get("checked"),
                        "price": min((t["price"] for t in places[s]["trips"]), default=None) if s in places else None} for s, p in fares.PLACES.items()],
            "keys": [{"name": k, "label": v[0], "note": v[1], "end": (saved.get(k) or "")[-4:]} for k, v in KEYS.items()],     # never the whole key
            "runs": log}


class Page(BaseHTTPRequestHandler):
    timeout = 20

    def send(self, code, body, kind="application/json"):
        body = body if isinstance(body, bytes) else json.dumps(body).encode()
        self.send_response(code)
        for k, v in (("Content-Type", f"{kind}; charset=utf-8"), ("Content-Length", len(body)), ("Cache-Control", "no-store"), ("X-Robots-Tag", "noindex")):
            self.send_header(k, str(v))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path in FILES:
            name, kind = FILES[self.path]
            self.send(200, (HERE / name).read_bytes(), kind)
        elif self.path == "/admin/api/status":
            self.send(200, status())
        elif self.path == "/admin/api/left":
            self.send(200, credits())
        elif urlparse(self.path).path == "/admin/api/visits":
            days = parse_qs(urlparse(self.path).query).get("days", ["30"])[0]
            r = counts.report(int(days) if days in ("7", "30", "90") else 30)
            self.send(200, {**r, "cities": {s: p[0] for s, p in fares.PLACES.items()}})
        else:
            self.send(404, {"error": "Not found"})

    def do_POST(self):
        global child
        if self.path == "/hit":
            return self.hit()
        # Other websites cannot send this header, so they cannot start checks through a logged-in browser.
        if self.headers.get("X-Travel") != "1":
            return self.send(403, {"error": "Not allowed"})
        try:
            size = int(self.headers.get("Content-Length", 0))
            body = json.loads(self.rfile.read(size)) if 0 < size < 1000 else {}
        except ValueError:
            body = {}
        if self.path == "/admin/api/key":
            return self.save_key(body)
        if self.path == "/admin/api/source":
            name = body.get("source") if isinstance(body, dict) else None
            if not isinstance(name, str) or name not in fares.SOURCES:
                return self.send(400, {"error": "Choose a fare source."})
            if not fares.has_key(name):
                return self.send(400, {"error": f"Save a key for {fares.SOURCES[name][0]} first."})
            fares.choose(name)
            return self.send(200, {"saved": True})
        if self.path != "/admin/api/check":
            return self.send(404, {"error": "Not found"})
        try:
            places = body["places"]
            if not places or not all(p in fares.PLACES for p in places):
                raise ValueError
        except (ValueError, KeyError, TypeError):
            return self.send(400, {"error": "Choose at least one destination."})
        if not any(map(fares.has_key, fares.SOURCES)):
            return self.send(409, {"error": "Save an API key first."})
        with starting:
            if busy():
                return self.send(409, {"error": "A check is already running."})
            child = subprocess.Popen([sys.executable, "-I", fares.__file__, *places], env={**os.environ, "RUN_BY": "admin"}, stdin=subprocess.DEVNULL)
        self.send(202, {"started": True})

    def hit(self):
        """Public. The website reports a page view, a destination looked at, or a booking button used."""
        ua, host = self.headers.get("User-Agent", ""), self.headers.get("Host", "")
        try:
            size = int(self.headers.get("Content-Length", 0))
            d = json.loads(self.rfile.read(size)) if 0 < size < 3000 else {}
            if urlparse(self.headers.get("Origin", "")).netloc == host and isinstance(d, dict) and not stats.bot_name(ua):
                kind, place, to = d.get("k"), d.get("place"), d.get("to")
                known = isinstance(place, str) and place in fares.PLACES
                if kind == "view":
                    counts.view(self.headers.get("X-Real-IP", ""), ua, d.get("ref"), host)
                elif kind == "own":
                    counts.load("own")
                elif kind == "place" and known:
                    counts.event("place", place)
                elif kind == "click" and known and to in ("trip", "google"):
                    counts.event("click", f"{to} {place}")
        except ValueError:
            pass
        self.send_response(204)
        self.end_headers()

    def save_key(self, body):
        name, value = (body.get("name"), body.get("key")) if isinstance(body, dict) else (None, None)
        if not isinstance(name, str) or name not in KEYS or not isinstance(value, str) or not re.fullmatch(r"[A-Za-z0-9._-]{20,200}", value):
            return self.send(400, {"error": "That does not look like an API key."})
        try:
            with starting:
                fares.set_key(name, value)
        except fares.Failed as e:
            return self.send(400, {"error": f"Not saved: {e}"})
        self.send(200, {"saved": True})

    def log_message(self, *a):
        pass


if __name__ == "__main__":
    fares.OUT.parent.mkdir(parents=True, exist_ok=True)
    counts = stats.Stats(fares.OUT.parent / "visits.db", stats.Countries(HERE.parent / "geo"))
    threading.Thread(target=counts.listen, args=(int(os.environ.get("LOG_PORT", 8092)),), daemon=True).start()
    ThreadingHTTPServer(("127.0.0.1", int(os.environ.get("PORT", 8091))), Page).serve_forever()

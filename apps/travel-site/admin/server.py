#!/usr/bin/env python3
"""The private page at /admin. nginx asks for the password and passes requests here; this only listens on the server itself."""
import datetime as dt, json, os, re, subprocess, sys, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import fares

FILES = {"/admin/": ("index.html", "text/html"), "/admin/admin.js": ("admin.js", "application/javascript"), "/admin/admin.css": ("admin.css", "text/css")}
# name: (label, note)
KEYS = {"serpapi": ("SerpApi", "Used for every fare check"), "travelpayouts": ("Travelpayouts", "Not used yet")}
starting = threading.Lock()
child = None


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
    if not fares.api_key():
        out.append("No SerpApi key is saved, so no checks can run.")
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


def credits():
    """Searches left at SerpApi, and whether they will last until the allowance renews. This request is free."""
    try:
        a = fares.get("account.json")
    except fares.Failed as e:
        return {"left": None, "problem": f"Could not read the SerpApi account: {e}"}
    left, today = a.get("total_searches_left"), dt.datetime.now(fares.MANILA).date()
    try:
        renews = dt.date.fromisoformat(str(a.get("plan_renewal_date"))[:10])
        days = max(0, (renews - today).days)
    except ValueError:
        renews, days = None, 10
    need = days * sum(map(fares.cost, fares.plan(fares.load()["places"]))) + fares.KEEP_SEARCHES
    low = left is not None and left < need
    text = (f"SerpApi searches are low: {left} left, and the daily checks need about {need} "
            + (f"until they renew on {renews:%b} {renews.day}." if renews else "for the next 10 days.")) if low else ""
    return {"left": left, "renews": renews and renews.isoformat(), "problem": text}


def status():
    running, places, log = busy(), fares.load()["places"], fares.runs()[::-1]
    for i, r in enumerate(log):
        if r["status"] == "running" and (i or not running):     # the server restarted during that check
            r.update(status="failed", note="Interrupted before it finished.")
    next_run = next_check()
    todo, saved = fares.plan(places), {"serpapi": fares.api_key(), **fares.keys()}
    return {"running": running, "next": next_run, "problems": problems(log, dt.datetime.now(fares.MANILA), next_run), "nextPlaces": todo, "nextCost": sum(map(fares.cost, todo)), "keep": fares.KEEP_SEARCHES,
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
        else:
            self.send(404, {"error": "Not found"})

    def do_POST(self):
        global child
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
        if self.path != "/admin/api/check":
            return self.send(404, {"error": "Not found"})
        try:
            places = body["places"]
            if not places or not all(p in fares.PLACES for p in places):
                raise ValueError
        except (ValueError, KeyError, TypeError):
            return self.send(400, {"error": "Choose at least one destination."})
        if not fares.api_key():
            return self.send(409, {"error": "Save a SerpApi key first."})
        with starting:
            if busy():
                return self.send(409, {"error": "A check is already running."})
            child = subprocess.Popen([sys.executable, "-I", fares.__file__, *places], env={**os.environ, "RUN_BY": "admin"}, stdin=subprocess.DEVNULL)
        self.send(202, {"started": True})

    def save_key(self, body):
        name, value = (body.get("name"), body.get("key")) if isinstance(body, dict) else (None, None)
        if not isinstance(name, str) or name not in KEYS or not isinstance(value, str) or not re.fullmatch(r"[A-Za-z0-9_-]{20,200}", value):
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
    ThreadingHTTPServer(("127.0.0.1", int(os.environ.get("PORT", 8091))), Page).serve_forever()

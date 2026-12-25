#!/usr/bin/env python3
"""Finds cheap round trips from Manila and saves them for the website.

    export SERPAPI_KEY=...          # free key from serpapi.com
    python3 fares.py                # Osaka plus the destination checked longest ago (5 searches)
    python3 fares.py osaka tokyo    # only these
    python3 fares.py --all          # everything (9 searches)
    python3 fares.py --show         # print saved fares, no searches used

Prices are Google Flights fares, read through SerpApi. Python 3.9+, nothing to install.
"""
import argparse, contextlib, datetime as dt, fcntl, json, os, statistics, sys, tempfile, urllib.error, urllib.parse, urllib.request
from pathlib import Path

# slug: (city, country, airport, Trip.com city code)
PLACES = {
    "osaka": ("Osaka", "Japan", "KIX", "osa"),
    "tokyo": ("Tokyo", "Japan", "NRT", "tyo"),
    "taipei": ("Taipei", "Taiwan", "TPE", "tpe"),
    "hong-kong": ("Hong Kong", "Hong Kong", "HKG", "hkg"),
}
MAIN = "osaka"          # checked on every run, and the only one whose airline is looked up
OTHERS_PER_RUN = 1
NIGHTS = (3, 4)
WEEKS = (6, 12)
KEEP_SEARCHES = 5       # stop before the monthly allowance is fully used
MANILA = dt.timezone(dt.timedelta(hours=8))
BASE = os.environ.get("SERPAPI_BASE", "https://serpapi.com")
OUT = Path(os.environ.get("FARES_FILE", Path(__file__).parent / "site/data/fares.json"))


class Failed(Exception):
    pass


def keys():
    """API keys saved on the server, by name. On your own computer SERPAPI_KEY is used instead."""
    try:
        return json.loads((OUT.parent / "keys.json").read_text())
    except FileNotFoundError:
        return {}


def api_key():
    return keys().get("serpapi") or os.environ.get("SERPAPI_KEY", "")


def set_key(name, value):
    """Only the user that runs the checks can read this file."""
    if name == "serpapi" and "total_searches_left" not in get("account.json", api_key=value):
        raise Failed("SerpApi did not accept this key")
    save({**keys(), name: value}, OUT.parent / "keys.json", 0o600)


def get(path, **params):
    """One request. Error text never includes the address, because the key is in it."""
    url = f"{BASE}/{path}?" + urllib.parse.urlencode({"api_key": api_key(), **params})
    try:
        with urllib.request.urlopen(url, timeout=90) as r:
            data = json.load(r)
    except urllib.error.HTTPError as e:
        try:
            why = json.load(e).get("error", "")
        except ValueError:
            why = ""
        raise Failed(f"SerpApi answered {e.code}. {why}".strip()) from None
    except (OSError, ValueError) as e:
        raise Failed(f"could not read SerpApi's answer ({type(e).__name__})") from None
    if data.get("error"):
        raise Failed(data["error"])
    return data


def window(today):
    return today + dt.timedelta(weeks=WEEKS[0]), today + dt.timedelta(weeks=WEEKS[1])


def calendar(airport, nights, start, end):
    data = get("search", engine="google_flights_calendar", departure_id="MNL", arrival_id=airport, type=1,
               date_range_start=start, date_range_end=end, round_trip_days=nights, currency="PHP", gl="ph", hl="en")
    trips = []
    for p in data.get("prices", []):
        out, back, price = p.get("outbound_date"), p.get("return_date"), p.get("price")
        if not (out and back and isinstance(price, (int, float)) and price > 0):
            continue
        a, b = dt.date.fromisoformat(out), dt.date.fromisoformat(back)
        if start <= a <= end and (b - a).days == nights:
            trips.append({"out": out, "back": back, "nights": nights, "price": round(price)})
    return trips


def flight(airport, trip):
    """Airline and stops of the cheapest outbound flight for one trip."""
    data = get("search", engine="google_flights", departure_id="MNL", arrival_id=airport, type=1, sort_by=2,
               outbound_date=trip["out"], return_date=trip["back"], currency="PHP", gl="ph", hl="en")
    found = [f for f in data.get("best_flights", []) + data.get("other_flights", []) if f.get("price") and f.get("flights")]
    if not found:
        return None
    best = min(found, key=lambda f: f["price"])
    return {"out": trip["out"], "back": trip["back"], "price": round(best["price"]), "stops": len(best["flights"]) - 1,
            "minutes": best.get("total_duration"), "airlines": list(dict.fromkeys(s.get("airline", "?") for s in best["flights"]))}


def load():
    try:
        return json.loads(OUT.read_text())
    except FileNotFoundError:
        return {"places": {}}


def save(data, path=None, mode=0o644):
    """Swap the file in one step, so the website never reads half of it."""
    path = path or OUT
    OUT.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=OUT.parent, suffix=".tmp")
    with os.fdopen(fd, "w") as f:
        json.dump(data, f, separators=(",", ":"))
    os.chmod(tmp, mode)
    os.replace(tmp, path)


def runs():
    """Past checks, oldest first. The admin page shows them."""
    try:
        return json.loads((OUT.parent / "runs.json").read_text())
    except FileNotFoundError:
        return []


def record(run):
    save([r for r in runs() if r["id"] != run["id"]][-59:] + [run], OUT.parent / "runs.json")


@contextlib.contextmanager
def only_one(wait=False):
    """Two checks at once would overwrite each other's fares."""
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with open(OUT.parent / "lock", "a") as f:
        try:
            fcntl.flock(f, fcntl.LOCK_EX | (0 if wait else fcntl.LOCK_NB))
        except BlockingIOError:
            raise Failed("another check is already running") from None
        yield


def cost(slug):
    return len(NIGHTS) + (slug == MAIN)


def plan(places, everything=False):
    """What a normal run checks: the main destination plus those checked longest ago."""
    others = sorted((s for s in PLACES if s != MAIN), key=lambda s: places.get(s, {}).get("checked", ""))
    return [MAIN] + (others if everything or not places else others[:OTHERS_PER_RUN])


def ranked(trips):
    return sorted(trips, key=lambda t: (t["price"], t["out"], t["nights"]))


def check(slug, old, now):
    city, country, airport, trip_code = PLACES[slug]
    start, end = window(now.date())
    trips = [t for n in NIGHTS for t in calendar(airport, n, start, end)]
    if not trips:
        raise Failed("no fares came back")
    best = ranked(trips)[0]
    today = now.date().isoformat()
    history = [h for h in old.get("history", []) if h["date"] != today][-89:] + [{"date": today, "price": best["price"]}]
    place = {"city": city, "country": country, "airport": airport, "trip": trip_code, "checked": now.isoformat(timespec="minutes"),
             "from": start.isoformat(), "to": end.isoformat(), "trips": sorted(trips, key=lambda t: (t["out"], t["nights"])), "history": history}
    if slug == MAIN:
        try:
            place["flight"] = flight(airport, best)
        except Failed as e:
            print(f"{city}: fares saved, airline not found: {e}", file=sys.stderr)
    return place


def peso(n):
    return f"PHP {n:,}"


def show(place, count=10):
    middle = statistics.median(t["price"] for t in place["trips"])
    print(f"\nManila to {place['city']}, leaving {place['from']} to {place['to']} (checked {place['checked'][:16].replace('T', ' ')})")
    for t in ranked(place["trips"])[:count]:
        a, b = (dt.date.fromisoformat(t[k]) for k in ("out", "back"))
        print(f"  {peso(t['price']):>12}  {a:%a %b %d} to {b:%a %b %d}  {t['nights']} nights  {(1 - t['price'] / middle) * 100:3.0f}% under the middle fare")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("places", nargs="*", metavar="place", help=", ".join(PLACES))
    ap.add_argument("--all", action="store_true")
    ap.add_argument("--show", action="store_true")
    ap.add_argument("--set-key", action="store_true", help="save the SerpApi key given on standard input (for the server)")
    a = ap.parse_args()
    if a.set_key:
        try:
            set_key("serpapi", sys.stdin.readline().strip())
        except Failed as e:
            sys.exit(f"Not saved: {e}")
        return 0
    if bad := [p for p in a.places if p not in PLACES]:
        ap.error(f"unknown place: {', '.join(bad)}. Choose from {', '.join(PLACES)}")
    if a.show:
        places = load()["places"]
        for s in a.places or places:
            if s in places:
                show(places[s])
        if not places:
            print("No fares saved yet.")
        return 0
    if not api_key():
        sys.exit("Set SERPAPI_KEY first (free key from serpapi.com).")
    by = os.environ.get("RUN_BY", "command")
    try:
        with only_one(wait=by == "schedule"):
            return run(a.places, a.all, by)
    except Failed as e:
        sys.exit(f"Nothing checked: {e}")


def run(slugs, everything, by):
    data = load()
    places = data["places"] = {s: p for s, p in data["places"].items() if s in PLACES}   # forget removed destinations
    todo = list(dict.fromkeys(slugs)) or plan(places, everything)
    now = dt.datetime.now(MANILA)
    log = {"id": now.isoformat(), "by": by, "started": now.isoformat(timespec="seconds"), "status": "running", "todo": todo, "done": [], "left": None, "note": ""}
    record(log)
    try:
        try:
            left = log["left"] = get("account.json").get("total_searches_left", 0)   # this request is free
        except Failed as e:
            log["note"] = f"Could not use the key: {e}"
            raise
        for slug in todo:
            if left - cost(slug) < KEEP_SEARCHES:
                log["note"] = f"Stopped before {PLACES[slug][0]}: only {left} searches left this month."
                print(log["note"], file=sys.stderr)
                break
            left -= cost(slug)
            try:
                places[slug] = check(slug, places.get(slug, {}), dt.datetime.now(MANILA))
            except Failed as e:     # keep the older fares; the site shows when they were checked
                print(f"{slug}: {e}", file=sys.stderr)
                log["done"].append({"place": slug, "error": str(e)})
            else:
                save(data)
                log["done"].append({"place": slug, "price": places[slug]["history"][-1]["price"]})
                show(places[slug], 5)
            log["left"] = left
            record(log)
        # Repeats within an hour come from SerpApi's cache and are free, so ask for the real count.
        with contextlib.suppress(Failed):
            left = log["left"] = get("account.json").get("total_searches_left", left)
        ok = not log["note"] and not any("error" in d for d in log["done"])
        log["status"] = "ok" if ok else "failed"
    finally:
        if log["status"] == "running":
            log["status"] = "failed"
            log["note"] = log["note"] or "Stopped by an unexpected error."
        log["finished"] = dt.datetime.now(MANILA).isoformat(timespec="seconds")
        record(log)
    print(f"\nAbout {left} searches left this month.")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())

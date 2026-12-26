#!/usr/bin/env python3
"""Finds cheap round trips from Manila and saves them for the website.

    export SERPAPI_KEY=...          # free key from serpapi.com
    python3 fares.py                # the daily check: all destinations, one length of stay (up to 6 searches with SerpApi, 41 with Ignav)
    python3 fares.py osaka tokyo    # only these, all lengths of stay
    python3 fares.py --all          # everything (up to 11 with SerpApi, 41 with Ignav)
    python3 fares.py --show         # print saved fares, no searches used

Prices come from Ignav or from Google Flights (through SerpApi), whichever is chosen on the admin page. Python 3.9+, nothing to install.
"""
import argparse, contextlib, datetime as dt, fcntl, json, os, statistics, sys, tempfile, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path

# slug: (city, country, airport, Trip.com city code)
PLACES = {
    "osaka": ("Osaka", "Japan", "KIX", "osa"),
    "tokyo": ("Tokyo", "Japan", "NRT", "tyo"),
    "taipei": ("Taipei", "Taiwan", "TPE", "tpe"),
    "hong-kong": ("Hong Kong", "Hong Kong", "HKG", "hkg"),
    "boracay": ("Boracay", "Philippines", "MPH", "mph"),    # Caticlan, the airport next to the island
}
MAIN = "osaka"          # the only one whose airline is looked up
NIGHTS = (3, 4)
WEEKS = (6, 20)
KEEP_SEARCHES = 5       # stop before the monthly allowance is fully used
MANILA = dt.timezone(dt.timedelta(hours=8))
IGNAV_LIMIT = 1000      # free once per account; raise it after moving to a paid Ignav plan
BASE = os.environ.get("SERPAPI_BASE", "https://serpapi.com")
IGNAV = os.environ.get("IGNAV_BASE", "https://ignav.com")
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
    if name == "ignav":
        try:
            ignav("cheapest-dates", {}, value)      # an empty request is refused, and free; the reason shows if the key is good
        except Failed as e:
            if "400" not in str(e) and "422" not in str(e):
                raise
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
    return {"price": round(best["price"]), "stops": len(best["flights"]) - 1, "minutes": best.get("total_duration"),
            "airlines": list(dict.fromkeys(s.get("airline", "?") for s in best["flights"]))}


def ignav(path, body, key=None):
    """One Ignav request. Only answers that succeed are billed, so only those are counted."""
    req = urllib.request.Request(f"{IGNAV}/api/fares/{path}", data=json.dumps(body, default=str).encode(),
                                 headers={"X-Api-Key": key or keys().get("ignav", ""), "Content-Type": "application/json", "User-Agent": "fare-check/1.0"})
    for attempt in (1, 2):
        try:
            with urllib.request.urlopen(req, timeout=90) as r:
                data = json.load(r)
            save({"ignav": ignav_used() + 1}, OUT.parent / "usage.json")
            return data
        except urllib.error.HTTPError as e:
            if attempt == 1 and e.code in (424, 429, 500, 502, 503):
                time.sleep(3)
                continue
            why = {401: "the key was rejected", 402: "the free requests are used up or payment is needed"}.get(e.code, "")
            raise Failed(f"Ignav answered {e.code}" + (f": {why}" if why else "")) from None
        except (OSError, ValueError) as e:
            raise Failed(f"could not read Ignav's answer ({type(e).__name__})") from None


def ignav_used():
    try:
        return json.loads((OUT.parent / "usage.json").read_text())["ignav"]
    except FileNotFoundError:
        return 0


def ignav_calendar(airport, nights, start, end):
    trips = []
    while start <= end:     # one request covers at most 31 days
        stop = min(end, start + dt.timedelta(days=30))
        data = ignav("cheapest-dates", {"origin": "MNL", "destination": airport, "departure_date_range": {"start": start, "end": stop}, "stay_days": nights, "market": "PH"})
        for d in data.get("dates", []):
            p = d.get("price") or {}
            if p.get("amount") and p.get("currency") == "PHP" and d.get("return_date"):
                trips.append({"out": d["departure_date"], "back": d["return_date"], "nights": nights, "price": round(p["amount"])})
        start = stop + dt.timedelta(days=1)
    return trips


def ignav_flight(airport, trip):
    data = ignav("round-trip", {"origin": "MNL", "destination": airport, "departure_date": trip["out"], "return_date": trip["back"], "market": "PH", "allow_third_party": True})
    found = [f for f in data.get("itineraries", []) if (f.get("price") or {}).get("amount") and f["price"].get("currency") == "PHP" and (f.get("outbound") or {}).get("segments")]
    if not found:
        return None
    best = min(found, key=lambda f: f["price"]["amount"])
    legs = best["outbound"]["segments"]
    return {"price": round(best["price"]["amount"]), "stops": len(legs) - 1, "minutes": best["outbound"].get("duration_minutes"),
            "airlines": list(dict.fromkeys(s.get("marketing_carrier_name") or "?" for s in legs))}


# name: (label, fares by date, airline of one trip, requests for one length of stay)
SOURCES = {"ignav": ("Ignav", ignav_calendar, ignav_flight, ((WEEKS[1] - WEEKS[0]) * 7 + 31) // 31), "serpapi": ("SerpApi", calendar, flight, 1)}


def choose(name):
    save({"source": name}, OUT.parent / "settings.json")


def source():
    """The service chosen on the admin page. The other one takes over when it fails."""
    try:
        return json.loads((OUT.parent / "settings.json").read_text())["source"]
    except FileNotFoundError:
        return "serpapi"


def has_key(name):
    return bool(api_key() if name == "serpapi" else keys().get(name))


def left(name):
    """Requests that can still be made without paying."""
    if name == "ignav":
        return max(0, IGNAV_LIMIT - ignav_used())
    return get("account.json").get("total_searches_left", 0)   # this request is free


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


def cost(slug, nights=NIGHTS, name=None):
    """Most searches one check can use. The airline is only looked up again when the cheapest trip changes."""
    return len(nights) * SOURCES[name or source()][3] + (slug == MAIN)


def plan(places, name=None):
    """The daily check: every destination. With SerpApi only the length of stay checked longest ago, which halves the searches."""
    todo = {}
    for slug in sorted(PLACES, key=lambda s: (s != MAIN, places.get(s, {}).get("checked", ""))):
        p = places.get(slug)
        todo[slug] = (min(NIGHTS, key=lambda n: checked(p, n)),) if p and (name or source()) == "serpapi" else NIGHTS
    return todo


def checked(place, nights):
    return place.get("checkedFor", {}).get(str(nights), place["checked"])


def ranked(trips):
    return sorted(trips, key=lambda t: (t["price"], t["out"], t["nights"]))


def check(slug, old, now, nights=NIGHTS, name="serpapi"):
    label, by_date, airline, _ = SOURCES[name]
    city, country, airport, trip_code = PLACES[slug]
    start, end = window(now.date())
    trips, stamp = [], now.isoformat(timespec="minutes")
    for n in nights:
        found = by_date(airport, n, start, end)
        if not found:
            raise Failed(f"no fares came back for {n} nights")
        trips += found
    # Lengths of stay not checked this time keep their fares and the time they were checked.
    trips += [t for t in old.get("trips", []) if t["nights"] in NIGHTS and t["nights"] not in nights and t["out"] >= start.isoformat()]
    times = {str(n): stamp if n in nights else checked(old, n) for n in NIGHTS if n in nights or old}
    best = ranked(trips)[0]
    today = now.date().isoformat()
    history = [h for h in old.get("history", []) if h["date"] != today][-89:] + [{"date": today, "price": best["price"]}]
    place = {"city": city, "country": country, "airport": airport, "trip": trip_code, "checked": stamp, "checkedFor": times, "source": name,
             "from": start.isoformat(), "to": end.isoformat(), "trips": sorted(trips, key=lambda t: (t["out"], t["nights"])), "history": history}
    known = old.get("flight")
    if slug == MAIN and known and (known["out"], known["back"], known.get("for")) == (best["out"], best["back"], best["price"]):
        place["flight"] = known
    elif slug == MAIN:
        try:
            found = airline(airport, best)
            place["flight"] = found and {"out": best["out"], "back": best["back"], "for": best["price"], **found}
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
    if not any(map(has_key, SOURCES)):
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
    first = source()
    order = [n for n in sorted(SOURCES, key=lambda n: n != first) if has_key(n)]
    chosen = list(dict.fromkeys(slugs or (PLACES if everything else ())))
    todo = {n: {s: NIGHTS for s in chosen} or plan(places, n) for n in order}
    now = dt.datetime.now(MANILA)
    log = {"id": now.isoformat(), "by": by, "started": now.isoformat(timespec="seconds"), "status": "running", "source": first,
           "todo": list(todo[order[0]]), "done": [], "left": None, "note": "", "backup": "" if order[0] == first else f"No {SOURCES[first][0]} key is saved"}
    record(log)
    remaining = {}
    try:
        for slug in log["todo"]:
            errors = []
            for name in order:
                label, nights = SOURCES[name][0], todo[name][slug]
                try:
                    if name not in remaining:
                        remaining[name] = left(name)
                    need = cost(slug, nights, name)
                    if remaining[name] - need < KEEP_SEARCHES:
                        raise Failed(f"only {remaining[name]} {label} searches left")
                    remaining[name] -= need
                    places[slug] = check(slug, places.get(slug, {}), dt.datetime.now(MANILA), nights, name)
                except Failed as e:     # try the other service, or keep the older fares; the site shows when they were checked
                    errors.append(f"{label}: {e}")
                    continue
                save(data)
                log["done"].append({"place": slug, "price": places[slug]["history"][-1]["price"], "source": name})
                show(places[slug], 5)
                break
            else:
                log["done"].append({"place": slug, "error": ". ".join(errors)})
            if errors:
                print(f"{slug}: {'. '.join(errors)}", file=sys.stderr)
                if "price" in log["done"][-1]:
                    log["backup"] = errors[0]
            record(log)
        # Repeats within an hour come from SerpApi's cache and are free, so ask for the real count.
        used = [d["source"] for d in log["done"] if "source" in d]
        name = used[-1] if used else order[0]
        with contextlib.suppress(Failed):
            log["left"], log["leftOf"] = left(name), name
        log["status"] = "failed" if any("error" in d for d in log["done"]) else "ok"
    finally:
        if log["status"] == "running":
            log["status"] = "failed"
            log["note"] = "Stopped by an unexpected error."
        log["finished"] = dt.datetime.now(MANILA).isoformat(timespec="seconds")
        record(log)
    if log["left"] is not None:
        print(f"\nAbout {log['left']} {SOURCES[name][0]} searches left.")
    return 0 if log["status"] == "ok" else 1


if __name__ == "__main__":
    sys.exit(main())

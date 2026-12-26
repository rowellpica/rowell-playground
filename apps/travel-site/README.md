# travel.pinoydev.net

Cheap 3 and 4 night round trips from Manila, leaving 6 to 20 weeks from today. `fares.py` collects fares from Ignav or Google Flights (through SerpApi); `site/` shows them.

| To do this | Run |
|---|---|
| Check fares here | `export SERPAPI_KEY=...` then `python3 fares.py` (`--help` for options) |
| See the site here | `python3 -m http.server 5195 -d site` |
| Put changes live | `./deploy/update.sh` |
| Set or change the key on the server | the API keys section of `/admin`, or `ssh -t admin@pinoydev.net travel-key` |
| Check fares on the server now | `ssh admin@pinoydev.net travel-check osaka` (or other names, `--all`, or `--show` to only read saved fares) |
| See and start checks in the browser | https://travel.pinoydev.net/admin, user name `admin` |
| Set the password for that page | `ssh -t admin@pinoydev.net travel-admin` |
| See the last checks | `ssh admin@pinoydev.net sudo journalctl -u travel-fares -n 60` |

- Destinations, nights and weeks are at the top of `fares.py`.
- The server checks every destination daily around 5:30 Manila time, with the source chosen on `/admin`; if it fails or runs out, the other takes over.
  - **Ignav**: both stays daily, up to 41 requests a day (one covers 31 departure days, so a longer range costs more). 1,000 are free, once. The script counts them itself (`usage.json`) and stops at `IGNAV_LIMIT` in `fares.py`; raise that after moving to a paid plan ($2 per 1,000, about $2.50 a month).
  - **SerpApi**: 3 nights one day and 4 the next, up to 6 searches a day, at most 186 a month of 250 free.
  - Compared on 2026-12-26: 422 of 430 trips within 1% of each other. Both include travel agency fares, which can be lower than the airline's own price.
- "3 nights" means Wednesday to Saturday. "Usual fare" on the site is the middle (median) fare for the same destination and stay in the current window.
- Fares are the lowest found anywhere, not Trip.com's. The Trip.com button opens the same dates there.
- Tokyo is Narita only. Boracay is Caticlan (MPH) only, not Kalibo. Clark departures are not included.
- `/admin` is `admin/server.py`, a small service on the server that only nginx can reach; nginx asks for the password. Every check is recorded in `/var/lib/travel/runs.json` (last 60). Only one check runs at a time. The page warns about failed or missed checks, a rejected key, and searches that will not last until they renew; it does not send messages.
- Visitors: `/admin/analytics`, counted by `admin/stats.py` into `/var/lib/travel/visits.db`, kept 400 days. A script in the page counts people; nginx reports homepage loads, so robots are listed apart and never count as visits. No cookies; addresses are used only to find the country and a code that changes daily, and are not stored. Browsers that have opened `/admin` are left out.
- On the server: `/var/www/travel` (site), `/opt/travel` (script), `/var/lib/travel` (fares), `/var/lib/travel/keys.json` (API keys, readable only by the `travel` user), `/etc/nginx/sites-available/travel`.
- New server: run `update.sh`, then `certbot --nginx -d travel.pinoydev.net --redirect`, then `travel-key`.

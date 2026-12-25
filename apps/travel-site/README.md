# travel.pinoydev.net

Cheap 3 and 4 night round trips from Manila, leaving 6 to 12 weeks from today. `fares.py` collects fares from Google Flights through SerpApi; `site/` shows them.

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
- The server checks daily at 5:30 Manila time: Osaka every day, and Tokyo, Taipei and Hong Kong in turn, one a day. That is 5 searches a day, at most 155 a month, of SerpApi's free 250. The first run uses 9. The script stops before the allowance runs out. More destinations or checks need a paid plan.
- "3 nights" means Wednesday to Saturday. "Usual fare" on the site is the middle (median) fare for the same destination and stay in the current window.
- Fares are Google's lowest, not Trip.com's. The Trip.com button opens the same dates there.
- Tokyo is Narita only. Clark departures are not included.
- `/admin` is `admin/server.py`, a small service on the server that only nginx can reach; nginx asks for the password. Every check is recorded in `/var/lib/travel/runs.json` (last 60). Only one check runs at a time. The page warns about failed or missed checks, a rejected key, and searches that will not last until they renew; it does not send messages.
- On the server: `/var/www/travel` (site), `/opt/travel` (script), `/var/lib/travel` (fares), `/var/lib/travel/keys.json` (API keys, readable only by the `travel` user), `/etc/nginx/sites-available/travel`.
- New server: run `update.sh`, then `certbot --nginx -d travel.pinoydev.net --redirect`, then `travel-key`.

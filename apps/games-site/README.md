# games.pinoydev.net

Privacy, support and game pages that the app stores ask for. Plain files, no cookies, no tracking, no logs. Live since 2026-12-25 on the PinoyDev server.

| To do this | Run |
|---|---|
| Change words or add a game | edit the `pages` list in `build.mjs` |
| Look at it here | `node build.mjs && python3 -m http.server 5190 -d dist` |
| Put it live | `./deploy/update.sh` |

- If a game starts collecting anything, or gets ads or purchases, change its privacy page and date before releasing that version. Sabi-Sabi Store shows the same policy inside the app (`../sabi-sabi/src/ui/game.ts`).
- Never move `/sabi-sabi/privacy/` or `/sabi-sabi/support/`: the stores and the app point to them.
- On the server: files in `/var/www/games`, nginx settings in `/etc/nginx/sites-available/games` (`deploy/nginx.conf` plus certbot's HTTPS lines). The certificate renews by itself. To set up a new server, install `deploy/nginx.conf`, then run `certbot --nginx -d games.pinoydev.net --redirect`.
- Cozi Hunt keeps its own pages at hunt.pinoydev.net; this site only links to them.

# PinoyDev

The new www.pinoydev.net: a directory of Philippine startups and a daily news summary. It replaces the WordPress site. Live since 2026-12-24; see Server below.

    npm install
    npm run setup                       # starter listings and the old posts
    ADMIN_PASSWORD=choose-one npm start # http://localhost:3000, admin at /admin
    npm run news                        # collect and write news now
    npm test

| File | What it holds |
| --- | --- |
| `src/server.js` | Pages, forms, voting, admin |
| `src/views.js`, `public/style.css` | What the pages look like |
| `src/news.js` | The daily news job and its checks |
| `src/sources.js` | News feeds and topic words |
| `src/jobs.js` | Open jobs from startups' careers pages, Philippines only. Add a startup to `SOURCES` after checking the page is really theirs |
| `src/import.js` | Upload of the news JSON, with duplicate checks |
| `scripts/news-*.js` | Used by the `pinoydev-news` skill in `playground/.claude/skills` |
| `src/startups.js`, `scripts/startups-*.js` | Finds startups that are not listed, and listed websites that stopped working |
| `scripts/live.js` | Updates jobs, news and startups on the live site, for the `pinoydev-refresh` skill |
| `src/starters.js` | Starter listings |
| `src/setup.js` | Loads starter listings, old posts and their redirects |
| `old-site/` | Text of the old posts, saved 2026-12-24 |

## Settings

| Variable | Meaning |
| --- | --- |
| `ADMIN_PASSWORD` or `ADMIN_HASH` | Opens `/admin`. Closed if both are unset |
| `ANTHROPIC_API_KEY` | Optional. Set it and the server writes summaries daily by itself; without it, use the skill |
| `BASE_URL`, `PORT` | Public address (`https://www.pinoydev.net`) and port |
| `SECRET` | Long random text that signs cookies. Unset, logins and votes reset on restart |
| `CONTACT_EMAIL` | Shown on the About page for corrections |
| `NEWS_HOUR` | Hour in Manila after which the daily run starts (6). `NEWS=0` turns it off |
| `JOBS` | `0` turns off the jobs check (every 12 hours). `npm run jobs` checks now |
| `REVIEW` | `1` holds every summary for approval |
| `MODEL`, `MAX_ARTICLES` | Claude model and most articles a day (5) |
| `TRUST_PROXY` | `1` behind nginx |
| `DATABASE_URL`, `DB` | Postgres address, or the SQLite file used without one (`data/pinoydev.db`) |

## Refreshing the live site

In Claude Code, run `/pinoydev-refresh`. It checks all careers pages, writes up new startup news and publishes both. It also finds up to 25 startups that are not listed, holds them for approval in `/admin`, and reports listed websites that seem dead. `/pinoydev-refresh draft` holds the news in `/admin` for approval; `jobs`, `news` or `startups` does only that part. It uses `scripts/live.js`, which runs the site's own code on the server over SSH, so it only works from the home address.

## Caching

Styles, scripts and pictures are linked with a version, like `style.css?v=aa65b55042`. It is worked out from the contents of `public/` when the site starts, so it changes by itself whenever a file there does. Browsers keep versioned files for a year and check pages on every visit. Fonts have no version: give a changed font a new file name.

## Featured articles

A longer profile of one startup, labelled Featured. The newest one also leads the home page. Write it like `news/features/boardprep.json` (`"feature": true`), put any picture in `public/` and add it as a paragraph `![Caption](/static/name.png)`. Run `./deploy/update.sh` first, then `node scripts/live.js news FILE`.

## Making only a news file

In Claude Code, run `/pinoydev-news`. It finds stories not handled before, writes them and saves `news/pinoydev-news-<date>.json`. Upload that at `/admin`. After launch, save `{"site": "https://www.pinoydev.net"}` as `news/config.json` so it checks the live site for duplicates.

Everything the site shows (startups, votes, articles, sources) is in one SQLite database, `data/pinoydev.db`.

## Startup content

`src/starters.js` holds the startups PinoyDev listed and `src/profiles.js` their longer descriptions. After editing either, run `node src/setup.js`: it adds what is new, refreshes PinoyDev's own descriptions and never touches what a founder sent.

To search further back for news, run `DAYS=720 node scripts/news-find.js` (normally it looks at the last 4 days). Articles are dated by their newest report.

## Where startups are

Each startup has a city, province, region and island group (Luzon, Visayas or Mindanao). Only the city or province is ever entered; `src/places.js` works out the rest from the official list in `src/places.json`, also for what founders type. Cities in Metro Manila have "Metro Manila" as their province. An unknown place stays empty.

To set or correct some, save `[{"slug": "", "city": "", "province": ""}]` and run `node scripts/live.js places FILE`. It never replaces a city a founder entered. The sources behind the first round are in `news/startup-places-2026-12-26.json`.

## Finding new startups

| Step | Run |
| --- | --- |
| Find | `node scripts/startups-find.js ["Name=https://website" ...]` |
| Check the written listings | `node scripts/startups-pack.js` |
| Hold them for approval in `/admin` | `node scripts/live.js startups FILE` |
| Publish them without approval | `node scripts/live.js startups FILE --live` |
| Look for dead websites | `node scripts/startups-check.js` |

Startups come from the [StartupDatabase.ph API](https://startupdatabase.ph/developers), Y Combinator, Kickstart's portfolio and names met in the news (given by hand as above). Foxmont, IdeaSpace and Launchgarage are not read because their pages do not link to the startups. `LIMIT` sets how many to bring at a time. `news/startups-seen.json` remembers what was looked at, and the site never takes the same website twice, so one deleted in `/admin` does not return.

## Analytics

`/admin/analytics` shows visitors, page views, popular startups and news, countries and bots. `src/stats.js` counts, `src/geo.js` finds the country from a file in the `@ip-location-db` package; run `npm update` now and then to refresh it. Behind nginx, `TRUST_PROXY=1` is needed or every visitor looks local. Addresses are never stored, and counts are deleted after 400 days.

## News rules

- Reads public feeds only. Article text is deleted once used; readers get a short summary and links.
- Publishers that refuse AI crawlers in robots.txt (Rappler and YugaTech on 2026-12-24) are shown as headline and link only.
- A summary waits in `/admin` if it has a number that is not in the reports, or copies more than 14 words in a row. These checks do not catch every mistake.

## Server

One 1 GB Linode in Singapore, `pinoydev1` (192.53.116.103), wiped and rebuilt on 2026-12-24. nginx and certbot run on the server and pass visitors to two Docker containers, `app` and `db` (Postgres 17). The database can only be reached by the app.

| To do this | Run |
|---|---|
| Update the site | `./deploy/update.sh` |
| Set the admin password | `ssh -t admin@pinoydev.net pinoydev-admin` |
| Log in | `ssh admin@pinoydev.net` |
| See the logs | `sudo pinoydev-compose logs app` |
| Look in the database | `sudo pinoydev-compose exec db psql -U postgres pinoydev` |

- The live database is the real one from now on. Changes made to the local copy do not reach it: upload news at `/admin` on the live site. Edits to `src/starters.js` and `src/profiles.js` are applied by `update.sh`.
- SSH takes keys only, and the Linode firewall `pinoydev` admits one home address. If that address changes, edit its `ssh-admin` rule in Cloud Manager.
- Secrets are in `/etc/pinoydev.env`, made on the server and readable only by root.
- Backups run nightly to `/var/backups/pinoydev` and are kept for two weeks, on the same server. How to restore one is written in `/usr/local/sbin/pinoydev-backup`.
- Certificates renew by themselves.
- A new server: create it with `deploy/cloud-init.yml`, copy this folder to `/opt/pinoydev`, run `deploy/setup-host.sh`, build the image, restore a backup, then run certbot (`certbot --nginx -d pinoydev.net -d www.pinoydev.net --redirect`).
- The old WordPress was compromised, so nothing from it was kept except the text of its posts. Spam addresses answer 410 so search engines drop them.
- Email (MX and TXT records) and `hunt.pinoydev.net` do not depend on this server.

The app uses SQLite when run locally and Postgres when `DATABASE_URL` is set. `npm test` covers SQLite; `TEST_DATABASE_URL=postgres://... npm test` runs the same tests on Postgres.

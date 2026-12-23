# PinoyDev

The new www.pinoydev.net: a directory of Philippine startups and a daily news summary. It replaces the WordPress site. One Node process, one SQLite file.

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
| `src/import.js` | Upload of the news JSON, with duplicate checks |
| `scripts/news-*.js` | Used by the `pinoydev-news` skill in `playground/.claude/skills` |
| `src/starters.js` | Starter listings |
| `src/setup.js` | Loads starter listings, old posts and their redirects |
| `old-site/` | Text of the old posts, saved 2026-12-24 |

## Settings

| Variable | Meaning |
| --- | --- |
| `ADMIN_PASSWORD` | Opens `/admin`. Closed if unset |
| `ANTHROPIC_API_KEY` | Optional. Set it and the server writes summaries daily by itself; without it, use the skill |
| `BASE_URL`, `PORT` | Public address (`https://www.pinoydev.net`) and port |
| `SECRET` | Long random text that signs cookies. Unset, logins and votes reset on restart |
| `CONTACT_EMAIL` | Shown on the About page for corrections |
| `NEWS_HOUR` | Hour in Manila after which the daily run starts (6). `NEWS=0` turns it off |
| `REVIEW` | `1` holds every summary for approval |
| `MODEL`, `MAX_ARTICLES` | Claude model and most articles a day (5) |
| `TRUST_PROXY`, `DB` | `1` behind nginx; database path (`data/pinoydev.db`) |

## Adding news with the skill

In Claude Code, run `/pinoydev-news`. It finds stories not handled before, writes them and saves `news/pinoydev-news-<date>.json`. Upload that at `/admin`. After launch, save `{"site": "https://www.pinoydev.net"}` as `news/config.json` so it checks the live site for duplicates.

Everything the site shows (startups, votes, articles, sources) is in one SQLite database, `data/pinoydev.db`.

## Startup content

`src/starters.js` holds the startups PinoyDev listed and `src/profiles.js` their longer descriptions. After editing either, run `node src/setup.js`: it adds what is new, refreshes PinoyDev's own descriptions and never touches what a founder sent.

To search further back for news, run `DAYS=720 node scripts/news-find.js` (normally it looks at the last 4 days). Articles are dated by their newest report.

## Analytics

`/admin/analytics` shows visitors, page views, popular startups and news, countries and bots. `src/stats.js` counts, `src/geo.js` finds the country from a file in the `@ip-location-db` package; run `npm update` now and then to refresh it. Behind nginx, `TRUST_PROXY=1` is needed or every visitor looks local. Addresses are never stored, and counts are deleted after 400 days.

## News rules

- Reads public feeds only. Article text is deleted once used; readers get a short summary and links.
- Publishers that refuse AI crawlers in robots.txt (Rappler and YugaTech on 2026-12-24) are shown as headline and link only.
- A summary waits in `/admin` if it has a number that is not in the reports, or copies more than 14 words in a row. These checks do not catch every mistake.

## Before launch

1. The old WordPress is compromised: it serves sitemaps for thousands of fake `/goods/` pages. Do not copy its files or database. Change the WordPress, hosting and domain passwords, and check Google Search Console for unknown owners.
2. Make a news file with the skill, upload it and read the results.
3. Set `CONTACT_EMAIL`, `SECRET`, `ADMIN_PASSWORD` and `BASE_URL`.
4. Host it, then change only the `A` records for `pinoydev.net` and `www`. Leave the MX and TXT records (email) and `hunt.pinoydev.net` alone.
5. Submit the new `/sitemap.xml` in Search Console. Spam addresses answer 410 so they drop out.
6. Back up `data/`.

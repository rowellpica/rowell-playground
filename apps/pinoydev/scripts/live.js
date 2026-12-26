// Updates the live site for the pinoydev-refresh skill, by running the site's own code in its container over SSH.
//   node scripts/live.js jobs                          check every careers page now
//   node scripts/live.js startups FILE [--live|--check] hold found startups for approval in /admin, publish them, or only try it
//   node scripts/live.js places FILE                   set where startups are based, from [{ slug, city, province }]
//   node scripts/live.js news FILE [--draft|--check]   publish a news file, hold it for approval in /admin, or only try it
// LOCAL=1 uses the local database instead.
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';

const JOBS = `
import { open } from './src/db.js'; import { syncAll } from './src/jobs.js';
const db = await open(), list = () => db.all("SELECT j.url, j.title, j.place, s.name FROM jobs j JOIN startups s ON s.id = j.startup_id WHERE j.status = 'live' AND j.source = 'feed' ORDER BY s.name, j.title");
const show = (label, rows) => { console.log(label + ': ' + rows.length); for (const j of rows.slice(0, 40)) console.log('  ' + j.name + ': ' + j.title + ' (' + j.place + ')'); if (rows.length > 40) console.log('  and ' + (rows.length - 40) + ' more'); };
const before = await list(); await syncAll(db, { all: true }); const after = await list();
const had = new Set(before.map((j) => j.url)), has = new Set(after.map((j) => j.url));
show('New jobs', after.filter((j) => !had.has(j.url))); show('Closed jobs', before.filter((j) => !has.has(j.url)));
console.log('Open now: ' + after.length);
const pages = await db.all('SELECT slug, result FROM job_sources ORDER BY slug'), bad = pages.filter((p) => p.result.startsWith('Failed'));
console.log('Careers pages read: ' + (pages.length - bad.length) + ' of ' + pages.length); for (const p of bad) console.log('  ' + p.slug + ': ' + p.result);
await db.close();`;

const NEWS = (data, mode) => `
import { open } from './src/db.js'; import { importNews } from './src/import.js';
const db = await open(), data = ${JSON.stringify(data)}, undo = new Error('undo'); let r;
try {
  if (${mode === '--check'}) await db.tx(async (t) => { r = await importNews({ tx: (f) => f(t) }, data); throw undo; }).catch((e) => { if (e !== undo) throw e; });
  else r = await importNews(db, data, { publish: ${mode !== '--draft'} });
  console.log('${mode === '--check' ? 'Would add' : mode === '--draft' ? 'Waiting in /admin' : 'Published'}: ' + r.added.length); for (const a of r.added) console.log('  ' + a.title + '  /news/' + a.slug);
  console.log('Skipped: ' + r.skipped.length); for (const a of r.skipped) console.log('  ' + a.title + ' (' + a.why + ')');
} catch (e) { console.error('Nothing was added: ' + e.message); process.exitCode = 1; }
await db.close();`;

const STARTUPS = (data, check, live) => `
import { open } from './src/db.js'; import { importStartups } from './src/import.js';
const db = await open(), data = ${JSON.stringify(data)}, undo = new Error('undo'); let r;
try {
  if (${check}) await db.tx(async (t) => { r = await importStartups({ tx: (f) => f(t) }, data); throw undo; }).catch((e) => { if (e !== undo) throw e; });
  else r = await importStartups(db, data, { publish: ${live} });
  console.log('${check ? 'Would add' : live ? 'Published' : 'Waiting in /admin'}: ' + r.added.length); for (const s of r.added) console.log('  ' + s.name);
  console.log('Skipped: ' + r.skipped.length); for (const s of r.skipped) console.log('  ' + s.name + ' (' + s.why + ')');
} catch (e) { console.error('Nothing was added: ' + e.message); process.exitCode = 1; }
await db.close();`;

const PLACES = (rows) => `
import { open } from './src/db.js'; import { setPlaces } from './src/import.js'; const db = await open();
try { const r = await setPlaces(db, ${JSON.stringify(rows)}); console.log('Places set: ' + r.changed + (r.missing.length ? '. Not on the site: ' + r.missing.join(', ') : ''));
  for (const g of await db.all("SELECT island, region, count(*) n FROM startups WHERE status = 'live' GROUP BY island, region ORDER BY island, count(*) DESC")) console.log('  ' + (g.island ?? 'Unknown') + ' | ' + (g.region ?? '') + ' | ' + g.n);
} catch (e) { console.error('Nothing was changed: ' + e.message); process.exitCode = 1; }
await db.close();`;

const LISTINGS = `
import { open } from './src/db.js'; const db = await open();
console.log(JSON.stringify({ startups: await db.all('SELECT slug, name, url, status FROM startups'), found: (await db.all("SELECT key FROM seeded WHERE key LIKE 'found %'")).map((r) => r.key.slice(6)) }));
await db.close();`;

// Runs a program in the live site's container. With `keep`, returns what it printed.
function run(program, keep = false) {
  const node = ['node', '--no-warnings', '--input-type=module', '-'], key = process.env.KEY || `${homedir()}/.ssh/pinoydev_ed25519`;
  const [cmd, ...args] = process.env.LOCAL === '1' ? node
    : ['ssh', '-i', key, '-o', 'IdentitiesOnly=yes', '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', `deploy@${process.env.HOST || 'pinoydev.net'}`, `sudo pinoydev-compose exec -T app ${node.join(' ')}`];
  return new Promise((done, failed) => {
    const p = spawn(cmd, args, { cwd: new URL('..', import.meta.url), stdio: ['pipe', keep ? 'pipe' : 'inherit', 'inherit'] }); let out = '';
    p.stdout?.setEncoding('utf8').on('data', (d) => { out += d; });
    p.stdin.on('error', () => {}); p.stdin.end(program); p.on('error', failed);
    p.on('close', (code) => code ? failed(new Error(code === 255 ? 'Could not log in to the server. SSH is only allowed from the home address in the Linode firewall.' : 'The update did not finish.')) : done(out));
  });
}

// Every startup on the site, whatever its status, and the websites found by an earlier run.
export const listings = async () => JSON.parse(await run(LISTINGS, true));

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [what, file, mode] = process.argv.slice(2), read = () => JSON.parse(readFileSync(file, 'utf8'));
  if (!(what === 'jobs' && !file) && !(what === 'places' && file && !mode) && !(what === 'news' && file && [undefined, '--draft', '--check'].includes(mode)) && !(what === 'startups' && file && [undefined, '--live', '--check'].includes(mode))) { console.error('Use: live.js jobs | live.js news FILE [--draft|--check] | live.js startups FILE [--live|--check] | live.js places FILE'); process.exit(1); }
  await run(what === 'jobs' ? JOBS : what === 'news' ? NEWS(read(), mode) : what === 'places' ? PLACES(read()) : STARTUPS(read(), mode === '--check', mode === '--live')).catch((e) => { console.error(e.message); process.exitCode = 1; });
}

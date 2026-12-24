// Updates the live site for the pinoydev-refresh skill, by running the site's own code in its container over SSH.
//   node scripts/live.js jobs                          check every careers page now
//   node scripts/live.js news FILE [--draft|--check]   publish a news file, hold it for approval in /admin, or only try it
// LOCAL=1 uses the local database instead.
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';

const [what, file, mode] = process.argv.slice(2);
if (!(what === 'jobs' && !file) && !(what === 'news' && file && [undefined, '--draft', '--check'].includes(mode))) { console.error('Use: live.js jobs | live.js news FILE [--draft|--check]'); process.exit(1); }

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

const program = what === 'jobs' ? JOBS : NEWS(JSON.parse(readFileSync(file, 'utf8')), mode);
const node = ['node', '--no-warnings', '--input-type=module', '-'], key = process.env.KEY || `${homedir()}/.ssh/pinoydev_ed25519`;
const [cmd, ...args] = process.env.LOCAL === '1' ? node
  : ['ssh', '-i', key, '-o', 'IdentitiesOnly=yes', '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', `deploy@${process.env.HOST || 'pinoydev.net'}`, `sudo pinoydev-compose exec -T app ${node.join(' ')}`];
const run = spawn(cmd, args, { cwd: new URL('..', import.meta.url), stdio: ['pipe', 'inherit', 'inherit'] });
run.stdin.on('error', () => {}); run.stdin.end(program);
run.on('error', (e) => { console.error(e.message); process.exitCode = 1; });
run.on('close', (code) => { if (code) { console.error(code === 255 ? 'Could not log in to the server. SSH is only allowed from the home address in the Linode firewall.' : 'The update did not finish.'); process.exitCode = 1; } });

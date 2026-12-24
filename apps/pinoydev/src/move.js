// Copies a SQLite database into an empty Postgres one: DATABASE_URL=... node src/move.js file.db
import { open } from './db.js';

const from = await open(process.argv[2]), to = await open(process.env.DATABASE_URL);
if (to.kind !== 'postgres' || from.kind !== 'sqlite') throw new Error('Give a SQLite file, and a Postgres DATABASE_URL.');
if ((await to.one('SELECT (SELECT count(*) FROM startups) + (SELECT count(*) FROM articles) n')).n) throw new Error('The Postgres database already has content. Nothing was copied.');
await to.tx(async (t) => {
  for (const table of ['startups', 'votes', 'articles', 'items', 'redirects', 'runs', 'seeded', 'views', 'loads']) {
    const rows = await from.all(`SELECT * FROM ${table}`), cols = Object.keys(rows[0] ?? {});
    for (const r of rows) await t.run(`INSERT INTO ${table} (${cols}) VALUES (${cols.map(() => '?')})`, ...Object.values(r));
    if (rows[0]?.id) await t.all(`SELECT setval(pg_get_serial_sequence('${table}', 'id'), (SELECT max(id) FROM ${table}))`);
    const { n } = await t.one(`SELECT count(*) n FROM ${table}`); if (n !== rows.length) throw new Error(`${table}: ${n} of ${rows.length} copied`);
    console.log(`${table}: ${n}`);
  }
});
await from.close(); await to.close();

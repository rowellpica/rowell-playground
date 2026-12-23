import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export function open(path = process.env.DB || 'data/pinoydev.db') {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS startups (
      id INTEGER PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, tagline TEXT NOT NULL,
      url TEXT NOT NULL, category TEXT NOT NULL, city TEXT, founders TEXT, founded INTEGER,
      revenue INTEGER,              -- pesos a month, reported by the founder; NULL = not shared
      story TEXT, email TEXT,       -- email is private and never shown
      source TEXT NOT NULL,         -- 'founder' or 'pinoydev'
      status TEXT NOT NULL DEFAULT 'pending', votes INTEGER NOT NULL DEFAULT 0, created TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS votes (
      startup_id INTEGER NOT NULL REFERENCES startups ON DELETE CASCADE, voter TEXT NOT NULL,
      PRIMARY KEY (startup_id, voter));
    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL, summary TEXT NOT NULL,
      body TEXT NOT NULL, kind TEXT NOT NULL,  -- 'summary' (written by AI) or 'archive' (old site)
      status TEXT NOT NULL, note TEXT, created TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS items (          -- stories seen in the feeds
      id INTEGER PRIMARY KEY, url TEXT UNIQUE NOT NULL, source TEXT NOT NULL, title TEXT NOT NULL,
      text TEXT NOT NULL, published TEXT NOT NULL, state TEXT NOT NULL, -- new, used, skipped, link
      article_id INTEGER REFERENCES articles ON DELETE SET NULL);
    CREATE TABLE IF NOT EXISTS redirects (path TEXT PRIMARY KEY, target TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS runs (day TEXT PRIMARY KEY, finished TEXT, result TEXT);
  `);
  return db;
}

export const slugify = (s) => s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || 'x';

export function freeSlug(db, table, text) {
  const base = slugify(text);
  const taken = db.prepare(`SELECT 1 FROM ${table} WHERE slug = ?`);
  let slug = base;
  for (let n = 2; taken.get(slug); n++) slug = `${base}-${n}`;
  return slug;
}

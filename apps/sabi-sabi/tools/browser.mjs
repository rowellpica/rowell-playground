// Uses a headless browser Playwright already downloaded, whatever its version, and never the person's own Chrome.
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
const root = join(homedir(), 'Library/Caches/ms-playwright')
export async function launch() {
  if (existsSync(chromium.executablePath())) return chromium.launch()
  for (const d of readdirSync(root).filter(x => x.startsWith('chromium_headless_shell')).sort().reverse()) for (const s of readdirSync(join(root, d))) for (const n of ['chrome-headless-shell', 'headless_shell']) { const p = join(root, d, s, n); if (existsSync(p)) return chromium.launch({ executablePath: p }) }
  throw new Error('No headless browser. Run: npx playwright-core install chromium-headless-shell')
}

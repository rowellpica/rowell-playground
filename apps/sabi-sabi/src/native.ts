import { t } from './i18n'
import { App } from '@capacitor/app'
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'
/** The few things the phone app does that a web page cannot. */
export function start(back: () => boolean, pause: (p: boolean) => void) {
  void App.addListener('backButton', () => { if (back()) void App.exitApp() })
  void App.addListener('appStateChange', s => pause(!s.isActive))
  Object.assign(window, { sabiShare: async (data: string, text: string) => { const f = await Filesystem.writeFile({ path: 'sabi-sabi-store.png', data, directory: Directory.Cache }); await Share.share({ text, files: [f.uri], dialogTitle: t('I-share ang resulta', 'Share your result') }) } })
}

const COPY = ['progress-a.json', 'progress-b.json'], at = { directory: Directory.Data, encoding: Encoding.UTF8 }
/**
 * A second copy of the player's progress in the app's own files. App updates never touch these, and phones include them in backups,
 * while the web view's storage can be cleared by an iPhone that is short of space. Two files take turns, so a crash while writing leaves the other one whole.
 */
export async function files() {
  let safe = true
  const read = async (path: string) => { try { return (await Filesystem.readFile({ path, ...at })).data as string } catch { try { await Filesystem.stat({ path, directory: at.directory }); safe = false } catch { /* not written yet */ } return null } }
  const copies = await Promise.all(COPY.map(read)); if (!safe) for (const [i, c] of copies.entries()) if (c === null) await Filesystem.copy({ from: COPY[i], to: COPY[i] + '.old', directory: at.directory, toDirectory: at.directory }).catch(() => {})
  const age = copies.map(c => { try { return +JSON.parse(c ?? '').n || 0 } catch { return -1 } })
  let turn = age[0] <= age[1] ? 0 : 1, next: string | null = null, busy = false
  const write = async (text: string) => {
    next = text; if (busy) return
    busy = true; while (next !== null) { const data: string = next; next = null; try { await Filesystem.writeFile({ path: COPY[turn], data, ...at }); turn = 1 - turn } catch { /* the web view's copy is still there */ } } busy = false
  }
  return { copies, write: (t: string) => void write(t) }
}

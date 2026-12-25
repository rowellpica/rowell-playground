import { t } from './i18n'
import { App } from '@capacitor/app'
import { Directory, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'
/** The few things the phone app does that a web page cannot. */
export function start(back: () => boolean, pause: (p: boolean) => void) {
  void App.addListener('backButton', () => { if (back()) void App.exitApp() })
  void App.addListener('appStateChange', s => pause(!s.isActive))
  Object.assign(window, { sabiShare: async (data: string, text: string) => { const f = await Filesystem.writeFile({ path: 'sabi-sabi-store.png', data, directory: Directory.Cache }); await Share.share({ text, files: [f.uri], dialogTitle: t('I-share ang resulta', 'Share your result') }) } })
}

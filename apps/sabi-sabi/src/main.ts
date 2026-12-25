import '@fontsource/shrikhand/latin-400.css'
import '@fontsource/lilita-one/latin-400.css'
import '@fontsource-variable/grandstander/wght.css'
import './ui/style.css'
import './ui/person.css'
import { back, boot, debug } from './ui/game'
import { pause } from './audio'

// The sign must never appear in a plain font first. A slow phone still starts after a second.
const fonts = ['1em Shrikhand', '1em "Lilita One"', '1em "Grandstander Variable"'].map(f => document.fonts.load(f))
void Promise.race([Promise.allSettled(fonts), new Promise(r => setTimeout(r, 1000))]).then(() => boot(document.querySelector<HTMLElement>('#app')!))
if (import.meta.env.DEV || location.hash === '#test') Object.assign(window, { sabi: debug })
if (import.meta.env.MODE === 'app') void import('./native').then(n => n.start(back, pause))

import '@fontsource/shrikhand/latin-400.css'
import '@fontsource/lilita-one/latin-400.css'
import '@fontsource-variable/grandstander/wght.css'
import './ui/style.css'
import './ui/person.css'
import { back, boot, debug } from './ui/game'
import { pause } from './audio'
import { open } from './save'

// The sign must never appear in a plain font first. A slow phone still starts after a second.
const fonts = ['1em Shrikhand', '1em "Lilita One"', '1em "Grandstander Variable"'].map(f => document.fonts.load(f))
const ready = Promise.race([Promise.allSettled(fonts), new Promise(r => setTimeout(r, 1000))])
if (import.meta.env.DEV || location.hash === '#test') Object.assign(window, { sabi: debug })
// Progress is found before anything is drawn.
async function start() {
  if (import.meta.env.MODE === 'app') { const n = await import('./native'); n.start(back, pause); const f = await n.files(); open(f.copies, f.write) } else open()
  await ready; boot(document.querySelector<HTMLElement>('#app')!)
}
void start()

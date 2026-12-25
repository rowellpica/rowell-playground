import type { State } from '../types'
import { lang, t as tr } from '../i18n'
import { ENDING_IDS, type EndingId } from '../story/case'
import { caseOf, rank as rankOf } from '../story/cases'
import { badge } from '../art/people'
import { h, $ } from './dom'

const img = (svg: string) => new Promise<HTMLImageElement>((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = x; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg width="300" height="300" ').replace('>', '><style>.mouth-talk{visibility:hidden}text{font-family:Arial Black,Arial,sans-serif;font-weight:900}</style>')) })

/** A picture of the result, without giving the answer away. */
async function draw(s: State, id: EndingId) {
  const k = caseOf(s), E = k.endings[id], rank = rankOf(s), n = ENDING_IDS.indexOf(id) + 1
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d')!, W = 1080
  g.fillStyle = '#12665e'; g.fillRect(0, 0, W, 1350); g.fillStyle = '#0d4f4a'; for (let y = 0; y < 1350; y += 90) g.fillRect(0, y, W, 4)
  const cs = ['#e2476b', '#ffc531', '#23b0a0', '#5b8de0', '#f28a1c']; for (let i = 0; i < 14; i++) { g.fillStyle = cs[i % 5]; g.beginPath(); const x = i * 80 + 5, y = 24 + Math.sin(i / 13 * Math.PI) * 50; g.moveTo(x, y); g.lineTo(x + 70, y); g.lineTo(x + 35, y + 78); g.fill() }
  g.textAlign = 'center'; const text = (t: string, y: number, f: string, col: string) => { g.font = f; g.fillStyle = col; let k = 1; while (g.measureText(t).width > W - 120 && k > 0.4) { k -= 0.05; g.font = f.replace(/(\d+)px/, (_, p) => Math.round(+p * k) + 'px') } g.fillText(t, W / 2, y) }
  text('Sabi-Sabi Store', 270, '104px Shrikhand', '#ffc531')
  g.fillStyle = '#fff6e2'; g.beginPath(); g.roundRect(70, 330, W - 140, 800, 36); g.fill()
  text(tr(`Kaso ${k.no}: ${k.title}. Wakas ${n} ng 5`, `Case ${k.no}: ${tr(k.title)}. Ending ${n} of 5`), 415, '700 38px "Grandstander Variable"', '#8c5a52'); text(tr(E.title), 530, '110px Shrikhand', '#d2323c'); text(tr(rank.title), 630, '54px "Lilita One"', '#2b1522'); text(tr(rank.text), 690, '500 34px "Grandstander Variable"', '#5c3f48')
  text(tr('Pinaghinalaan ko bawat gabi', 'Who I suspected each night'), 780, '700 34px "Grandstander Variable"', '#8c5a52')
  const w = (W - 200) / Math.max(1, s.suspects.length)
  for (const [i, p] of s.suspects.entries()) { const x = 100 + w * i; if (p === 'none' || p === k.culprit) { // a star for the right guess, never the face: this picture must not spoil the answer
    g.font = '100px "Lilita One"'; g.fillStyle = p === k.culprit ? '#f0a51c' : '#c9a99a'; g.fillText(p === k.culprit ? '★' : '?', x + w / 2, 915) } else g.drawImage(await img(badge(p)), x + (w - 140) / 2, 805, 140, 140); g.font = '700 28px "Grandstander Variable"'; g.fillStyle = '#5c3f48'; g.fillText(tr(k.days[i].name).slice(0, 3), x + w / 2, 990) }
  text(tr(`Tsismis na ikinalat: ${s.rumors.length}   Eksaktong sukli: ${s.stats.perfect}`, `Gossip spread: ${s.rumors.length}   Exact change: ${s.stats.perfect}`), 1070, '600 36px "Grandstander Variable"', '#2b1522')
  text(tr('Sino ang nakakita? Sino ang nagsabi lang?', 'Who saw it? Who only heard it?'), 1235, '700 42px "Grandstander Variable"', '#fff6e2')
  return c
}
export async function shareCard(s: State, id: EndingId) {
  const k = caseOf(s), E = k.endings[id], rank = rankOf(s)
  await Promise.all(['100px Shrikhand', '50px "Lilita One"', '700 34px "Grandstander Variable"'].map(f => document.fonts.load(f)))
  const c = await draw(s, id), words = lang.now === 'fil' ? `Natapos ko ang Kaso ${k.no} ng Sabi-Sabi Store. Wakas: ${E.title}. Ako raw ay “${rank.title}.”` : `I finished Case ${k.no} of Sabi-Sabi Store. My ending: ${tr(E.title)}. Apparently I’m “${tr(rank.title)}.”`
  const native = (window as unknown as { sabiShare?: (b64: string, t: string) => Promise<void> }).sabiShare
  if (native) return native(c.toDataURL('image/png').split(',')[1], words).catch(() => {})
  const blob = await new Promise<Blob>(r => c.toBlob(b => r(b!), 'image/png')), file = new File([blob], 'sabi-sabi-store.png', { type: 'image/png' })
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file], text: words }).catch(() => {})
  const url = URL.createObjectURL(blob), el = h(`<div class="sheet small can-close"><div class="paper"><button class="x" aria-label="${tr('Isara', 'Close')}">✕</button><img src="${url}" alt="${tr('Larawan ng resulta mo', 'Picture of your result')}"><a class="big" download="sabi-sabi-store.png" href="${url}">${tr('I-save ang larawan', 'Save the picture')}</a></div></div>`)
  document.querySelector('#app')!.append(el); $('.x', el).onclick = () => { el.remove(); URL.revokeObjectURL(url) }
}

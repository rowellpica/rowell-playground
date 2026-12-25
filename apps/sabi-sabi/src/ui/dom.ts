export const $ = <T extends HTMLElement = HTMLElement>(q: string, root: ParentNode = document) => root.querySelector<T>(q)!
export const $$ = <T extends HTMLElement = HTMLElement>(q: string, root: ParentNode = document) => [...root.querySelectorAll<T>(q)]
export function h(html: string): HTMLElement { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild as HTMLElement }
export const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms * pace.k))
/** Tests set this to 0 so nothing waits. */
export const pace = { k: 1 }
const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
export const esc = (s: string) => s.replace(/[&<>"]/g, c => ESC[c]).replaceAll("'", '’')
export const peso = (n: number) => (n < 0 ? '−' : '') + '₱' + Math.abs(n).toLocaleString('en-PH')

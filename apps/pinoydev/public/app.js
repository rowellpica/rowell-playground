// Extras on top of plain pages: the site also works without this file.
document.documentElement.classList.add('js');
// Counts the visit on this site only. See "Your data" on the About page.
if (!navigator.webdriver && !location.pathname.startsWith('/admin')) fetch(`/hit?p=${encodeURIComponent(location.pathname)}`, { method: 'POST', keepalive: true }).catch(() => {});
const load = async (url, options) => { const r = await fetch(url, options); if (!r.ok) throw r; return new DOMParser().parseFromString(await r.text(), 'text/html'); };

// Voting without a page reload.
document.addEventListener('submit', async (e) => {
  const form = e.target, b = form.querySelector('.vote');
  if (!b) return;
  e.preventDefault();
  if (b.disabled) return;
  b.disabled = true;
  try {
    const path = new URL(form.action).pathname, page = await load(form.action, { method: 'POST' });
    const fresh = page.querySelector(`form[action="${path}"] .vote`);
    b.innerHTML = fresh.innerHTML; b.classList.remove('pop');
    for (const a of ['aria-pressed', 'aria-label']) b.setAttribute(a, fresh.getAttribute(a));
    if (b.getAttribute('aria-pressed') === 'true') { void b.offsetWidth; b.classList.add('pop'); }
    b.disabled = false; b.focus();
  } catch (err) { b.disabled = false; if (err.status === 429) alert('Too many votes for now. Try again later.'); else form.submit(); }
});

// The startup list updates as you type or sort.
const filters = document.querySelector('[data-live]');
if (filters) {
  let timer, turn = 0;
  const update = async () => {
    const mine = ++turn, url = new URL(filters.action), box = document.getElementById('results');
    for (const [k, v] of new FormData(filters)) if (v && !(k === 'sort' && v === 'votes')) url.searchParams.set(k, v);
    box.setAttribute('aria-busy', 'true');
    try {
      const page = await load(url);
      if (mine !== turn) return;
      for (const id of ['results', 'count']) document.getElementById(id).innerHTML = page.getElementById(id).innerHTML;
      history.replaceState(null, '', url);
    } catch { if (mine === turn) location = url; }
    if (mine === turn) box.removeAttribute('aria-busy');
  };
  filters.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(update, 200); });
  filters.addEventListener('submit', (e) => { e.preventDefault(); clearTimeout(timer); update(); });
}

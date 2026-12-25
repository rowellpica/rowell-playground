// Builds the site into dist/: node build.mjs
import { createHash } from 'node:crypto'
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
const SITE = 'https://games.pinoydev.net', MAIL = 'support@pinoydev.net', root = new URL('.', import.meta.url).pathname
const v = createHash('sha256').update(readFileSync(root + 'style.css')).digest('hex').slice(0, 8), mail = `<a href="mailto:${MAIL}">${MAIL}</a>`
const page = (path, title, desc, body, cls = '') => ({ path, html: `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${SITE}/static/sabi-banner.jpg">
<meta property="og:url" content="${SITE}${path}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#14665d">
<link rel="icon" href="/static/sabi-icon.png">
<link rel="preload" href="/static/grandstander.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/static/style.css?v=${v}">
</head>
<body class="${cls}">
<header><a class="logo" href="/">PinoyDev Games</a><nav aria-label="Main"><a href="/">Games</a><a href="/support/">Support</a><a href="/privacy/">Privacy</a></nav></header>
<main>
${body}
</main>
<footer><p>Questions? Write to ${mail}</p><p><a href="/sabi-sabi/">Sabi-Sabi Store</a> <a href="https://hunt.pinoydev.net/">Cozi Hunt</a> <a href="https://www.pinoydev.net/">PinoyDev</a></p></footer>
</body>
</html>
` })
const shots = [['1', 'The title screen with four cases to choose from'], ['2', 'Talking to a customer and choosing what to ask'], ['3', 'Filling an order from the store shelf'], ['4', 'Counting out the right change'], ['5', 'The notebook with the clues you have found'], ['6', 'Connecting two clues at night']]
const pages = [
  page('/', 'PinoyDev Games', 'Small, friendly games made in the Philippines. Help and privacy information for each one.', `<h1>Small games, made in the Philippines</h1>
<p class="lead">Pick a game to see what it is, get help, or read its privacy policy.</p>
<section class="game"><a href="/sabi-sabi/"><img src="/static/sabi-banner.webp" width="1024" height="500" alt="Sabi-Sabi Store: five neighbors smiling under the store sign"></a>
<div><h2>Sabi-Sabi Store</h2><p>Run a corner store, sell to the neighbors, and find out who did it. Coming soon to Android.</p><p class="links"><a class="btn" href="/sabi-sabi/">See the game</a><a href="/sabi-sabi/support/">Support</a><a href="/sabi-sabi/privacy/">Privacy policy</a></p></div></section>
<section class="game plain"><div><h2>Cozi Hunt</h2><p>Pick a hunter, grab a toy blaster, and be the last one standing. Play in your browser, online or alone.</p><p class="links"><a class="btn" href="https://hunt.pinoydev.net/">Play Cozi Hunt</a><a href="https://hunt.pinoydev.net/support.html">Support</a><a href="https://hunt.pinoydev.net/privacy.html">Privacy policy</a></p></div></section>`),
  page('/sabi-sabi/', 'Sabi-Sabi Store: a corner store mystery game', 'Run a corner store in the Philippines. Sell, give change, ask questions, and find out who did it. In English and Filipino.', `<img class="banner" src="/static/sabi-banner.webp" width="1024" height="500" alt="Sabi-Sabi Store: five neighbors smiling under the store sign">
<h1>Who saw it? Who only heard it?</h1>
<p class="lead">The fiesta money is gone, and the whole street says your Lola took it. Run her corner store for the week, listen to every customer, and work out the truth.</p>
<p class="soon">Coming soon to Android</p>
<ul class="shots" aria-label="Pictures from the game" tabindex="0">${shots.map(([n, a]) => `<li><img src="/static/sabi-${n}.webp" width="540" height="960" alt="${a}"${n > 2 ? ' loading="lazy"' : ''}></li>`).join('')}</ul>
<h2>What you do</h2>
<ul><li><b>Run the store.</b> Fill each order, give the right change, and restock every night.</li><li><b>Ask around.</b> You only get a few questions per person, so choose well.</li><li><b>Connect the clues.</b> At night, match the ones that belong together.</li><li><b>Decide who to tell.</b> Each of the four cases can end in five ways.</li></ul>
<h2>Good to know</h2>
<ul><li>Play in English or Filipino.</li><li>It works without the internet.</li><li>No ads, no accounts, and nothing to buy.</li><li>Made for players aged 13 and over.</li></ul>
<p class="links"><a class="btn" href="/sabi-sabi/support/">Get help</a><a href="/sabi-sabi/privacy/">Privacy policy</a></p>`),
  page('/sabi-sabi/privacy/', 'Privacy policy: Sabi-Sabi Store', 'Sabi-Sabi Store does not collect or send any information about you.', `<h1>Privacy policy: Sabi-Sabi Store</h1>
<p class="fine">Last updated: December 25, 2026</p>
<p>This privacy policy is for the mobile game Sabi-Sabi Store (<code>com.sabisabi.store</code>), published by PinoyDev Games.</p>
<p class="key"><b>In short:</b> the game does not collect, send, share or sell any information about you.</p>
<h2>What we collect</h2><p>Nothing. The game has no ads, no accounts, no analytics and no tracking. It works without the internet.</p>
<h2>What stays on your device</h2><p>The name you type, your settings and your saved games are kept only on your device, in the app’s private storage. Other apps can’t read them. Your phone may include them in its own backup, such as Google’s Android backup. That backup belongs to your account, and we can’t see it.</p>
<h2>Sharing your result</h2><p>We share nothing with anyone. If you tap Share, the game makes a picture of your result, which can include the name you typed. You choose where it goes.</p>
<h2>How long it is kept, and how to delete it</h2><p>We hold no information about you, so there is nothing for us to keep or delete. To delete what is on your device, remove the app, or clear its storage in your phone’s settings. A copy may remain in your phone’s own backup until you delete that too.</p>
<h2>Children</h2><p>The game is made for players aged 13 and over. It collects no information from anyone, of any age.</p>
<h2>If you email us</h2><p>We see your email address and what you write. We use them only to answer you, and delete them if you ask.</p>
<h2>This website</h2><p>These pages use no cookies and don’t track visitors.</p>
<h2>Changes</h2><p>If this policy changes, the new version will be on this page with a new date.</p>
<h2>Contact</h2><p>PinoyDev Games, ${mail}</p>`, 'text'),
  page('/sabi-sabi/support/', 'Support: Sabi-Sabi Store', 'Help with Sabi-Sabi Store: saved games, language, sound, deleting your data, and how to reach us.', `<h1>Help with Sabi-Sabi Store</h1>
<p class="key">Something wrong, or an idea for the game? Write to ${mail}. Tell us which phone you use and what happened. A screenshot helps.</p>
<h2>How do I change the language?</h2><p>Use the English and Filipino buttons on the title screen. During a game, tap the ≡ button, then Language.</p>
<h2>How is my game saved?</h2><p>The game saves itself with every new customer. Each case keeps its own saved game, so you can start another one without losing your place. Choose a case on the title screen and tap Continue.</p>
<h2>Will an update erase my progress?</h2><p>No. Your saved games stay when the app updates. Removing the app does erase them, unless your phone restores them from its own backup.</p>
<h2>How do I start a case again?</h2><p>Choose the case on the title screen and tap Restart. The game asks first. Endings you have already found are kept.</p>
<h2>What do I do when something is sold out?</h2><p>You can run to the mini-mart, which costs more, or tell the customer you’ve run out. Buy enough stock each night so it doesn’t happen.</p>
<h2>How do I turn off the sound or make the talking faster?</h2><p>Tap the ≡ button. Sound, music and talking speed are all there.</p>
<h2 id="delete">How do I delete my data?</h2><p>Everything is on your phone and we have no copy. Remove the app, or open your phone’s settings, find Sabi-Sabi Store under Apps, and clear its storage.</p>
<p class="links"><a href="/sabi-sabi/privacy/">Read the privacy policy</a></p>`, 'text'),
  page('/support/', 'Support: PinoyDev Games', 'Get help with a PinoyDev game.', `<h1>Which game do you need help with?</h1>
<ul class="pick"><li><a href="/sabi-sabi/support/">Sabi-Sabi Store</a></li><li><a href="https://hunt.pinoydev.net/support.html">Cozi Hunt</a></li></ul>
<p>Not sure? Write to ${mail}.</p>`, 'text'),
  page('/privacy/', 'Privacy: PinoyDev Games', 'The privacy policy of each PinoyDev game.', `<h1>Privacy</h1><p>Each game has its own privacy policy.</p>
<ul class="pick"><li><a href="/sabi-sabi/privacy/">Sabi-Sabi Store</a></li><li><a href="https://hunt.pinoydev.net/privacy.html">Cozi Hunt</a></li></ul>
<p>This website uses no cookies and doesn’t track visitors.</p>`, 'text'),
]
rmSync(root + 'dist', { recursive: true, force: true }); cpSync(root + 'static', root + 'dist/static', { recursive: true }); cpSync(root + 'style.css', root + 'dist/static/style.css')
for (const p of pages) { mkdirSync(root + 'dist' + p.path, { recursive: true }); writeFileSync(`${root}dist${p.path}index.html`, p.html) }
writeFileSync(root + 'dist/404.html', page('/', 'Page not found', 'This page does not exist.', '<h1>That page isn’t here</h1><p><a class="btn" href="/">See all games</a></p>', 'text').html.replace(/<link rel="canonical".*\n/, '<meta name="robots" content="noindex">\n'))
writeFileSync(root + 'dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`)
writeFileSync(root + 'dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `  <url><loc>${SITE}${p.path}</loc></url>`).join('\n')}\n</urlset>\n`)
console.log(pages.length + ' pages in dist/')

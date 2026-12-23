// One small page per highlight. A chat reads its title and picture from here, and a
// friend can read the whole story at once, before the 3D city downloads.
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { readCards } from './cards.mjs'
import { storyYear } from '../src/cityCards.js'
import { licenseLink } from '../src/photoLicense.js'

const host = (link) => new URL(link).hostname.replace(/^www\./, '')
const out = (e, href, text) => `<a href="${e(href)}" target="_blank" rel="noopener noreferrer">${e(text)}</a>`
function photo(e, { id, photo: q }) {
  if (!q) return ''
  const license = licenseLink(q.license)
  return `  <figure>
    <img src="../../photos/${id}.jpg" width="${q.size[0]}" height="${q.size[1]}" alt="${e(q.about)}" loading="lazy">
    <figcaption>${e(q.about)}. Photo: ${out(e, q.link, q.by)}, ${license ? out(e, license, q.license) : e(q.license)}</figcaption>
  </figure>
`
}

export function cardPage(card, { address, escape, cover, total, counts }) {
  const e = escape
  const about = [card.place, card.when].join(' · ')
  const base = address && new URL('cards/' + card.id + '/', address).href
  // Chats need full addresses, so the picture tag waits for the public link.
  const social = address
    ? `<link rel="canonical" href="${e(base)}">
<meta property="og:url" content="${e(base)}">
<meta property="og:image" content="${e(new URL(cover ? 'cover.jpg' : '../../cover.jpg', base).href)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${e(card.title + '. ' + about)}">
<meta name="twitter:card" content="summary_large_image">`
    : ''
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#101c2a">
<title>${e(card.title)} · Barev, Yerevan!</title>
<meta name="description" content="${e(card.text)}">
<meta property="og:site_name" content="Barev, Yerevan!">
<meta property="og:type" content="article">
<meta property="og:title" content="${e(card.title)}">
<meta property="og:description" content="${e(card.text)}">
${social}
<link rel="icon" href="../../sun.svg">
<link rel="stylesheet" href="../card.css">
<script src="../../phone.js" defer></script>${counts ? '\n<script type="module" src="../../visits.js"></script>' : ''}
</head>
<body>
<header><a href="../../"><img src="../../sun.svg" alt="" width="34" height="27"> Barev, Yerevan!</a></header>
<main>
${
  // The saved picture already has the title on it.
  cover
    ? `  <h1><img src="cover.jpg" width="1200" height="630" alt="${e(card.title)}"></h1>`
    : `  <img class="view" src="../../cover.jpg" width="1200" height="630" alt="">\n  <h1>${e(card.title)}</h1>`
}
  <p class="kicker">${storyYear} highlight · Yerevan</p>
  <p class="when">${e(about)}</p>
  <p class="story">${e(card.text)}</p>
  <p class="links"><a class="go" href="../../play.html?start=card&amp;card=${card.id}">Stand on this spot in the game</a>
  <a class="explore" href="${e(card.sources[0])}" target="_blank" rel="noopener noreferrer">Explore more ↗</a></p>
  <p class="source">Explore more at ${e(host(card.sources[0]))}${card.language ? e(`, in ${card.language}`) : ''}${card.sources.slice(1).map((s) => ', or ' + out(e, s, host(s))).join('')}</p>
${photo(e, card)}  <p class="more">The ${storyYear} highlights are hidden around a 3D Yerevan, ${total} in all, each where it happened. Best on desktop.</p>
</main>
<footer><a href="../../credits.html">Credits</a> <a href="https://www.openstreetmap.org/copyright" rel="noopener noreferrer">Map data © OpenStreetMap contributors</a></footer>
</body>
</html>
`
}

export async function cardPages(dir, address, escape, counts) {
  const cards = readCards()
  copyFileSync('web/card.css', dir + 'cards/card.css')
  for (const card of cards) {
    const picture = 'web/cards/' + card.id + '.jpg'
    const cover = existsSync(picture)
    mkdirSync(dir + 'cards/' + card.id, { recursive: true })
    if (cover) copyFileSync(picture, dir + 'cards/' + card.id + '/cover.jpg')
    writeFileSync(dir + 'cards/' + card.id + '/index.html', cardPage(card, { address, escape, cover, total: cards.length, counts }))
  }
  return cards.length
}

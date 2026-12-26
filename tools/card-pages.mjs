// One small page per highlight. A chat reads its title and picture from here, and a
// friend can read the whole story at once, before the 3D city downloads. One more page
// lists them all, so people and search engines can find each one without the game.
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'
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

const months = 'January February March April May June July August September October November December'.split(' ')
const name = 'Barev, Yerevan!'
const all = `${storyYear} highlights`
// "3–4 May 2026" is 2026-05-03/2026-05-04, "May 2026" is 2026-05, and "Summer 2026" is only the year.
export function isoDate(when) {
  const [, from, to, month] = /^(?:(\d+)(?:–(\d+))? )?([A-Z][a-z]+) \d{4}$/.exec(when) || []
  const n = months.indexOf(month) + 1
  if (!n) return String(storyYear)
  const day = (d) => [storyYear, n, d].filter(Boolean).map((v) => String(v).padStart(2, '0')).join('-')
  return to ? day(from) + '/' + day(to) : day(from)
}
// The stories closest to this one, by its spot in the city.
export function nearby(card, cards, count = 3) {
  const far = (q) => Math.hypot(q.at[0] - card.at[0], q.at[1] - card.at[1])
  return cards
    .filter((q) => q.id !== card.id)
    .sort((a, b) => far(a) - far(b) || (a.id < b.id ? -1 : 1))
    .slice(0, count)
}
// The same facts for machines. "<" is written so that no word can end the script.
const facts = (graph) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c')}</script>\n`
const trail = (steps) => ({
  '@type': 'BreadcrumbList',
  itemListElement: steps.map(([title, item], i) => ({ '@type': 'ListItem', position: i + 1, name: title, item })),
})

export function cardPage(card, { address, escape, cover, total, counts, near = [] }) {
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
  const list = address && new URL('cards/', address).href
  const data = address
    ? facts([
        {
          '@type': 'Article',
          '@id': base + '#story',
          url: base,
          mainEntityOfPage: base,
          headline: card.title,
          description: card.text,
          image: new URL(cover ? 'cover.jpg' : '../../cover.jpg', base).href,
          inLanguage: 'en',
          temporalCoverage: isoDate(card.when),
          contentLocation: { '@type': 'Place', name: card.place, address: { '@type': 'PostalAddress', addressCountry: 'AM' } },
          citation: card.sources,
          author: { '@type': 'Organization', name, url: address },
          isPartOf: { '@type': 'CollectionPage', name: all, url: list },
          isAccessibleForFree: true,
        },
        trail([
          [name, address],
          [all, list],
          [card.title, base],
        ]),
      ])
    : ''
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#101c2a">
<title>${e(card.title)} · ${e(card.when)} · Barev, Yerevan!</title>
<meta name="description" content="${e(card.text)}">
<meta property="og:site_name" content="Barev, Yerevan!">
<meta property="og:type" content="article">
<meta property="og:title" content="${e(card.title)}">
<meta property="og:description" content="${e(card.text)}">
${social}
<link rel="icon" href="../../sun.svg">
<link rel="stylesheet" href="../card.css">
${data}<script src="../../phone.js" defer></script>${counts ? '\n<script type="module" src="../../visits.js"></script>' : ''}
</head>
<body>
<header><a href="../../"><img src="../../sun.svg" alt="" width="34" height="27"> Barev, Yerevan!</a> <a href="../">All ${storyYear} highlights</a></header>
<main>
${
  // The saved picture already has the title on it, so the words are for those who cannot see it.
  cover
    ? `  <h1><img src="cover.jpg" width="1200" height="630" alt=""><span class="unseen">${e(card.title)}</span></h1>`
    : `  <img class="view" src="../../cover.jpg" width="1200" height="630" alt="">\n  <h1>${e(card.title)}</h1>`
}
  <p class="kicker">${storyYear} highlight · Yerevan</p>
  <p class="when">${e(about)}</p>
  <p class="story">${e(card.text)}</p>
  <p class="links"><a class="go" href="../../play.html?start=card&amp;card=${card.id}">Stand on this spot in the game</a>
  <a class="explore" href="${e(card.sources[0])}" target="_blank" rel="noopener noreferrer">Explore more ↗</a></p>
  <p class="source">Explore more at ${e(host(card.sources[0]))}${card.language ? e(`, in ${card.language}`) : ''}${card.sources.slice(1).map((s) => ', or ' + out(e, s, host(s))).join('')}</p>
${photo(e, card)}  <p class="more">The ${storyYear} highlights are hidden around a 3D Yerevan, ${total} in all, each where it happened. Best on desktop.</p>
${near.length ? `  <nav class="near" aria-labelledby="near">
    <h2 id="near">Nearby in the city</h2>
    <ul>${near.map((q) => `<li><a href="../${q.id}/">${e(q.title)}</a> <span>${e(q.place)}, ${e(q.when)}</span></li>`).join('')}</ul>
    <a class="all" href="../">All ${total} highlights</a>
  </nav>
` : ''}</main>
<footer><a href="../../credits.html">Credits</a> <a href="https://www.openstreetmap.org/copyright" rel="noopener noreferrer">Map data © OpenStreetMap contributors</a></footer>
</body>
</html>
`
}

// Every story of the year on one page, month by month.
export function listPage(cards, { address, escape, counts, covers = new Set() }) {
  const e = escape
  const base = address && new URL('cards/', address).href
  const title = `Yerevan in ${storyYear}: ${cards.length} true stories`
  const about = `${cards.length} short true stories from Yerevan and Armenia in ${storyYear}, month by month, each with its source. Read them here or find them in a free 3D Yerevan.`
  const days = (q) => isoDate(q.when).split('/')[0]
  const groups = [...months.map((m, i) => [m, `${storyYear}-${String(i + 1).padStart(2, '0')}`]), ['All year', String(storyYear)]]
    .map(([label, key]) => [
      label,
      cards
        .filter((q) => days(q).slice(0, 7) === key)
        // A story that has only its month comes after those with a day.
        .sort((a, b) => (days(a).padEnd(10, '~') < days(b).padEnd(10, '~') ? -1 : 1)),
    ])
    .filter(([, some]) => some.length)
  const ordered = groups.flatMap(([, some]) => some)
  const social = address
    ? `<link rel="canonical" href="${e(base)}">
<meta property="og:url" content="${e(base)}">
<meta property="og:image" content="${e(new URL('cover.jpg', address).href)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A player in a red jacket looking across Yerevan to Mount Ararat.">
<meta name="twitter:card" content="summary_large_image">
${facts([
  {
    '@type': 'CollectionPage',
    '@id': base,
    url: base,
    name: title,
    description: about,
    inLanguage: 'en',
    temporalCoverage: String(storyYear),
    about: { '@type': 'City', name: 'Yerevan', sameAs: 'https://en.wikipedia.org/wiki/Yerevan' },
    isPartOf: { '@type': 'WebSite', name, url: address },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: ordered.length,
      itemListElement: ordered.map((q, i) => ({ '@type': 'ListItem', position: i + 1, name: q.title, url: new URL(q.id + '/', base).href })),
    },
  },
  trail([
    [name, address],
    [all, base],
  ]),
])}`
    : ''
  let shown = 0
  const story = (q) => {
    const picture = covers.has(q.id)
    // The first row is on the screen at once, the rest loads on the way down.
    const lazy = picture && ++shown > 3 ? ' loading="lazy"' : ''
    return `      <li><a href="${q.id}/">
        <h3>${picture ? `<img src="${q.id}/small.webp" width="600" height="315" alt=""${lazy}><span class="unseen">${e(q.title)}</span>` : e(q.title)}</h3>
        <p class="unseen">${e(q.place)} · ${e(q.when)}</p>
        <p>${e(q.text)}</p>
      </a></li>`
  }
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#101c2a">
<title>${e(title)} · Barev, Yerevan!</title>
<meta name="description" content="${e(about)}">
<meta property="og:site_name" content="Barev, Yerevan!">
<meta property="og:type" content="website">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(about)}">
${social}<link rel="icon" href="../sun.svg">
<link rel="stylesheet" href="card.css">
<script src="../phone.js" defer></script>${counts ? '\n<script type="module" src="../visits.js"></script>' : ''}
</head>
<body class="list">
<header><a href="../"><img src="../sun.svg" alt="" width="34" height="27"> Barev, Yerevan!</a></header>
<main>
  <h1>Yerevan in ${storyYear}</h1>
  <p class="story">${cards.length} true stories from the year, each with its source. In the game they are hidden around a 3D Yerevan, on the spot where they happened.</p>
  <p class="links"><a class="go" href="../play.html?start=card">Find them in the game</a></p>
${groups
  .map(
    ([label, some]) => `  <section aria-labelledby="${label.toLowerCase().replace(' ', '-')}">
    <h2 id="${label.toLowerCase().replace(' ', '-')}">${label}</h2>
    <ul class="grid">
${some.map(story).join('\n')}
    </ul>
  </section>`,
  )
  .join('\n')}
</main>
<footer><a href="../credits.html">Credits</a> <a href="https://www.openstreetmap.org/copyright" rel="noopener noreferrer">Map data © OpenStreetMap contributors</a></footer>
</body>
</html>
`
}

export async function cardPages(dir, address, escape, counts) {
  const cards = readCards()
  const covers = new Set(cards.map((q) => q.id).filter((id) => existsSync('web/cards/' + id + '.jpg')))
  mkdirSync(dir + 'cards', { recursive: true })
  copyFileSync('web/card.css', dir + 'cards/card.css')
  for (const card of cards) {
    const picture = 'web/cards/' + card.id + '.jpg'
    const cover = covers.has(card.id)
    mkdirSync(dir + 'cards/' + card.id, { recursive: true })
    if (cover) {
      copyFileSync(picture, dir + 'cards/' + card.id + '/cover.jpg')
      await sharp(picture).resize(600, 315).webp({ quality: 78, effort: 5 }).toFile(dir + 'cards/' + card.id + '/small.webp')
    }
    writeFileSync(dir + 'cards/' + card.id + '/index.html', cardPage(card, { address, escape, cover, total: cards.length, counts, near: nearby(card, cards) }))
  }
  writeFileSync(dir + 'cards/index.html', listPage(cards, { address, escape, counts, covers }))
  return cards.length
}

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { cardBook, cardDots, cardStops, loadStory, nearestHidden, readStory, stories, storyLink, storyYear } from '../src/cityCards.js'
import { city } from '../src/cityWishes.js'
import { isFree, licenseLink } from '../src/photoLicense.js'
import { placeCards } from '../src/wishShelf.js'
import { makeNetwork } from '../src/streets.js'
import { check, pinList, readCards } from '../tools/cards.mjs'
import { cardPage, isoDate, listPage, nearby } from '../tools/card-pages.mjs'
import data from '../public/map/kentron.json' with { type: 'json' }

const cards = readCards()
const escape = (v) => v.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
function memory(value) {
  const kept = new Map(value === undefined ? [] : [['yerevan.cards.v1', value]])
  return { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), kept }
}

test('Every card has a title, place, date, short story and a source', () => {
  assert.ok(cards.length)
  for (const { id, ...q } of cards) assert.deepEqual(check(id, q), [], id)
  assert.equal(new Set(cards.map((q) => q.title)).size, cards.length)
})

test('Every highlight happened this year', () => {
  for (const q of cards) assert.ok(q.when.endsWith(String(storyYear)), q.id)
  const { id, ...q } = cards[0]
  assert.ok(check(id, { ...q, when: '1963' }).length)
})

test('A photo needs a free licence, its author and its own page', () => {
  const { id, photo, ...q } = cards.find((q) => q.photo) || cards[0]
  if (photo) assert.deepEqual(check(id, { ...q, photo }), [])
  for (const wrong of [{ license: 'All rights reserved' }, { license: 'CC BY-NC 4.0' }, { by: '' }, { link: 'https://example.org/x.jpg' }, { size: [0, 1] }, { extra: 1 }])
    assert.ok(check(id, { ...q, photo: { about: 'The Opera', by: 'A', license: 'CC BY 4.0', link: 'https://commons.wikimedia.org/wiki/File:X.jpg', size: [1200, 800], ...photo, ...wrong } }).length, JSON.stringify(wrong))
  assert.equal(licenseLink('CC BY-SA 4.0'), 'https://creativecommons.org/licenses/by-sa/4.0/')
  assert.equal(licenseLink('Public domain'), '')
  assert.ok(isFree('CC0') && !isFree('CC BY-ND 4.0') && !isFree(undefined))
})

test('A picture from a publisher keeps its credit and address, and a video its channel', () => {
  const { id, press, video, ...q } = cards.find((q) => q.press && q.video)
  assert.deepEqual(check(id, { ...q, press, video }), [])
  for (const wrong of [{ src: 'http://example.org/x.jpg' }, { link: '' }, { by: '' }, { about: 'The hall in 2019' }, { size: [0, 1] }, { extra: 1 }])
    assert.ok(check(id, { ...q, press: { ...press, ...wrong } }).length, JSON.stringify(wrong))
  for (const wrong of [{ id: 'short' }, { by: '' }, { play: 'x'.repeat(25) }, { extra: 1 }])
    assert.ok(check(id, { ...q, press, video: { ...video, ...wrong } }).length, JSON.stringify(wrong))
  assert.ok(check(id, { ...q, video }).length, 'a video without a picture')
  assert.ok(check(id, { ...q, press, photo: {} }).length, 'both kinds of picture')
})

test('The list of spots matches the cards and carries no words from them', () => {
  const list = readFileSync(new URL('../src/cardPins.json', import.meta.url), 'utf8')
  assert.equal(list, pinList(cards), 'Run npm run cards')
  for (const q of cards) assert.ok(!list.includes(q.title))
})

test('Every card stands in the open near a street, apart from the others', () => {
  const streets = makeNetwork(data)
  for (const q of stories) {
    const { x, z } = q.spot
    assert.ok(streets.contains(x, z), q.id + ' is outside the map')
    assert.ok(!streets.solid(x, z, 1), q.id + ' is inside a building')
    assert.ok(streets.nearest(x, z).d < 100, q.id + ' is far from any street')
    for (const o of stories)
      assert.ok(o === q || Math.hypot(o.spot.x - x, o.spot.z - z) > 8, q.id + ' is on top of ' + o.id)
  }
})

test('A story downloads once, when it is opened, and a failed download can be tried again', async () => {
  const [{ id }] = stories
  let asked = []
  const bad = () => (asked.push('bad'), Promise.resolve({ ok: false }))
  await assert.rejects(loadStory(id, bad))
  const good = (path) => (asked.push(path), Promise.resolve({ ok: true, json: async () => cards.find((q) => q.id === id) }))
  const story = await loadStory(id, good)
  assert.equal((await loadStory(id, good)).title, story.title)
  assert.deepEqual(asked, ['bad', 'cards/' + id + '.json'])
  assert.equal(story.from, 'story')
  assert.ok(Number.isFinite(story.spot.yaw))
})

test('Found cards are remembered, and damaged or blocked storage never stops the game', () => {
  const store = memory()
  const book = cardBook(store)
  assert.equal(book.add('a', 'Title', 'Opera'), true)
  assert.equal(book.add('a', 'Title', 'Opera'), false)
  const later = cardBook(store)
  assert.ok(later.has('a') && !later.has('b'))
  assert.deepEqual(later.get('a'), { title: 'Title', place: 'Opera' })
  assert.equal(later.count([{ id: 'a' }, { id: 'b' }]), 1)
  for (const bad of ['{', 'null', '{"a":1}', '[null,5,[],[7],[""]]']) assert.equal(cardBook(memory(bad)).count([{ id: '' }, { id: 7 }]), 0, bad)
  const blocked = { getItem: () => { throw new Error('blocked') }, setItem: () => { throw new Error('full') } }
  const open = cardBook(blocked)
  assert.ok(open.add('a') && open.has('a'))
})

test('The hunt always leads to the nearest card you have not opened, and ends', () => {
  const book = cardBook(memory())
  let p = { x: -6000, z: 3000 },
    n = 0
  for (let next; (next = nearestHidden(stories, book, p)); n++) {
    for (const q of stories)
      assert.ok(book.has(q.id) || Math.hypot(q.spot.x - p.x, q.spot.z - p.z) >= next.distance - 1e-9)
    book.add(next.card.id)
    p = next.card.spot
  }
  assert.equal(n, stories.length)
})

test('The map offers one hidden card at a time and never names it', () => {
  const stops = cardStops({ x: -6000, z: 3000 })
  assert.equal(stops[0].name, 'Nearest hidden highlight')
  assert.ok(stops.slice(1).every((q) => !cards.some((c) => c.title === q.name)))
  assert.equal(cardDots().length, stories.length + city.all().length)
})

test('A link opens the same card on the site and while developing', () => {
  const { id } = stories[0]
  assert.equal(storyLink('https://example.org/yerevan/play.html?start=lavash#x', id), `https://example.org/yerevan/cards/${id}/`)
  const dev = new URL(storyLink('http://localhost:5173/?start=wish&at=1,2,3,4#wish=x', id))
  assert.equal(readStory(dev.search).id, id)
  assert.equal(dev.hash, '')
  assert.equal(readStory('?start=card&card=nope'), null)
  assert.equal(readStory('?start=wish&card=' + id), null)
})

test('Each shared page has its own title, picture and way into the game', () => {
  const card = { ...cards[0], title: 'A "quoted" <title>' }
  const html = cardPage(card, { address: 'https://example.org/yerevan/', escape, cover: true, total: 5 })
  assert.ok(html.includes(`<meta property="og:image" content="https://example.org/yerevan/cards/${card.id}/cover.jpg">`))
  assert.ok(html.includes('og:title" content="A &quot;quoted&quot; &lt;title&gt;"'))
  assert.ok(html.includes(`href="../../play.html?start=card&amp;card=${card.id}"`))
  assert.ok(!html.includes('<title>A "quoted"'))
  // Without a public address there is no full link to give to a chat.
  assert.ok(!cardPage(card, { address: '', escape, cover: true, total: 5 }).includes('og:image'))
})

test('Cards sharing one view still get separate stars', () => {
  const same = [1, 2, 3].map((id) => ({ id, spot: { x: 0, z: 0, yaw: 0.4 } }))
  const placed = placeCards(same)
  assert.equal(new Set(placed.map((q) => q.x.toFixed(2))).size, 3)
})

test('A photo never names an older year under a 2026 highlight', () => {
  for (const q of cards) for (const year of q.photo?.about.match(/\b\d{4}\b/g) || []) assert.equal(year, '2026', q.id)
  const { id, ...q } = cards.find((q) => q.photo)
  const about = (words) => check(id, { ...q, photo: { ...q.photo, about: words } })
  assert.deepEqual(about('The Opera, March 2026'), [])
  assert.deepEqual(about('The Opera in 2019'), ['photo about must not name another year'])
})

const facts = (html) => JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph']

test('Dates on the highlights are readable for machines', () => {
  assert.equal(isoDate('3 April 2026'), '2026-04-03')
  assert.equal(isoDate('9–10 October 2026'), '2026-10-09/2026-10-10')
  assert.equal(isoDate('February 2026'), '2026-02')
  assert.equal(isoDate('Summer 2026'), '2026')
  assert.equal(isoDate('2026'), '2026')
})

test('A card page tells machines the same as people, and no word can end the script', () => {
  const card = { ...cards[0], title: 'A </script> title' }
  const html = cardPage(card, { address: 'https://example.org/yerevan/', escape, cover: true, total: 5 })
  const [story, trail] = facts(html)
  assert.equal(story.headline, card.title)
  assert.equal(story.description, card.text)
  assert.equal(story.url, `https://example.org/yerevan/cards/${card.id}/`)
  assert.deepEqual(story.citation, card.sources)
  assert.deepEqual(trail.itemListElement.map((q) => q.item), ['https://example.org/yerevan/', 'https://example.org/yerevan/cards/', story.url])
  // The title is also in words, not only on the picture.
  assert.ok(html.includes('<span class="unseen">A &lt;/script&gt; title</span></h1>'))
  assert.ok(!cardPage(card, { address: '', escape, cover: true, total: 5 }).includes('ld+json'))
})

test('Each card page leads to the nearest ones and to the list', () => {
  for (const card of cards) {
    const near = nearby(card, cards)
    assert.equal(near.length, 3)
    assert.ok(!near.includes(card))
    const html = cardPage(card, { address: '', escape, cover: true, total: cards.length, near })
    for (const q of near) assert.ok(html.includes(`href="../${q.id}/"`))
    assert.ok(html.includes('href="../"'))
  }
})

test('The list has every highlight once, in the order of the year', () => {
  const html = listPage(cards, { address: 'https://example.org/yerevan/', escape, covers: new Set([cards[0].id]) })
  for (const q of cards) {
    assert.equal(html.split(`<li><a href="${q.id}/">`).length, 2, q.id)
    assert.ok(html.includes(escape(q.text)), q.id)
  }
  const [page] = facts(html)
  assert.equal(page.mainEntity.itemListElement.length, cards.length)
  const found = [...html.matchAll(/<h2 id="[^"]+">([^<]+)</g)].map((q) => q[1])
  const months = 'January February March April May June July August September October November December'.split(' ')
  assert.deepEqual(found, [...months, 'All year'].filter((m) => found.includes(m)))
  assert.ok(!html.includes('visits.js'))
})

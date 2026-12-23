import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { messageLink, packWords, placeLimit, readWish, readWords, tidy, wishLimit, wishLink, wrap } from '../src/wishLink.js'

const spot = { x: -6207.04, z: 3815.27, yaw: 0.6, pitch: 0.1 }
const open = (href) => {
  const url = new URL(href)
  return { url, link: readWish(url.search, url.hash) }
}

test('A wish link brings back the spot, the view, and the words', () => {
  const wish = 'Ավելի շատ ծառեր 🌳 & 100% clean air?'
  const { url, link } = open(wishLink('https://example.org/yerevan/play.html?start=lavash#old', { id: 'w_abcdefghij', spot, name: 'Անի & Mom', place: 'Կասկադ #1', wish }))
  assert.equal(link.wish, wish)
  assert.equal(link.place, 'Կասկադ #1')
  assert.equal(link.name, 'Անի & Mom')
  assert.equal(link.id, 'w_abcdefghij')
  assert.ok(Math.hypot(link.spot.x - spot.x, link.spot.z - spot.z) < 0.1)
  assert.ok(Math.abs(link.spot.yaw - spot.yaw) < 0.002 && Math.abs(link.spot.pitch - spot.pitch) < 0.002)
  assert.equal(link.spot.y, undefined)
  // The front page has the preview image. The words stay out of the request.
  assert.equal(url.pathname, '/yerevan/')
  assert.equal(url.search, '?start=wish&at=-6207,3815.3,34.4,5.7')
})

test('The front page forwards a wish to the game with its words', () => {
  const html = readFileSync(new URL('../web/index.html', import.meta.url), 'utf8')
  assert.ok(html.includes("const game='./play.html'+location.search+location.hash"))
  // On a phone the note comes first. If it cannot load, the link still works.
  assert.ok(html.includes("has('start')&&!window.phoneNote?.hold(game))location.replace(game)"))
})

test('Several turns of the camera still give a short angle, and upper levels keep their height', () => {
  const { link } = open(wishLink('https://example.org/', { spot: { ...spot, yaw: 0.6 + Math.PI * 14, y: 41.26 }, place: '', wish: 'x' }))
  assert.ok(Math.abs(link.spot.yaw - 0.6) < 0.002)
  assert.equal(link.spot.y, 41.3)
})

test('Edited links cannot supply a broken position or hidden text', () => {
  for (const at of ['', '1,2,3', '1,2,3,4,5,6', 'NaN,2,3,4', '1e9,2,3,4', 'Infinity,0,0,0', '1,,3,4', '123456,0,0,0'])
    assert.equal(readWish('?start=wish&at=' + at).spot, null, at)
  assert.equal(readWish('?start=lavash&at=1,2,3,4'), null)
  const { spot: far } = readWish('?start=wish&at=1,2,3,900,99999')
  assert.ok(far.pitch <= 0.72 && far.y <= 300)
  const words = new URLSearchParams({ place: 'a\u202Eb\n\u0000c', wish: 'z'.repeat(900) })
  const link = readWish('?start=wish', '#' + words)
  assert.equal(link.place, 'a b c')
  assert.equal(link.wish.length, wishLimit)
})

test('A wish can be left open, without a name', () => {
  const { url, link } = open(wishLink('https://example.org/', { id: 'not-an-id', spot, name: '  ', place: 'Cascade', wish: 'Peace' }))
  assert.equal(link.name, '')
  assert.equal(link.id, '')
  assert.ok(!/name=|id=/.test(url.hash))
})

test('Limits keep whole emoji characters and never leave a half that breaks the link', () => {
  assert.equal(tidy('👨‍👩‍👧 home', 40), '👨‍👩‍👧 home')
  const cut = tidy('🌳'.repeat(200), placeLimit)
  assert.equal(cut, '🌳'.repeat(placeLimit))
  assert.doesNotThrow(() => wishLink('https://example.org/', { spot, place: cut, wish: 'half \ud83c' }))
})

test('Wrapping keeps every word in order', () => {
  const line = 'I want every street in Yerevan to have shade in July'
  const rows = wrap((s) => s.length, line, 16)
  assert.equal(rows.join(' '), line)
  assert.ok(rows.every((r) => r.length <= 16))
  assert.deepEqual(wrap((s) => s.length, 'Supercalifragilistic', 5), ['Supercalifragilistic'])
})

test('A link with Armenian words stays short enough for a chat', () => {
  const words = { place: 'Vardan Mamikonyan statue', name: 'Mher, Yerevan', wish: 'փոքր ժամանակ ուզում էի էս ձին տուն տանել, պապաս ասեց վերելակ չի մտնի )))' }
  const { url, link } = open(wishLink('https://example.org/', { id: 'w_abcdefghij', spot, ...words }))
  assert.deepEqual([link.wish, link.place, link.name, link.id], [words.wish, words.place, words.name, 'w_abcdefghij'])
  assert.ok(url.href.length < 260, String(url.href.length))
  assert.match(url.hash, /^#m=[\w-]+$/)
})

test('Any letters survive the short link, and a damaged one reads as empty', () => {
  for (const text of ['Barev 👨‍👩‍👧 ❤️ «Ողջույն» Привет, Ёжик ñ 你好', '', 'a', '\u0531\u0587\u058f']) assert.equal(readWords(packWords(text)), text)
  for (const bad of ['', '%', '<b>', 'a', '4P___w', 'x'.repeat(5000)]) assert.doesNotThrow(() => readWords(bad))
  assert.equal(readWords('4P___w'), '')
  const cut = readWish('?start=wish&at=1,2,3,4', '#m=4P___w')
  assert.deepEqual([cut.wish, cut.name, cut.id, cut.spot.x], ['', '', '', 1])
})

test('The page of a message has a short link, and one without its yes carries its words after the #', () => {
  const card = { id: 'w_r08o1sty97', wish: 'Ես քեզ սիրում եմ, Երևան', name: 'Ani, Gyumri', place: 'Opera', spot }
  assert.equal(messageLink('https://game.example/wishes', card, true), 'https://game.example/m/w_r08o1sty97')
  const url = new URL(messageLink('https://game.example/wishes', card))
  assert.equal(url.pathname + url.search, '/m/w_r08o1sty97')
  // The same words and spot as in the link that opens the game there.
  const sent = new URLSearchParams(url.hash.slice(1)),
    { link } = open(wishLink('https://game.example/', card))
  assert.deepEqual(readWish('?start=wish&at=' + sent.get('at'), '#m=' + sent.get('m')), link)
  assert.equal(link.wish, card.wish)
})

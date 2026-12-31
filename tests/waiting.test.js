import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { waitingRoom } from '../web/waiting.js'
import { linkedView, nearestView } from '../src/nearestView.js'
import { keepSpot, keptSpot } from '../src/sameSpot.js'
import { readSpot } from '../src/wishLink.js'
import pins from '../src/cardPins.json' with { type: 'json' }
import { each, slides } from '../web/slides.js'
import { comeEarly } from '../web/early.js'

function page() {
  const heard = {}, classes = () => {
    const on = new Set()
    return { add: (q) => on.add(q), has: (q) => on.has(q) }
  }
  const parts = {
    loading: { hidden: false, classList: classes(), style: { setProperty(key, value) { this[key] = value } } },
    bar: { hidden: false },
    firstView: { classList: classes() },
    said: { textContent: 'For whoever walks by next', append: (who) => (parts.said.name = who.textContent), addEventListener: (type, use) => (heard[type] = use) },
  }
  return { heard, parts, told: () => [parts.said.textContent, parts.said.name], document: { getElementById: (id) => parts[id], createElement: () => ({}) } }
}
const wishes = [{ wish: 'Can I have this car in green?', name: 'Garen, LA' }, { wish: 'I won at nardi!', name: 'Yura, Yerevan' }, { name: 'Nobody, Nowhere' }]
const summer = { 'yerevan.season.v2': 'summer' }
const memory = (kept = { ...summer }) => ({ getItem: (key) => kept[key] ?? null, setItem: (key, value) => (kept[key] = value) })
const own = (more) => ({ get: async () => new Response(JSON.stringify(wishes)), dice: () => 0.99, storage: memory(), wide: () => false, place: () => '', seen: () => false, ...more })

test('People who wait see the first view, and what others left in the city, another message every round', async () => {
  const q = page(), asked = []
  await waitingRoom(q.document, '/wishes', own({ get: async (url) => (asked.push(url), new Response(JSON.stringify(wishes))) }))
  assert.deepEqual(asked, ['/wishes/welcome'])
  assert.deepEqual(q.told(), ['“Can I have this car in green?”', 'Garen, LA'])
  q.heard.animationiteration()
  assert.deepEqual(q.told(), ['“I won at nardi!”', 'Yura, Yerevan'])
  q.heard.animationiteration()
  assert.equal(q.told()[1], 'Garen, LA', 'and around again')
  assert.equal(q.parts.firstView.src, './views/opening-tall.webp')
  assert.equal(q.parts.firstView.classList.has('here'), false, 'not before it is loaded')
  q.parts.firstView.onload()
  assert.equal(q.parts.firstView.classList.has('here'), true)
  // Nobody sees a line change while they read it.
  const reading = page()
  await waitingRoom(reading.document, '/wishes', own({ seen: () => true }))
  assert.equal(reading.told()[0], 'For whoever walks by next')
  reading.heard.animationiteration()
  assert.equal(reading.told()[1], 'Garen, LA')
})
test('Every visit begins with the next line, without waiting for a picture', () => {
  const storage = memory(), from = () => {
    const q = page()
    waitingRoom(q.document, '', own({ storage }))
    assert.equal(q.parts.loading.classList.has('slides'), true)
    return q.parts.loading.style['--from']
  }
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(from), ['0s', '-3.4s', '-6.8s', '-10.2s', '-13.6s', '0s'])
})
test('The lines keep moving while the page is busy, and are there in every language', () => {
  const css = readFileSync('web/load.css', 'utf8')
  const moves = [...css.matchAll(/@keyframes [^{]+\{((?:[^{}]*\{[^{}]*\})+)/g)].flatMap(([, rows]) => [...rows.matchAll(/\{([^}]*)\}/g)].flatMap(([, row]) => row.split(';').map((one) => one.split(':')[0].trim()).filter(Boolean)))
  assert.deepEqual([...new Set(moves)].sort(), ['animation-timing-function', 'opacity', 'transform'], 'browsers animate only these without the page')
  const all = (n) => +(n * each).toFixed(1) + 's'
  assert.ok(css.includes(`animation: slide ${all(slides.length)} linear`))
  slides.forEach((_, i) => assert.ok(css.includes(`#doing span:nth-child(${i + 1}) { --at: ${all(i)} }`)))
  assert.equal(css.includes(`:nth-child(${slides.length + 1})`), false)
  for (const lang of ['hy', 'ru']) {
    const words = readFileSync(`public/words/${lang}.json`, 'utf8')
    for (const line of slides.flat()) assert.ok(words.includes(JSON.stringify(line) + ': '), lang + ' ' + line)
  }
})
test('Winter and a wide screen have a first view of their own', () => {
  const q = page()
  waitingRoom(q.document, '', own({ storage: { getItem: (key) => (key === 'yerevan.season.v2' ? 'winter' : null) }, wide: () => true }))
  assert.equal(q.parts.firstView.src, './views/opening-wide-winter.webp')
  const closed = page()
  waitingRoom(closed.document, '', own({ storage: { getItem() { throw Error('SecurityError') } } }))
  assert.equal(closed.parts.firstView.src, './views/opening-tall-winter.webp', 'the city starts in winter')
  const first = page()
  waitingRoom(first.document, '', own({ storage: memory({}) }))
  assert.equal(first.parts.firstView.src, './views/opening-tall-winter.webp')
})
test('A link to a message or a highlight shows its place while the city loads, never a blur', () => {
  // The same picture as on the message's own page.
  const cafe = '?start=wish&at=-5987.2,2440.2,-99,-10'
  assert.equal(linkedView(cafe), nearestView(readSpot(['-5987.2', '2440.2', '-99', '-10'])))
  assert.match(linkedView(cafe), /^\/views\/[\w-]+\.jpg$/)
  assert.equal(linkedView('?start=card&card=afraid-of-heights'), '/views/afraid-of-heights.jpg')
  for (const [id] of pins) {
    const picture = linkedView('?start=card&card=' + id)
    if (picture) assert.ok(existsSync('web' + picture), id)
  }
  // Nowhere, far away, broken or another way in: the square.
  for (const search of ['', '?start=wish', '?start=wish&at=0,0,0,0', '?start=wish&at=here', '?start=card', '?start=card&card=nobody', '?start=vardavar']) assert.equal(linkedView(search), '', search)
  const linked = page()
  waitingRoom(linked.document, '', own({ place: () => linkedView(cafe) }))
  assert.equal(linked.parts.firstView.src, '.' + linkedView(cafe))
  assert.equal(linked.parts.loading.classList.has('place'), true, 'without the sketch of the square')
  linked.parts.firstView.onerror()
  assert.equal(linked.parts.firstView.src, './views/opening-tall.webp', 'a picture that does not come leaves the square')
  assert.equal(linked.parts.firstView.onerror, null, 'asked for once')
  const css = readFileSync('web/load.css', 'utf8')
  assert.ok(css.includes('#loading.place { background-image: none }'))
  assert.equal(/#firstView[^}]*blur/.test(css), false)
})
test('A phone that goes on where it was does not show the place of the link', () => {
  const kept = new Map(), before = { window: globalThis.window, location: globalThis.location }
  globalThis.window = { sessionStorage: { setItem: (k, v) => kept.set(k, v), getItem: (k) => kept.get(k) ?? null, removeItem: (k) => kept.delete(k) } }
  globalThis.location = { search: '?start=card&card=afraid-of-heights' }
  const open = () => {
    const q = page(), { place, ...rest } = own()
    waitingRoom(q.document, '', rest)
    return q.parts.firstView.src
  }
  try {
    assert.equal(open(), './views/afraid-of-heights.jpg')
    keepSpot({ x: 1, z: 2 })
    assert.equal(open(), './views/opening-tall.webp')
    assert.ok(keptSpot(), 'the game still finds the spot')
  } finally {
    Object.assign(globalThis, before)
  }
})
test('The messages stop when the city opens, and nobody misses the ones that did not come', async () => {
  const open = page()
  await waitingRoom(open.document, '/wishes', own())
  open.parts.loading.hidden = true
  open.heard.animationiteration()
  assert.equal(open.told()[1], 'Garen, LA')
  for (const get of [async () => { throw TypeError('Load failed') }, async () => new Response('', { status: 503 }), async () => new Response('<html>')]) {
    const q = page()
    await waitingRoom(q.document, '/wishes', own({ get }))
    assert.deepEqual(q.told(), ['For whoever walks by next', undefined])
  }
  const plain = page()
  await waitingRoom(plain.document, '', own({ get: () => assert.fail('no messages without a server') }))
})

test('The front page brings the game in quietly, but not over a slow or expensive connection', async () => {
  const asked = [], get = async (url, how) => (asked.push([url, how.priority]), new Response('<script data-game="./assets/index-a_B-1.js"></script>'))
  assert.equal(await comeEarly({ get, connection: undefined, tall: true, summer: true }), true)
  assert.deepEqual(asked, ['./play.html', './views/opening-tall.webp', './assets/index-a_B-1.js'].map((url) => [url, 'low']))
  asked.length = 0
  await comeEarly({ get, connection: undefined, tall: false })
  assert.equal(asked[1][0], './views/opening-wide-winter.webp', 'the city starts in winter')
  asked.length = 0
  for (const connection of [{ saveData: true }, { effectiveType: '3g' }, { effectiveType: 'slow-2g' }]) assert.equal(await comeEarly({ get, connection, tall: true }), false)
  assert.deepEqual(asked, [])
  assert.equal(await comeEarly({ get: async () => new Response('something else'), connection: { effectiveType: '4g' }, tall: false }), false)
})

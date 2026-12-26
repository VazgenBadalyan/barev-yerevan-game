import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { waitingRoom } from '../web/waiting.js'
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
const memory = (kept = {}) => ({ getItem: (key) => kept[key] ?? null, setItem: (key, value) => (kept[key] = value) })
const own = (more) => ({ get: async () => new Response(JSON.stringify(wishes)), dice: () => 0.99, storage: memory(), wide: () => false, elsewhere: () => false, seen: () => false, ...more })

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
  assert.equal(q.parts.firstView.classList.has('hint'), false)
  const linked = page()
  waitingRoom(linked.document, '', own({ elsewhere: () => true }))
  assert.equal(linked.parts.firstView.classList.has('hint'), true, 'a link to another place does not promise the square')
  const closed = page()
  waitingRoom(closed.document, '', own({ storage: { getItem() { throw Error('SecurityError') } } }))
  assert.equal(closed.parts.firstView.src, './views/opening-tall.webp')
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
  assert.equal(await comeEarly({ get, connection: undefined, tall: true }), true)
  assert.deepEqual(asked, ['./play.html', './views/opening-tall.webp', './assets/index-a_B-1.js'].map((url) => [url, 'low']))
  asked.length = 0
  for (const connection of [{ saveData: true }, { effectiveType: '3g' }, { effectiveType: 'slow-2g' }]) assert.equal(await comeEarly({ get, connection, tall: true }), false)
  assert.deepEqual(asked, [])
  assert.equal(await comeEarly({ get: async () => new Response('something else'), connection: { effectiveType: '4g' }, tall: false }), false)
})

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { begins, waitingRoom } from '../web/waiting.js'
import { scenes, waitingScenes } from '../tools/scenes.mjs'
import { comeEarly } from '../web/early.js'

function page() {
  const said = [], heard = {}, classes = () => {
    const on = new Set()
    return { add: (q) => on.add(q), remove: (q) => on.delete(q), has: (q) => on.has(q) }
  }
  const style = () => ({ setProperty(key, value) { this[key] = value } })
  const pictures = waitingScenes.pictures.map((name) => ({ getAttribute: () => name, setAttribute() {} }))
  const parts = {
    loading: { hidden: false, classList: classes(), style: style() },
    bar: { hidden: false },
    firstView: { classList: classes(), getBoundingClientRect: () => ({ width: 390, height: 844 }) },
    said: { append: (who) => said.push([parts.said.textContent, who.textContent]), addEventListener: (type, use) => (heard[type] = use) },
    scenes: { querySelectorAll: () => pictures },
  }
  return { said, heard, parts, pictures, on: (name) => parts.loading.classList.has(name), document: { getElementById: (id) => parts[id], createElement: () => ({}) } }
}
const wishes = [{ wish: 'Can I have this car in green?', name: 'Garen, LA' }, { wish: 'I won at nardi!', name: 'Yura, Yerevan' }, { name: 'Nobody, Nowhere' }]
const memory = (kept = {}) => ({ getItem: (key) => kept[key] ?? null, setItem: (key, value) => (kept[key] = value) })
const own = (more) => ({ get: async () => new Response(JSON.stringify(wishes)), dice: () => 0.99, storage: memory(), wide: () => false, elsewhere: () => false, resized() {}, ...more })

test('People who wait see the first view, and what others left in the city, another message every round', async () => {
  const q = page(), asked = []
  await waitingRoom(q.document, '/wishes', own({ get: async (url) => (asked.push(url), new Response(JSON.stringify(wishes))) }))
  assert.deepEqual(asked, ['/wishes/welcome'])
  assert.deepEqual([q.said, q.on('talks')], [[['Can I have this car in green?', 'Garen, LA']], true])
  q.heard.animationiteration()
  q.heard.animationiteration()
  assert.deepEqual(q.said.map((one) => one[1]), ['Garen, LA', 'Yura, Yerevan', 'Garen, LA'], 'and around again')
  assert.equal(q.parts.firstView.src, './views/opening-tall.webp')
  assert.equal(q.parts.firstView.classList.has('here'), false, 'not before it is loaded')
  q.parts.firstView.onload()
  assert.equal(q.parts.firstView.classList.has('here'), true)
})
test('What there is to do plays in front of that view, when all its pictures are here', () => {
  const storage = memory(), q = page()
  waitingRoom(q.document, '', own({ storage }))
  assert.equal(q.pictures[0].src, undefined, 'the first view comes first')
  q.parts.firstView.onload()
  assert.deepEqual(q.pictures.slice(0, 2).map((one) => one.src), ['./views/scenes/man.webp', './views/scenes/car.webp'])
  for (const one of q.pictures.slice(1)) one.onload()
  assert.equal(q.on('scenes'), false)
  q.pictures[0].onload()
  assert.deepEqual([q.on('scenes'), q.parts.loading.style['--p'], q.parts.loading.style['--from']], [true, 844 / 1200 + 'px', '0s'])
  // The next visit begins with the next one.
  const from = (more) => {
    const again = page()
    waitingRoom(again.document, '', own({ storage, ...more }))
    again.parts.firstView.onload()
    return again.parts.loading.style['--from']
  }
  assert.deepEqual([1, 2, 3, 4, 5].map(() => from()), ['-3s', '-6s', '-9s', '-12s', '0s'])
  const snow = memory({ 'yerevan.season.v2': 'winter', 'yerevan.scene.v1': '1' })
  assert.deepEqual([from({ storage: snow }), from({ storage: snow })], ['-6s', '-9s'], 'no water in winter')
  // A picture on its side is as high as its width asks for.
  const wide = page()
  wide.parts.firstView.getBoundingClientRect = () => ({ width: 3200, height: 1200 })
  waitingRoom(wide.document, '', own({ wide: () => true }))
  wide.parts.firstView.onload()
  for (const one of wide.pictures) one.onload()
  assert.equal(wide.parts.loading.style['--p'], '1.5px')
})
test('No scenes for a link to another place, and none when the city did not open', () => {
  const linked = page()
  waitingRoom(linked.document, '', own({ elsewhere: () => true }))
  linked.parts.firstView.onload()
  assert.deepEqual([linked.pictures[0].src, linked.on('words')], [undefined, true])
  const over = page()
  waitingRoom(over.document, '', own())
  over.parts.bar.hidden = true
  over.parts.firstView.onload()
  assert.equal(over.pictures[0].src, undefined)
  const late = page()
  waitingRoom(late.document, '', own())
  late.parts.firstView.onload()
  late.parts.loading.hidden = true
  for (const one of late.pictures) one.onload()
  assert.equal(late.on('scenes'), false)
})
test('The scenes are small pictures, and keep moving while the page is busy', async () => {
  const files = readdirSync('web/scenes')
  assert.deepEqual(files.sort(), [...waitingScenes.pictures, 'man-winter'].map((name) => name + '.webp').sort())
  assert.ok(files.reduce((sum, name) => sum + statSync('web/scenes/' + name).size, 0) < 210000)
  // Only these two are animated without the page. Safari leaves out steps().
  const moves = [...waitingScenes.css.matchAll(/@keyframes [^{]+\{(.*?\})\}/g)].flatMap(([, rows]) => [...rows.matchAll(/\{([^}]*)\}/g)].flatMap(([, row]) => row.split(';').map((one) => one.split(':')[0].trim())))
  assert.deepEqual([...new Set(moves)].sort(), ['animation-timing-function', 'opacity', 'transform'])
  assert.doesNotMatch(waitingScenes.css, /steps\(|undefined|NaN/)
  assert.deepEqual(begins, Object.values(scenes).map(([from]) => from))
  for (const lang of ['hy', 'ru']) {
    const words = readFileSync(`public/words/${lang}.json`, 'utf8')
    for (const line of waitingScenes.captions) assert.ok(words.includes(JSON.stringify(line) + ': '), lang + ' ' + line)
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
  assert.equal(open.said.length, 1)
  for (const get of [async () => { throw TypeError('Load failed') }, async () => new Response('', { status: 503 }), async () => new Response('<html>')]) {
    const q = page()
    await waitingRoom(q.document, '/wishes', own({ get }))
    assert.deepEqual(q.said, [])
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

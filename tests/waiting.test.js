import { test } from 'node:test'
import assert from 'node:assert/strict'
import { waitingRoom } from '../web/waiting.js'
import { comeEarly } from '../web/early.js'

function page() {
  const said = [], classes = () => {
    const on = new Set()
    return { add: (q) => on.add(q), remove: (q) => on.delete(q), has: (q) => on.has(q) }
  }
  const parts = { loading: { hidden: false }, bar: { hidden: false }, firstView: { classList: classes() }, said: { classList: classes(), append: (who) => said.push([parts.said.textContent, who.textContent]) } }
  return { said, parts, document: { getElementById: (id) => parts[id], createElement: () => ({}) } }
}
const wishes = [{ wish: 'Can I have this car in green?', name: 'Garen, LA' }, { wish: 'I won at nardi!', name: 'Yura, Yerevan' }, { name: 'Nobody, Nowhere' }]
const own = (more) => ({ get: async () => new Response(JSON.stringify(wishes)), wait: async () => {}, dice: () => 0.99, storage: { getItem: () => null }, wide: () => false, elsewhere: () => false, ...more })

test('People who wait see the first view, and what others left in the city, one message after another', async () => {
  const q = page(), asked = []
  await waitingRoom(q.document, '/wishes', own({ get: async (url) => (asked.push(url), new Response(JSON.stringify(wishes))) }))
  assert.deepEqual(asked, ['/wishes/welcome'])
  assert.deepEqual(q.said, [['Can I have this car in green?', 'Garen, LA'], ['I won at nardi!', 'Yura, Yerevan']])
  assert.equal(q.parts.said.classList.has('here'), true, 'the last one stays')
  assert.equal(q.parts.firstView.src, './views/opening-tall.webp')
  assert.equal(q.parts.firstView.classList.has('here'), false, 'not before it is loaded')
  q.parts.firstView.onload()
  assert.equal(q.parts.firstView.classList.has('here'), true)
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
  await waitingRoom(open.document, '/wishes', own({ wait: async () => (open.parts.loading.hidden = true) }))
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

test('What to begin with can be chosen while the city loads, and changed until the game takes it', () => {
  const told = []
  const before = globalThis.window
  globalThis.window = { dispatchEvent: (e) => told.push([e.type, window.firstChoice]) }
  try {
    const ask = (more) => {
      const q = page(), button = (id) => ({ pressed: 'false', disabled: false, getAttribute: () => id, setAttribute(_, on) { this.pressed = on } })
      const buttons = ['drive', 'vardavar', 'walk'].map(button)
      q.parts.choices = { hidden: true, querySelectorAll: () => buttons }
      if (more?.over) q.parts.bar.hidden = true
      waitingRoom(q.document, '', own(more))
      return { choices: q.parts.choices, buttons }
    }
    const { choices, buttons } = ask()
    assert.equal(choices.hidden, false)
    buttons[0].onclick()
    buttons[2].onclick()
    assert.deepEqual(told, [['firstchoice', 'drive'], ['firstchoice', 'walk']])
    assert.deepEqual(buttons.map((q) => q.pressed), ['false', 'false', 'true'])
    window.choiceTaken()
    assert.ok(buttons.every((q) => q.disabled))
    assert.equal(ask({ elsewhere: () => true }).choices.hidden, true, 'a link already says where to')
    assert.equal(ask({ over: true }).choices.hidden, true, 'nothing to choose when the city did not open')
  } finally {
    globalThis.window = before
  }
})

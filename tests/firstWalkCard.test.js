import { test, mock } from 'node:test'
import assert from 'node:assert/strict'
import { firstWalk } from '../src/firstWalk.js'

// Just enough of a page for the card: what listens, what is on screen, what is kept.
function page({ messages = true, busy = {}, strict = false } = {}) {
  const kept = {}, listeners = {}, did = []
  const buttons = Object.fromEntries(['drive', 'vardavar', 'message'].map((id) => [id, { dataset: { first: id }, hidden: false }]))
  const close = {}, hovered = { on: false }
  let shown = false
  const card = {
    setAttribute() {},
    // A real card refuses anything that is not a part of the page.
    contains: (q) => { if (strict && q === window) throw new TypeError('parameter 1 is not of type Node'); return q === card || q === close || Object.values(buttons).includes(q) },
    matches: () => hovered.on,
    querySelector: (q) => (q === '.close' ? close : buttons.message),
    querySelectorAll: () => Object.values(buttons),
    remove: () => (shown = false),
  }
  const panel = { hidden: true }
  const hud = { hidden: false, classList: { add() {}, remove() {} }, append: () => (shown = true) }
  globalThis.location = { search: '', hash: '' }
  globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => (kept[k] = v) }
  globalThis.document = { createElement: () => card, getElementById: () => panel }
  globalThis.window = { addEventListener: (type, use, { signal }) => { listeners[type] = use; signal.addEventListener('abort', () => delete listeners[type]) } }
  const open = () => firstWalk(hud, { drive: () => () => did.push('drive'), vardavar: () => () => did.push('vardavar'), message: () => (messages ? () => !busy.on && did.push('message') : null) })
  const key = (code, target = {}) => listeners.keydown?.({ code, key: code, target, preventDefault() {}, stopImmediatePropagation() {} })
  open()
  return { open, key, click: (button) => listeners.pointerdown?.({ target: { closest: () => button } }), buttons, close, card, panel, hovered, did, kept, get shown() { return shown } }
}

test('Walking and looking around keep the card, and it comes back when nobody answered', () => {
  mock.timers.enable({ apis: ['setTimeout', 'setInterval'] })
  const q = page()
  q.click(null)
  q.key('KeyW')
  assert.equal(q.shown, true, 'the first click or step does not take it away')
  mock.timers.tick(14000)
  assert.equal(q.shown, true)
  q.hovered.on = true
  mock.timers.tick(5000)
  assert.equal(q.shown, true, 'somebody is about to press it')
  q.hovered.on = false
  mock.timers.tick(3000)
  assert.equal(q.shown, false)
  assert.deepEqual(q.kept, {})
  q.open()
  assert.equal(q.shown, true)
  mock.timers.reset()
})

test('A key that an add-on sends to the window counts like any other key', () => {
  mock.timers.enable({ apis: ['setTimeout', 'setInterval'] })
  const q = page({ strict: true })
  assert.throws(() => q.card.contains(window), TypeError)
  q.key('KeyW', window)
  assert.equal(q.shown, true)
  q.key('Enter', window)
  assert.equal(q.shown, false)
  mock.timers.reset()
})

test('An answer starts what it says and the card never returns', () => {
  mock.timers.enable({ apis: ['setTimeout', 'setInterval'] })
  for (const id of ['drive', 'vardavar', 'message']) {
    const q = page()
    q.buttons[id].onclick()
    assert.deepEqual([q.did, q.shown], [[id], false])
    q.open()
    assert.equal(q.shown, false, id)
  }
  const closed = page()
  closed.close.onclick()
  closed.open()
  assert.equal(closed.shown, false)
  mock.timers.reset()
})

test('A choice that cannot start right now keeps the card for another try', () => {
  mock.timers.enable({ apis: ['setTimeout', 'setInterval'] })
  const busy = { on: true }
  const q = page({ busy })
  q.buttons.message.onclick()
  assert.deepEqual([q.did, q.shown, q.kept], [[], true, {}], 'in the middle of a jump')
  busy.on = false
  q.buttons.message.onclick()
  assert.deepEqual([q.did, q.shown], [['message'], false])
  mock.timers.reset()
})

test('It steps aside for the map, the missions and other buttons, and offers a message only where one can be kept', () => {
  mock.timers.enable({ apis: ['setTimeout', 'setInterval'] })
  const board = page()
  board.panel.hidden = false
  mock.timers.tick(500)
  assert.equal(board.shown, false)
  const running = page()
  running.click({ dataset: { code: 'ShiftLeft' } })
  assert.equal(running.shown, true, 'Run on a touch screen')
  const pressed = page()
  pressed.click({})
  assert.equal(pressed.shown, false)
  const mission = page()
  mission.key('KeyJ')
  assert.equal(mission.shown, false)
  assert.equal(page({ messages: false }).buttons.message.hidden, true)
  mock.timers.reset()
})

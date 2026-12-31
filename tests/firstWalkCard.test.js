import { test, mock } from 'node:test'
import assert from 'node:assert/strict'
import { firstWalk } from '../src/firstWalk.js'

// Just enough of a page for the welcome: what listens, what is on screen, what is kept.
function page({ busy = {}, strict = false, greets = 3100, search = '', kept = {}, screen } = {}) {
  const listeners = {}, did = [], classes = new Set()
  const drive = {}, hovered = { on: false }
  let shown = false
  const card = {
    setAttribute() {},
    // A real card refuses anything that is not a part of the page.
    contains: (q) => { if (strict && q === window) throw new TypeError('parameter 1 is not of type Node'); return shown && (q === card || q === drive) },
    matches: () => hovered.on,
    querySelector: () => drive,
    remove: () => (shown = false),
  }
  const panel = { hidden: true }
  const hud = { hidden: false, classList: { add: (...q) => q.forEach((x) => classes.add(x)), remove: (...q) => q.forEach((x) => classes.delete(x)) }, append: () => (shown = true) }
  globalThis.location = { search, hash: '' }
  globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => (kept[k] = v) }
  globalThis.document = { createElement: () => card, getElementById: () => panel }
  globalThis.window = { addEventListener: (type, use, { signal }) => { listeners[type] = use; signal.addEventListener('abort', () => delete listeners[type]) } }
  const open = () => firstWalk(hud, { hello: (over) => (did.push('hello'), greets && setTimeout(over, greets), () => did.push('enough')), screen: screen && (() => screen.on && (() => !busy.on && did.push('screen'))), drive: () => () => !busy.on && did.push('drive') })
  const key = (code, target = {}) => listeners.keydown?.({ code, key: code, target, preventDefault() {}, stopImmediatePropagation() {} })
  open()
  return { open, key, click: (button) => listeners.pointerdown?.({ target: { closest: () => button } }), drive, card, panel, hovered, did, kept, classes, get shown() { return shown } }
}
const clock = (run) => () => {
  mock.timers.enable({ apis: ['setTimeout', 'setInterval'] })
  try {
    run()
  } finally {
    mock.timers.reset()
  }
}

test('First the city and a hello, then one button', clock(() => {
  const q = page()
  assert.deepEqual([q.did, q.shown, q.classes.has('hello')], [['hello'], false, true])
  mock.timers.tick(3000)
  assert.equal(q.shown, false)
  mock.timers.tick(200)
  assert.deepEqual([q.shown, q.classes.has('hello'), q.classes.has('greeting')], [true, false, true])
}))

test('The button waits for a slow hello, but not forever', clock(() => {
  const slow = page({ greets: 5200 })
  mock.timers.tick(5000)
  assert.equal(slow.shown, false)
  mock.timers.tick(300)
  assert.equal(slow.shown, true)
  const lost = page({ greets: 0 })
  mock.timers.tick(6900)
  assert.equal(lost.shown, false)
  mock.timers.tick(200)
  assert.equal(lost.shown, true)
}))

test('Nobody has to wait for the end of the hello', clock(() => {
  const walks = page()
  walks.key('KeyW')
  assert.deepEqual([walks.shown, walks.classes.has('hello'), walks.classes.has('greeting')], [true, false, false])
  const busy = page()
  busy.key('KeyM')
  assert.equal(busy.classes.size, 0)
  mock.timers.tick(9000)
  assert.equal(busy.shown, false, 'and the button does not come after somebody went elsewhere')
}))

test('Walking and looking around keep the button, and it comes back when nobody answered', clock(() => {
  const q = page()
  mock.timers.tick(4000)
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
  assert.equal(q.classes.size, 0)
  assert.deepEqual(q.kept, {})
  q.open()
  mock.timers.tick(4000)
  assert.equal(q.shown, true)
}))

test('A key that an add-on sends to the window counts like any other key', clock(() => {
  const q = page({ strict: true })
  mock.timers.tick(4000)
  assert.throws(() => q.card.contains(window), TypeError)
  q.key('KeyW', window)
  assert.equal(q.shown, true)
  q.key('Enter', window)
  assert.equal(q.shown, false)
}))

test('After the drive, or closed with Escape, the button never returns', clock(() => {
  for (const answer of [(q) => q.drive.onclick(), (q) => q.key('Escape')]) {
    const q = page()
    mock.timers.tick(4000)
    answer(q)
    assert.equal(q.shown, false)
    const said = q.did.length
    q.open()
    mock.timers.tick(4000)
    assert.deepEqual([q.shown, q.did.length], [false, said])
  }
}))

test('A drive that cannot start right now keeps the button for another try', clock(() => {
  const busy = { on: true }
  const q = page({ busy })
  mock.timers.tick(4000)
  q.drive.onclick()
  assert.deepEqual([q.did, q.shown, q.kept], [['hello'], true, {}], 'in the middle of a jump')
  busy.on = false
  q.drive.onclick()
  assert.deepEqual([q.did, q.shown], [['hello', 'drive', 'enough'], false], 'the rest of the hello does not come after the drive')
}))

test('It steps aside for the map, the missions and other buttons, and for people who came for a place', clock(() => {
  const board = page()
  mock.timers.tick(4000)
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
  const invited = page({ search: '?start=pavel' })
  mock.timers.tick(4000)
  assert.deepEqual([invited.shown, invited.did], [false, []])
}))

test('A hello that never ends does not hold back the rest of the city', clock(() => {
  const q = page({ greets: 0 })
  mock.timers.tick(6900)
  assert.deepEqual(q.did, ['hello'])
  mock.timers.tick(200)
  assert.deepEqual([q.did, q.shown], [['hello', 'enough'], true])
}))

test('The big screen is offered when it stands there, and the drive when it does not', clock(() => {
  for (const on of [true, false]) {
    const q = page({ screen: { on } })
    mock.timers.tick(4000)
    assert.ok(q.drive.innerHTML.includes(on ? 'Put a name on the screen' : 'Drive around Yerevan'))
    q.drive.onclick()
    assert.deepEqual([q.did, q.shown], [['hello', on ? 'screen' : 'drive', 'enough'], false])
  }
  // A slow connection: it comes while the hello is still going on.
  const late = { on: false }, q = page({ screen: late })
  mock.timers.tick(1000)
  late.on = true
  mock.timers.tick(3000)
  assert.ok(q.drive.innerHTML.includes('Put a name on the screen'))
}))

test('People who answered the older button get this one once', clock(() => {
  const q = page({ kept: { 'yerevan.firstWalk.v2': '1' } })
  mock.timers.tick(4000)
  assert.equal(q.shown, true)
}))

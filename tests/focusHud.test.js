import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('The water counter sits under the lowest button at the top, however many rows they take', async () => {
  const parts = {}, listeners = {}
  const part = (id) => (parts[id] ??= {
    id, hidden: true, children: [], style: { kept: {}, setProperty(k, v) { this.kept[k] = v } },
    classList: { toggle() {} }, setAttribute() {}, appendChild: (q) => q,
  })
  globalThis.document = { getElementById: part, createElement: () => ({ classList: { toggle() {} } }) }
  globalThis.window = { addEventListener: (type, use) => (listeners[type] = use) }
  const { focusHud } = await import('../src/focusHud.js')
  const rows = (...bottoms) => (part('status').children = bottoms.map((bottom) => ({ getBoundingClientRect: () => ({ bottom }) })))
  const display = focusHud(), focus = { active: true, aiming: false, recharge: 0, remaining: 7, bloom: 0 }
  // Hidden buttons measure nothing.
  rows(66, 0, 178, 120)
  display(focus, null, 0, true, false)
  assert.equal(part('charge').hidden, false)
  assert.equal(part('charge').style.kept['--under'], '178px')
  rows(66, 66)
  display(focus, null, 0, true, false)
  assert.equal(part('charge').style.kept['--under'], '178px', 'nothing is measured on every frame')
  listeners.resize()
  assert.equal(part('charge').style.kept['--under'], '66px')
  assert.equal(readFileSync(new URL('../src/style.css', import.meta.url), 'utf8').match(/top: calc\(var\(--under,/g).length, 2)
})

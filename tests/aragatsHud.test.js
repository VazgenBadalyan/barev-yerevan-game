import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { mountainHud } from '../src/aragatsHud.js'

// Just enough of a page for the buttons.
function page() {
  const made = {}
  const thing = (id) => {
    const names = new Set()
    return {
      id, hidden: false, dataset: {}, names,
      classList: {
        add: (...q) => q.forEach((k) => names.add(k)),
        remove: (...q) => q.forEach((k) => names.delete(k)),
        toggle: (k, on) => (on ? names.add(k) : names.delete(k)),
      },
    }
  }
  const keys = ['ShiftLeft', 'KeyK', 'KeyE', 'KeyQ'].map((code) => ({ dataset: { code } }))
  globalThis.document = { getElementById: (id) => (made[id] ??= Object.assign(thing(id), id === 'touch' && { querySelectorAll: () => keys })) }
  return { get: globalThis.document.getElementById, keys }
}

test('On the mountain the city shows the same buttons for walking, driving and rooms', () => {
  const { get, keys } = page(), said = [], hud = mountainHud((...q) => said.push(q))
  hud.show({ aim: true })
  assert.ok(get('hud').names.has('mountain') && get('touch').names.has('strolling'))
  assert.deepEqual(['actions', 'spray', 'toTrack', 'hideAll', 'radio'].map((id) => get(id).hidden), [false, false, false, false, true])
  assert.equal(keys[1].dataset.code, 'Space', 'Jump again, also after a splash game')
  hud.show({ aim: true })
  assert.equal(said.length, 1, 'nothing is written again while nothing changes')
  hud.show({ driving: true, aim: true })
  assert.ok(get('actions').names.has('riding') && !get('touch').names.has('strolling'), 'Exit has a button of its own')
  assert.equal(get('radio').hidden, false)
  hud.show({ inside: true })
  assert.deepEqual(['actions', 'spray', 'toTrack', 'hideAll'].map((id) => get(id).hidden), [true, true, true, false])
  hud.show({ inside: true, still: true })
  assert.ok(get('hud').names.has('still') && get('hideAll').hidden)
  assert.deepEqual(said, [[false, false, false], [true, false, false], [false, false, true], [false, false, true]])
})
test('Yerevan gets its screen back as it was', () => {
  const { get } = page(), hud = mountainHud(() => {})
  get('hud').names.add('greeting')
  hud.show({ seated: true })
  hud.show({ inside: true, still: true })
  hud.hide()
  assert.deepEqual([...get('hud').names], ['greeting'])
  assert.ok(get('toTrack').hidden && get('hideAll').hidden)
})
test('The mountain draws no copy of the city’s controls', () => {
  const read = (name) => readFileSync(name, 'utf8')
  const visit = read('src/aragatsVisit.js'), html = read('index.html')
  assert.doesNotMatch(visit, /'WASD'|'Shift'|insertBefore/)
  // Their buttons are wired with all the others, and wait in the city.
  for (const [id, code] of [['toTrack', 'KeyR'], ['hideAll', 'KeyP']]) assert.match(html, new RegExp(`id="${id}"[^>]*data-code="${code}"[^>]* hidden>`))
})
test('While the mountain loads, nothing of the last mission stands in front of it', () => {
  const [, hidden] = readFileSync('src/aragats.css', 'utf8').match(/#aragats\.waiting > :is\(([^)]*)\) \{\s*visibility: hidden;/)
  assert.deepEqual(hidden.split(', '), ['footer', '.task', '.crowdReply'])
})

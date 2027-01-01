import { test } from 'node:test'
import assert from 'node:assert/strict'
import { alone } from './alone.js'

// Pictures and materials need a browser: here they are just names and a picture that can be shared.
const plain = () => ({ map: 'plain', clone() { return { map: null } } })
const engine = {
  paintNow: () => ({ image: { toDataURL: () => 'data:,' } }),
  std: (color, more) => ({ color, ...more }),
}

// Only what craftMenu touches: buttons, the rack, the actions and the pictures.
function button() {
  return { dataset: {}, className: '', innerHTML: '', disabled: false, onclick: null, querySelector: () => ({ src: '' }) }
}
function menu() {
  const rack = { cards: [], append(b) { this.cards.push(b) } }
  const parts = { '.rack': rack, '.actions': { prepend() {} }, '#closeCafe': {}, '#seeHome': null }
  return { innerHTML: '', rack, querySelector: (s) => parts[s] ?? null }
}

const saved = new Map()
globalThis.document = { createElement: () => button() }
globalThis.localStorage = {
  getItem: (k) => (saved.has(k) ? saved.get(k) : null),
  setItem: (k, v) => saved.set(k, String(v)),
  removeItem: (k) => saved.delete(k),
}
const { craftMenu, furnishing, goods } = await alone('vernissageArt.js', { engine, parkPrints: { parkPrint: () => {} } })

test('a stall opens before the apartment has been built', () => {
  const m = menu()
  assert.doesNotThrow(() => craftMenu(m, 'rugs', 5000, () => {}, () => {}, () => {}))
  assert.match(m.innerHTML, /Woven in colour/)
  assert.equal(m.rack.cards.length, goods('rugs').length)
})

test('a rug bought at a stall is on the floor when the apartment is built', () => {
  saved.clear()
  const m = menu()
  const bought = []
  craftMenu(m, 'rugs', 5000, (p) => bought.push(p), () => {}, () => {})
  m.rack.cards[1].onclick()
  assert.deepEqual(bought, [goods('rugs')[1].price])
  assert.deepEqual(JSON.parse(saved.get('yerevan.vernissage.rugs')), { owned: [1], active: 1 })
  const rug = furnishing('rugs', plain())
  assert.equal(rug.map, goods('rugs')[1].map)
})

test('a stall and an apartment that is already built share what is on show', () => {
  saved.clear()
  const wall = furnishing('art', plain())
  const m = menu()
  craftMenu(m, 'art', 5000, () => {}, () => {}, () => {})
  m.rack.cards[0].onclick()
  assert.equal(wall.map, goods('art')[0].map)
})

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshStandardMaterial, ShaderLib, UniformsUtils, Vector4 } from 'three'
import { roomFront, roomPlan, shopRooms, signBox } from '../src/shopRooms.js'
import { venue, venues } from '../src/diningRooms.js'

const colors = { joinery: '#282929', brass: '#c7a778', accent: '#232326' }
function front(w, seed) {
  const faces = [], panes = []
  roomFront({ face: (...q) => faces.push(q), pane: (...q) => panes.push(q) }, w, seed, colors)
  return { faces, panes }
}

test('every clothing shop has a door, a window and glass from end to end', () => {
  for (const w of [5.2, 6.3, 7.9, 9.5])
    for (let seed = 0; seed < 12; seed++) {
      const { bays, door, code } = roomPlan(w, seed)
      assert.ok(bays >= 2 && door >= 0 && door < bays)
      assert.ok(w / bays > 1.5, 'the door fits in its bay')
      // The shader reads the same plan back out of one number.
      assert.equal(code % 4, bays)
      assert.equal(Math.floor(code / 4) % 4, door)
      assert.ok(code > 3.5)
      const { panes } = front(w, seed)
      assert.equal(panes.length, bays)
      assert.ok(Math.abs(panes[0][0] + w / 2) < 1e-9 && Math.abs(panes.at(-1)[1] - w / 2) < 1e-9)
      for (let i = 1; i < bays; i++) assert.ok(Math.abs(panes[i][0] - panes[i - 1][1]) < 1e-9)
    }
})

test('solid frames stand in front of the glass and stay within the shop', () => {
  for (const w of [5.2, 9.5]) {
    const { faces, panes } = front(w, 5)
    for (const [l, r, y, h, from, , , , , , upper = from, end = null] of faces) {
      assert.ok(l >= -w / 2 - 1e-9 && r <= w / 2 + 1e-9 && l <= r && y <= h)
      for (const depth of [from, upper, end ?? from]) assert.ok(depth >= 0 && depth <= signBox + 0.05)
    }
    assert.ok(faces.length < 260)
    const glass = panes[0][4]
    assert.ok(faces.some(([l, r, , , depth]) => l < r && depth > glass + 0.05))
  }
})

test('the rooms join the shared shop material without a second one', () => {
  const material = shopRooms(new MeshStandardMaterial(), new Vector4(0, 0, 1, 1))
  const { vertexShader, fragmentShader, uniforms } = ShaderLib.standard
  const shader = { vertexShader, fragmentShader, uniforms: UniformsUtils.clone(uniforms) }
  material.onBeforeCompile(shader)
  assert.match(shader.vertexShader, /attribute vec4 room/)
  assert.match(shader.fragmentShader, /if\(shopPlan\.y>3\.5\)/)
  assert.ok(shader.uniforms.shopDusk && shader.uniforms.openSign)
})

test('the name decides between a bakery, a grill, a takeaway, a bar and a restaurant', () => {
  const is = (kind, name) => venues[venue(kind, name)]
  assert.equal(is(16, 'Puma'), 'fashion')
  assert.equal(is(12, 'Lavazza'), 'cafe')
  assert.equal(is(13, 'Coffee Star'), 'cafe')
  for (const name of ['Հացի փուռ', 'French Bakery', 'Գրանդ Քենդի', 'Yum-Yum donuts']) assert.equal(is(13, name), 'bakery')
  for (const name of ['Շաուրմա', 'Lebanon Shawarma', 'Մր․ Գիրոս', 'Bar B.Q.']) assert.equal(is(13, name), 'grill')
  for (const name of ['KFC', 'Քեյ Էֆ Սի', 'Bread and meat']) assert.equal(is(13, name), 'takeaway')
  assert.equal(is(14, 'Տաշիր պիցցա'), 'takeaway')
  for (const name of ['1883 Pub', 'Յանկի Փաբ', '"Kiss Bar"', 'Էնոտեկա']) assert.equal(is(14, name), 'bar')
  for (const name of ['Հին Էրիվան', 'Bari', 'Barcelona', 'Հինդենբուրգ', 'Պանդոկ Երևան']) assert.equal(is(14, name), 'restaurant')
})

test('the kind of place fits in the plan without disturbing the door', () => {
  for (let kind = 0; kind < venues.length; kind++)
    for (let seed = 0; seed < 3000; seed += 37) {
      const { bays, door, code } = roomPlan(7.1, seed, kind)
      assert.equal(code % 4, bays)
      assert.equal(Math.floor(code / 4) % 4, door)
      assert.equal(Math.floor(code / 16) % 16, kind)
      assert.equal(Math.fround(code), code)
    }
})

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BufferAttribute, Float32BufferAttribute, PlaneGeometry, Uint16BufferAttribute } from 'three'
import { StreetBody, winterGeometry } from '../src/winterCoats.js'
import { winter } from '../src/season.js'

// A head, summer shirt and trousers in bind space with separate triangle rows.
function scan() {
  const g = new PlaneGeometry(0.29, 1.72, 2, 64),
    count = g.attributes.position.count
  g.setAttribute('skinIndex', new Uint16BufferAttribute(new Uint16Array(count * 4), 4))
  const weights = new Float32Array(count * 4)
  for (let i = 0; i < count; i++) weights[i * 4] = 1
  g.setAttribute('skinWeight', new Float32BufferAttribute(weights, 4))
  const uv = Uint16Array.from(g.attributes.uv.array, (v) => v * 65535)
  g.setAttribute('uv', new BufferAttribute(uv, 2, true))
  return g
}

test('each winter pattern is shared, keeps face UVs, and binds both sleeves, scarf and hem to the existing skeleton', () => {
  for (let n = 0; n < 10; n++) {
    const source = scan(),
      before = source.attributes.uv.array.slice()
    const g = winterGeometry(source, n)
    assert.equal(g, winterGeometry(source, n))
    assert.deepEqual(source.attributes.uv.array, before)
    assert.equal(g.groups.length, 0)
    const { position, uv, skinIndex, skinWeight } = g.attributes
    const panels = new Set()
    for (const index of g.index.array) assert.ok(index < position.count)
    let face = false
    for (let i = 0; i < position.count; i++) {
      const panel = uv.getX(i)
      if (panel >= 0) {
        assert.ok(panel <= 1)
        if (position.getY(i) > 0.74) face = true
        assert.ok(position.getY(i) < 0 || position.getY(i) > 0.56)
      } else panels.add(-panel)
      let total = 0
      for (let j = 0; j < 4; j++) {
        assert.ok(skinIndex.getComponent(i, j) < 14)
        const w = skinWeight.getComponent(i, j)
        assert.ok(w >= 0 && w <= 1)
        total += w
      }
      assert.ok(Math.abs(total - 1) < 1e-5)
    }
    assert.ok(face && panels.has(4))
    assert.ok((panels.has(2) && panels.has(5)) || (panels.has(3) && panels.has(6)))
  }
})

test('switching face detail while bundled up and returning to summer restores the correct scan', () => {
  const first = winter.value
  try {
    const normal = scan(),
      portrait = scan(),
      body = new StreetBody(normal)
    body.style = 5
    for (const [season, change, base] of [
      [1, null, normal],
      [1, portrait, portrait],
      [0, null, portrait],
      [0, normal, normal],
      [1, null, normal],
      [0, null, normal],
    ]) {
      winter.value = season
      if (change) body.geometry = change
      for (let frame = 0; frame < 2; frame++) {
        body.updateMatrixWorld()
        assert.equal(body.geometry, season ? winterGeometry(base, 5) : base)
      }
    }
  } finally {
    winter.value = first
  }
})

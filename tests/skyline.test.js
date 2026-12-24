import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { faceMesh } from '../src/talkingHead.js'
import { coarsePortrait, cameraTorso } from '../src/photographer.js'
import { distantWall, skylineRoof, wallPlan } from '../src/skyline.js'
import { distantPavement, pavementUpgrade } from '../src/streaming.js'
import surveys from '../src/roofObservations.json' with { type: 'json' }
import nearRoofs from '../src/earlierRoofs.json' with { type: 'json' }
import farRoofs from '../public/map/roofs.json' with { type: 'json' }

const earlier = { ...farRoofs, ...nearRoofs }

test('long street schedules, blind returns, shop bases and outward order survive packing', () => {
  const spec = 'bwp-wbe-lapwb-----w-bbaee-ll'
  for (const sign of [1, -1]) {
    const plan = { front: 0, sides: [spec, '---', ''] }
    const profile = { sign, cascade: plan }
    const style = { floors: 4, shop: true }
    assert.equal(wallPlan(profile), plan)
    let decoded = [],
      cursor = 0
    distantWall({ profile }, style, 0, 83, (a, b, n, lo, hi) => {
      assert.equal(a, cursor)
      cursor = b
      assert.equal(Math.fround(lo), lo)
      assert.equal(Math.fround(hi), hi)
      assert.ok(hi & (1 << 22))
      for (let i = 0; i < n; i++) decoded.push(((i < 11 ? lo : hi) >>> ((i % 11) * 2)) & 3)
    })
    assert.equal(cursor, 1)
    const kinds = { '-': 0, w: 1, b: 2, l: 2, a: 2, p: 3, e: 3 }
    assert.deepEqual(
      decoded,
      Array.from(sign === 1 ? spec : spec.split('').reverse(), (c) => kinds[c]),
    )
    for (const side of [1, 2])
      distantWall({ profile }, style, side, 17, (...a) => assert.deepEqual(a, [0, 1, 1, 0, 0]))
  }
})

test('roof faces reuse the recorded plan, pigment and elevation at either level of detail', () => {
  const color = new T.Color()
  let seen = 0
  for (const r of [...Object.values(surveys), ...Object.values(earlier)]) {
    const pos = [],
      uv = [],
      rgb = []
    skylineRoof(r, { x: -6114, z: 3401 }, 20, pos, uv, rgb, color)
    assert.equal(pos.length % 9, 0)
    assert.equal(pos.length, rgb.length)
    assert.equal(pos.length * 2, uv.length * 3)
    assert.ok(pos.every(Number.isFinite) && rgb.every(Number.isFinite) && uv.every(Number.isFinite))
    const xyz = r[3],
      tri = r[4]
    assert.ok(pos.length >= tri.length * 3)
    for (let i = 0; i < tri.length; i++) {
      const offset = tri[i] * 3
      assert.equal(pos[i * 3], -6114 + xyz[offset] / 100)
      assert.equal(pos[i * 3 + 1], 20 + xyz[offset + 1] / 100)
      assert.equal(pos[i * 3 + 2], 3401 + xyz[offset + 2] / 100)
    }
    seen++
  }
  assert.ok(seen > 8000)
})

test('far road masks recover before the curb and the nearest approach goes first', () => {
  const side = 144
  const p = { x: 72, z: 72 }
  assert.ok(distantPavement(0, 2, side, p))
  assert.ok(!distantPavement(1, 1, side, p))
  const tiles = new Set([
    { i: 0, j: 1, remote: true },
    { i: 1, j: 1, remote: true },
    { i: 0, j: 0, remote: false },
  ])
  const next = pavementUpgrade(tiles, side, p, false)
  assert.equal(next.i, 0)
  next.remote = false
  assert.equal(pavementUpgrade(tiles, side, p, true), null)
  assert.equal(pavementUpgrade(tiles, side, { x: 205, z: 205 }, true).i, 1)
  assert.equal(pavementUpgrade(tiles, side, { x: -500, z: -500 }, false), null)
})

test('the photographer retains his facial pose attributes in both meshes and never cuts the shared body', () => {
  const mesh = faceMesh(5),
    indices = mesh.index.array
  const light = coarsePortrait(indices)
  assert.equal(light.length, indices.length / 4)
  assert.ok(light.every((i) => i >= 0 && i < mesh.attributes.muscles.count))
  const body = new T.BufferGeometry()
  body.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [0, 0.48, 0, 0.1, 0.5, 0, -0.1, 0.51, 0, 0, 0.7, 0, 0, 0.8, 0.1, 0, 0.9, 0],
      3,
    ),
  )
  body.setIndex([0, 1, 2, 3, 4, 5])
  const torso = cameraTorso(body)
  assert.equal(body.index.count, 6)
  assert.equal(torso.index.count, 3)
  assert.ok(body.attributes.position.getY(5) > 0.85)
})

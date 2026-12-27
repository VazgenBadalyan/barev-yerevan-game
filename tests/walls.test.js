import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork } from '../src/streets.js'
import { isStone, isWindow, layout, lit, readWall, readWindow, wallCode, windowCode } from '../src/wallCode.js'
import { cityTint } from '../src/wallTints.js'

const net = makeNetwork(data)
const rgb = (n) => [n >> 16, (n >> 8) & 255, n & 255]
const luma = (n) => rgb(n).reduce((s, v, i) => s + (v / 255) * [0.3, 0.59, 0.11][i], 0)

test('A wall panel keeps its kind, its foot of basalt and the height of the roof edge', () => {
  for (const [kind, foot] of [[1, 0], [32, 0], [32.25, 1], [36.15, 0.625], [39.1, 0.375], [47, 0]])
    for (const top of [-20, 0.4, 14.93, 87.2, 311.6]) {
      const code = Math.fround(wallCode(kind, top)),
        q = readWall(code)
      assert.equal(q.kind, Math.floor(kind))
      assert.equal(q.foot, foot, String(kind))
      assert.ok(Math.abs(q.top - top) <= 0.032, `${top} became ${q.top}`)
      // The shader rounds down. The kind may never turn into its neighbour.
      assert.equal(Math.floor(code + 0.0000019), Math.floor(kind))
    }
  // The floor height of concrete panels is no foot.
  assert.equal(readWall(wallCode(35.3, 20)).foot, 0)
})

test('A window keeps its size, and about a third of the homes have a light on', () => {
  let on = 0
  const n = 2000
  for (let i = 0; i < n; i++) {
    const w = 0.6 + (i % 37) * 0.09,
      h = 0.7 + (i % 23) * 0.07,
      q = readWindow(Math.fround(windowCode(i % 2 ? 48 : 7, w, h, ((i * 733) % n) / n)))
    assert.equal(q.kind, i % 2 ? 48 : 7)
    // Frames may be 9% thicker or thinner, nobody sees that.
    assert.ok(Math.abs(q.w / w - 1) < 0.09 && Math.abs(q.h / h - 1) < 0.09)
    if (q.chance < lit) on++
  }
  assert.ok(on / n > 0.3 && on / n < 0.42, String(on / n))
  assert.ok(readWindow(windowCode(48, 0.4, 0.5, 0.01)).chance >= lit, 'a tiny pane is never lit')
  assert.ok(readWindow(windowCode(8.104, 1.4, 1.6, 0.9)).chance < lit, 'asked for light')
})

test('Panels of concrete, brackets and balusters come out in whole pieces', () => {
  assert.deepEqual(layout(35.3, 13, 15), [0, 4, 0, 5])
  assert.deepEqual(layout(44, 6, 0.4), [0, 10, 0, 1])
  assert.equal(layout(45, 2.4, 0.8)[1], 10)
  assert.equal(layout(32, 5, 5), null)
  for (let kind = 0; kind < 64; kind++) assert.ok(!(isStone(kind) && isWindow(kind)), String(kind))
})

test('Every kind that the houses draw with exists in the shader', () => {
  const shader = readFileSync(new URL('../src/facadeMaterial.js', import.meta.url), 'utf8')
  assert.ok(shader.includes('float wallSurface(') && shader.includes('vec3 wallWindow('))
  // The numbers in the shader and in wallCode.js have to be the same ones.
  assert.ok(shader.includes('*.0625-100.'), 'height of the roof edge')
  assert.ok(shader.includes('*.125, mark=mod(bits,8192.)'), 'height of the foot')
  assert.ok(Math.abs(Math.log2(1.17) - 0.22651) < 1e-4 && shader.includes('*.22651)'), 'size of a window')
})

test('Unmapped houses have the colours of the city: no red brick, dark ones only in the old streets', () => {
  const shades = new Set()
  let dark = 0,
    n = 0
  for (const b of net.blocks) {
    if (!b.profile) continue
    const [c] = b.pts,
      centre = Math.hypot(c.x + 6000, c.z - 3300) < 1250
    const floors = b.profile.floors || Math.max(1, Math.round(b.h / 3.36))
    const tint = cityTint(b, { floors, util: false, formal: false }, floors > 12 ? 'tower' : 'stalin')
    assert.equal(tint, cityTint(b, { floors, util: false, formal: false }, floors > 12 ? 'tower' : 'stalin'))
    const [r, g, blue] = rgb(tint)
    shades.add(tint)
    n++
    if (luma(tint) < 0.42) {
      dark++
      assert.ok(centre && /Abovyan|Aram|Buzand|Hanrapetutyan|Pushkin|Nalbandyan|Teryan/i.test(b.profile.en), b.profile.en)
    } else assert.ok(r - blue < 112 && r < g * 1.45, `${tint.toString(16)} is as red as brick`)
  }
  assert.ok(shades.size > 150, `${shades.size} shades`)
  assert.ok(dark > 5 && dark / n < 0.02, `${dark} black houses of ${n}`)
})

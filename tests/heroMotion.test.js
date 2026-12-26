import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'

const data = JSON.parse(readFileSync(new URL('../src/heroMotion.json', import.meta.url), 'utf8'))
const text = readFileSync(new URL('../src/heroMotion.js', import.meta.url), 'utf8').replace("import data from './heroMotion.json'", 'const data = ' + JSON.stringify(data))
const { heroMotion } = await import('data:text/javascript,' + encodeURIComponent(text))
const skeleton = () => Object.fromEntries(data.joints.map((name) => [name, new T.Bone()]))
const angles = (bones) => data.joints.flatMap((name) => [bones[name].rotation.x, bones[name].rotation.y, bones[name].rotation.z])

test('The recordings run from a stroll to a sprint and close without a jump', () => {
  const speeds = data.steps.map((s) => s.stride / s.time)
  assert.deepEqual([...speeds].sort((a, b) => a - b), speeds)
  assert.ok(speeds[0] < 1.6 && speeds.at(-1) > 5)
  for (const { frames } of data.steps) {
    const leap = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])))
    const usual = Math.max(...frames.slice(1).map((f, i) => leap(f, frames[i])))
    assert.ok(leap(frames.at(-1), frames[0]) <= usual * 1.25)
  }
})

test('Left and right leg take turns, and a step covers the ground he runs over', () => {
  for (const v of [1.4, 3.86, 7.5]) {
    const bones = skeleton(), motion = heroMotion(bones), dt = 1 / 120
    let steps = 0, last = 0, together = 0, frames = 0
    for (let t = 0; t < 6; t += dt) {
      const c = motion.advance(dt, v, 1)
      if (c < last) steps++
      last = c
      motion.pose(1, 1)
      frames++
      if (bones.UpperLeg_L.rotation.x * bones.UpperLeg_R.rotation.x > 0.09) together++
    }
    const stride = (6 * v) / steps
    assert.ok(stride > v * 0.45 && stride < 4.2, `${v} m/s: ${stride} m`)
    assert.ok(together / frames < 0.35)
  }
})

test('From standing to running every joint moves smoothly', () => {
  const bones = skeleton(), motion = heroMotion(bones), dt = 1 / 60
  let before = null
  for (let t = 0; t < 8; t += dt) {
    const v = Math.min(7.5, Math.max(0, t - 1) * 3)
    motion.advance(dt, v, 1)
    motion.pose(Math.min(1, v / 0.85), 1)
    const now = angles(bones)
    if (before) now.forEach((x, i) => assert.ok(Math.abs(x - before[i]) < 0.6, `${t.toFixed(2)} s, ${data.joints[Math.floor(i / 3)]}`))
    before = now
  }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { twoWings, joints as places } from '../src/animalRig.js'
import { at, bones, numbers, posture, skeleton, write } from '../src/birdPose.js'
import { beakTip, coatOf, coats, kinds, pose, posturesOf } from '../src/birdPostures.js'
import { Flock } from '../src/birdMinds.js'
import { birds } from '../tools/animals/birds.mjs'

const J = twoWings.at, { hypot, abs, max, min } = Math
// The bodies as the baker makes them.
const facts = Object.fromEntries(await Promise.all(Object.entries(birds).map(async ([name, make]) => {
  const q = await make()
  return [name, { wings: true, ...q.facts, joints: q.joints }]
})))
const span = (list, a, b) => hypot(...[0, 1, 2].map((k) => list[J[a]][k] - list[J[b]][k]))

// A drawn bird without a page.
class Paper {
  constructor(body, look) {
    this.body = body
    this.look = look
    this.numbers = new Float32Array(numbers)
    this.position = { x: 0, y: 0, z: 0, set(x, y, z) { Object.assign(this, { x, y, z }) } }
    this.shown = false
  }
  show(on) {
    this.shown = on
  }
}
// An open square with a house in the north.
function field({ walls = [], winter = false } = {}) {
  const inside = (x, z, r) => walls.some((w) => x > w.x0 - r && x < w.x1 + r && z > w.z0 - r && z < w.z1 + r)
  const world = {
    player: { x: 0, y: 0, z: 60, vx: 0, vz: 0, speed: 0, driving: false },
    winter, night: 0, away: false, others: [],
    ground: (x, z) => 0.02 * x,
    open: (x, z, r = 0.2) => !inside(x, z, r),
    clear: (x0, z0, x1, z1, but, r = 0.2) => Array.from({ length: 9 }, (_, i) => i / 8).every((t) => !inside(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, r)),
    air: (x, z, y, r = 0.4) => y > 0.02 * x + 0.3 && !walls.some((w) => y < w.high + r && x > w.x0 - r && x < w.x1 + r && z > w.z0 - r && z < w.z1 + r),
    somebody(x, z, r) {
      if (hypot(world.player.x - x, world.player.z - z) < r) return world.player
      return world.others.find((q) => hypot(q.x - x, q.z - z) < r) ?? null
    },
    dogNear: () => null, sight: () => null, tap: () => null,
  }
  return world
}
const flockOf = (plan, world) => {
  const f = new Flock({ x: 0, z: 0, ...plan }, world, Paper, facts)
  assert.ok(f.settle())
  f.show(true)
  return f
}
const run = (f, seconds, each) => { for (let t = 0; t < seconds; t += 1 / 60) f.update(1 / 60), each?.(t) }
// The city at the time of the year when this kind is here.
const fieldFor = (kind, more) => field({ ...more, winter: kinds[kind].season === 'winter' })
const walkers = Object.keys(kinds).filter((k) => kinds[k].body && !kinds[k].endless)

test('a standing bird is the bird as it was made, its feet on the ground', () => {
  for (const [name, q] of Object.entries(facts)) {
    const s = bones(skeleton(q.joints), posture())
    s.place.forEach((p, i) => p.forEach((v, k) => {
      if (/^(wing|wrist|hand)/.test(twoWings.names[i])) return
      assert.ok(abs(v - q.joints[i][k]) < 0.004, `${name} ${twoWings.names[i]}`)
    }))
  }
})

test('no number of a posture is lost, and bones keep their length', () => {
  for (const [name, q] of Object.entries(facts)) {
    const s = skeleton(q.joints), out = new Float32Array(places * 12), list = Object.keys(posturesOf(q.kind, s, q))
    for (const of of list)
      for (const more of [{}, { beat: 0.7, strong: 1 }, { beat: 4, strong: 0.5 }, { glide: 0.2 }]) {
        write(out, 0, bones(s, pose(s, { of, ...more }, q.kind, q)))
        assert.ok(out.every(Number.isFinite), `${name} ${of}`)
        const p = pose(s, { of, ...more }, q.kind, q)
        if (p[at.hide] === 0)
          for (const [a, b] of [['thighL', 'shinL'], ['shinL', 'footL'], ['thighR', 'shinR'], ['shinR', 'footR']]) assert.ok(abs(span(s.place, a, b) - span(s.rest, a, b)) < 0.002, `${name} ${of} ${a}`)
        if (p[at.openL] === 1)
          for (const [a, b] of [['wingL', 'wristL'], ['wristL', 'handL'], ['wingR', 'wristR'], ['wristR', 'handR']]) assert.ok(abs(span(s.place, a, b) - span(s.rest, a, b)) < 0.002, `${name} ${of} ${a}`)
      }
  }
})

test('the beak reaches the ground when it pecks, and does not go into it', () => {
  for (const [name, q] of Object.entries(facts)) {
    if (!walkers.includes(name)) continue
    const s = skeleton(q.joints), tip = beakTip(s, pose(s, 'peck', q.kind, q), q.tip)
    assert.ok(tip[1] < 0.012 && tip[1] > -0.012, `${name} ${tip[1]}`)
    assert.ok(beakTip(s, pose(s, 'feed', q.kind, q), q.tip)[1] > 0.004, name)
  }
})

test('left and right wing do the same', () => {
  for (const [name, q] of Object.entries(facts)) {
    const s = bones(skeleton(q.joints), pose(skeleton(q.joints), { of: 'fly', beat: 1 }, q.kind, q))
    for (const n of ['wrist', 'hand']) {
      const a = s.place[J[n + 'L']], b = s.place[J[n + 'R']]
      assert.ok(abs(a[0] + b[0]) < 1e-4 && abs(a[1] - b[1]) < 1e-4 && abs(a[2] - b[2]) < 1e-4, name)
    }
  }
})

test('on the ground they stay near, never inside each other, and no foot slides', () => {
  for (const kind of walkers) {
    const world = fieldFor(kind), f = flockOf({ kind, count: min(8, kinds[kind].usual[1]) }, world)
    let close = Infinity, slid = 0, moved = 0
    const last = f.birds.map(() => [])
    run(f, 60, () => {
      f.birds.forEach((b, i) => {
        if (b.mode) return (last[i] = [])
        assert.ok(b.beast.numbers.every(Number.isFinite), kind)
        assert.ok(hypot(b.x, b.z) < f.range + f.wide + 1.5, `${kind} went ${hypot(b.x, b.z)}`)
        assert.ok(abs(b.y - world.ground(b.x, b.z)) < 0.03, kind)
        for (const o of f.birds) if (o !== b && !o.mode) close = min(close, hypot(o.x - b.x, o.z - b.z))
        // A foot that is down is where it was.
        b.feet.forEach((q, k) => {
          const old = last[i][k]
          if (old && old.up === 0 && q.up === 0) slid = max(slid, hypot(q.x - old.x, q.z - old.z))
          last[i][k] = { x: q.x, z: q.z, up: q.up }
        })
        moved += b.speed / 60
      })
    })
    assert.ok(close > kinds[kind].room * 0.15, `${kind} ${close}`)
    assert.ok(slid < 0.02, `${kind} slid ${slid}`)
    assert.ok(moved > 0.3, `${kind} moved ${moved}`)
  }
})

test('they do not all do the same at the same time', () => {
  const f = flockOf({ kind: 'pigeon', count: 12 }, field())
  let sum = 0
  for (let i = 0; i < 20; i++) {
    run(f, 1)
    sum += new Set(f.birds.map((b) => b.act)).size
  }
  assert.ok(sum / 20 > 1.6, `${sum / 20}`)
})

test('a frightened group flies up, stays out of the house and lands again nearby', () => {
  for (const kind of walkers) {
    const world = fieldFor(kind, { walls: [{ x0: -14, x1: 14, z0: -24, z1: -14, high: 14 }] }), f = flockOf({ kind, count: min(7, kinds[kind].usual[1]) }, world)
    run(f, 4)
    f.startle(0.5, 0.5)
    let high = 0
    run(f, 45, () => {
      for (const b of f.birds) {
        if (!b.mode) continue
        high = max(high, b.y)
        assert.ok(b.beast.numbers.every(Number.isFinite), kind)
        // Once in a thousand flights a rook brushes the wall with a wing.
        assert.ok(!(b.y < 13.6 && b.x > -13.65 && b.x < 13.65 && b.z > -23.65 && b.z < -14.35), `${kind} in the house at ${b.x} ${b.y} ${b.z}`)
        assert.ok(b.y > world.ground(b.x, b.z) - 0.15, `${kind} under the ground ${b.y}`)
      }
    })
    assert.ok(high > 1, `${kind} rose ${high}`)
    assert.ok(f.birds.every((b) => !b.mode), `${kind} still up`)
    assert.ok(f.birds.every((b) => hypot(b.x, b.z) < f.range + f.wide + 1.5), `${kind} landed far away`)
  }
})

test('they go for somebody who runs, and step aside for somebody who walks slowly', () => {
  const world = field(), f = flockOf({ kind: 'pigeon', count: 8 }, world)
  run(f, 3)
  Object.assign(world.player, { x: f.x, z: f.z + 9, speed: 5, vz: -5 })
  run(f, 2.5, () => (world.player.z = max(f.z + 1.2, world.player.z - 5 / 60)))
  assert.ok(f.flying)
  const calm = field(), g = flockOf({ kind: 'pigeon', count: 1 }, calm), b = g.birds[0]
  run(g, 3)
  Object.assign(calm.player, { x: b.x, z: b.z + 2, speed: 0.6, vz: -0.6 })
  const before = hypot(b.x - calm.player.x, b.z - calm.player.z)
  run(g, 2)
  assert.ok(hypot(b.x - calm.player.x, b.z - calm.player.z) > before)
})

test('small birds are gone at night and come back in the morning, pigeons sleep', () => {
  for (const kind of walkers) {
    const world = fieldFor(kind), f = flockOf({ kind }, world)
    world.player.z = 80
    world.night = 1
    run(f, 40)
    if (kinds[kind].sleeps) assert.ok(f.birds.some((b) => b.here && b.act === 'sleep'), kind)
    else assert.ok(f.birds.every((b) => !b.here && !b.beast.shown), kind)
    world.night = 0
    run(f, 5)
    assert.ok(f.birds.some((b) => b.here && b.beast.shown), kind)
  }
})

test('swifts race through the summer sky and around the towers, and never stop', () => {
  const tower = { x0: 10, x1: 30, z0: 10, z1: 30, high: 45 }, world = field({ walls: [tower] })
  for (let round = 0; round < 6; round++) {
    const f = flockOf({ kind: 'swift', count: 14, range: 90 }, world)
    assert.equal(f.birds.filter((b) => b.beast.shown).length, 14)
    const last = f.birds.map((b) => [b.x, b.y, b.z])
    run(f, 40, () => f.birds.forEach((b, i) => {
      const [x, y, z] = last[i], step = hypot(b.x - x, b.y - y, b.z - z)
      assert.ok(b.beast.numbers.every(Number.isFinite))
      assert.ok(step < 2.2, `jumps ${step}`)
      assert.ok(b.y > 8 && b.y < 90 && hypot(b.x, b.z) < 125, `${b.x} ${b.y} ${b.z}`)
      assert.ok(!(b.y < 45 && b.x > 10 && b.x < 30 && b.z > 10 && b.z < 30), 'in the tower')
      last[i] = [b.x, b.y, b.z]
    }))
  }
  const cold = new Flock({ kind: 'swift', x: 0, z: 0 }, field({ winter: true }), Paper, facts)
  assert.ok(cold.settle())
  cold.show(true)
  assert.ok(cold.birds.every((b) => !b.beast.shown))
})

test('at dusk crows gather over the roofs, and later they leave together', () => {
  const world = field()
  const f = flockOf({ kind: 'crow', gather: true, count: 24, range: 70 }, world)
  assert.ok(f.birds.every((b) => !b.beast.shown))
  world.night = 0.3
  run(f, 4)
  assert.ok(f.birds.every((b) => b.here && b.beast.shown))
  // They come from far away, nobody appears over one's head.
  assert.ok(f.birds.every((b) => hypot(b.x, b.z) > 60), `${min(...f.birds.map((b) => hypot(b.x, b.z)))}`)
  let fast = 0
  let last = f.birds.map((b) => [b.x, b.z])
  run(f, 40, () => {
    f.birds.forEach((b, i) => (fast = max(fast, hypot(b.x - last[i][0], b.z - last[i][1]))))
    last = f.birds.map((b) => [b.x, b.z])
  })
  // From far away they are drawn in every third picture.
  assert.ok(fast * 20 < 45, `${fast * 20}`)
  assert.ok(f.birds.every((b) => hypot(b.x, b.z) < 110 && b.y > 12))
  world.night = 0.8
  run(f, 12)
  assert.ok(f.birds.some((b) => b.here && b.beast.shown))
  run(f, 90)
  assert.ok(f.birds.every((b) => !b.here && !b.beast.shown))
})

test('pigeons walk to the water, drink and go on', () => {
  const world = field(), seen = new Set()
  world.tap = (me, reach) => (hypot(me.x - 2, me.z) < reach ? { x: 2, z: 0.2, yaw: Math.PI, y: 0 } : null)
  const f = flockOf({ kind: 'pigeon', count: 3 }, world)
  for (const b of f.birds) b.thirst = 0
  let near = Infinity
  run(f, 90, () => f.birds.forEach((b) => {
    seen.add(b.act)
    if (b.act === 'drink') near = min(near, hypot(b.x - 2, b.z - 0.2))
  }))
  assert.ok(seen.has('drink') && seen.has('swallow'))
  assert.ok(near < 0.25)
})

test('a flock costs little', () => {
  const world = field(), f = flockOf({ kind: 'pigeon', count: 15 }, world)
  world.player.z = 20
  run(f, 5)
  // The quickest of six runs, in the time of this process only: other programs do not count.
  const each = min(...Array.from({ length: 6 }, () => {
    const start = process.cpuUsage()
    run(f, 10)
    const { user, system } = process.cpuUsage(start)
    return (user + system) / 1000 / 600
  }))
  assert.ok(each < 0.2, `${each} ms a picture`)
})

test('every kind has a body and coats', () => {
  for (const [name, k] of Object.entries(kinds)) {
    if (!k.body) continue
    assert.ok(facts[k.body], name)
    assert.ok(coats[name], name)
    assert.equal(typeof coatOf(name, 0).base, 'number')
  }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { at, blend, bones, mirrored, numbers, posture, skeleton, write } from '../src/animalPose.js'
import { postures } from '../src/animalPostures.js'
import { postures as catPostures } from '../src/catPostures.js'
import { fourLegs, twoWings, joints, stuff } from '../src/animalRig.js'
import { animals } from '../src/animalFacts.js'
import { stones } from '../src/animalStones.js'
import { Gait } from '../src/animalGait.js'
import { reaching } from '../src/animalDrink.js'
import { lowest, points } from '../tools/animals/settle.mjs'
import plan from '../src/animalPlan.json' with { type: 'json' }
import known from '../tools/animals/city/dogs.json' with { type: 'json' }

const J = fourLegs.at
const walkers = Object.entries(animals).filter(([, q]) => !q.wings)
const dogs = walkers.filter(([, q]) => !q.cat)
const file = readFileSync(new URL('../public/models/animals.glb', import.meta.url)),
  near = readFileSync(new URL('../public/models/animals-near.glb', import.meta.url))

test('every joint hangs on one that comes before it', () => {
  for (const rig of [fourLegs, twoWings]) {
    assert.ok(rig.names.length <= joints)
    rig.parents.forEach((parent, i) => assert.ok(parent < i))
  }
  for (const [name, q] of Object.entries(animals)) assert.equal(q.joints.length, (q.wings ? twoWings : fourLegs).names.length, name)
})

test('a standing animal is the animal as it was made', () => {
  for (const [name, q] of walkers) {
    const s = bones(skeleton(q.joints), postures.stand)
    s.place.forEach((p, i) => p.forEach((v, k) => assert.ok(Math.abs(v - q.joints[i][k]) < 0.004, `${name} ${fourLegs.names[i]}`)))
  }
})

test('left and right are the same in postures that are the same on both sides', () => {
  for (const name of ['stand', 'sit', 'sniff', 'bow'])
    for (const [body, q] of walkers) {
      const s = bones(skeleton(q.joints), postures[name])
      for (const part of ['fore', 'paw', 'shin', 'heel']) {
        const a = s.place[J[part + 'L']], b = s.place[J[part + 'R']]
        assert.ok(Math.abs(a[0] + b[0]) < 0.01 && Math.abs(a[1] - b[1]) < 0.01 && Math.abs(a[2] - b[2]) < 0.01, `${body} ${name} ${part}`)
      }
    }
})

test('a dog can lie on either side: the other one is the same in a mirror', () => {
  const twin = fourLegs.names.map((name) => J[name.replace(/L$/, '#').replace(/R$/, 'L').replace('#', 'R')])
  for (const name of ['lie', 'rest', 'side', 'curl'])
    for (const [body, q] of dogs) {
      const a = bones(skeleton(q.joints), postures[name]), b = bones(skeleton(q.joints), mirrored(postures[name]))
      twin.forEach((other, i) => {
        const p = a.place[i], r = b.place[other]
        assert.ok(Math.hypot(p[0] + r[0], p[1] - r[1], p[2] - r[2]) < 0.012, `${body} ${name} ${fourLegs.names[i]}`)
      })
    }
})

test('bones keep their length in every posture and between them', () => {
  const p = new Float32Array(numbers), names = Object.keys(catPostures)
  for (const [body, q] of walkers) {
    const s = skeleton(q.joints)
    for (const a of names)
      for (const t of [0, 0.4]) {
        bones(s, blend(p, catPostures[a], catPostures.stand, t))
        for (const [top, low] of [['thighL', 'shinL'], ['shinL', 'heelL'], ['foreR', 'pawR'], ['neck', 'head'], ['spine', 'chest']]) {
          const span = (list) => Math.hypot(...[0, 1, 2].map((k) => list[J[top]][k] - list[J[low]][k]))
          assert.ok(Math.abs(span(s.place) - span(s.rest)) < 0.006, `${body} ${a} ${top}`)
        }
        const out = new Float32Array(joints * 12)
        write(out, 0, s)
        assert.ok(out.every(Number.isFinite))
      }
  }
})

test('lying and sitting bodies rest on the ground, not in it and not above', async () => {
  for (const [body, q] of walkers) {
    const list = await points(file, body + '-1'), all = q.cat ? catPostures : postures
    const s = skeleton(q.joints)
    for (const name of ['stand', 'sit', 'lie', 'rest', 'side', 'curl', ...(q.cat ? ['loaf'] : [])]) {
      const p = Float32Array.from(all[name])
      for (const [k, v] of Object.entries(q.settle?.[name] ?? {})) p[at[k]] += v
      const low = lowest(s, list.filter((c) => c.stuff !== 6), p)
      assert.ok(low > -0.03 && low < 0.012, `${body} ${name} ${low.toFixed(3)}`)
    }
  }
})

test('a paw on the ground stays where it is while the body goes on', () => {
  const [body, q] = dogs[0], s = skeleton(q.joints), gait = new Gait(s, 1), floor = () => 0
  const p = new Float32Array(numbers)
  gait.land(0, 0, 0, floor)
  let z = 0, last = null, slid = 0, steps = 0
  for (let i = 0; i < 240; i++) {
    z += 1.1 / 60
    gait.update(1 / 60, 0, z, 0, 1.1, 0, floor)
    p.set(postures.stand)
    gait.write(p, 0, 0, z, 0)
    bones(s, p)
    const paw = s.place[J.pawL], now = { y: paw[1], z: paw[2] + z }
    if (last && now.y < 0.002 + q.joints[J.pawL][1] && last.y < 0.002 + q.joints[J.pawL][1]) (slid += Math.abs(now.z - last.z)), steps++
    last = now
  }
  assert.ok(steps > 40, body)
  assert.ok(slid / steps < 0.004, `slides ${(slid / steps).toFixed(4)} m each picture`)
})

test('posture() mirrors pairs and refuses numbers that do not exist', () => {
  const p = posture({ xF: 0.1, ear: 0.3 })
  assert.equal(p[at.xFR], -p[at.xFL])
  assert.equal(p[at.earL], p[at.earR])
  assert.throws(() => posture({ wing: 1 }))
})

test('the dogs of the plan are the dogs that people know', () => {
  const alive = known.dogs.filter((q) => q.alive !== false), named = plan.dogs.filter((q) => q.name)
  assert.equal(named.length, alive.length)
  // Gerda died in February 2026.
  assert.ok(!named.some((q) => q.name.en === 'Gerda'))
  for (const q of named) {
    const real = alive.find((d) => d.name.en === q.name.en)
    assert.ok(real && Math.hypot(real.x - q.x, real.z - q.z) < 1, q.name.en)
    for (const lang of ['en', 'hy', 'ru']) assert.ok(q.name[lang])
  }
  assert.equal(new Set(named.map((q) => q.name.en)).size, named.length)
})

test('everybody in the plan has a body, a believable size and room around', () => {
  for (const q of [...plan.dogs, ...plan.cats]) {
    assert.ok(animals[q.body], q.body)
    assert.ok(q.size > 0.45 && q.size < 1.4, `${q.name?.en} ${q.size}`)
    for (const key of ['base', 'dark', 'white', 'patch']) assert.match(q.look[key], /^#[0-9a-f]{6}$/)
  }
  // Friends may lie close together, nobody lies on another one.
  plan.dogs.forEach((a, i) => plan.dogs.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 1.5 || a.x === b.x)))
})

test('a dog at a pulpulak has its forepaws on the rim, its hind paws on the ground and its mouth at the water', () => {
  for (const [name, facts] of Object.entries(animals)) {
    if (facts.wings || facts.cat || facts.high < 0.45) continue
    const s = skeleton(facts.joints)
    for (const stone of [{ r: 0.15, rim: 0.92, high: 1.02 }, { r: 0.33, rim: 0.84, high: 1 }]) {
      const edge = 0.98 * s.high, water = edge + stone.r, got = reaching(s, 1, { edge, water, rim: stone.rim, high: stone.high })
      if (!got) continue
      bones(s, got.over)
      for (const side of ['L', 'R']) {
        const paw = s.place[fourLegs.at['paw' + side]], toe = s.place[fourLegs.at['toe' + side]]
        assert.ok(paw[1] > stone.rim && paw[1] < stone.rim + 0.2, `${name}: forepaw at ${paw[1]}`)
        assert.ok(paw[2] > edge - 0.12 && paw[2] < water, `${name}: forepaw ${paw[2]} not over the rim at ${edge}`)
        assert.ok(toe[1] > 0 && toe[1] < 0.1 && toe[2] < edge - 0.05, `${name}: hind paw at ${toe[1]}`)
      }
      const jaw = s.place[fourLegs.at.jaw]
      assert.ok(Math.hypot(jaw[1] - stone.high, jaw[2] - water) < 0.36 * s.high + 0.1, `${name}: the mouth is ${Math.hypot(jaw[1] - stone.high, jaw[2] - water)} from the water`)
      for (const p of [got.rise, got.over]) assert.ok(p.every(Number.isFinite))
    }
  }
})

test('a small dog does not try to climb a high stone', () => {
  const s = skeleton(animals.shepherd.joints)
  assert.equal(reaching(s, 0.5, { edge: 0.3, water: 0.45, rim: 0.92, high: 1.02 }), null)
})

test('eyes and nose stay on the face however the neck bends', async () => {
  for (const [body, q] of walkers) {
    const list = await points(near, body + '-0')
    for (const part of [stuff.nose, stuff.eye]) {
      const some = list.filter((c) => c.stuff === part && c.p[0] >= 0)
      const middle = [0, 1, 2].map((k) => some.reduce((s, c) => s + c.p[k], 0) / some.length)
      const fur = list.filter((c) => c.stuff === stuff.fur && Math.hypot(...c.p.map((v, k) => v - middle[k])) < q.joints[J.chest][1] * 0.08)
      const loose = Math.max(0, ...fur.map((c) => c.by.reduce((s, [j, w]) => s + (['head', 'jaw', 'earL', 'earR', 'tipL', 'tipR'].includes(fourLegs.names[j]) ? 0 : w), 0)))
      assert.ok(loose < 0.06, `${body}: ${loose.toFixed(2)} of the skin around it goes with the neck`)
    }
  }
})

test('animals know the steps that people walk through', () => {
  // Below the shop windows of Northern Avenue, and the pavement in front of them.
  let on = 0
  for (let z = 3218; z < 3230; z += 0.5) for (let x = -6003; x < -5996; x += 0.25) on += stones.at(x, z)
  assert.ok(on > 15, `${on}`)
  assert.equal(stones.at(-6012, 3225, 0.3), false)
  stones.off = true
  assert.equal(stones.at(-6003, 3218, 6), false)
  stones.off = false
})

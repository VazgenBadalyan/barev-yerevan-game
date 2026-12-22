import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, kond, distance, east, south } from '../src/streets.js'
import {
  schoolPorch,
  columns,
  fence,
  rustaveliWalk,
  rustaveliStops,
  rustaveliResidents,
  rustaveliTrees,
  inRustaveliPassage,
  vineStop,
  vineCourtStop,
} from '../src/rustaveliPlan.js'
import { rustaveliHouse, rustaveliFace, rustaveliHomes, markRustaveliDoor } from '../src/rustaveliHomes.js'
import { addressIndex, key } from '../src/address.js'
import { vineCourt, courtStairs, courtDatum, inVineCourt } from '../src/vineCourtPlan.js'
import { vineWall, courtyardFace } from '../src/vineCourtWalls.js'
import { walkingLeg } from '../src/driveRoute.js'
import { ground } from '../src/terrain.js'
import { checkFront } from './checkFront.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const homes = net.blocks.filter((b) => rustaveliHomes.has(b.id))
function open(p) {
  const y = ground(p.x, p.z)
  assert.ok(
    Number.isFinite(y) && !net.solid(p.x, p.z, y) && !net.contact(p.x, p.z, 0.48, y),
    JSON.stringify([p.x - east, p.z - south]),
  )
}
function clear(a, b) {
  const n = Math.ceil(distance(a, b) * 6)
  for (let k = 0; k <= n; k++) {
    const p = { x: a.x + ((b.x - a.x) * k) / n, z: a.z + ((b.z - a.z) * k) / n }
    open(p)
  }
}

test('Rustaveli and Kond 1st Street have wall plans at every numbered parcel beside the old mosque', () => {
  const streets = net.blocks.filter((b) => ['Rustaveli Street', 'Kond 1st Street'].includes(b.profile.en))
  assert.equal(streets.length, 82)
  assert.deepEqual(
    streets.filter((b) => !rustaveliHomes.has(b.id)).map((b) => b.id),
    [566150296],
  )
  assert.equal(homes.length, 81)
  for (const b of homes) {
    const q = rustaveliHouse(b)
    assert.equal(Object.values(q.faces).join('').match(/[agd]/g)?.length, 1, String(b.id))
    if (b.profile.floors) assert.equal(q.floors, b.profile.floors)
    if (q.gallery != null) assert.ok(q.floors > 1 && q.faces[q.gallery])
    for (const [k, line] of Object.entries(q.faces)) {
      assert.match(line, /^[.gadwsif]+$/)
      assert.ok(distance(b.pts[k], b.pts[(Number(k) + 1) % b.pts.length]) > 1.67 * line.length)
    }
    let k = 0
    checkFront(b, () => rustaveliFace(q, k++))
  }
})
test('The drawn doorways face open ground, and recorded entrances take precedence', () => {
  const ix = addressIndex(net)
  for (const b of homes) {
    const { gate: g } = b.profile
    open({ x: g.x + g.nx, z: g.z + g.nz })
    const profile = { ...b.profile, pin: 36, gate: undefined }
    markRustaveliDoor({ ...b, profile })
    assert.equal(profile.gate, undefined)
  }
  const entries = [...new Set(ix.matches.values())].filter((q) => rustaveliHomes.has(q.id))
  assert.equal(entries.length, 78)
  for (const entry of entries) open(ix.locate(entry).walk.at(-1))
  assert.equal(ix.locate(ix.matches.get(key('Rustaveli 17'))).name, 'Rustaveli School')
  assert.equal(ix.locate(ix.matches.get(key('Ռուստավելի 26/2'))).name, 'Grape alley')
})
test('The lane walk guides the player to School 23 without going through the fence or columns', () => {
  for (const stop of rustaveliStops) assert.ok(kond.includes(stop))
  const a = rustaveliWalk.walk
  const drop = net.nearest(a[0].x, a[0].z, true)
  let length = 0
  for (let j = 1; j < a.length; j++) {
    clear(a[j - 1], a[j])
    length += distance(a[j - 1], a[j])
    const leg = walkingLeg(a[j - 1], drop, a)
    assert.equal(leg.at(-1), a.at(-1))
    assert.ok(leg.length <= a.length - j + 1)
  }
  assert.equal(Math.round(length), 332)
  clear(a.at(-1), schoolPorch.world(0, 0.93))
  for (const p of [...columns.map((x) => schoolPorch.world(x, 2.08)), schoolPorch.world(fence.x, fence.z)])
    assert.ok(net.solid(p.x, p.z, ground(p.x, p.z)))
})
test('The first twenty metres of Grape alley are clear on foot and the schoolyard paths avoid scenery', () => {
  const a = vineStop.lookout
  assert.ok(inRustaveliPassage(a))
  clear(a, { x: a.x + Math.sin(a.yaw) * 20, z: a.z - Math.cos(a.yaw) * 20 })
  for (const [, x, z, u, v] of rustaveliResidents)
    clear({ x: x + east, z: z + south }, { x: u + east, z: v + south })
  for (const [x, z] of rustaveliTrees) open({ x: x + east, z: z + south })
})

test('The Kond courtyard route clears the walls and both flights climb to the door sill', () => {
  const { walk, lookout } = vineCourtStop
  assert.ok(inVineCourt(lookout))
  for (let i = 1; i < walk.length; i++) clear(walk[i - 1], walk[i])
  for (let s of courtStairs) {
    let y = 0
    for (let k = 0; k < s.count; k++) {
      const p = vineCourt.world(s.x, s.z - (k + 0.5) * s.depth)
      open(p)
      const next = ground(p.x, p.z) - courtDatum
      assert.ok(Math.abs(next - s.y - s.rise * (k + 1)) < 1e-6)
      assert.ok(next > y)
      y = next
    }
    assert.ok(Math.abs(y - 1.661) < 1e-5)
  }
})

test('Kond courtyard walls line up with the eaves and keep positive window spans on the slope', () => {
  let faces = 0
  for (const b of net.blocks)
    for (const [k, a] of b.pts.entries()) {
      if (!vineWall(b.id, k)) continue
      faces++
      const e = b.pts[(k + 1) % b.pts.length]
      const w = distance(a, e),
        top = b.h + Math.max(...b.pts.map((p) => ground(p.x, p.z)))
      const grade = (x) => ground(a.x + (e.x - a.x) * (0.5 + x / w), a.z + (e.z - a.z) * (0.5 + x / w))
      let panels = 0
      courtyardFace(
        b,
        k,
        {
          panel(x, lo, hi, z, width, tint, atlas) {
            assert.ok(
              [x, lo, hi, z, width, tint, atlas].every(Number.isFinite) && hi > lo && width > 0,
              String(b.id),
            )
            panels++
          },
          quad(points) {
            assert.ok(points.flat().every(Number.isFinite))
          },
        },
        w,
        top,
        grade,
      )
      assert.ok(panels > 0)
    }
  assert.equal(faces, 11)
})

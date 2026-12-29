// The dogs and cats of Yerevan: who lives where stands in animalPlan.json. Only those near
// the player are awake; the others wait where they were. What an animal may ask about the
// city around it (is this free, where is water, who comes there) is answered here too.
import { streets, size as district, insidePolygon } from './streets.js'
import { kerbField } from './passersbyPlan.js'
import { herdHere } from './animalHerd.js'
import { inBasin } from './basin.js'
import { winter } from './season.js'
import { evening } from './squareShow.js'
import { Dog } from './dogMind.js'
import { Cat } from './catMind.js'
import { Flock } from './birdMinds.js'
import { kinds } from './birdPostures.js'
import { Beast } from './animalHerd.js'
import { animals } from './animalFacts.js'
import { stones } from './animalStones.js'
import { gerdaWater } from './gerdaMemorialPlan.js'
import { bowing } from './animalBowl.js'

const { sin, cos, hypot, min, max, PI, random, ceil, abs, sqrt } = Math
const wake = 125,
  sleep = 150

// How high the house here is, with its roof; nothing where none stands. Asked for squares
// of 4 m and kept, birds ask often.
const tops = new Map()
export function houseTop(x, z) {
  const i = Math.round(x / 4), j = Math.round(z / 4), key = i * 65536 + j
  let top = tops.get(key)
  if (top === undefined) {
    top = -Infinity
    const a = i * 4, b = j * 4
    for (const q of streets.features(Math.floor(a / district), Math.floor(b / district)))
      if (q.h && q.type !== 'park' && insidePolygon(q.pts, a, b)) top = Math.max(top, q.h + 3)
    if (tops.size > 6000) tops.clear()
    tops.set(key, top)
  }
  return top
}

// Pools and ponds of the map, with their rim. Most squares of the city have none.
const ponds = new Map()
export function inPond(x, z, rim = 0.7) {
  const i = Math.floor(x / district), j = Math.floor(z / district), key = i * 65536 + j
  let list = ponds.get(key)
  if (!list) ponds.set(key, (list = streets.features(i, j).filter((q) => q.type === 'park' && q.w === 2)))
  for (const { pts } of list) {
    if (insidePolygon(pts, x, z)) return true
    for (let k = 0, l = pts.length - 1; k < pts.length; l = k++) {
      const a = pts[l], dx = pts[k].x - a.x, dz = pts[k].z - a.z, t = max(0, min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)))
      if (hypot(x - a.x - dx * t, z - a.z - dz * t) < rim) return true
    }
  }
  return false
}

// city: { ground(x, z), blocked(x, z, r, y), deck(x, z, y) height of a car there,
//   crowd: [{ body, inactive }], others: whom people walk around, taps(x, z, r) }
export function animalCity(city, plan) {
  const awake = new Map(),
    field = {}
  const player = { x: 0, y: 0, z: 0, vx: 0, vz: 0, speed: 0, driving: false }
  const world = {
    player,
    winter: false,
    time: 0, // seconds in this city, for what an animal remembers
    night: 0,
    away: false, // nobody is in the street: a visit indoors, a film
    tending: null, // the one he strokes or feeds; the other dogs only watch
    ground: city.ground,
    // Room for paws: pavement, square or lawn, no wall, no car, never the carriageway or a pool.
    open(x, z, r = 0.28) {
      if (!streets.contains(x, z) || inBasin(x, z)) return false
      if (kerbField(streets, x, z, field).d < 0.25 + r * 0.5) return false
      const y = city.ground(x, z)
      return Number.isFinite(y) && !inPond(x, z) && !stones.at(x, z, r) && !city.blocked(x, z, r, y) && !(city.deck(x, z, r) > y + 0.15)
    },
    // On a street, or so near its kerb that a car would touch it.
    road: (x, z) => kerbField(streets, x, z, field).d < 0.35,
    // Like open, but also in the middle of a street: for the way across.
    bare(x, z, r = 0.2) {
      const y = city.ground(x, z)
      return streets.contains(x, z) && Number.isFinite(y) && !inBasin(x, z) && !stones.at(x, z, r) && !city.blocked(x, z, r, y) && !(city.deck(x, z, r) > y + 0.15)
    },
    clear(x0, z0, x1, z1, but = 0, r = 0.24) {
      const l = hypot(x1 - x0, z1 - z0), n = ceil((l - but) / 0.4)
      let last = city.ground(x0, z0)
      for (let i = 1; i <= n; i++) {
        const t = min(1, (i * 0.4) / l), x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t
        if (!world.open(x, z, r)) return false
        const y = city.ground(x, z)
        if (abs(y - last) > 0.3) return false
        last = y
      }
      return true
    },
    // Free air for a bird at this height: over a roof, or where no house is.
    air(x, z, y, r = 0.4) {
      const floor = city.ground(x, z), top = houseTop(x, z)
      return y > floor + 0.3 && (top > 0 ? y > floor + top : y > floor + 14 || !city.blocked(x, z, r, y))
    },
    houseTop,
    findOpen(x, z, reach, r = 0.35) {
      for (let i = 0; i < 40; i++) {
        const d = (reach * i) / 40, a = i * 2.4, q = { x: x + sin(a) * d, z: z + cos(a) * d }
        if (world.open(q.x, q.z, r)) return q
      }
      return null
    },
    // Can a body this high lie here with its nose towards yaw? Head, back and tail need room.
    fits(x, z, yaw, high) {
      const u = sin(yaw), w = cos(yaw)
      for (const [along, across, r] of [[1.25, 0, 0.12], [0.6, 0, 0.18], [-0.6, 0, 0.18], [-1.1, 0, 0.08], [0, 0.5, 0.08], [0, -0.5, 0.08]]) {
        const a = along * high, b = across * high
        if (!world.open(x + u * a + w * b, z + w * a - u * b, r)) return false
      }
      return true
    },
    // A good place to lie: off the way of the people, with something at its back.
    restSpot(x, z, reach, high = 0.5) {
      let best = null, most = -Infinity
      for (let i = 0; i < 26; i++) {
        const d = reach * sqrt(random()), a = random() * 2 * PI, q = { x: x + sin(a) * d, z: z + cos(a) * d }
        if (!world.open(q.x, q.z, 0.2)) continue
        const kerb = kerbField(streets, q.x, q.z, field).d
        // Something behind it, open space in front.
        let back = null
        const first = (random() * 8) | 0
        for (let k = 0; k < 8 && back == null; k++) {
          const b = ((first + k) * PI) / 4
          if (!world.open(q.x + sin(b) * (0.6 + high * 0.6), q.z + cos(b) * (0.6 + high * 0.6), 0.1)) back = b
        }
        const score = random() * 0.8 - d * 0.03 + (kerb < 2.6 ? -1.6 : 0) + (back == null ? 0 : 0.9) - (world.somebody(q.x, q.z, 1.1) ? 3 : 0)
        if (score <= most) continue
        // It lies along the wall, otherwise as it likes.
        const lies = back == null ? random() * 2 * PI : back + (random() < 0.5 ? 1 : -1) * (PI / 2) + (random() - 0.5) * 0.5
        const yaw = [lies, lies + PI, lies + 0.5, lies - 0.5, lies + PI / 2].find((w) => world.fits(q.x, q.z, w, high))
        if (yaw == null) continue
        most = score
        best = { ...q, yaw }
      }
      return best
    },
    somebody(x, z, r, but = null) {
      if (hypot(player.x - x, player.z - z) < r + (player.driving ? 1 : 0)) return player
      for (const { body, inactive } of city.crowd) if (!inactive && hypot(body.pos.x - x, body.pos.z - z) < r) return body.pos
      for (const a of awake.values()) if (a !== but && hypot(a.x - x, a.z - z) < r) return a
      return null
    },
    // Something worth a look: another animal, somebody who walks, a car.
    sight(x, z, reach, but) {
      const list = []
      for (const a of awake.values()) if (a !== but && a.speed > 0.1 && hypot(a.x - x, a.z - z) < reach) list.push({ x: a.x, y: a.y + a.high, z: a.z })
      for (const { body, inactive } of city.crowd) if (!inactive && hypot(body.pos.x - x, body.pos.z - z) < reach) list.push({ x: body.pos.x, y: body.pos.y + 1.5, z: body.pos.z })
      return list.length ? list[(random() * list.length) | 0] : null
    },
    dogNear(x, z, r) {
      for (const a of awake.values()) if (a instanceof Dog && a.name !== 'curl' && a.name !== 'side' && hypot(a.x - x, a.z - z) < r) return a
      return null
    },
    // Where this animal can drink nearby: { x, z, yaw } to stand there, y the height of the
    // water, and stone when the water is up on a rim it can only reach on its hind legs.
    tap(me, reach) {
      const q = (me.facts.wings ? null : gerdaWater(me.x, me.z, reach, city.ground)) ?? city.taps(me.x, me.z, reach)
      if (!q) return null
      const here = Math.atan2(me.x - q.x, me.z - q.z)
      // A bowl made for them: the mouth comes to the water behind the rim, cats use it too.
      if (q.bowl) {
        const bow = (me.bow ??= bowing(me, q.water)), d = bow.ahead + Math.min(0.16, max(0.11, 0.43 - bow.ahead))
        for (const turn of [0, 0.5, -0.5, 1, -1, 1.7, -1.7, 2.4, -2.4]) {
          const a = here + turn, x = q.x + sin(a) * d, z = q.z + cos(a) * d
          if (world.open(x, z, 0.14) && world.clear(me.x, me.z, x, z, 0.1, 0.16)) return { x, z, yaw: a + PI, y: q.ground + q.water, stone: null, bow }
        }
        return null
      }
      // A dog gets its paws up to twice its height, where the stone is not too wide. Into a
      // low basin it just bows.
      const low = q.rim < me.high * 1.05
      if (!me.facts.cat && q.rim < me.high * 2.12)
        for (const turn of [0, 0.5, -0.5, 1, -1, 1.7, -1.7, 2.4, -2.4, PI]) {
          const a = here + turn, edge = q.edge(a), d = low ? max(edge + 0.5 * me.high, 0.97 * me.high) : edge + 0.98 * me.high
          if (edge > 0.7 * me.high) continue
          const x = q.x + sin(a) * d, z = q.z + cos(a) * d
          if (world.open(x, z, 0.2) && world.clear(me.x, me.z, x, z)) return { x, z, yaw: a + PI, y: q.ground + q.water, stone: low ? null : q }
        }
      // Too small for that, or a cat: the puddle at the foot.
      const w = q.puddle
      if (!w || random() < 0.3) return null
      for (const turn of [0, 0.7, -0.7, 1.5, -1.5, 2.3, -2.3, PI]) {
        const a = Math.atan2(me.x - w.x, me.z - w.z) + turn, d = me.high * 1.05, x = w.x + sin(a) * d, z = w.z + cos(a) * d
        if (world.open(x, z, 0.12) && world.clear(me.x, me.z, x, z)) return { x, z, yaw: a + PI, y: city.ground(w.x, w.z) }
      }
      return null
    },
    // The bonnet of a parked car nearby.
    bonnet(x, z, reach) {
      return city.bonnet?.(x, z, reach) ?? null
    },
  }
  const everyone = [...plan.dogs.map((q) => ({ ...q, kind: Dog })), ...plan.cats.map((q) => ({ ...q, kind: Cat }))]
  const flocks = (plan.birds ?? []).filter((q) => animals[kinds[q.kind]?.body]), flying = new Map()
  let turn = 0, bird = 0, gone = false
  function look() {
    // A few of them each time, nobody notices.
    for (let i = 0; i < 6 && everyone.length; i++) {
      const q = everyone[turn++ % everyone.length], a = awake.get(q)
      const d = hypot((a?.x ?? q.x) - player.x, (a?.z ?? q.z) - player.z)
      if (!a && d < wake) {
        const it = new q.kind(q, world)
        if (!it.settle()) {
          q.x += (random() - 0.5) * 6
          q.z += (random() - 0.5) * 6
          continue
        }
        awake.set(q, it)
        it.beast.show(true)
      } else if (a && d > sleep && !q.kept) {
        a.beast.show(false)
        awake.delete(q)
      }
    }
    for (let i = 0; i < 4 && flocks.length; i++) {
      const q = flocks[bird++ % flocks.length], f = flying.get(q), d = hypot((f?.x ?? q.x) - player.x, (f?.z ?? q.z) - player.z)
      if (!f && d < wake) {
        const it = new Flock(q, world, Beast)
        if (!it.settle()) continue
        flying.set(q, it)
        it.show(true)
      } else if (f && d > sleep + 30) {
        f.show(false)
        flying.delete(q)
      }
    }
  }
  return {
    world,
    awake,
    flying,
    // p: the player; vx, vz: his speed in the street or that of his car.
    update(dt, p, { vx = 0, vz = 0, driving = false, away = false } = {}) {
      if (gone || !herdHere()) return
      Object.assign(player, { x: p.x, y: p.y, z: p.z, vx, vz, speed: hypot(vx, vz), driving })
      world.winter = !!winter.value
      world.night = evening.value
      world.away = away
      world.time += dt
      look()
      city.others.length = 0
      for (const a of awake.values()) {
        if (a.perch == null) city.others.push(a.near)
        const d = hypot(a.x - player.x, a.z - player.z)
        // From far away two pictures a movement are enough.
        a.owed = (a.owed ?? 0) + dt
        if (d > 70 ? a.owed < 0.1 : d > 34 ? a.owed < 0.045 : false) continue
        a.update(Math.min(0.12, a.owed))
        a.owed = 0
      }
      for (const f of flying.values()) f.update(dt)
    },
    // Nobody steps on a dog: how far somebody of this width has to move aside, or nothing.
    aside(x, z, y, r = 0.24) {
      for (const a of awake.values()) {
        if (abs(a.x - x) > 1.6 || abs(a.z - z) > 1.6 || a.speed > 0.5 || a.perch != null || a.care || a.high < 0.24 || y > a.y + a.high) continue
        const u = sin(a.yaw), w = cos(a.yaw), t = max(-0.6 * a.high, min(0.75 * a.high, (x - a.x) * u + (z - a.z) * w))
        const dx = x - a.x - u * t, dz = z - a.z - w * t, d = hypot(dx, dz), room = r + a.high * 0.3
        if (d >= room || d < 1e-4) continue
        a.touched?.()
        return { x: (dx / d) * (room - d), z: (dz / d) * (room - d) }
      }
      return null
    },
    // Water, snow or a loud noise at a place.
    scare(x, z, r = 2.5) {
      for (const a of awake.values()) if (hypot(a.x - x, a.z - z) < r) a.startle(x, z)
      for (const f of flying.values()) if (hypot(f.x - x, f.z - z) < r + 5) f.startle(x, z)
    },
    // The nearest animal with a name, for the label above it.
    named(x, z, r = 4.5) {
      let best = null, most = r
      for (const [q, a] of awake) {
        const d = hypot(a.x - x, a.z - z)
        if (q.name && d < most) (most = d), (best = a)
      }
      return best
    },
    forget() {
      gone = true
      for (const a of awake.values()) a.beast.show(false)
      awake.clear()
      for (const f of flying.values()) f.show(false)
      flying.clear()
    },
  }
}

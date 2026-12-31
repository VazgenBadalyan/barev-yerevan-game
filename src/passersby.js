// The people in the streets around the player. A small cast plays the whole city:
// whoever is left behind turns up again further on, where the houses hide it or so
// far away that nobody notices. passersbyPlan.js knows where they may walk: along the
// kerbs and round the corners, over the zebras, and on the paths of the parks.
import { streets, inCentre, distance } from './streets.js'
import { streetFloor } from './elevation.js'
import { roadLevel } from './gorgePlan.js'
import { daylight } from './squareShow.js'
import { camera, rnd } from './engine.js'
import { drivers } from './carTraffic.js'
import { carOn, onZebras } from './trafficFlow.js'
import { central } from './roadPlan.js'
import { ahead as inView, aside, clearSpot, crowdOf, ease, enter, goesHome, howMany, inner, kerbField, mayCross, nextOnPath, nextUp, openLeg, outer, pathsOf, walkOn, wayAcross } from './passersbyPlan.js'

const { min, max, abs, hypot, atan2, sin, cos, floor } = Math
const sight = 101, // actors.js draws them up to here
  gone = 118
const clamp = (v, lo, hi) => max(lo, min(hi, v))

// Pieces of street and of paths around a place, each with its part of the people.
// Most of them go to the streets that one can see from here.
function surroundings(net) {
  let network, origin = null,
    out = null
  const ray = { x: 0, y: 0.02, z: 0 }
  const open = (p, x, z) => {
    const l = hypot(x - p.x, z - p.z)
    if (l < 12) return true
    ray.x = (x - p.x) / l
    ray.z = (z - p.z) / l
    return net.rayDistance({ x: p.x, y: p.y + 1.7, z: p.z }, ray, l) > l - 9
  }
  return (p) => {
    if (network === net.edges && origin && distance(origin, p) < 18) return out
    network = net.edges
    origin = { x: p.x, z: p.z }
    const list = [],
      stops = [],
      ways = []
    let total = 0,
      people = 0
    const found = new Set()
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const e of net.near(p.x + 64 * i, p.z + 64 * j)) found.add(e)
    for (const e of found) {
      const along = (p.x - e.a.x) * e.nx + (p.z - e.a.z) * e.nz,
        side = hypot(p.x - e.a.x - e.nx * along, p.z - e.a.z - e.nz * along)
      if (side > sight) continue
      const half = Math.sqrt(sight * sight - side * side),
        from = max(0, along - half),
        to = min(e.length, along + half)
      if (to - from < 4) continue
      const weight = (crowdOf(e, net) * (to - from)) / 100
      if (!weight) continue
      people += weight
      const seen = [0.2, 0.5, 0.8].some((t) => open(p, e.a.x + e.nx * (from + (to - from) * t), e.a.z + e.nz * (from + (to - from) * t)))
      total += weight * (seen ? 4 : 1)
      list.push({ e, from, to, at: total })
    }
    for (let i = floor((p.x - sight) / 144); i <= floor((p.x + sight) / 144); i++)
      for (let j = floor((p.z - sight) / 144); j <= floor((p.z + sight) / 144); j++)
        for (const q of net.fixtures(i, j)) {
          if (distance(q, p) > sight) continue
          if (q.kind === 'bus_stop') stops.push(q)
          else if (q.kind === 'crossing') {
            const way = wayAcross(net, q)
            if (way && !ways.some((o) => distance(o.a, way.a) < 2.5 || distance(o.a, way.b) < 2.5)) ways.push(way)
          }
        }
    for (let i = floor((p.x - 80) / 144); i <= floor((p.x + 80) / 144); i++)
      for (let j = floor((p.z - 80) / 144); j <= floor((p.z + 80) / 144); j++)
        for (const leg of pathsOf(net, i, j)) {
          const x = (leg.a.x + leg.b.x) / 2,
            z = (leg.a.z + leg.b.z) / 2
          if (leg.length < 3 || hypot(x - p.x, z - p.z) > sight - 8 || !openLeg(net, leg)) continue
          const weight = (leg.length / 100) * (central(x, z) ? 2.2 : 0.8)
          people += weight / 2
          total += weight * (open(p, x, z) ? 1.4 : 0.4)
          list.push({ leg, at: total })
        }
    return (out = { list, stops, ways, total, people })
  }
}
function some({ list, total }) {
  const at = rnd() * total
  let lo = 0,
    hi = list.length - 1
  while (lo < hi) {
    const m = (lo + hi) >> 1
    if (list[m].at < at) lo = m + 1
    else hi = m
  }
  return list[lo]
}

export function passersby(locals, net = streets) {
  const around = surroundings(net),
    field = {}
  let last = null,
    fresh = 0, // frames in which people may appear anywhere, after a jump
    rest = 0,
    turns = 0,
    full = false // enough people where the camera does not look
  for (const a of locals) {
    a.turn = 0
    a.home = a.body.pos.clone()
    a.gait = a.index === 4 ? rnd(0.86, 1.1) : rnd(1.04, 1.52)
    a.speed = 0
    a.route = null
  }
  const free = (a) => !a.route && !a.hit && !a.chase
  function retire(a) {
    a.route = null
    a.turn = ++turns
    a.role = undefined
    a.speed = a.wet = a.elapsed = a.delay = 0
    a.start.copy(a.home)
    a.end.copy(a.home)
    a.body.pos.copy(a.home)
  }
  // Where nobody sees him come: behind the camera, behind a house or far away.
  const ray = { x: 0, y: 0, z: 0 }
  function unseen(x, z, p) {
    const d = hypot(x - p.x, z - p.z)
    const eye = camera.position,
      beside = !inView(x, z, eye, camera.matrixWorld.elements)
    if (beside && full) return false
    if (fresh > 0) return d > 6
    if (d < 24) return false
    if (d > 86 || beside) return true
    const u = x - eye.x,
      v = z - eye.z,
      l = hypot(u, v)
    const y = streetFloor(x, z) + 1.7
    ray.x = u / l
    ray.z = v / l
    ray.y = (y - eye.y) / l
    return net.rayDistance(eye, ray, l) < l - 0.6
  }
  const alone = (x, z, room, mate) => !locals.some((o) => o !== mate && o.route && hypot(o.body.pos.x - x, o.body.pos.z - z) < room)
  function put(a, q, yaw) {
    kerbField(net, q.x, q.z, field)
    a.body.pos.set(q.x, q.y ?? streetFloor(q.x, q.z, null, field.street ? roadLevel(field.street) : undefined), q.z)
    a.body.group.rotation.y = yaw
    a.start.copy(a.body.pos)
    a.end.copy(a.body.pos)
    a.role = undefined
    a.toEnd = true
    a.elapsed = a.wet = a.delay = a.pace = 0
    a.waiting = a.detour = a.room = 0
  }
  function aim(a) {
    const q = a.route.places.shift()
    if (!q) return false
    a.start.copy(a.body.pos)
    a.end.set(q.x, a.body.pos.y, q.z)
    a.toEnd = true
    return true
  }
  function lengthen(a, count = 9) {
    const r = a.route
    if (r.over) return
    const more = walkOn(net, r.tail, r.way, r.wish, count)
    r.over = more.length < count
    if (!more.length) return
    r.places.push(...ease(r.places.at(-1) ?? { x: a.end.x, z: a.end.z }, more))
    r.tail = more.at(-1)
  }
  function walker(a, way, wish, { from, places }) {
    const [q] = places
    put(a, from, atan2(q.x - from.x, q.z - from.z))
    a.speed = a.gait
    a.route = { way, wish, tail: places.at(-1), places: ease(from, places), over: places.length < 16, turns: 0, mate: null }
    aim(a)
  }
  function ahead(a, q) {
    a.start.copy(a.body.pos)
    a.end.set(q.x, a.body.pos.y, q.z)
    a.toEnd = true
  }
  // Over the street. He waits for the light, or for a gap between the cars.
  function step(a, r, sites) {
    if (r.cross) {
      const { way, to } = r.cross
      if (r.cross.waits) {
        r.cross.since += 1
        const go = way.arms.length ? mayCross(way, net.signals.time) : !comes(way.a, 26) && !comes({ x: (way.a.x + way.b.x) / 2, z: (way.a.z + way.b.z) / 2 }, 26)
        if (!go) {
          if (r.cross.since < 2400) return
          r.cross = null
          a.role = undefined
          a.speed = a.gait
          return
        }
        r.cross.waits = false
        a.role = undefined
        // Quicker when the seconds run out.
        a.speed = max(1.3, a.gait, way.arms.length ? min(2.1, way.length / max(1, go - 0.8)) : 0)
        ahead(a, r.cross.legs.shift())
        a.delay = rnd(0, 0.5)
        return
      }
      const { x, z } = a.body.pos,
        l = distance(a.body.pos, a.end) || 1
      if (l < 0.8 && r.cross.legs.length) return ahead(a, r.cross.legs.shift())
      if (l < 0.8) {
        r.cross = null
        r.way = rnd() > 0.5 ? 1 : -1
        r.wish = r.way > 0 ? outer : inner
        r.tail = to
        r.places = []
        r.over = false
        r.turns = 0
        a.speed = a.gait
        lengthen(a, 12)
        if (!aim(a)) back(a)
        return
      }
      a.toEnd = true
      const next = { x: x + (a.end.x - x) / l, z: z + (a.end.z - z) / l }
      if (comes({ x: x + ((a.end.x - x) * 1.6) / l, z: z + ((a.end.z - z) * 1.6) / l }, 9) && !comes({ x, z }, 9)) a.delay = 0.2
      // A car that stands on the stripes drives on first.
      else if (drivers.fleet.some((v) => carOn(v, next.x, next.z) && !carOn(v, x, z))) a.delay = 0.2
      return
    }
    for (const way of sites.ways) {
      if (r.asked === way) continue
      const here = distance(a.body.pos, way.a) < 1.3 ? way.a : distance(a.body.pos, way.b) < 1.3 ? way.b : null
      if (!here) continue
      r.asked = way
      if (rnd() > (way.arms.length ? 0.5 : 0.34)) return
      const other = here === way.a ? way.b : way.a
      for (const [who, shift] of r.mate?.route ? [[a, 0.45], [r.mate, -0.45]] : [[a, rnd(-0.7, 0.7)]]) {
        const q = who.route
        q.asked = way
        q.places = []
        q.over = true
        const legs = [...(here === way.a ? way.via : [...way.via].reverse()), other].map((p) => ({ x: p.x + way.dx * shift, z: p.z + way.dz * shift, off: p.off }))
        q.cross = { way, waits: true, since: 0, to: legs.at(-1), legs }
        who.speed = 0
        who.role = 'wait'
        who.phase = rnd(0, 20)
        who.facing = atan2(other.x - here.x, other.z - here.z) + rnd(-0.3, 0.3)
        who.end.copy(who.body.pos)
        who.toEnd = true
      }
      return
    }
  }
  // Does a car reach this place soon?
  function comes(q, far) {
    for (const { car, rolling = 0, hx, hz, edge } of drivers.fleet) {
      if (!edge || hx === undefined || rolling < 0.4) continue
      const x = q.x - car.pos.x,
        z = q.z - car.pos.z
      if (abs(x) > 40 || abs(z) > 40) continue
      const ahead = x * hx + z * hz
      if (ahead > -2.6 && ahead < min(far, rolling * 2.4 + 4) && abs(x * hz - z * hx) < 1.75) return true
    }
    return false
  }
  // The end of the pavement, or something stands in the way.
  function back(a, both = true) {
    const r = a.route
    if (r.cross) {
      a.toEnd = true
      a.delay = 0.5
      return
    }
    if (r.path) {
      a.toEnd = true
      ;[r.from, r.at] = [r.at, r.from]
      a.end.set(r.at.x, a.body.pos.y, r.at.z)
      a.delay = rnd(0.4, 1.5)
      a.waiting = a.detour = a.room = 0
      return
    }
    if (++r.turns > 3) {
      // Nowhere to go. He stands and looks around.
      a.speed = 0
      r.places.length = 0
      r.over = true
      a.end.copy(a.body.pos)
      a.toEnd = true
      return
    }
    r.way = -r.way
    if (!r.mate) r.wish = r.wish < 2 ? (r.way > 0 ? outer : inner) : r.wish
    const { x, z } = a.body.pos
    r.places = []
    r.tail = { x, z, off: clamp(kerbField(net, x, z, field).d, 0.7, 3.8) }
    r.over = false
    a.end.copy(a.body.pos)
    lengthen(a, 12)
    a.delay = rnd(0.3, 1.1)
    a.waiting = a.detour = a.room = 0
    if (!aim(a)) return back(a, false)
    if (both && r.mate?.route) back(r.mate, false)
  }

  // In a park or a yard, from corner to corner of the paths.
  function ramble(a, { leg }, p) {
    const t = rnd(0.1, 0.9),
      [from, at] = rnd() > 0.5 ? [leg.a, leg.b] : [leg.b, leg.a]
    const x = from.x + (at.x - from.x) * t,
      z = from.z + (at.z - from.z) * t
    if (!unseen(x, z, p) || !alone(x, z, 1.9)) return 0
    put(a, { x, z, y: from.y && from.y + (at.y - from.y) * t }, atan2(at.x - x, at.z - z))
    a.speed = a.gait * 0.88
    a.route = { path: true, from, at, places: [], over: true, turns: 0, mate: null }
    a.end.set(at.x, a.body.pos.y, at.z)
    return 1
  }
  function onwards(a, r) {
    if (distance(a.body.pos, a.end) > 0.7) return
    const next = nextOnPath(net, r.from, r.at, rnd)
    if (!next) return back(a)
    r.from = r.at
    r.at = next
    a.start.copy(a.body.pos)
    a.end.set(next.x, a.body.pos.y, next.z)
    a.toEnd = true
  }
  function stroll(actors, p, sites) {
    const site = some(sites)
    if (site.leg) return ramble(actors[0], site, p)
    const { e, from, to } = site,
      side = rnd() > 0.5 ? 1 : -1,
      way = rnd() > 0.5 ? 1 : -1,
      two = actors.length > 1
    const wish = two ? inner : rnd() < 0.22 ? rnd(2.2, 3.2) : way > 0 ? outer : inner
    const first = enter(net, e, rnd(from, to), side, wish, way)
    if (!first || !unseen(first.from.x, first.from.z, p) || !alone(first.from.x, first.from.z, 1.9)) return 0
    const [a, b] = actors
    walker(a, way, wish, first)
    if (!two) return 1
    const second = enter(net, e, clamp((first.from.x - e.a.x) * e.nx + (first.from.z - e.a.z) * e.nz, 0, e.length), side, outer, way)
    if (!second || distance(second.from, first.from) > 1.6) return 1
    walker(b, way, outer, second)
    b.route.mate = a
    a.route.mate = b
    a.gait = a.speed = min(a.gait, 1.22)
    b.route.follows = true
    return 2
  }
  // Two who met on the pavement and stand talking.
  function chat([a, b], p, sites) {
    const { e, from, to } = some(sites)
    if (!e) return 0
    const s = rnd(from, to),
      side = rnd() > 0.5 ? 1 : -1,
      off = (e.street.w / 2 + rnd(2.3, 3.1)) * side
    const x = e.a.x + e.nx * s - e.nz * off,
      z = e.a.z + e.nz * s + e.nx * off
    const turn = rnd(-0.5, 0.5),
      dx = (e.nx * cos(turn) - e.nz * sin(turn)) * 0.43,
      dz = (e.nz * cos(turn) + e.nx * sin(turn)) * 0.43
    if (!clearSpot(net, x + dx, z + dz, 0.55) || !clearSpot(net, x - dx, z - dz, 0.55) || !unseen(x, z, p) || !alone(x, z, 1.7) || atDoor(x, z)) return 0
    for (const [who, k] of [[a, 1], [b, -1]]) {
      const yaw = atan2(-dx * k, -dz * k) + rnd(-0.2, 0.2)
      put(who, { x: x + dx * k, z: z + dz * k }, yaw)
      who.speed = 0
      who.role = 'chat'
      who.facing = yaw
      who.phase = rnd(0, 20)
      who.route = { stands: true }
    }
    return 2
  }
  function wait([a], p, { stops }) {
    if (!stops.length) return 0
    const stop = stops[floor(rnd(0, stops.length))]
    if (locals.filter((o) => o.route?.stop === stop).length > 3) return 0
    kerbField(net, stop.x, stop.z, field)
    if (!field.street || field.d > 8) return 0
    const along = rnd(-3.4, 3.4),
      off = rnd(0.95, 2.05) - field.d
    const x = stop.x + field.x * off - field.z * along,
      z = stop.z + field.z * off + field.x * along
    if (!clearSpot(net, x, z, 0.36) || !unseen(x, z, p) || !alone(x, z, 0.72)) return 0
    // Most look where the bus will come from.
    const yaw = atan2(-field.x, -field.z) + rnd(-0.25, 0.9)
    put(a, { x, z }, yaw)
    a.speed = 0
    a.route = { stands: true, stop }
    return 1
  }
  const doors = new Map()
  let blocks
  function atDoor(x, z) {
    const i = floor(x / 144),
      j = floor(z / 144),
      key = i * 4096 + j
    if (!doors.has(key)) doors.set(key, net.features(i, j).flatMap((q) => q.profile?.entrances ?? [q.profile?.gate, q.profile?.door].filter(Boolean)))
    return doors.get(key).some((d) => hypot(d.x - x, d.z - z) < 2.6)
  }

  return (p, dt = 1 / 60) => {
    if (!inCentre(p.x, p.z)) {
      last = null
      return
    }
    if (!last || distance(last, p) > 60) fresh = 45
    else if (fresh > 0) fresh--
    last = { x: p.x, z: p.z }
    if (blocks !== net.blocks) {
      blocks = net.blocks
      doors.clear()
    }
    const sites = around(p)
    let busy = 0,
      work = 3,
      besides = 0
    const out = [],
      m = camera.matrixWorld.elements
    for (const a of locals) {
      const r = a.route
      if (!r) continue
      if (a.hit || a.chase) {
        busy++
        continue
      }
      if (distance(a.body.pos, p) > gone) {
        if (r.mate?.route) r.mate.route.mate = null
        retire(a)
        continue
      }
      busy++
      out.push(a)
      r.far = distance(a.body.pos, p) > 45
      r.aside = inView(a.body.pos.x, a.body.pos.z, camera.position, m) ? 0 : (r.aside ?? 0) + dt
      if (r.aside) besides++
      if (r.stands) continue
      if (r.path) {
        if (!a.toEnd) back(a)
        else onwards(a, r)
        continue
      }
      if (!r.follows || r.cross) {
        step(a, r, sites)
        if (r.cross) continue
      }
      if (!a.speed && !r.places.length && r.over) continue
      const left = distance(a.body.pos, a.end)
      if (a.toEnd ? left < 0.8 && r.places.length : left < 0.8 && (r.places.length || !r.over)) {
        if (!r.places.length) lengthen(a)
        if (aim(a)) a.delay = 0
        else a.toEnd = false
        r.turns = 0
      } else if (!a.toEnd) back(a)
      if (r.places.length < 2 && !r.over && work-- > 0) lengthen(a)
      // Friends keep in step.
      if (r.follows) {
        const o = r.mate
        if (!o?.route || distance(o.body.pos, a.body.pos) > 7) {
          r.follows = false
          r.mate = null
          if (o?.route) o.route.mate = null
          a.speed = a.gait
        } else {
          const yaw = a.body.group.rotation.y,
            ahead = (o.body.pos.x - a.body.pos.x) * sin(yaw) + (o.body.pos.z - a.body.pos.z) * cos(yaw)
          a.speed = max(0.05, o.speed * (1 + clamp(ahead * 0.5, -0.6, 0.35)))
        }
      }
    }
    const want = min(locals.length, howMany(sites.people, daylight.index))
    // After a jump the camera needs a moment to look the right way.
    if (fresh > 43) return
    if (rest-- > 0 && !fresh) return
    rest = 6
    if (busy >= want) {
      // Somebody behind the player makes room for somebody new further on.
      const a = goesHome(out, want)
      if (a) for (const who of [a.route.mate, a]) if (who?.route) retire(who)
      return
    }
    if (!sites.list.length) return
    let idle = locals.filter(free)
    // Many at once: only those who are made already.
    if (fresh) idle = idle.filter((a) => a.body.figure)
    let tries = fresh ? 160 : 5
    while (idle.length && busy < want && tries-- > 0) {
      full = besides >= want * aside
      const dice = rnd(),
        a = nextUp(idle, out, rnd),
        b = idle.length > 1 ? nextUp(idle.filter((o) => o !== a), [...out, a], rnd) : null
      const n =
        dice < 0.16 ? wait([a], p, sites)
        : b && dice < 0.27 && locals.filter((o) => o.role === 'chat').length < want * 0.09 ? chat([a, b], p, sites)
        : stroll(b && dice < 0.42 ? [a, b] : [a], p, sites)
      if (!n) continue
      busy += n
      for (const who of [a, b])
        if (who?.route) {
          idle.splice(idle.indexOf(who), 1)
          out.push(who)
          if (!inView(who.body.pos.x, who.body.pos.z, camera.position, m)) besides++
        }
      if (!fresh) break
    }
  }
}

// Where people walk in the streets of the city: how many a street has and which way
// they take. No drawing and no browser here, so that the tests can walk along.
//
// A way follows the kerb at a fixed distance, like a finger along the edge of a
// table. That leads round every corner of a block without ever crossing a street.
import { plazaPoint } from './republicPlan.js'
import { avenueCoords } from './northPlan.js'
import { about, cornerGap } from './streetFurniture.js'
import { join, settle as zebraAt } from './roadPaint.js'
import { walkArms, walkTime } from './walkPlan.js'
import { central, isStreet } from './roadPlan.js'
import { raisedRoad, roadLevel } from './gorgePlan.js'
import { streetFloor } from './elevation.js'
import { cutHides, cutWays } from './metroCuts.js'

const { min, max, abs, hypot, floor, round } = Math
export const stride = 1.5 // metres between two places of a way
// Things on the pavement leave the strip from 0.85 to 2.1 m free. Wider ways are
// only taken where nothing stands in them.
export const inner = 1.08,
  outer = 1.88
const choices = [inner, 1.35, 1.62, outer, 2.25, 2.7, 3.2, 3.8]

// ------------------------------------------------------------ how many people

// People on 100 m of pavement at noon, by the class of the street in the map.
const crowd = { A: 7, B: 6.5, C: 4.5, D: 2.6, E: 0.6 }
const lively = /^(Abovyan|Saryan|Tumanyan|Pushkin|Mesrop Mashtots|Amiryan|Nalbandyan|Teryan|Aram|Sayat-Nova|Tigran Mets|Komitas|Hanrapetutyan|Isahakyan)\b/
const empty = /Highway|Riverbank|Isakov|Tunnel|Bridge|Kievyan|Dilijan|Aygedzor Lane/i
const shopBooks = new WeakMap()
function shopsNear(net, x, z) {
  let book = shopBooks.get(net.blocks ?? net)
  if (!book) {
    shopBooks.set(net.blocks ?? net, (book = new Map()))
    for (const [, u, v] of net.data.shops ?? []) {
      const key = floor((u / 10 - 6000) / 40) + ',' + floor((v / 10 + 3000) / 40)
      book.set(key, (book.get(key) ?? 0) + 1)
    }
  }
  let n = 0
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) n += book.get(floor(x / 40) + a + ',' + (floor(z / 40) + b)) ?? 0
  return n
}
const books = new WeakMap()
// People on 100 m of one side of this piece of street.
export function crowdOf(edge, net) {
  if (!books.has(net.blocks ?? net)) books.set(net.blocks ?? net, new WeakMap())
  const book = books.get(net.blocks ?? net)
  if (book.has(edge)) return book.get(edge)
  const f = edge.street
  let n = 0
  if (isStreet(f) && !raisedRoad(f) && roadLevel(f) !== -Infinity) {
    const x = (edge.a.x + edge.b.x) / 2,
      z = (edge.a.z + edge.b.z) / 2
    n = crowd[about(f, net).cls] * (central(x, z) ? 1 : 0.5) * (lively.test(f.en) ? 1.5 : 1) * (0.55 + min(1.3, shopsNear(net, x, z) * 0.14))
    if (empty.test(f.en)) n *= 0.12
  }
  book.set(edge, n)
  return n
}
// Morning, noon, late afternoon, night (see daylight in squareShow.js).
export const byHour = [0.62, 0.9, 1, 0.42]
// How many are out around the player. A lane has nearly all of its people, a crowded avenue
// fewer than would fit: beyond a point more of them only cost time and do not look any
// livelier. Many more take turns, so one keeps meeting somebody new.
export const most = 64
export const howMany = (people, hour) => round(most * (1 - Math.exp((-2 * people * byHour[hour]) / 80)))
// At most this part of them is where the camera does not look.
export const aside = 0.4
// Is this place in front of the camera, or just beside the picture?
export function ahead(x, z, eye, m) {
  const u = x - eye.x,
    v = z - eye.z
  return (-m[8] * u - m[10] * v) / ((hypot(u, v) || 1) * (hypot(m[8], m[10]) || 1)) >= 0.45
}
// Who comes next: of those who have been away the longest, somebody of a kind there are few of.
export function nextUp(idle, out, rnd) {
  const kinds = new Map()
  for (const a of out) kinds.set(a.index, (kinds.get(a.index) ?? 0) + 1)
  const row = [...idle].sort((a, b) => a.turn - b.turn).slice(0, 12)
  let best = null,
    least = Infinity
  for (const a of row) {
    const n = (kinds.get(a.index) ?? 0) + rnd()
    if (n < least) {
      least = n
      best = a
    }
  }
  return best
}
// Who may go home: the one who has been out of the picture the longest, and not close by.
// It happens when many are where nobody looks, or when it gets late and fewer are wanted.
export function goesHome(out, want) {
  if (out.length <= want && out.filter((a) => a.route.aside > 0).length <= want * aside) return null
  let best = null
  for (const a of out) if (a.route.aside > 6 && a.route.far && !(best?.route.aside >= a.route.aside)) best = a
  return best
}

// ------------------------------------------------------------------ the ways

// Metres to the closest kerb and the way that leads off it.
export function kerbField(net, x, z, out = {}) {
  let best = Infinity,
    gx = 0,
    gz = 0,
    street = null
  const list = net.near(x, z)
  for (const e of list) {
    if (!isStreet(e.street)) continue
    const t = max(0, min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
    const u = x - e.a.x - t * e.nx,
      v = z - e.a.z - t * e.nz,
      l = hypot(u, v),
      d = l - e.street.w / 2
    if (d >= best) continue
    best = d
    street = e.street
    gx = l > 1e-6 ? u / l : -e.nz
    gz = l > 1e-6 ? v / l : e.nx
  }
  out.d = best
  out.x = gx
  out.z = gz
  out.street = street
  return out
}
// The strip between two carriageways is no place for a walk. People keep to the edge
// of it, about 1.5 m from one kerb, so this is the width without that.
const strip = 7.5
function between(net, x, z, field) {
  for (const e of net.near(x, z)) {
    if (e.street.w < 6 || !isStreet(e.street)) continue
    const t = max(0, min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
    const u = x - e.a.x - t * e.nx,
      v = z - e.a.z - t * e.nz,
      l = hypot(u, v)
    // The green strips of Sayat-Nova, Khanjyan and Saryan are up to 8 m wide.
    if (l - e.street.w / 2 < strip && u * field.x + v * field.z < -0.72 * l) return true
  }
  return false
}
// Squares with walkers of their own, a lawn, and the middle of Northern Avenue.
function taken(x, z) {
  const [u, v] = plazaPoint({ x, z })
  if (abs(u) < 79 && v > -49 && v < 43) return true
  if (abs(u - 7) < 38 && v > -134 && v < -81) return true
  // The lawn between the two roads of Sayat-Nova Avenue, from the Opera to Teryan.
  if (abs(0.829 * (x + 5898) - 0.559 * (z - 2877)) < 4.4 && z > 2775 && z < 2992) return true
  const [cross, along] = avenueCoords({ x, z })
  return abs(cross) < 16 && along > -2 && along < 550
}
const probe = {}
export function clearSpot(net, x, z, room = 0.4) {
  const field = kerbField(net, x, z, probe)
  if (field.d < 0.62 || !field.street) return false
  if (cornerGap(x, z, net) < 0.62) return false
  const y = streetFloor(x, z, null, roadLevel(field.street))
  return !net.solid(x, z, y) && !net.contact(x, z, room, y) && !taken(x, z)
}
const here = {}
// The place on the pavement next to (x, z), "off" metres from the kerb.
function settle(net, x, z, off) {
  for (let k = 0; k < 3; k++) {
    const f = kerbField(net, x, z, here)
    if (!f.street || f.d > 14) return null
    if (abs(f.d - off) < 0.02) break
    x += f.x * (off - f.d)
    z += f.z * (off - f.d)
  }
  return abs(here.d - off) < 0.35 ? { x, z } : null
}
// Next to the place wanted, but not in a wall, a tree or a bench. The way swings
// from side to side as little as it can.
function place(net, x, z, wish, last) {
  const list = choices.filter((o) => abs(o - last) < 1.05).sort((a, b) => abs(a - wish) + 0.6 * abs(a - last) - abs(b - wish) - 0.6 * abs(b - last))
  for (const off of [wish, ...list]) {
    if (abs(off - last) > 1.05) continue
    const q = settle(net, x, z, off)
    if (q && clearSpot(net, q.x, q.z)) return { ...q, off }
  }
  return null
}
// Walks "count" steps along the kerb from a place { x, z, off }. With side 1 the
// street is on the left hand. Gives the places on the way, fewer when it ends.
export function walkOn(net, from, side, wish, count) {
  const out = []
  let { x, z, off } = from
  for (let i = 0; i < count; i++) {
    const f = kerbField(net, x, z, here)
    if (!f.street) break
    const tx = f.z * side,
      tz = -f.x * side
    const q = place(net, x + tx * stride, z + tz * stride, wish, off)
    // Around a sharp corner the last place may lie behind.
    if (!q || hypot(q.x - x, q.z - z) < 0.3 || (q.x - x) * tx + (q.z - z) * tz < -0.4) break
    if (between(net, q.x, q.z, kerbField(net, q.x, q.z, here))) break
    // A post between two free places.
    if (net.contact((x + q.x) / 2, (z + q.z) / 2, 0.3, streetFloor(x, z))) break
    out.push(q)
    ;({ x, z, off } = q)
  }
  return out
}
// Straight stretches need no places between their ends.
export function ease(start, places) {
  const out = []
  let last = start
  places.forEach((q, i) => {
    const next = places[i + 1]
    if (next) {
      const ax = q.x - last.x,
        az = q.z - last.z,
        bx = next.x - q.x,
        bz = next.z - q.z
      if (abs(ax * bz - az * bx) < 0.045 * hypot(ax, az) * hypot(bx, bz) && ax * bx + az * bz > 0 && hypot(ax, az) < 12) return
    }
    out.push(q)
    last = q
  })
  return out
}
// A first place for somebody: beside this edge, with enough way in front of him to
// be worth it. No rounds about an island of a crossing.
export function enter(net, edge, along, side, wish, way) {
  const reach = (edge.street.w / 2 + wish) * side
  const q = place(net, edge.a.x + edge.nx * along - edge.nz * reach, edge.a.z + edge.nz * along + edge.nx * reach, wish, wish)
  if (!q || between(net, q.x, q.z, kerbField(net, q.x, q.z, here))) return null
  const places = walkOn(net, q, way, wish, 16)
  if (places.length < 7) return null
  const end = places.at(-1)
  return hypot(end.x - q.x, end.z - q.z) < places.length * stride * 0.45 ? null : { from: q, places }
}

// -------------------------------------------------------------- over the street

// The zebras of the map: from which pavement to which one, and the lights there.
const crossings = new WeakMap()
export function wayAcross(net, fixture) {
  if (!crossings.has(net.blocks ?? net)) crossings.set(net.blocks ?? net, new Map())
  const book = crossings.get(net.blocks ?? net)
  if (!book.has(fixture)) book.set(fixture, across(net, fixture))
  return book.get(fixture)
}
// The stripes as they are painted around this one, in line over the whole street.
// A street with two carriageways often has two, a few metres apart.
function stripes(net, fixture) {
  const list = [],
    painted = []
  for (let i = floor((fixture.x - 45) / 144); i <= floor((fixture.x + 45) / 144); i++)
    for (let j = floor((fixture.z - 45) / 144); j <= floor((fixture.z + 45) / 144); j++) for (const o of net.fixtures(i, j)) if (o.kind === 'crossing' && hypot(o.x - fixture.x, o.z - fixture.z) < 45) list.push(o)
  let own = null
  for (const o of list.sort((a, b) => a.x - b.x || a.z - b.z)) {
    const q = join(zebraAt([o], net.signals.arms)[0], painted)
    if (!q) continue
    painted.push(q)
    if (o === fixture) own = q
  }
  if (!own) return []
  const row = []
  for (const q of painted) {
    if (abs(q.dx * own.dx + q.dz * own.dz) < 0.9) continue
    const u = q.x - own.x,
      v = q.z - own.z,
      along = u * own.dx + v * own.dz,
      t = -u * own.dz + v * own.dx
    // Beside it is another crossing, behind it the other half of this one.
    if (q !== own && (abs(along) > 8 || abs(t) > 24 || abs(t) < own.half)) continue
    row.push({ ...q, along, t })
  }
  return row.sort((a, b) => a.t - b.t)
}
function across(net, fixture) {
  const row = stripes(net, fixture)
  if (!row.length) return null
  const own = row.find((q) => !q.t && !q.along),
    u = -own.dz,
    v = own.dx,
    ends = []
  for (const [q, k] of [[row[0], -1], [row.at(-1), 1]]) {
    let found = null
    // A lamp or a bin at the end of the stripes: a little to the side of it.
    for (const aside of [0, 0.7, -0.7, 1.3, -1.3]) {
      found = null
      for (let s = 2; s < 24 && !found; s += 0.4) {
        const x = q.x + u * s * k + v * aside,
          z = q.z + v * s * k - u * aside,
          f = kerbField(net, x, z, here)
        if (f.d > 6) break
        if (f.d >= 0.95 && !between(net, x, z, f)) found = clearSpot(net, x, z) ? { x, z, off: min(f.d, outer) } : 'closed'
      }
      if (found && found !== 'closed') break
    }
    if (!found || found === 'closed') return null
    ends.push(found)
  }
  const [a, b] = ends,
    via = []
  // From one half to the other where the first one ends.
  for (let i = 1; i < row.length; i++) {
    const p = row[i - 1],
      q = row[i]
    if (abs(p.along - q.along) < 0.9) continue
    const t = (p.t + p.half + q.t - q.half) / 2
    for (const o of [p, q]) via.push({ x: o.x + u * (t - o.t), z: o.z + v * (t - o.t) })
  }
  const places = [a, ...via, b]
  let length = 0,
    bare = 0
  for (let i = 1; i < places.length; i++) {
    const p = places[i - 1],
      q = places[i],
      l = hypot(q.x - p.x, q.z - p.z)
    for (let s = 0.25; s < l; s += 0.5) {
      const x = p.x + ((q.x - p.x) * s) / l,
        z = p.z + ((q.z - p.z) * s) / l
      if (kerbField(net, x, z, here).d < -0.3 && !row.some((o) => abs((x - o.x) * u + (z - o.z) * v) < o.half + 0.4 && abs((x - o.x) * v - (z - o.z) * u) < o.depth / 2 + 0.7)) bare += 0.5
    }
    length += l
  }
  // Half of the street has no stripes: nobody walks there.
  if (bare > 3.2) return null
  const arms = walkArms(net).filter((m) => {
    if (abs(m.dx * own.dx + m.dz * own.dz) < 0.8) return false
    return row.some((q) => {
      const u = m.node.x - q.x,
        v = m.node.z - q.z
      return abs(u * m.dx + v * m.dz - m.back) < 4.5 && abs(u * m.dz - v * m.dx) < 14
    })
  })
  return { a, b, via, length, arms, row, dx: own.dx, dz: own.dz }
}
// The walk light is on, and long enough to get to the other side. Gives the seconds
// that are left, see walkPlan.js.
export const mayCross = (way, time) => walkTime(way.arms, way.length, time)

// ------------------------------------------------------------ paths in the parks

// Paths of the map share their corners. From each corner: where one can go on.
const pathBooks = new WeakMap()
export const pathKey = (p) => round(p.x * 5) + ',' + round(p.z * 5)
export function pathsOf(net, i, j) {
  if (!pathBooks.has(net.blocks ?? net)) pathBooks.set(net.blocks ?? net, { nodes: new Map(), done: new Set(), legs: new Map() })
  const book = pathBooks.get(net.blocks ?? net),
    key = i + ',' + j
  if (!book.legs.has(key)) {
    const legs = []
    // The ways down to the metro know their height. They take the place of flat ones.
    for (const f of [...net.features(i, j), ...cutWays(i, j).map((pts) => ({ type: 'path', pts }))]) {
      if (f.type !== 'path' || book.done.has(f) || cutHides(f.pts)) continue
      book.done.add(f)
      for (let k = 1; k < f.pts.length; k++) {
        const a = f.pts[k - 1],
          b = f.pts[k],
          length = hypot(b.x - a.x, b.z - a.z)
        if (length < 0.3) continue
        const leg = { a, b, length }
        legs.push(leg)
        for (const [from, to] of [[a, b], [b, a]]) {
          const id = pathKey(from)
          if (!book.nodes.has(id)) book.nodes.set(id, [])
          book.nodes.get(id).push({ to, leg })
        }
      }
    }
    book.legs.set(key, legs)
  }
  return book.legs.get(key)
}
// Nothing in the way, and no street on it.
export function openLeg(net, leg) {
  if (leg.open !== undefined) return leg.open
  leg.open = true
  if (leg.a.y !== undefined) return true
  for (let s = 0; s <= leg.length && leg.open; s += 1.4) {
    const x = leg.a.x + ((leg.b.x - leg.a.x) * s) / leg.length,
      z = leg.a.z + ((leg.b.z - leg.a.z) * s) / leg.length,
      y = streetFloor(x, z)
    leg.open = !taken(x, z) && kerbField(net, x, z, here).d > 0.5 && !net.solid(x, z, y) && !net.contact(x, z, 0.34, y)
  }
  return leg.open
}
// The next corner after "from" on the way to "at": straight on if possible.
export function nextOnPath(net, from, at, dice) {
  const dx = at.x - from.x,
    dz = at.z - from.z,
    l = hypot(dx, dz) || 1
  let best = null,
    score = -Infinity
  for (const { to, leg } of pathBooks.get(net.blocks ?? net)?.nodes.get(pathKey(at)) ?? []) {
    const u = to.x - at.x,
      v = to.z - at.z,
      straight = (u * dx + v * dz) / (l * hypot(u, v))
    if (straight < -0.8 || !openLeg(net, leg)) continue
    const value = straight + 1.4 * dice()
    if (value > score) {
      score = value
      best = to
    }
  }
  return best
}

// What stands on the pavements of the city, and where. Only places and names
// here, no drawing: streetFurnitureShapes.js has the shapes and
// streetFurnitureDraw.js puts them on the screen. A thing is
// { kind, x, y, z, angle, tint, roll }, its z side looks at the road.
//
// Bus stops, benches, bins, lamps and crossings come from OpenStreetMap. The
// rest follows rules, seeded by the place, so a street looks the same tomorrow.
import * as city from './streets.js'
import { streets, east, south, size } from './streets.js'
import { elevation } from './elevation.js'
import { isStreet, joints, middleOf, openMiddle } from './roadPlan.js'
import { settle } from './roadPaint.js'
import { raisedRoad } from './gorgePlan.js'
import { taps } from './invitations.js'
import { terraceGlow } from './terraces.js'
import { lights, hanger } from './streetFurnitureShapes.js'
import cards from './cardPins.json' with { type: 'json' }
// Roads with trolleybus wires, by their number in the map. © OpenStreetMap
// contributors (ODbL), routes and wires as tagged on 25 December 2026.
import wiredRoads from './streetFurnitureWires.json' with { type: 'json' }

const { PI, hypot, abs, max, min, atan2, sin, cos, floor, round } = Math
// The same place always gives the same number from 0 to 1.
export function dice(x, z, k = 0) {
  const v = sin(round(x * 10) * 0.129898 + round(z * 10) * 0.78233 + k * 37.719) * 43758.5453
  return v - floor(v)
}

// ---------------------------------------------------------------- streets

const wired = new Set(wiredRoads)
const unknown = { cls: 'D', wired: false }
const books = new WeakMap()
// The class of a street and whether trolleybuses run there. A street knows its row in
// the map, as roadRoom.js may have moved it a little or made it narrower.
export function about(street, net = streets) {
  if (street.row === undefined) return unknown
  let book = books.get(net)
  if (!book) books.set(net, (book = []))
  return (book[street.row] ??= { cls: street.cls ?? net.data.roadClass?.[street.row] ?? 'D', wired: wired.has(street.row) })
}
// Metres from here to the edge of the closest road, negative on a road.
export function roadGap(x, z, net = streets) {
  let best = Infinity
  for (const e of net.near(x, z)) {
    const t = max(0, min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
    best = min(best, hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) - e.street.w / 2)
  }
  return best
}
// The corners of the streets are round. Where a place lies on the asphalt of
// such a corner, this answers how far it must be from the middle of the arc.
const cornerBooks = new WeakMap()
function cornerAt(x, z, net) {
  if (!cornerBooks.has(net.blocks ?? net)) cornerBooks.set(net.blocks ?? net, new Map())
  const book = cornerBooks.get(net.blocks ?? net),
    i = floor(x / size),
    j = floor(z / size),
    key = i * 4096 + j
  if (!book.has(key)) {
    const posts = new Set([-1, 0, 1].flatMap((a) => [-1, 0, 1].flatMap((b) => net.fixtures(i + a, j + b).filter((p) => p.kind !== 'crossing'))))
    book.set(key, joints(net.features(i, j).filter(isStreet).sort((a, b) => a.w - b.w), [...posts]).bends)
  }
  return book.get(key).find((q) => {
    const u = x - q.o.x,
      v = z - q.o.z
    if (u * u + v * v > (q.corner.x - q.o.x) ** 2 + (q.corner.z - q.o.z) ** 2 + 1) return false
    const a = { x: q.from.x - q.o.x, z: q.from.z - q.o.z },
      b = { x: q.to.x - q.o.x, z: q.to.z - q.o.z },
      way = a.x * b.z - a.z * b.x > 0 ? 1 : -1
    return (a.x * v - a.z * u) * way > 0 && (u * b.z - v * b.x) * way > 0
  })
}
// Metres to the stone of a round corner, negative on the asphalt.
export function cornerGap(x, z, net = streets) {
  const q = cornerAt(x, z, net)
  return q ? q.r - hypot(x - q.o.x, z - q.o.z) : Infinity
}
// The same place, but at least "room" behind the stone of a round corner.
export function offCorner(p, room, net = streets) {
  const q = cornerAt(p.x, p.z, net)
  if (!q) return p
  const d = hypot(p.x - q.o.x, p.z - q.o.z),
    want = max(0.05, q.r - room)
  return d <= want ? p : { ...p, x: q.o.x + ((p.x - q.o.x) * want) / d, z: q.o.z + ((p.z - q.o.z) * want) / d }
}
// Lamps stand this far behind the kerb, the arms of the masts are made for it.
const lampReach = 1.27
// Many lamps, benches and bins of the map stand in our widened roads. Bring
// them to the kerb they belong to.
export function kerbside(x, z, reach = lampReach, net = streets) {
  const r = net.nearest(x, z),
    want = r.edge.street.w / 2 + reach
  if (r.d < 0.2) return { x, z }
  if (r.d >= want) return offCorner({ x, z }, reach, net)
  return offCorner({ x: r.x + ((x - r.x) * want) / r.d, z: r.z + ((z - r.z) * want) / r.d }, reach, net)
}
const wide = (street, cls) => cls === 'A' || street.w >= 10
const centreOf = (x, z) => hypot(x + 6000, z - 3000) < 1350

// ---------------------------------------------------------------- lamps

// The tall candelabra stand on Mashtots around Aram and Buzand.
const crowns = [[-6463, 3300, 34], [-6502, 3357, 34], [-6545, 3392, 30]]
export function lampPost(x, z, mapped = false, net = streets) {
  const near = net.nearest(x, z),
    { edge } = near,
    { street } = edge
  const gap = near.d - street.w / 2,
    { cls, wired } = about(street, net)
  if (middleOf(x, z, net)) return null
  const dx = (near.x - x) / near.d,
    dz = (near.z - z) / near.d
  const right = (x - near.x) * -edge.nz + (z - near.z) * edge.nx > 0
  // A second carriageway just behind: the post stands on the strip between.
  const between = () =>
    net.near(x, z).some((e) => {
      const t = max(0, min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
      const u = e.a.x + t * e.nx - x,
        v = e.a.z + t * e.nz - z,
        d = hypot(u, v)
      return e.street !== street && d - e.street.w / 2 < 6.5 && (u * dx + v * dz) / d < -0.8 && abs(e.nx * edge.nx + e.nz * edge.nz) > 0.9 && e.street.w >= 6.6
    })
  let kind = 'single'
  if (gap > 3.6) kind = dice(floor(x / 280), floor(z / 280), 5) < 0.6 ? 'globe' : 'disc'
  else if (street.en === 'Abovyan Street' && z > 2650) kind = 'classic'
  else if (street.en === 'Mesrop Mashtots Avenue' && crowns.some(([a, b, r]) => hypot(x - a, z - b) < r)) kind = 'crown'
  else if (wired && (right || !street.one) && gap > 0.85 && gap < 1.75 && !raisedRoad(street)) kind = 'trolley'
  else if (wide(street, cls)) kind = between() ? 'double' : 'avenue'
  // Streets of small houses have wooden and concrete poles of their own.
  else if (!mapped && poleLine(street, net).some((p) => hypot(p.x - x, p.z - z) < 40)) return null
  return { kind, x, z, y: elevation(x, z), angle: atan2(dx, dz), street: street.en, along: edge.nx * dx + edge.nz * dz }
}
// Where lamps without a place on the map stand: along the whole street, both
// sides together on avenues, in turns on normal streets. [x, z, dx, dz]
const rows = new WeakMap()
export function lampRow(street, net = streets) {
  if (rows.has(street)) return rows.get(street)
  const list = [],
    { pts } = street
  rows.set(street, list)
  const { cls, wired } = about(street, net)
  const pair = wide(street, cls) || wired,
    gap = pair ? 35 : 44
  const legs = pts.slice(1).map((b, k) => hypot(b.x - pts[k].x, b.z - pts[k].z)),
    total = legs.reduce((a, b) => a + b, 0),
    first = pts[0].links.length > 2 ? 9 : 4,
    last = total - (pts.at(-1).links.length > 2 ? 9 : 4)
  if (last - first < 12) return list
  const n = max(1, round((last - first) / gap)),
    step = (last - first) / n
  for (const side of [1, -1])
    for (let k = 0; k < n; k++) {
      let at = first + step * (k + (pair || side > 0 ? 0.3 : 0.8)),
        j = 0
      while (j < legs.length - 1 && at > legs[j]) at -= legs[j++]
      const a = pts[j],
        dx = (pts[j + 1].x - a.x) / legs[j],
        dz = (pts[j + 1].z - a.z) / legs[j],
        off = (street.w / 2 + lampReach) * side
      const { x, z } = offCorner({ x: a.x + dx * at - dz * off, z: a.z + dz * at + dx * off }, lampReach, net)
      list.push([x, z, dx, dz])
    }
  return list
}
// The pool of light on the ground lies below the lamp, not at its post.
export function poolOf(q) {
  const list = lights[q.kind]
  return local(q, 0, list.reduce((sum, [, , v]) => sum + v, 0) / list.length)
}
// The bright points of a lamp in the world and the lamp itself, for the halos.
export function lightHeads(list) {
  return list.flatMap((q) =>
    (lights[q.kind] ?? []).map(([u, y, v]) => {
      const p = local(q, u, v)
      return [p.x, q.y + y, p.z, q]
    }),
  )
}
export function local(q, u, v) {
  const c = cos(q.angle),
    s = sin(q.angle)
  return { x: q.x + u * c + v * s, z: q.z - u * s + v * c }
}

// ---------------------------------------------------------------- small houses and their wires

const houseBooks = new WeakMap()
function houses(net, x, z, reach) {
  let book = houseBooks.get(net.blocks ?? net)
  if (!book) {
    houseBooks.set(net.blocks ?? net, (book = new Map()))
    for (const b of net.blocks) {
      if (b.curb || b.custom) continue
      let u = 0,
        v = 0,
        area = 0
      for (const [k, p] of b.pts.entries()) {
        const q = b.pts[(k + 1) % b.pts.length]
        u += p.x / b.pts.length
        v += p.z / b.pts.length
        area += (p.x * q.z - q.x * p.z) / 2
      }
      const key = floor(u / 40) * 4096 + floor(v / 40)
      if (!book.has(key)) book.set(key, [])
      book.get(key).push({ x: u, z: v, h: b.h, area: abs(area), b })
    }
  }
  const found = []
  for (let i = floor((x - reach) / 40); i <= floor((x + reach) / 40); i++)
    for (let j = floor((z - reach) / 40); j <= floor((z + reach) / 40); j++)
      for (const q of book.get(i * 4096 + j) ?? []) if (hypot(q.x - x, q.z - z) < reach) found.push(q)
  return found
}
const low = (q) => q.h < 9.4 && q.area < 420 && q.area > 24
function private_(net, x, z) {
  const list = houses(net, x, z, 30)
  return list.filter(low).length >= 3 && !list.some((q) => q.h > 12.5)
}
const lines = new WeakMap()
// Electric poles of one street, 34 m apart on one side, each with a small lamp.
export function poleLine(street, net = streets) {
  if (lines.has(street)) return lines.get(street)
  const list = []
  lines.set(street, list)
  const { cls, wired } = about(street, net)
  if (wired || cls === 'A' || cls === 'B' || street.w > 8.4 || street.w < 3.9 || raisedRoad(street)) return list
  const legs = []
  let total = 0
  for (let k = 1; k < street.pts.length; k++) {
    const a = street.pts[k - 1],
      b = street.pts[k],
      l = hypot(b.x - a.x, b.z - a.z)
    if (l > 0.01) legs.push({ a, dx: (b.x - a.x) / l, dz: (b.z - a.z) / l, from: total, l })
    total += l
  }
  if (total < 26) return list
  const n = max(1, round(total / 34)),
    first = dice(street.pts[0].x, street.pts[0].z, 1) < 0.5 ? 1 : -1
  const kind = dice(floor(street.pts[0].x / 260), floor(street.pts[0].z / 260), 2) < 0.5 ? 'wood' : 'concrete'
  const spot = (at, side) => {
    const leg = legs.findLast((q) => at >= q.from)
    const t = at - leg.from,
      off = (street.w / 2 + 0.42) * side
    return { x: leg.a.x + leg.dx * t - leg.dz * off, z: leg.a.z + leg.dz * t + leg.dx * off, angle: atan2(leg.dz * side, -leg.dx * side) }
  }
  for (let k = 0; k < n; k++) {
    const middle = ((k + 0.5) * total) / n
    const here = spot(middle, first)
    if (!private_(net, here.x, here.z)) continue
    // Not close before a wall, if there is another place.
    const shifts = [0, 2.6, -2.6, 5.2, -5.2, 7.8, -7.8].filter((d) => middle + d >= 1 && middle + d <= total - 1)
    const spots = [first, -first].flatMap((side) => shifts.map((d) => spot(middle + d, side))).filter((p) =>
      cornerGap(p.x, p.z, net) >= 0.3 && roadGap(p.x, p.z, net) >= 0.25 && !net.solid(p.x, p.z) && !net.contact(p.x, p.z, 0.24, elevation(p.x, p.z) + 0.3) && !atDoor(net, p.x, p.z, 0.95) && !visited(p.x, p.z, 1.5))
    const p = spots.find((p) => !net.contact(p.x, p.z, 1.25)) ?? spots[0]
    if (p) list.push({ kind, ...p, y: elevation(p.x, p.z), street: street.en, order: list.length })
  }
  return list
}
function atDoor(net, x, z, half) {
  return houses(net, x, z, 26).some(({ b }) => {
    const d = b.profile?.gate ?? b.profile?.door
    if (!d) return false
    const u = x - d.x,
      v = z - d.z,
      out = u * d.nx + v * d.nz
    return out > -0.6 && out < 9 && abs(u * d.nz - v * d.nx) < half
  })
}
// A hanging wire as short straight pieces: ends as [x, y, z].
function hang(out, a, b, sag, n = 6, bold = 1) {
  let p = a
  for (let k = 1; k <= n; k++) {
    const t = k / n
    const q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * sag * t * (1 - t), a[2] + (b[2] - a[2]) * t]
    out.push(...p, ...q, bold)
    p = q
  }
}
const on = (q, v, y) => {
  const p = local(q, 0, v)
  return [p.x, q.y + y, p.z]
}
// From pole to pole, and down to the houses beside each pole.
function poleWires(out, line, owns, stands, net) {
  for (const [k, p] of line.entries()) {
    if (!owns(p.x, p.z) || !stands(p.x, p.z)) continue
    const top = p.kind === 'wood' ? 8.22 : 8.48,
      q = line[k + 1],
      span = q && hypot(q.x - p.x, q.z - p.z)
    if (q && span > 9 && span < 74 && stands(q.x, q.z)) {
      const same = cos(p.angle - q.angle) > 0 ? 1 : -1
      for (const [j, v] of [-0.66, -0.24, 0.24, 0.66].entries()) hang(out, on(p, v, top), on(q, v * same, top), 0.42 + 0.06 * (j % 2) + span * 0.004, 6, 1)
      hang(out, on(p, -0.12, 7.35), on(q, -0.12 * same, 7.35), 0.75, 6, 2.2)
    }
    const near = houses(net, p.x, p.z, 26)
      .filter(low)
      .map((h) => ({ h, at: wallPoint(h.b.pts, p) }))
      .filter(({ at }) => at.d > 1.8 && at.d < 17)
      .sort((a, b) => a.at.d - b.at.d)
      .slice(0, 2)
    for (const { h, at } of near) {
      const y = elevation(h.x, h.z) + min(h.h - 0.45, 4.1)
      if (y < p.y + 6.6 && y > p.y - 3) hang(out, on(p, 0, 7.75), [at.x, y, at.z], 0.35, 4, 1.4)
    }
  }
}
function wallPoint(pts, p) {
  let best = { d: Infinity }
  for (const [k, a] of pts.entries()) {
    const b = pts[(k + 1) % pts.length],
      l = hypot(b.x - a.x, b.z - a.z) || 1
    const t = max(0.15 * l, min(0.85 * l, ((p.x - a.x) * (b.x - a.x) + (p.z - a.z) * (b.z - a.z)) / l)) / l
    const x = a.x + (b.x - a.x) * t,
      z = a.z + (b.z - a.z) * t,
      d = hypot(x - p.x, z - p.z)
    if (d < best.d) best = { x, z, d }
  }
  return best
}

// ---------------------------------------------------------------- trolleybus

const contact = new WeakMap()
// The two contact wires over the right hand lane, joined with the next street.
export function contactWires(street, net = streets) {
  if (contact.has(street)) return contact.get(street)
  const out = []
  contact.set(street, out)
  if (!about(street, net).wired || raisedRoad(street)) return out
  const pts = street.pts.filter((p, k) => !k || hypot(p.x - street.pts[k - 1].x, p.z - street.pts[k - 1].z) > 0.01)
  const dirs = pts.slice(1).map((p, k) => {
    const a = pts[k],
      l = hypot(p.x - a.x, p.z - a.z)
    return [(p.x - a.x) / l, (p.z - a.z) / l, l]
  })
  if (!dirs.length) return out
  // How the wires go on beyond an end of this street.
  function beyond(v, dir, sign) {
    let best,
      score = 0.6
    for (const { edge: e } of v.links) {
      if (e.street === street || !about(e.street, net).wired || (sign > 0 ? e.a : e.b) !== v) continue
      const c = e.nx * dir[0] + e.nz * dir[1]
      if (c > score) [best, score] = [e, c]
    }
    return best && { dir: [best.nx, best.nz], w: best.street.w }
  }
  // Where one way roads fork, the wires of the side arm end at those of the pair
  // that goes on most straight. Otherwise they would end in the open air.
  function meeting(v, lane, own, sign) {
    const wired = v.links.map((l) => l.edge).filter((e) => e.street.one && about(e.street, net).wired && !raisedRoad(e.street)),
      into = wired.filter((e) => e.b === v),
      from = wired.filter((e) => e.a === v),
      fit = (a, b) => a.nx * b.nx + a.nz * b.nz,
      best = (e, list) => list.reduce((q, o) => (fit(e, o) > (q ? fit(e, q) : 0.6) ? o : q), undefined)
    const mine = (sign > 0 ? into : from).find((e) => e.street === own)
    if (!mine) return
    const partner = best(mine, sign > 0 ? from : into)
    if (!partner) return
    const back = best(partner, sign > 0 ? into : from)
    if (!back || back === mine) return
    const nx = -(back.nz + partner.nz),
      nz = back.nx + partner.nx,
      l = hypot(nx, nz),
      off = ((back.street.w + partner.street.w) / 4 + lane) * min(1.25, 2 / l)
    return { x: v.x + (nx / l) * off, z: v.z + (nz / l) * off }
  }
  for (const side of street.one ? [1] : [1, -1])
    for (const lane of [lampReach - hanger.near, lampReach - hanger.far]) {
      const row = pts.map((p, k) => {
        let a = dirs[k - 1],
          b = dirs[k],
          off = street.w / 2 + lane
        if (!a || !b) {
          const more = street.one && beyond(p, a ?? b, a ? 1 : -1)
          if (more) {
            off = (off + more.w / 2 + lane) / 2
            if (a) b = more.dir
            else a = more.dir
          } else a = b = a ?? b
        }
        let nx = -(a[1] + b[1]),
          nz = a[0] + b[0]
        const l = hypot(nx, nz) || 1
        off *= min(1.25, 2 / l) * side
        const at = { x: p.x + (nx / l) * off, z: p.z + (nz / l) * off },
          joint = street.one && (!k || k === pts.length - 1) && p.links && meeting(p, lane, street, k ? 1 : -1)
        return joint && hypot(joint.x - at.x, joint.z - at.z) < 4.5 ? joint : at
      })
      // A wire hangs straight from mast to mast and knows no small bends of the map.
      for (let changed = true; changed; ) {
        changed = false
        let best = 1.7,
          at = 0
        for (let k = 1; k < row.length - 1; k++) {
          const a = row[k - 1],
            b = row[k + 1],
            l = hypot(b.x - a.x, b.z - a.z) || 1,
            d = Math.abs((row[k].x - a.x) * (b.z - a.z) - (row[k].z - a.z) * (b.x - a.x)) / l
          if (d < best && min(hypot(row[k].x - a.x, row[k].z - a.z), hypot(b.x - row[k].x, b.z - row[k].z)) < 22) [best, at] = [d, k]
        }
        if (at) changed = !!row.splice(at, 1)
      }
      for (let k = 1; k < row.length; k++) {
        const a = row[k - 1],
          b = row[k],
          n = Math.max(1, Math.ceil(hypot(b.x - a.x, b.z - a.z) / 13))
        let p = [a.x, elevation(a.x, a.z) + hanger.y, a.z]
        for (let j = 1; j <= n; j++) {
          const x = a.x + ((b.x - a.x) * j) / n,
            z = a.z + ((b.z - a.z) * j) / n,
            q = [x, elevation(x, z) + hanger.y, z]
          out.push(...p, ...q, 1.6)
          p = q
        }
      }
    }
  return out
}
// Cables from mast to mast, and the ones that cross the street.
function mastWires(out, posts) {
  const masts = posts.filter((q) => q.kind === 'trolley'),
    others = posts.filter((q) => ['trolley', 'avenue', 'crown', 'double'].includes(q.kind))
  for (const p of masts) {
    const rx = sin(p.angle),
      rz = cos(p.angle)
    let next,
      over,
      a = 66,
      b = 48
    for (const q of others) {
      if (q === p) continue
      const u = q.x - p.x,
        v = q.z - p.z,
        d = hypot(u, v),
        toRoad = (u * rx + v * rz) / d,
        ahead = (u * rz - v * rx) / d
      if (q.kind === 'trolley' && q.street === p.street && ahead > 0.93 && d < a) [next, a] = [q, d]
      if (toRoad > 0.86 && d > 9 && d < b) [over, b] = [q, d]
    }
    if (next) for (const [y, v, sag, bold] of [[8.45, 0, 0.55, 2.2], [7.65, -0.1, 0.85, 1.6], [7.6, 0.08, 1.05, 1.6]]) hang(out, on(p, v, y), on(next, v, y), sag, 6, bold)
    if (over) {
      hang(out, on(p, 0, 7.6), on(over, 0, 7.6), 0.35, 4, 1.2)
      // Whatever carries a cable cannot fall.
      over.cabled = true
    }
  }
}

// ---------------------------------------------------------------- pavements

// Places where the game puts the player, a picture or water. Keep them open.
let calls
export function visited(x, z, r) {
  if (!calls) {
    calls = new Map()
    const add = (q) => {
      if (!Number.isFinite(q?.x) || !Number.isFinite(q?.z)) return
      const key = floor(q.x / 16) * 4096 + floor(q.z / 16)
      if (!calls.has(key)) calls.set(key, [])
      calls.get(key).push(q)
    }
    for (const list of Object.values(city))
      if (Array.isArray(list))
        for (const q of list) {
          add(q)
          for (const p of q?.walk ?? []) add(p)
        }
    for (const [, a, b] of cards) add({ x: a, z: b })
    taps.forEach(add)
  }
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++)
      for (const q of calls.get((floor(x / 16) + i) * 4096 + floor(z / 16) + j) ?? []) if (hypot(q.x - x, q.z - z) < r) return true
  return false
}
// Half length along the kerb, half depth, and the solid part if there is one:
// boxes as x, z, half width, half depth, height.
const sizes = {
  bench: [0.95, 0.35, [[0, 0, 0.88, 0.26, 0.8]]],
  benchStone: [0.95, 0.3, [[0, 0, 0.88, 0.22, 0.5]]],
  bin: [0.24, 0.24, [[0, 0, 0.19, 0.19, 0.8]]],
  binSteel: [0.28, 0.24, [[0, 0, 0.22, 0.18, 0.9]]],
  stopPole: [0.25, 0.1],
  signal: [0.2, 0.2],
  shelter: [2.25, 0.8, [[0, -0.66, 2.06, 0.06, 2.4], [2.02, -0.14, 0.08, 0.58, 2.3]]],
  crossingSign: [0.32, 0.1],
  mainSign: [0.36, 0.1],
  nostopSign: [0.3, 0.1],
  parkingSign: [0.3, 0.1],
  speedSign: [0.32, 0.1],
  bollards: [3, 0.12],
  chain: [3.1, 0.1],
  cabinet: [0.6, 0.25, [[0, 0, 0.56, 0.2, 1.4]]],
  poster: [0.7, 0.14, [[0, 0, 0.66, 0.09, 2.3]]],
  board: [0.6, 0.6, [[0, 0, 0.25, 0.25, 3]]],
  kiosk: [1.45, 1.6, [[0, 0, 1.3, 0.95, 2.7]]],
  barrier: [2.25, 0.3, [[0, 0, 2.25, 0.21, 0.86]]],
  coffee: [0.5, 0.45, [[0, 0, 0.48, 0.42, 2.1]]],
  scooter: [0.6, 0.3],
  rack: [0.85, 0.4],
  container: [0.8, 0.6, [[0, 0, 0.7, 0.54, 1.25]]],
  bed: [1.3, 0.55, [[0, 0, 1.3, 0.5, 0.42]]],
  planter: [0.55, 0.55, [[0, 0, 0.44, 0.44, 0.5]]],
  table: [0.9, 0.4, [[0, 0, 0.72, 0.28, 0.8]]],
  parasol: [1.3, 1.3],
}
const family = (kind) => kind.replace(/^poster.*/, 'poster').replace(/^board.*/, 'board').replace(/^(press|flowerKiosk)$/, 'kiosk')
export const sizeOf = (kind) => sizes[family(kind)]
export const solidOf = (kind) => sizeOf(kind)?.[2]

// Walkers, cars and the player ask the street network what is in their way, and
// they say how high they are. Trees, grass and yards ask without a height when
// they choose their places. They must get the same answer before and after a
// tile is furnished, so these things are not walls of the network.
export function stand(q, net = streets, cells) {
  if (!net.furnished) guard(net)
  const c = cos(q.angle),
    s = sin(q.angle)
  for (const [u, v, w, d, h] of solidOf(q.kind) ?? []) {
    const { x, z } = local(q, u, v),
      far = hypot(w, d) + 1.7
    // A jump is 1.74 m high. Lower things would let the player land inside.
    const box = { x, z, c, s, w, d, low: q.y - 2, top: q.y + max(h, 1.9), of: q }
    for (let i = floor((x - far) / 8); i <= floor((x + far) / 8); i++)
      for (let j = floor((z - far) / 8); j <= floor((z + far) / 8); j++) {
        const key = i * 65536 + j
        if (!net.furnished.has(key)) net.furnished.set(key, [])
        net.furnished.get(key).push(box)
        cells?.push([key, box])
      }
  }
}
// What a car has knocked over stops nobody, see breaking.js.
const standing = (grid, x, z, y) => (grid?.get(floor(x / 8) * 65536 + floor(z / 8)) ?? []).filter((b) => y < b.top && y > b.low && !b.of?.down && !b.of?.split)
const inside = (b, x, z) => [(x - b.x) * b.c - (z - b.z) * b.s, (x - b.x) * b.s + (z - b.z) * b.c]
// Is one of these things in the way here? They are solid higher than they are drawn, so
// nobody climbs them.
export const thingAt = (x, z, r, y, net = streets) =>
  standing(net.furnished, x, z, y).some((b) => {
    const [u, v] = inside(b, x, z)
    return hypot(max(0, abs(u) - b.w), max(0, abs(v) - b.d)) < r
  })
function guard(net) {
  const { contact, solid } = net,
    grid = (net.furnished = new Map())
  const near = (x, z, y) => standing(grid, x, z, y)
  net.contact = (x, z, r, y, moving) => {
    let found = contact(x, z, r, y, moving)
    if (y === undefined) return found
    let best = found ? hypot(found.x, found.z) : r
    for (const b of near(x, z, y)) {
      const [u, v] = inside(b, x, z),
        du = u - max(-b.w, min(b.w, u)),
        dv = v - max(-b.d, min(b.d, v)),
        d = hypot(du, dv)
      if (d >= best) continue
      best = d
      // From the thing to the one who asks. In the middle of it: straight out.
      const [a, e] = d > 1e-6 ? [du, dv] : [0, v < 0 ? -0.01 : 0.01]
      found = { x: a * b.c + e * b.s, z: -a * b.s + e * b.c }
    }
    return found
  }
  net.solid = (x, z, y, moving) =>
    solid(x, z, y, moving) ||
    (y !== undefined &&
      near(x, z, y).some((b) => {
        const [u, v] = inside(b, x, z)
        return abs(u) < b.w && abs(v) < b.d
      }))
}

// One fixture of the map. Junctions with a controller use signalHeads and
// streetSprings draws the drinking water, never a second one here.
export function furniture(list, item, net = streets) {
  const { kind, value } = item
  if (item.controlled || !['bench', 'waste_basket', 'bus_stop', 'traffic_signals'].includes(kind)) return
  const { x, z } = kerbside(item.x, item.z, kind === 'bus_stop' && value ? 1.75 : 0.62, net)
  const r = net.nearest(x, z),
    gap = r.d - r.edge.street.w / 2
  const road = atan2(r.x - x, r.z - z)
  if (kind === 'traffic_signals') {
    if (gap < 3) list.push({ kind: 'signal', x, z, angle: road + PI / 2 })
  } else if (kind === 'bus_stop') {
    // The stop belongs to a street, some are mapped far off or on the axis. A
    // pole always stands at the kerb.
    if (gap > 9) return
    if (value) list.push({ kind: 'shelter', x, z, angle: road })
    else {
      const k = (r.edge.street.w / 2 + 0.62) / r.d
      list.push({ kind: 'stopPole', ...offCorner({ x: r.x + (x - r.x) * k, z: r.z + (z - r.z) * k }, 0.62, net), angle: road - PI / 2 })
    }
  } else if (kind === 'bench') list.push({ kind: dice(floor(x / 90), floor(z / 90), 3) < 0.62 ? 'bench' : 'benchStone', x, z, angle: gap < 4 ? road + PI : -item.angle })
  else list.push({ kind: dice(floor(x / 200), floor(z / 200), 4) < 0.7 ? 'bin' : 'binSteel', x, z, angle: road })
}

const greens = [0x5f7a63, 0x4e6b57, 0x7d8a80, 0x9a9d99, 0xa8a89f, 0x8f9a92],
  bins = [0x3d6b45, 0x3d6b45, 0x46734c, 0x4b5560],
  cloth = [0xe9dfca, 0x8c2f2c, 0x2f5a45, 0xd8c39a, 0x33435f, 0xefe8da],
  scooters = [0xd8412f, 0xe8e8e4, 0x2fa08c, 0xe6e6e2]
// People walk 0.85 to 2.1 m from the kerb (passersbyPlan.js), so things keep to
// the strip beside it and leave the outer half of that lane free.
// What a pavement gets: kind, chance per seven metres, room it needs from the
// kerb to the wall, distance from the kerb, only in the centre, only avenues.
const rules = [
  ['poster', 0.06, 2.6, 0.76, 0, 0.4],
  ['pair', 0.13, 3, 0.62, 0.8],
  ['bin', 0.1, 1.6, 0.5, 0.8],
  ['bench', 0.05, 3, 0.62],
  ['cabinet', 0.05, 2.4, 0.48],
  ['scooters', 0.085, 2.6, 0.76, 0.35],
  ['rack', 0.016, 3, 0.62, 0.1],
  ['bollards', 0.035, 2.2, 0.42, 0.2],
  ['chain', 0.018, 2.2, 0.42, 0.2],
  ['bed', 0.035, 3.6, 0.74, 0.6],
  ['planter', 0.05, 3, 0.64, 0.4],
  ['kiosk', 0.014, 5.4, 1.35, 0.7, 0.5],
  ['coffee', 0.022, 3, 0.62, 0.35],
  ['containers', 0.026, 3, 0.7, 1, 1, 0.55],
  ['nostopSign', 0.045, 1.3, 0.42],
  ['parkingSign', 0.04, 1.3, 0.42, 0.3],
]

const plainThings = new Set(['bin', 'bench', 'pair', 'cabinet', 'containers', 'nostopSign', 'parkingSign'])
// Never two of these in one view.
const apart = { poster: ['poster', 34], coffee: ['coffee', 140], kiosk: ['kiosk', 90], containers: ['container', 60], scooters: ['scooter', 34], rack: ['rack', 70], cabinet: ['cabinet', 30] }

const plans = new Map()
// Keep the boxes of standing tiles when the road network changes. This
// index owns only street things. Never remove a café terrace sharing a cell.
export function restoreFurniture(net) {
  for (const { list, cells } of plans.values()) {
    cells.length = 0
    for (const item of list) stand(item, net, cells)
  }
}
export function forgetFurniture(key, net = streets) {
  const plan = plans.get(key)
  if (!plan) return
  plans.delete(key)
  for (const [cell, box] of plan.cells) {
    const row = net.furnished?.get(cell)
    if (!row) continue
    const i = row.indexOf(box)
    if (i >= 0) row.splice(i,1)
    if (!row.length) net.furnished.delete(cell)
  }
}
// Everything on one tile of the map. site: i, j, items, crossings, entries,
// trees [x, z], boxes of the older furniture, posts, owns(x, z), free(x, z),
// recorded fixtures. The answer is kept, so solid things stand only once.
export function streetThings(site, net = streets) {
  const key = site.i * 2000 + site.j
  if (net === streets && plans.has(key)) return plans.get(key).list
  const { items, crossings, entries, trees, boxes, posts, owns, free, recorded = [], shopTaken = () => false } = site
  const list = []
  const grid = new Set()
  for (const [x, y, z, w, h, d] of boxes) if (y < 3 && y + h / 2 > 0.24 && max(w, d) < 6) grid.add(round(x) * 65536 + round(z))
  const busy = (x, z) => {
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (grid.has((round(x) + a) * 65536 + round(z) + b)) return true
    return false
  }
  const over = new Map(crossings.map((p) => [p, net.nearest(p.x, p.z).edge]))
  const onCrossing = (x, z, r) =>
    crossings.some((p) => {
      if (hypot(p.x - x, p.z - z) > 24) return false
      const e = over.get(p)
      return abs((x - p.x) * e.nx + (z - p.z) * e.nz) < 2.3 + r && abs((z - p.z) * e.nx - (x - p.x) * e.nz) < e.street.w / 2 + 5
    })
  // The whole test: may this thing stand here?
  function fits(q, { sign, known } = {}) {
    const [half, deep, solid] = sizeOf(q.kind),
      reach = max(half, deep)
    if (!owns(q.x, q.z) || visited(q.x, q.z, reach + (solid ? 2.6 : 1.1)) || terraceGlow(q.x, q.z) > 0.35 || middleOf(q.x, q.z, net)) return false
    if (list.some((o) => hypot(o.x - q.x, o.z - q.z) < (o.group && o.group === q.group ? (q.tight ? 0.5 : reach + o.reach - 0.12) : reach + o.reach + 0.35))) return false
    if (trees.some(([x, z]) => abs(x - q.x) < reach + 1 && abs(z - q.z) < reach + 1 && gapTo(q, x, z, half, deep) < (sign ? 0.35 : 0.6))) return false
    if (posts.some((p) => abs(p.x - q.x) < reach + 1.2 && abs(p.z - q.z) < reach + 1.2 && gapTo(q, p.x, p.z, half, deep) < (sign ? 0.5 : 0.75))) return false
    const n = Math.ceil(half / 0.9),
      r = max(0.12, min(half, deep))
    for (let k = -n; k <= n; k++) {
      const { x, z } = local(q, (k / n) * max(0, half - r), 0),
        y = elevation(x, z)
      if (!free(x, z, known) || busy(x, z) || net.solid(x, z, y + 0.3) || roadGap(x, z, net) < r + 0.06 || cornerGap(x, z, net) < r + 0.06) return false
      if (net.contact(x, z, r + 0.25, y + 0.3)) return false
      if (!sign && onCrossing(x, z, r)) return false
      if (abs(y - elevation(q.x, q.z)) > 0.35 * hypot(x - q.x, z - q.z) + 0.05) return false
      for (const d of entries) {
        const u = x - d.x,
          v = z - d.z,
          out = u * d.nx + v * d.nz
        // Some doors built by hand only know the place before them.
        if (d.nx === undefined && hypot(u, v) < 1.5 + r) return false
        if (out > -0.6 && out < 8.5 && abs(u * d.nz - v * d.nx) < 1.25 + r) return false
      }
    }
    return true
  }
  const gapTo = (q, x, z, half, deep) => {
    const c = cos(q.angle),
      s = sin(q.angle),
      u = (x - q.x) * c - (z - q.z) * s,
      v = (x - q.x) * s + (z - q.z) * c
    return hypot(max(0, abs(u) - half), max(0, abs(v) - deep))
  }
  function put(q, how) {
    if (!fits(q, how)) return false
    q.y = elevation(q.x, q.z)
    q.reach = max(...sizeOf(q.kind).slice(0, 2))
    const long = sizeOf(q.kind)[0]
    if (long > 0.55 && family(q.kind) !== 'poster' && family(q.kind) !== 'board') {
      const a = local(q, -long, 0),
        b = local(q, long, 0)
      q.roll = atan2(elevation(b.x, b.z) - elevation(a.x, a.z), 2 * long)
    }
    list.push(q)
    return true
  }

  // First what the map knows.
  const known = []
  for (const f of recorded) if (!f.shelter) furniture(known, f, net)
  // The map's own things may stand in gardens that rules must leave alone.
  for (const q of known) {
    if (put(q, { known: true })) continue
    if (q.kind === 'shelter') {
      const moved = [3, -3, 6, -6].some((u) => put({ ...q, ...local(q, u, 0) }, { known: true }))
      const r = kerbside(q.x, q.z, 0.62, net)
      if (!moved) put({ kind: 'stopPole', ...r, angle: q.angle - PI / 2 }, { sign: true })
    } else if (q.kind === 'stopPole') [1.5, -1.5, 3, -3].some((u) => put({ ...q, ...local(q, 0, u) }, { sign: true }))
  }
  // A sign before every crossing, looking at the drivers. At lights the painted
  // one lies a few metres from its place on the map.
  const arms = net.signals.arms.filter((a) => abs(a.x - (site.i + 0.5) * size) < 170 && abs(a.z - (site.j + 0.5) * size) < 170)
  for (const [k, c] of settle(crossings, arms).entries()) {
    const e = over.get(crossings[k]),
      { street } = e
    if (street.w < 6.4) continue
    const { cls } = about(street, net)
    const t = (c.x - e.a.x) * e.nx + (c.z - e.a.z) * e.nz
    for (const dir of street.one ? [1] : [1, -1])
      for (const back of [2.9, 3.6, 4.6]) {
        const off = (street.w / 2 + 0.46) * dir,
          s = t - back * dir
        const at = { x: e.a.x + e.nx * s - e.nz * off, z: e.a.z + e.nz * s + e.nx * off }
        const q = { kind: wide(street, cls) && dice(c.x, c.z) < 0.5 ? 'mainSign' : 'crossingSign', ...offCorner(at, 0.46, net), angle: atan2(-e.nx * dir, -e.nz * dir) }
        if (put(q, { sign: true })) break
      }
  }
  // Then walk along every kerb.
  for (const item of items) {
    if (item.type !== 'road' || item.w < 5.4 || raisedRoad(item) || item.en === 'Republic Square') continue
    const { cls, wired } = about(item, net),
      big = wide(item, cls)
    if (cls === 'E' && item.w < 6.6) continue
    // Between small houses there are only plain things.
    const homely = poleLine(item, net).length > 1
    for (let k = 1; k < item.pts.length; k++) {
      const a = item.pts[k - 1],
        b = item.pts[k],
        len = hypot(b.x - a.x, b.z - a.z)
      if (len < 9) continue
      const dx = (b.x - a.x) / len,
        dz = (b.z - a.z) / len
      const start = a.links.length > 2 ? 11 : 3,
        end = len - (b.links.length > 2 ? 11 : 3)
      for (const side of [1, -1])
        for (let t = start + dice(a.x, a.z, side) * 4; t < end; t += 7.1) {
          const kx = a.x + dx * t - dz * side * (item.w / 2),
            kz = a.z + dz * t + dx * side * (item.w / 2)
          if (!owns(kx, kz)) continue
          const ox = -dz * side,
            oz = dx * side
          // A second carriageway behind the kerb: no pavement, only a strip.
          if (roadGap(kx + ox * 2.4, kz + oz * 2.4, net) < 1.2) continue
          const roll = dice(kx, kz, 11)
          const room = net.rayDistance({ x: kx + ox * 0.15, y: elevation(kx, kz) + 1, z: kz + oz * 0.15 }, { x: ox, y: 0, z: oz }, 22)
          const travel = item.one ? 1 : side,
            oncoming = atan2(-dx * travel, -dz * travel),
            road = atan2(-ox, -oz)
          const at = (off, along = 0) => ({ x: kx + ox * off + dx * along, z: kz + oz * off + dz * along })
          if (room > 19) {
            // Open country beside a big road: a board now and then.
            if (big && roll < 0.05 && !list.some((o) => o.kind.startsWith('board') && hypot(o.x - kx, o.z - kz) < 95)) put({ kind: 'board' + Math.floor(roll * 80), ...at(3.4), angle: oncoming + side * travel * 0.3 })
            else if (roll > 0.05 && roll < 0.075 && side === travel) put({ kind: 'speedSign', ...at(0.5), angle: oncoming }, { sign: true })
            else if (roll > 0.9 && roll < 0.93 && centreOf(kx, kz)) put({ kind: 'bench', ...at(0.62), angle: road + PI })
            continue
          }
          let sum = 0
          const centre = centreOf(kx, kz) || wired
          for (const [name, chance, need, off, elsewhere = 1, small = 1, onBig = 1] of rules) {
            sum += chance * (centre ? 1 : elsewhere) * (big ? onBig : small)
            if (roll >= sum) continue
            // A tree or a lamp in the way: a step to the side.
            if (room >= need && (!homely || plainThings.has(name)))
              [0, 1.3, -1.3, 2.6, -2.6].some((step) =>
                place(name, off, { at: (o, along = 0) => at(o, along + step), road, oncoming, seed: dice(kx, kz, 21), old: item.en === 'Abovyan Street', signs: side === travel }),
              )
            break
          }
        }
    }
  }
  // One entry of the list above. Says whether its first piece found room.
  function place(name, off, { at, road, oncoming, seed, old, signs }) {
    const here = at(off),
      close = (test, far) => list.some((o) => test(o.kind) && hypot(o.x - here.x, o.z - here.z) < far)
    // Buses need their stop free, and one sign is enough for a while.
    if (['parkingSign', 'scooters', 'containers', 'rack', 'bollards', 'chain', 'kiosk'].includes(name) && close((k) => k === 'shelter' || k === 'stopPole', 15)) return
    if (name.endsWith('Sign') && (!signs || close((k) => k.endsWith('Sign'), 24))) return
    if (apart[name]) {
      const [kind, far] = apart[name],
        edge = far / 4
      if (close((k) => family(k) === kind, far)) return
      // The next tile does not know about this one. Keep away from the border.
      if (min(here.x - site.i * size, here.z - site.j * size, (site.i + 1) * size - here.x, (site.j + 1) * size - here.z) < edge) return
    }
    // The plan of a tile is kept for good. So what marks its pieces as one group is an empty
    // thing: a function would keep everything it was made from, a whole tile of the city.
    const group = {},
      pickOf = (tones) => tones[floor(seed * tones.length)],
      inner = road + PI,
      add = (kind, along = 0, more = {}, how) => put({ kind, ...at(off, along), angle: inner, group, ...more }, how)
    if (name.endsWith('Sign')) return add(name, 0, { angle: oncoming }, { sign: true })
    if (name === 'poster') return add(old ? 'posterOld' + floor(seed * 2) : 'poster' + floor(seed * 4), 0, { angle: oncoming })
    if (name === 'pair') return add(seed < 0.65 ? 'bench' : 'benchStone') && (add('bin', 1.45), true)
    // At the kerb, never at the wall: shop doors can be anywhere there.
    if (name === 'cabinet') return add('cabinet', 0, { tint: pickOf(greens) }) && (seed < 0.7 || add('cabinet', 1.24, { tint: pickOf(greens) }), true)
    if (name === 'scooters') {
      const n = 1 + floor(seed * 3.9)
      const one = (k) => add('scooter', k * 0.62, { angle: road + PI / 2 + (dice(k, seed * 77) - 0.5) * 0.5, tint: pickOf(scooters), tight: true })
      if (!one(0)) return false
      for (let k = 1; k < n; k++) one(k)
      return true
    }
    if (name === 'containers') {
      const n = 1 + floor(seed * 2.6),
        one = (k) => add('container', k * 1.62, { tint: seed > 0.86 ? [0x2f67a8, 0xd9b43a, 0x3d6b45][k] : pickOf(bins) })
      if (!one(0)) return false
      for (let k = 1; k < n; k++) one(k)
      return true
    }
    if (name === 'kiosk') return add(seed < 0.6 ? 'press' : 'flowerKiosk', 0, { angle: road })
    return add(name)
  }
  // Tables under a cloth in front of cafes, where the pavement is wide enough.
  for (const shop of net.data.shops ?? []) {
    const [id, u, v, nx, nz, width, , type] = shop
    if (type !== 12 && type !== 14) continue
    const x = east + u / 10,
      z = south + v / 10
    if (!owns(x, z) || shopTaken(shop)) continue
    const seed = dice(x, z, 31)
    if (type === 14 && seed > 0.5) continue
    const r = net.nearest(x, z),
      gap = r.d - r.edge.street.w / 2
    if (gap < 4.7 || about(r.edge.street, net).cls === 'A' && gap < 5.4) continue
    const tint = cloth[floor(dice(id % 9973, 7) * cloth.length)]
    for (const s of [-1, 1]) {
      const across = s * max(2.3, min(3.4, width / 2 - 0.2)),
        q = { x: x + nx * 1.95 - nz * across, z: z + nz * 1.95 + nx * across, angle: atan2(nx, nz) }
      if (put({ ...q, kind: 'parasol', tint, group: shop })) list.push({ ...q, kind: 'table', y: elevation(q.x, q.z), angle: q.angle + (seed - 0.5) * 0.7, reach: 0.4 })
    }
  }
  list.push(...barrier(items, owns, settle(crossings, arms).concat(crossings), net))
  const cells = net === streets ? [] : null
  for (const q of list) stand(q, net, cells)
  if (cells) plans.set(key, { list, cells })
  return list
}

// The blue and white concrete blocks in the middle of Arshakuniats Avenue. They are
// open where people cross and where a street comes in.
const block = 4.5
export function barrier(items, owns, crossings, net = streets) {
  const out = []
  for (const f of items) {
    if (f.type !== 'road' || f.en !== 'Arshakuniats Avenue' || !f.one || !openMiddle(f)) continue
    // One of the two halves, the one that leads south, sets them.
    if (f.pts.at(-1).z < f.pts[0].z) continue
    let next = block / 2
    for (let k = 1; k < f.pts.length; k++) {
      const a = f.pts[k - 1],
        b = f.pts[k],
        l = hypot(b.x - a.x, b.z - a.z),
        dx = (b.x - a.x) / l,
        dz = (b.z - a.z) / l
      for (; next < l; next += block) {
        const m = middleOf(a.x + dx * next + dz * (f.w / 2 + 0.1), a.z + dz * next - dx * (f.w / 2 + 0.1), net)
        if (!m || m.gap < 0.9 || !owns(m.x, m.z) || roadGap(m.x, m.z, net) < 0.45 || crossings.some((c) => hypot(c.x - m.x, c.z - m.z) < f.w / 2 + 6 && abs((c.x - m.x) * dx + (c.z - m.z) * dz) < 5)) continue
        const mouth = net.near(m.x, m.z).some((e) => {
          if (e.street.en === f.en) return false
          const t = max(0, min(e.length, (m.x - e.a.x) * e.nx + (m.z - e.a.z) * e.nz))
          return hypot(m.x - e.a.x - t * e.nx, m.z - e.a.z - t * e.nz) < e.street.w / 2 + 3
        })
        if (mouth) continue
        const at = (s) => elevation(m.x + dx * s, m.z + dz * s)
        out.push({ kind: 'barrier', x: m.x, z: m.z, y: at(0), angle: atan2(-dz, dx), roll: atan2(at(2.2) - at(-2.2), 4.4), reach: 2.25 })
      }
      next -= l
    }
  }
  return out
}

// ---------------------------------------------------------------- a tile

// The electric poles of the small streets on this tile.
export function tilePoles(items, owns, net = streets) {
  return items.flatMap((f) => (f.type === 'road' ? poleLine(f, net).filter((p) => owns(p.x, p.z)) : []))
}
// All wires that start on this tile: x, y, z, x, y, z and how thick.
export function tileWires(items, posts, owns, stands = () => true, net = streets) {
  const out = []
  for (const f of items) {
    if (f.type !== 'road') continue
    const w = contactWires(f, net)
    for (let k = 0; k < w.length; k += 7) if (owns((w[k] + w[k + 3]) / 2, (w[k + 2] + w[k + 5]) / 2)) for (let j = 0; j < 7; j++) out.push(w[k + j])
    poleWires(out, poleLine(f, net), owns, stands, net)
  }
  mastWires(out, posts)
  return new Float32Array(out)
}

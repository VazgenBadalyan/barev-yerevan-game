// Crossings without a light. The streets take turns there: who comes along the
// street that is driving now goes on, until somebody has waited at the side for long
// enough. Only cars that all drive in at once can lock each other up in the middle.
import { streets } from './streets.js'
import { onStreetMap } from './sites.js'
import { roadLevel } from './gorgePlan.js'
import { streetFloor } from './elevation.js'

const { min, max, abs, hypot, floor } = Math
const road = (e) => e.street.type === 'road'

// Metres from the end of an edge to where one waits before a crossing street, 0
// where there is none.
const boxes = [new WeakMap(), new WeakMap()]
export function boxOf(edge, dir) {
  const cache = boxes[dir > 0 ? 1 : 0]
  if (cache.has(edge)) return cache.get(edge)
  let room = 0
  const node = dir > 0 ? edge.b : edge.a
  if (node.links.length > 2)
    for (const { edge: e } of node.links)
      if (e !== edge && road(e) && abs(e.nx * edge.nz - e.nz * edge.nx) > 0.5) room = max(room, e.street.w / 2 + 3.6)
  cache.set(edge, room)
  return room
}

const none = []
const turn = () => ({ x: 0, z: 0, last: -9, asked: Infinity })

// Where the city has an underpass the map knows no crossing, but our streets lie flat
// there and do cross. Such places close to each other count as one.
export function flatCrossings(edges) {
  const cells = new Map(),
    size = 60,
    found = [],
    seen = new Set()
  for (const e of edges) {
    if (!road(e) || e.length < 2.1) continue
    for (let i = floor(min(e.a.x, e.b.x) / size); i <= max(e.a.x, e.b.x) / size; i++)
      for (let j = floor(min(e.a.z, e.b.z) / size); j <= max(e.a.z, e.b.z) / size; j++) {
        const key = i * 4096 + j,
          cell = cells.get(key)
        if (!cell) {
          cells.set(key, [e])
          continue
        }
        for (const f of cell) {
          if (e.a === f.a || e.a === f.b || e.b === f.a || e.b === f.b) continue
          const d = e.nx * f.nz - e.nz * f.nx
          if (abs(d) < 0.3) continue
          const x = f.a.x - e.a.x,
            z = f.a.z - e.a.z
          const u = (x * f.nz - z * f.nx) / d,
            w = (x * e.nz - z * e.nx) / d
          if (u < 1 || u > e.length - 1 || w < 1 || w > f.length - 1) continue
          const at = { x: e.a.x + e.nx * u, z: e.a.z + e.nz * u },
            name = `${at.x.toFixed(1)},${at.z.toFixed(1)}`
          if (seen.has(name)) continue
          seen.add(name)
          // On a bridge and below it nobody meets.
          const high = roadLevel(e.street),
            low = roadLevel(f.street)
          if (high !== low && abs(streetFloor(at.x, at.z, null, high) - streetFloor(at.x, at.z, null, low)) > 1.5) continue
          found.push({ ...at, t: null, cuts: [[e, u, f.street.w / 2 + 3.6], [f, w, e.street.w / 2 + 3.6]] })
        }
        cell.push(e)
      }
  }
  for (const c of found) {
    if (c.t) continue
    c.t = turn()
    const open = [c]
    for (const o of open)
      for (const q of found)
        if (!q.t && hypot(q.x - o.x, q.z - o.z) < 19) {
          q.t = c.t
          open.push(q)
        }
  }
  const cuts = new Map()
  for (const { t, cuts: list } of found)
    for (const [e, at, half] of list) {
      const row = cuts.get(e) ?? cuts.set(e, []).get(e),
        old = row.find((q) => q.t === t)
      if (old) {
        old.from = min(old.from, at - half)
        old.to = max(old.to, at + half)
      } else row.push({ t, from: at - half, to: at + half })
    }
  return cuts
}

export function crossingPlan() {
  const cuts = flatCrossings(streets.edges.filter((e) => onStreetMap(e.a.x, e.a.z))),
    lit = new Set(),
    turns = new Map(),
    gate = { t: null, line: 0, mid: 0, span: 0, node: null }
  for (const { edge, dir } of streets.signals.arms) if (edge) lit.add(dir === 1 ? edge.b : edge.a)
  function cut(edge, dir, along, before, mine) {
    let best = null
    for (const c of cuts.get(edge) ?? none) {
      const from = (dir === 1 ? c.from : edge.length - c.to) - along + before,
        to = from + c.to - c.from
      if (to + mine < 0 || from - mine > 22 || (best && from > best.line)) continue
      best = gate
      gate.t = c.t
      gate.node = null
      gate.line = from - mine
      gate.mid = (from + to) / 2
      gate.span = (to - from) / 2
    }
    return best
  }
  return {
    cuts: (edge) => cuts.get(edge) ?? none,
    // The next crossing on the way of a driver: where to wait, its middle and its half
    // width, all in metres from here.
    ahead(v, mine) {
      if (v.arc) return null
      const here = cut(v.edge, v.dir, v.along, 0, mine)
      if (here) return here
      let { edge, dir } = v,
        left = edge.length - v.along,
        box = boxOf(edge, dir)
      // A last piece of street too short to wait on: the line is before it.
      if (!box && v.next && left < 24) {
        const wide = boxOf(v.next.edge, v.next.sign)
        if (wide > v.next.edge.length) {
          edge = v.next.edge
          dir = v.next.sign
          left += edge.length
          box = wide
        }
      }
      if (box) {
        const line = left - box - mine
        if (line > 22) return null
        const node = dir === 1 ? edge.b : edge.a
        let t = null
        if (!lit.has(node)) t = turns.get(node) ?? turns.set(node, turn()).get(node)
        gate.t = t
        gate.node = node
        gate.line = line
        gate.mid = left
        gate.span = box
        return gate
      }
      return v.next && left < 24 ? cut(v.next.edge, v.next.sign, 0, left, mine) : null
    },
    enter(v, { t, line, mid, span }, now, mine) {
      if (!t) return true
      if (v.turn === t) {
        // Waits at the line for a free way out: then others may go before.
        if (line > -0.4 && v.rolling < 0.3 && v.wait > 1) v.turn = null
        return true
      }
      if (line < -0.4) {
        t.last = now
        return true
      }
      const same = abs(t.x * v.hx + t.z * v.hz) > 0.6
      if (same ? now - t.asked < 10 || now - t.last > 9 : now - t.last > 0.6) {
        t.x = v.hx
        t.z = v.hz
        if (!same || now - t.last > 9) t.asked = Infinity
        t.last = now
        v.turn = t
        v.clear = mid + span + mine + 2.5
        return true
      }
      if (!same) t.asked = min(t.asked, now)
      return false
    },
  }
}

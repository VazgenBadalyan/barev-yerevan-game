// What people made of the land between the houses: plots with fences and beds behind
// the family houses, car rows and planted strips by the blocks of flats, rough car
// parks on spare ground, allotments on what is left. planYard() calls planLand() with
// its grid of free ground, so nothing here can stand on a road, a path, at a door or
// in a place built by hand. No browser code, except the pencil of paintLand().
import { elevation } from './elevation.js'
import { inRavine as inGorge } from './gorgePlan.js'
import { landUse } from './openLandMap.js'
import { insidePolygon, size } from './streets.js'
import { kinds as K } from './treeShapes.js'

const pick = (list, r) => {
  let total = 0
  for (const [, w] of list) total += w
  r *= total
  for (const [value, w] of list) if ((r -= w) <= 0) return value
  return list[0][0]
}
// The direction of the longest wall and the house in that frame. A point (u, v) lies
// at x + u*c + v*s, z - u*s + v*c, as three.js turns things around Y.
function frameOf(pts) {
  let best = 0,
    c = 1,
    s = 0,
    x = 0,
    z = 0
  for (let k = 0; k < pts.length; k++) {
    const p = pts[k],
      q = pts[(k + 1) % pts.length],
      l = Math.hypot(q.x - p.x, q.z - p.z)
    x += p.x / pts.length
    z += p.z / pts.length
    if (l > best) (best = l), (c = (q.x - p.x) / l), (s = -(q.z - p.z) / l)
  }
  let u0 = 0, u1 = 0, v0 = 0, v1 = 0
  for (const p of pts) {
    const u = (p.x - x) * c - (p.z - z) * s,
      v = (p.x - x) * s + (p.z - z) * c
    if (u < u0) u0 = u
    if (u > u1) u1 = u
    if (v < v0) v0 = v
    if (v > v1) v1 = v
  }
  return { x, z, c, s, u0, u1, v0, v1 }
}

const wallKinds = [['mesh', 22], ['sheet', 42], ['block', 20], ['stone', 16]]
// Beds and car parks of the tiles that were planned, for the grass that stays off them.
const plots = new Map()
export function onPlot(x, z) {
  for (const q of plots.get(Math.floor(x / size) * 65536 + Math.floor(z / size)) ?? []) {
    const [a, b, , d] = q.pts,
      ux = b[0] - a[0], uz = b[1] - a[1], vx = d[0] - a[0], vz = d[1] - a[1]
    const u = ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz),
      v = ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz)
    if (u > 0 && u < 1 && v > 0 && v < 1) return true
  }
  return false
}

export function planLand(plan, { net, items, bits, dice, kindOf, designed, g, near, yards, put, car, stand, asphalt = () => false, seed }) {
  const { house, road, path, keep, mine, walk, front, lot, tree, door } = bits
  const solidGround = house | road | path | keep | mine | walk | front | lot | door
  const ground = (plan.ground = []),
    plants = (plan.plants = [])
  plots.set(plan.i * 65536 + plan.j, ground)
  const roll = dice(seed, 4093)
  // A rectangle in a frame, as four corners.
  const corners = (f, u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => [f.x + u * f.c + v * f.s, f.z - u * f.s + v * f.c])
  const spot = (f, u, v) => [f.x + u * f.c + v * f.s, f.z - u * f.s + v * f.c]
  const free = (f, u0, v0, u1, v1, mask) => {
    const [x, z] = spot(f, (u0 + u1) / 2, (v0 + v1) / 2)
    return g.fits(x, z, (u1 - u0) / 2, (v1 - v0) / 2, f.c, f.s, mask)
  }
  const claim = (f, u0, v0, u1, v1) => {
    const [x, z] = spot(f, (u0 + u1) / 2, (v0 + v1) / 2)
    g.take(x, z, (u1 - u0) / 2, (v1 - v0) / 2, f.c, f.s)
  }
  // Tall weeds where nobody mows.
  const weed = (x, z, r) => {
    if (g.owns(x, z) && !(g.at(x, z) & (house | road | path | walk | door | keep | front))) plants.push([x, z, 0.4 + 0.65 * r, r < 0.8 ? K.weeds : K.bush, r * 40])
  }

  // A fence from (u0, v0) to (u1, v1) along one axis of the frame, with gaps where
  // something is in the way. It stands when gates() has seen all of them.
  const panels = []
  function fence(f, u0, v0, u1, v1, kind, look, home, r) {
    const long = Math.hypot(u1 - u0, v1 - v0),
      n = Math.max(1, Math.round(long / 2.9))
    if (long < 2.4) return 0
    const flat = Math.abs(u1 - u0) > Math.abs(v1 - v0),
      row = []
    let built = 0
    const end = () => {
      // Two panels alone in the grass guard nothing, unless they are the whole side of a plot.
      if (row.length > 2 || row.length === n) {
        row[0].ends = 1
        row.at(-1).ends |= 2
        // Each panel was tried a little short. Now they meet, or one looks through the slits.
        for (let k = 1; k < row.length; k++) {
          const p = row[k - 1],
            q = row[k]
          p.bx = q.ax = (p.bx + q.ax) / 2
          p.bz = q.az = (p.bz + q.az) / 2
        }
        for (const q of row) {
          g.take((q.ax + q.bx) / 2, (q.az + q.bz) / 2, Math.hypot(q.bx - q.ax, q.bz - q.az) / 2, 0.3, -q.oz, q.ox)
          panels.push(q)
        }
        built += row.length
      }
      row.length = 0
    }
    for (let k = 0; k < n; k++) {
      const a = (k + 0.01) / n,
        b = (k + 0.99) / n
      const ua = u0 + (u1 - u0) * a, ub = u0 + (u1 - u0) * b, va = v0 + (v1 - v0) * a, vb = v0 + (v1 - v0) * b
      const [x, z] = spot(f, (ua + ub) / 2, (va + vb) / 2)
      const hw = flat ? Math.abs(ub - ua) / 2 : 0.8,
        hd = flat ? 0.8 : Math.abs(vb - va) / 2
      if (inGorge(x, z) || !g.fits(x, z, hw, hd, f.c, f.s, solidGround)) {
        end()
        continue
      }
      const [ax, az] = spot(f, ua, va),
        [bx, bz] = spot(f, ub, vb),
        l = Math.hypot(bx - ax, bz - az)
      if (g.at((ax + bx) / 2, (az + bz) / 2) & tree || Math.abs(elevation(ax, az) - elevation(bx, bz)) > 0.42 * l) {
        end()
        continue
      }
      row.push({ kind, ax, az, bx, bz, ox: -(bz - az) / l, oz: (bx - ax) / l, look, ends: 0, ...(home && { home }) })
      const w = r()
      if (w < 0.3) weed(x + (-(bz - az) / l) * 0.7, z + ((bx - ax) / l) * 0.7, w / 0.3)
    }
    end()
    return built
  }

  // No plot is closed: where a fence parts two pieces of ground that have no other way
  // between them, one of its panels becomes an open gate.
  function gates() {
    if (!panels.length) return
    const cell = 0.8,
      n = Math.round(size / cell),
      x0 = plan.i * size,
      z0 = plan.j * size
    const shut = new Uint8Array(n * n),
      label = new Int32Array(n * n)
    const cellAt = (x, z) => {
      const a = Math.floor((x - x0) / cell),
        b = Math.floor((z - z0) / cell)
      return a < 0 || b < 0 || a >= n || b >= n ? -1 : b * n + a
    }
    for (const list of [plan.fences, panels])
      for (const q of list) {
        if (q.kind === 'post') continue
        const steps = Math.ceil(Math.hypot(q.bx - q.ax, q.bz - q.az) / 0.25)
        for (let k = 0; k <= steps; k++) {
          const at = cellAt(q.ax + ((q.bx - q.ax) * k) / steps, q.az + ((q.bz - q.az) * k) / steps)
          if (at >= 0) shut[at] = 1
        }
      }
    // Every piece of open ground gets a number. up[] says which pieces belong together.
    const up = [0],
      many = [0]
    const root = (k) => {
      while (up[k] !== k) k = up[k] = up[up[k]]
      return k
    }
    const all = Math.round(Math.sqrt(g.cells.length)),
      edge = (all - n) / 2
    for (let b = 0, k = 0; b < n; b++)
      for (let a = 0, l = (b + edge) * all + edge; a < n; a++, k++, l++) {
        if (shut[k] || g.cells[l] & house) continue
        const west = a ? label[k - 1] : 0,
          north = b ? label[k - n] : 0
        if (west && north && west !== north) {
          const p = root(west),
            q = root(north)
          if (p !== q) (up[p] = q), (many[q] += many[p])
        }
        const own = west || north || up.push(up.length) - 1
        label[k] = own
        many[own] ??= 0
        many[root(own)]++
      }
    const side = (q, s) => {
      for (const d of [0.9, 1.4]) {
        const at = cellAt((q.ax + q.bx) / 2 + q.ox * d * s, (q.az + q.bz) / 2 + q.oz * d * s)
        if (at >= 0 && label[at]) return root(label[at])
      }
      return 0
    }
    const opened = new Set()
    for (let k = 0, m = Math.floor(panels.length / 2); k < panels.length; k++, m = (m + 1) % panels.length) {
      const q = panels[m],
        p = side(q, 1),
        o = side(q, -1)
      if (!p || !o || p === o || many[p] < 9 || many[o] < 9) continue
      up[p] = o
      many[o] += many[p]
      opened.add(q)
    }
    for (const [k, q] of panels.entries()) {
      if (!opened.has(q)) {
        stand(q)
        continue
      }
      const before = panels[k - 1],
        next = panels[k + 1]
      if (before && !(q.ends & 1)) before.ends |= 2
      if (next && !(q.ends & 2)) next.ends |= 1
      plan.fences.push({ kind: 'post', x: q.ax, z: q.az, yaw: Math.atan2(q.bx - q.ax, q.bz - q.az), ox: q.ox, oz: q.oz, look: q.look, ...(q.home && { home: q.home }) })
    }
  }

  // Dug ground with rows. The rows are painted, those in the middle grow for real.
  function bed(f, u0, v0, u1, v1, r) {
    const wide = u1 - u0,
      deep = v1 - v0
    // Not on courts that were paved by hand.
    const mask = solidGround | bits.slabs
    if (wide < 2.2 || deep < 1.6) return false
    if (!free(f, u0, v0, u1, v1, mask)) {
      // The longer half may still be free.
      if (wide > 5) {
        const m = (u0 + u1) / 2
        const one = bed(f, u0, v0, m - 0.4, v1, r)
        return bed(f, m + 0.4, v0, u1, v1, r) || one
      }
      return false
    }
    if ([[0.5, 0.5], [0.2, 0.25], [0.8, 0.25], [0.2, 0.75], [0.8, 0.75]].filter(([a, b]) => asphalt(...spot(f, u0 + wide * a, v0 + deep * b))).length > 1) return false
    const turned = deep > wide * 1.15,
      grown = r()
    ground.push({ pts: corners(f, u0, v0, u1, v1), kind: 'soil', rows: grown < 0.12 ? 0 : 1, turned, gap: 0.62 + 0.3 * r(), leaf: 0.35 + 0.6 * grown })
    claim(f, u0, v0, u1, v1)
    const long = turned ? deep : wide,
      cross = turned ? wide : deep
    if (grown > 0.3) {
      const n = Math.max(1, Math.min(3, Math.floor(long / 4.8))),
        hw = Math.min(2.4, long / 2 / n - 0.1),
        hd = Math.min(1.5, cross / 2 - 0.15)
      for (let k = 0; k < n; k++) {
        const off = ((k + 0.5) / n - 0.5) * long
        const [x, z] = turned ? spot(f, (u0 + u1) / 2, (v0 + v1) / 2 + off) : spot(f, (u0 + u1) / 2 + off, (v0 + v1) / 2)
        const c = turned ? f.s : f.c,
          s = turned ? -f.c : f.s
        let low = Infinity,
          high = -Infinity
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const y = elevation(x + a * hw * c + b * hd * s, z - a * hw * s + b * hd * c)
          low = Math.min(low, y)
          high = Math.max(high, y)
        }
        if (high - low < 0.9) plan.things.push({ kind: 'bed', x, z, yaw: Math.atan2(s, c), hw, hd, look: Math.floor(grown * 97), low, high })
      }
    }
    return true
  }

  // 1. The plots of the family houses: a fence between two neighbours, beds behind.
  for (const [b, list] of yards) {
    if (!b || list.length < 14 || kindOf(b) !== 'home') continue
    const r = dice(b.id | 0, 881),
      f = frameOf(b.pts),
      kind = pick(wallKinds, r()),
      look = Math.floor(r() * 500) * 2
    // How far one can go from each wall before a way or the neighbour's land begins.
    const street = [0, 0, 0, 0]
    const far = (side) => {
      const deep = [0.2, 0.5, 0.8].map((t) => {
        for (let d = 1.2; d < 14; d += 0.8) {
          const [x, z] = side < 2 ? spot(f, side ? f.u1 + d : f.u0 - d, f.v0 + (f.v1 - f.v0) * t) : spot(f, f.u0 + (f.u1 - f.u0) * t, side > 2 ? f.v1 + d : f.v0 - d)
          if (!g.owns(x, z)) return d
          const bit = g.at(x, z)
          if (bit & (road | walk)) street[side]++
          if (bit & (road | path | walk | keep | mine | lot | front) || (bit & house && d > 1.3)) return d - 0.4
          if (d > 2 && near(x, z).b !== b) return d
        }
        return 14
      })
      return deep.sort((a, c) => a - c)[1]
    }
    const [l, q, t, d] = [far(0), far(1), far(2), far(3)]
    const U0 = f.u0 - l, U1 = f.u1 + q, V0 = f.v0 - t, V1 = f.v1 + d
    if (r() < 0.86) {
      // Not every side has a fence, and one of them stays open.
      // Towards a street there has to be a front garden: a house at the pavement needs no fence.
      const way = Math.floor(r() * 4),
        room = (side) => (street[side] > 1 ? 3.6 : 1.8)
      if (l > room(0) && way !== 0) fence(f, U0, V0, U0, V1, kind, look, b, r)
      if (q > room(1) && way !== 1) fence(f, U1, V0, U1, V1, kind, look, b, r)
      if (t > room(2) && way !== 2) fence(f, U0, V0, U1, V0, kind, look, b, r)
      if (d > room(3) && way !== 3) fence(f, U0, V1, U1, V1, kind, look, b, r)
    }
    if (r() < 0.24) continue
    const sides = [[l, U0 + 0.8, f.v0, f.u0 - 1.6, f.v1], [q, f.u1 + 1.6, f.v0, U1 - 0.8, f.v1], [t, U0 + 0.8, V0 + 0.8, U1 - 0.8, f.v0 - 1.6], [d, U0 + 0.8, f.v1 + 1.6, U1 - 0.8, V1 - 0.8]].sort((a, c) => c[0] - a[0])
    let beds = 0
    for (const [deep, u0, v0, u1, v1] of sides) {
      if (deep < 4 || beds > 1) break
      if (bed(f, u0, v0, u1, v1, r)) beds++
    }
  }

  // The frame of the nearest street, for things that stand along it.
  const along = (x, z) => {
    let best = Infinity,
      f = null
    for (const e of net.near(x, z)) {
      const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz)),
        d = Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz)
      if (d < best) (best = d), (f = { x, z, c: e.nx, s: -e.nz })
    }
    if (f) return f
    // No street near: along the house then.
    const { b } = near(x, z)
    return b ? { ...frameOf(b.pts), x, z } : { x, z, c: 0.94, s: 0.34 }
  }
  // 2. Car rows. n places side by side with their noses to -v and room to turn behind.
  let parked = 0
  function row(f, u0, v, n, share, r, mask = solidGround | tree, most = 3.4) {
    let cars = 0
    for (let k = 0; k < n; k++) {
      // Three or four in a row are enough: each good body close by costs 700 triangles.
      if (r() > Math.min(share, most / n)) continue
      const [x, z] = spot(f, u0 + (k + 0.5) * 2.62, v + 2.45)
      if (car(x, z, Math.atan2(f.s, f.c), mask, 0, 0.04)) cars++
    }
    parked += cars
    return cars
  }
  const pave = (f, u0, v0, u1, v1, r) => ground.push({ pts: corners(f, u0, v0, u1, v1), kind: 'asphalt', tone: r() })
  for (const [b, list] of yards) {
    if (!b || b.custom || b.curb || kindOf(b) === 'home' || kindOf(b) === 'garage') continue
    const flats = kindOf(b) === 'flats',
      r = dice(b.id | 0, 907)
    let rows = 0
    const n = b.pts.length
    for (let k = 0; k < n; k++) {
      const p = b.pts[k],
        q = b.pts[(k + 1) % n],
        l = Math.hypot(q.x - p.x, q.z - p.z)
      if (l < 6) continue
      let c = (q.x - p.x) / l,
        s = -(q.z - p.z) / l,
        x = p.x,
        z = p.z
      // v leads away from the wall.
      const mx = (p.x + q.x) / 2, mz = (p.z + q.z) / 2
      if (net.solid(mx + s * 0.6, mz + c * 0.6)) (c = -c), (s = -s), (x = q.x), (z = q.z)
      const f = { x, z, c, s }
      // Neighbours look after a strip of earth under their windows.
      if (flats)
        for (let u = 0.6; u < l - 2.4; ) {
          const w = Math.min(l - 0.6 - u, 2.6 + r() * 4)
          if (r() < 0.7 && free(f, u, 1.0, u + w, 2.3, solidGround)) {
            ground.push({ pts: corners(f, u, 0.15, u + w, 2.35), kind: 'soil', rows: 0, leaf: 0.2 + 0.6 * r() })
            claim(f, u, 0.6, u + w, 2.3)
            for (let t = u + 0.7; t < u + w - 0.4; t += 1.5 + r() * 2) {
              const [X, Z] = spot(f, t, 0.95 + r() * 0.8),
                own = r()
              if (elevation(X, Z) < elevation(mx, mz) + 1.2) plants.push([X, Z, own < 0.5 ? 0.7 + own : 0.6 + own * 0.9, own < 0.3 ? K.roses : own < 0.75 ? K.bush : K.weeds, own * 40])
            }
          }
          u += w + 0.8
        }
      if (l < 12 || rows > 1 || parked > 9) continue
      for (const v of [3.4, 5.6, 8.4, 12]) {
        // The longest stretch of free places along this wall.
        let from = 0, len = 0, best = 0, at = 0
        const places = Math.floor((l + 4) / 2.62)
        for (let a = 0; a < places; a++) {
          const u = -2 + a * 2.62
          const ok = free(f, u, v, u + 2.62, v + 5, solidGround | tree) && free(f, u, v + 5.4, u + 2.62, v + 9.6, house | keep | mine | tree)
          if (!ok) len = 0
          else if (++len > best) (best = len), (from = a - len + 1)
        }
        at = -2 + from * 2.62
        if (best < 4) continue
        best = Math.min(best, 14)
        pave(f, at - 0.4, v - 0.3, at + best * 2.62 + 0.4, v + 9.8, r)
        row(f, at, v, best, (flats ? 0.14 : 0.12) + 0.28 * r(), r)
        rows++
        break
      }
    }
  }

  // 3. Spare ground that belongs to nobody: in the town a rough car park, elsewhere
  // somebody's potatoes behind wire.
  const spare = []
  for (const [b, list] of yards) for (const q of list) if (!b || q[2] > (kindOf(b) === 'home' ? 13 : 9)) spare.push(q)
  let lots = 0,
    fields = 0
  for (let k = 0; k < 22 && spare.length > 50 && lots + fields < 6; k++) {
    const [x, z] = spare[Math.floor(roll() * spare.length)]
    if (inGorge(x, z)) continue
    const [garden, yard, works] = landUse(net, x, z)
    if (Math.max(garden, yard, works) < 0.1) continue
    const f = along(x, z)
    if (k % 2) Object.assign(f, { c: -f.s, s: f.c })
    if (yard + works * 0.7 > garden * 0.9 && lots < 4 && parked < 18) {
      for (const n of [14, 10, 7, 5]) {
        const w = (n * 2.62) / 2
        const double = free(f, -w, -8, w, 8, solidGround | tree)
        if (!double && !free(f, -w, -8, w, 2.4, solidGround | tree)) continue
        pave(f, -w - 0.5, -8.2, w + 0.5, double ? 8.2 : 2.6, roll)
        const share = 0.24 + 0.34 * roll()
        row(f, -w, -8, n, share, roll)
        if (double) row({ ...f, c: -f.c, s: -f.s }, -w, -8, n, share, roll)
        claim(f, -w, -8, w, double ? 8 : 2.4)
        lots++
        break
      }
    } else if (garden > 0.12 && garden > yard) {
      for (const [w, h] of [[13, 9], [10, 7], [7, 5], [4.6, 3.4]]) {
        if (!free(f, -w, -h, w, h, solidGround)) continue
        const kind = roll() < 0.7 ? 'mesh' : 'sheet',
          look = Math.floor(roll() * 500) * 2
        bed(f, -w + 1, -h + 1, -0.5, h - 1, roll)
        bed(f, 0.5, -h + 1, w - 1, h - 1, roll)
        if (w > 6) for (const [u0, v0, u1, v1] of [[-w, -h, w, -h], [w, -h, w, h], [w, h, -w, h], [-w, h, -w, -h]].slice(0, 3 + (roll() < 0.5 ? 1 : 0))) fence(f, u0, v0, u1, v1, kind, look, null, roll)
        fields++
        break
      }
    }
  }

  // 4. Building sites that wait for years and other waste land: sheet fences towards
  // the street, heaps, rings, blocks, thickets.
  const taken = house | road | path | mine | walk | door
  let waste = 0
  for (const w of items) {
    if (w.type !== 'surface' || w.kind !== 'gravel') continue
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
    for (const p of w.pts) {
      if (p.x < x0) x0 = p.x
      if (p.x > x1) x1 = p.x
      if (p.z < z0) z0 = p.z
      if (p.z > z1) z1 = p.z
    }
    // Whoever works or shops near by leaves the car here, in rows that nobody has painted.
    const left = Math.max(x0, g.left + 9), wide = Math.min(x1, g.right - 9) - left,
      top = Math.max(z0, g.top + 9), deep = Math.min(z1, g.bottom - 9) - top
    const dirt = dice(Math.round(x0 + z1), 733)
    for (let k = 0; k < 20 && waste < 6 && wide > 16 && deep > 16; k++) {
      const x = left + dirt() * wide,
        z = top + dirt() * deep,
        f = along(x, z)
      if (k % 2) Object.assign(f, { c: -f.s, s: f.c })
      const clear = (u, v) => {
        const [X, Z] = spot(f, u, v)
        return insidePolygon(w.pts, X, Z) && !designed(X, Z) && !inGorge(X, Z)
      }
      const n = [12, 9, 6].find((n) => {
        const h = n * 1.31
        return [-h, 0, h].every((u) => clear(u, -6) && clear(u, 0) && clear(u, 6)) && free(f, -h, -6, h, 6, taken | tree)
      })
      if (!n) continue
      const h = n * 1.31
      if (dirt() < 0.45) pave(f, -h - 0.5, -6.2, h + 0.5, -0.4, dirt)
      row(f, -h, -6, n, 0.8, dirt, taken | tree, 7)
      claim(f, -h, -6, h, 0)
      waste++
    }
    const step = 11.5
    for (let a = Math.floor(Math.max(x0, g.left) / step); a * step < Math.min(x1, g.right); a++)
      for (let b = Math.floor(Math.max(z0, g.top) / step); b * step < Math.min(z1, g.bottom); b++) {
        const r = dice(a * 31 + 5, b * 17 + 3),
          luck = r(),
          x = (a + r()) * step,
          z = (b + r()) * step
        if (luck > 0.62 || inGorge(x, z) || designed(x, z) || !insidePolygon(w.pts, x, z)) continue
        if ([[4, 0], [-4, 0], [0, 4], [0, -4]].some(([u, v]) => designed(x + u, z + v))) continue
        const yaw = r() * 6.3,
          o = { room: 0.3, mask: taken | tree, look: Math.floor(r() * 100) }
        if (luck < 0.09) put('sand', x, z, yaw, 1.5 + r() * 1.4, 1.3 + r() * 1.1, { ...o, height: 0.7 })
        else if (luck < 0.15) put('blocks', x, z, yaw, 0.75, 0.6, { ...o, height: 0.8 })
        else if (luck < 0.19) put('rings', x, z, yaw, 1.7, 1.3, { ...o, height: 0.75 })
        else
          for (let k = 0; k < 1 + luck * 5; k++) {
            const u = x + (r() - 0.5) * 7,
              v = z + (r() - 0.5) * 7,
              own = r()
            if (g.owns(u, v) && !(g.at(u, v) & taken) && insidePolygon(w.pts, u, v) && !net.solid(u, v)) plants.push([u, v, 0.5 + 1.1 * own, own < 0.55 ? K.weeds : own < 0.85 ? K.scrub : K.bush, own * 40])
          }
      }
  }
  gates()
}

// Puts the plan on the picture of a tile. c draws in metres, keys: see groundCover.js,
// fine: false on the small pictures of distant tiles, where rows would only flicker.
export function paintLand(c, plan, keys, fine = true) {
  if (!plan.ground) return
  const trace = (pts) => {
    c.moveTo(pts[0][0], pts[0][1])
    for (let k = 1; k < pts.length; k++) c.lineTo(pts[k][0], pts[k][1])
    c.closePath()
  }
  c.lineCap = 'butt'
  for (const tone of [0, 1, 2]) {
    c.fillStyle = [keys.lane, '#6d7076', '#787b81'][tone]
    c.beginPath()
    for (const q of plan.ground) if (q.kind === 'asphalt' && Math.floor(q.tone * 2.99) === tone) trace(q.pts)
    c.fill()
  }
  c.fillStyle = keys.soil
  c.beginPath()
  for (const q of plan.ground) if (q.kind === 'soil' && q.leaf < 0.6) trace(q.pts)
  c.fill()
  // In full leaf little earth is left to see.
  c.fillStyle = '#92667f'
  c.beginPath()
  for (const q of plan.ground) if (q.kind === 'soil' && q.leaf >= 0.6) trace(q.pts)
  c.fill()
  if (fine) {
    c.strokeStyle = keys.crop
    // Young plants are thin rows, old ones touch each other.
    for (const old of [false, true]) {
      c.lineWidth = old ? 0.38 : 0.19
      c.beginPath()
      for (const q of plan.ground) {
        if (!q.rows || q.leaf > 0.62 !== old) continue
        const [a, b, d, e] = q.turned ? [q.pts[1], q.pts[2], q.pts[3], q.pts[0]] : q.pts
        const n = Math.floor(Math.hypot(e[0] - a[0], e[1] - a[1]) / q.gap)
        for (let k = 0; k < n; k++) {
          const t = (k + 0.5) / n
          c.moveTo(a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t)
          c.lineTo(b[0] + (d[0] - b[0]) * t, b[1] + (d[1] - b[1]) * t)
        }
      }
      c.stroke()
    }
  }
  // Damp earth and weeds at the foot of every fence. From far away it is the fence.
  c.strokeStyle = '#5d4a58'
  c.lineWidth = fine ? 0.42 : 0.6
  c.beginPath()
  for (const q of plan.fences) {
    if (q.kind === 'post') continue
    c.moveTo(q.ax, q.az)
    c.lineTo(q.bx, q.bz)
  }
  c.stroke()
}

// The city's buses: each follows its route from stop to stop, waits at red lights
// and for people on the stripes, and queues with the other traffic.
// tools/bus-routes.mjs works out the streets and the stops.
import * as T from 'three'
import routes from './busRoutes.json' with { type: 'json' }
import { mesh, paint, V } from './engine.js'
import { streets, east, south, distance } from './streets.js'
import { lanes, stopDistance, followGap } from './junctions.js'
import { lanePlan } from './trafficFlow.js'
import { giveWay } from './walkPlan.js'
import { crossingsNear } from './crossingLife.js'
import { alignToRoad, streetFloor } from './elevation.js'
import { roadLevel } from './gorgePlan.js'
import { localCar, localIndex } from './yerevanMix.js'

const livery = 0xf1f2f0, dwell = [8, 12], cruise = 9.6
const wrap = (v, n) => ((v % n) + n) % n
const angleTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))

// The line a bus drives: one point a metre, in the lane beside the kerb, with
// the corners rounded off and a step closer to the kerb at every stop.
export function busLine(route, near, plan) {
  const nodes = route.path.map(([x, z]) => ({ x: east + x, z: south + z })), legs = [], raw = [], side = []
  let s = 0
  for (let i = 1; i < nodes.length; i++) {
    const a = nodes[i - 1], b = nodes[i], is = (p, q) => Math.abs(p.x - q.x) < 0.06 && Math.abs(p.z - q.z) < 0.06
    let edge, dir
    for (const e of near(b.x, b.z)) {
      if (is(e.a, a) && is(e.b, b)) (edge = e), (dir = 1)
      else if (is(e.b, a) && is(e.a, b)) (edge = e), (dir = -1)
      if (edge) break
    }
    // A street was edited. This route rests until somebody runs tools/bus-routes.mjs.
    if (!edge) {
      console.warn('Bus route ' + route.number + ' leaves the map: run tools/bus-routes.mjs')
      return null
    }
    const all = lanes(edge.street, dir), free = Math.max(1, Math.min(all.length, plan.count(edge, dir)))
    legs.push({ edge, dir, s, offset: all[free - 1], spare: free < all.length ? 0 : Math.max(0, edge.street.w / 2 - 1.55 - all[free - 1]) })
    s += edge.length
  }
  const n = Math.floor(s), leg = new Uint16Array(n)
  for (let i = 0, k = 0; i < n; i++) {
    while (k < legs.length - 1 && legs[k + 1].s <= i) k++
    leg[i] = k
    let pull = 0
    for (const stop of route.stops) {
      const d = i - stop
      if (d > -24 && d < 14) pull = Math.min(1, (d + 24) / 14, (14 - d) / 10)
    }
    side.push(legs[k].offset + Math.min(1.7, legs[k].spare) * pull)
  }
  const smooth = (list, r) => list.map((_, i) => {
    let t = 0
    for (let j = -r; j <= r; j++) t += list[wrap(i + j, list.length)]
    return t / (2 * r + 1)
  })
  const across = smooth(side, 6)
  for (let i = 0; i < n; i++) {
    const { edge: e, dir, s: at } = legs[leg[i]], a = dir > 0 ? e.a : e.b, along = i - at
    raw.push([a.x + (e.nx * along - e.nz * across[i]) * dir, a.z + (e.nz * along + e.nx * across[i]) * dir])
  }
  const x = smooth(smooth(raw.map((q) => q[0]), 4), 3), z = smooth(smooth(raw.map((q) => q[1]), 4), 3)
  return {
    n, legs, leg,
    at(s, out = {}) {
      const w = wrap(s, n), i = Math.floor(w), j = (i + 1) % n, f = w - i
      out.x = x[i] + (x[j] - x[i]) * f
      out.z = z[i] + (z[j] - z[i]) * f
      return out
    },
    legAt: (s) => legs[leg[Math.floor(wrap(s, n))]],
  }
}
function signs(route) {
  const board = (text, w, h) => new T.MeshBasicMaterial({
    map: paint(w, h, (c) => {
      c.fillStyle = '#0a0b0a'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#ffae1f'
      c.textBaseline = 'middle'
      c.font = `700 ${h * 0.86}px "Inter Variable", sans-serif`
      c.fillText(route.number, h * 0.3, h * 0.54)
      const left = h * 1.15
      c.font = `700 ${h * 0.5}px "Inter Variable", "Noto Sans Armenian", sans-serif`
      c.fillText(text, left, h * 0.54, w - left - h * 0.2)
    }),
  })
  return route.sign.map((text) => board(text, 1024, 128))
}
export function cityBuses(vehicle) {
  const entries = []
  let order = 1000
  for (const route of routes) {
    const boards = signs(route), size = localCar(localIndex(route.bus)), [, , front, rear] = size.stance, nose = size.half - 0.2
    const [fy, fz, fw, fh, sy, sz, sw, sh] = size.boards
    for (let i = 0; i < route.buses; i++) {
      const car = vehicle(localIndex(route.bus), -9300 - i * 16, 6960, 0, livery)
      const face = mesh(new T.PlaneGeometry(fw, fh), boards[0], 0, fy, fz, false, car.group)
      const flank = mesh(new T.PlaneGeometry(sw, sh), boards[0], route.bus === 'green-bus' ? -1.315 : -1.222, sy, sz, false, car.group)
      flank.rotation.y = -Math.PI / 2
      car.local = true
      car.shadow.scale.set(0.92, size.half / 2.9, 1)
      // Spread along the whole loop. The first one starts short of the stop
      // nearest to Republic Square, so that somebody new soon meets it.
      entries.push({
        car, bus: route, route, boards, faces: [face, flank], order: order++, speed: cruise, rolling: cruise, slot: 0,
        front, rear, nose, s: wrap(route.hello - 60 - 130 * routes.indexOf(route) + (i * route.length) / route.buses, route.length), wait: 0, stuck: 0, edge: null, dir: 1, along: 0,
        ends: [{ pos: V() }, { pos: V() }], served: null,
      })
    }
  }
  const lines = new Map(), F = {}, R = {}, A = {}, B = {}
  let plan
  function drive(v, dt, p, active, garage, fleet) {
    const { car, route, front, rear, nose } = v
    if (car.hit) return
    plan ??= lanePlan(garage)
    if (!lines.has(route)) lines.set(route, busLine(route, streets.near, plan))
    const line = lines.get(route)
    if (!line) return
    line.at(v.s, A)
    const close = Math.hypot(A.x - p.x, A.z - p.z) < 170
    // The door is near the front: stop with the nose a little past the pole.
    let stop = Infinity, which = null, blocker = null
    for (const q of route.stops) {
      const d = wrap(q + 1.5 - nose - v.s, line.n)
      if (d < stop && q !== v.served) (stop = d), (which = q)
    }
    if (v.wait > 0) v.wait -= dt
    let room = v.wait > 0 ? 0 : stop, held = false
    if (close && !(v.wait > 0)) {
      // Everything in front is measured from where a car with this nose would be.
      line.at(v.s + nose - 2.2, F), line.at(v.s + nose - 1.2, B)
      const l = Math.hypot(B.x - F.x, B.z - F.z) || 1, dx = (B.x - F.x) / l, dz = (B.z - F.z) / l
      const eye = { x: F.x, y: car.pos.y, z: F.z }
      room = Math.min(room, stopDistance(streets.signals.arms.filter((a) => distance(a, eye) < 45), streets.signals.time, eye, dx, dz, v.rolling))
      room = giveWay(crossingsNear(p), eye, dx, dz, room)
      const see = (q, gap, wide, who = null) => {
        if (Math.abs(q.y - eye.y) > 2.35) return
        const x = q.x - eye.x, z = q.z - eye.z, ahead = dx * x + dz * z
        if (ahead < 0.5 || ahead > 26 || Math.abs(dz * x - dx * z) > wide) return
        const left = Math.max(0, ahead - gap)
        if (left < room) (room = left), (held = left < 0.4), (blocker = who)
      }
      if (!active) see(p, 3.8, 2.1)
      else see(active.pos, 5.9, 2.15)
      // After a while a bus works its way past whatever does not move.
      if (v.pass > 0) v.pass -= dt
      const waits = !(v.pass > 0)
      if (waits) for (const c of garage) if (c !== active) see(c.pos, 5.9, 1.95)
      for (const o of fleet)
        if (o !== v && (waits || o.rolling > 0.3)) for (const q of o.ends ?? [o.car]) see(q.pos, o.ends ? 4.6 : 5.9, 2.1, o)
    }
    v.stuck = held ? v.stuck + dt : 0
    // Someone nosed out of a side street and now both wait. They back up a little.
    if (v.stuck > 2 && blocker?.edge && !blocker.bus && blocker.rolling < 0.1 && blocker.along > 1.5) {
      const nx = blocker.edge.nx * blocker.dir, nz = blocker.edge.nz * blocker.dir, yaw = car.group.rotation.y
      if (Math.abs(nx * Math.sin(yaw) + nz * Math.cos(yaw)) < 0.75) {
        blocker.along -= dt * 1.4
        blocker.car.pos.x -= nx * dt * 1.4
        blocker.car.pos.z -= nz * dt * 1.4
      }
    }
    if (v.stuck > 16) (v.stuck = 0), (v.pass = 4)
    // Slow down for the bend that is coming.
    line.at(v.s + 4, F), line.at(v.s + 9, R), line.at(v.s + 14, B)
    const bend = Math.abs(angleTo(Math.atan2(R.x - F.x, R.z - F.z), Math.atan2(B.x - R.x, B.z - R.z)))
    const { rolling, brake } = followGap(v.rolling, Math.max(3.4, cruise - bend * 11), room, dt)
    v.rolling = rolling
    v.s = wrap(v.s + rolling * dt, line.n)
    if (which !== null && stop < 0.6 && rolling < 0.5 && !(v.wait > 0)) {
      v.wait = dwell[0] + ((which * 7) % 10) * 0.1 * (dwell[1] - dwell[0])
      v.served = which
    }
    if (!close) {
      v.edge = null
      car.group.visible = false
      // Out of sight, but not where another car could be measured against it.
      car.pos.set(A.x, 0, A.z)
      return
    }
    const here = line.legAt(v.s)
    v.edge = here.edge
    v.dir = here.dir
    v.along = Math.min(here.edge.length, Math.max(0, v.s - here.s))
    // Both axles stay on the line, so the tail cuts the corner like a real one.
    line.at(v.s + front, F), line.at(v.s + rear, R), line.at(v.s + front + 1, B)
    const level = roadLevel(here.edge.street), fy = streetFloor(F.x, F.z, null, level), ry = streetFloor(R.x, R.z, null, level)
    const yaw = Math.atan2(F.x - R.x, F.z - R.z), long = front - rear, dx = Math.sin(yaw), dz = Math.cos(yaw)
    car.pos.set(R.x - dx * rear, ry + ((fy - ry) * -rear) / long + 0.008, R.z - dz * rear)
    car.group.rotation.y = yaw
    alignToRoad(car)
    car.group.rotation.x = -Math.atan((fy - ry) / long)
    v.ends[0].pos.set(car.pos.x + dx * (nose - 2.1), fy, car.pos.z + dz * (nose - 2.1))
    v.ends[1].pos.set(car.pos.x - dx * (nose - 2.1), ry, car.pos.z - dz * (nose - 2.1))
    const board = v.boards[v.s < route.half ? 1 : 0]
    for (const m of v.faces) m.material = board
    car.group.visible = distance(car.pos, p) < 150
    if (car.group.visible) car.update(dt, rolling, Math.max(-1, Math.min(1, angleTo(yaw, Math.atan2(B.x - F.x, B.z - F.z)) / 0.39)), brake || v.wait > 0)
  }
  return { entries, drive }
}

import { phone, scene } from './engine.js'
import { Shell } from './metroGateKit.js'
import { Cards, cells, doors, handrail, roundLamp } from './metroGateSouthKit.js'
import { court, ends, far, farStairs, flights, floor, lane, mall, parapet, rests, stone, tunnel, way } from './metroGateAndranikPlan.js'
import { metroSign } from './metroSign.js'

// How the way down to Zoravar Andranik is drawn, after the photos of 2016 and 2018: broad
// light steps with dark risers, walls of upright travertine, low walls of polished black
// granite with a grey stripe, the long grey-beige strip ՄԵՏՐՈ (M) METRO over the way under
// the mall, and the underpass with its round lamps and lit kiosks. x points to the avenue,
// z along the mall to the south.
const { abs, exp, hypot, max, min } = Math
const black = 0x4b5155, lime = 0xa09a8c, dark = 0x26282a
const clamp = (v) => min(1, max(0, v))
const m = (court.z0 + court.z1) / 2, t = stone
const steps = { tread: { kind: 'paving', colour: 0xa9a49a, gloss: 0.16, cut: 1.3 }, riser: { kind: 'plain', colour: 0x5a5651, cut: 1.6 } }
const walls = { kind: 'slabs', run: true, colour: lime, gloss: 0.14, cut: 1.5 }
const granite = { kind: 'plain', colour: black, gloss: 0.78, cut: 2 }
const round = []
for (let x = tunnel.x0 + 3; x < tunnel.x1 - 1; x += 5.05) round.push(x)
const under = [[-7.4, m - 1.8], [-7.4, m], [-7.4, m + 1.8], [-10, m - 1.8], [-10, m + 1.8], [-12.6, m - 1.8], [-12.6, m], [-12.6, m + 1.8]]

const inTunnel = (x, z) => x > tunnel.x0 + 0.02 && x < far.x - 1.5 && z > tunnel.z0 - 0.05 && z < tunnel.z1 + 0.05
function light([x, y, z], n) {
  if (y > -0.03) return [n[1] < -0.5 ? 0.4 : 1, 0]
  const down = n[1] < -0.5 ? 0.6 : 1
  if (x < way.x1 + 0.02) {
    // Under the mall: daylight from the court, lamps in the ceiling.
    const deep = max(0, way.x1 - x)
    return [max(0.3, 0.76 * exp(-deep / 4)) * down, 0.7 + 0.35 * clamp(deep / 5)]
  }
  if (inTunnel(x, z)) {
    const deep = min(x - tunnel.x0, far.x - 1.5 - x)
    return [max(0.24, 0.62 * exp(-deep / 3)) * down, 0.62 + 0.4 * exp(-abs(((x - tunnel.x0 - 3 + 50.5) % 5.05) - 0.01) * 0.5)]
  }
  if (x > far.x - 2.2) {
    const covered = z > far.open0 && z < far.open1
    return covered ? [0.36 * down, 0.7] : [(1 - 0.5 * clamp(-y / 4)) * down, 0.25]
  }
  return [(1 - 0.46 * clamp(-y / 4)) * down, 0.3 * exp(-max(0, x - way.x1) / 3) + 0.08]
}
const snow = ([x, y, z]) => {
  if (y > -0.3) return 1
  if (x < way.x1 + 0.2 || inTunnel(x, z)) return 0
  if (x > far.x - 2.2 && z > far.open0 && z < far.open1) return 0
  const middle = x > far.x - 2.2 ? far.x : abs(z - m) < 3.4 ? x : 0
  // The way is swept: snow is left at the walls and in the corners of the court.
  return 0.17 + 0.62 * clamp((abs(x - middle) - 0.85) / 0.6) * clamp((y + 4.4) / 2)
}
const shell = () => new Shell({ light, snow })

// A low wall along z: outside to the street, inside down to `low`, and the polished top.
function sideWall(s, x, out, a, b, low, { inner = walls, up = true } = {}) {
  const n = max(1, Math.round((b - a) / 2.6)), X = x + out * t
  for (let i = 0; i < n; i++) {
    const p = a + ((b - a) * i) / n, q = a + ((b - a) * (i + 1)) / n, lo = (z) => low(z)
    const first = [[x, lo(p), p], [x, lo(q), q], [x, up ? 0.02 : 0, q], [x, up ? 0.02 : 0, p]]
    s.quad(...(out > 0 ? first : [first[1], first[0], first[3], first[2]]), inner)
    if (!up) continue
    const over = [[x, 0.02, p], [x, 0.02, q], [x, parapet, q], [x, parapet, p]], face = [[X, -0.1, q], [X, -0.1, p], [X, parapet, p], [X, parapet, q]]
    s.quad(...(out > 0 ? over : [over[1], over[0], over[3], over[2]]), granite)
    s.quad(...(out > 0 ? face : [face[1], face[0], face[3], face[2]]), granite)
    // The top leans a little inwards and carries a grey stripe.
    const [l, r] = out > 0 ? [x, X] : [X, x], h = (v) => parapet + 0.02 + (abs(v - x) / t) * 0.1
    const top = (u, v, look) => s.quad([u, h(u), q], [v, h(v), q], [v, h(v), p], [u, h(u), p], look)
    top(l, l + t * 0.4, granite)
    top(l + t * 0.4, l + t * 0.6, { ...granite, colour: 0x85868a, gloss: 0.4 })
    top(l + t * 0.6, r, granite)
  }
}
const cross = (s, z, out, a, b, look = granite) => {
  // A low wall across, over the edge of a covered way or at its end.
  s.block([a, -0.1, min(z, z + out * t)], [b, parapet, max(z, z + out * t)], { but: 'y', ...look })
  s.block([a, parapet, min(z, z + out * t) - 0.03], [b, parapet + 0.08, max(z, z + out * t) + 0.03], { but: 'y-', ...granite })
}
const ground = (s, x0, z0, x1, z1, y, look) => s.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], look)
const paved = { kind: 'paving', colour: 0x8d877d, gloss: 0.3, cut: 1.5 }, red = { kind: 'slabs', colour: 0x8a7067, gloss: 0.5, cut: 1.6 }

function atMall(o) {
  const s = shell(), glass = new Cards(), prints = new Cards()
  const { x0, x1 } = lane, y1 = floor, half = floor / 2
  for (const q of flights) s.stair(q, steps)
  rests.forEach((q, i) => ground(s, x0, q.z - q.d / 2, x1, q.z + q.d / 2, q.y, i === 0 || i === 3 ? { ...paved, colour: 0xa39e94 } : paved))
  // How far down the wall beside the stairs goes at z.
  const low = (z) => {
    for (const q of flights) if (abs(z - q.z) <= q.d / 2 + 0.01) return q.y0 + (q.y1 - q.y0) * clamp((q.down === 'z+' ? z - q.z : q.z - z) / q.d + 0.5) - 0.2
    return abs(z - m) > 9 && (z < -7 || z > 11) ? half : y1
  }
  const north = [ends.north, flights[0].z + flights[0].d / 2, flights[1].z - flights[1].d / 2, flights[1].z + flights[1].d / 2, court.z0]
  const south = [court.z1, flights[2].z - flights[2].d / 2, flights[2].z + flights[2].d / 2, flights[3].z - flights[3].d / 2, ends.south]
  for (const line of [north, south])
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]]
      const fit = (z) => low(min(b - 0.02, max(a + 0.02, z)))
      sideWall(s, x0, -1, a, b, fit)
      sideWall(s, x1, 1, a, b, fit)
    }
  for (const [z, k] of [[ends.north, -1], [ends.south, 1]]) for (const x of [x0 - t, x1]) s.block([x - 0.04, -0.1, min(z, z + k * 0.16)], [x + t + 0.04, parapet + 0.2, max(z, z + k * 0.16)], { but: 'y-', ...granite })
  // The court: its avenue side with the mouth of the underpass, its two long walls.
  sideWall(s, x1, 1, court.z0, tunnel.z0, () => y1)
  sideWall(s, x1, 1, tunnel.z1, court.z1, () => y1)
  sideWall(s, x1, 1, tunnel.z0, tunnel.z1, () => tunnel.ceiling, { inner: granite })
  ground(s, court.x0, court.z0, x1, court.z1, y1, paved)
  const c = court.x0
  s.quad([c, y1, court.z0], [x0, y1, court.z0], [x0, -0.1, court.z0], [c, -0.1, court.z0], walls)
  s.quad([x0, y1, court.z1], [c, y1, court.z1], [c, -0.1, court.z1], [x0, -0.1, court.z1], walls)
  cross(s, court.z0, -1, c - t, x0)
  cross(s, court.z1, 1, c - t, x0)
  // Under the mall. The edge above the strip is rough granite with a rail of glass on it.
  const w = way
  ground(s, w.x0 - 4, court.z0, c, court.z1, y1, red)
  s.quad([w.x0, y1, court.z0], [c, y1, court.z0], [c, w.ceiling, court.z0], [w.x0, w.ceiling, court.z0], walls)
  s.quad([c, y1, court.z1], [w.x0, y1, court.z1], [w.x0, w.ceiling, court.z1], [c, w.ceiling, court.z1], walls)
  s.quad([w.x0, w.ceiling, court.z0], [c, w.ceiling, court.z0], [c, w.ceiling, court.z1], [w.x0, w.ceiling, court.z1], { colour: 0xc9c9c5, cut: 1.7 })
  s.block([c - 0.3, w.ceiling, court.z0], [c, 0.06, court.z1], { but: 'z', kind: 'concrete', colour: 0x5a5855, cut: 1.6 })
  s.block([c - 0.38, 0.06, court.z0 - t], [c + 0.05, 0.14, court.z1 + t], { but: 'y-', ...granite })
  s.block([c - 0.12, w.ceiling - 0.6, m - 3], [c - 0.01, w.ceiling, m + 3], { kind: 'plain', colour: 0x8d857b, cut: 3 })
  prints.board([c + 0.005, w.ceiling - 0.3, m], 5.96, 0.58, 'x+', cells.strip, [0.16, 1])
  for (let i = 0; i <= 5; i++) {
    const z = court.z0 - 0.2 + ((court.z1 - court.z0 + 0.4) * i) / 5
    s.block([c - 0.19, 0.14, z - 0.03], [c - 0.13, 1.16, z + 0.03], { but: 'y-', kind: 'steel', colour: dark, gloss: 0.4, cut: 9 })
    if (i < 5) {
      const e = z + (court.z1 - court.z0 + 0.4) / 5
      glass.quad([c - 0.16, 0.24, e - 0.09], [c - 0.16, 0.24, z + 0.09], [c - 0.16, 1.1, z + 0.09], [c - 0.16, 1.1, e - 0.09])
    }
  }
  for (const [x, z] of under) s.quad([x - 0.16, w.ceiling - 0.012, z - 0.16], [x + 0.16, w.ceiling - 0.012, z - 0.16], [x + 0.16, w.ceiling - 0.012, z + 0.16], [x - 0.16, w.ceiling - 0.012, z + 0.16], { colour: 0xfdf8ea, lamp: 3, sky: 1, cut: 9 })
  // The glowing board with the name, then the doors and the hall behind them.
  s.block([-10.62, w.ceiling - 1.02, m - 1.28], [-10.5, w.ceiling, m + 1.28], { but: 'y+', colour: 0x6f7377 })
  prints.board([-10.49, w.ceiling - 0.51, m], 2.5, 0.98, 'x+', cells.andranik, [0.72, 1.1])
  prints.board([-10.63, w.ceiling - 0.51, m], 2.5, 0.98, 'x-', cells.andranik, [0.5, 1])
  const d = 2.75, top = y1 + 2.7
  s.quad([w.x0, top, court.z1], [w.x0, top, court.z0], [w.x0, w.ceiling, court.z0], [w.x0, w.ceiling, court.z1], walls)
  for (const [a, b] of [[court.z0, m - d], [m + d, court.z1]]) s.quad([w.x0, y1, b], [w.x0, y1, a], [w.x0, top, a], [w.x0, top, b], walls)
  doors(s, glass, prints, { x: w.x0, z0: m - d, z1: m + d, y: y1, top, n: 6, to: 1 })
  s.quad([w.x0 - 4, top, m - d], [w.x0, top, m - d], [w.x0, top, m + d], [w.x0 - 4, top, m + d], { colour: 0xe2e0d8, lamp: 0.5, sky: 0.3 })
  s.quad([w.x0 - 4, y1, m - d], [w.x0 - 0.06, y1, m - d], [w.x0 - 0.06, top, m - d], [w.x0 - 4, top, m - d], { ...walls, colour: 0x7a5a40, lamp: 0.6 })
  s.quad([w.x0 - 0.06, y1, m + d], [w.x0 - 4, y1, m + d], [w.x0 - 4, top, m + d], [w.x0 - 0.06, top, m + d], { ...walls, colour: 0x7a5a40, lamp: 0.6 })
  prints.board([w.x0 - 4, (y1 + top) / 2, m], d * 2, top - y1, 'x+', cells.hall, [0.42, 0])
  // Rails, the black bin of the photo, and the street sign at the upper end.
  const line = (x, a) => a.map(([z, y]) => [x, y, z])
  for (const x of [x0 + 0.1, x1 - 0.1]) {
    handrail(s, line(x, [[north[0], 0], [north[1], half], [north[2], half], [north[3], y1], [north[3] + 0.5, y1]]))
    handrail(s, line(x, [[south[4], 0], [south[3], half], [south[2], half], [south[1], y1], [south[1] - 0.5, y1]]))
  }
  const bx = x0 - 0.6, bz = court.z1 - 0.42
  const tin = { kind: 'steel', colour: 0x2a2f35, gloss: 0.4, cut: 2 }
  s.block([bx - 0.27, y1 + 0.05, bz - 0.27], [bx + 0.27, y1 + 0.86, bz + 0.27], { but: 'y-', ...tin })
  s.block([bx - 0.31, y1 + 0.86, bz - 0.31], [bx + 0.31, y1 + 0.93, bz + 0.31], tin)
  s.block([bx - 0.2, y1 + 0.931, bz - 0.14], [bx + 0.2, y1 + 0.95, bz + 0.14], { but: 'y-', colour: 0x8d9194 })
  s.quad([bx - 0.16, y1 + 0.4, bz - 0.275], [bx + 0.16, y1 + 0.4, bz - 0.275], [bx + 0.16, y1 + 0.7, bz - 0.275], [bx - 0.16, y1 + 0.7, bz - 0.275], { colour: 0x0c0d0e, n: [0, 0, -1] })
  metroSign(x1 + t + 0.55, ends.north - 0.35, 0)
  return [s.build('Zoravar Andranik metro, stairs', o, { shadow: false }), prints.pictures('Zoravar Andranik metro, boards', o), glass.panes('Zoravar Andranik metro, glass', o)]
}

// The underpass and the stairs on the side of the cathedral. The same metres as above.
function acrossAvenue(o) {
  const s = shell(), prints = new Cards(), q = tunnel, x0 = far.x - 1.5, x1 = far.x + 1.5, y1 = floor, c = q.ceiling
  ground(s, q.x0, q.z0, x0, q.z1, y1, red)
  s.quad([q.x0, c, q.z0], [x0, c, q.z0], [x0, c, q.z1], [q.x0, c, q.z1], { colour: 0xe2e2de, cut: 2 })
  for (const x of round) roundLamp(s, x, c - 0.015, (q.z0 + q.z1) / 2, 0.72, { lamp: 2.6 })
  // Kiosks behind glass on both sides, travertine between and beside them.
  const shops = [[7, 12, cells.flowers, 0], [15, 20, cells.toys, 1], [15, 20, cells.shop, 0], [23, 28, cells.caps, 0], [25, 30, cells.toys, 1], [7, 12, cells.shop, 1]]
  for (const [z, k] of [[q.z0, 0], [q.z1, 1]]) {
    const own = shops.filter((p) => p[3] === k).sort((a, b) => a[0] - b[0])
    let from = q.x0
    const side = (a, b, lo, hi, look) => s.quad(...(k ? [[b, lo, z], [a, lo, z], [a, hi, z], [b, hi, z]] : [[a, lo, z], [b, lo, z], [b, hi, z], [a, hi, z]]), look)
    for (const [a, b, cell] of [...own, [x0, x0]]) {
      side(from, a, y1, c, { ...walls, colour: 0x9c958a })
      from = b
      if (!cell) break
      side(a, b, y1, y1 + 0.45, { kind: 'plain', colour: 0x8e9294, gloss: 0.3 })
      side(a, b, y1 + 2.3, c, { kind: 'plain', colour: 0xd9d8d2 })
      prints.board([(a + b) / 2, y1 + 1.375, z + (k ? -0.005 : 0.005)], b - a, 1.85, k ? 'z-' : 'z+', cell, [0.75, 0])
      if (cell === cells.flowers) prints.board([(a + b) / 2, y1 + 2.52, z + 0.02], 2.6, 0.3, 'z+', cells.name, [0.6, 0])
    }
  }
  // The other end: a short level piece and two stairs, as beside the mall but plainer.
  ground(s, x0, far.z0, x1, far.z1, y1, paved)
  s.quad([x0, c, far.open0], [x1, c, far.open0], [x1, c, far.open1], [x0, c, far.open1], { colour: 0xe2e2de, cut: 2 })
  for (const z of [far.open0 + 1.6, far.open1 - 1.2]) roundLamp(s, far.x, c - 0.015, z, 0.4)
  s.quad([x1, y1, far.open0], [x1, y1, far.open1], [x1, c, far.open1], [x1, c, far.open0], walls)
  for (const [a, b] of [[far.open0, q.z0], [q.z1, far.open1]]) s.quad([x0, y1, b], [x0, y1, a], [x0, c, a], [x0, c, b], walls)
  farStairs.forEach((p, i) => {
    s.stair(p, steps)
    const foot = i ? far.z1 : far.z0, k = i ? 1 : -1, head = foot + k * p.d, open = i ? far.open1 : far.open0
    const low = (z) => y1 - y1 * clamp((k * (z - foot)) / p.d) - (k * (z - foot) > 0 ? 0.2 : 0)
    for (const [a, b] of [[min(open, foot), max(open, foot)], [min(foot, head), max(foot, head)]]) {
      sideWall(s, x0, -1, a, b, low)
      sideWall(s, x1, 1, a, b, low)
    }
    cross(s, open, -k, x0 - t, x1 + t)
    s.quad(...(k > 0 ? [[x0, c, open], [x1, c, open], [x1, 0, open], [x0, 0, open]] : [[x1, c, open], [x0, c, open], [x0, 0, open], [x1, 0, open]]), granite)
    for (const x of [x0 - t, x1]) s.block([x - 0.04, -0.1, min(head, head + k * 0.16)], [x + t + 0.04, parapet + 0.2, max(head, head + k * 0.16)], { but: 'y-', ...granite })
    for (const x of [x0 + 0.1, x1 - 0.1]) handrail(s, [[x, 0, head], [x, y1, foot], [x, y1, foot - k * 0.5]])
  })
  metroSign(x0 - t - 0.55, farStairs[0].z - farStairs[0].d / 2 - 0.35, 0)
  return [s.build('Zoravar Andranik metro, underpass', o, { shadow: false }), prints.pictures('Zoravar Andranik metro, kiosks', o)]
}

export function gateAndranik(build) {
  let near = [], beyond = []
  // A phone draws a place only when it is shown for the first time, see whenNear.js.
  const place = build(mall, 'Zoravar Andranik metro, Rossia mall', () => {
    near = atMall(scene)
    beyond = acrossAvenue(scene)
  }, 0)
  const end = mall.world(20, 3), seen = phone ? 95 : 150
  return (p) => {
    const d = hypot(p.x - mall.origin.x, p.z - mall.origin.z), e = hypot(p.x - end.x, p.z - end.z) < seen * 0.75
    place.visible = d < seen || e
    if (!place.visible) return
    for (const q of near) q.visible = d < seen
    for (const q of beyond) q.visible = e
  }
}

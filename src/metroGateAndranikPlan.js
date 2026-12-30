import { frame } from './sites.js'
import { cheeks, threshold, trench } from './metroTrench.js'

// Zoravar Andranik has no house of its own. Stairs beside the Rossia mall lead down into a
// sunken court, from there one way goes under the mall to the doors and another one under
// Tigran Mets avenue to the stairs on the side of the cathedral. The stairs at the mall and
// the passage are where OpenStreetMap has them. The real doors lie 30 m further south under
// the mall, where the game has its shops, so here they are just behind the edge of the court.
const { PI } = Math
export const floor = -3.96
export const parapet = 0.95, stone = 0.5
const count = 12, tread = 0.32, run = count * tread, half = floor / 2

// x points across the pavement to the avenue, z along the mall to the south.
export const mall = frame(-6132.25, 4444, 0.03)
export const lane = { x0: -1.5, x1: 1.5 }
export const court = { x0: -5.6, x1: lane.x1, z0: 0.3, z1: 6.9 }
export const way = { x0: -15, x1: court.x0, ceiling: -0.62 }
export const tunnel = { x0: lane.x1, x1: 38.6, z0: 0.95, z1: 4.95, ceiling: -1.15 }
const w = lane.x1 - lane.x0
const flight = (z, down, y0, y1, more) => ({ x: 0, z, w, d: run, down, y0, y1, count, ...more })
export const flights = [
  flight(-13 + run / 2, 'z+', 0, half),
  flight(-6 + run / 2, 'z+', half, floor),
  flight(8.3 + run / 2, 'z-', half, floor),
  flight(14.2 + run / 2, 'z-', 0, half),
]
export const rests = [
  { x: 0, z: (-13 + run - 6) / 2, w, d: 7 - run, y: half },
  { x: 0, z: (-6 + run + court.z0) / 2, w, d: court.z0 + 6 - run, y: floor },
  { x: 0, z: (court.z1 + 8.3) / 2, w, d: 8.3 - court.z1, y: floor },
  { x: 0, z: (8.3 + run + 14.2) / 2, w, d: 5.9 - run, y: half },
]
export const ends = { north: -13, south: 14.2 + run }
const s = stone, side = (x, a, b, top, more) => ({ x, z: (a + b) / 2, w: s, d: b - a, top, ...more })
const cover = -0.5
// People walk here too: lines with the height of every corner, for passersbyPlan.js.
const line = (list) => list.map(([x, z, y]) => ({ ...mall.world(x, z), y }))
const turn = court.x1 - 1.6
const mallWays = [
  line([[0.4, ends.north - 1.6, 0], [0.3, -13, 0], [0.3, -13 + run, half], [0.3, -6, half], [0.3, -6 + run, floor], [turn, 3, floor], [0.2, 8.3, floor], [0.2, 8.3 + run, half], [0.2, 14.2, half], [0.2, ends.south, 0], [0.4, ends.south + 1.6, 0]]),
  line([[turn, 3, floor], [-6, 3.4, floor], [way.x0 + 2, 3.6, floor]]),
  line([[turn, 3, floor], [20, 2.8, floor], [38.6, 3, floor], [40.1, 3, floor]]),
  // The pavement of the avenue, moved a little to the kerb beside the low walls.
  [[-6127.8, 4378.5], [-6128.5, 4427], [-6129, 4445], [-6129.7, 4465], [-6132.4, 4477.3], [-6136.9, 4572.6]].map(([x, z]) => ({ x, z, y: 0 })),
]
export const mallCut = {
  ways: mallWays,
  hides: (pts) =>
    pts.every((p) => p.x > -6161 && p.x < -6091 && p.z > 4430 && p.z < 4481.5 && !(p.x > -6100 && Math.abs(p.z - 4445) > 1)) || (pts.length === 2 && pts[0].x === -6127.8),
  ...trench({
    name: 'andranik',
    x: mall.origin.x,
    z: mall.origin.z,
    angle: mall.angle,
    parts: [
      ...flights,
      ...rests,
      { x: (court.x0 + court.x1) / 2, z: (court.z0 + court.z1) / 2, w: court.x1 - court.x0, d: court.z1 - court.z0, y: floor },
      { x: (way.x0 + way.x1) / 2, z: (court.z0 + court.z1) / 2, w: way.x1 - way.x0 + 0.1, d: court.z1 - court.z0, y: floor, under: cover },
    ],
    walls: [
      side(lane.x0 - s / 2, ends.north, court.z0, parapet),
      side(lane.x0 - s / 2, court.z1, ends.south, parapet),
      side(lane.x1 + s / 2, ends.north, tunnel.z0, parapet),
      side(lane.x1 + s / 2, tunnel.z1, ends.south, parapet),
      side(lane.x1 + s / 2, tunnel.z0, tunnel.z1, parapet, { ceiling: tunnel.ceiling }),
      // the two long walls of the court, lower where the mall stands over them
      ...[court.z0 - s / 2, court.z1 + s / 2].flatMap((z) => [
        { x: (court.x0 + lane.x0) / 2, z, w: lane.x0 - court.x0, d: s, top: parapet },
        { x: (way.x0 + way.x1) / 2, z, w: way.x1 - way.x0, d: s, top: way.ceiling },
      ]),
      { x: way.x0 - 0.1, z: (court.z0 + court.z1) / 2, w: 0.2, d: court.z1 - court.z0, top: way.ceiling },
      // glass rail on the edge above the sign
      { x: way.x1 - 0.15, z: (court.z0 + court.z1) / 2, w: 0.3, d: court.z1 - court.z0 + s * 2, top: 1.05, ceiling: way.ceiling },
      threshold(flights[0], 1),
      threshold(flights[3], 1),
    ],
    roofs: [{ x: (way.x0 + way.x1) / 2, z: (court.z0 + court.z1) / 2, w: way.x1 - way.x0, d: court.z1 - court.z0, top: -0.06, ceiling: way.ceiling }],
    clear: 0.8,
  }),
}

// The other end of the passage, in front of the cathedral. The same frame, so that the
// passage goes straight through from one list to the other.
// The northern stair begins 3.8 m further north than on the map: the walk from the avenue to
// the cathedral goes straight over the covered part.
export const far = { x: 40.1, z0: -7.2, z1: 9.4, open0: -5.2, open1: 7.3 }
const long = 24, t28 = 0.28
export const farStairs = [
  { x: far.x, z: far.z0 - (long * t28) / 2, w, d: long * t28, down: 'z+', y0: 0, y1: floor, count: long },
  { x: far.x, z: far.z1 + (long * t28) / 2, w, d: long * t28, down: 'z-', y0: 0, y1: floor, count: long },
]
const middle = mall.world(far.x, 3)
const f = frame(middle.x, middle.z, mall.angle)
const shift = (q) => ({ ...q, x: q.x - far.x, z: q.z - 3 })
const low = -1
export const farCut = {
  ways: [line([[40.1, farStairs[0].z - 4.2, 0], [40.1, far.z0 - 6.72, 0], [40.1, far.z0, floor], [40.1, 3, floor], [40.1, far.z1, floor], [40.1, far.z1 + 6.72, 0], [40.1, farStairs[1].z + 4.2, 0]])],
  ...trench({
    name: 'andranikEast',
    x: middle.x,
    z: middle.z,
    angle: f.angle,
    parts: [
      ...farStairs,
      { x: far.x, z: (far.z0 + far.open0) / 2, w, d: far.open0 - far.z0, y: floor },
      { x: far.x, z: (far.z1 + far.open1) / 2, w, d: far.z1 - far.open1, y: floor },
      { x: far.x, z: (far.open0 + far.open1) / 2, w, d: far.open1 - far.open0 + 0.1, y: floor, under: low },
      { x: (tunnel.x0 + tunnel.x1) / 2, z: (tunnel.z0 + tunnel.z1) / 2, w: tunnel.x1 - tunnel.x0 + 0.2, d: tunnel.z1 - tunnel.z0, y: floor, under: low },
    ].map(shift),
    walls: [
      ...farStairs.flatMap((q) => cheeks(q, { street: 0, parapet, thick: s })),
      ...[[far.z0, far.open0], [far.open1, far.z1]].flatMap(([a, b]) => [-1, 1].map((k) => side(far.x + k * (w + s) / 2, a, b, parapet))),
      side(far.x + (w + s) / 2, far.open0, far.open1, low),
      side(far.x - (w + s) / 2, far.open0, tunnel.z0, low),
      side(far.x - (w + s) / 2, tunnel.z1, far.open1, low),
      ...[[far.open0, 1], [far.open1, -1]].map(([z, k]) => ({ x: far.x, z: z + (k * s) / 2, w: w + s * 2, d: s, top: parapet, ceiling: tunnel.ceiling })),
      ...[tunnel.z0 - s / 2, tunnel.z1 + s / 2].map((z) => ({ x: (tunnel.x0 + s + tunnel.x1) / 2, z, w: tunnel.x1 - tunnel.x0 - s, d: s, top: low })),
      ...farStairs.map((q) => threshold(q, 1)),
    ].map(shift),
    roofs: [
      shift({ x: (tunnel.x0 + tunnel.x1) / 2, z: (tunnel.z0 + tunnel.z1) / 2, w: tunnel.x1 - tunnel.x0, d: tunnel.z1 - tunnel.z0, top: -0.06, ceiling: tunnel.ceiling }),
      shift({ x: far.x, z: (far.open0 + far.open1) / 2, w: w + 0.2, d: far.open1 - far.open0, top: -0.06, ceiling: tunnel.ceiling }),
    ],
    clear: 0.8,
  }),
}

const out = (x, z, y, more) => ({ ...mall.world(x, z), y, ...more })
const m = (court.z0 + court.z1) / 2
// For the list of stations in metroPlan.js.
export const andranikDoor = {
  ...out(way.x0 + 2.65, m, floor),
  yaw: mall.angle - PI / 2,
  reach: 2.8,
  heads: [
    out(0, ends.north - 0.8, 2.2, { near: 10 }),
    out(0, ends.south + 0.8, 2.2, { near: 9 }),
    ...farStairs.map((q, i) => out(far.x, q.z + (i ? 1 : -1) * (q.d / 2 + 0.8), 2.2, { near: 9 })),
  ],
  walk: [out(0, ends.north - 2.5, 0), out(0, ends.north - 0.5, 0), out(0, -1, floor), out(-2.5, m, floor)],
}

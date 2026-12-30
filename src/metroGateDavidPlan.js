import { frame } from './sites.js'
import { cheeks, threshold, trench } from './metroTrench.js'

// Sasuntsi David has one long passage under the railway with a way out at each end: a grey
// box over the stairs at Sevan street, and two stairs in front of the railway station that
// lead under its steps. Places from OpenStreetMap; how deep the passage lies is a guess
// that fits its number of steps. Inside, the station goes on in metroDavid.js.
const { PI } = Math
export const floor = -3
const steps = 18, tread = 0.34, run = steps * tread

// At Sevan street. x runs down into the passage, z to the south.
export const west = frame(-6700.2, 6293.1, 0.0343)
export const box = { x0: -1.6, x1: 10.5, z0: -1.75, z1: 4.65, thick: 0.3, ceiling: 2.85, top: 3.5 }
const mid = (box.z0 + box.z1) / 2, wide = box.z1 - box.z0
export const westStair = { x: run / 2, z: mid, w: run, d: wide, down: 'x+', y0: 0, y1: floor, count: steps }
export const westDoors = { x: 10.2, z: mid, half: 2.6, top: -0.55 }
export const posts = [-1.3, 0, 1.4, 2.8, 4.2].map((z) => ({ x: -3.1, z }))
const long = box.x1 - box.x0, half = box.thick / 2
const side = { x: (box.x0 + box.x1) / 2, w: long, d: box.thick, top: box.top }
// People go down here too: lines with the height of every corner, for passersbyPlan.js.
const line = (f, list) => list.map(([x, z, y]) => ({ ...f.world(x, z), y }))
const westWays = [[{ x: -6700.4, z: 6293.1, y: 0 }, ...line(west, [[0, 1, 0], [run, 1.2, floor], [8.4, 1.6, floor]])]]
export const davidWestCut = {
  ways: westWays,
  // The passage of the map runs on under the railway and the station.
  hides: (pts) => pts.every((p) => p.x > -6700.6 && p.x < -6539 && p.z > 6292.8 && p.z < 6298.2),
  ...trench({
    name: 'davidWest',
    x: west.origin.x,
    z: west.origin.z,
    angle: west.angle,
    parts: [westStair, { x: (run + westDoors.x) / 2, z: mid, w: westDoors.x - run, d: wide, y: floor }],
    walls: [
      { ...side, z: box.z0 - half },
      { ...side, z: box.z1 + half },
      { x: westDoors.x + 0.12, z: mid, w: 0.24, d: wide + 0.6, top: box.top },
      threshold(westStair, 1),
      ...posts.map((q) => ({ ...q, w: 0.16, d: 0.16, top: 1 })),
    ],
    roofs: [{ x: side.x, z: mid, w: long, d: wide + 0.6, top: box.top, ceiling: box.ceiling }],
    clear: 1.2,
    paint(c) {
      c.translate(west.origin.x, west.origin.z)
      c.rotate(west.angle)
      // Slabs before the box, as wide as its opening, and the way there from the street.
      c.fillStyle = '#8f8b83'
      c.fillRect(-6.2, box.z0 - 0.4, 6.4, wide + 0.8)
      // … over the path of the map, which does not run quite straight towards the box.
      c.strokeStyle = c.fillStyle
      c.lineWidth = 2.5
      c.beginPath()
      c.moveTo(-46.8, 0.83)
      c.lineTo(-5, 0.1)
      c.stroke()
    },
  }),
  // The stairs themselves lie under a roof here, so no snow falls anywhere in the box.
  dry(x, z, y) {
    const p = west.local(x, z)
    return y < box.ceiling && p.x > box.x0 && p.x < box.x1 && p.z > box.z0 && p.z < box.z1
  },
}

// In front of the railway station. x points away from it, z along its front to the south.
// The steps of the station reach a metre into the ground and end just beside this passage,
// so the doors stand in its wall and are a little lower than elsewhere.
export const east = frame(-6539.35, 6297.5, 0.0341)
export const hall = { half: 1.3, z0: -10.8, z1: 12.2, cover: 9.9, ceiling: -0.5, bay: 2.6, head: -1.04 }
export const northStair = { x: 0, z: hall.z0 - run / 2, w: hall.half * 2, d: run, down: 'z+', y0: 0, y1: floor, count: steps }
export const southStair = { x: 0, z: hall.z1 + run / 2, w: hall.half * 2, d: run, down: 'z-', y0: 0, y1: floor, count: steps }
export const parapet = 0.92, stone = 0.3
const under = -0.4, w = hall.half * 2, t = stone
const upper = [
  [hall.z0, -hall.cover],
  [hall.cover, hall.z1],
]
export const davidEastCut = {
  ways: [
    [{ x: -6539.7, z: 6278.2, y: 0 }, ...line(east, [[0.2, hall.z0 - run, 0], [0.2, hall.z0, floor], [0.5, 0, floor], [0.2, hall.z1, floor], [0.2, hall.z1 + run, 0]]), { x: -6540.2, z: 6318.4, y: 0 }],
    line(east, [[0.5, 0, floor], [-0.7, 0.3, floor]]),
  ],
  hides: (pts) => pts.every((p) => Math.abs(p.x + 6539.9) < 0.5 && p.z > 6278 && p.z < 6318.6),
  ...trench({
    name: 'davidEast',
    x: east.origin.x,
    z: east.origin.z,
    angle: east.angle,
    parts: [
      northStair,
      southStair,
      ...upper.map(([a, b]) => ({ x: 0, z: (a + b) / 2, w, d: b - a, y: floor })),
      { x: 0, z: 0, w, d: hall.cover * 2 + 0.1, y: floor, under },
    ],
    walls: [
      ...cheeks(northStair, { street: 0, parapet, thick: t }),
      ...cheeks(southStair, { street: 0, parapet, thick: t }),
      ...upper.flatMap(([a, b]) => [-1, 1].map((s) => ({ x: s * (hall.half + t / 2), z: (a + b) / 2, w: t, d: b - a, top: parapet }))),
      // Under the steps of the station: the wall towards the square, and the one with the doors.
      { x: hall.half + t / 2, z: 0, w: t, d: hall.cover * 2, top: hall.ceiling },
      ...[-1, 1].map((s) => ({ x: -hall.half - t / 2, z: (s * (hall.cover + hall.bay)) / 2, w: t, d: hall.cover - hall.bay, top: hall.ceiling })),
      { x: -hall.half - 0.1, z: 0, w: 0.2, d: hall.bay * 2, top: hall.ceiling },
      // Above the two openings a low wall keeps people from falling down.
      ...[-1, 1].map((s) => ({ x: 0, z: s * (hall.cover - t / 2), w: w + t * 2, d: t, top: parapet, ceiling: hall.ceiling })),
      threshold(northStair, 1),
      threshold(southStair, 1),
    ],
    roofs: [
      { x: 0, z: 0, w: w + 0.4, d: hall.cover * 2, top: -0.06, ceiling: hall.ceiling },
    ],
    clear: 1,
  }),
}

const out = (f, x, z, y, more) => ({ ...f.world(x, z), y, ...more })
// The two doors for the list of stations in metroPlan.js.
export const davidDoors = [
  {
    gate: 0,
    ...out(west, 7.5, mid, floor),
    yaw: west.angle + PI / 2,
    reach: 3,
    heads: [out(west, -1.2, mid, 2.2, { near: 13 })],
    walk: [out(west, -7, 2.1, 0), out(west, -1, 2.1, 0)], // between two of the posts
  },
  {
    gate: 1,
    side: [', railway station', ', երկաթուղային կայարան'],
    ...out(east, 0.2, 0, floor),
    // The passage is narrow: one comes out looking along it to the stairs.
    back: 0.5,
    turn: PI * 1.5,
    yaw: east.angle - PI / 2,
    reach: 2.5,
    heads: [out(east, 0, hall.z1 + run + 0.8, 2.2, { near: 9 }), out(east, 0, hall.z0 - run - 0.8, 2.2, { near: 9 })],
    walk: [out(east, 1.5, hall.z1 + run + 2.5, 0), out(east, 0, hall.z1 + run + 0.6, 0), out(east, 0, hall.z1 - 1, floor)],
  },
]

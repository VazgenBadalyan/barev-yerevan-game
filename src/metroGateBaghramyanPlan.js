import { elevation } from './elevation.js'
import { metroHouse, yardLevel } from './metroGateYard.js'
import { cheeks, threshold, trench } from './metroTrench.js'

// Marshal Baghramyan: a black house of steel and glass, sunk into the slope beside the
// avenue. Two stairs along the avenue go down to a landing with the doors, a bridge at the
// height of the street runs right through the upper part of the house, and at its end two
// curved stairs lead down into the park. Places from OpenStreetMap (ways 82681492,
// 1058537557 to 60, 1191772125 to 32, 1378455394 to 97), heights from the number of steps
// and from photos.
const { PI, cos, sin, hypot, atan2 } = Math
// Height of the ground at a place of the frame.
export const street = (x, z) => {
  const p = metroHouse.world(x, z)
  return elevation(p.x, p.z)
}
export { metroHouse, yardLevel }
export const floor = 23.15
export const house = { x0: -15.4, x1: 18.8, z0: 0, z1: 23.7 }
export const roof = { under: 29.4, top: 30.6, out: 1.9 }
// Upper edges of the stairs: x. Their middle and width, and where the landing lies.
export const lane = { z: -9.5, w: 3.4 }
export const landing = { x0: -3.9, x1: 7.2, z0: lane.z - lane.w / 2, z1: 0 }
export const eastStair = { x: (landing.x1 + 18.46) / 2, z: lane.z, w: 18.46 - landing.x1, d: lane.w, down: 'x-', y0: street(18.46, lane.z), y1: floor, count: 26 }
export const westStair = { x: (landing.x0 - 15.1) / 2, z: lane.z, w: 15.1 + landing.x0, d: lane.w, down: 'x+', y0: street(-15.1, lane.z), y1: floor, count: 33 }
// The bridge falls a little towards the park. thick: from its floor to the edge below.
export const bridge = { half: 2.5, z0: -11.2, z1: 27.9, y0: street(0, -11.2) + 0.02, y1: 26.65, thick: 1.15 }
export const deckAt = (z) => bridge.y0 + ((bridge.y1 - bridge.y0) * Math.min(1, Math.max(0, (z - bridge.z0) / (bridge.z1 - bridge.z0))))
export const terrace = { half: 4.8, z0: 23.7, z1: 30.1, y: bridge.y1 }
// The way out to the park: under the terrace, then eight steps up to the yard.
export const court = { half: 4.8, z0: 23.7, z1: 30.1, mouth: 3.2 }
export const yardStair = { x: 0, z: 32.6, w: court.mouth * 2, d: 3.2, down: 'z-', y0: yardLevel, y1: floor, count: 8 }
// The curved stairs: middle of the circle, inner and outer edge, from the terrace round to the yard.
export const curl = { x: 4.8, z: 31.6, r0: 1.5, r1: 3.7, from: -PI / 2, to: 1.3, count: 17 }
export const curlHeight = (part) => terrace.y - ((terrace.y - yardLevel) * Math.min(curl.count, Math.floor(part * (curl.count - 1)) + 1)) / curl.count
export function onCurl(x, z) {
  const u = Math.abs(x) - curl.x,
    v = z - curl.z,
    r = hypot(u, v)
  if (r < curl.r0 || r > curl.r1) return null
  const part = (atan2(v, u) - curl.from) / (curl.to - curl.from)
  return part < 0 || part > 1 ? null : curlHeight(part)
}

const under = 25.95, // what lies below this height is below the bridge
  glassTop = roof.under
const t = 0.3
const walls = [
  // the long side of the trench along the avenue: a low broad wall
  ...[[eastStair.x, eastStair.w], [(landing.x0 + landing.x1) / 2, landing.x1 - landing.x0], [westStair.x, westStair.w]].map(([x, w], i) => ({ x, z: landing.z0 - 0.3, w, d: 0.6, top: i === 1 ? floor + 2.6 : street(x, landing.z0) + 0.5 })),
  // beside the bridge the low wall goes on, below it only the lower part stands
  { x: (bridge.half + landing.x1) / 2, z: landing.z0 - 0.3, w: landing.x1 - bridge.half, d: 0.6, top: street(4.8, landing.z0) + 0.5 },
  { x: (landing.x0 - bridge.half) / 2, z: landing.z0 - 0.3, w: -landing.x0 - bridge.half, d: 0.6, top: street(-3.2, landing.z0) + 0.5 },
  ...cheeks(eastStair, { street, parapet: 1, sides: [1], thick: t }),
  ...cheeks(westStair, { street, parapet: 1, sides: [1], thick: t }),
  { x: landing.x1 + t / 2, z: -3.9, w: t, d: 7.8, top: street(7.4, -4) + 1 },
  { x: landing.x0 - t / 2, z: -3.9, w: t, d: 7.8, top: street(-4, -4) + 1 },
  threshold(eastStair, eastStair.y0 + 1),
  threshold(westStair, westStair.y0 + 1),
  { x: 0, z: bridge.z0, w: bridge.half * 2, d: 0.26, top: 28.2, carsOnly: true },
  { x: 0, z: 34.4, w: court.mouth * 2, d: 0.26, top: yardLevel + 1, carsOnly: true },
  // the house: its glass, below the bridge the doors
  { x: (house.x0 - bridge.half) / 2, z: 0, w: -house.x0 - bridge.half, d: 0.24, top: glassTop },
  { x: (house.x1 + bridge.half) / 2, z: 0, w: house.x1 - bridge.half, d: 0.24, top: glassTop },
  { x: 0, z: 0, w: bridge.half * 2, d: 0.24, top: under },
  { x: (house.x0 - terrace.half) / 2, z: house.z1, w: -house.x0 - terrace.half, d: 0.24, top: glassTop },
  { x: (house.x1 + terrace.half) / 2, z: house.z1, w: house.x1 - terrace.half, d: 0.24, top: glassTop },
  { x: 0, z: house.z1, w: terrace.half * 2, d: 0.24, top: under },
  ...[-1, 1].map((s) => ({ x: s * (bridge.half + terrace.half) / 2, z: house.z1, w: terrace.half - bridge.half, d: 0.24, top: glassTop, ceiling: under })),
  { x: house.x0, z: 11.85, w: 0.24, d: 23.7, top: glassTop },
  { x: house.x1, z: 11.85, w: 0.24, d: 23.7, top: glassTop },
  ...[-1, 1].flatMap((s) => [
    // rails of the bridge and, inside the house, its glass
    { x: s * bridge.half, z: (bridge.z0 - 0.6) / 2, w: 0.2, d: -bridge.z0 + 0.6, top: 28.05, ceiling: under },
    { x: s * bridge.half, z: 11.85, w: 0.2, d: 23.7, top: glassTop, ceiling: under },
    // sides of the terrace, and the wall below it beside the curved stair
    { x: s * (terrace.half + 0.12), z: (terrace.z0 + curl.z - curl.r1) / 2, w: 0.24, d: curl.z - curl.r1 - terrace.z0, top: 27.6 },
    { x: s * (terrace.half + 0.05), z: 29, w: 0.24, d: 2.2, top: under },
    { x: s * 4, z: terrace.z1 - 0.12, w: 1.6, d: 0.24, top: under },
    { x: s * (court.mouth + 0.15), z: 32.1, w: 0.3, d: 4.1, top: yardLevel + 0.5 },
    // the bed inside the curve ends at the yard
    { x: s * 4.35, z: 33.2, w: 2.1, d: 0.3, top: yardLevel + 0.5 },
    ...Array.from({ length: 9 }, (_, i) => {
      const part = (i + 0.5) / 9,
        a = curl.from + part * (curl.to - curl.from),
        wide = (curl.to - curl.from) / 9
      return [curl.r1 + 0.12, curl.r0 - 0.1].map((r) => ({
        x: s * (curl.x + r * cos(a)), z: curl.z + r * sin(a), w: r * wide + 0.12, d: 0.24, turn: s * (a + PI / 2),
        top: curlHeight(part) + 0.95,
      }))
    }).flat(),
  ]),
  { x: 0, z: terrace.z1 - 0.1, w: terrace.half * 2, d: 0.2, top: 27.6, ceiling: under },
]
const base = trench({
  name: 'marshal',
  x: metroHouse.origin.x,
  z: metroHouse.origin.z,
  angle: metroHouse.angle,
  parts: [
    eastStair,
    westStair,
    { x: (landing.x0 + landing.x1) / 2, z: (landing.z0 + 0.2) / 2, w: landing.x1 - landing.x0, d: 0.2 - landing.z0, y: floor, under, open: true },
    { x: 1.7, z: 11.95, w: 34.2, d: 23.7, y: floor, under, open: true },
    { x: 0, z: 26.9, w: court.half * 2, d: 6.4, y: floor, under, open: true },
    { x: 0, z: 30.55, w: court.mouth * 2, d: 0.9, y: floor, under, open: true },
    yardStair,
    { x: 0, z: (terrace.z0 + terrace.z1) / 2, w: terrace.half * 2, d: terrace.z1 - terrace.z0, y: terrace.y, over: under },
  ],
  walls,
  roofs: [
    { x: 0, z: bridge.z0 / 2, w: bridge.half * 2, d: -bridge.z0, top: 26.6, ceiling: under - 0.05 },
    { x: 0, z: (court.z0 + court.z1) / 2, w: court.half * 2, d: court.z1 - court.z0, top: 26.5, ceiling: under - 0.12 },
  ],
  clear: 1.6,
  paint,
})
// Where people walk. The map has these ways too, but does not say which of them lie below
// the street and which on the bridge. In the frame, with the height of every corner.
const g = (x, z) => [x, z, street(x, z)]
const ways = [
  [g(-35.57, -13.83), g(-16.9, -13.5), g(-0.4, -13.7), g(19.6, -13.4), g(126.1, -12.62)],
  [g(-16.9, -13.5), g(-16.4, -9.6), [-15.1, -9.6, westStair.y0], [landing.x0, lane.z, floor], [0, lane.z + 0.5, floor], [landing.x1, lane.z, floor], [18.46, -9.4, eastStair.y0], g(19.5, -9.6), g(19.6, -13.4)],
  [g(-0.4, -13.7), [-0.4, -11.3, deckAt(-11.3)], [-0.6, 12, deckAt(12)], [-0.6, 25.4, terrace.y], [3.6, 28.6, terrace.y], [5.1, 29.02, terrace.y], [6.75, 29.8, 25.8], [7.45, 31.4, 25.2], [6.9, 33.2, 24.7], [5.9, 34.5, yardLevel], [0.13, 38.07, yardLevel]],
  [[-0.6, 25.4, terrace.y], [-3.6, 28.6, terrace.y], [-5.1, 29.02, terrace.y], [-6.75, 29.8, 25.8], [-7.45, 31.4, 25.2], [-6.9, 33.2, 24.7], [-5.9, 34.5, yardLevel], [0.13, 38.07, yardLevel]],
].map((line) => line.map(([x, z, y]) => ({ ...metroHouse.world(x, z), y })))

export const marshalCut = {
  ...base,
  ways,
  // The ways of the map that these take the place of.
  hides: (pts) =>
    pts.every((p) => {
      const q = metroHouse.local(p.x, p.z)
      return (Math.abs(q.x) < 19.2 && q.z > -14 && q.z < 35) || (Math.abs(q.z - 10) < 3 && q.x > 18 && q.x < 90) || (Math.abs(q.z + 13.2) < 0.9 && (q.x < -35 || q.x > 126))
    }),
  // Inside the house, below the terrace and before the doors under the bridge it does not snow.
  dry(x, z, y) {
    const p = metroHouse.local(x, z)
    if (p.z <= 0) return p.z > landing.z0 && Math.abs(p.x) < 1.9 && y < under
    return p.x > house.x0 && p.x < house.x1 && p.z > 0 && p.z < house.z1 ? y < roof.under : Math.abs(p.x) < terrace.half && p.z > 0 && p.z < terrace.z1 && y < under
  },
  floor(x, z, y = Infinity) {
    if (hypot(x - metroHouse.origin.x, z - metroHouse.origin.z) > base.reach) return null
    const p = metroHouse.local(x, z)
    // The bridge is a slope, and the curved stairs are no rectangles.
    if (y >= under && Math.abs(p.x) <= bridge.half + 0.02 && p.z >= bridge.z0 && p.z <= bridge.z1) return deckAt(p.z)
    return (p.z > 27 ? onCurl(p.x, p.z) : null) ?? base.floor(x, z, y)
  },
}

// The ground around: slabs before the trench and in the yard, lawn beside the house.
function paint(c) {
  const box = (x0, z0, x1, z1) => c.fillRect(x0, z0, x1 - x0, z1 - z0)
  c.translate(metroHouse.origin.x, metroHouse.origin.z)
  c.rotate(metroHouse.angle)
  c.fillStyle = '#5a9c84'
  box(house.x0 - 3.2, -9, house.x1 + 3.4, 26)
  c.fillStyle = '#96928a'
  box(-17.4, -13.6, 21, -7.6)
  box(house.x0, landing.z0, house.x1, house.z1)
  box(-9.6, 23.7, 9.6, 34)
  box(-7.4, 33, 7.4, 50)
}
const out = (x, z, y) => ({ ...metroHouse.world(x, z), y })
// Where one stands before the doors below the bridge, and the ways there.
export const marshal = {
  door: { ...out(0, -2.75, floor), yaw: metroHouse.angle + PI },
  reach: 2.4,
  heads: [out(19.4, lane.z, eastStair.y0 + 2.2), out(-16, lane.z, westStair.y0 + 2.2)].map((p) => ({ ...p, near: 9 })),
  walk: [out(20, lane.z, eastStair.y0), out(5.4, lane.z, floor), out(1.2, -6.2, floor)],
}

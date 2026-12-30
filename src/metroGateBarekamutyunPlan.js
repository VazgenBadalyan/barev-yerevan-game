import { elevation } from './elevation.js'
import { frame } from './sites.js'
import { cheeks, threshold, trench } from './metroTrench.js'

// Barekamutyun: no house, only stairs in the pavement and a way under the square to the doors.
// One stair lies beside the kerb and leads down to the white pillar in front of the red
// house, as photos of 1981 and 2010 show it. The other stands on the wide pavement towards
// Baghramyan Avenue: on the map of today (OpenStreetMap way 1331639551 and others) it begins
// right at the wall of the red house, here it is some metres in front of it. The doors are
// 7 m further west than on the map, so that nobody has to walk below the house.
// In this frame x runs along the way to the doors, z from the first stair to the second.
const { PI } = Math
export const site = frame(-7831.23, 1588.85, 0.5048)
export const street = (x, z) => {
  const p = site.world(x, z)
  return elevation(p.x, p.z)
}
export const floor = 66.95
export const ceiling = floor + 2.86
export const room = { x0: -8.6, x1: 7.7, z: 4.2 }
export const stairs = [
  { x: -6.9, z: -18.05, w: 3, d: 10.9, down: 'z+', y0: street(-6.9, -23.5), y1: floor, count: 33 },
  { x: 1, z: 10.2, w: 3.4, d: 9, down: 'z-', y0: street(1, 14.7), y1: floor, count: 27 },
]
// Covered ways from the foot of a stair to the room before the doors.
export const arms = [
  { x: -6.9, z0: -12.6, z1: -room.z, w: 3 },
  { x: 1, z0: room.z, z1: 5.7, w: 3.4 },
]
export const pillars = [[-2.6, -1.95], [-2.6, 1.95]]
export const parapet = 0.98
// White boxes with the blue letter on a pole, one beside the head of each stair.
export const signs = [{ x: -4.35, z: -23.75 }, { x: 3.62, z: 14.1 }]
export const flowers = { x: 5.1, z: -3.62, w: 2.2, d: 0.7 }

const under = ceiling - 0.02, t = 0.36
const across = (z, x0, x1, more) => ({ x: (x0 + x1) / 2, z, w: x1 - x0, d: 0.3, top: ceiling, ...more })
const along = (x, z0, z1, more) => ({ x, z: (z0 + z1) / 2, w: 0.3, d: z1 - z0, top: ceiling, ...more })
const [b, a] = stairs
const walls = [
  ...stairs.flatMap((q) => cheeks(q, { street, parapet, thick: t })),
  ...stairs.map((q) => threshold(q, q.y0 + 1)),
  // over the mouth of the way, where the parapet runs across
  { x: b.x, z: -12.4, w: b.w + 2 * t, d: t, top: street(b.x, -12.4) + parapet, ceiling: under },
  { x: a.x, z: 5.5, w: a.w + 2 * t, d: t, top: street(a.x, 5.5) + parapet, ceiling: under },
  across(-room.z - 0.15, room.x0, b.x - b.w / 2),
  across(-room.z - 0.15, b.x + b.w / 2, room.x1),
  across(room.z + 0.15, room.x0, a.x - a.w / 2),
  across(room.z + 0.15, a.x + a.w / 2, room.x1),
  along(room.x0 - 0.15, -room.z, room.z),
  along(room.x1 + 0.1, -room.z, room.z),
  ...arms.flatMap((q) => [-1, 1].map((s) => along(q.x + s * (q.w / 2 + 0.15), q.z0, q.z1))),
  ...pillars.map(([x, z]) => ({ x, z, w: 0.56, d: 0.56, top: ceiling })),
  { ...flowers, top: floor + 1.2 },
  ...signs.map(({ x, z }) => ({ x, z, w: 0.12, d: 0.12, y: street(x, z) - 0.2, top: street(x, z) + 3.3 })),
]
const cover = (q) => ({ ...q, top: ceiling + 0.4, ceiling: under })
const base = trench({
  name: 'friendship',
  x: site.origin.x,
  z: site.origin.z,
  angle: site.angle,
  parts: [
    ...stairs,
    { x: (room.x0 + room.x1) / 2, z: 0, w: room.x1 - room.x0, d: room.z * 2, y: floor, under },
    ...arms.map((q) => ({ x: q.x, z: (q.z0 + q.z1) / 2, w: q.w, d: q.z1 - q.z0, y: floor, under })),
  ],
  walls,
  roofs: [
    cover({ x: (room.x0 + room.x1) / 2, z: 0, w: room.x1 - room.x0 + 0.6, d: room.z * 2 }),
    ...arms.map((q) => cover({ x: q.x, z: (q.z0 + q.z1) / 2, w: q.w + 0.6, d: q.z1 - q.z0 })),
  ],
  paint,
})
const out = (x, z, y = street(x, z)) => ({ ...site.world(x, z), y })
const at = (x, z) => ({ x, z, y: elevation(x, z) })
export const friendshipCut = {
  ...base,
  // People walk through below the street, and round the second stair, which stands in the
  // way of a path of the map.
  ways: [
    [out(-0.1, -21.36), out(-6.6, -24.7), out(-6.9, -23.5, b.y0), out(-6.9, -12.6, floor), out(-6.7, -0.4, floor), out(0.7, 0.3, floor), out(1, 5.7, floor), out(1, 14.7, a.y0), out(0.9, 16.4), out(-0.52, 19.9)],
    [...[[-7730.1, 1784.7], [-7734.6, 1785.3], [-7780, 1746.9], [-7798.9, 1722.4], [-7814.6, 1696.9], [-7823.3, 1675.6], [-7827, 1651]].map((p) => at(...p)), out(-0.52, 19.9), out(4, 14.6), out(4, 6), out(2.8, 2.96)],
  ],
  hides(pts) {
    const p = pts[0], q = site.local(pts.at(-1).x, pts.at(-1).z)
    return Math.hypot(p.x + 7730.1, p.z - 1784.7) < 1 && Math.hypot(q.x - 2.8, q.z - 2.96) < 1 && pts.length < 11
  },
}

// The whole place between the kerb and the red house is paved, as the photos show it.
const paved = [[-9.1, -34], [-9, -10], [-7.5, 16], [-4.8, 24.2], [7.4, 38.4], [27, 34], [6, 16.4], [9.6, 4], [9.8, -3], [4.4, -19.2], [12.5, -34]]
function paint(c) {
  c.translate(site.origin.x, site.origin.z)
  c.rotate(site.angle)
  c.fillStyle = '#96928a'
  c.beginPath()
  for (const [x, z] of paved) c.lineTo(x, z)
  c.fill()
}

export const friendship = {
  door: { ...out(room.x1 - 2.75, 0, floor), yaw: PI / 2 + site.angle },
  reach: 3.7,
  heads: [out(-6.8, -24.4, b.y0 + 2.2), out(1, 15.6, a.y0 + 2.2)].map((p) => ({ ...p, near: 9 })),
  walk: [out(-6.8, -25, b.y0), out(-6.9, -11, floor), out(-6.6, -1, floor), out(0, 0, floor)],
}

import { elevation } from './elevation.js'
import { frame } from './sites.js'
import { service } from './moskovyanCourts.js'
import { toumanian } from './moskovyanWalk.js'
import { band, ledge, casement, row, iron, linen, sides } from './amiryanStone.js'

// Wall 1 at No. 24. The paired pillars straddle the actual pedestrian
// gate. The other break west of the house leaves the service drive open.
export const officeId = 49770047,
  cellarId = 82681405
export const office = frame(-6218, 2623.2, Math.atan2(-5.4, 26))
const serviceTrees = [
  [-12.22, -5.81, 7.633],
  [-10.18, -15.94, 7.589],
  [9.475, 1.56, 8.626],
  [9.77, 18.87, 7.461],
]
const curbs = [
  [-12.31, -8.57, 5.46, 0.207, 0.39],
  [-12.31, -13.501, 5.46, 0.207, 0.301],
]
export const serviceWalls = [
  ...serviceTrees.map(([x, z]) => ({ x, z, w: 0.19, d: 0.19, y: -0.1, top: 4.8 })),
  ...curbs.map(([x, z, w, d, h]) => {
    const p = service.world(x, z)
    return { x, z, w: w / 2, d: d / 2, y: -0.1, top: elevation(p.x, p.z) + h + 0.062 }
  }),
]
const gateway = -0.24,
  fenceLine = 8.53
const spans = [
  [-14.23, gateway - 1.46],
  [gateway + 1.46, 14.33],
]
const pillars = [gateway - 1.505, gateway + 1.505, -14.18, 14.27]
const shade = [
  [-12.4, 6.31, 9.02],
  [-7.3, 5.6, 10.26],
  [-4.2, 6.97, 8.31],
  [3.46, 6.44, 9.274],
  [8.8, 4.3, 9.421],
  [12.48, 7, 8.739],
]
export const officeWalls = [
  ...spans.map(([l, r]) => ({ x: (l + r) * 0.5, z: fenceLine, w: (r - l) * 0.5, d: 0.181, top: 1.977 })),
  ...pillars.map((x) => ({ x, z: fenceLine, w: 0.244, d: 0.244, top: 2.35 })),
  ...shade.map(([x, z]) => ({ x, z, w: 0.188, d: 0.188, top: 3.9 })),
].map((q) => ({ ...q, y: -0.15 }))

const look = { ...office.world(0.12, 13.6), yaw: office.angle - 0.024, pitch: 0.129, visit: true }
export const gateStop = {
  id: officeId,
  name: 'Moskovyan 24',
  hy: 'Մոսկովյան 24',
  aliases: ['24 Moskovyan', '301 Land of Wisdom'],
  ...look,
  lookout: look,
  walk: [look],
  guide: 'Look for the iron fence. The pedestrian gate faces the main door.',
}

const grey = 0x686265,
  sandstone = 0xd5aa87,
  ash = 0x51494b,
  glass = 0x8196a3,
  brass = 0xd6ad59
export function officeWall(b, k, f, w, h, g, busy) {
  f.panel(0, -0.23, h, 0.049, w, 0xcfaa89, 1)
  f.panel(0, -0.2, 0.747, 0.076, w, 0x837469, 22)
  for (const y of [3.296, 6.69]) ledge(f, 0, y, 0.164, w, 0.169, 0.129, 0xcf987c)
  const n = k === 1 ? 7 : 6
  row(n, w - 1.102, (x, i) => {
    if (!busy(x, 1.15)) {
      casement(f, x, g(x) + 0.932, 1.69, 1.881, 0.112, i, ash)
      row(8, 1.645, (u) => band(f, u, 1.856, 0.223, 0.026, 1.875, iron), x)
    }
    for (const y of [3.965, 7.284]) {
      casement(f, x, y, 1.832, 2.103, 0.124, i + 1, ash)
      ledge(f, x, y - 0.068, 0.281, 2.055, 0.132, 0.244, linen)
    }
  })
  for (const y of [h - 0.684, h - 0.494, h - 0.225]) {
    const d = 0.318 + (y - h + 0.684) * 0.65
    ledge(f, 0, y, d, w, 0.161, d - 0.06, y > h - 0.301 ? ash : sandstone)
  }
  if (k === 1) {
    for (const s of sides) {
      ledge(f, -0.318 + s * 1.367, 1.553, 0.327, 0.273, 3.185, 0.265, 0xba9571)
      ledge(f, -0.318 + s * 1.377, 2.03, 0.492, 0.123, 0.461, 0.215, iron)
      band(f, -0.318 + s * 1.377, 2.03, 0.503, 0.097, 0.321, 0xffdd95)
    }
    ledge(f, -0.318, 3.068, 0.81, 3.199, 0.179, 0.744, ash)
    ledge(f, -0.318, 2.81, 0.438, 1.912, 0.389, 0.357, iron)
  }
}

// The end of No. 38 beside the museum steps is partly screened by trees.
// Preserve the four recorded floors and leave the shared wall at 36 blind.
export function cellarWall(b, k, f, w, h, g, busy) {
  const y = Math.min(g(-w / 2), g(w / 2))
  f.panel(0, y - 0.22, h, 0.035, w, 0xc38e75, 1)
  if (k === 0) return
  f.panel(0, y - 0.184, 0.93, 0.064, w, 0x896c61, 22)
  ledge(f, 0, 0.96, 0.147, w, 0.091, 0.113, 0xc9a691)
  ledge(f, 0, h - 0.21, 0.266, w, 0.212, 0.203, ash)
  ledge(f, 0, h - 0.433, 0.203, w, 0.119, 0.167, 0xdcb697)
  const side = k === 6
  row(k === 4 ? 4 : 5, w - 1.177, (x, i) => {
    if (!(side && i === 0) && !busy(x, 1.071)) {
      const y = g(x) + 0.943
      casement(f, x, y, side ? 1.182 : 1.61, 1.957, 0.095, i, 0xb2a195, glass)
      if (side) {
        row(6, 1.168, (u) => band(f, u, y + 0.968, 0.189, 0.042, 1.94, linen), x)
        for (let j = 0; j <= 6; j++) band(f, x, y + j * 0.316, 0.199, 1.222, 0.037, linen)
        ledge(f, x, y + 2.088, 0.283, 1.599, 0.148, 0.237, 0x8d4f35)
      }
    }
    for (let j = 0; j < 3; j++) {
      const y = 4.027 + 3.148 * j
      casement(f, x, y, 1.69, 2.06, 0.105, 3 * i + j, linen, glass)
      ledge(f, x, y - 0.047, 0.244, 1.939, 0.108, 0.201, 0xe4c39b)
      if (!side || (i !== 1 && i !== 3)) continue
      ledge(f, x, y - 0.181, 0.768, 2.106, 0.157, 0.707, 0x7c5445)
      row(12, 2.067, (u) => band(f, u, y + 0.356, 0.751, 0.036, 0.911, iron), x)
      ledge(f, x, y + 0.794, 0.789, 2.074, 0.065, 0.071, iron)
    }
  })
  if (side) {
    // The mapped shop pin is at the end nearest the street. Put the
    // lettering on the narrow side facing the stair garden.
    const x = -5.991,
      y = g(x)
    ledge(f, x, y + 1.23, 0.162, 2.019, 2.577, 0.126, iron)
    f.panel(x, y + 0.12, y + 2.396, 0.18, 1.806, 0x78655c, 10)
    band(f, x, y + 1.23, 0.218, 0.081, 2.402, iron)
    for (const s of sides) band(f, x + s * 0.116, y + 1.09, 0.237, 0.041, 0.47, brass)
    ledge(f, x, y + 2.78, 0.31, 2.413, 0.546, 0.266, iron)
    ledge(f, x, y + 3.135, 0.636, 2.557, 0.132, 0.565, 0x723f38)
    ledge(f, x - 1.319, y + 1.284, 0.238, 0.379, 2.42, 0.22, 0x8a2a24)
    for (let j = 0; j < 4; j++) band(f, x - 1.319, y + 0.44 + 0.501 * j, 0.26, 0.28, 0.313, 0x51443e)
    ledge(f, 6.68, 6.414, 0.226, 0.119, 13.56, 0.124, grey)
    for (const y of [0.23, 0.286]) band(f, 1.056, y, 0.177, 10.977, 0.031, iron)
  }
}

export function frontPaving(c) {
  for (const [frame, draw] of [
    [
      office,
      () => {
        c.fillStyle = '#54713b'
        c.fillRect(-15.92, 0.028, 30.27, 8.51)
        c.fillStyle = '#b7a08c'
        c.fillRect(-1.52, 0, 2.55, 8.95)
        c.fillStyle = '#987b6d'
        for (let z = 0.4; z < 8.8; z += 0.466) c.fillRect(-1.52, z, 2.55, 0.026)
      },
    ],
    [
      service,
      () => {
        c.fillStyle = '#696b70'
        c.fillRect(-3.79, 0, 15.63, 15.5)
        c.fillStyle = '#54575a'
        c.fillRect(-3.48, 0, 10.19, 12.7)
        c.fillStyle = '#484947'
        for (const i of [-1, 1]) {
          c.beginPath()
          c.moveTo(-1.08 + i * 0.91, 0)
          c.quadraticCurveTo(-1.08 + i * 0.91, 6, 1 + i * 0.91, 11)
          c.lineWidth = 0.181
          c.strokeStyle = '#404247'
          c.stroke()
        }
        c.fillStyle = '#cab9a3'
        c.fillRect(-15, -14, 6.52, 7)
        for (let j = 0; j < 14; j++)
          for (let i = 0; i < 13; i++)
            if ((i + j) % 2) {
              c.fillStyle = '#a98679'
              c.fillRect(-15 + i * 0.5, -14 + j * 0.5, 0.49, 0.49)
            }
      },
    ],
  ]) {
    c.save()
    c.translate(frame.origin.x, frame.origin.z)
    c.rotate(frame.angle)
    draw()
    c.restore()
  }
}

export function frontPlanting(boxes, trees, owns) {
  function box(frame, x, y, z, w, h, d, color) {
    const p = frame.world(x, z)
    if (owns(p.x, p.z)) boxes.push([p.x, y, p.z, w, h, d, -frame.angle, color])
  }
  const fence = (x, y, w, h, d, z, color) => box(office, x, y, z, w, h, d, color)
  for (const [l, r] of spans) {
    const w = r - l,
      x = (l + r) * 0.5
    fence(x, 0.182, w, 0.421, 0.331, fenceLine, grey)
    fence(x, 0.415, w, 0.063, 0.376, fenceLine, ash)
    for (const y of [0.529, 1.776, 1.906]) fence(x, y, w, 0.036, 0.055, fenceLine, iron)
    row(
      Math.ceil(w / 0.149),
      w,
      (u, i) => fence(u, 1.212, i % 13 === 0 ? 0.069 : 0.033, 1.601, 0.043, fenceLine, iron),
      x,
    )
  }
  for (const u of pillars) {
    fence(u, 1.156, 0.484, 2.381, 0.469, fenceLine, grey)
    fence(u, 2.301, 0.543, 0.166, 0.515, fenceLine, ash)
  }
  fence(1.265, 1.501, 0.399, 0.275, 0.046, 8.778, 0x142f4e)
  fence(-1.817, 1.485, 0.342, 0.484, 0.041, 8.778, linen)
  for (let j = 0; j < 4; j++) fence(-1.817, 1.377 + 0.053 * j, 0.29, 0.024, 0.063, 8.788, 0x395070)
  // The kiosk-side tree and trees just behind the museum retaining wall
  // are clear of the stair treads. Leave space between the gate and door.
  for (const [site, list] of [
    [office, shade],
    [
      toumanian,
      [
        [6.02, 17.78, 8.8],
        [7.079, 8.46, 9.16],
        [-6.38, 14.42, 8.59],
      ],
    ],
    [service, serviceTrees],
  ]) {
    for (const [x, z, h] of list) {
      const p = site.world(x, z)
      if (owns(p.x, p.z)) trees.push([p.x, p.z, h, 1])
    }
  }
  // The tiled office path sits below a curb along the exposed side.
  for (const [u, z, w, d, h] of curbs) {
    box(service, u, h / 2, z, w, h, d, 0xc4a986)
    box(service, u, h + 0.028, z, w + 0.063, 0.056, d + 0.06, linen)
  }
  // Vent grille, fixed pipe and power unit on the garage wall beside the car wash.
  for (const [x, y, z, w, h, d, c] of [
    [-3.681, 1.326, 1.652, 0.182, 0.652, 0.504, iron],
    [-3.66, 2.247, 1.356, 0.165, 0.394, 1.094, grey],
    [-3.602, 1.614, 0.617, 0.066, 3.145, 0.066, ash],
    [-3.676, 1.688, 4.763, 0.106, 1.349, 2.111, 0x467579],
  ]) {
    box(service, x, y, z, w, h, d, c)
  }
  for (let j = 0; j < 7; j++) box(service, -3.567, 2.082 + j * 0.057, 1.356, 0.053, 0.033, 1.047, iron)
  for (let j = 0; j < 6; j++)
    box(
      service,
      -3.595,
      1.251 + j * 0.169,
      4.763,
      0.032,
      0.067,
      1.62 - (j % 3) * 0.241,
      j % 2 ? linen : 0xb8d1c3,
    )
}

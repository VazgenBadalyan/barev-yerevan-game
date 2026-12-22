import { laneGates } from './firstLanePlan.js'
import { frame } from './sites.js'
import { elevation } from './elevation.js'
import { box, mat, cyl, orb } from './engine.js'

const iron = 0x48423b,
  rust = 0x905638
const stone = [0xb9876a, 0xad9485, 0x9c705d, 0xcd9878, 0xc5a986, 0x9a7970]

// Build the whole row in one set of material batches. Each wall faces
// the nearest road so recesses, meters and handles all face the footway.
function enclosure(f, centre) {
  const { site, i, w, grade, height, gate, start, gap, masonry, posts } = f
  const pos = (u, z) => {
    const p = site.world(u, z)
    return centre.local(p.x, p.z)
  }
  const add = (m, u, y, z, a, b, c, tint, roll = 0) => {
    const p = pos(u, z)
    box(m, p.x, y, p.z, a, b, c, tint, 0, -site.angle, roll)
  }
  const wall = stone[i % stone.length]
  for (const [u, size] of masonry) {
    const y = grade(u)
    add(mat.wall, u, y + height * 0.5 - 0.26, 0, size + 0.015, height + 0.52, 0.341, wall)
    add(iron, u, y + height, 0, size + 0.019, 0.091, 0.442)
    if (!gate) {
      for (let k = 0; k < 2; k++) add(iron, u, y + height + 0.146 + 0.423 * k, 0, size, 0.047, 0.061)
      const n = Math.ceil(size / 0.179)
      for (let j = 1; j < n; j++)
        add(iron, u + size * (j / n - 0.5), y + height + 0.344, 0, 0.026, 0.548, 0.031)
    }
    if (i % 3 === 0 || i % 7 === 2) {
      // Grapevine over the wall, with gaps for the gates.
      for (let k = 0; k < 14; k++) {
        const p = pos(u + size * (k / 14 - 0.46), -0.135 + Math.sin(k) * 0.219)
        const h = y + height + (gate ? 0.093 : 0.61)
        orb(
          mat.plain,
          p.x,
          h + Math.cos(k * 3.61) * 0.109,
          p.z,
          0.654,
          0.336 + Math.abs(Math.sin(k * 0.34)) * 0.22,
          0.587,
          [0x617532, 0x455c28, 0x687329, 0x4c6121][k % 4],
          0,
          -site.angle,
          0,
          false,
        )
      }
    }
  }
  for (const u of posts) {
    const h = gate ? Math.max(height + 0.25, 2.16) : height + 0.708
    const y = grade(u)
    add(mat.wall, u, y + h * 0.5 - 0.17, 0, 0.429, h + 0.34, 0.458, stone[(i + 2) % stone.length])
    add(0x8a6a59, u, y + h, 0, 0.551, 0.132, 0.525)
  }
  if (!gate) return
  const y = grade(start),
    h = 2.212
  for (const side of [-1, 1]) {
    const u = start + gap * side * 0.5
    add(gate, u, y + h / 2 - 0.114, 0, gap - 0.018, h + 0.23, 0.135)
    for (let k = -5; k <= 5; k++) add(gate, u + k * gap * 0.086, y + h / 2, 0.085, 0.052, h, 0.048)
    for (const v of [0.22, 1.832, 2.157]) add(iron, u, y + v, 0.127, gap - 0.016, 0.074, 0.063)
    if (i % 2) {
      for (let k = 0; k < 4; k++)
        add(0xb9976f, u, y + 1.056, 0.123, 0.77, 0.057, 0.048, null, (k * Math.PI) / 4)
    } else {
      add(iron, u, y + 1.071, 0.132, 0.766, 0.766, 0.072, null, Math.PI / 4)
      add(gate, u, y + 1.071, 0.18, 0.627, 0.627, 0.055, null, Math.PI / 4)
    }
    add(mat.bronze, start + side * 0.084, y + 1.05, 0.193, 0.061, 0.292, 0.118)
  }
  add(mat.wall, start, y + h + 0.105, 0, gap * 2 + 0.71, 0.219, 0.551, stone[(i + 3) % stone.length])
  add(i % 3 ? iron : rust, start, y + h + 0.245, 0, gap * 2 + 1.11, 0.097, 0.928)
  add(0x98968b, start + gap, y + 1.47, 0.289, 0.251, 0.394, 0.143)
  add(iron, start + gap, y + 1.52, 0.363, 0.194, 0.102, 0.098)
  add(0xa07942, -w + 0.216, y + 1.589, 0.29, 0.044, 2.998, 0.046)
  add(0xa07942, 0, y + 3.074, 0.29, 2 * w - 0.426, 0.057, 0.064)
  add(0xa07942, w - 0.216, y + 1.589, 0.29, 0.044, 2.998, 0.046)
}

// Supply drops along the back lanes. Sag each span relative to both
// endpoints so the line stays well above a vehicle on the incline.
const spans = [
  [0, 1, 2, 3, 7, 8, 9, 6],
  [6, 10, 11, 13, 14, 15, 16, 18, 21, 22, 23, 24],
  [13, 26, 28, 27, 29, 30, 31, 34, 36, 35, 37],
  [10, 38, 39, 15],
  [0, 40, 42, 43, 44, 41],
  [2, 46, 45, 47],
]
function pole(i) {
  const f = laneGates[i],
    p = f.site.world(f.posts[0], -0.018)
  return { ...p, y: elevation(p.x, p.z) + 5.23 + (i % 3) * 0.219 }
}
function line(centre, p, q) {
  const yaw = -Math.atan2(q.z - p.z, q.x - p.x),
    length = Math.hypot(p.x - q.x, p.z - q.z)
  const a = centre.local(p.x, p.z)
  for (let j = 0; j < 2; j++) {
    const at = (t) => p.y + (q.y - p.y) * t - (0.036 * length + j * 0.36) * 4 * t * (1 - t) - j * 0.23
    for (let i = 0; i < 8; i++) {
      const y1 = at(i / 8),
        y2 = at((i + 1) / 8),
        t = (i + 0.5) / 8
      box(
        0x292627,
        a.x + (q.x - p.x) * t,
        (y1 + y2) * 0.5,
        a.z + (q.z - p.z) * t,
        Math.hypot(length / 8, y2 - y1) + 0.026,
        0.021,
        0.021,
        null,
        0,
        yaw,
        Math.atan2(y2 - y1, length / 8),
        false,
      )
    }
  }
}
export function laneDetails(build) {
  const groups = []
  const hubs = new Set(spans.flat())
  for (let j = 0; j < 4; j++) {
    const south = 2393 + j * 86
    const centre = frame(-6810, south, 0)
    const inRow = (z) => z >= south - 43 && z < south + 43
    groups.push(
      build(
        centre,
        'Պռոշյան · բակեր',
        () => {
          for (const f of laneGates) {
            if (!inRow(f.site.origin.z)) continue
            enclosure(f, centre)
            if (!hubs.has(f.i)) continue
            const p = pole(f.i),
              { x, z } = centre.local(p.x, p.z)
            cyl(0x948d81, x, p.y - 2.775, z, 0.096, 5.92)
            cyl(0xeee2cc, x, p.y - 4.89, z, 0.103, 1.012)
            for (const d of [0.012, 0.26]) box(iron, x, p.y - d, z, 0.631, 0.063, 0.073)
            if (f.i % 2 === 1) {
              const pt = f.site.world(f.posts[0], 0.458),
                t = centre.local(pt.x, pt.z)
              box(iron, t.x, p.y - 0.73, t.z, 0.092, 0.111, 1.11, null, 0, -f.site.angle)
              box(mat.bulb, t.x, p.y - 0.809, t.z, 0.214, 0.061, 0.473, null, 0, -f.site.angle)
            }
          }
          for (const row of spans)
            for (let k = 1; k < row.length; k++) {
              const p = pole(row[k - 1])
              if (inRow(p.z)) line(centre, p, pole(row[k]))
            }
        },
        0,
      ),
    )
  }
  return (p) => {
    for (const g of groups)
      g.visible = Math.abs(p.x - g.position.x) < 204 && Math.abs(p.z - g.position.z) < 152
  }
}

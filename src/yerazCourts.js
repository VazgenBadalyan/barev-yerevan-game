import { ShapeUtils, Vector2 } from 'three'
import { mat, box, orb, tree, solid, label, withSeed, rnd } from './engine.js'
import { Stone, masonry } from './stonework.js'
import { bench } from './cascade.js'
import blocks from './yerazBlocks.json' with { type: 'json' }

// Work in metres in the existing Adonts frame. All three courts share one
// indexed masonry mesh. The middle building keeps its bespoke upper floors.
const slab = 4.25,
  roof = 30.01
function horizontal(b, perimeter, hole, y, color, kind = 21) {
  const points = hole ? perimeter.concat(hole) : perimeter
  const vectors = (ring) => ring.map(([x, z]) => new Vector2(x, z))
  const f = b.frame(0, 0)
  for (const triangle of ShapeUtils.triangulateShape(vectors(perimeter), hole ? [vectors(hole)] : [])) {
    const [a, c, d] = triangle.map((i) => [points[i][0], y, points[i][1]])
    f.quad([a, d, c, c], kind, color)
  }
}
function edges(b, ring, draw) {
  ring.forEach((a, i) => draw(b.edge(a, ring[(i + 1) % ring.length])))
}
function upper(f, stone, courtyard) {
  const w = f.width
  f.panel(0, slab, roof, 0, w, stone, 1)
  for (const j of [2, 5, 7]) {
    const sill = slab + 3.12 * j
    f.panel(0, sill - 0.07, sill + 0.09, 0.026, w, 0xe8d4c0, 1)
  }
  f.panel(0, slab, slab + 0.36, 0.05, w, 0xead5bc, 3)
  f.panel(0, roof - 0.75, roof, 0.05, w, 0xefd9bc, 4)
  f.box(0x99816d, 0, roof, 0.11, w + 0.06, 0.23, 0.46, 0, false)
  const n = Math.floor(w / 3.04)
  if (!n) return
  const pitch = w / n
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * pitch - w / 2,
      projecting = n > 3 && (i % 6 === 1 || i % 6 === 2)
    if (projecting || (i % 6 === 4 && w > 20))
      f.panel(x, slab + 0.36, roof - 0.76, 0.036, Math.min(3.12, pitch), 0xf1c6ab, 0)
    if (projecting) {
      for (const side of [-1, 1]) f.box(0xe7c8a9, x + side * 1.43, 17.03, 0.28, 0.18, 24.81, 0.6, 0, false)
    }
    for (let j = 0; j < 8; j++) {
      const y = slab + j * 3.12
      f.window(
        x,
        y + (projecting ? 0.34 : 0.86),
        y + 2.58,
        projecting ? 2.35 : 1.67,
        0.065,
        19 * i + 7 * j,
        false,
      )
      if (projecting) {
        f.box(0xd9baa3, x, y + 0.25, 0.4, 2.95, 0.19, 0.93, 0, false)
        f.panel(x, y + 0.34, y + 0.93, 0.85, 2.76, courtyard ? 0xefcaac : 0xe3b28d, 3)
        f.panel(x, y + 1.18, y + 1.26, 0.85, 2.78, 0x4f413b, 21)
        for (let k = -2; k <= 2; k++) f.panel(x + 0.55 * k, y + 0.92, y + 1.19, 0.85, 0.042, 0x59423b, 21)
      } else {
        if (j < 3) f.panel(x, y + 0.74, y + 0.87, 0.12, 1.98, 0xefd4b7, 21)
        if ((5 * i + j * 7 + Math.round(f.x)) % 13 === 0) {
          f.box(0xdbd7c8, x + 0.6, y + 0.37, 0.23, 0.76, 0.52, 0.42, 0, false)
          f.panel(x + 0.48, y + 0.16, y + 0.58, 0.445, 0.42, 0x989696, 30)
        }
      }
    }
  }
}
function groundFloor(f, portals) {
  const w = f.width
  // The cut faces are the inside walls of a passage. Keep glazing off them.
  const inside = portals.some(
    ({ a, b, width }) => Math.hypot(f.x - (a[0] + b[0]) / 2, f.z - (a[1] + b[1]) / 2) < width / 2 + 0.42,
  )
  f.panel(0, -0.22, slab + 0.01, 0, w, inside ? 0xb4a79c : 0xe5c6ae, 1, inside ? 0.54 : 0.87)
  f.panel(0, 0, 0.46, 0.014, w, 0x716561, 1)
  if (inside || w < 2.7) return
  const n = Math.floor(w / 2.7)
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * w) / n - w / 2
    const door = i % 6 === 2
    f.window(x, door ? 0.06 : 0.7, 3.18, door ? 1.75 : 2.12, 0.05, i, false)
    f.panel(x, 3.19, 3.43, 0.1, 2.39, 0xffead2, 2)
    if (door) {
      f.box(0x70504a, x, 3.27, 0.49, 2.5, 0.13, 1.08, 0, false)
      f.panel(x, 0.06, 3.18, 0.1, 0.065, 0xc6bcb2, 21)
    }
  }
}
function passage(b, g, plaque) {
  const f = b.edge(g.a, g.b),
    length = f.width,
    r = g.width / 2
  f.box(mat.brick, 0, 0.009, 0, length + 0.13, 0.018, g.width, 0, false)
  for (const k of [-1, 1]) {
    f.box(0x827568, 0, 0.235, k * (r - 0.065), length, 0.47, 0.14, 0, false)
    f.box(0xa39180, 0, 3.88, k * (r - 0.09), length, 0.69, 0.19, 0, false)
    f.box(0xd4bba1, 0, 3.51, k * (r - 0.13), length, 0.095, 0.27, 0, false)
    const face = f.shift((k * length) / 2, 0, (-k * Math.PI) / 2)
    // Shallow segmental arch. The clear space under the spring is high
    // enough for the walking camera even at the side of the opening.
    const spring = 2.83
    const point = (i, offset, d) => {
      const t = (i * Math.PI) / 18
      return [(r + offset) * Math.cos(t), spring + (0.97 + offset) * Math.sin(t), d]
    }
    for (let i = 0; i < 18; i++) {
      const a = point(i, 0, 0.025),
        c = point(i + 1, 0, 0.025)
      face.quad([a, c, [c[0], slab, 0.025], [a[0], slab, 0.025]], 1, 0xc3a78c)
      face.quad([a, c, point(i + 1, 0, -0.42), point(i, 0, -0.42)], 1, 0x957e68)
      const h = i === 8 || i === 9 ? 0.36 : 0.24
      face.quad(
        [
          point(i + 0.015, 0, 0.155),
          point(i + 0.985, 0, 0.155),
          point(i + 0.985, h, 0.155),
          point(i + 0.015, h, 0.155),
        ],
        1,
        i % 2 ? 0xf3ddbd : 0xe9cbad,
      )
    }
    for (const s of [-1, 1]) {
      face.box(0xe5caaf, s * (r + 0.085), spring / 2, 0.035, 0.23, spring, 0.29, 0, false)
      face.box(0xf9e4cb, s * (r + 0.07), spring - 0.04, 0.095, 0.37, 0.18, 0.36, 0, false)
    }
    face.sign(plaque, 0, 4.73, 0.31, 1.68, 0.59)
  }
  const bays = Math.ceil(length / 4.6)
  for (let i = 0; i < bays; i++) {
    const x = ((i + 0.5) / bays - 0.5) * length
    f.box(0x58514b, x, 4.12, 0, 1.41, 0.12, 0.36, 0, false)
    f.box(mat.bulb, x, 4.04, 0, 1.26, 0.06, 0.28, 0, false)
    for (const side of [-1, 1]) f.box(0xc5ab94, x, 2, side * (r - 0.08), 0.23, 3.93, 0.17, 0, false)
  }
}
function garden(x, z, w, d, seed) {
  box(mat.grass, x, 0.035, z, w, 0.11, d)
  solid(x, z, w, d, 0, 0.52)
  for (const side of [-1, 1]) {
    box(mat.wall, x, 0.11, z + (side * d) / 2, w, 0.22, 0.22, 0xb5a597)
    box(mat.grass, x, 0.36, z + side * (d / 2 - 0.44), w - 0.18, 0.61, 0.79, 0x77914c)
    box(mat.wall, x + (side * w) / 2, 0.11, z, 0.22, 0.22, d, 0xb5a597)
    tree(x + side * w * 0.28, 0, z + side * 1.66, 6 + (seed % 4), side < 0 ? 4 : 1, seed, false)
  }
  // Share the hedge and flower instances across all seven beds.
  for (let i = 0; i < w; i++) {
    const u = x - w / 2 + i + 0.5
    for (const side of [-1, 1])
      orb(
        mat.grass,
        u,
        0.59,
        z + side * (d / 2 - 0.44),
        1.22,
        rnd(0.42, 0.72),
        0.91,
        0x73904c,
        0,
        0,
        0,
        false,
      )
    orb(mat.plain, u, 0.46, z - d / 2 + 1.53, 1.13, 0.85, 1.04, 0x5d8133, 0, 0, 0, false)
    for (const k of [-1, 1])
      orb(
        mat.plain,
        u + 0.23 * k,
        0.86,
        z - d / 2 + rnd(1.35, 1.75),
        0.23,
        0.21,
        0.24,
        seed % 2 ? 0xf8bd3e : 0xe34855,
        0,
        0,
        0,
        false,
      )
  }
  for (const side of [-1, 1]) tree(x + side * w * 0.34, 0, z + side * 3.6, 3.36, 3, -seed, false)
  bench(x - w / 2 - 1.04, 0, z, -1)
}
export function linkedCourts() {
  withSeed(3016, () => {
    const b = new Stone(masonry(), true, 0, (x, z) => ({ x, z }), true)
    for (const [id, number, tint] of [
      [16234424, '6/1', 0xffd1bf],
      [10790277, '6'],
      [16234425, '4', 0xffebcd],
    ]) {
      const plan = blocks[id]
      if (plan.wings) {
        for (const wing of plan.wings) edges(b, wing, (f) => groundFloor(f, plan.portals))
        edges(b, plan.outer, (f) => upper(f, tint, false))
        edges(b, plan.garden, (f) => upper(f, id === 16234424 ? 0xffc5b7 : 0xffddbd, true))
        horizontal(b, plan.outer, plan.garden, roof, 0x77736d, 37)
        for (const ring of plan.ceilings) horizontal(b, ring, null, slab, 0xa99785)
      }
      const badge = label('ԱԴՈՆՑ  ' + number, '#244665', '#ffefd4', 3)
      for (const portal of plan.portals) passage(b, portal, badge)
    }
    b.finish('Yeraz · connected courts')
    const gardens = [
      [76, 46, 23, 11],
      [106, 46, 13, 11],
      [84, 62, 13, 11],
      [106, 62, 13, 11],
      [309, 41, 15, 12],
      [309, 62, 15, 13],
      [337, 62, 20, 12],
    ]
    gardens.forEach((bed, i) => garden(...bed, i))
  })
}

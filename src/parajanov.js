// Paronyan 15/5, looking from the bend towards Hrazdan. One floor
// plate with radiused corners. The work fence is a separate, larger ring.
// The six negative levels are below the game's current terrain.
import { band, ledge, row } from './amiryanStone.js'
import { elevation } from './elevation.js'
const ink = 0x32343a,
  bronze = 0x997747,
  shell = 0xe7dfca,
  cement = 0xb4a999
const step = Math.PI / 2
// Clockwise in the local ground plane, with the roadside starting on +z.
// Matching vertices allow the curved rails, soffits and fascia to meet.
function contour(offset) {
  const corners = []
  const r = 2.8 + offset
  for (let j = 0; j < 4; j++) {
    const x = (j < 2 ? 1 : -1) * 10.9,
      z = j === 0 || j === 3 ? 9.55 : -9.55
    for (let k = 0; k <= 5; k++) {
      const a = step * (j + k / 5)
      corners.push([x + r * Math.sin(a), z + r * Math.cos(a)])
    }
  }
  return corners
}
function strip(f, a, b, low, high, tint, kind = 21, shade = 1) {
  const pt = (c, i, h) => [c[i][0], h, c[i][1]]
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length
    f.quad([pt(a, i, low), pt(a, j, low), pt(b, j, high), pt(b, i, high)], kind, tint, null, shade)
  }
}
function deck(f, rim, y, top) {
  for (let i = 0; i < rim.length; i++) {
    const [a, c] = rim[i],
      [b, d] = rim[(i + 1) % rim.length]
    const edge = [
      [a, y, c],
      [b, y, d],
      [0, y, 0],
      [0, y, 0],
    ]
    f.quad(top ? edge : edge.reverse(), 21, top ? 0x968d84 : 0x5c5350)
  }
}
// A printed violet hoarding, with a miniature elevation at the left,
// behind the panel fence. Both are read from a moving car.
function board(f, label) {
  const purple = 0x542d53
  for (let i = -2; i <= 2; i++) ledge(f, 4.25 * i, 4.9, -0.44, 0.24, 8.7, 0.27, ink)
  ledge(f, 0, 7.48, -0.22, 19.2, 5.625, 0.22, purple)
  for (const y of [4.67, 10.29]) band(f, 0, y, -0.178, 19.24, 0.072, shell)
  for (let i = 0; i < 18; i++) {
    const x = -7 + Math.cos(i * 0.22) * 0.16
    band(f, x, 5.107 + i * 0.254, -0.15, 2.99, 0.218, 0x797093)
    band(f, x, 5.224 + i * 0.254, -0.147, 3.13, 0.028, 0xe6c49c)
  }
  for (const s of [-1, 1]) band(f, -7 + s * 0.46, 7.28, -0.127, 0.06, 4.581, bronze)
  row(
    6,
    4.5,
    (x, i) => {
      f.panel(x, 5.19, 9.83, -0.149, 0.678, i % 2 ? 0xd19d57 : 0x9a5d38, 28.1)
      band(f, x, 5.65, -0.119, 0.04, 1.228, shell)
    },
    6.78,
  )
  f.sign(label('PARAJANOV', '#542d53', '#f6eacf', 6), -0.22, 8.475, -0.1, 6.85, 1.073)
  f.sign(label('C L U B   H O U S E', '#542d53', '#d6b996', 8), -0.22, 7.695, -0.1, 4.63, 0.516)
  f.sign(label('ՊԱՐՈՆՅԱՆ  15/5', '#542d53', '#f3d9b8', 8), -0.22, 6.07, -0.1, 6.037, 0.699)
  band(f, -0.22, 6.978, -0.09, 1.643, 0.049, shell)
}
export function clubHouse(b, q, screen, crane, label) {
  const { pts, roof, bottom, floors } = q
  const faces = pts.map((p, i) => {
    const next = pts[(i + 1) % pts.length]
    const f = b.edge([p.x, p.z], [next.x, next.z])
    screen(f, q, i === 0)
    return f
  })
  const road = faces[0],
    f = road.shift(-2, -20)
  const glass = contour(-0.8),
    lip = contour(0.38),
    rail = contour(0.33),
    cornice = contour(1.085)
  const slab = (roof - bottom) / floors
  const walls = [0, 1, 2, 3].map((i) => f.shift(0, 0, -i * step).shift(0, i % 2 ? 13.7 : 12.35))
  // The basement face steps down at the back of the parcel.
  strip(f, lip, lip, q.low - 0.7, bottom, 0xa1816a, 22)
  for (let i = 0; i < floors; i++) {
    const y = bottom + i * slab,
      next = y + slab
    const open = i < 2 || i >= floors - 4
    if (!open) {
      strip(f, glass, glass, y, next, 0x94a7bc, 28)
      strip(f, rail, rail, y, y + 0.83, 0x7f8a9b, 28)
      strip(f, rail, rail, y + 0.83, y + 0.883, ink)
      strip(f, glass, lip, next - 0.324, next - 0.324, 0x726959, 21, 0.55)
    } else {
      deck(f, lip, y, true)
      deck(f, lip, next - 0.324, false)
      strip(f, rail, rail, y + 1.02, y + 1.094, 0xb64e27)
    }
    strip(f, lip, lip, next - 0.324, next, open ? cement : shell)
    strip(f, lip, lip, next, next + 0.079, open ? 0x81786d : bronze)
    for (const [j, side] of walls.entries()) {
      const span = j % 2 ? 19.1 : 21.8
      const n = j % 2 ? 12 : 14
      if (open) {
        // Facing the exposed lift shaft through the perimeter columns.
        side.panel(0, y, next, j % 2 ? -8.985 : -7.635, 9.43, 0x726763, 22, 0.69)
        row(5, span * 1.16, (x) => ledge(side, x, y + slab * 0.5, -0.689, 0.445, slab, 0.551, cement))
        row(7, span, (x) => band(side, x, y + 0.58, 0.344, 0.068, 1.16, bronze))
        if (i === floors - 4 || i === 1)
          row(5, span, (x, k) => {
            if ((k + j + i) % 3 === 1) return
            side.panel(x, y + 0.038, next - 0.368, -0.664, span / 5 - 0.49, 0x97795e, 1)
          })
      } else {
        row(n, span, (x, k) => {
          band(side, x, y + 1.52, -0.782, k % 4 === 0 ? 0.175 : 0.071, 3.051, k % 4 === 0 ? bronze : ink)
          if (k % 2 === 0) band(side, x, y + 0.422, 0.347, 0.037, 0.844, ink)
        })
      }
    }
  }
  deck(f, lip, roof, true)
  strip(f, lip, cornice, roof + 0.062, roof + 0.41, shell)
  strip(f, cornice, cornice, roof + 0.41, roof + 0.69, cement)
  // Open roof pergola and a single mast over the working deck.
  for (const [j, side] of walls.entries()) {
    const span = j % 2 ? 19.76 : 22.48
    side.panel(0, roof + 0.04, roof + 2.024, -5.86, 12.1, 0x716764, 22)
    row(6, span * 1.2, (x) => band(side, x, roof + 1.86, -0.65, 0.16, 3.58, ink))
    ledge(side, 0, roof + 3.46, 0.46, span + 2.3, 0.2, 0.23, ink)
    row(19, span + 2.1, (x) => ledge(side, x, roof + 3.554, 0.67, 0.102, 0.21, 2.771, bronze))
  }
  for (const side of walls) {
    const [x, z] = side.point(0, 0.4)
    for (const s of [-1, 1]) side.panel(7 * s, elevation(x, z) - 0.3, bottom + 0.69, 0.43, 6, 0xa07b60, 1)
  }
  crane(road.shift(17.2, -17.65, -Math.PI * 0.93), roof + 19)
  board(road, label)
}

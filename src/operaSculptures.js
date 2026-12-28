import { mat, scene, box, orb, cyl, mesh, solid, paint, std, decal, shade, tree, warmUp, phone, TAU, label, beginProp, endThing } from './engine.js'
import { monuments } from './museumPlan.js'
import { figure, granite, plinth } from './sightcentreMonuments.js'
import { lawnGreen } from './cascadeGarden.js'
import { flowerBed } from './sightcentreSquare.js'
import { pavingMesh } from './sightcentrePaving.js'
import { courtBeds, forecourt, philharmonicCourt } from './sightcentrePlan.js'
import { tamanyanMonument } from './tamanyanMonument.js'
const pair = [-1, 1],
  metal = 0x514439
const signature = (name, y, z, w) => decal(label(name, '#56504b', '#e9d3ad', 9), 0, y, z, w, w / 9)
// A bench of brown boards on iron, looking along +z of its own turn.
function bench(x, z, turn = 0) {
  const at = (u, v) => [x + u * Math.cos(turn) + v * Math.sin(turn), z - u * Math.sin(turn) + v * Math.cos(turn)]
  const put = (color, u, y, v, w, h, d, lean = 0) => {
    const [a, b] = at(u, v)
    box(color, a, y, b, w, h, d, null, lean, turn)
  }
  beginProp()
  for (const s of pair) {
    put(metal, s * 0.84, 0.304, 0, 0.09, 0.608, 0.5)
    put(metal, s * 0.84, 0.72, -0.23, 0.08, 0.688, 0.1)
  }
  for (let i = 0; i < 5; i++) {
    put(0x84502f, 0, 0.554, -0.18 + 0.118 * i, 2.26, 0.065, 0.1)
    if (i < 3) put(0x794829, 0, 0.746 + 0.14 * i, -0.2, 2.26, 0.108, 0.05)
  }
  shade(x, 0.045, z, 2.6, 0.94, turn)
  endThing(x, z, 2.26, 0.56, 0, 1.08, 'bench', turn)
}
// Forecourt on the Moskovyan side of the Cascade. Keep the north-south
// promenade and the city plan accessible from both crossings.
// Plain grey slabs with a dark band along the walks, as around the real one.
function architectPlaza() {
  pavingMesh('Forecourt of the architect', forecourt())
  for (const side of pair) {
    for (let k = 0; k < 6; k++) {
      const x = side * (3.3 + 2.19 * k),
        z = 18.54
      cyl(0x514e4a, x, 0.13, z, 0.153, 0.24)
      cyl(0x383433, x, 0.451, z, 0.097, 0.756)
      cyl(0xffd086, x, 0.716, z, 0.102, 0.059)
      cyl(0x272a2b, x, 0.834, z, 0.114, 0.061)
    }
    for (let k = 0; k < 2; k++) bench(side * 13.47, 4.83 + 7.25 * k)
  }
}
function tamanyan() {
  architectPlaza()
  tamanyanMonument({ scene, mesh, solid, paint, std, shade, warmUp, phone })
}
// The low circular island is small enough to clear the nearest turning
// lanes. Only the stone plinth is a rigid collision object.
function frenchIsland() {
  cyl(0x797572, 0, 0.088, 0, 5.44, 0.182)
  cyl(mat.flowerBed, 0, 0.175, 0, 5.13, 0.086, 0, 0, 0, 0x564436)
  cyl(mat.grass, 0, 0.224, 0, 3.66, 0.062, 0, 0, 0, lawnGreen)
  for (let i = 0; i < 52; i++) {
    const a = (TAU * i) / 52,
      s = Math.sin(a),
      c = Math.cos(a)
    box(i % 4 ? 0xa8a5a0 : 0x989794, s * 5.25, 0.154, c * 5.25, 0.618, 0.266, 0.33, null, 0, a)
    box(mat.flowerBed, s * 4.4, 0.25, c * 4.4, 0.579, 0.09, 1.3, 0x3f3226, 0, a)
    if (i % 13 === 0) {
      box(metal, s * 3.3, 0.385, c * 3.3, 0.266, 0.309, 0.244, null, 0, a)
      box(0xffefcb, s * 3.191, 0.433, c * 3.191, 0.214, 0.119, 0.112, null, 0, a)
    }
  }
  // Four rows of petunias follow the kerb.
  const beds = Array.from({ length: 20 }, (_, i) => [0, (i + 0.5) * 1.38, 1.36, 1.68])
  flowerBed(beds, (x, z) => ({ x: (4.4 + x) * Math.sin(z / 4.4), y: 0.27, z: (4.4 + x) * Math.cos(z / 4.4) }), 0.34, 0.31)
  for (let j = 0; j < 2; j++) {
    const x = (j ? 1 : -1) * 2.47
    cyl(0x525350, x, 3.25, 0.16, 0.042, 6.45)
    orb(0xc6b378, x, 6.48, 0.16, 0.117)
    for (let u = 0; u < 12; u++)
      for (let v = 0; v < 6; v++) {
        const color = j
          ? [0x283e85, 0xfffbef, 0xcc3340][Math.floor(u / 4)]
          : [0xce283c, 0x153ea4, 0xff9d31][Math.floor(v / 2)]
        box(
          color,
          x + 0.073 + u * 0.132,
          6.315 - v * 0.16 - 0.011 * u + 0.054 * Math.sin(u * 0.73),
          0.16 + 0.077 * Math.sin(u * 0.82),
          0.151,
          0.174,
          0.048,
          null,
          0,
          -0.41 * Math.cos(u * 0.82),
        )
      }
  }
}
// Rodin's painter stands life size and a little more, so that he can be read
// from the pavements around the crossing.
function bastien() {
  frenchIsland()
  const stone = granite(0xbdb8ae, 1)
  const top = plinth([[stone, 0.2, 2.25, 2.25], [granite(0xc6c1b7, 2), 1.36, 1.66, 1.72], [stone, 0.13, 1.82, 1.88]], 0, 0.17, 0)
  signature('JULES  BASTIEN-LEPAGE', 1.16, 0.875, 1.36)
  figure('bastien', 0, top, 0, { scale: 1.34, title: 'Jules Bastien-Lepage' })
}
function writer() {
  cyl(0x8f8b85, 0, 0.091, 0, 3.367, 0.184)
  const top = plinth([[granite(0x79766e, 1), 0.2, 2.9, 2.7]], 0, 0.18, 0)
  figure('saroyan', 0, top, 0, { scale: 1.95, title: 'Վիլյամ Սարոյան' })
}
// Khachaturian in bronze in his armchair, Saryan in white marble.
function seated(artist) {
  const steps = granite(artist ? 0xb5b1a8 : 0x8f8c86, 1), base = artist ? 0.856 : 1.124
  plinth([0, 1, 2].map((j) => [steps, 0.124, (artist ? 6.66 : 8.7) - j * 0.46, ((artist ? 6.66 : 8.7) - j * 0.46) * 0.654]), 0, 0, 0.17)
  const body = artist ? granite(0xd9d6cd, 1) : granite(0x55534f, 1, true)
  box(body, 0, 0.37 + (base - 0.37) / 2, 0.061, artist ? 3.71 : 5.79, base - 0.37, artist ? 2.95 : 3.66)
  if (!artist) decal(label('ԱՐԱՄ  ԽԱՉԱՏՐՅԱՆ', '#0000', '#d8c08e', 9), 0, 0.77, 1.9, 3.4, 0.377)
  if (!artist) {
    pavingMesh('Court of the Philharmonic Hall', philharmonicCourt())
    flowerBed(courtBeds, (x, z) => ({ x, y: 0.12, z }), 0.4, 0.33)
    for (const s of pair)
      for (const a of [0.62, 1.12]) {
        const x = s * 14.3 * Math.cos(a), z = 2.2 + 14.3 * Math.sin(a), turn = Math.atan2(-x, 2.2 - z)
        bench(x, z, turn)
        solid(x, z, 2.2, 1.4, 0, 0.6)
      }
    // Young limes and spruces close the view to the avenue on both sides. None on the asphalt:
    // Mashtots and Sayat-Nova Avenue pass close behind the last ones.
    for (const [x, z, h, kind] of [[-17.5, 6, 7.5, 0], [17.8, 7, 8, 1], [-15.4, 14.6, 7, 1], [15.2, 15.2, 7.4, 0], [-9, 20.4, 6.6, 0], [9.4, 20.8, 7, 1], [-24, 11, 9, 0], [23.9, 12, 8.6, 0], [-19, 17.7, 8.4, 1], [18, 19.4, 9, 0], [-28, 2, 8, 1], [28.4, 3, 8.4, 1]])
      tree(x, 0, z, h, kind, h * 3, true)
  }
  figure(artist ? 'saryan' : 'khachaturian', 0, base - 0.01, artist ? -0.35 : -0.4, { scale: artist ? 2.5 : 2.62, title: artist ? 'Մարտիրոս Սարյան' : 'Արամ Խաչատրյան' })
}
export function operaSculptures(build) {
  const draw = {
    tam: tamanyan,
    rodin: bastien,
    saroyan: writer,
    aram: () => seated(false),
    saryan: () => seated(true),
  }
  const groups = monuments.map((q) => build(q.site, q.hy, draw[q.key]))
  return (p) => {
    for (const g of groups) g.visible = Math.hypot(p.x - g.position.x, p.z - g.position.z) < 368
  }
}

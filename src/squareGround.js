import { inShahumyan } from './shahumyanPlan.js'
import { centre, angle, cityPoint } from './republicPlan.js'
import { box, cyl, PI, shade, tree, orb, beginProp, endThing, planted } from './engine.js'
import { streets } from './streets.js'
import { keys } from './groundCover.js'
import { kinds as plants } from './treeShapes.js'
import { globe, hearts, lamp, republicFloor } from './sightcentreSquare.js'
import { carpet, clippedRows, lawns, terrace } from './sightcentrePlan.js'
export { lamp }

function axes(c) {
  c.save()
  c.translate(centre.x, centre.z)
  c.rotate(angle)
}
function rect(c, color, x, z, w, h) {
  c.fillStyle = color
  c.fillRect(x - w / 2, z - h / 2, w, h)
}
function line(c, color, w) {
  c.strokeStyle = color
  c.lineWidth = w
  c.stroke()
}
// The street centres describe the traffic lanes. Widen the paved aprons
// between the five mouths of the square to match the aerial view. The colour
// stands for slabs of grey basalt. The floor of the terrace with its bands of
// pale stone, the carpet and all paint on the asphalt are drawn by
// sightcentrePlan.js; this picture only shows through around them.
export function underlay(c) {
  axes(c)
  c.fillStyle = slab
  c.beginPath()
  c.roundRect(-114, -68, 232, 131, 51)
  c.fill()
  rect(c, slab, 6, -92, 99, 93)
  c.restore()
}
const slab = '#96928c'
function shape(c, color, ring) {
  c.beginPath()
  for (const [x, z] of ring) c.lineTo(x, z)
  c.closePath()
  c.fillStyle = color
  c.fill()
}
// Flared connections between the oval and both arms of each avenue.
// Keep the same asphalt colour and centreline positions as the street tiles.
function carriageway(c) {
  c.fillStyle = '#686b72'
  c.beginPath()
  c.moveTo(-48, -69)
  c.quadraticCurveTo(-48, -48, -39, -48)
  c.lineTo(38, -48)
  c.quadraticCurveTo(45, -48, 44, -67)
  c.lineTo(64, -67)
  c.bezierCurveTo(60, -34, 65, -4, 96, 1.5)
  c.lineTo(97, 21)
  c.bezierCurveTo(62, 21, 50, 28, 40, 59)
  c.lineTo(32, 57)
  c.quadraticCurveTo(37, 41, 25, 41)
  c.lineTo(-21, 41)
  c.quadraticCurveTo(-29, 41, -30, 56)
  c.lineTo(-39, 56)
  c.bezierCurveTo(-39, 41, -52, 32, -94, 19.5)
  c.lineTo(-94, 0.1)
  c.bezierCurveTo(-74, -9, -57, -25, -60, -68)
  c.closePath()
  c.fill()
  c.beginPath()
  c.roundRect(-75, -39, 150, 77, 34)
  c.fill()
  // Curbed gardens between the short service lanes and the oval.
  for (const ring of [
    [
      [-86, -14],
      [-83, -26],
      [-76, -35],
      [-67, -38],
      [-64, -36],
      [-78, -17],
      [-84, -11],
    ],
    [
      [67, -34],
      [71, -35],
      [81, -23],
      [80, -19],
      [73, -16],
      [68, -25],
    ],
    [
      [-25, 47],
      [27, 47],
      [22, 62],
      [-28, 62],
    ],
  ]) {
    c.lineJoin = 'round'
    c.beginPath()
    for (const [x, z] of ring) c.lineTo(x, z)
    c.closePath()
    line(c, '#514e4c', 1.3)
    line(c, '#e8d6bd', 0.97)
    c.fillStyle = keys.lawn
    c.fill()
  }
}
export function plaza(c) {
  axes(c)
  carriageway(c)
  shape(c, slab, terrace)
  for (const { ring } of lawns) shape(c, keys.lawn, ring)
  shape(c, slab, carpet())
  c.restore()
}
function bench(x, z, ry) {
  const p = cityPoint(x, z),
    a = -angle - ry
  function seat(m, y, d, w, h, l, v = 0) {
    box(m, p.x + Math.sin(a) * d, y, p.z + Math.cos(a) * d, w, h, l, null, v, a)
  }
  beginProp()
  for (let i = 0; i < 5; i++) seat(i % 2 ? 0x935539 : 0xb87a4b, 0.48, -0.22 + i * 0.105, 2.24, 0.065, 0.094)
  for (let i = 0; i < 3; i++) seat(0x985c38, 0.65 + i * 0.123, -0.24 - i * 0.02, 2.24, 0.103, 0.05, -0.18)
  for (const k of [-1, 1]) {
    const X = p.x + Math.cos(a) * 0.91 * k,
      Z = p.z - Math.sin(a) * 0.91 * k
    box(0x343434, X, 0.235, Z, 0.09, 0.46, 0.46, null, 0, a)
    box(0x353535, X, 0.61, Z, 0.071, 0.065, 0.5, null, 0, a)
    box(0x393938, X - 0.27 * Math.sin(a), 0.666, Z - 0.27 * Math.cos(a), 0.072, 0.61, 0.086, null, 0, a)
    shade(X, 0.009, Z, 0.36, 0.78, a)
  }
  shade(p.x, 0.007, p.z, 2.75, 1.18, a)
  endThing(p.x, p.z, 2.24, 0.56, 0, 0.97, 'bench', a)
}
// A box of oak boards with a clipped bush.
function planter(x, z) {
  const p = cityPoint(x, z)
  beginProp()
  shade(p.x, 0.007, p.z, 1.64, 1.64)
  box(0x4a3626, p.x, 0.36, p.z, 0.66, 0.6, 0.66, null, 0, -angle)
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2 - angle
    for (let k = -2; k <= 2; k++)
      box(k % 2 ? 0x8a6440 : 0x9c734a, p.x + Math.sin(a) * 0.35 + Math.cos(a) * k * 0.148, 0.38, p.z + Math.cos(a) * 0.35 - Math.sin(a) * k * 0.148, 0.136, 0.7, 0.04, null, 0, a)
  }
  box(0x3a2c22, p.x, 0.69, p.z, 0.64, 0.05, 0.64, null, 0, -angle)
  const pot = endThing(p.x, p.z, 0.74, 0.74, 0, 0.73, 'tub', -angle)
  tree(p.x, 0.66, p.z, 1.15, plants.bush, x, false)
  // The bush goes where the box goes.
  pot.bush = planted.at(-1)
}
function signals(x, z, a) {
  const p = cityPoint(x, z)
  cyl(0x393939, p.x, 1.81, p.z, 0.063, 3.62)
  box(0x242422, p.x, 3.26, p.z, 0.42, 1.22, 0.37, null, 0, a)
  for (let j = 0; j < 3; j++) {
    const [X, Z] = [p.x + 0.201 * Math.sin(a), p.z + 0.201 * Math.cos(a)]
    const active = Math.abs(x) > 80 ? 0 : 2
    orb(
      j === active ? (j === 0 ? 0xff392f : 0x31f493) : 0x302f30,
      X,
      3.629 - j * 0.37,
      Z,
      0.289,
      0.289,
      0.097,
      0,
      a,
    )
    box(0x262625, X, 3.799 - j * 0.37, Z, 0.37, 0.047, 0.36, null, 0, a)
  }
}
export function ornaments() {
  republicFloor()
  for (const x of [-30, 46]) {
    for (const z of [-86, -104, -122]) lamp(x, z)
    for (const z of [-95, -113]) bench(x, z, x < 0 ? -PI / 2 : PI / 2)
  }
  for (const x of [-22, -13, 28, 41]) {
    lamp(x, -53)
    planter(x, -78)
    bench(x, -56, PI)
  }
  for (const x of [-20, -8, 24, 36]) planter(x, -84)
  for (const [x, z] of [
    [-71, -29],
    [-90, -4],
    [-63, 51],
    [61, 51],
    [96, -23],
    [69, -52],
    [-36, -130],
    [47, -131],
  ])
    lamp(x, z)
  for (const [x, z, a] of [
    [-47, -64, PI],
    [44, -63, PI],
    [-86, 22, PI / 2],
    [84, -8, -PI / 2],
    [-44, 63, 0],
    [30, 58, 0],
  ])
    signals(x, z, a - angle)
  const balls = []
  // Street trees follow each arcade and the planted median. Let the
  // crowns spread beyond their grates, leaving the shop windows visible.
  for (const [x, z] of [
    ...clippedRows(),
    [-81, -23],
    [-72, -33],
    [72, -26],
    [25, 53],
    [-22, 52],
    [-13, 53],
    [15, 53],
    [-36, 72],
    [7, 83],
    [-11, 88],
    [19, 69],
    [-11, 71],
    [-47.6, -96],
    [-47.8, -105],
    [-48, -114],
    [-48.2, -123],
    [50.4, -98],
    [51.2, -107],
    [52, -116],
    [52.8, -125],
  ]) {
    const p = cityPoint(x, z)
    const nearest = streets.nearest(p.x, p.z)
    if (inShahumyan(p) || nearest.d < nearest.edge.street.w * 0.5 + 0.9 || streets.solid(p.x, p.z)) continue
    // Balls on short stems before the arcades, free crowns towards the park.
    const free = z > 45 && Math.abs(x) < 40
    const h = free ? 6.4 + Math.sin(x * z) * 0.6 : 3.8 + Math.sin(x * z) * 0.25
    tree(p.x, 0, p.z, h, free ? plants.maple : globe, x)
    if (!free) balls.push({ x: p.x, y: 0, z: p.z, h, tree: planted.at(-1) })
    cyl(0x544c44, p.x, 0.028, p.z, 0.917, 0.056)
    cyl(0x3d3834, p.x, 0.06, p.z, 0.72, 0.032)
  }
  hearts(balls)
  for (const x of [-25, -10, 9, 24]) lamp(x, 44)
  for (const x of [-17, -4, 4, 17]) bench(x, 44, PI)
  for (const [x, z] of [
    [-49, 52],
    [-71, 49],
    [56, 59],
    [81, 48],
    [-103, -22],
    [101, -28],
    [69, -65],
    [69, -80],
  ])
    planter(x, z)
}

import { LOD, ShapeUtils, Vector2 } from 'three'
import { elevation } from './elevation.js'
import { Stone, masonry } from './stonework.js'
import { orb, label, mat, scene } from './engine.js'
import { clubHouse } from './parajanov.js'
import { khanjyanTower } from './khanjyanTower.js'
import { khanjyan, projects } from './kentronWorksPlan.js'

const steel = 0x373737,
  gold = 0xad884a
const world = (x, z) => ({ x, z })
// Bake the window bays, floor slabs and rooftop into one mesh per building.
// The construction sites have no per-frame update.
function cap(b, pts, y, tint) {
  const f = b.frame(pts[0].x, pts[0].z)
  const vertices = pts.map((p) => new Vector2(p.x - f.x, p.z - f.z))
  for (const triangle of ShapeUtils.triangulateShape(vertices, [])) {
    const [a, c, d] = triangle.map((i) => [vertices[i].x, y, vertices[i].y])
    f.quad([a, c, d, d], 21, tint)
  }
}
function screen(f, work, atGate) {
  const n = Math.ceil(f.width / 2.7),
    span = f.width / n
  const green = work.stage === 'glazing'
  for (let j = 0; j < n; j++) {
    const x = span * (j + 0.5) - f.width * 0.5
    const [a, z] = f.point(x, 0)
    const y = elevation(a, z)
    const paint = green ? 0x1b5853 : 0xc5b896
    f.panel(x, y - 1.1, y + 2.29, 0.06, span + 0.016, paint, 21)
    f.panel(x, y - 1.1, y + 2.29, 0.078, 0.069, steel, 21)
    for (let r = -5; r <= 5; r++)
      f.panel(x + (span * r) / 11, y - 0.71, y + 2.26, 0.085, 0.019, green ? 0x426b5e : 0x8d856d, 21)
    f.panel(x, y + 2.26, y + 2.33, 0.092, span + 0.01, 0x494337, 21)
    if (atGate && j === Math.floor(n / 2)) {
      f.box(0x453a2c, x, y + 1.39, 0.129, 2.36, 0.935, 0.064)
      f.sign(label('ՇԻՆՀՐԱՊԱՐԱԿ', '#e3b040', '#30261b', 4), x, y + 1.536, 0.17, 2.24, 0.487)
      f.sign(label('ՄՈՒՏՔՆ ԱՐԳԵԼՎՈՒՄ Է', '#41392e', '#fff0d5', 7), x, y + 1.115, 0.17, 2.26, 0.291)
    }
  }
}
function tower(b, q) {
  const { pts, stage, roof, bottom, floors } = q
  const complete = stage === 'occupied'
  const color = q.id === 1204821789 ? 0xb4a386 : q.id === 1204817140 ? 0xcdaf87 : 0xe5d7bb
  for (let j = 0; j < pts.length; j++) {
    const a = pts[j],
      c = pts[(j + 1) % pts.length]
    const f = b.edge([a.x, a.z], [c.x, c.z]),
      w = f.width
    const count = Math.max(1, Math.round(w / 4.56)),
      bay = w / count
    f.panel(0, q.low - 1.2, bottom + 0.05, -0.04, w + 0.014, 0x938476, 22)
    // A stepped plinth follows the rising road. Continue the front piers to
    // the footpath and recess individual glazed entrances between them.
    for (let k = 0; k < count; k++) {
      const x = (k + 0.5) * bay - w * 0.5,
        [u, v] = f.point(x, 0),
        grade = elevation(u, v)
      if (bottom - grade > 1.55) {
        f.panel(x, grade - 0.22, bottom - 0.14, 0.033, bay - 0.38, 0x665c52, k % 3 === 0 ? 14 : 28)
        f.panel(x - bay * 0.5 + 0.16, grade - 0.6, bottom, 0.13, 0.385, 0xb2a292, 1)
        f.panel(x, bottom - 0.21, bottom + 0.04, 0.16, bay, 0x827366, 21)
      }
    }
    f.panel(0, bottom, roof, -0.06, w + 0.016, 0x59626a, 21)
    f.panel(0, roof - 0.06, roof + 0.705, 0.052, w + 0.096, color, 1)
    f.panel(0, roof + 0.66, roof + 0.8, 0.08, w + 0.176, 0x564f43, 21)
    for (let k = 0; k < count; k++) {
      const x = bay * (k + 0.5) - w * 0.5
      const pier = k === 0 ? 0.776 : 0.49
      f.panel(x - bay * 0.5 + pier * 0.5, bottom, roof, 0.12, pier, color, 1, 0.88)
      if (j % 5 === 3 && k === 0 && count > 1) {
        f.panel(x, bottom, roof, 0.042, bay, color, 1)
        continue
      }
      for (let i = 0; i < floors; i++) {
        const y = bottom + i * 3.333,
          glint = (i + k * 3 + j * 7) % 5
        if (i < 2 && !complete) {
          f.panel(x, y + 2.98, y + 3.333, 0.022, bay, 0x8d8273, 22)
          f.panel(x, y + 0.08, y + 3, -0.013, bay - 0.51, 0x464546, 21)
          f.panel(x - bay * 0.5 + 0.24, y, y + 3.33, 0.16, 0.53, 0xc5b495, 1)
          f.panel(x, y + 3.11, y + 3.29, 0.14, bay, 0xaca08f, 21)
          if ((k + j) % 2) f.panel(x, y + 0.98, y + 1.041, 0.019, bay - 0.54, 0xb1562c, 21)
          continue
        }
        f.panel(x, y + 2.777, y + 3.335, 0.018, bay, glint === 3 ? 0xb6955c : gold, 21, 0.86)
        const glass = bay - pier - 0.084
        f.panel(
          x + pier * 0.5,
          y + 0.051,
          y + 2.788,
          0.006,
          glass,
          [0x798b9b, 0x8998a5, 0x8095ac, 0x9faeb8, 0x7a8996][glint],
          complete || glint === 1 ? 28.1 : 28,
        )
        for (const r of [-1, 0, 1]) {
          f.panel(x + pier * 0.5 + r * glass * 0.307, y, y + 2.8, 0.034, 0.064, steel, 21)
          f.panel(x + pier * 0.5 + r * glass * 0.307, y + 2.8, y + 3.333, 0.037, 0.039, 0x775732, 21)
        }
      }
    }
    if (!complete) screen(f, q, false)
  }
  cap(b, pts, roof + 0.062, 0x706960)
}
function construction(b, q) {
  const { pts, floors, roof, bottom, stage } = q
  const dig = stage === 'foundation'
  let longest = 0
  const faces = pts.map((p, i) => {
    const c = pts[(i + 1) % pts.length],
      f = b.edge([p.x, p.z], [c.x, c.z])
    longest = Math.max(longest, f.width)
    return f
  })
  for (const [j, f] of faces.entries()) {
    screen(f, q, f.width === longest || j === 0)
    const n = Math.ceil(f.width / 4.66),
      width = f.width / n
    if (dig) continue
    for (let k = 0; k < n; k++) {
      const x = (k + 0.5) * width - f.width * 0.5
      f.box(0x94897c, x - width * 0.5, roof * 0.5, -0.26, 0.462, roof + 0.38, 0.539)
      for (let i = 0; i < floors; i++) {
        const h = bottom + (i + 1) * 3.333
        f.panel(x, h - 0.36, h, 0.017, width + 0.01, 0xb3a391, 22)
        f.panel(x, h + 0.91, h + 0.967, 0.048, width + 0.01, 0x9c4726, 21)
        f.panel(x - width * 0.47, h, h + 1.047, 0.056, 0.048, 0x753a26, 21)
        if (i < floors - 2 && (i * 3 + k + j) % 4 !== 1)
          f.panel(x, h - 3.3, h - 0.37, -0.46, width - 0.42, 0xcd915e, 0, 0.62)
      }
      for (let r = 0; r < 3; r++)
        f.box(0x734431, x - width * 0.5 + r * 0.099, roof + 0.91, -0.23, 0.025, 1.87, 0.024)
    }
  }
  if (!dig) for (let i = 1; i <= floors; i++) cap(b, pts, bottom + i * 3.333, 0x918270)
  const f = faces[0],
    m = f.width * 0.5
  if (!dig) f.box(0x6e6966, 0, roof * 0.53, -5, 6.17, roof * 1.06, 4.7)
  for (let j = 0; j < 9; j++) {
    const x = (j - 4) * m * 0.165
    const [a, z] = f.point(x, -3.62)
    const y = dig ? elevation(a, z) : roof
    if (dig) {
      orb(0x916d49, a, y + 0.712, z, 3.97, 2.42 + (j % 3), 4.98, null, 0.19, j, 0.14)
      for (let k = 0; k < 4; k++) f.box(0x80492e, x + k * 0.16, y + 1.99, -2.09, 0.045, 3.81, 0.05)
    } else if (j % 2) {
      for (let i = 0; i < 3; i++)
        f.box(i % 2 ? 0xa67741 : 0x926331, x, y + 0.086 + i * 0.155, -2.23, 1.84, 0.114, 1.07)
    }
  }
  if (q.id === 1350404429 || q.id === 1559424373) crane(f, roof + 12)
  if (dig) {
    const u = -6.15,
      d = -7.16,
      [a, z] = f.point(u, d),
      y = elevation(a, z) + 0.194
    f.box(0x756451, u, y - 0.41, d, 5.46, 0.865, 3.75)
    // Excavator at rest, its boom and bucket visible from the lane.
    for (const k of [-1, 1]) f.box(steel, u, y + 0.386, d + k * 0.94, 4.455, 0.789, 0.731)
    f.box(0xca8819, u, y + 1.246, d, 4.39, 0.958, 2.79)
    f.box(0x283235, u + 0.69, y + 2.636, d + 0.468, 1.72, 1.934, 1.437)
    f.box(0xd3981b, u + 0.69, y + 3.613, d + 0.468, 1.83, 0.145, 1.573)
    f.box(0x4e6872, u + 0.72, y + 2.75, d + 1.194, 1.32, 1.331, 0.058)
    for (let i = 0; i < 5; i++) f.box(steel, u - 1.924 + i * 0.202, y + 1.212, d + 1.399, 0.085, 0.6, 0.038)
    f.box(0xdb961f, u + 3.93, y + 4.16, d - 0.53, 7, 0.575, 0.652, 0.862)
    f.box(0xcb8a1b, u + 7.16, y + 4.12, d - 0.53, 5.83, 0.48, 0.562, -1.211)
    f.box(steel, u + 7.997, y + 1.112, d - 0.53, 1.688, 1.142, 1.38, 0.35)
  }
}
function crane(f, y) {
  const mast = f.shift(0, -6.78),
    yellow = 0xc18a2a
  for (let k of [-1, 1]) for (let h of [-1, 1]) mast.box(yellow, k * 0.64, y / 2, h * 0.64, 0.126, y, 0.126)
  for (let i = 0; i < Math.floor(y / 1.35); i++)
    for (const k of [-1, 1])
      mast.box(yellow, 0, i * 1.35 + 0.67, k * 0.64, 1.88, 0.083, 0.084, i % 2 ? 0.812 : -0.812)
  for (let k of [-1, 1]) {
    mast.box(yellow, 9, y - 4 + k * 0.57, 0, 36, 0.128, 0.13)
    mast.box(
      steel,
      k * (k > 0 ? 10 : 4),
      y - 1.73,
      0,
      k > 0 ? 20.36 : 8.69,
      0.051,
      0.058,
      k > 0 ? -0.175 : 0.413,
    )
  }
  for (let i = -6; i < 18; i++)
    mast.box(yellow, i * 1.5 + 0.75, y - 4, 0, 1.91, 0.076, 0.087, i % 2 ? 0.661 : -0.661)
  mast.box(0x847767, -7.5, y - 4.91, 0, 3.3, 1.66, 1.77)
  mast.box(0x253644, 1.41, y - 5.19, 0, 1.78, 2.11, 1.54)
  mast.box(steel, 19, y - 8.153, 0, 0.052, 8.33, 0.042)
  mast.box(yellow, 19, y - 12.36, 0, 0.529, 0.764, 0.43)
  mast.box(mat.bulb, 0, y, 0.52, 0.193, 0.172, 0.174)
}
export function buildKentronWorks() {
  const material = masonry()
  for (const q of projects) {
    const b = new Stone(material, false, 0, world)
    if (q.stage === 'parajanov') clubHouse(b,q,screen,crane,label)
    else if (q.stage === 'structure' || q.stage === 'foundation') construction(b, q)
    else tower(b, q)
    b.finish('Kentron · ' + q.id)
  }
  khanjyanHouse(material)
}
// The tower at Khanjyan 9/3 shows over the roofs from far away. Past 170 m the
// joints, thin frames and doors are under a pixel, so a plain model takes over.
function khanjyanHouse(material) {
  const { x, z } = khanjyan.site.origin
  const lod = new LOD()
  lod.name = 'Kentron · ' + khanjyan.id
  lod.position.set(x, 0, z)
  for (const [fine, distance] of [
    [true, 0],
    [false, 170],
  ]) {
    const b = new Stone(material, false, 0, world)
    khanjyanTower(b, khanjyan, fine)
    const part = b.finish(lod.name + (fine ? '' : ' far'))
    // The stone shader reads world coordinates from the vertices.
    part.position.set(-x, 0, -z)
    lod.addLevel(part, distance, 0.06)
  }
  scene.add(lod)
}

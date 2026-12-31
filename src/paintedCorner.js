import { buildingParts } from './cityRecords.js'
import { box, cyl, orb, decal, paint, std, PI } from './engine.js'
import { elevation } from './elevation.js'
import { streets } from './streets.js'

// Original artwork. The three changes in direction on this short wall
// carry a poppy field, a flock over the roofs and a tiled sun around the bend.
function fresco(bay) {
  const map = paint(bay === 3 ? 1024 : 512, 704, (c, w, h) => {
    c.scale(w / 384, h / 384)
    c.fillStyle = bay === 6 ? '#1088a0' : bay === 4 ? '#ea572e' : '#efe8cf'
    c.fillRect(0, 0, 384, 384)
    function fill(color, d) {
      c.fillStyle = color
      c.fill(new Path2D(d))
    }
    const blue = '#1a4466',
      vermilion = '#dc3624',
      gold = '#f1a325',
      sea = '#188b91'
    function bird(x, y, s, d) {
      c.save()
      c.translate(x, y)
      c.rotate(d)
      c.scale(s * (bay === 3 ? 0.66 : 1), s)
      fill(
        blue,
        'M-69 -98 Q-11 -78 11 -27 L32 -23 L41 -14 L66 -12 L48 -4 Q39 7 13 11 Q-17 64 -72 72 Q-30 45 -24 7 L-48 2 L-105 13 L-60 -10 L-104 -38 L-43 -19 L-21 -23 Q-25 -56 -69 -98',
      )
      fill('#fef3cf', 'M-46 -9 Q7 -6 34 -15 L28 -1 Q-2 10 -46 -9')
      fill(vermilion, 'M18 -6 L40 -11 L36 -2 L21 3')
      fill(gold, 'M-60 -82 L-32 -55 L-22 -37 Z')
      c.restore()
    }
    if (bay === 3 || bay === 5) {
      const wall = bay === 3
      c.beginPath()
      c.fillStyle = gold
      c.ellipse(wall ? 132 : 258, 113, wall ? 56 : 79, 83, 0, 0, PI * 2)
      c.fill()
      fill(sea, 'M0 326 L100 203 L148 249 L239 155 L334 247 L384 220 V384 H0Z')
      fill('#fbefed', 'M178 219 L238 150 L312 225 L258 195 L248 214 L231 191Z')
      fill(blue, 'M0 376 L54 309 L83 335 L204 246 L306 298 L381 266 V384 H0Z')
      if (wall) {
        for (let j = 0; j < 7; j++) {
          const x = j * 61,
            y = 317 + 30 * Math.sin(j * 2)
          c.fillStyle = j % 2 ? '#e59d63' : '#edad86'
          c.fillRect(x, y, 59, 88)
          fill(vermilion, 'M' + (x - 7) + ' ' + y + 'l34 -31 38 31Z')
          c.fillStyle = blue
          for (let i = 0; i < 3; i++) c.fillRect(x + 9 + 16 * i, y + 13, 8, 21)
        }
      } else {
        for (let j = 0; j < 6; j++) {
          const x = 17 + j * 69,
            y = 299 + 44 * Math.sin(j * 2)
          c.save()
          c.translate(x, y)
          c.fillStyle = '#416051'
          c.fillRect(-3, 0, 6, 157)
          fill(vermilion, 'M0 33 Q-42 10 -28 -27 L-12 -15 L0 -38 L14 -16 L32 -31 Q31 28 0 33')
          fill(gold, 'M0 24 L-14 -4 L0 4 L14 -9Z')
          c.restore()
        }
      }
      bird(wall ? 172 : 180, 130, 1.22, -0.31)
      bird(wall ? 292 : 318, 64, 0.62, -0.43)
      bird(wall ? 72 : 67, 203, 0.58, -0.1)
    } else {
      for (let i = 0; i < 4; i++) {
        c.save()
        c.translate(192, 52 + i * 92)
        for (let j = 0; j < 8; j++) {
          c.rotate(PI / 4)
          fill(j % 2 ? gold : '#ffead3', 'M0 0 L-12 -20 L0 -45 L12 -20Z')
        }
        c.restore()
      }
    }
    let n = 7302
    const rand = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296
    c.globalCompositeOperation = 'destination-out'
    for (let i = 0; i < 4308; i++) c.fillRect(rand() * 384, rand() * 384, rand() * 2.02, rand() * 2)
    for (let i = 0; i < 275; i++) c.fillRect(rand() * 384, rand() < 0.5 ? 0 : 369, rand() * 5.64, rand() * 21)
  })
  return std(0xffffff, { map, alphaTest: 0.43 })
}
export function paintedCorner(site, base) {
  const pts = buildingParts(streets, 991664993)[0]?.pts
  if (!pts) return
  for (let j = 3; j <= 6; j++) {
    const a = pts[j],
      d = pts[j + 1],
      w = Math.hypot(a.x - d.x, a.z - d.z)
    const u = (d.x - a.x) / w,
      v = (d.z - a.z) / w
    const yaw = -Math.atan2(v, u)
    const at = (x, z) => site.local((a.x + d.x) * 0.5 + x * u - z * v, (a.z + d.z) * 0.5 + x * v + z * u)
    const h = elevation(a.x, a.z) - base
    const p = at(0, 0.045)
    decal(fresco(j), p.x, h + 2.04, p.z, w + 0.042, 3.12, yaw)
    const e = at(0, 0.224)
    box(0x6e6861, e.x, h + 4.11, e.z, w + 0.318, 0.096, 0.61, null, 0, yaw)
    for (let i = 0; i < w / 0.141; i++) {
      const r = at(-w * 0.5 + 0.141 * i, 0.225)
      box(0x9a9181, r.x, h + 4.17, r.z, 0.064, 0.053, 0.65, null, 0, yaw)
    }
  }
  // Stay tight to the wall to leave the narrow traffic lane clear.
  const pole = site.local(pts[4].x, pts[4].z - 0.084)
  const y = elevation(pts[4].x, pts[4].z) - base
  cyl(0x594232, pole.x, y + 2.988, pole.z, 0.081, 6.08)
  box(0x49302a, pole.x, y + 5.61, pole.z, 1.16, 0.09, 0.116)
  for (let i = -1; i <= 1; i++) {
    const dx = -9.8,
      dz = -5.19,
      dy = 0.76 + i * 0.12
    const a = Math.atan2(-dz, dx),
      length = Math.hypot(dx, dz)
    cyl(0xbbbdaf, pole.x + i * 0.44, y + 5.729, pole.z, 0.054, 0.143)
    for (let j = 0; j < 10; j++) {
      const t = (j + 0.5) / 10,
        sag = 0.88 - i * 0.15
      const slope = (dy - 4 * sag * (1 - 2 * t)) / length
      box(
        0x342e2b,
        pole.x + dx * t + i * 0.44,
        y + 5.74 + dy * t - 4 * sag * t * (1 - t),
        pole.z + t * dz,
        length * 0.101 * Math.hypot(1, slope),
        0.024,
        0.024,
        null,
        0,
        a,
        Math.atan(slope),
      )
    }
  }
  box(0x544337, pole.x, y + 3.993, pole.z - 0.523, 0.068, 0.067, 1.136)
  cyl(0x343536, pole.x, y + 3.895, pole.z - 0.995, 0.213, 0.098)
  orb(0xffe398, pole.x, y + 3.803, pole.z - 0.995, 0.198)
}

import { PI, paint, std, orb, solid, box } from './engine.js'
import { sculptures } from './mashtotsMonument.js'
import { halfWidth, wallLine, stairs, streetLevel, landing, parapets } from './matenadaranPlan.js'

const gray = 0xabb7c5,
  granite = 0x8999ad,
  trim = 0xb1ada6,
  sides = [-1, 1]

function forecourt(f, flight) {
  const y = streetLevel
  // Stone paving along the path into the upper court. Carry the slab
  // over the seam between the terrain mesh and the terrace foundation.
  const start = -39.3,
    length = -halfWidth - start
  for (let i = 0; i < 23; i++) {
    const u = start + ((i + 0.5) * length) / 23
    f.box([0xb6aca0, 0xbeb6ac, 0xb9afa3][i % 3], u, landing - 0.044, 4.54, length / 23 - 0.012, 0.078, 2.76)
    for (const s of sides)
      f.box(0x938c84, u, landing - 0.021, 4.54 + s * 1.448, length / 23 - 0.008, 0.095, 0.128)
  }
  f.box(granite, (start - halfWidth) * 0.5, landing - 0.442, 4.54, length + 0.018, 0.811, 2.97)
  f.box(0x999692, 0, (y + landing) * 0.5, wallLine * 0.5, halfWidth * 2, landing - y, wallLine)
  // Top paving and parapet. Leave the width of both side flights open.
  for (let i = -8; i <= 8; i++) f.box(0xbab5a9, i * 1.933, landing - 0.034, 7, 1.914, 0.082, 13.947)
  for (let i = 1; i < 7; i++) f.box(0x898373, 0, landing + 0.007, i * 2, 32.86, 0.009, 0.031)
  f.panel(0, y - 0.33, 0.916, 14.064, 19.71, granite, 1, 0.817)
  f.box(0x968e82, 0, 0.592, 13.73, 19.68, 0.844, 0.533)
  f.box(trim, 0, 1.033, 13.79, 19.87, 0.168, 0.827)
  for (const [side, z, d] of parapets) {
    f.box(granite, side * (halfWidth - 0.112), 0.584, z, 0.273, 1.019, d)
    f.box(trim, side * (halfWidth - 0.112), 1.066, z, 0.455, 0.103, d)
  }
  for (const side of sides) {
    // Dark caps and solid sloping cheeks on the long flights.
    for (const x of [9.916, 16.574]) {
      const length = stairs[1][5] * stairs[1][6]
      const slope = Math.atan2(landing - y, length)

      box(
        granite,
        side * x,
        (landing + y) / 2 + 0.176,
        wallLine + length / 2,
        0.348,
        0.784,
        Math.hypot(length, landing - y),
        null,
        slope,
      )
      box(
        trim,
        side * x,
        (landing + y) / 2 + 0.628,
        wallLine + length / 2 + 0.212,
        0.402,
        0.116,
        Math.hypot(length, landing - y),
        null,
        slope,
      )
      for (let k = 0; k < 7; k++) {
        const v = length / 7,
          top = landing - ((landing - y) * (k + 0.06)) / 7
        const o = solid(side * x, wallLine + (k + 0.5) * v, 0.328, v, y, top - y + 0.499)
        o.ledge = true
      }
    }
  }
  // Stone lining on the exposed stair flanks up to the handrail.
  for (const side of sides) {
    for (let k = 0; k < 14; k++) {
      const step = (stairs[1][5] * stairs[1][6]) / 14,
        v = k * step,
        d = wallLine + v
      const h = landing - ((landing - y) * k) / 14
      const next = landing - ((landing - y) * (k + 1)) / 14
      const at = (u, a, b) => [side * u, b, a]
      for (const u of [9.824, 16.65])
        f.quad(
          [at(u, d, y - 0.4), at(u, d + step, y - 0.4), at(u, d + step, next + 0.093), at(u, d, h + 0.093)],
          1,
          granite,
        )
    }
  }
  for (const [x, w, start, base, top, count, step] of stairs)
    flight(f.shift(x, 0), w, start, base, top, count, step, 0xb3afa8)
  // Inlaid eight-pointed star on the level pavement under the monument.
  const corner = (k, r) => [Math.cos((k * PI) / 4) * r, y + 0.012, 23.917 + Math.sin((k * PI) / 4) * r]
  for (let j = 0; j < 8; j++) {
    const p = corner(j, 4.855),
      q = corner(j + 0.5, 2.133),
      r = corner(j - 0.5, 2.133),
      o = corner(j, 0)
    f.quad([r, p, o, o], 21, 0xada99e)
    f.quad([o, p, q, o], 21, 0x716e69)
  }
  for (let j = 0; j < 24; j++) {
    const point = (k, r) => corner(k / 3, r)
    f.quad([point(j, 4.96), point(j + 1, 4.96), point(j + 1, 5.156), point(j, 5.156)], 21, 0x858180)
  }
  sculptures(f)
}

function centralArch(f) {
  const spring = 15.431,
    r = 3.005
  const ring = (i, d, z) => [d * Math.cos((PI * i) / 32), spring + d * Math.sin((PI * i) / 32), z]
  // Glazed drum with alternating medallions behind four recessed arch bands.
  const grille = std(0xffffff, {
    map: paint(640, 1088, (c, w, h) => {
      c.fillStyle = '#273035'
      c.fillRect(0, 0, w, h)
      for (let i = -1; i <= 8; i++)
        for (let j = -1; j < 14; j++) {
          const x = 41 + i * 80,
            y = 28 + j * 80
          c.strokeStyle = '#9e845d'
          c.lineWidth = 3
          c.beginPath()
          c.moveTo(x - 42, y)
          c.lineTo(x, y - 42)
          c.lineTo(x + 42, y)
          c.lineTo(x, y + 42)
          c.closePath()
          c.stroke()
          c.beginPath()
          c.arc(x, y, 26, 0, PI * 2)
          c.fillStyle = (i + j) % 2 ? '#3f4446' : '#808079'
          c.fill()
          c.stroke()
          for (let k = 0; k < 6; k++) {
            const a = (k * PI) / 3
            c.beginPath()
            c.arc(x + 11 * Math.cos(a), y + 11 * Math.sin(a), 8, 0, PI * 2)
            c.stroke()
          }
        }
    }),
  })

  // Clip the grille to the round head of the opening with a canvas mask.
  const tex = grille.map.image,
    ctx = tex.getContext('2d')
  ctx.globalCompositeOperation = 'destination-in'
  ctx.beginPath()
  ctx.moveTo(0, tex.height)
  ctx.lineTo(0, 320)
  ctx.arc(320, 320, 320, PI, 2 * PI)
  ctx.lineTo(640, tex.height)
  ctx.fill()
  grille.alphaTest = 0.5
  f.sign(grille, 0, 13.722, 0.126, 6.01, 9.418)
  for (let j = 0; j < 4; j++) {
    const R = r + j * 0.584,
      d = 0.212 + j * 0.176
    for (let i = 0; i < 32; i++) {
      f.quad(
        [ring(i, R, d), ring(i, R + 0.593, d), ring(i + 1, R + 0.593, d), ring(i + 1, R, d)],
        1,
        j % 2 ? trim : gray,
      )
      f.quad(
        [ring(i, R, d - 0.184), ring(i, R, d), ring(i + 1, R, d), ring(i + 1, R, d - 0.184)],
        1,
        0x76726e,
      )
    }
    for (const s of sides) {
      f.box(j % 2 ? trim : gray, s * (R + 0.299), 9.31, d - 0.128, 0.577, 12.289, 0.256)
      f.box(granite, s * (R + 0.299), spring - 0.274, d, 0.602, 0.599, 0.296)
      f.panel(s * (R + 0.299), spring - 0.512, spring - 0.043, d + 0.162, 0.621, trim, 4)
    }
  }
  // Carved doors, with a continuous lintel and two brass handles.
  f.panel(0, 3.06, 9.016, 0.197, 6.18, gray, 1)
  for (let j = 0; j < 4; j++) {
    const span = 3.03 + j * 0.68
    f.box(j % 2 ? trim : granite, 0, 7.658 + j * 0.364, 0.339, span + 0.82, 0.311, 0.483)
    for (const s of sides) f.box(trim, s * (span / 2 + 0.18), 5.42, 0.363, 0.313, 4.814, 0.416)
  }
  for (const s of sides) {
    f.box(0x503425, s * 0.736, 5.346, 0.384, 1.458, 4.386, 0.109)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 12; j++) {
        const x = s * (0.203 + i * 0.347),
          y = 3.349 + j * 0.359
        f.box(0x774d2c, x, y, 0.455, 0.206, 0.206, 0.044, PI / 4, false)
        f.box(0x382a1f, x, y, 0.482, 0.125, 0.125, 0.018, PI / 4, false)
      }
    orb(0xc28f4d, s * 0.243, 4.531, 0.567, 0.173, 0.358, 0.208)
  }
  for (let j = -8; j <= 8; j++) f.box(granite, j * 0.357, 8.904, 0.59, 0.179, 0.229, 0.474)
}
// The western side passage cuts across the short wing on the hill.
// Retain the full wall and its cornice above this opening.
function loggia(e) {
  if (e.x > -25 || e.x < -30.32 || e.z < 0.58 || e.z > 5.03 || Math.abs(e.sin) < 0.99) return false
  const u = (e.z - 4.54) / e.sin,
    w = e.width,
    head = landing + 3.298
  if (Math.abs(u) + 1.42 > w * 0.5) return false
  for (const [l, r] of [
    [-w / 2, u - 1.422],
    [u + 1.422, w / 2],
  ]) {
    e.panel((l + r) / 2, -6.47, 7.65, 0, r - l, gray, 1)
  }
  e.panel(u, head, 7.65, 0, 2.844, gray, 1)
  e.box(trim, u, head + 0.161, 0.14, 3.629, 0.335, 0.381)
  e.box(granite, u, head + 0.417, 0.146, 3.897, 0.147, 0.458)
  e.panel(u, head + 0.568, head + 0.765, 0.15, 3.871, trim, 4)
  for (const s of sides) {
    const x = u + s * 1.622
    e.box(trim, x, (head + landing) / 2, 0.116, 0.37, head - landing, 0.318)
    e.box(granite, x, landing + 0.117, 0.117, 0.398, 0.769, 0.355)
    e.box(granite, x, head - 0.212, 0.113, 0.407, 0.156, 0.397)
  }
  e.panel(u, head + 1.026, 6.674, 0.042, 1.534, granite, 1)
  e.window(u, head + 1.204, 6.478, 1.185, 0.077, 8, false)
  e.cornice(w, 7.42, 0.6, trim)
  return true
}

export function repository(f, outline, { arch, flight }) {
  // The tall manuscript hall stands between low arcaded wings. The research
  // annex shares the source id but climbs much further uphill at the rear.
  f.b.kind = 1
  outline(
    (nodes) => (nodes.every((p) => p.z < -36) ? 38.66 : 7.65),
    gray,
    (e, w, h) => {
      if (h > 30) {
        const n = Math.floor(w / 4.3)
        for (let i = 0; i < n; i++)
          for (let j = 0; j < 4; j++)
            e.window(
              w * ((i + 0.5) / n - 0.5),
              h - 14.1 + 3.54 * j,
              h - 11.72 + 3.54 * j,
              2.28,
              0.052,
              i + j,
              false,
            )
      } else if (e.z > 1 && w > 3.8) {
        const n = Math.max(1, Math.floor(w / 4.89))
        for (let i = 0; i < n; i++)
          arch(e, w * ((i + 0.5) / n - 0.5), 0.31, 4.563, 1.86, 0.177, granite, 0x413b37)
        e.cornice(w, h - 0.23, 0.6, trim)
      }
    },
    20960090,
    loggia,
  )
  const head = landing + 3.298
  for (const s of sides) {
    const z = 4.54 + s * 1.413
    f.panel(-27.63, -0.65, head, z, 4.944, 0x8c8a83, 1, 0.43)
    f.panel(-27.63, -0.65, landing + 0.44, z - s * 0.022, 4.925, 0x5e5b58, 27, 0.64)
  }
  f.box(0x666365, -27.63, head + 0.065, 4.54, 4.964, 0.13, 2.862)
  f.box(0x999593, 0, 15.936, -3.87, 50.21, 18.267, 7.743)
  f.box(granite, 1.99, 14.834, -22.56, 37.072, 14.582, 30.54)
  f.panel(0, 0.064, 24.99, 0.069, 50.314, 0xa8bdd3, 1)
  f.cornice(50.36, 25.036, 0.962, gray)
  f.box(granite, 0, 23.762, 0.219, 49.99, 0.217, 0.469)
  f.box(trim, 0, 22.719, 0.212, 41.74, 0.448, 0.468)
  for (const s of sides) {
    f.box(trim, 20.59 * s, 11.61, 0.133, 0.481, 22.14, 0.479)
    f.box(granite, 22.884 * s, 1.174, 0.144, 4.282, 2.303, 0.384)
    for (const x of [10.113, 15.784]) {
      const u = x * s
      f.panel(u, 2.09, 20.903, 0.141, 3.751, 0x9b9996, 1)
      for (let j = 0; j < 12; j++) {
        const at = (k, y) => [u + 1.78 * Math.cos((k * PI) / 12), y, 0.669 - 0.495 * Math.sin((k * PI) / 12)]
        f.quad(
          [at(j, 2.12), at(j + 1, 2.12), at(j + 1, 19.144), at(j, 19.144)],
          1,
          j < 6 ? 0xbcb8ac : 0x939290,
        )
        f.quad([at(j, 19.144), at(j + 1, 19.144), [u, 20.842, 0.668], [u, 20.842, 0.668]], 1, 0xaaa69e)
      }
      for (const k of sides) f.box(gray, u + k * 1.852, 11.39, 0.428, 0.193, 19.159, 0.533)
    }
  }
  centralArch(f)
  forecourt(f, flight)
}

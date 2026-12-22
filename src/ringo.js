// Saryan 24, looking uphill from Karen Demirchyan. These three buildings
// share a lane, not a datum. Place the low openings at the local pavement.
import { band, casement, iron, ledge, linen, row, sides } from './amiryanStone.js'
import { ac, dish } from './amiryanWest.js'

const red = 0xb21330,
  soot = 0x29282b,
  brass = 0xd7a539,
  tin = 0xaea69c,
  stone = 0xb98676

// Two small cells in the shared fascia atlas. Compensate for the aspect
// ratio of the square blade, which uses the same UVs as the long menu.
export function pastryArt(c, x, y, menu) {
  c.save()
  c.translate(x, y)
  const oval = (x, y, w, h, color) => {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
    c.fill()
  }
  if (!menu) {
    c.scale(512 / 86, 1)
    oval(43, 43, 37, 37, '#fff9ed')
    oval(43, 43, 34, 34, '#b41533')
    oval(43, 43, 29, 29, '#fff9ed')
    oval(43, 43, 26, 26, '#b41533')
    c.fillStyle = '#fff9ed'
    c.font = 'bold 18px Georgia'
    c.fillText('RINGO', 43, 44, 65)
    for (const k of [26, 61]) for (const j of [-1, 0, 1]) oval(43 + j * 10, k, 2.3, 2.3, '#fff9ed')
  } else {
    const colors = ['#851d32', '#ae501a', '#2b7e78', '#e1a530', '#38838e']
    for (let i = 0; i < 5; i++) {
      const u = 52 + 102 * i
      c.fillStyle = colors[i]
      c.fillRect(u - 50, 2, 100, 82)
      oval(u, 59, 39, 12, '#55281b')
      oval(u, 56, 39, 11, '#f6ede1')
      for (let j = 0; j < 3; j++) {
        const xx = u + [14, -15, 2][j],
          yy = [48, 51, 34][j]
        oval(xx, yy, 20, 13, '#8f3c1f')
        oval(xx, yy - 3, 19, 12, i === 1 ? '#9b532e' : '#da782a')
        oval(xx, yy - 7, 17, 8, i === 1 ? '#6e351e' : '#f6b650')
        if (i % 2 === 0) oval(xx, yy - 7, 6, 3, '#a25225')
        for (let a = 0; a < 9; a++)
          oval(xx + Math.sin(a * 2) * 12, yy - 8 + Math.cos(a * 3) * 5, 1.4, 1, i === 3 ? '#935d23' : '#f9edd4')
      }
    }
  }
  c.restore()
}

export function bakeryLabels(put, y) {
  put('ringo', -2.24, y + 2.46, 0.95, 0.95, 1.11)
  put('ringoMenu', 0.38, y + 2.56, 3.82, 0.64, 0.274)
}

function grille(f, x, y, w, h, z = 0.24) {
  row(Math.ceil(w / 0.184), w, (u) => band(f, u, y + h / 2, z, 0.032, h, iron), x)
  for (const s of [0.08, 0.91]) band(f, x, y + s * h, z + 0.008, w, 0.04, iron)
}
function meter(f, x, y, color = brass) {
  ledge(f, x, y, 0.384, 0.48, 0.587, 0.347, color)
  band(f, x, y + 0.086, 0.392, 0.275, 0.138, iron)
  band(f, x, y + 0.086, 0.404, 0.208, 0.072, tin)
}
function rail(f, x, y) {
  for (const z of [0.22, 0.96, 1.7]) ledge(f, x, y + 0.14, z, 0.057, 1.68, 0.056, red)
  for (const a of [0.18, 0.91]) ledge(f, x, y + a, 1.73, 0.078, 0.068, 1.57, red)
  for (let i = 1; i < 12; i++) ledge(f, x, y + 0.545, 0.22 + i * 0.122, 0.022, 0.7, 0.025, iron)
}
export function ringoWall(b, k, f, w, h, g) {
  const base = Math.min(g(-w / 2), g(w / 2)) - 0.29
  f.panel(0, base, h, 0.036, w, k === 2 ? 0x383639 : 0x8b7665, k === 2 ? 25 : 1)
  ledge(f, 0, h - 0.117, 0.278, w, 0.203, 0.258, soot)
  if (k === 2) {
    const y = g(0),
      x = 0.38
    // Stainless counter, dark hatch, warm shelves and illuminated menu.
    band(f, x, y + 1.68, 0.058, 4.08, 2.73, soot)
    f.panel(x, y + 0.94, y + 2.2, 0.077, 3.72, 0xffdfb4, 13)
    for (const u of [-1.53, -0.61, 1.37, 2.29]) ledge(f, u, y + 1.53, 0.19, 0.083, 1.47, 0.155, iron)
    ledge(f, x, y + 1, 0.54, 4.06, 0.114, 0.51, tin)
    band(f, x, y + 0.898, 0.158, 3.97, 0.061, iron)
    ledge(f, x, y + 2.56, 0.263, 4.03, 0.816, 0.227, soot)
    ledge(f, 0, y + 3.124, 1.22, w - 0.07, 0.225, 1.2, soot)
    ledge(f, -2.24, y + 2.46, 1.09, 1, 1, 0.172, red)
    row(8, w - 0.48, (u) => ledge(f, u, y + 2.972, 0.793, 0.126, 0.096, 0.145, 0xffebc8))
    rail(f, -2.29, y)
    for (const s of sides) {
      for (let j = 0; j < 3; j++) {
        const u = s * 3.15,
          v = y + 0.92 + j * 0.685
        for (let i = 0; i < 12; i++) {
          const point = (n, r) => [
            u + Math.cos((n * Math.PI) / 6) * r,
            v + Math.sin((n * Math.PI) / 6) * r,
            0.058,
          ]
          f.quad([point(i, 0.1), point(i, 0.207), point(i + 1, 0.207), point(i + 1, 0.1)], 21, 0xea9529)
        }
      }
    }
  } else if (k === 3) {
    const y = g(0.65)
    casement(f, 0.65, y + 0.831, 1.56, 1.084, 0.096, 1, iron)
    band(f, 0.65, y + 1.37, 0.19, 1.28, 0.67, 0xdf8a2e)
    grille(f, 0.65, y + 0.802, 1.72, 1.19)
    meter(f, -0.64, y + 1.386, linen)
    ledge(f, -2.85, (h + g(-2.85)) / 2, 0.218, 0.149, h - g(-2.85), 0.19, tin)
    ledge(f, 0, h - 0.24, 0.497, w, 0.086, 0.46, tin)
  } else if (k === 5) {
    const y = g(-0.65)
    band(f, -0.65, y + 1.041, 0.08, 1.29, 2.106, iron)
    band(f, -0.65, y + 1.048, 0.108, 1.1, 1.958, 0x71483a)
    grille(f, -0.65, y + 0.09, 1.09, 1.917, 0.13)
    band(f, -0.24, y + 1.06, 0.15, 0.087, 0.25, tin)
    casement(f, 1.55, y + 0.88, 1.19, 0.876, 0.075, 2, soot)
    grille(f, 1.55, y + 0.83, 1.31, 1.02)
  }
}

// Vertical columns and horizontal slab lines stay aligned across the grade.
// Blind areas at the bottom follow the retaining plinth. Existing mapped
// entrances own their bay at street level.
export function laneFlats(b, k, f, w, h, g, busy = () => false) {
  const lane = b.id === 662434121
  const low = Math.min(g(-w / 2), g(w / 2)) - 0.32
  f.panel(0, low, h, 0.034, w, lane ? 0x966e62 : stone, 27)
  ledge(f, 0, h - 0.185, 0.389, w, 0.27, 0.37, 0xb2967f)
  if (k === 1) {
    // Blank gable over the bakery roof.
    for (const x of [-0.87, 0.87]) {
      ledge(f, x, 4.65, 0.249, 0.179, 3.86, 0.231, tin)
      ledge(f, x, 6.574, 0.32, 0.274, 0.128, 0.27, iron)
    }
    return
  }
  const n = lane ? 18 : 12,
    width = (w - 0.54) / n,
    door = lane ? w / 2 - 6.34 : -3.1
  const step = lane ? 3.207 : 3.13
  for (let i = 0; i < 10; i++) {
    const y = h - 2.79 - step * i
    if (y + 1.97 < low) break
    if (y > low + 0.35) band(f, 0, y - 0.499, 0.054, w, 0.151, 0x926c60)
    row(n, w - 0.54, (x, j) => {
      const level = y - g(x)
      if (level < 0.245 || (level < 3.2 && (Math.abs(x - door) < width * 0.89 || busy(x, width * 0.41)))) return
      const enclosed = lane && i < 6 && ![1, 6, 12, 16].includes(j)
      const open = !lane && i < 5 && [2, 5, 8, 10].includes(j)
      const d = enclosed ? 0.492 : 0.084
      const wide = enclosed ? width - 0.337 : lane && i >= 6 ? 2.313 : 1.493
      if (enclosed) ledge(f, x, y + 0.86, d - 0.027, width - 0.05, step, 0.45, j % 4 ? 0xac8675 : 0x9e9590, 1)
      casement(f, x, y, wide, 1.742, d, i + j, (i + j) % 5 === 0 ? iron : linen)
      if (enclosed) {
        band(f, x - wide * 0.217, y + 0.86, d + 0.077, 0.052, 1.74, linen)
        band(f, x, y - 0.355, d + 0.03, width - 0.05, 0.562, (j + i) % 4 ? 0xbe9988 : 0xc4b9ac)
      } else if (open) {
        ledge(f, x, y - 0.179, 0.933, 2.235, 0.197, 0.914, 0xe1a534)
        grille(f, x, y - 0.079, 2.14, 0.892, 0.9)
        for (const s of sides) ledge(f, x + s * 1.065, y + 0.377, 0.905, 0.044, 0.915, 0.83, iron)
      } else if (level < 5.96) grille(f, x, y - 0.036, wide + 0.12, 1.838)
      if (!open && i % 3 === 1 && j % 5 === 2) ac(f, x, y - 0.446, d + 0.414)
    })
  }
  const y = g(door)
  if (!busy(door, 1.1)) {
    band(f, door, y + 1.37, 0.186, 2.14, 2.852, 0x706860)
    for (const s of sides) {
      band(f, door + s * 0.422, y + 1.519, 0.211, 0.816, 2.269, soot)
      band(f, door + s * 0.139, y + 1.376, 0.24, 0.054, 0.388, tin)
    }
    for (let i = 0; i < 3; i++)
      ledge(
        f,
        door,
        y - 0.072 + i * 0.155,
        1.12 - 0.31 * i,
        2.54,
        0.482 + i * 0.31,
        1.09 - 0.31 * i,
        0xb7ada2,
        21,
      )
    ledge(f, door, y + 2.871, 1.092, 2.777, 0.17, 1.064, lane ? tin : red)
    if (lane) for (const s of sides) meter(f, door + s * 1.385, y + 2.146)
  }
  // Step the gas line above the rising sidewalk at the projecting bays.
  const sections = lane ? 3 : 4
  let last
  row(sections, w, (x, j) => {
    const pipe = g(x) + 3.37
    const span = w / sections
    ledge(f, x, pipe, 0.385, span, 0.077, 0.079, brass)
    if (j) band(f, x - span / 2, (last + pipe) / 2, 0.385, 0.086, Math.abs(pipe - last) + 0.077, brass)
    for (const s of sides) ledge(f, x + s * span * 0.3, pipe, 0.38, 0.051, 0.105, 0.35, iron)
    last = pipe
  })
  if (lane) dish(f, door + 2.68, y + 4.32, 0.782)
  else {
    const u = door + 5.03
    ledge(f, u, y + 4.28, 0.834, 0.05, 2.197, 0.066, tin)
    for (const [j, c] of [0xc82232, 0x224390, 0xe9952c].entries())
      band(f, u + 0.636, y + 5.19 - 0.209 * j, 0.829, 1.236, 0.215, c)
    ledge(f, -w / 2 + 1.678, g(-w / 2 + 1.678) + 1.689, 0.393, 2.97, 3.428, 0.362, 0xe0c275)
    casement(f, -w / 2 + 1.678, g(-w / 2 + 1.678) + 0.656, 2.494, 2.321, 0.411, 4, linen)
  }
}

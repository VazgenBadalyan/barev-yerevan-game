// The picture on the Saryan steps: 45 risers with 36 glazed tiles each, after
// "Armenia" (1923) by Martiros Saryan. Drawn anew here, by hand and by code.
// One unit is one tile: x from 0 to 36, y from 0 at the street to 45 at the top.
export const columns = 36,
  courses = 45

const navy = '#262b5e',
  red = '#cf4530',
  lemon = '#dcd95c',
  leaf = '#1f4d4e',
  gold = '#eda63c',
  pale = '#efb75e',
  lilac = '#c3a6c9',
  river = '#4a6cbd'

// The first flight was measured on a photograph taken from the side.
const lean = (x, y) => {
  const cut = (2.7 * Math.min(15, y)) / 15
  return ((x - cut) / (columns - cut)) * columns
}

export function paintMosaic(c, w, h) {
  let seed = 71
  const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const between = (a, b) => a + (b - a) * chance()
  c.save()
  // On top of the scale it comes with: a phone paints the same picture smaller.
  c.transform(w / columns, 0, 0, -h / courses, 0, h)
  c.lineJoin = c.lineCap = 'round'

  // soft: true rounds every corner off, 'bend' runs through all the points.
  const path = (points, soft) => {
    const n = points.length
    c.beginPath()
    if (!soft) for (const [x, y] of points) c.lineTo(x, y)
    else if (soft === 'bend') {
      const at = (i) => points[(i + n) % n]
      c.moveTo(...points[0])
      for (let i = 0; i < n; i++) {
        const [p, q, r, u] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
        c.bezierCurveTo(q[0] + (r[0] - p[0]) / 7, q[1] + (r[1] - p[1]) / 7, r[0] - (u[0] - q[0]) / 7, r[1] - (u[1] - q[1]) / 7, r[0], r[1])
      }
    } else {
      const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      c.moveTo(...mid(points[n - 1], points[0]))
      for (let i = 0; i < n; i++) c.quadraticCurveTo(...points[i], ...mid(points[i], points[(i + 1) % n]))
    }
    c.closePath()
  }
  const shape = (color, points, soft = false) => {
    path(points, soft)
    c.fillStyle = color
    c.fill()
  }
  const inside = (points, draw, soft = false) => {
    c.save()
    path(points, soft)
    c.clip()
    draw()
    c.restore()
  }
  const rise = (a, b, ...colors) => {
    const g = c.createLinearGradient(0, a, 0, b)
    colors.forEach((q, i) => g.addColorStop(i / (colors.length - 1), q))
    return g
  }
  // A brush stroke that swells in the middle, bent through its points.
  const stroke = (color, given, width, ends = 0.25) => {
    const points = []
    if (given.length < 3) points.push(...given)
    else
      for (let i = 0; i < given.length - 1; i++) {
        const [p, q, r, u] = [given[Math.max(0, i - 1)], given[i], given[i + 1], given[Math.min(given.length - 1, i + 2)]]
        for (let k = 0; k < 4; k++) {
          const t = k / 4
          points.push([0, 1].map((m) => q[m] + 0.5 * t * (r[m] - p[m] + t * (2 * p[m] - 5 * q[m] + 4 * r[m] - u[m] + t * (3 * (q[m] - r[m]) + u[m] - p[m])))))
        }
      }
    if (given.length > 2) points.push(given.at(-1))
    const n = points.length,
      left = [],
      right = []
    for (let i = 0; i < n; i++) {
      const [x, y] = points[i],
        a = points[Math.max(0, i - 1)],
        b = points[Math.min(n - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        f = (width / 2) * (n > 2 ? Math.max(ends, Math.sin((Math.PI * (i + 0.2)) / (n - 0.6)) ** 0.6) * (0.86 + 0.28 * chance()) : 1)
      left.push([x - ((b[1] - a[1]) / l) * f, y + ((b[0] - a[0]) / l) * f])
      right.push([x + ((b[1] - a[1]) / l) * f, y - ((b[0] - a[0]) / l) * f])
    }
    shape(color, [...left, ...right.reverse()])
  }
  // A crown: dark, with bright crescents where the light falls.
  const crescent = (x, y, r, color = lemon, tall = 1.25) => {
    c.beginPath()
    c.ellipse(x, y, r, r * tall, 0, 0.12 * Math.PI, 0.95 * Math.PI)
    c.ellipse(x + r * 0.08, y - r * 0.4 * tall, r * 0.96, r * 1.02 * tall, 0, 0.9 * Math.PI, 0.16 * Math.PI, true)
    c.closePath()
    c.fillStyle = color
    c.fill()
  }
  const crown = (x, y, a, b, color = leaf) => {
    c.beginPath()
    c.ellipse(x, y, a, b, 0, 0, 7)
    c.fillStyle = color
    c.fill()
  }

  // sky, and the mountains one behind the other
  c.fillStyle = rise(45, 36, '#86cbd6', '#7cc3d2', '#a5d3d8')
  c.fillRect(0, 30, 36, 15)
  for (const [color, x, y, l, t] of [['#d58793', 0, 4, 14, 26], ['#e8923f', 16, 6, 12, 24], ['#eda22f', 27, 0, 9, 30], ['#ecd45c', 2, 0, 8, 4]]) {
    c.fillStyle = color
    c.fillRect(x, y, l, t)
  }
  for (let i = 0; i < 26; i++) stroke('#ffffff22', [[between(5, 30), between(41, 45)], [between(8, 36), between(41, 45)]], between(0.2, 0.7))
  shape(rise(44, 36, '#e3d4e2', '#cdb7d6', '#b69cca'), [[20.5, 37], [22.6, 40.6], [23.8, 42.9], [24.7, 43.7], [25.6, 43.1], [27.2, 41.1], [28.8, 40], [31, 41.6], [36, 43.6], [36, 33], [20.5, 33]])
  shape('#4a5cab', [[5.4, 36.2], [7.4, 38.4], [9, 40.4], [9.7, 41.6], [10.4, 41.5], [11.4, 40.6], [12.8, 40.7], [13.4, 36]])
  shape('#6f83c4', [[9.1, 40.4], [9.7, 41.6], [10.2, 41.2], [9.6, 39.4], [8.6, 38.4]])
  const peaks = [[12.6, 37.6], [14, 40.2], [15.4, 41.9], [16.4, 42.7], [17.3, 42.4], [18.4, 41.6], [19.3, 42.4], [20.1, 43.4], [21.1, 43.2], [22, 41.6], [23.4, 39.4], [24.6, 38.1], [21, 36.9], [12.6, 36.6]]
  shape(rise(43, 37, '#33438f', '#4358ab', '#6b80c4'), peaks, 'bend')
  inside(peaks, () => {
    for (let i = 0; i < 26; i++) {
      const x = between(14, 23)
      stroke(chance() > 0.5 ? '#2a357c' : '#5e74bf', [[x, between(40.5, 43)], [x + between(0.4, 1.4), between(37.4, 39.6)]], between(0.12, 0.4))
    }
    for (const q of [[[15.9, 42.5], [16.5, 41.7], [17.1, 42.2], [17.5, 41.4]], [[16.8, 42.6], [17.6, 42.1], [18.1, 41.7]], [[19.4, 42.5], [20, 42], [20.4, 42.9], [20.9, 42.1]], [[20.4, 43.3], [21.1, 42.7], [21.4, 41.8]]])
      stroke('#e8ecf0', q, 0.42, 0.5)
  })
  const rosy = [[6.2, 34.6], [8, 37.2], [9.8, 39.6], [11.1, 41.5], [12.2, 42.2], [13.3, 42], [14.2, 40.7], [15.3, 39], [17, 38.1], [19.4, 37.5], [22, 36.9], [24.9, 35.7], [26.8, 34.9], [24, 33.6], [18, 33], [8, 31]]
  shape(rise(42, 33, '#e58d74', '#e28a68', '#dd8168'), rosy, 'bend')
  inside(rosy, () => {
    for (let i = 0; i < 60; i++) {
      const x = between(7, 25),
        y = between(33.5, 41.5)
      stroke(chance() > 0.5 ? '#f0a98a66' : '#c9654f55', [[x, y], [x + between(0.5, 1.8), y - between(0.4, 1.6)]], between(0.12, 0.4))
    }
    stroke('#57aebc', [[9.2, 38.9], [9.6, 38], [9.3, 37.2], [9.5, 36.2]], 0.3, 0.5)
    stroke('#57aebc', [[11, 39], [11.5, 38], [11.6, 36.9], [12.4, 36], [13.4, 35.2]], 0.34, 0.5)
  })
  // the bands of the far valley on the right
  shape('#bfa3cd', [[21, 36.9], [24.5, 37.2], [27.6, 37], [27.8, 33.5], [23, 34.8], [20, 35.9]], true)
  shape('#dd8a77', [[17.6, 36.9], [21, 36.4], [24.6, 36], [26.2, 35.4], [23, 34.6], [18, 34.6]], true)
  for (const [x, y, l] of [[20.2, 35.8, 1.2], [21.6, 35.2, 1.6], [24.2, 35.4, 1.5], [25.6, 36.2, 1.3], [23.6, 34.6, 1.9], [26.4, 34.7, 1.2]]) stroke('#3f4d8f', [[x - l / 2, y - 0.12], [x, y + 0.2], [x + l / 2, y + 0.1]], 0.3)
  // the pointed turquoise hill
  const cone = [[10.4, 29.6], [11.6, 32.4], [12.8, 34.9], [13.8, 37.4], [14.5, 38.7], [15.2, 37.6], [16.4, 35.4], [17.8, 33.9], [19.8, 32.8], [22.8, 31.6], [22.8, 29], [10.4, 29]]
  shape(rise(38.7, 30, '#62bdc6', '#4bafc0', '#3f9db6', '#4ca58f'), cone, 'bend')
  inside(cone, () => {
    for (let i = 0; i < 44; i++) {
      const x = between(-1, 1),
        y = between(31, 37)
      stroke(chance() > 0.5 ? '#8fd6d455' : '#2c87a655', [[14.5 + x * 0.4, y + 1.4], [14.5 + x * (39 - y) * 0.75, y - 0.6]], between(0.15, 0.5))
    }
    shape('#5aab80', [[11.6, 30], [13, 32.2], [15.4, 32.6], [17.6, 31.4], [18, 29.6]], true)
    stroke(lemon, [[13.6, 30.5], [15, 31.2], [16.6, 30.7]], 0.4)
  })
  // lemon fields
  shape(rise(35.6, 27, '#cfd05c', '#e0dc62', '#d6cf4e'), [[21.6, 27], [22, 33.2], [23.6, 35.1], [25.2, 35.5], [27.8, 34.6], [28, 26]])
  shape('#56b0ac', [[22.2, 32], [22.3, 33.4], [24.4, 32.8], [23.4, 32.1]])
  for (let i = 0; i < 9; i++) stroke('#a9b04c', [[22.6 + i * 0.2, 29 + i * 0.62], [25, 29.5 + i * 0.63], [27.6, 29.2 + i * 0.6]], 0.16)

  // the wide orange slope with the fortress
  shape(rise(31, 17, '#f0b54c', '#f0ae3c', '#f2b842'), [[16.4, 17], [16.4, 27.4], [17.8, 28.8], [19.4, 31], [22.6, 31], [23.6, 29], [25.6, 27.4], [27.8, 26], [27.8, 15], [18, 15]])
  const fort = [[19.5, 30.6], [19.6, 35], [20.2, 35.2], [20.6, 36.3], [21.2, 35.3], [22.4, 34.9], [22.5, 30.6]]
  shape('#eba455', fort)
  inside(fort, () => {
    for (let i = 0; i < 7; i++) {
      const x = 19.72 + i * 0.45
      stroke(navy, [[x, 35], [x + 0.03, 30.4]], 0.17)
      stroke(red, [[x + 0.16, 34.6], [x + 0.18, 30.8]], 0.12)
    }
  })
  stroke(red, [[19.5, 35.1], [20.9, 35.5], [22.5, 34.9]], 0.26, 0.6)
  for (let i = 0; i < 22; i++) {
    const x = 18 + i * 0.42
    stroke('#5a4a63', [[x, 21.7 + i * 0.05], [x + 1.6, 23.3 + i * 0.06], [x + 2.5, 24.7 + i * 0.08]], 0.11, 0.5)
  }
  stroke(navy, [[18.3, 25.7], [20.4, 26.9], [22.6, 27.9], [24.6, 28.2]], 0.16, 0.6)
  for (const [x, y, r] of [[19.4, 27.4, 0.5], [20.8, 28.4, 0.45], [21.9, 29.1, 0.42], [22.8, 29.5, 0.4]]) {
    stroke(navy, [[x + 0.05, y - 1.4], [x, y]], 0.14)
    crown(x, y, r, r * 1.6, '#33638e')
    crown(x - 0.12, y + 0.25, r * 0.55, r * 0.8, '#5b93ad')
  }
  for (const [x, y] of [[23.7, 30.3], [24.5, 30.6], [25.3, 30.9], [26.1, 31.1], [25, 28.1], [25.8, 28.5], [26.6, 28.9]]) {
    crown(x, y, 0.56, 0.85, '#2d6480')
    crown(x - 0.1, y + 0.3, 0.36, 0.42, '#4f8f9c')
  }

  // the cliffs in the middle and the high ones on the left
  const cliffs = [[0, 45], [4.5, 45], [4.8, 43.5], [4.3, 42.1], [3.6, 41], [3.1, 39.6], [5.2, 38.4], [5.4, 37], [6.2, 35.9], [7, 35], [8.2, 34.2], [10.2, 33.4], [11.4, 32.4], [12.8, 31.3], [13.3, 30.2], [14.4, 30.6], [16.6, 30.1], [17.2, 28], [17.3, 25.2], [18, 23.6], [18.6, 20.4], [18.6, 18], [0, 18]]
  shape(rise(45, 20, '#eda34a', pale, '#f0ba62', '#eeb052', '#eda544'), cliffs, 'bend')
  inside(cliffs, () => {
    for (let i = 0; i < 90; i++) {
      const x = between(0, 18.4),
        y = between(20, 44)
      stroke(chance() > 0.5 ? '#f6cd7f77' : '#e0893366', [[x, y], [x + between(-0.3, 0.1), y - between(1.5, 4)]], between(0.12, 0.4))
    }
    for (const [x, y, a, b, r] of [
      [0.6, 44.8, -1.2, 5, 0.4], [1.8, 45, -1.5, 4.6, 0.45], [3, 45, -1.9, 4.4, 0.5], [4.4, 44.6, -2, 4, 0.44], [4.6, 43.2, -1.8, 3, 0.36], [3.6, 41.4, -1.6, 3.2, 0.34], [1.2, 41, -0.8, 3.4, 0.34],
      [1.5, 38.8, 0.1, 5.4, 0.34], [2.2, 39.2, 0.2, 7.4, 0.3], [2.9, 39.4, 0.15, 8, 0.32], [3.6, 38.8, 0.1, 7, 0.3], [4.3, 38.4, -0.1, 3.4, 0.3], [5, 38.2, -0.7, 2.6, 0.36], [4.9, 36.8, -0.7, 2.6, 0.3],
      [7.7, 34.4, -0.4, 2, 0.24], [8.2, 34.2, -0.5, 2.2, 0.24], [8.8, 34, -0.6, 2, 0.24], [9.4, 33.7, -0.7, 2.1, 0.24], [10, 33.4, -0.8, 2.3, 0.24], [10.6, 33, -0.8, 2, 0.24], [11.2, 32.5, -0.9, 2, 0.26], [11.9, 31.9, -1, 1.9, 0.26], [12.6, 31.4, -1, 1.9, 0.26],
      [14.6, 30.5, -0.8, 2.4, 0.28], [15.3, 30.4, -1.1, 2.8, 0.28], [16, 30.3, -1.3, 3.2, 0.28], [16.7, 29.9, -1.4, 3.4, 0.3], [17.1, 28.8, -1.2, 3, 0.28], [17.2, 26.4, -0.3, 4.6, 0.3], [17.9, 23.8, 0.2, 4, 0.26],
    ])
      stroke(red, [[x, y], [x + a * 0.35, y - b * 0.4], [x + a, y - b]], r)
  })
  // two small red roofs on the crest
  shape('#b4512f', [[13.4, 24], [13.5, 25.2], [14.6, 25.6], [15.9, 25.4], [16.2, 24.1]])
  stroke('#8a3a2c', [[13.6, 24.6], [15.8, 24.7]], 0.3)

  // the lilac slope
  const slope = [[8.2, 4], [8.2, 13], [8.9, 20.4], [10.1, 22.2], [12.6, 23.4], [15.2, 24.3], [16.6, 24], [17, 22.6], [17.4, 20.4], [18.8, 18.6], [20.4, 16.6], [21.6, 14.6], [22.4, 12.4], [24, 10.6], [25.1, 9], [24.4, 6], [20, 3]]
  shape(rise(24, 6, '#c9aecb', lilac, '#c9a6c4', '#d8a9b2'), slope, 'bend')
  inside(slope, () => {
    for (let i = 0; i < 90; i++) {
      const x = between(9, 24),
        y = between(8, 23)
      stroke(chance() > 0.5 ? '#ddc8dc88' : '#a98bb955', [[x, y], [x + between(0.6, 2.4), y + between(-0.5, 0.5)]], between(0.15, 0.45))
    }
    stroke('#5c4f8c', [[9, 20.8], [10.4, 20.2], [12, 20.7], [14.4, 21.7], [16.8, 22.5]], 0.26, 0.5)
    stroke('#5c4f8c', [[10.6, 18.6], [12.4, 19], [14.6, 19.9], [16.6, 20.2]], 0.2, 0.5)
    for (const [x, y] of [[9.7, 20.2], [10.3, 20]]) crown(x, y, 0.42, 0.62, '#2f7469')
    for (const x of [8.4, 9.4]) {
      crown(x, 17, 0.36, 0.42, '#33407f')
      stroke(navy, [[x - 0.4, 16.8], [x + 0.5, 16.7]], 0.22)
    }
  })
  stroke('#3f4a92', [[8.9, 20.6], [10.1, 22.2], [12.6, 23.4], [15.2, 24.3], [16.7, 23.9], [17.1, 22.4], [17.2, 20.6]], 0.34, 0.6)

  // the striped rose cliff
  const wall = [[0, 35.8], [1.3, 35.6], [1.7, 33.9], [2.8, 33.4], [3.1, 32], [4.6, 31.7], [5, 32.8], [6.5, 32.7], [6.9, 31.7], [9.2, 31.5], [10.1, 30.4], [10, 27], [10.5, 25.4], [10.7, 23.6], [11.2, 21.7], [9.4, 20.6], [8.8, 17], [7.2, 14.4], [6.6, 11], [5.8, 8], [5.6, 5.6], [4.3, 4], [3.4, 2], [2.7, 0], [0, 0]]
  shape(rise(0, 35, '#d2737c', '#d57c84', '#d58793', '#cf90a8', '#c995b8', '#c293c0'), wall, 'bend')
  inside(wall, () => {
    for (let i = 0; i < 120; i++) {
      const x = between(0, 10),
        y = between(1, 34)
      stroke(chance() > 0.45 ? '#e8a3a266' : '#b9546477', [[x, y], [x + between(-0.3, 0.2), y - between(1, 3.4)]], between(0.1, 0.4))
    }
    const stripes = [
      [0.42, [0.7, 35.4], [0.55, 31], [0.5, 24], [0.55, 16], [0.5, 9], [0.3, 0]],
      [0.5, [1.4, 33.6], [1.35, 29], [1.3, 23], [1.35, 16], [1.2, 9], [0.95, 0]],
      [0.36, [2.3, 33], [2.35, 28], [2.3, 22], [2.15, 16], [1.8, 9], [1.55, 2]],
      [0.9, [3.8, 31.6], [3.85, 28], [3.8, 24], [3.1, 18], [2.6, 12], [2.4, 6], [2.2, 1]],
      [0.95, [5.6, 32.4], [5.3, 28], [5.2, 24.6], [4.2, 18], [3.6, 12], [3.3, 7], [2.9, 3]],
      [0.5, [7.2, 31.4], [6.9, 27.4], [6.7, 24.6]],
      [0.8, [8.3, 31.4], [8.1, 28], [8, 24], [7.7, 21.6]],
      [0.5, [9.4, 31], [9.2, 27], [9.2, 23.4], [9.4, 21.4]],
      [0.55, [5.2, 17], [4.9, 14], [4.4, 11], [4.4, 8]],
    ]
    for (const [r, ...points] of stripes) stroke('#39448a', points, r * 0.72, 0.55)
    for (const [x, y] of [[1.2, 35.4], [5.7, 32.6], [8.3, 31.4], [3.7, 31.8]]) shape('#39448a', [[x - 0.75, y + 0.3], [x + 0.75, y + 0.2], [x + 0.3, y - 1.6], [x - 0.3, y - 1.6]], true)
  })

  // orange ground beside the river, with dark bushes
  shape('#e8923f', [[19, 13], [19.4, 17.4], [23, 18.4], [27.8, 18.6], [27.8, 9], [26.4, 9.4], [24.2, 11]])
  for (let i = 0; i < 9; i++) stroke(i % 2 ? red : navy, [[20.4 + i * 0.75, 17.8], [21.4 + i * 0.72, 15.6], [22.4 + i * 0.62, 12.6]], 0.2)
  // the vineyard: rows of round bushes
  const grove = [[18, 17.4], [18.4, 19.6], [20, 21.4], [22, 22.8], [24.4, 23.8], [26.8, 24], [27.4, 21], [27.2, 18], [24, 16.8], [20, 16.4]]
  shape('#2b5b46', grove, true)
  inside(grove, () => {
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 9; i++) {
        const r = between(0.42, 0.78),
          x = 18 + i * 1.18 + (j % 2) * 0.55 + between(-0.22, 0.22),
          y = 24 - j * 0.92 + (x - 23) * 0.13 + between(-0.18, 0.18)
        crown(x, y - 0.35, r, r * 1.35, ['#24584f', '#2f6b5c', '#1e4d4b'][(i + 2 * j) % 3])
        crescent(x, y, r * 0.95, chance() > 0.3 ? lemon : '#a4b852', between(0.9, 1.35))
      }
  }, true)

  // right-hand cliff
  const tower = [[26, 38.6], [26.7, 36.6], [27.1, 33], [27.3, 30], [27, 24], [26.6, 19], [26.8, 14], [27.1, 10], [27.3, 8], [28, 5], [28.7, 2], [28.9, 0], [36, 0], [36, 42.4], [33.5, 42.2], [31, 41.3], [29.4, 40], [27.4, 39.4]]
  shape(rise(0, 42, '#f5ab25', '#f8b127', '#f9b529', '#f7b72e', '#f5be3f', '#f3c550'), tower, 'bend')
  inside(tower, () => {
    for (let i = 0; i < 190; i++) {
      const x = between(26, 36),
        y = between(1, 41)
      stroke(chance() > 0.36 ? '#fbd56a77' : '#e58a2c55', [[x, y], [x + between(-0.25, 0.1), y - between(1, 4)]], between(0.1, 0.42))
    }
    const cracks = [
      [[27.4, 38.8], [27.9, 34], [27.7, 30], [27.5, 23], [27.4, 16.4], [27.1, 12]],
      [[28.3, 39.2], [28.6, 35], [28.5, 31.6]],
      [[30.1, 39.8], [30.5, 35], [30.2, 30], [30, 23], [29.6, 16], [28.6, 11], [28.1, 7], [28.6, 3]],
      [[32.6, 40.6], [33, 35], [32.6, 29], [32.3, 23], [31.8, 16], [31.2, 11], [30.4, 7], [30, 3], [29.4, 0]],
      [[35, 41], [35.2, 34], [34.8, 28], [34.5, 21], [34, 15], [33.2, 10], [32.5, 6], [31.6, 2], [31.2, 0]],
      [[36, 20], [35.8, 13], [35, 8], [34.4, 4], [33.6, 0]],
    ]
    // seen from the street most of them are thin and brown; only three are blue
    cracks.forEach((points, i) => {
      stroke('#c8632f', points.map(([x, y]) => [x - 0.16, y]), 0.24, 0.5)
      if (i % 2 === 0) stroke(navy, points, 0.17, 0.5)
      else stroke('#7d3a35', points, 0.13, 0.5)
    })
    for (let i = 0; i < 17; i++) {
      const x = 26.4 + i * 0.6,
        y = 38.6 + i * 0.22
      stroke(i % 6 === 1 ? navy : '#d8703a', [[x, y], [x + 0.3, y - 1.6], [x + 0.8, y - between(2.2, 3.8)]], 0.22)
    }
  })
  for (const [x, y, r] of [[26.4, 39.4, 0.62], [27.6, 40.2, 0.7], [28.9, 40.5, 0.66], [30.2, 41.6, 0.7], [31.4, 42.2, 0.72], [32.8, 42.6, 0.74], [34.2, 42.9, 0.72], [35.5, 43, 0.7]]) {
    shape(lemon, [[x - 0.9, y - 1.7], [x - 0.5, y - 0.7], [x + 0.6, y - 0.8], [x + 0.9, y - 1.6]], true)
    crown(x, y, r, r * 1.35, '#275a4d')
    crescent(x, y + 0.2, r * 0.8, '#a8bd58')
  }

  // everything below was read off the side view
  const low = (points) => points.map(([x, y]) => [lean(x, y), y])
  const water = low([[21.2, 0], [21.6, 2], [22.3, 4], [23.6, 5.6], [24.1, 7], [24.3, 8.1], [25, 8.4], [25.3, 9.4], [25.7, 10.8], [26.3, 12], [27, 12], [27.2, 9.2], [27.4, 7.4], [26.9, 6.2], [26.7, 5.2], [27.6, 4.2], [28.4, 3], [28.8, 1.5], [28.9, 0]])
  shape('#f1b02e', low([[26, 3], [26, 8], [29.4, 8], [29.4, 1], [28.2, 1]]))
  // slabs of rock between the tree and the water
  const slabs = low([[17, 0], [17.6, 4.4], [19, 7], [21, 9.4], [22.4, 11], [24.8, 10.6], [25.2, 8.4], [24, 6], [22.3, 4], [21.4, 0]])
  shape(rise(0, 10, '#d9adab', '#d4a3ae', '#dba6b0'), slabs, 'bend')
  inside(slabs, () => {
    for (let i = 0; i < 40; i++) {
      const x = between(17, 24),
        y = between(1, 10)
      stroke(chance() > 0.5 ? '#eccfc966' : '#b27f8c55', [[x, y], [x + between(0.3, 0.8), y - between(0.6, 2)]], between(0.1, 0.35))
    }
    for (const [color, r, ...points] of [
      [navy, 0.7, [17.1, 4], [17.9, 2.2], [18.2, 0]], [red, 0.5, [18, 5.6], [19.3, 3.4], [20.2, 1.4], [20.7, 0]], [navy, 0.3, [18.6, 5.4], [19.8, 3.2], [20.9, 0.4]],
      [red, 0.55, [20.9, 8.8], [21.5, 6.4], [22, 4], [22, 2.4], [21.4, 0.6]], [navy, 0.3, [21.6, 9.4], [22.6, 7.4], [23.4, 5.6]], [navy, 0.42, [22.4, 11], [23.6, 9.2], [24.6, 7.8]], [red, 0.3, [23, 11], [24.4, 9.4]],
    ])
      stroke(color, low(points), r, 0.5)
    shape(red, low([[22.9, 5], [23.9, 7.8], [24.4, 7.9], [24, 5.6], [22.8, 4.4]]))
  })
  shape(rise(0, 12, '#4163b6', river, '#5379c6', '#466fbe'), water, 'bend')
  inside(water, () => {
    for (let i = 0; i < 70; i++) {
      const y = between(0, 8),
        x = lean(between(21.4, 28.6), y)
      stroke(chance() > 0.45 ? '#8fb0de88' : '#30479b77', [[x, y], [x + (x - 25) * 0.12, y - 0.8], [x + (x - 25) * 0.34, y - between(1.4, 2.6)]], between(0.14, 0.4))
    }
    shape('#b7d0e6', low([[24.8, 7.6], [24.9, 9.1], [27.4, 9.1], [27.4, 7.6]]))
    for (let i = 0; i < 9; i++) stroke('#eef5f8', low([[25 + i * 0.28, 9], [25 + i * 0.28, 7.7]]), 0.1)
    const stone = low([[23.3, 0], [23.7, 1.7], [24.3, 3.2], [24.9, 4.2], [25.5, 3.2], [26, 1.7], [26, 0]])
    shape('#efb43c', stone, true)
    shape('#e2752f', low([[24.8, 0], [24.9, 2.2], [25.3, 3.2], [26, 1.6], [26, 0]]), true)
    stroke(red, low([[24.4, 0.4], [24.8, 1.5], [25.3, 0.6]]), 0.24)
  })

  // the yard: red cliff foot, yellow ground, the shade of a tree
  shape('#c93f3a', low([[4.2, 3], [4.4, 6.4], [6.8, 6.8], [8.2, 6.4], [8.2, 3]]))
  shape('#ecd45c', low([[2.8, 0], [3.7, 1.8], [4.5, 3.4], [8.2, 3.6], [8.2, 0]]))
  shape(navy, low([[5.8, 0.6], [5.5, 2.4], [6.4, 4.4], [7, 5.4], [8.2, 5.2], [8.2, 0.7]]), true)
  for (const q of [[[5.6, 3.3], [6.5, 3.7], [7.4, 3.5]], [[6.3, 1.4], [6.6, 2.4], [6.5, 3.4]], [[6.4, 2.4], [7.2, 2.7], [8, 2.3]], [[7, 1], [7.3, 1.9], [7.9, 1.5]], [[6.9, 4.6], [7, 5.6]]]) stroke('#efe0a0', low(q), 0.24, 0.5)

  // the poplar in front of the rose cliff
  for (const [x, y, a, b] of [[7, 8.4, 0.72, 3.6], [6.6, 13.4, 0.72, 3.4], [6.5, 18.2, 0.66, 3.4], [6.4, 23.2, 0.5, 3], [6.35, 27.2, 0.36, 2.6]]) {
    crown(x, y, a, b, y < 10 ? '#262f66' : '#1f5a5e')
    crown(x - a * 0.25, y + b * 0.35, a * 0.5, b * 0.5, y < 10 ? '#1d5258' : '#33826f')
    stroke(lemon, [[x - a * 0.92, y - b * 0.2], [x - a * 0.86, y + b * 0.34], [x - a * 0.3, y + b * 0.92]], 0.2)
  }
  // the bushes behind the roof
  const hedge = [[8.3, 8], [8.1, 11], [8.6, 13.2], [9.6, 13.6], [10.6, 12.4], [11.4, 13.8], [12.7, 15.2], [14.4, 15.8], [16.4, 15.6], [18.6, 15.8], [20, 14.6], [20.4, 12], [20, 8], [18, 5]]
  shape(leaf, hedge, true)
  inside(hedge, () => {
    for (const [x, y, r] of [[9.4, 12.6, 1], [12.3, 14.2, 0.8], [13.8, 15, 0.9], [15.4, 14.9, 0.8], [17, 15, 0.8], [18.5, 14.8, 0.8], [13, 13.2, 0.7], [16.2, 13.5, 0.8], [18, 13.3, 0.7], [19.3, 13.6, 0.6]]) {
      crown(x, y - 0.6, r, r * 1.3, '#256058')
      crescent(x, y, r, lemon, 1.3)
    }
  }, true)
  // the great round tree
  const oak = low([[17.6, 4.4], [16.8, 7], [16.7, 10], [17, 13], [18, 15], [19.6, 15], [20.9, 13.6], [21.5, 11], [21.3, 8], [20.4, 5.6], [19.2, 4.2]])
  shape('#1d4a52', oak, true)
  inside(oak, () => {
    for (let j = 0; j < 7; j++)
      for (let i = 0; i < 4; i++) {
        const y = 14 - j * 1.6 + between(-0.35, 0.35),
          r = between(0.45, 0.85),
          x = lean(17.2 + i * 1.2 + (j % 2) * 0.55 + between(-0.2, 0.2), y)
        crown(x, y - 0.7, r * 1.1, r * 1.7, ['#235a62', '#1a4550', '#2a6564'][(i + j) % 3])
        if (chance() > 0.18) crescent(x, y, r * 0.85, lemon, between(1.2, 1.7))
      }
  }, true)
  // the thin cypresses
  for (const [x, y, a, b, color] of [[15.7, 17.4, 0.6, 3.2, '#27696b'], [15.8, 21.4, 0.46, 2.6, '#3a6fa0'], [12.2, 17.2, 0.3, 1.8, '#2a5f50']]) {
    crown(x, y, a, b, color)
    stroke(lemon, [[x - a * 0.95, y - b * 0.3], [x - a * 0.7, y + b * 0.4], [x - a * 0.1, y + b * 0.95]], 0.2)
  }
  // bushes with a bright rim above the river
  for (const [x, y, a] of [[21.5, 14.4, 0.95], [22.4, 12.6, 1.05], [24.6, 14.2, 1], [23.8, 11.9, 0.9], [25.6, 12.2, 0.75], [20.7, 12.9, 0.7]]) {
    crown(x, y, a, a * 1.15, '#1c484f')
    crescent(x, y + 0.35, a * 0.98, lemon, 1.05)
  }

  // the house with the flat roof
  const front = low([[8, 0], [8.1, 5.6], [8.8, 7], [12, 5.7], [14.5, 4.7], [16.6, 4.3], [17.4, 2.4], [17.4, 0]])
  shape(rise(0, 7, '#f1b23c', '#efa534', '#e78a33', '#e27c33'), front)
  inside(front, () => {
    for (let i = 0; i < 60; i++) {
      const y = between(0.4, 6.4),
        x = lean(between(8, 16), y)
      stroke(chance() > 0.5 ? '#f6c65699' : '#dc6a2c77', [[x, y], [x + between(1, 3), y - between(-0.1, 0.5)]], between(0.12, 0.35))
    }
    shape('#e27a34', low([[14.6, 0], [14.7, 4.6], [16.6, 4.3], [17.4, 2.4], [17.4, 0]]))
  })
  shape(navy, low([[9.5, 4], [9.6, 5.2], [10, 5.1], [10, 3.8]]))
  const roof = low([[8.7, 7.1], [9.3, 8.3], [13, 8.7], [16.9, 8.3], [17, 5], [15.6, 4.4], [14.3, 4.7], [12, 5.8]])
  shape('#efdc62', roof)
  stroke('#8a3d2c', low([[8.6, 7], [11.9, 5.7], [14.4, 4.6], [16.7, 4.2]]), 0.22, 0.6)
  // the shadows of the dancers
  for (const [x, l] of [[11.8, 1], [12.9, 1.3], [14.2, 1.1], [15.4, 1.2]]) stroke(navy, low([[x - l * 0.5, 7.6], [x, 7], [x + l * 0.6, 7.3]]), 0.42)
  // the chimney
  shape('#ec8f36', low([[9.8, 7.8], [9.8, 10], [10.3, 11.2], [10.8, 10.2], [10.8, 7.8]]))
  shape(navy, low([[10.8, 7.8], [10.8, 10.1], [11.2, 9.6], [11.2, 7.8]]))
  shape(navy, low([[10.1, 9], [10.1, 9.9], [10.5, 9.9], [10.5, 9]]))
  // six women in a row, hand in hand
  for (const [x, y, dress, sleeve] of [[11.9, 8, '#3f55b4', '#df7c3a'], [12.7, 8.4, '#30479b', '#e9b85c'], [13.4, 7.9, '#b79acb', '#df7c3a'], [14.1, 8.3, '#2b3476', '#cf4530'], [14.9, 8.1, '#cf4a5e', '#3f55b4'], [15.7, 7.9, '#d1604a', '#e9b85c']]) {
    shape(dress, low([[x - 0.52, y - 0.5], [x - 0.2, y + 2.6], [x + 0.2, y + 2.7], [x + 0.55, y - 0.3]]))
    stroke(sleeve, low([[x - 0.45, y + 2.3], [x, y + 2.8], [x + 0.45, y + 2.4]]), 0.36, 0.6)
    crown(lean(x, y + 3.7), y + 3.7, 0.19, 0.42, '#c98a5e')
    stroke('#3a2430', low([[x - 0.16, y + 3.9], [x + 0.02, y + 4.3], [x + 0.2, y + 3.9]]), 0.16, 0.7)
  }
  c.restore()
  glaze(c, w, h, chance)
}

// Every tile has been through the kiln: a little lighter or darker than its
// neighbour, brush marks, fine cracks, and a dark joint all around.
function glaze(c, w, h, chance) {
  const a = w / columns,
    b = h / courses
  // the milky coat of the glaze, and the dust of a street with cars
  c.fillStyle = 'rgba(247,240,232,.13)'
  c.fillRect(0, 0, w, h)
  for (let j = 0; j < courses; j++)
    for (let i = 0; i < columns; i++) {
      const v = chance()
      c.fillStyle = v > 0.5 ? `rgba(255,240,214,${(v - 0.5) * 0.24})` : `rgba(28,20,34,${(0.5 - v) * 0.22})`
      c.fillRect(i * a, j * b, a, b)
      const x = (i + chance()) * a
      c.fillStyle = 'rgba(255,255,255,.07)'
      c.fillRect(x, j * b, a * 0.1, b)
    }
  c.strokeStyle = 'rgba(38,30,40,.2)'
  c.lineWidth = Math.max(0.5, a * 0.012)
  c.beginPath()
  for (let i = 0; i < columns * courses * 1.6; i++) {
    let x = chance() * w,
      y = chance() * h
    c.moveTo(x, y)
    for (let k = 0; k < 3; k++) c.lineTo((x += (chance() - 0.5) * a * 0.7), (y += (chance() - 0.5) * b * 1.1))
  }
  c.stroke()
  c.fillStyle = 'rgba(58,52,56,.5)'
  for (let i = 0; i <= columns; i++) c.fillRect(i * a - a * 0.018, 0, a * 0.036, h)
  for (let j = 0; j <= courses; j++) c.fillRect(0, j * b - b * 0.03, w, b * 0.06)
}

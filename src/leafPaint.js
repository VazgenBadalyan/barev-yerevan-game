// One picture for every tree, bush and lawn of the city: sprays of leaves with
// the leaf shapes of Yerevan's trees, bare twigs for the winter, and barks.
// Everything is drawn here, so the player downloads nothing for it.
export const columns = 8
export const rows = 4
export const cells = {
  plane: 0, plane2: 1, mulberry: 2, elm: 3, ash: 4, maple: 5, poplar: 6, willow: 7,
  pine: 8, thuja: 9, spruce: 10, apricot: 11, fruit: 12, box: 14, grass: 15,
  twigs: 16, twigs2: 17, strands: 18, bush: 19, roses: 20, straw: 21,
  barkPlane: 24, barkElm: 25, barkPale: 26, barkPine: 27, barkFruit: 28, wood: 29,
}
const S = 256
const TAU = Math.PI * 2
// The same leaves on every visit.
export function dice(seed) {
  let s = (seed * 2654435761) >>> 0 || 1
  return (lo = 0, hi = 1) => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return lo + ((hi - lo) * s) / 4294967296
  }
}
const colour = (h, s, l) => `hsl(${h.toFixed(1)},${s.toFixed(1)}%,${l.toFixed(1)}%)`

// Leaf outlines, stalk at 0,0 and tip at 1,0.
const lobes = (c, points) => {
  c.beginPath()
  c.moveTo(0, 0)
  for (let i = 0; i < points.length; i++) {
    const [x, y, u, v] = points[i]
    c.quadraticCurveTo(x, y, u, v)
  }
  for (let i = points.length - 1; i > 0; i--) {
    const [x, y] = points[i],
      [, , u, v] = points[i - 1]
    c.quadraticCurveTo(x, -y, u, -v)
  }
  c.quadraticCurveTo(points[0][0], -points[0][1], 0, 0)
  c.closePath()
}
const outlines = {
  // Broad, with five pointed lobes.
  plane: (c) => lobes(c, [[-0.16, 0.22, 0.04, 0.5], [0.24, 0.44, 0.34, 0.4], [0.46, 0.5, 0.68, 0.56], [0.64, 0.4, 0.68, 0.31], [0.84, 0.16, 1, 0]]),
  maple: (c) => lobes(c, [[-0.1, 0.16, -0.02, 0.42], [0.16, 0.26, 0.28, 0.24], [0.44, 0.42, 0.74, 0.56], [0.58, 0.3, 0.6, 0.17], [0.8, 0.13, 1, 0]]),
  mulberry: (c) => lobes(c, [[-0.16, 0.3, 0.16, 0.4], [0.6, 0.42, 1, 0]]),
  elm: (c) => lobes(c, [[0.06, 0.3, 0.42, 0.29], [0.8, 0.24, 1, 0]]),
  poplar: (c) => lobes(c, [[0.02, 0.44, 0.24, 0.42], [0.58, 0.3, 1, 0]]),
  narrow: (c) => lobes(c, [[0.2, 0.14, 0.5, 0.11], [0.8, 0.07, 1, 0]]),
}
function leaf(c, shape, x, y, size, angle, hue, sat, light) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  outlines[shape](c)
  c.fillStyle = colour(hue, sat, light)
  c.fill()
  // One half catches more of the sky than the other: paler, not greener. A leaf of
  // a few dots needs no clean edge there.
  c.fillStyle = colour(hue + 4, sat * 0.62, light + 8)
  if (size > 14) {
    c.save()
    c.clip()
    c.fillRect(-0.3, -0.8, 1.4, 0.8)
    c.restore()
    c.lineWidth = 0.035
    c.strokeStyle = colour(hue + 4, sat * 0.55, light + 14)
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(0.9, 0)
    c.stroke()
  } else {
    c.beginPath()
    c.moveTo(0.04, 0)
    c.quadraticCurveTo(0.42, -0.4, 0.96, 0)
    c.fill()
  }
  c.restore()
}
const line = (c, points, width, style) => {
  c.lineWidth = width
  c.strokeStyle = style
  c.beginPath()
  c.moveTo(...points[0])
  if (points.length === 3) c.quadraticCurveTo(...points[1], ...points[2])
  else for (const p of points.slice(1)) c.lineTo(...p)
  c.stroke()
}

// A spray grows from the middle of the lower edge: a bent shoot, side shoots at
// uneven distances, and small twigs on those. The leaves behind are darker.
function spray(c, r, { shape, size, count, hue, sat, light, spread = 1, side = 6, wood = '#6b6046', droop = 0 }) {
  const bend = r(-26, 26),
    stems = [[[S / 2, S - 2], [S / 2 + bend, S * 0.55], [S / 2 - bend * 0.4 + r(-14, 14), 24]]]
  const on = ([a, b, d], t) => [0, 1].map((k) => a[k] * (1 - t) ** 2 + 2 * b[k] * t * (1 - t) + d[k] * t * t)
  const inside = (v) => Math.max(20, Math.min(S - 20, v))
  const shoot = (a, dir, l, curl) => {
    const b = [a[0] + Math.cos(dir) * l * 0.5, a[1] + Math.sin(dir) * l * 0.5]
    return [a, b, [inside(b[0] + Math.cos(dir + curl) * l * 0.5), inside(b[1] + Math.sin(dir + curl) * l * 0.5)]]
  }
  for (let i = 0; i < side; i++) {
    const t = 0.06 + (0.8 * (i + r(-0.35, 0.35))) / side,
      k = i % 2 ? 1 : -1,
      dir = -Math.PI / 2 + k * r(0.55, 1.3) * (1 - 0.25 * t) + k * droop
    const own = shoot(on(stems[0], Math.max(0.03, t)), dir, S * 0.47 * spread * (1 - 0.5 * t) * r(0.62, 1.1), -k * r(-0.35, 0.8))
    stems.push(own)
    for (let q = 0; q < 2; q++) stems.push(shoot(on(own, r(0.3, 0.75)), dir + (q ? 1 : -1) * r(0.4, 1), S * 0.15 * r(0.6, 1.3), r(-0.5, 0.5)))
  }
  for (const s of stems) line(c, s, s === stems[0] ? 3.6 : 1.8, wood)
  const places = []
  for (let i = 0; i < count; i++) {
    const s = stems[Math.floor(r(0, stems.length))],
      t = 1 - r() ** 1.3 * 0.92,
      [x, y] = on(s, t),
      [u, v] = on(s, Math.max(0, t - 0.08))
    const along = Math.atan2(y - v, x - u)
    const layer = i / count,
      big = size * r(0.7, 1.12) * (1 - 0.18 * layer)
    let a = along + r(-1.35, 1.35) + droop * 1.2 * Math.sign(Math.cos(along) || 1)
    // Keep every leaf inside its own square.
    const margin = 7
    for (let k = 0; k < 6; k++) {
      const X = x + Math.cos(a) * big,
        Y = y + Math.sin(a) * big
      if (X > margin && X < S - margin && Y > margin && Y < S - margin) break
      a += 1.05
    }
    if (x < margin || x > S - margin || y < margin) continue
    leaf(c, shape, x, y, big, a, hue + r(-7, 7), sat + r(-6, 6), light - 11 + 17 * layer + r(-3, 3))
    places.push([x, y])
  }
  return places
}
// Pairs of small leaves on a long stalk: ash, pagoda tree, walnut.
function feathers(c, r, { size, hue, sat, light, many = 15, pairs = 6 }) {
  line(c, [[S / 2, S - 2], [S / 2 + r(-16, 16), S * 0.6], [S / 2, S * 0.24]], 4, '#6d6550')
  for (let i = 0; i < many; i++) {
    const t = i / many,
      y = S * (0.98 - 0.72 * t),
      a = -Math.PI / 2 + (i % 2 ? 1 : -1) * r(0.4, 1.35) * (1 - 0.4 * t),
      l = r(74, 100)
    let x = S / 2,
      v = y,
      b = a
    const d = light - 9 + 14 * t
    for (let k = 1; k <= pairs; k++) {
      b += Math.cos(b) * 0.09
      const X = x + (Math.cos(b) * l) / pairs,
        Y = v + (Math.sin(b) * l) / pairs
      line(c, [[x, v], [X, Y]], 1.6, colour(hue, sat * 0.8, d - 4))
      x = X
      v = Y
      if (x < 24 || x > S - 24 || v < 22 || v > S - 20) break
      if (k > 1) for (const s of [-1, 1]) leaf(c, 'elm', x, v, size * r(0.85, 1.1), b + s * r(0.8, 1.15), hue + r(-6, 6), sat, d + r(-3, 3))
      if (k === pairs) leaf(c, 'elm', x, v, size, b, hue, sat, d + 3)
    }
  }
}
function needles(c, r, { hue, sat, light, length, count, side = 5 }) {
  const stems = [[[S / 2, S], [S / 2, 24]]]
  for (let i = 0; i < side; i++)
    for (const k of [-1, 1]) {
      const y = S * (0.92 - (0.66 * i) / side),
        l = (S * 0.44 - 8) * (1 - (0.7 * i) / side)
      stems.push([[S / 2, y], [S / 2 + k * l, y - l * 0.45]])
    }
  for (const [a, b] of stems) line(c, [a, b], 3, '#5b4a36')
  for (let i = 0; i < count; i++) {
    const [a, b] = stems[Math.floor(r(0, stems.length))],
      t = r(0.1, 1.02),
      x = a[0] + (b[0] - a[0]) * t,
      y = a[1] + (b[1] - a[1]) * t,
      along = Math.atan2(b[1] - a[1], b[0] - a[0]) + (r() < 0.5 ? 1 : -1) * r(0.3, 1.15),
      l = length * r(0.7, 1.1)
    const X = Math.max(4, Math.min(S - 4, x + Math.cos(along) * l)),
      Y = Math.max(4, Math.min(S - 4, y + Math.sin(along) * l))
    line(c, [[x, y], [X, Y]], 2.3, colour(hue + r(-6, 6), sat, light - 9 + (15 * i) / count + r(-3, 3)))
  }
}
// Fine branches without leaves, with a little snow on top of each.
function bare(c, r, hanging) {
  const grow = (x, y, a, l, w, depth) => {
    const X = x + Math.cos(a) * l,
      Y = y + Math.sin(a) * l
    if (X < 6 || X > S - 6 || Y < 6 || Y > S - 3) return
    line(c, [[x, y], [X, Y]], w, colour(32, 7, r(27, 40)))
    if (!hanging && w > 1.4 && Math.abs(Math.cos(a)) > 0.3) line(c, [[x, y - w * 0.6], [X, Y - w * 0.6]], w * 0.4, '#e3e9f0')
    if (!depth) return
    grow(X, Y, a + r(-0.25, 0.25), l * 0.84, w * 0.76, depth - 1)
    grow(X, Y, a + r(0.4, 0.85), l * 0.72, w * 0.62, depth - 1)
    if (r() < 0.85) grow(X, Y, a - r(0.4, 0.85), l * 0.72, w * 0.62, depth - 1)
  }
  if (hanging)
    for (let i = 0; i < 15; i++) {
      const x = 14 + i * 16,
        end = r(150, 246)
      line(c, [[x, 4], [x + r(-7, 7), end * 0.5], [x + r(-10, 10), end]], 4, colour(42, 16, r(34, 46)))
    }
  else {
    grow(S / 2, S - 2, -Math.PI / 2, 60, 6.5, 5)
    grow(S / 2, S - 30, -Math.PI / 2 - 0.8, 48, 4, 4)
    grow(S / 2, S - 30, -Math.PI / 2 + 0.8, 48, 4, 4)
  }
}
function bark(c, r, base, marks) {
  c.fillStyle = colour(...base)
  c.fillRect(-4, -4, S + 8, S + 8)
  marks()
}
const furrows = (c, r, dark, pale, many) => {
  for (let i = 0; i < many; i++) {
    const x = r(0, S),
      y = r(-20, S),
      l = r(24, 74)
    line(c, [[x, y], [x + r(-9, 9), y + l * 0.5], [x + r(-6, 6), y + l]], r(2, 6), i % 3 ? dark : pale)
  }
}

// Sizes follow the size a spray has on the tree (treeShapes.js): a leaf of a plane
// is as long as a hand, one of an elm or a mulberry half of that.
const draw = {
  plane: (c, r) => spray(c, r, { shape: 'plane', size: 21, count: 215, hue: 88, sat: 25, light: 31, side: 9 }),
  plane2: (c, r) => spray(c, r, { shape: 'plane', size: 19.5, count: 235, hue: 85, sat: 26, light: 34, side: 10 }),
  mulberry: (c, r) => spray(c, r, { shape: 'mulberry', size: 15, count: 270, hue: 96, sat: 25, light: 28, side: 10 }),
  elm: (c, r) => spray(c, r, { shape: 'elm', size: 11, count: 430, hue: 92, sat: 22, light: 29, side: 12 }),
  ash: (c, r) => feathers(c, r, { size: 13, hue: 90, sat: 24, light: 32, many: 30, pairs: 9 }),
  maple: (c, r) => spray(c, r, { shape: 'maple', size: 18.5, count: 210, hue: 92, sat: 26, light: 30, side: 10 }),
  poplar: (c, r) => spray(c, r, { shape: 'poplar', size: 11, count: 420, hue: 90, sat: 21, light: 33, side: 12, spread: 0.85 }),
  willow: (c, r) => {
    for (let i = 0; i < 15; i++) {
      const x = 16 + i * 16 + r(-5, 5),
        lean = r(-12, 12),
        end = r(170, 248)
      line(c, [[x, 4], [x + lean, end]], 2, '#8a8b4c')
      for (let k = 0; k < end / 8; k++) {
        const t = (k * 8) / end
        leaf(c, 'narrow', x + lean * t, 6 + k * 8, r(17, 25), Math.PI / 2 + (k % 2 ? 1 : -1) * r(0.3, 0.8), 82 + r(-5, 7), 25, 32 + (i % 4) * 4 + r(-3, 3))
      }
    }
  },
  pine: (c, r) => needles(c, r, { hue: 92, sat: 19, light: 30, length: 40, count: 760, side: 4 }),
  thuja: (c, r) => needles(c, r, { hue: 92, sat: 25, light: 25, length: 21, count: 900, side: 8 }),
  spruce: (c, r) => needles(c, r, { hue: 140, sat: 10, light: 29, length: 19, count: 900, side: 8 }),
  apricot: (c, r) => spray(c, r, { shape: 'mulberry', size: 14, count: 260, hue: 92, sat: 26, light: 32, side: 10 }),
  fruit: (c, r) => {
    spray(c, r, { shape: 'mulberry', size: 14, count: 250, hue: 92, sat: 26, light: 32, side: 10 })
    // Fruit of 4 cm in pairs and single, partly behind a leaf. As large discs they
    // looked like coins hung into the tree.
    for (let i = 0; i < 11; i++) {
      const x = r(48, S - 48),
        y = r(50, S - 60)
      for (let k = 0; k < (i % 3 ? 1 : 2); k++) {
        const u = x + k * 8,
          v = y + k * 3
        c.fillStyle = colour(33, 70, 50)
        c.beginPath()
        c.arc(u, v, 4.3, 0, TAU)
        c.fill()
        c.fillStyle = colour(39, 74, 60)
        c.beginPath()
        c.arc(u - 1.2, v - 1.3, 2.3, 0, TAU)
        c.fill()
      }
      leaf(c, 'mulberry', x + r(-7, 7), y - 6, 13, r(0, TAU), 92, 26, 33)
    }
  },
  box: (c, r) => {
    c.fillStyle = colour(100, 24, 13)
    c.fillRect(-4, -4, S + 8, S + 8)
    for (let i = 0; i < 2400; i++) {
      const x = r(0, S),
        y = r(0, S),
        a = r(0, TAU),
        l = 17 + (17 * i) / 2400 + r(-4, 4),
        h = 97 + r(-9, 7)
      // Leaves that cross an edge come back on the other side.
      for (const u of [-S, 0, S]) for (const v of [-S, 0, S]) if (x + u > -10 && x + u < S + 10 && y + v > -10 && y + v < S + 10) leaf(c, 'elm', x + u, y + v, 9.5, a, h, 23, l)
    }
  },
  grass: (c, r) => {
    for (let i = 0; i < 120; i++) {
      const x = r(20, S - 20),
        h = r(70, 225),
        lean = r(-46, 46),
        end = Math.max(5, Math.min(S - 5, x + lean))
      line(c, [[x, S], [x, S - h * 0.6], [end, S - h]], r(2.4, 4.4), colour(r(66, 90), r(20, 30), r(25, 42)))
    }
  },
  straw: (c, r) => {
    for (let i = 0; i < 80; i++) {
      const x = r(24, S - 24),
        h = r(60, 230),
        end = Math.max(5, Math.min(S - 5, x + r(-60, 60)))
      line(c, [[x, S], [x, S - h * 0.6], [end, S - h]], r(2, 3.4), colour(r(36, 48), r(12, 22), r(40, 60)))
      if (h > 170) line(c, [[end, S - h], [end + r(-6, 6), S - h + 20]], 5, colour(38, 24, 52))
    }
  },
  twigs: (c, r) => bare(c, r),
  twigs2: (c, r) => bare(c, r),
  strands: (c, r) => bare(c, r, true),
  bush: (c, r) => spray(c, r, { shape: 'elm', size: 11, count: 430, hue: 94, sat: 22, light: 30, side: 12 }),
  roses: (c, r) => {
    // A blossom sits where a leaf sits, never beside the twig.
    const places = spray(c, r, { shape: 'elm', size: 11, count: 400, hue: 100, sat: 22, light: 27, side: 12 }).filter(([x, y]) => x > 22 && x < S - 22 && y > 22 && y < S * 0.74)
    for (let i = 0; i < 17; i++) {
      const [x, y] = places[Math.floor(r(0, places.length))],
        [h, s, l] = [[348, 66, 52], [338, 62, 66], [10, 30, 90], [352, 70, 42]][i % 4]
      for (let k = 0; k < 6; k++) {
        c.fillStyle = colour(h, s, l - 6 + k * 2)
        c.beginPath()
        c.arc(x + Math.cos(k * 1.05) * 4.6, y + Math.sin(k * 1.05) * 4.6, 5.4 - k * 0.3, 0, TAU)
        c.fill()
      }
    }
  },
  // Old bark comes off the plane trees in flakes: olive, cream and grey side by side.
  barkPlane: (c, r) =>
    bark(c, r, [52, 13, 66], () => {
      const tones = [[66, 9, 59], [46, 18, 75], [58, 9, 62], [44, 16, 70], [70, 10, 54], [50, 17, 78]]
      for (let i = 0; i < 420; i++) {
        const x = r(0, S),
          y = r(0, S),
          w = r(4, 14),
          h = w * r(0.9, 1.9),
          t = tones[Math.floor(r(0, 6))]
        c.fillStyle = colour(t[0], t[1], t[2] + r(-4, 4))
        for (const u of [-S, 0, S]) {
          c.beginPath()
          for (let k = 0; k < 8; k++) {
            const a = (k / 8) * TAU,
              e = 0.72 + 0.42 * Math.abs(Math.sin(k * 2.1 + i))
            c.lineTo(x + u + Math.cos(a) * w * e, y + Math.sin(a) * h * e)
          }
          c.fill()
        }
      }
    }),
  barkElm: (c, r) => bark(c, r, [30, 13, 33], () => furrows(c, r, '#2f2822', '#6d6053', 210)),
  barkPale: (c, r) => bark(c, r, [44, 10, 58], () => furrows(c, r, '#77705f', '#b8b3a2', 90)),
  barkPine: (c, r) => bark(c, r, [26, 13, 37], () => furrows(c, r, '#3b3027', '#85705c', 160)),
  barkFruit: (c, r) => bark(c, r, [20, 13, 28], () => furrows(c, r, '#2e221c', '#5d4b40', 110)),
  wood: (c, r) => bark(c, r, [30, 18, 42], () => furrows(c, r, '#5b4937', '#8b745a', 60)),
}

export function paintAtlas(c, scale = 1) {
  c.lineCap = c.lineJoin = 'round'
  for (const [name, n] of Object.entries(cells)) {
    c.save()
    c.scale(scale, scale)
    c.translate((n % columns) * S, Math.floor(n / columns) * S)
    c.beginPath()
    c.rect(0, 0, S, S)
    c.clip()
    draw[name](c, dice(n + 11))
    c.restore()
  }
}
// Behind the gaps lies the average colour of the leaves, so that small
// versions of the picture get no dark rims.
export function fillGaps(data, width, height) {
  const w = width / columns,
    h = height / rows
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < columns; i++) {
      const sum = [0, 0, 0]
      let n = 0
      for (let y = j * h; y < (j + 1) * h; y += 2)
        for (let x = i * w; x < (i + 1) * w; x += 2) {
          const k = (y * width + x) * 4
          if (data[k + 3] < 200) continue
          for (let q = 0; q < 3; q++) sum[q] += data[k + q]
          n++
        }
      if (!n) continue
      const mean = sum.map((v) => v / n)
      for (let y = j * h; y < (j + 1) * h; y++)
        for (let x = i * w; x < (i + 1) * w; x++) {
          const k = (y * width + x) * 4,
            a = data[k + 3]
          if (a > 200) continue
          const t = a / 200
          for (let q = 0; q < 3; q++) data[k + q] = data[k + q] * t + mean[q] * (1 - t)
        }
    }
  return data
}

// The brass between the steel plates of the letters: knots, vines, birds and fish as in
// old manuscripts, cut from sheet and engraved. Drawn by hand in the same hundredths of
// a sheet as the letters. A list of strokes, no browser code:
//   ['s', path, width]  a band of brass, 'r' the same with round ends      ['f', path]  a cut piece
//   ['e', path, width]  a line engraved       ['x', path]  a hole through the sheet
const f = (n) => Math.round(n * 1000) / 1000
// The path through a matrix [a, b, c, d, e, f] as a canvas has it. Only M L C Q Z.
const move = (path, m) =>
  path.replace(/[MLCQ][^MLCQZ]*/g, (piece) => {
    const n = piece.slice(1).match(/-?(?:\d+\.?\d*|\.\d+)/g).map(Number),
      out = []
    for (let i = 0; i < n.length; i += 2) out.push(f(m[0] * n[i] + m[2] * n[i + 1] + m[4]), f(m[1] * n[i] + m[3] * n[i + 1] + m[5]))
    return piece[0] + out.join(' ')
  })
const place = (list, m) => {
  const k = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]))
  return list.map(([kind, d, w]) => [kind, move(d, m), w && f(w * k)])
}
const turn = (x, y, r, angle = 0, flip = 1) => {
  const a = (angle * Math.PI) / 180
  return [Math.cos(a) * r, Math.sin(a) * r, -Math.sin(a) * r * flip, Math.cos(a) * r * flip, x, y]
}
const line = (pts) => 'M' + pts.map(([x, y]) => f(x) + ' ' + f(y)).join('L')
const ring = (x, y, r) => {
  const k = 0.5523 * r
  return `M${f(x - r)} ${f(y)}C${f(x - r)} ${f(y - k)} ${f(x - k)} ${f(y - r)} ${f(x)} ${f(y - r)}C${f(x + k)} ${f(y - r)} ${f(x + r)} ${f(y - k)} ${f(x + r)} ${f(y)}C${f(x + r)} ${f(y + k)} ${f(x + k)} ${f(y + r)} ${f(x)} ${f(y + r)}C${f(x - k)} ${f(y + r)} ${f(x - r)} ${f(y + k)} ${f(x - r)} ${f(y)}Z`
}
// A curl that winds to its middle, thick at the beginning: [centre, radius, angle where it
// begins, turns, direction].
function curl(x, y, r, from, turns = 1.4, way = 1, w = 2.6) {
  const out = [],
    n = Math.round(22 * turns)
  let run = []
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      a = (from * Math.PI) / 180 + way * t * turns * 2 * Math.PI,
      q = r * (1 - 0.83 * t ** 0.8)
    run.push([x + Math.cos(a) * q, y + Math.sin(a) * q])
    if (run.length === 5 || i === n) {
      out.push(['r', line(run), f(w * (1 - 0.4 * t))])
      run = [run.at(-1)]
    }
  }
  out.push(['f', ring(x + 0.1 * w, y, w * 0.5)])
  return out
}
// Bands that go over and under each other in turn, each with two lines along it.
function weave(strands, w) {
  const all = strands.map((pts) => {
    const n = pts.length,
      p = []
    for (let i = 0; i < n; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n]
      const k = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 1.1))
      for (let j = 0; j < k; j++) p.push([ax + ((bx - ax) * j) / k, ay + ((by - ay) * j) / k])
    }
    return p
  })
  const cuts = []
  for (let a = 0; a < all.length; a++)
    for (let b = a + 1; b < all.length; b++)
      for (let i = 0; i < all[a].length; i++) {
        const [px, py] = all[a][i], [qx, qy] = all[a][(i + 1) % all[a].length]
        for (let j = 0; j < all[b].length; j++) {
          const [rx, ry] = all[b][j]
          if (Math.abs(rx - px) + Math.abs(ry - py) > 5) continue
          const [sx, sy] = all[b][(j + 1) % all[b].length]
          const d = (qx - px) * (sy - ry) - (qy - py) * (sx - rx)
          if (Math.abs(d) < 1e-9) continue
          const t = ((rx - px) * (sy - ry) - (ry - py) * (sx - rx)) / d,
            u = ((rx - px) * (qy - py) - (ry - py) * (qx - px)) / d
          if (t >= 0 && t < 1 && u >= 0 && u < 1) cuts.push({ a, i, b, j })
        }
      }
  // Along a band the crossings change: over, under, over.
  for (let a = 0; a < all.length; a++) {
    const mine = cuts.filter((c) => c.a === a || c.b === a).map((c) => ({ c, at: c.a === a ? c.i : c.j })).sort((p, q) => p.at - q.at)
    mine.forEach(({ c }, k) => {
      if (c.over === undefined) c.over = k % 2 ? a : c.a === a ? c.b : c.a
    })
  }
  const band = (pts, closed) => {
    const d = line(pts) + (closed ? 'Z' : '')
    return [['e', d, w + 0.8], ['s', d, w], ['e', d, w * 0.2]]
  }
  const out = all.flatMap((p) => band(p, true))
  for (const c of cuts) {
    const p = all[c.over],
      at = c.over === c.a ? c.i : c.j,
      n = p.length,
      reach = Math.ceil((w * 0.75) / 1.1) + 1
    const part = []
    for (let k = -reach; k <= reach; k++) part.push(p[(at + k + n) % n])
    out.push(...band(part, false))
  }
  return out
}
const lens = (x, y, long, half, upright) => {
  // Straight sides, a pointed arch at both ends.
  const side = [[1, 0], [0.93, 0.36], [0.84, 0.72], [0.72, 0.94], [0.62, 1], [-0.62, 1], [-0.72, 0.94], [-0.84, 0.72], [-0.93, 0.36]]
  const p = [...side, ...side.map(([u, v]) => [-u, -v])].map(([u, v]) => [u * long, v * half])
  return p.map(([u, v]) => (upright ? [x + v, y + u] : [x + u, y + v]))
}
// The square knot that stands on its corner.
function knot(x, y, r, angle = 0, w = 0.13) {
  const a = (angle * Math.PI) / 180
  const strands = [lens(0, 0, 1, 0.16), lens(0, 0, 1, 0.16, true), lens(-0.42, 0, 0.58, 0.16, true), lens(0.42, 0, 0.58, 0.16, true), lens(0, -0.42, 0.58, 0.16), lens(0, 0.42, 0.58, 0.16)]
  return weave(strands.map((s) => s.map(([u, v]) => [x + r * (u * Math.cos(a) - v * Math.sin(a)), y + r * (u * Math.sin(a) + v * Math.cos(a))])), w * r)
}
// Four lobes, a square and two loops through each other, with curls where the lobes meet.
function flowerKnot(x, y, r) {
  const four = [],
    n = 64
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * 2 * Math.PI,
      b = ((a + Math.PI / 4) % (Math.PI / 2)) - Math.PI / 4
    const q = 0.57 * Math.cos(b) + Math.sqrt(Math.max(0, 0.42 ** 2 - (0.57 * Math.sin(b)) ** 2))
    four.push([q * Math.cos(a), q * Math.sin(a)])
  }
  const s = 0.62
  const square = [[-s, -s], [s, -s], [s, s], [-s, s]]
  const loop = (l, h) => [[-l + 0.12, -h], [l - 0.12, -h], [l, -h + 0.12], [l, h - 0.12], [l - 0.12, h], [-l + 0.12, h], [-l, h - 0.12], [-l, -h + 0.12]]
  const out = weave([four, square, loop(0.76, 0.26), loop(0.26, 0.76)].map((p) => p.map(([u, v]) => [x + u * r, y + v * r])), 0.085 * r)
  for (const k of [0, 1, 2, 3]) {
    const a = 45 + 90 * k,
      c = Math.cos((a * Math.PI) / 180), d = Math.sin((a * Math.PI) / 180)
    // Fans in the corners of the square.
    for (const t of [-28, -14, 0, 14, 28]) {
      const g = ((a + t) * Math.PI) / 180
      out.push(['s', `M${f(x + c * r * 0.36)} ${f(y + d * r * 0.36)}L${f(x + c * r * 0.36 + Math.cos(g) * r * 0.36)} ${f(y + d * r * 0.36 + Math.sin(g) * r * 0.36)}`, 0.055 * r])
    }
    for (const z of [-1, 1]) out.push(...curl(x + c * r * 0.7 - z * d * r * 0.12, y + d * r * 0.7 + z * c * r * 0.12, 0.1 * r, a + 180, 1.1, z, 0.045 * r))
  }
  return out
}
// Half a palmette: the tip at 0,0 and the broad foot at x = 1, y from -1 to 1. A stem that
// winds into a large curl, a small one at the tip, and leaves that wrap round both.
const palmHalf = [
  ['f', 'M0 0C.16 -.05 .26 -.03 .4 -.06C.6 -.1 .8 -.1 1 -.2L1 0Z'],
  ['r', 'M.22 -.02C.42 -.06 .72 -.16 .74 -.44', 0.1],
  ...curl(0.55, -0.44, 0.19, 0, 1.45, -1, 0.095),
  ['r', 'M.12 -.02C.24 -.08 .27 -.2 .2 -.27', 0.065],
  ...curl(0.145, -0.25, 0.075, 0, 1, -1, 0.055),
  ['f', 'M.8 -.5C.84 -.3 .92 -.22 1 -.2L1 -1C.9 -.98 .74 -.94 .62 -.8C.58 -.76 .5 -.76 .42 -.72C.6 -.72 .78 -.66 .8 -.5Z'],
  ['e', 'M.97 -.9C.8 -.86 .74 -.76 .8 -.66M.98 -.72C.88 -.68 .86 -.56 .92 -.44M.98 -.5C.94 -.42 .94 -.34 .98 -.28', 0.028],
  ['e', 'M.3 -.03C.5 -.05 .7 -.05 .92 -.1', 0.026],
]
const palm = (x, y, wide, high, angle = 0) => {
  const a = (angle * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a)
  return [1, -1].flatMap((k) => place(palmHalf, [c * wide, s * wide, -s * high * k, c * high * k, x, y]).map(([kind, d, w]) => [kind, d, w && Math.max(0.35, w)]))
}
// A vine of S-shaped stems, one below the other: a curl above, a curl below, a clasp in
// between and a pointed leaf at every bend.
const vine = (x, y, step, r, n, way = 1, w = 2.4) => {
  const out = []
  for (let i = 0; i < n; i++) {
    const s = i % 2 ? -way : way,
      cy = y + step * i
    out.push(...curl(x, cy, r, s > 0 ? 180 : 0, 1.55, s > 0 === (i % 2 === 0) ? way : way, w))
    if (i + 1 < n) out.push(['r', `M${f(x - s * r)} ${f(cy)}C${f(x - s * r)} ${f(cy + step * 0.55)} ${f(x + s * r)} ${f(cy + step * 0.45)} ${f(x + s * r)} ${f(cy + step)}`, w])
    out.push(['f', `M${f(x + s * r * 0.9)} ${f(cy + r * 0.1)}C${f(x + s * r * 1.45)} ${f(cy + r * 0.35)} ${f(x + s * r * 1.35)} ${f(cy + r * 1.05)} ${f(x + s * r * 0.75)} ${f(cy + r * 1.5)}C${f(x + s * r)} ${f(cy + r)} ${f(x + s * r * 0.95)} ${f(cy + r * 0.6)} ${f(x + s * r * 0.6)} ${f(cy + r * 0.5)}Z`])
  }
  return out
}
const scales = (rows) => rows.map(([x, y, r]) => ['e', `M${f(x - r)} ${f(y - r * 0.2)}C${f(x - r)} ${f(y + r * 0.9)} ${f(x + r)} ${f(y + r * 0.9)} ${f(x + r)} ${f(y - r * 0.2)}`, 0.55])
const field = (x0, y0, x1, y1, d, inside) => {
  const out = []
  for (let j = 0, y = y0; y < y1; y += d, j++) for (let x = x0 + (j % 2 ? d * 0.6 : 0); x < x1; x += d * 1.2) if (inside(x, y)) out.push([x, y, d * 0.6])
  return scales(out)
}
const eye = (x, y, r) => [['e', ring(x, y, r), r * 0.45], ['e', ring(x, y, r * 0.3), r * 0.5]]
const petals = (x, y, n, r, from = 0) => [
  ...Array.from({ length: n }, (_, i) => {
    const m = turn(x, y, r, from + (i * 360) / n)
    return place([['f', 'M.1 0C.4 -.5 1 -.42 1 0C1 .42 .4 .5 .1 0Z'], ['e', 'M.3 0L.85 0', 0.05]], m)
  }).flat(),
  ['f', ring(x, y, r * 0.3)],
  ['e', ring(x, y, r * 0.2), 0.5],
]
// Hearts round a middle, each with a leaf of three lobes and two curls inside, and a pair
// of small loops where two of them meet: the big round flower.
const rosette = (x, y, r, n, from) => {
  const wide = n === 4 ? 1 : 0.8
  const heart = `M.1 0C.3 -.2 .4 ${-0.62 * wide} .66 ${-0.66 * wide}C.92 ${-0.66 * wide} .86 -.22 1.02 0C.86 .22 .92 ${0.66 * wide} .66 ${0.66 * wide}C.4 ${0.62 * wide} .3 .2 .1 0Z`
  const part = [
    ['s', heart, 0.1],
    ['e', heart, 0.022],
    ['s', `M.3 ${-0.3 * wide}C.5 ${-0.46 * wide} .66 ${-0.4 * wide} .8 0C.66 ${0.4 * wide} .5 ${0.46 * wide} .3 ${0.3 * wide}`, 0.045],
    ['f', 'M.16 0C.3 -.03 .4 -.06 .46 -.14C.5 -.1 .54 -.08 .62 -.1C.62 -.04 .7 0 .8 0C.7 0 .62 .04 .62 .1C.54 .08 .5 .1 .46 .14C.4 .06 .3 .03 .16 0Z'],
    ...curl(0.4, -0.2, 0.1, 60, 1.2, 1, 0.055), ...curl(0.4, 0.2, 0.1, -60, 1.2, -1, 0.055),
    ['e', 'M.26 0L.7 0', 0.02],
  ]
  const out = []
  for (let k = 0; k < n; k++) {
    out.push(...place(part, turn(x, y, r * 0.98, from + (360 / n) * k)))
    for (const z of [-0.09, 0.09]) {
      const a = ((from + (360 / n) * (k + 0.5)) * Math.PI) / 180 + z
      out.push(['s', ring(x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86, r * 0.09), r * 0.045])
    }
  }
  return out
}
const tilted = (list, x, y, angle, sx = 1, sy = sx) => {
  const a = (angle * Math.PI) / 180
  return place(list, [Math.cos(a) * sx, Math.sin(a) * sx, -Math.sin(a) * sy, Math.cos(a) * sy, x, y])
}
const wing = [['f', 'M0 0C4 -5 12 -9 18 -9C16 -5 12 -1 7 2C4 3 1 3 0 0Z'], ['e', 'M3 0L15 -7M5 1L13 -4', 0.5]]
const bird = [
  ['f', 'M0 0C-1 -3 1 -5.4 4 -5.2C6.4 -5 7.4 -3 6.8 -.8C6 3 5 5 7 8C9 11 14 10 18 14C15 15 13 15 12 18C8 18 3 15 1.4 11C0 7 1.4 4 .8 2Z'],
  ['f', 'M.6 -2.2L-3.6 -.6L.7 .4Z'],
  ...eye(3.4, -2.4, 1),
  ['e', 'M3 5C5 5.4 6 5 6.6 4.4M3 8C5 8.4 7 8 8 7.4M5 12C8 12 11 12 13 13', 0.5],
]

const knots = (list) => list.flatMap((q) => knot(...q))
export const ornaments = {
  Ա: [[23, 19, 48, 79], [
    ...tilted(bird, 36.6, 25.8, 0, 0.42),
    ['f', 'M40 31C42 27 45 26 44 21C47 23 47 28 44 31C43 33 41 33 40 31Z'],
    ['s', 'M40.5 33L40.5 72', 1.8],
    ...[-1, 1].flatMap((s) => place([['f', 'M0 0C2 -4 6 -4 7 -1C5 -2 3 -1 2 2Z'], ['f', 'M0 9C3 4 6 3 7.4 -1C8.6 5 6 9 0 12Z'], ['f', 'M0 15C3 12 6 13 6.4 16C4.4 15 3 16 1 18Z'], ['f', 'M.6 23.6C3 20.8 6 21 7.6 23.4C6 25.8 3 25.8 .6 23.6Z'], ['e', 'M1.6 23.6L6 23.4', 0.5], ['f', 'M0 40C2 35 5 35 6.6 34C6 38 4 40 0 43Z']], [s, 0, 0, 1, 40.5, 32])),
    ['f', 'M40.5 68L38.6 73L40.5 77.5L42.4 73Z'],
    ['f', 'M42.6 61.6L35 63.4C33 59 26 58.6 24.6 64C23.4 69.6 28 73.4 33 69.4L35 67.4L42.6 68.2Z'],
    ['e', 'M27 64C27 61.6 31 61 33 64.4M26.8 66.4C28 69 31 69 33 67M35 63.6L35 67.4M36.6 63.2L42.4 62.8M36.6 64.8L42.4 64.6M36.6 66.4L42.4 66.4', 0.6],
  ]],
  Բ: [[31, 25, 49, 88], [
    ['s', 'M33.6 80C36 70 41 66 40.6 58C40 51 33 52 33.6 44C34 38 39 41 39.4 34', 2.6],
    ...tilted(bird, 36.4, 29, 0, 0.62), ...tilted(bird, 33.2, 37, 0, 0.5), ...tilted(bird, 43.6, 43.6, 0, -0.55, 0.55), ...tilted(bird, 33, 53.4, 0, 0.55),
    ['f', 'M35 62C39 57 43 57 48.4 50C48 60 43 66 39 71C36 76 35 82 32.6 86.6C32 78 32 69 35 62Z'],
    ['e', 'M37 63C41 60 44 57 46.6 54M36 67C40 65 43 62 45.4 59M34.4 72C36 71 38 70 39 69M34 77C35 76 36 75 36.6 74', 0.6],
    ['s', 'M35 74C37 76 37 78 39 79.4', 1.2],
  ]],
  Գ: [[21.5, 27, 37, 71], [...palm(36, 43, 14, 14.6, 180), ...palm(22, 56.4, 14.4, 14, 0)]],
  Դ: [[36, 25, 51.5, 103], [
    ['s', 'M38 27C45 24 49 30 47.6 35C46 41 38 40 38 47C38 52 46 53 49 52', 1.7],
    ['s', 'M38.4 48C37.6 53 39 57 43 60C47 63 49 66 48.4 72C48 78 40 75 40.4 80C41 86 46 90 49 101', 2],
    ...[[42, 34, -20], [45.6, 46, 150], [48.6, 37, 100]].flatMap(([x, y, a]) => tilted([['f', 'M0 4C-4 3 -5 0 -3.6 -2C-2.6 -1.6 -2 -2 -1.6 -4C-.8 -4 .8 -4 1.6 -4C2 -2 2.6 -1.6 3.6 -2C5 0 4 3 0 4Z'], ['e', 'M0 3L0 -3M0 2L-2.6 0M0 2L2.6 0', 0.45]], x, y, a, 0.95)),
    ...curl(41, 55, 2.6, 0, 1, -1, 1.3),
    ...petals(45.4, 65, 8, 6, 12),
    ['f', 'M39 80C38 74 42 72 45 74C48 75.6 50 74 50 71C51 78 48 80 45.4 80C43 80 44 84 45.6 87C47.6 91 49.6 95 49.6 100C46 95 40 88 39 80Z'],
    ...curl(47.4, 99.6, 1.9, 0, 1, 1, 1.1),
  ]],
  Ե: [[35, 33, 67, 74], [
    ...palm(36.6, 73, 37, 17.5, -56),
  ]],
  Զ: [[17, 17, 59, 67], [
    ['f', 'M19 31C22 23 29 19 37 18.6C41 17.4 44 18 48 21L47 28C51 34 50 42 51 45C52 51 52 57 51 60L43 58C39 60 32 63 26 66L23 62C32 58 40 55 41 48C41 42 37 35 32 34C28 35.6 25 36.6 24 36C22 34 20 33 19 31Z'],
    ['f', 'M48 28C52 32 56 34 58.6 38C54 40 51 42 50.6 43Z'], ['f', 'M33 34C32 38 35 40 38 40C41 38 41 36 40 34Z'],
    ...eye(27, 26.4, 2.4),
    ['e', 'M34 19.4C38 24 38 31 33 35.4M22 31.4C23 33.4 25 33 26 31.6', 0.8],
    ...field(37, 21, 50, 57, 3.1, (x, y) => (x > 36 + Math.max(0, y - 34) * 0.32 && x < 46.6 + Math.min(4, Math.max(0, y - 24) * 0.4)) ),
    ['e', 'M41 58C36 61 31 62.6 25 64.4M42 56C37 59 31 61 26 62.8M46 54L46 58.4M48.6 54L49 59M50.4 31L56 36.6M50.6 34L55 38.4M34.4 35L36.6 39M37 35L39 38.6', 0.55],
  ]],
  Է: [[-3.5, 19, 48.5, 71.5], knots([[22.5, 45, 25]])],
  Ը: [[34.5, 35, 64.5, 88], [
    ['f', 'M42 36C44 39 46 40 46 43L46 51L48 53L48 58L53 54L61 57L61 70L56 66L56 71L52 66L48 72L44 68L44 72L41 67L36.4 72L36.4 52L39 50L38.8 43C38.8 40 41 39 42 36Z'],
    ['x', 'M40.4 44.8L42 44.8L42 47L40.4 47ZM43.2 44.8L44.8 44.8L44.8 47L43.2 47Z'],
    ['e', 'M38.8 42.6L46 42.6M39 49.6L46 49.6M42.4 36.6L42.4 42M36.6 54L47.6 53.4M37.6 56L40 56L40 60L37.6 60ZM42 55.4L45 55.4L45 59.4L42 59.4ZM41.2 53.6L41.2 67M47.8 53.6L47.8 70M36.6 63L47.6 63M49 58L60.6 58.6M49 61L60.8 62M51 58.4L51 65M54 58.4L54 66M57 58.4L57 67', 0.55],
    ['s', 'M35.6 72L35.6 87M63 66L63 87M40 88L40 76L50 69.6L60 76L60 88', 1.7], ['s', 'M38 74L50 66.6L62 74M41 77L59 77', 1.2],
    ['s', 'M43 88C43 79 57 79 57 88', 1.6], ['s', 'M46 88C46 82.6 54 82.6 54 88', 1.1], ['f', 'M48.6 88C48.6 85.4 51.4 85.4 51.4 88Z'],
  ]],
  Թ: [[29, 24, 51, 66], palm(50, 44.6, 20.4, 20, 180)],
  ԺԻ: [[19, 36, 80, 106], knots([[68, 54, 18.6], [47, 66, 19], [29, 92, 17]])],
  Լ: [[28, 6.5, 51, 79], [
    ['f', 'M28.6 13.6L43 7L49.4 12.4L50.4 20.6L36 28.6L32.8 21.6Z'],
    ['e', 'M32.8 21.6L48 12.6M43.4 8.4L49 13.4M42 9L47.6 14.4M35 26L49.8 18.6M34.4 24.4L49.4 16.8M35.6 27.4L50 20', 0.55],
    ['f', 'M43.2 40C40 34 38 32 34.6 31.4C38 30 41 31 43 33C44 29 46.6 26.6 49.6 25.6C47.6 30 46.4 35 45.4 40C46.6 48 47 56 46 64C45.4 70 44 74 41.6 78.4C38 76 34.4 71 35 66C36 58 42.4 52 43.2 40Z'],
    ['f', 'M42 46L38 44.6L40.4 50Z'], ['f', 'M46 47L49 45.4L46.4 51Z'], ['f', 'M35.4 64L32 62.4L34.6 70Z'], ['f', 'M46 66L49 63.6L45.4 71Z'],
    ['e', 'M35.6 66.4C39 64.6 43 64.8 46 66.6M36.6 70C39 68 42.6 68 44.6 70M37 32C40 33 42 35 43.4 37.4M48 27.6C46 31 45 34 44.6 37M41.8 71L41.8 78', 0.6],
    ...field(39, 48, 46, 64, 2.4, (x, y) => x > 43 - (y - 46) * 0.3 && x < 45.6), ...eye(38.6, 71.6, 1),
  ]],
  Խ: [[29.5, 18, 71, 81], [
    ['s', 'M31 21C32 28 41 24 40 29M31 34C40 38 41 46 33 52M33 71C31 60 44 58 45 48', 3.6],
    ['e', 'M31 35C38 38 39 45 33 50M33 69C33 61 43 58 44 50', 0.7],
    ...curl(34, 47, 3.4, 90, 1.2, 1, 1.8), ...curl(41, 73, 4.4, 150, 1.4, 1, 2.6), ['f', 'M34 80C35 76 38 76 40 77.6C38 79 36 80 34 80Z'],
    ...curl(58.6, 38, 3, 90, 1.2, 1, 2), ['s', 'M57 45C64 42 68 43 70 45M57 60C60 53 66 57 70 56M58 68C62 60 66 62 70 60', 3.4], ...curl(65, 49.6, 4.6, -90, 1.5, 1, 2.4),
  ]],
  Ծ: [[31, 42, 57.6, 89], palm(32, 63.4, 24.6, 24)],
  Կ: [[31, 17, 61, 72], [
    ['f', 'M33 45C33 37 37 32 44 30C51 28 53 24 54.6 18C57 23 56 28 59 31C60 36 59 41 57 44C56 38 52 34 46 33.6C39 33.4 36 38 36 45C36 50 40 54 46 56C51 57.6 55 57 57.6 52L57.6 70C54 62 47 60 41 57C36 54 33 51 33 45Z'],
    ['x', 'M53 31C56 29 58 33 56 36C55 34 54.4 32.6 53 31ZM52 58C54 55 56.6 57 56 61C54.6 60 53 59.4 52 58Z'],
    ...curl(42, 40, 4.4, 170, 1.3, 1, 2.4), ['f', 'M46 38C50 40 50 45 47.6 48C46 44 44 42 44 40Z'], ...curl(43, 50, 4, 200, 1.4, -1, 2.2), ['e', 'M35 42C37 35 44 31.6 50 31.6M36 51C40 57 48 59 55 60', 0.6],
  ]],
  Հ: [[41.5, 32, 83.5, 76], knots([[62.5, 53.8, 20.6]])],
  Ձ: [[2, 24.5, 64, 85.5], flowerKnot(33, 55, 30)],
  Ղ: [[25, 29, 50, 77], palm(26, 53, 23.4, 23)],
  Ճ: [[8, 27, 61, 77], [
    ['f', 'M22 32L23.4 36L20 37C16 40 15 46 15.6 51L9 54.6C10 57 13 57.6 16 57C16 62 19 67 24 70C28 62 30 54 32 44C32 40 34 38 33 36C31 40 29 42 27 42C30 40 32 38 31 36L28 36L31.4 34.4C31 31 28 30.6 26 32L24.6 29.4L24 32Z'],
    ['f', 'M35 54C40 52 45 53 48 56C52 59 53 63 54 68C55 72 56 74 60 75L58.6 76C54 75.4 52.6 73 52 69C51 65 50 63 48.6 62C48 66 50 70 52 74L49 75C46 71 44 68 44 65L40 66C41 70 40 73 38.6 75.6L33 75.6C35 73 36 70 34 66C32 62 33 57 35 54Z'],
    ...eye(24.6, 35, 1.2), ['e', 'M20 42C22 44 26 44 28 43M22 58C22 50 26 46 32 38M25 62C25 54 28 50 32 43M28 60C28 55 30 52 32 48M16 53L19 56M36 58C38 62 38 64 37 68M45 58C47 60 48 61 48.4 63', 0.7],
  ]],
  Մ: [[21, 41, 35.5, 80], palm(22, 62, 12.6, 18)],
  Յ: [[1.5, 24, 72.5, 91], [
    ['f', 'M2 27C7 26 9 29 11 32C14 26 19 24.4 23 26C26 27.6 27 31 25 35L12 40C9 34 7 29 2 27Z'], ['e', 'M4 27.6C8 29 10 34 12.4 38.6', 0.7], ['s', 'M15 34C15 29 21 28 21.6 32', 1.6],
    ['s', 'M20 47C27 49 25 58 32 62C42 66 62 60 67 70C71 78 69 85 65 89', 4.4], ['e', 'M23 49C27 53 26 60 34 63.4C44 66 60 62 65.6 71C69 78 67 84 64 87', 0.7],
    ['s', 'M36 52C34 58 42 61 45 56M46 57C50 50 48 49 50 46C52 50 54 57 57 58', 2.8], ['f', ring(48, 60.6, 2.2)],
    ['f', 'M39 72C44 69 48 74 49 70C52 74 47 78 46.6 80C49 84 54 88 60 89.4C52 90 46 86 44 80C43 76 42 74 39 72Z'],
    ...curl(56, 77.6, 6.4, 160, 1.6, 1, 3.6), ['f', 'M60 81L69 88L66.6 90.4L58 84Z'],
  ]],
  Ն: [[44, 30, 69, 83], [
    ['s', 'M46 60C46 52 54 50 59 54C64 58 64 66 65 74C65.6 78 65 80 64 82', 3.4], ...curl(55, 60, 6, 90, 1.7, 1, 2.8), ['s', 'M50 68C55 66 62 64 66 62', 3],
    ['f', 'M52 47C58 49 58 42 60 40C63 38 65 36 67.6 31.4C68 37 66 41 63.6 43C66 45 65 49 61 49C59 48.6 59 46.6 60 46C57 50 54 51 51 50.6Z'], ['f', 'M56 70C62 68 66 74 64.4 82C62 78 60 74 56 70Z'], ['e', 'M50 56C56 51 61 56 62.6 64M58 72C61 73 63 76 63.6 79', 0.7],
  ]],
  ՇՈ: [[25.5, 28.5, 74, 101], [
    ['f', 'M29 41C27 33 31 29 36 30C39 30.4 40 33 39 36C37 40 34 42 34.6 47C36 50 42 46 47 48L51 58L49 61L42 60.6C34 58 27 51 29 41Z'], ['f', 'M39 31.6L43 32L39.4 34Z'], ...eye(35.4, 33, 1.7),
    ...field(29, 40, 40, 58, 2.9, (x, y) => x > 28.6 + Math.max(0, y - 46) * 0.9 && x < 33.4 + Math.max(0, y - 44) * 0.7), ...curl(41, 52, 3, 180, 1.3, 1, 0.9).map(([k, d, w]) => [k === 'f' ? 'f' : 'e', d, w]), ['e', 'M44 49C45 53 47 56 50 58M42 59C44 56 46 57 49 60', 0.6],
    ...vine(67, 64, 13.6, 4.4, 3, 1, 2.2),
  ]],
  Չ: [[3.5, 18, 67, 81], rosette(35, 50, 31, 4, 45)],
  Պ: [[8, 18.5, 65, 84], rosette(36, 50.5, 31, 5, 54)],
  Ջ: [[2, 19.5, 71, 90], knots([[37.6, 57, 32.4, 0]])],
  Ռ: [[35, 22, 61, 73.5], [
    ['f', 'M35.6 23C37 28 42 30 45 35C52 36 58 42 60 48C59 56 53 60 46 60C40 61 38 66 36 72.6Z'], ['x', 'M41 38C46 34 54 40 55 47C55.6 53 50 57 44 55.6C39 54 37.6 43 41 38Z'],
    ...curl(47.6, 43, 3.6, 150, 1.3, 1, 2.2), ...curl(49, 52, 3, -30, 1.3, 1, 2), ['f', 'M42 47C44 53 47 54.6 51 54C47 58 41 55 42 47Z'], ['f', 'M50 41C53 42 54 45 53 48C51.4 46 50 44 50 41Z'],
    ['e', 'M36.6 32C40 32 42 34 41 37M37 60C40 58 43 58.6 45 59M57 47L58.6 49M37 27L37 34M37 58L37 68', 0.7], ['e', ring(41, 34.6, 1.3), 0.6],
  ]],
  Ս: [[39, 18, 56, 82], [...vine(47, 28, 20, 5.6, 3, 1, 2.8), ['f', 'M50 26C54 24 52 20 53.6 18.6L54.6 30C53 34 51 36 48 37Z']]],
  Վ: [[60, 10, 97.6, 88], [
    ['f', 'M63.4 11C66 15 71 14 71.4 19C72 23 68 25 65 23C70 26 69 30 65 30C71 32 76 28 79.6 33L77 43C78 44 82 43 84 45C87 42 88 44 89 46L97 47.6L89 50C88 52 86 53 84 51C82 53 78 52 77 53L79.6 63C76 68 71 65 67 68C72 71 73 76 70 80C67 84 65 86 62 87C64 80 62 72 66 66C70 62 75 63 76 60L73 50L63.4 49L63.4 46L73 45L76 37C74 33 68 36 64 32C62 26 63 18 63.4 11Z'],
    ['f', 'M78 32C80 28 80 27 78 25C82 26 83 28 82.6 30C85 28 86 28 88 29C85 31 84 35 80 36Z'], ['f', 'M78 64C80 68 80 69 78 71C82 70 83 68 82.6 66C85 68 86 68 88 67C85 65 84 61 80 60Z'],
    ...[[70, 39, 1], [70, 57, -1]].flatMap(([x, y, s]) => tilted([['f', 'M0 5C-5 5 -6 0 -3 -2C-3 0 -1.6 1 -1 -1C-1.4 -4 0 -5 0 -6C1.6 -5 2 -4 1.6 -1C2 1 4 0 4 -2C7 1 5 5 0 5Z']], x, y, 0, 0.95, 0.95 * s)),
    ['e', 'M80 46C83 46 85 47.6 88 47.6M80 50C83 50 85 48.6 88 48.4M65 15C67 17 69 17 69.6 19M65 70C68 72 69 76 67 80', 0.6], ...curl(67, 26, 2.4, 0, 1, 1, 1.2),
  ]],
  Տ: [[14, 16.5, 88, 86], [...flowerKnot(51, 50.5, 34), ...curl(47, 21, 2.6, 0, 1.2, 1, 1.4)]],
  ՐՑ: [[18.5, 21, 75.5, 110], [
    ['s', 'M50 37L63 37', 2.4], ['f', 'M50 33C53 28 56 26 59 23C62 30 66 28 68 26C70 30 66 34 62 34C59 34 58 32 57 30C56 34 53 35 50 33Z'], ['f', 'M50 40C53 39 55 40 56.4 43C58 40 60 41 64 42C62 48 56 52 50 53L50 48C53 47 54 44 50 42Z'], ['f', 'M54 36L56.4 33L58.4 36L56.4 40Z'],
    ['f', 'M41 42C37 46 38 49 34 50C27 51 26 58 19.6 60C26 62 26 70 33 73C37 71 40 74 45 69C42 67 40 66 39 63C37 68 32 69 30 65C34 66 36 62 34 60C36 58 34 54 30 55C32 51 37 52 39 56C40 53 42 52 42 48Z'], ['e', 'M23 59.6L34 59.8M36 51C38 52 39 53 39.6 54.4', 0.7],
    ['s', 'M40 80C42 88 52 85 60 86C68 87 73 92 72 100C71.6 103 71 104 70 105', 3], ['s', 'M46 82C49 86 53 84 55 81C57 84 60 84 62 82', 2], ['f', 'M50 91C53 90 55 93 57 90C59 94 55 96 55 98C57 102 61 104 66 105C60 107 54 103 52 98C52 95 52 93 50 91Z'],
    ...curl(63, 95.6, 5, 160, 1.6, 1, 2.8), ['f', 'M66 98L74 104L72 106.4L64 101Z'],
  ]],
  ՈՒ: [[1, 19, 71, 86.5], [...knots([[27, 44.6, 25.4]]), ...vine(62, 44, 17, 5.4, 3, -1, 2.6), ['f', 'M61 40C66 38 64 34 68.6 32C69 40 67 46 62 48Z'], ['s', 'M61.4 48L61.4 56', 2.6]]],
  Փ: [[24, 9, 81.5, 74.5], [
    ...weave([lens(52, 44, 30, 12, true), lens(43, 44, 28, 8, true).map(([x, y]) => [x + (y - 40) * 0.42, y]), lens(61, 44, 28, 8, true).map(([x, y]) => [x - (y - 40) * 0.42, y]), lens(52, 37, 24, 7), lens(52, 58, 24, 8)], 3.2),
    ...[30, 58].flatMap((x) => tilted([['f', 'M0 9C-1 4 -6 2 -6 -4C-3 -2 -2 -1 -2 -7C0 -9 1 -9 2 -7C2 -1 3 -2 6 -4C6 2 1 4 0 9Z'], ['e', 'M0 7L0 -5M0 5C-2 3 -3 1 -4 -2M0 5C2 3 3 1 4 -2', 0.5]], x, 28, 0, 1)),
    ['s', 'M80 41C80 50 78 56 72 58', 2],
  ]],
  Ք: [[23.5, 20.5, 64, 78], knots([[43, 49.6, 28]])],
}

import list from './plainWalls.json' with { type: 'json' }
import { dress, read } from './frontDress.js'
import { isStone } from './wallCode.js'

// Walls that stand open to a street and had nothing on them, in houses drawn by
// hand. The list comes from ideas/run/tmp/oldfronts/boxes40.mjs: every wall of more
// than 70 square metres that one can see, with next to no glass in it. What the
// photos show on such sides: a row of windows for each floor, less regular than in
// front, or on halls stone piers with a band of small panes below the eaves.
// The low houses of the lanes were found by ideas/run/tmp/southcentre/blank.mjs: walls
// without any glass, 8 m long or more, up to 18 m from the middle of a street.
// An entry is the number of the wall and its length. The length matters: some houses
// come in several parts with one id, and each part counts its walls from zero.
export function plainWall(b, k) {
  const walls = list[b.id]
  if (!walls) return false
  const p = b.pts[k],
    q = b.pts[(k + 1) % b.pts.length],
    long = Math.hypot(p.x - q.x, p.z - q.z)
  return walls.some(([n, w]) => n === k && Math.abs(w - long) < 0.2)
}

const stir = (n) => {
  n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d)
  n = Math.imul(n ^ (n >>> 12), 0x297a2d39)
  return (n ^ (n >>> 15)) >>> 0
}
const wood = [0x6b4630, 0xd9d4c8, 0x8d9b93, 0x7d5a42]
// foot and top in metres above the sea, grade(x) the pavement.
export function fillPlain(f, id, k, floors, foot, top, grade, busy) {
  const w = f.width,
    h = top - foot,
    own = stir((id | 0) + 31 * k),
    { base } = f.b.notes
  // Pipes, slits and boards of the drawing stay, and nothing is put over them. Single
  // blocks of another shade are part of the wall and are cut like it.
  const { flats, bent } = read(f, base.at)
  const block = (o) => isStone(o.kind) && o.z < 0.06 && o.r - o.l < 1.2 && o.hi - o.lo < 0.8
  const taken = [...flats, ...bent].filter((o) => (o.r - o.l < 0.7 * w || o.hi - o.lo > 0.5) && !(o.r - o.l > 0.7 * w && o.z < 0.09) && !block(o))
  const free = (l, r, lo, hi) => !taken.some((o) => o.l < r && o.r > l && o.lo < hi && o.hi > lo)
  const pane = (x, lo, wide, high, small) => {
    if (!free(x - wide / 2 - 0.15, x + wide / 2 + 0.15, lo - 0.2, lo + high + 0.1)) return
    const n = stir(own + Math.round(x * 13) * 71 + Math.round(lo * 5) * 977),
      old = n % 10 < 4
    f.panel(x, lo, lo + high, 0.057, wide, small ? 0x7b7c78 : old ? wood[(n >>> 4) & 3] : 0xecebe6, small ? 52 : old ? 49 : 48)
  }
  const hall = floors <= 2 && w > 13 && h / floors > 3.6
  if (hall) {
    const n = Math.max(2, Math.round(w / 5.4)),
      span = w / n
    for (let i = 0; i <= n; i++) {
      const x = Math.max(-w / 2 + 0.25, Math.min(w / 2 - 0.25, (i - n / 2) * span)),
        lo = grade(x) - 0.3
      if (!free(x - 0.3, x + 0.3, lo + 1, top - 0.5)) continue
      f.panel(x, lo, top - 0.3, 0.14, 0.5, base.tint, 32, 0.94)
      for (const s of [-1, 1]) f.quad([[x + s * 0.25, lo, 0], [x + s * 0.25, lo, 0.14], [x + s * 0.25, top - 0.3, 0.14], [x + s * 0.25, top - 0.3, 0]], 21, base.tint, null, 0.8)
    }
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5 - n / 2) * span
      pane(x, top - Math.min(2.5, h * 0.4), span - 1.5, Math.min(1.5, h * 0.24), true)
    }
    return
  }
  const rows = Math.max(1, Math.min(floors, Math.floor(h / 2.7))),
    step = h / rows,
    n = Math.max(1, Math.round(w / (3.3 + (own % 7) / 10))),
    span = w / n
  // One column in some of these walls belongs to stairs or bathrooms.
  const narrow = n > 2 && own % 3 ? (own >>> 5) % n : -1
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * span
    for (let j = 0; j < rows; j++) {
      const low = j ? foot + j * step : Math.max(foot, grade(x))
      if (!j && (busy?.(x, 0.9) || low > foot + 1)) continue
      if (i === narrow) pane(x, low + 1.35, 0.72, Math.min(0.9, step - 1.9), false)
      else pane(x, low + 0.92, Math.min(1.46, span * 0.52), Math.min(1.5, step - 1.35), false)
    }
  }
}
export function plainFront(f, add, id, k, floors, top, h, grade, busy) {
  const foot = Math.min(top - h, Math.max(grade(-f.width / 2), grade(f.width / 2)))
  return dress(f, add, { id, front: false, floors, grade }, () => fillPlain(f, id, k, floors, foot, top, grade, busy))
}

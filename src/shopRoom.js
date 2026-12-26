import { elevation } from './elevation.js'
import { boardOf, glassOf, topOf } from './shopFronts.js'
import { isStone, isWindow } from './wallCode.js'

// storefronts.js draws the front of a mapped shop over the wall, with the name on a board
// above the glass. A pier, a rain pipe or the bracket of a balcony at that place would cut
// through the word. It ends above the board instead, as where a shopkeeper has boxed it in.
// A foot of rubble or a dark band that lies on the wall would hide the glass of the shop:
// there it gets an opening.
const least = 0.1, // what lies flatter is behind the glass of the shop anyway
  most = 1.3, // and what stands farther out belongs to the pavement: a kiosk, a string of flags
  slim = 0.9
// An opening from l to r and up to high in a flat piece whose corners start at n. What is
// left of the piece on the other side and above becomes a piece of its own.
function open(writer, n, [L, R, LO, HI], l, r, high) {
  l = Math.max(l, L)
  r = Math.min(r, R)
  high = Math.min(high, HI)
  const { ids } = writer,
    parts = [[L, l, LO, HI], [r, R, LO, HI], [l, r, high, HI]].filter(([a, b, c, d]) => b - a > 0.02 && d - c > 0.02),
    from = {}
  for (const [name, size] of [['pos', 3], ['colors', 3], ['tex', 2]]) from[name] = Array.from(writer[name].subarray(n * size, (n + 4) * size))
  const kind = ids[n],
    tier = writer.tier[n >> 2]
  // Somewhere on the old piece: u and v go from 0 to 1.
  const put = (m, corner, u, v) => {
    for (const [name, size] of [['pos', 3], ['colors', 3], ['tex', 2]])
      for (let j = 0; j < size; j++) {
        const [a, b, c, d] = [0, 1, 2, 3].map((k) => from[name][k * size + j])
        writer[name][(m + corner) * size + j] = (a + (b - a) * u) * (1 - v) + (d + (c - d) * u) * v
      }
  }
  if (!parts.length) parts.push([l, l, LO, LO])
  parts.forEach(([a, b, c, d], k) => {
    let m = n
    if (k) {
      if (writer.count + 4 > writer.capacity) writer.grow(writer.capacity * 2)
      m = writer.count
      writer.count += 4
      writer.ids.fill(kind, m, m + 4)
      writer.tier[m >> 2] = tier
    }
    const u = [a, b].map((x) => (x - L) / (R - L)),
      v = [c, d].map((y) => (y - LO) / (HI - LO))
    put(m, 0, u[0], v[0])
    put(m, 1, u[1], v[0])
    put(m, 2, u[1], v[1])
    put(m, 3, u[0], v[1])
  })
}
// Every piece: left, right, low, high edge, how far it stands out, and where it is kept.
function measure(pos, i, { X, Z, cos, sin }) {
  const o = { l: Infinity, r: -Infinity, lo: Infinity, hi: -Infinity, z: -Infinity, i, box: null }
  for (let j = i; j < i + 12; j += 3) {
    const u = (pos[j] - X) * cos - (pos[j + 2] - Z) * sin,
      d = (pos[j] - X) * sin + (pos[j + 2] - Z) * cos
    if (u < o.l) o.l = u
    if (u > o.r) o.r = u
    if (d > o.z) o.z = d
    if (pos[j + 1] < o.lo) o.lo = pos[j + 1]
    if (pos[j + 1] > o.hi) o.hi = pos[j + 1]
  }
  return o
}
function sizeOf(box, { X, Z, cos, sin }) {
  const [x, y, z, w, h, d] = box,
    u = (x - X) * cos - (z - Z) * sin
  return { l: u - w / 2, r: u + w / 2, lo: y - h / 2, hi: y + h / 2, z: (x - X) * sin + (z - Z) * cos + d / 2, i: -1, box }
}
export function shopRoom(f, from, boxes, first, shops, byType) {
  const { X, cos, sin } = f,
    zero = f.Z,
    writer = f.b.writer,
    { count } = writer
  let { pos } = writer
  const all = []
  for (let i = from * 3; i < count * 3; i += 12) all.push(measure(pos, i, f))
  for (let i = first; i < boxes.length; i++) all.push(sizeOf(boxes[i], f))
  let cut = 0
  for (const q of shops) {
    if (q.role === 'atm') continue
    const at = (q.x - X) * cos - (q.z - zero) * sin,
      half = q.w / 2 - 0.05,
      top = elevation(q.x, q.z) + topOf(q.role),
      // The map puts some shops a hand behind their wall.
      off = Math.max(-0.05, Math.min(0, (q.x - X) * sin + (q.z - zero) * cos)),
      glass = glassOf(q.role) + off,
      face = boardOf(q.role) + off
    // Drawn by hand with a window of its own farther out: there the shop is done already.
    if (!byType) {
      let wide = 0
      for (const o of all) if (!o.box && isWindow(Math.floor(writer.ids[o.i / 3])) && o.z > 0.215 && o.z < 0.4 && o.lo < top - 1.2 && o.hi < top + 0.4) wide += Math.max(0, Math.min(o.r, at + half) - Math.max(o.l, at - half))
      if (wide > 0.9) continue
    }
    const here = all.filter((o) => o.z > least && o.z < most && o.lo < top - 0.001 && Math.abs((o.l + o.r) / 2 - at) < half && o.r - o.l < (byType ? q.w : slim))
    // What stands before the word, and all that belongs to it: its sides and its foot.
    const bad = here.filter((o) => o.z > face && o.lo < top - 0.14 && o.hi > top - 0.46)
    for (const o of here) {
      const m = (o.l + o.r) / 2
      if (!bad.some((v) => m > v.l - 0.08 && m < v.r + 0.08)) continue
      cut++
      if (o.box) {
        const high = Math.max(o.hi, top + 0.002)
        o.box[1] = (high + top) / 2
        o.box[4] = high - top
      } else for (let j = o.i + 1; j < o.i + 12; j += 3) if (pos[j] < top) pos[j] = top
      o.lo = top
    }
    // Windows of the house in the middle of the shop go, with their bars and sills.
    const panes = []
    for (let i = from * 3; i < count * 3; i += 12) {
      const kind = Math.floor(writer.ids[i / 3])
      if (!isWindow(kind) || kind > 55) continue
      const o = measure(pos, i, f)
      if (o.z < glass - 0.012 || o.z > 0.215 || o.r - o.l < 0.4 || o.hi > top + 0.4) continue
      if (Math.min(o.r, at + half) - Math.max(o.l, at - half) > Math.min(0.4, (o.r - o.l) / 2)) panes.push(o)
    }
    if (panes.length) {
      const gone = (o) => panes.some((v) => o.l > v.l - 0.25 && o.r < v.r + 0.25 && o.lo > v.lo - 0.3 && o.hi < v.hi + 0.3 && o.z > 0.02 && o.z < v.z + 0.3)
      for (let i = from * 3; i < count * 3; i += 12) if (gone(measure(pos, i, f))) for (let j = i + 1; j < i + 12; j += 3) pos[j] = top
      for (let i = boxes.length - 1; i >= first; i--) if (gone(sizeOf(boxes[i], f))) boxes.splice(i, 1)
      cut += panes.length
    }
    // Flat on the wall and before the glass. Behind the board nobody sees the edge.
    for (let i = from * 3, end = writer.count * 3; i < end; i += 12) {
      pos = writer.pos
      const kind = Math.floor(writer.ids[i / 3])
      if (!isStone(kind) && !(kind > 20 && kind < 30)) continue
      const u = [0, 3, 6, 9].map((j) => (pos[i + j] - X) * cos - (pos[i + j + 2] - zero) * sin),
        z = [0, 3, 6, 9].map((j) => (pos[i + j] - X) * sin + (pos[i + j + 2] - zero) * cos)
      const near = Math.min(...z)
      if (near < glass - 0.012 || near > face + 0.12 || Math.max(...z) - near > 0.002) continue
      const [l, r] = [u[0], u[1]],
        lo = pos[i + 1],
        hi = pos[i + 7]
      if (r - l < 0.3 || hi - lo < 0.3 || Math.abs(u[3] - l) + Math.abs(u[2] - r) + Math.abs(pos[i + 4] - lo) + Math.abs(pos[i + 10] - hi) > 0.004) continue
      const a = at - q.w / 2 + 0.02,
        b = at + q.w / 2 - 0.02,
        high = near > face - 0.02 ? top : top - (q.role ? 0.49 : 0.55)
      if (Math.min(b, r) - Math.max(a, l) < 0.1 || lo > high - 0.1) continue
      open(writer, i / 3, [l, r, lo, hi], a, b, high)
      cut++
    }
  }
  return cut
}

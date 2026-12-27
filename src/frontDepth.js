import { Color } from 'three'

// Real depth for the plainer stone fronts: corner piers, courses between the
// floors and a projecting base. They are single long boxes, which stay in view
// as far as roof edges do, so none of them appears while you walk up. Their
// separate stones are drawn by trimStone.js.

// The free stretches of a wall, leaving out doors and shops.
export function freeRuns(w, blocked, margin = 0.12, step = 0.1) {
  const runs = []
  let from = null
  const count = Math.max(1, Math.round(w / step))
  for (let i = 0; i <= count; i++) {
    const x = -w / 2 + (w * i) / count
    if (!blocked(x, margin)) from ??= x
    if (from != null && (i === count || blocked(x, margin))) {
      const to = blocked(x, margin) ? x - w / count : x
      if (to - from > 0.5) runs.push([from, to])
      from = null
    }
  }
  return runs
}

// ground is where the storeys start, foot and rise the lowest and highest
// pavement along the wall. clear is the wall left between a corner and a window.
export function frontDepth(add, { w, top, ground, foot, rise, floors, step, clear, seed, edge, base, piers, courses, blocked }) {
  const runs = freeRuns(w, blocked)
  // On a steep street a level base would hang in the air at one end.
  if (rise - foot < 0.9)
    for (const [a, b] of runs) {
      const x = (a + b) / 2,
        l = b - a,
        high = Math.max(ground, rise) + 0.5
      add(x, (foot - 0.4 + high) / 2, 0.03, l, high - foot + 0.4, 0.17, base)
      add(x, high + 0.035, 0.045, l, 0.085, 0.24, edge)
    }
  const wide = Math.min(0.42 + (seed % 4) * 0.07, clear)
  if (piers && wide > 0.27)
    for (const s of [-1, 1]) {
      const x = s * (w / 2 - wide / 2 + 0.02)
      if (blocked(x, wide / 2)) continue
      const low = rise - foot < 0.9 ? Math.max(ground, rise) + 0.57 : foot - 0.4
      add(x, (low + top - 0.02) / 2, 0.035, wide, top - 0.02 - low, 0.15, edge)
    }
  // Either every floor has its course, or only the first and the last.
  if (courses)
    for (let j = 1; j < floors; j++) {
      if (seed % 3 && j > 1 && j < floors - 1) continue
      const y = ground + step * j - 0.03
      if (y > top - 0.8) continue
      add(0, y, 0.045, w + 0.04, 0.11, 0.21, edge)
      add(0, y - 0.095, 0.03, w + 0.02, 0.08, 0.13, edge)
    }
}

// A flat stone frame around a window: four strips that meet the dark border
// without lying over it, so nothing flickers from afar. A plain one has only the
// lintel and the sill, as on blocks with hundreds of windows.
export function stoneFrame(f, x, lo, hi, w, tone, plain = false, wide = 0.18) {
  if (!plain) for (const s of [-1, 1]) f.panel(x + s * (w + wide) * 0.5, lo, hi, 0.032, wide, tone, 21)
  f.panel(x, hi, hi + 0.24, 0.032, w + wide * 2, tone, 21)
  f.panel(x, lo - 0.17, lo, 0.032, w + wide * 2, tone, 21)
}

// Trim is mostly cut from the stone of its wall. This moves a pale trim colour
// towards what the wall looks like: its tint on the mean of the stone picture.
const stones = [new Color().setRGB(0.42, 0.162, 0.132), new Color().setRGB(0.61, 0.455, 0.32)]
export function trimTone(edge, tint, kind, share) {
  const wall = new Color(tint).multiply(stones[kind > 0.5 ? 1 : 0])
  return new Color(edge).lerp(wall, share).getHex()
}

// Most fronts in the centre come from modules of their own. Instead of touching
// each, this reads a finished wall back: the panels and boxes just added to it say
// where its windows, doors, balconies and mouldings are. Depth goes only where the
// stone is clear, and only if the wall has none of that kind yet.
export function readWall(f, w, writer, first, trim, solids, shops = []) {
  const local = (X, Z) => {
    const x = X - f.X, z = Z - f.Z
    return [x * f.cos - z * f.sin, x * f.sin + z * f.cos]
  }
  const parts = []
  let main = null
  for (let n = first; n < writer.count; n += 4) {
    const q = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, z: -Infinity }
    for (let j = n * 3; j < n * 3 + 12; j += 3) {
      const [x, z] = local(writer.pos[j], writer.pos[j + 2]), y = writer.pos[j + 1]
      q.x0 = Math.min(q.x0, x); q.x1 = Math.max(q.x1, x)
      q.y0 = Math.min(q.y0, y); q.y1 = Math.max(q.y1, y)
      q.z = Math.max(q.z, z)
    }
    const kind = Math.floor(writer.ids[n] + 0.5)
    if (q.x1 - q.x0 > w * 0.8 && q.y1 - q.y0 > 5.2 && Math.abs(q.z) < 0.35) {
      // The outermost full skin is the wall one sees.
      if (!main || q.z >= main.z) main = { ...q, kind, color: [0, 1, 2].map((i) => writer.colors[n * 3 + i]) }
    } else parts.push(q)
  }
  if (!main) return null
  for (const [X, y, Z, l, h, d, yaw] of trim.slice(solids)) {
    const [x, z] = local(X, Z), along = Math.abs(Math.cos(yaw - f.yaw)), across = Math.sqrt(Math.max(0, 1 - along * along))
    const wide = (l * along + d * across) / 2
    parts.push({ x0: x - wide, x1: x + wide, y0: y - h / 2, y1: y + h / 2, z: z + (d * along + l * across) / 2 })
  }
  const tall = main.y1 - main.y0
  const wall = { main, tall, blocks: [], base: false, courses: [], piers: 0 }
  for (const q of parts) {
    if (q.z < main.z - 0.3 || q.x1 < -w / 2 || q.x0 > w / 2) continue
    const l = q.x1 - q.x0, h = q.y1 - q.y0
    if (l > w * 0.72 && h < 2.4) {
      if (q.y1 < main.y0 + 3.2) wall.base ||= q.z > main.z + 0.09
      else if (q.y1 < main.y1 - 1.3 && q.z > main.z + 0.03) wall.courses.push((q.y0 + q.y1) / 2)
      if (q.z > main.z + 0.03 && q.y0 > main.y0 + 2) wall.blocks.push({ ...q, wide: true })
      continue
    }
    // Pipes hang in front of the mouldings.
    if (l < 0.24 && h > 3) continue
    if (h > tall * 0.55 && l > 0.24 && l < 1.4 && Math.min(q.x0 + w / 2, w / 2 - q.x1) < 1) wall.piers++
    wall.blocks.push(q)
  }
  for (const q of shops) {
    const [x] = local(q.x, q.z)
    wall.blocks.push({ x0: x - q.w / 2 - 0.35, x1: x + q.w / 2 + 0.35, y0: main.y0, y1: main.y0 + 4.4, z: 1 })
  }
  return wall
}

// Heights where little interrupts the wall: between the storeys. A staircase
// window may stand in the way of up to a fifth of it.
export function clearBands(blocks, w, low, high, least = 0.34, most = 2.1) {
  const bands = [], step = 0.05
  let from = null
  for (let y = low; y <= high + step; y += step) {
    let taken = 0
    for (const q of blocks) if (q.y0 < y && q.y1 > y) taken += Math.min(q.x1, w / 2) - Math.max(q.x0, -w / 2)
    if (y <= high && taken < w * 0.2) from ??= y
    else if (from != null) {
      const size = y - step - from
      // Bare wall above the last window is no place for a course.
      if (size >= least && size <= most && y <= high) bands.push([from, y - step])
      from = null
    }
  }
  return bands
}

const crossed = (blocks, low, high) => (x, r) =>
  blocks.some((q) => q.y0 < high && q.y1 > low && q.x0 < x + r && q.x1 > x - r)
// Short stubs between two shops look like leftovers.
const worthwhile = (runs, w) => {
  const long = runs.filter(([a, b]) => b - a > 1.2)
  return long.reduce((sum, [a, b]) => sum + b - a, 0) > w * 0.5 ? long : []
}

export function dressWall(add, wall, { w, foot, rise, seed, edge }) {
  const { main, blocks } = wall, z = main.z, level = rise - foot < 0.9
  const tint = new Color(...main.color)
  const cut = trimTone(edge, tint.getHex(), main.kind, 0.45 + (seed % 4) * 0.1)
  const base = trimTone(0x86736a, tint.getHex(), main.kind, 0.15)
  const high = rise + 0.5
  let low = level ? high + 0.08 : foot - 0.4
  if (!wall.base && level && w > 2.4)
    for (const [a, b] of worthwhile(freeRuns(w, crossed(blocks, foot - 1, high + 0.1)), w)) {
      add((a + b) / 2, (foot - 0.4 + high) / 2, z + 0.03, b - a, high - foot + 0.4, 0.17, base)
      add((a + b) / 2, high + 0.035, z + 0.045, b - a, 0.085, 0.24, cut)
    }
  if (!wall.piers && seed % 5 && w > 4.4) {
    // A shop may reach the corner. The pier then starts above it.
    const own = blocks.filter((q) => !q.wide),
      upper = own.filter((q) => q.y1 > foot + 4.6)
    const room = Math.min(...upper.map((q) => Math.min(q.x0 + w / 2, w / 2 - q.x1)), 1.2)
    const wide = Math.min(0.42 + (seed % 4) * 0.07, room - 0.1)
    for (const q of own)
      if (q.y1 <= foot + 4.6 && Math.min(q.x0 + w / 2, w / 2 - q.x1) < wide + 0.06) low = Math.max(low, q.y1 + 0.12)
    const top = main.y1 - 0.02
    if (wide > 0.26 && top - low > 4.2)
      for (const s of [-1, 1]) add(s * (w / 2 - wide / 2 + 0.02), (low + top) / 2, z + 0.035, wide, top - low, 0.15, cut)
  }
  if (wall.courses.length < 3 && seed % 4 && w > 4.1) {
    // Balconies and bays do not count. A course runs up to them and stops.
    const bands = clearBands(blocks.filter((q) => q.z < z + 0.42), w, foot + 2.6, main.y1 - 1.1)
    bands.forEach(([a, b], i) => {
      if (seed % 3 && i && i < bands.length - 1) return
      const y = (a + b) / 2 + 0.05
      if (wall.courses.some((q) => Math.abs(q - y) < 1.6)) return
      for (const [l, r] of worthwhile(freeRuns(w, crossed(blocks, y - 0.14, y + 0.06), 0.03), w)) {
        add((l + r) / 2, y, z + 0.045, r - l + 0.04, 0.11, 0.21, cut)
        add((l + r) / 2, y - 0.095, z + 0.03, r - l + 0.02, 0.08, 0.13, cut)
      }
    })
  }
}

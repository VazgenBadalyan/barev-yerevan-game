// The pedestal of Mother Armenia: a tower of brown tuff with stepped corners
// on a dark base. Sizes from photographs, scaled by the 22 metres of the
// statue. Middle of the tower at 0, 0, front to z, metres above the square.
import { lay, Slabs } from './sighthillsSlabs.js'

export const plinth = 34
export const landing = 3.3
const tuff = 0x665d55,
  trim = 0x716960,
  dark = 0x4b4845,
  step = 0x5b5854,
  hole = 0x17130f
export const base = { half: 13.7, back: -13.2, front: 12.6, top: 8.6 }
export const flank = { from: 9.4, to: 18, front: 19.8, back: 9.6, top: 3.75 }
export const stairs = { half: 9.4, front: 20, steps: 16 }
const bay = 3.9,
  face = 7.45

// Four equal sides from the front one.
const around = (side) => {
  const out = []
  for (let k = 0; k < 4; k++)
    for (const [x, z] of side) out.push([[x, z], [z, -x], [-x, -z], [-z, x]][k])
  return out
}
const square = (h) => [[-h, h], [h, h], [h, -h], [-h, -h]]
export const tower = around([[-8.4, 8.85], [-5, 8.85], [-5, 8.5], [-4.45, 8.5], [-4.45, 8.05], [-bay, 8.05], [-bay, face], [bay, face], [bay, 8.05], [4.45, 8.05], [4.45, 8.5], [5, 8.5], [5, 8.85], [8.4, 8.85], [8.4, 8.4], [8.85, 8.4]])
const crown = (more) => around([[-5.6 - more, face + more], [5.6 + more, face + more], [5.6 + more, 7.1 + more], [6.6 + more, 7.1 + more], [6.6 + more, 6.6 + more], [7.1 + more, 6.6 + more]])
const tier = (more) => around([[-4.5 - more, 5.35 + more], [4.5 + more, 5.35 + more], [4.5 + more, 4.9 + more], [4.9 + more, 4.9 + more]])

// A front of a wall with a round arched hole: height of the spring line s, radius r.
function arched(b, z, half, lo, hi, s, r, way, tint, n = 14) {
  b.wall([-half, z], [-r, z], lo, hi, way, tint, 0, -half)
  b.wall([r, z], [half, z], lo, hi, way, tint, 0, r)
  for (let i = 0; i < n; i++) {
    const [a, c] = [i, i + 1].map((k) => PI - (k * PI) / n),
      p = [r * Math.cos(a), s + r * Math.sin(a)],
      q = [r * Math.cos(c), s + r * Math.sin(c)]
    b.face([[p[0], p[1], z], [q[0], q[1], z], [q[0], hi, z], [p[0], hi, z]], [p, q, [q[0], hi], [p[0], hi]], way, tint)
  }
}
const { PI } = Math
// The inside of the arch, from the depth z back to the depth w.
function soffit(b, z, w, lo, s, r, tint, n = 14) {
  const ring = [[-r, lo]]
  for (let i = 0; i <= n; i++) ring.push([r * Math.cos(PI - (i * PI) / n), s + r * Math.sin((i * PI) / n)])
  ring.push([r, lo])
  for (let i = 1; i < ring.length; i++) {
    const [a, c] = [ring[i - 1], ring[i]]
    b.face([[c[0], c[1], z], [c[0], c[1], w], [a[0], a[1], w], [a[0], a[1], z]].reverse(), [[z, 0], [w, 0], [w, 1], [z, 1]], lay.plain, tint)
  }
}
function band(b, z, lo, s, r, r2, tint, n = 14) {
  for (const k of [-1, 1]) b.block(k * ((r + r2) / 2), z - 0.05, r - r2, 0.1, lo, s, lay.plain, tint)
  for (let i = 0; i < n; i++) {
    const [a, c] = [i, i + 1].map((k) => PI - (k * PI) / n),
      p = (q, u) => [q * Math.cos(u), s + q * Math.sin(u), z]
    b.face([p(r2, a), p(r2, c), p(r, c), p(r, a)], [[0, 0], [1, 0], [1, 1], [0, 1]], lay.plain, tint)
  }
}
// Narrow window in a sloping frame. side: which of the four walls.
function slit(b, k, x, z, y, glow) {
  const turn = ([u, d]) => [[u, d], [d, -u], [-u, -d], [-d, u]][k],
    quad = (w, lo, hi, d, tint, lit = 0) => {
      const [a, c] = [turn([x - w, d]), turn([x + w, d])]
      b.wall(a, c, lo, hi, lay.plain, tint, lit)
    }
  quad(0.78, y - 0.35, y + 3.6, z + 0.03, trim)
  quad(0.42, y, y + 3.15, z + 0.06, hole, glow)
}
export function motherStone() {
  const b = new Slabs(),
    P = plinth
  // The steps under her feet.
  b.block(-0.07, 0, 6.05, 5.2, P, P + 1.58, lay.slabs, 0x5e6156, { cap: 0x6a6d60 })
  b.block(0, 0, 7.6, 7.6, P - 1.42, P, lay.blocks, tuff, { cap: trim })
  b.prism(tier(0), P - 4.2, P - 1.72, lay.blocks, tuff, { glow: 0.4 })
  b.prism(tier(0.16), P - 1.72, P - 1.42, lay.plain, trim, { cap: trim, under: dark })
  b.prism(crown(0), P - 8.4, P - 5.05, lay.blocks, tuff, { glow: 0.34 })
  b.prism(crown(0.42), P - 4.62, P - 4.2, lay.plain, trim, { cap: trim, under: dark })
  b.prism(crown(0.12), P - 5.05, P - 4.62, lay.plain, dark)
  // Little brackets carry the crown.
  for (let k = 0; k < 4; k++)
    for (let i = 0; i < 18; i++) {
      const u = -5.35 + i * 0.63,
        [x, z] = [[u, face + 0.24], [face + 0.24, -u], [-u, -face - 0.24], [-face - 0.24, u]][k]
      b.block(x, z, k % 2 ? 0.24 : 0.3, k % 2 ? 0.3 : 0.24, P - 5.12, P - 4.62, lay.plain, trim)
    }
  // A star in a ring of rays, high on the front.
  const cz = face + 0.05,
    cy = P - 7.3
  for (const [n, big, small, tint, d] of [[10, 1.05, 0.72, 0x64543f, 0.05], [5, 0.98, 0.4, 0x87755a, 0.14]])
    for (let i = 0; i < 2 * n; i++) {
      const at = (k) => {
        const a = PI / 2 - (k * PI) / n + (n > 5 ? PI / 10 : 0),
          q = k % 2 ? small : big
        return [q * Math.cos(a), cy + q * Math.sin(a), cz]
      }
      b.face([[0, cy, cz + 2 * d], at(i + 1), at(i)], [[0, 0], [1, 0], [1, 1]], lay.plain, tint)
    }
  // Railings for the people who paint and mend.
  for (const [h, y] of [[7.35, P - 4.2], [5.35, P - 1.42]])
    for (let k = 0; k < 4; k++) {
      const turn = (u, d) => [[u, d], [d, -u], [-u, -d], [-d, u]][k]
      for (const up of [0.5, 1]) {
        b.wall(turn(-h, h), turn(h, h), y + up, y + up + 0.05, lay.plain, 0x35302b)
        b.wall(turn(h, h), turn(-h, h), y + up, y + up + 0.05, lay.plain, 0x35302b)
      }
      for (let u = -h; u < h; u += h / 4) {
        const [a, c] = [turn(u, h), turn(u + 0.06, h)]
        b.wall(a, c, y, y + 1, lay.plain, 0x35302b)
        b.wall(c, a, y, y + 1, lay.plain, 0x35302b)
      }
    }
  b.prism(tower, base.top, P - 8.15, lay.blocks, tuff, { glow: 0.3 })
  b.prism(tower.map(([x, z]) => [x * 1.018, z * 1.018]), P - 8.15, P - 7.8, lay.plain, trim, { cap: trim, under: dark })
  for (let k = 0; k < 4; k++) {
    slit(b, k, 0, face, 11.4, 0.5)
    for (const s of [-1, 1]) slit(b, k, s * 6.95, 8.85, 11.4, 0.5)
  }
  // Cornices jut out over people's heads, so they have an underside too.
  const ledge = (x, z, w, d, lo, hi) =>
    b.prism([[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]], lo, hi, lay.plain, trim, { cap: trim, under: dark })
  // The dark base with the door of the museum.
  const { half, back, front, top } = base
  b.wall([half, front], [half, back], landing - 3.3, top, lay.blocks, dark)
  b.wall([half, back], [-half, back], landing - 3.3, top, lay.blocks, dark)
  b.wall([-half, back], [-half, front], landing - 3.3, top, lay.blocks, dark)
  for (const s of [-1, 1]) {
    const [a, c] = s < 0 ? [-half, -4.1] : [4.1, half]
    b.wall([a, front], [c, front], landing - 0.2, top, lay.blocks, dark)
    ledge(s * (half + 4.1) / 2, front - 0.1, half - 4.1, 0.5, top - 0.02, top + 0.32)
    ledge(s * (half - 0.1), 0, 0.5, front - back, top - 0.02, top + 0.32)
  }
  ledge(0, back + 0.1, 2 * half, 0.5, top - 0.02, top + 0.32)
  b.floor([[-half, front], [half, front], [half, back], [-half, back]], top, lay.slabs, step)
  // The middle pier stands a hand in front of the base.
  const z = front + 0.45,
    s = landing + 1.75
  arched(b, z, 4.1, landing, top + 1.4, s, 2.95, lay.blocks, tuff)
  for (const k of [-1, 1]) b.wall(...(k > 0 ? [[4.1, z], [4.1, face]] : [[-4.1, face], [-4.1, z]]), landing, top + 1.4, lay.blocks, tuff)
  b.floor([[-4.1, z], [4.1, z], [4.1, face], [-4.1, face]], top + 1.4, lay.plain, trim)
  let depth = z
  for (const [r, r2] of [[2.95, 2.45], [2.45, 1.95], [1.95, 1.5]]) {
    soffit(b, depth, depth - 0.42, landing, s, r, dark)
    depth -= 0.42
    band(b, depth, landing, s, r, r2, r2 > 2 ? trim : tuff)
  }
  soffit(b, depth, depth - 0.7, landing, s, 1.5, dark)
  depth -= 0.7
  b.wall([-1.5, depth], [1.5, depth], landing, s + 1.5, lay.plain, 0x2b1d14, 0.12)
  b.block(0, depth + 0.05, 0.07, 0.1, landing, s + 1.45, lay.plain, 0x130d09)
  for (const k of [-1, 1]) b.block(k * 0.75, depth + 0.05, 1.1, 0.08, landing + 0.3, landing + 1.2, lay.plain, 0x3a281b)
  // Landing, stairs, and two walls that hold them.
  const w = stairs.half,
    run = 0.33,
    rise = landing / stairs.steps,
    edge = stairs.front - stairs.steps * run
  b.floor([[-flank.to, edge], [flank.to, edge], [flank.to, back - 3.4], [-flank.to, back - 3.4]], landing, lay.slabs, step, { holes: [[[-half + 0.1, front - 0.1], [half - 0.1, front - 0.1], [half - 0.1, back + 0.1], [-half + 0.1, back + 0.1]]] })
  b.prism([[-flank.to, flank.back], [flank.to, flank.back], [flank.to, back - 3.4], [-flank.to, back - 3.4]], 0, landing, lay.blocks, dark)
  for (let i = 0; i < stairs.steps; i++) {
    const at = stairs.front - i * run,
      y = i * rise
    b.wall([-w, at], [w, at], y, y + rise, lay.plain, dark)
    b.face([[-w, y + rise, at], [w, y + rise, at], [w, y + rise, at - run], [-w, y + rise, at - run]], [[-w, at], [w, at], [w, at - run], [-w, at - run]], lay.plain, step)
  }
  for (const k of [-1, 1]) {
    const x = (k * (flank.from + flank.to)) / 2,
      wide = flank.to - flank.from
    b.block(x, (flank.front + flank.back) / 2, wide, flank.front - flank.back, 0, flank.top - 0.3, lay.blocks, tuff, { glow: 0.12 })
    ledge(x, (flank.front + flank.back) / 2, wide + 0.3, flank.front - flank.back + 0.3, flank.top - 0.3, flank.top)
    // Room for the relief: a frame around a sunk field.
    b.block(x, flank.front + 0.05, wide - 0.5, 0.2, 0.3, 0.75, lay.plain, trim, { glow: 0.15 })
    b.block(x, flank.front + 0.05, wide - 0.5, 0.2, 2.95, 3.3, lay.plain, trim, { glow: 0.15 })
  }
  return b
}

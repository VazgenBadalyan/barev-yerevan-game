// Balls on a billiard table. No pictures here, so tests can play it.
// x runs across the table, z along it. The cue ball starts at +z and shoots at -z.
import { chance } from './aragatsGround.js'

const { hypot, abs, sin, cos, min, max, sqrt } = Math
export const table = { w: 1.27, l: 2.54, r: 0.0286 }
export const pockets = [-1, 1].flatMap((x) => [[x * (table.w / 2 + 0.012), -table.l / 2 - 0.012], [x * (table.w / 2 + 0.034), 0], [x * (table.w / 2 + 0.012), table.l / 2 + 0.012]])
const mouth = 0.074, fast = 7.2, h = 1 / 600
// Rolling on cloth, one cushion and one hit between two balls.
const drag = 0.24, bounce = 0.74, click = 0.95

export function billiards() {
  const balls = Array.from({ length: 16 }, (_, id) => ({ id, x: 0, z: 0, vx: 0, vz: 0, down: false, moved: false }))
  const [cue] = balls, { w, l, r } = table
  let rest = 0, racks = 0
  const s = { shots: 0, down: 0 }
  function spot() {
    Object.assign(cue, { x: 0, z: l / 4, vx: 0, vz: 0, down: false })
    // Never on top of another ball.
    for (let k = 0; k < 40 && balls.some((b) => b !== cue && !b.down && hypot(b.x - cue.x, b.z - cue.z) < 2.02 * r); k++) cue.x = (k % 2 ? 1 : -1) * 0.03 * (k / 2 + 1)
  }
  function rack() {
    let n = 1
    racks++
    for (let row = 0; row < 5; row++)
      for (let i = 0; i <= row; i++, n++) {
        // The eighth ball sits in the middle, and no rack is ever perfectly tight.
        const id = n === 5 ? 8 : n === 8 ? 5 : n
        Object.assign(balls[id], {
          x: (i - row / 2) * 2.034 * r + (chance(racks, n, 1) - 0.5) * 0.0005,
          z: -l / 4 - row * 2.034 * r * sqrt(0.75) + (chance(racks, n, 2) - 0.5) * 0.0005,
          vx: 0, vz: 0, down: false, moved: false,
        })
      }
    spot()
    s.down = s.shots = 0
  }
  const alive = (b) => !b.down
  const moving = () => balls.some((b) => alive(b) && (b.vx || b.vz))
  // An angle of 0 shoots along -z, a positive one to the right.
  function strike(angle, power) {
    if (moving() || cue.down) return false
    const v = 0.35 + min(1, max(0, power)) ** 1.6 * (fast - 0.35)
    cue.vx = sin(angle) * v
    cue.vz = -cos(angle) * v
    for (const b of balls) b.moved = b === cue
    s.shots++
    return true
  }
  function tick(events) {
    for (const b of balls) {
      if (b.down || (!b.vx && !b.vz)) continue
      const v = hypot(b.vx, b.vz), k = max(0, 1 - (h * (drag + v * 0.09)) / v)
      b.vx *= k
      b.vz *= k
      b.x += b.vx * h
      b.z += b.vz * h
      let gap = Infinity
      for (const [x, z] of pockets) gap = min(gap, hypot(b.x - x, b.z - z))
      if (gap < 0.052 || abs(b.x) > w / 2 + r || abs(b.z) > l / 2 + r) {
        b.down = true
        b.vx = b.vz = 0
        if (b !== cue) s.down++
        events.down.push(b.id)
        continue
      }
      if (gap < mouth) continue
      for (const [p, v2, edge] of [['x', 'vx', w / 2 - r], ['z', 'vz', l / 2 - r]])
        if (abs(b[p]) > edge && b[p] * b[v2] > 0) {
          events.rail = max(events.rail, abs(b[v2]))
          b[p] = Math.sign(b[p]) * edge
          b[v2] *= -bounce
        }
    }
    for (let i = 0; i < 16; i++) {
      const a = balls[i]
      if (a.down) continue
      for (let j = i + 1; j < 16; j++) {
        const b = balls[j]
        if (b.down) continue
        const dx = b.x - a.x, dz = b.z - a.z
        if (abs(dx) > 2 * r || abs(dz) > 2 * r) continue
        const d = hypot(dx, dz)
        if (d >= 2 * r || !d) continue
        const nx = dx / d, nz = dz / d, away = (2 * r - d) / 2
        a.x -= nx * away
        a.z -= nz * away
        b.x += nx * away
        b.z += nz * away
        const push = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz
        if (push <= 0) continue
        const q = (push * (1 + click)) / 2
        a.vx -= nx * q
        a.vz -= nz * q
        b.vx += nx * q
        b.vz += nz * q
        a.moved = b.moved = true
        events.hit = max(events.hit, push)
      }
    }
  }
  rack()
  return {
    balls, cue, s, rack, spot, strike, moving,
    // What happened: the loudest hit, the hardest cushion and the balls that fell.
    step(dt) {
      const events = { hit: 0, rail: 0, down: [] }
      for (rest = min(rest + dt, 0.1); rest >= h; rest -= h) tick(events)
      return events
    },
    // How many balls one particle has set in motion.
    get shower() {
      return balls.filter((b) => b !== cue && b.moved).length
    },
    // Where the cue ball would touch first: a ball or the cushion.
    aim(angle) {
      const dx = sin(angle), dz = -cos(angle)
      let best = Infinity, ball = null
      for (const b of balls) {
        if (b === cue || b.down) continue
        const x = b.x - cue.x, z = b.z - cue.z, along = x * dx + z * dz, off = abs(x * dz - z * dx)
        if (along <= 0 || off >= 2 * r) continue
        const d = along - sqrt(4 * r * r - off * off)
        if (d < best) [best, ball] = [d, b]
      }
      for (const [o, v, edge] of [[cue.x, dx, w / 2 - r], [cue.z, dz, l / 2 - r]]) {
        if (!v) continue
        const d = (Math.sign(v) * edge - o) / v
        if (d < best) [best, ball] = [d, null]
      }
      return { d: best, x: cue.x + dx * best, z: cue.z + dz * best, ball }
    },
  }
}

import * as T from 'three'
import { isStone } from './wallCode.js'
import { quarry } from './wallTints.js'
import { airUnit } from './frontIron.js'

// What the stone masons add to a hand made front: which stone the ground floor has,
// how the windows are framed, belts, corners and the cornice. One choice per house,
// so that all its walls agree, strong on the street and calm at the back.
const mix = (n) => {
  n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d)
  n = Math.imul(n ^ (n >>> 12), 0x297a2d39)
  return (n ^ (n >>> 15)) >>> 0
}
const lime = new T.Color(0xe2d3bb),
  basalt = new T.Color(0x5d5552),
  shadow = new T.Color(0x5a544b),
  leaf = new T.Color(0xd9d8d2)
const tone = new T.Color(),
  plinth = new Float64Array(21)
const luma = (c) => c.r * 0.3 + c.g * 0.59 + c.b * 0.11
// Is this the colour of a stone? Not iron, not a painted sign, not glass.
export function stony(hex) {
  const r = hex >> 16,
    g = (hex >> 8) & 255,
    b = hex & 255
  const high = Math.max(r, g, b),
    low = Math.min(r, g, b)
  return high > 92 && r >= g && g >= b - 6 && high - low < 0.52 * high
}

export function frontLook(house, f, wall, base, pen) {
  const own = mix(house.id | 0),
    bit = (k) => ((own >>> (k * 3)) & 255) / 256
  const W = f.width,
    half = W / 2,
    H = wall.hi - wall.lo - 0.7
  const floors = house.floors ?? Math.max(1, Math.round(H / 3.3))
  const front = !!house.front
  const tall = floors >= 3 && H > 8.5
  // A wide wall that is not the main front still looks at a street or a yard.
  const show = front || W > 15
  const stone = new T.Color(base.tint)
  const natural = isStone(base.kind) && stony(base.tint)
  const dark = luma(stone) < 0.11
  // Frames and belts: paler limestone, the same stone, or a darker one.
  const trim = stone.clone(),
    way = bit(0)
  if (dark) trim.lerp(lime, way < 0.5 ? 0.42 : 0.16)
  else if (way < 0.46) trim.lerp(lime, 0.55)
  else if (way < 0.74) trim.multiplyScalar(0.94).lerp(lime, 0.12)
  else trim.lerp(basalt, 0.32)
  // 0 cut into the wall, 1 with a flat band around, 2 with a hood on the first floor
  const frame = !natural ? 0 : bit(1) < (tall ? 0.42 : 0.62) ? 0 : bit(1) < 0.78 ? 1 : 2
  const depth = Math.min(0.158, (tall ? 0.135 : 0.115) + 0.03 * bit(2))
  const ledge = show ? { side: 0.055 + (frame === 1 ? 0.1 : 0), out: 0.07, high: 0.085 } : { side: 0.03, out: 0.035, high: 0.06 }
  const top = wall.hi
  let level = null,
    crown = 0,
    courses = []

  // Colours of the drawing that belong to the stone follow the stone of this house.
  const fit = (hex, amount = 0.62) => {
    tone.set(quarry(hex))
    if (natural && stony(hex)) tone.lerp(trim, amount)
    return tone.clone()
  }

  return {
    depth,
    stone,
    trim,
    natural,
    fit,
    plan(holes, boxes, flats) {
      const slabs = boxes.filter((o) => !o.gone && o.d > 0.5 && o.w > 0.9 && o.h < 0.35)
      for (const h of holes) {
        const wide = h.r - h.l,
          x = (h.l + h.r) / 2
        const kind = h.panes[0].kind,
          shop = kind >= 12 && kind < 21 || kind === 55 || kind > 56 || kind === 51
        const balcony = slabs.some((o) => Math.abs(o.x - x) < o.w / 2 && o.y + o.h / 2 > h.lo - 0.5 && o.y - o.h / 2 < h.lo + 0.16)
        // The casings and the sill of the drawing make room for ours.
        if (h.sides) for (const o of h.sides) o.gone = true
        if (h.old) h.old.gone = true
        const foot = house.grade ? house.grade(x) : -1e9
        h.sill = balcony || (shop && h.lo - foot < 0.75) || h.lo - foot < 0.3 ? null : ledge
        h.shop = shop
        h.balcony = balcony
        h.framed = frame === 1 && !shop && show && wide < 3.4 && wide > 0.6
        h.band = h.framed ? 0.026 : 0
        h.pale = h.framed
        h.hood = frame === 2 && !shop && front && wide < 2.6 && wide > 0.6
      }
      // Floors are the rows of windows.
      const rows = []
      for (const h of [...holes].sort((a, b) => a.lo - b.lo)) {
        const row = rows.at(-1)
        if (row && h.lo < row.lo + 1.3) {
          row.hi = Math.max(row.hi, h.hi)
          row.list.push(h)
        } else rows.push({ lo: h.lo, hi: h.hi, list: [h] })
      }
      for (const [i, row] of rows.entries()) for (const h of row.list) h.row = i
      // Long pieces that are there already: belts, cornices, the roof edge.
      const long = boxes.filter((o) => !o.gone && !o.roll && o.w > 0.86 * W && o.h < 0.7 && o.z - o.d / 2 < 0.1)
      const crowned = long.filter((o) => o.y > top - 0.95)
      crown = crowned.reduce((a, o) => Math.max(a, o.z + o.d / 2), 0)
      // Where the ground floor ends: at a belt of the drawing, or between the rows.
      if (tall && natural && rows.length > 1) {
        const ground = wall.lo + 0.7
        const belt = long.filter((o) => o.y > ground + 2.5 && o.y < ground + 6.2).sort((a, b) => a.y - b.y)[0]
        const at = rows.findIndex((r) => r.hi > ground + 2)
        const under = rows[at],
          over = rows[at + 1]
        const covered = flats.some((o) => o !== flats[0] && !o.gone && o.z < 0.1 && o.r - o.l > 0.7 * W && o.hi > ground + 2.2 && o.hi < ground + 6.4 && o.lo < ground + 0.8)
        if (belt) level = { y: belt.y, belt: true, covered }
        else if (under && over && over.lo - under.hi > 0.5 && under.hi - ground < 6) level = { y: under.hi + (over.lo - under.hi) * 0.45, belt: false, covered }
      }
      // Long boxes against the wall need no back and no ends: half the triangles,
      // and they are cut from the stone of the house.
      for (const o of boxes) {
        if (o.gone || o.roll) continue
        const back = o.z - o.d / 2,
          face = o.z + o.d / 2
        if (back > 0.07 || back < -0.6 || face < 0.012) continue
        // The slab of a wide balcony has ends and stones under it, see balconies() in frontIron.js.
        if (o.w < 0.5 * W && o.h > 0.05 && o.h < 0.32 && o.d > 0.55 && o.d < 2.2 && face > 0.5) continue
        if (o.w > 2.2 && o.h < 0.75) {
          o.gone = true
          courses.push({ l: o.x - o.w / 2, r: o.x + o.w / 2, lo: o.y - o.h / 2, hi: o.y + o.h / 2, z: face, c: fit(o.color), kind: stony(o.color) && o.h > 0.1 ? 32 : 21 })
        } else if (o.h > 1.7 && o.w < 0.95) {
          o.gone = true
          courses.push({ up: true, l: o.x - o.w / 2, r: o.x + o.w / 2, lo: o.y - o.h / 2, hi: o.y + o.h / 2, z: face, c: fit(o.color, 0.35), kind: stony(o.color) && o.w > 0.2 ? 32 : 21 })
        }
      }
    },
    split(o, rows) {
      if (o !== wall || !level || level.covered || !tall) return null
      const mode = bit(3)
      // A quarter of the houses goes on in the same stone.
      if (mode > 0.75) return null
      const data = pen.read(o.n, plinth)
      const c = stone.clone()
      let kind = 32
      if (dark) c.multiplyScalar(0.8)
      else if (mode < 0.16) {
        c.lerp(basalt, 0.34)
        kind = 40
      } else if (mode < 0.34) c.lerp(basalt, 0.6)
      else if (mode < 0.46) {
        c.lerp(basalt, 0.42)
        kind = 34
      } else if (mode < 0.6) {
        c.lerp(lime, 0.5).multiplyScalar(0.94)
        kind = 34
      } else {
        c.multiplyScalar(0.88)
        kind = 40
      }
      for (let k = 0; k < 4; k++) {
        data[k * 3] = c.r
        data[k * 3 + 1] = c.g
        data[k * 3 + 2] = c.b
      }
      data[20] = kind + (data[20] - Math.floor(data[20]))
      return rows.flatMap((p) =>
        p.lo >= level.y ? [p] : p.hi <= level.y ? [{ ...p, data }] : [{ ...p, hi: level.y, data }, { ...p, lo: level.y }],
      )
    },
    finish(holes, boxes, flats) {
      for (const o of courses) {
        if (o.up) {
          pen.face(o.l, o.r, o.lo, o.hi, o.z, o.kind, o.c)
          pen.cheek(o.l, o.lo, o.hi, 0, o.z, 21, o.c, 0.82)
          pen.cheek(o.r, o.lo, o.hi, 0, o.z, 21, o.c, 0.7)
        } else pen.course(o.l, o.r, o.lo, o.hi, 0, o.z, o.kind, o.c, show)
      }
      if (level && !level.belt && show) pen.course(-half, half, level.y - 0.09, level.y + 0.09, 0, front ? 0.1 : 0.06, 32, trim, false)
      for (const h of holes) {
        const { l, r, lo, hi } = h,
          z = h.front
        if (h.framed) {
          const b = 0.15,
            u = z + h.band
          pen.face(l - b, l, lo - 0.012, hi + b, u, 32, trim)
          pen.face(r, r + b, lo - 0.012, hi + b, u, 32, trim)
          pen.face(l, r, hi, hi + b, u, 32, trim)
        }
        if (h.hood && h.row === 1) pen.course(l - 0.14, r + 0.14, hi + 0.13, hi + 0.25, z, z + 0.16, 21, trim)
        state(h)
      }
      if (tall) for (const h of holes) cold(h, holes, boxes, flats)
      if (!natural || W < 3) return
      // Some fronts lie a few centimetres before the wall. What the masons add stands
      // before those too, or the two would flicker in one plane.
      const proud = (l, r, lo, hi, z) => {
        for (const o of flats)
          if (o !== flats[0] && o.z > 0.012 && o.z < 0.09 && o.r - o.l > 0.3 && o.hi - o.lo > 0.15 && o.l < r - 0.05 && o.r > l + 0.05 && o.lo < hi - 0.05 && o.hi > lo + 0.05) z = Math.max(z, o.z + 0.02)
        return z
      }
      // A roof edge that throws a shadow.
      if (tall && crown < 0.34 && show) {
        const out = front ? 0.42 : 0.26
        if (front) pen.brackets(-half, half, top - 0.58, top - 0.2, proud(-half, half, top - 0.58, top - 0.2, 0.035), trim)
        pen.course(-half - out * 0.9, half + out * 0.9, top - 0.2, top + 0.06, 0, out, 32, trim)
      }
      // Corner stones, where no window is in their way.
      if (tall && show && bit(4) < 0.45 && W > 9) {
        const w = 0.56,
          foot = level?.y ?? wall.lo
        const c = stone.clone().lerp(trim, 0.7)
        for (const s of [-1, 1]) {
          const x = s * (half - w / 2)
          if (holes.some((h) => h.l < x + w / 2 + 0.1 && h.r > x - w / 2 - 0.1) || courses.some((o) => o.up && Math.abs((o.l + o.r) / 2) > half - 1)) continue
          const z = proud(x - w / 2, x + w / 2, foot, top - 0.2, 0.032)
          pen.face(x - w / 2, x + w / 2, foot, top - 0.2, z, 40, c)
          pen.cheek(x - (s * w) / 2, foot, top - 0.2, 0, z, 21, c, 0.7)
        }
      }
    },
  }
  // The outdoor half of an air conditioner, beside the window it belongs to.
  function cold(h, holes, boxes, flats) {
    if (!h.row || h.shop || h.balcony || h.r - h.l > 3.4) return
    const n = mix(Math.imul(own, 17) + Math.round((h.l + half) * 30) * 7 + Math.round((h.lo - wall.lo) * 60))
    if (n % 100 >= 7) return
    const right = (n >>> 7) & 1,
      under = (n >>> 8) & 1
    const x = under ? h.l + 0.5 : right ? h.r + 0.62 : h.l - 0.62,
      y = under ? h.lo - 0.52 : h.lo + 0.42
    const a = { l: x - 0.48, r: x + 0.48, lo: y - 0.36, hi: y + 0.34 }
    const hits = (o) => o.l < a.r && o.r > a.l && o.lo < a.hi && o.hi > a.lo
    if (a.l < -half + 0.2 || a.r > half - 0.2 || holes.some((o) => o !== h && hits(o))) return
    if (courses.some(hits) || flats.some((o) => o !== flats[0] && !o.gone && o.z > 0.03 && hits(o))) return
    if (boxes.some((o) => !o.gone && o.x - o.w / 2 < a.r && o.x + o.w / 2 > a.l && o.y - o.h / 2 < a.hi && o.y + o.h / 2 > a.lo)) return
    airUnit(pen, x, y, h.front, n)
  }
  // Somebody has a window open.
  function state(h) {
    if (h.shop || h.panes.length > 1 || h.panes[0].kind > 11) return
    const { l, r, lo, hi } = h,
      w = r - l
    if (w < 0.9 || w > 2.6) return
    const n = mix(Math.imul(own, 31) + Math.round((l + half) * 40) + Math.round((lo - wall.lo) * 700))
    // Up there it is warm. On the ground floor nobody leaves a window open.
    if (n % 100 >= 4 || !h.row) return
    const parts = Math.max(2, Math.round(w / 0.78)),
      span = w / parts,
      left = (n >>> 8) & 1
    const a = left ? l : r - span,
      z = -depth + 0.02
    pen.face(a + 0.05, a + span - 0.02, lo + 0.05, hi - 0.05, z, 21, shadow, 1, 0.55)
    const x = left ? a + 0.05 : a + span - 0.13
    pen.quad([[x, lo + 0.05, z + 0.018], [x + 0.08, lo + 0.05, z + 0.018], [x + 0.08, hi - 0.05, z + 0.018], [x, hi - 0.05, z + 0.018]], 21, leaf, 0.8)
  }
}

import { frame } from './sites.js'

// Stairs and sunken ways that are cut into the street, for the entrances of the metro.
// A trench is a list of flat places and stairs in one turned frame. From it come the hole
// in the ground, the height one walks on, the walls that stop you and the camera, and the
// ceiling of a covered way. Everything is plain numbers, the drawing is done elsewhere.
//
//   trench({ name, x, z, angle, parts, walls, roofs, clear, paint })
//
// x, z, angle: the frame, as in sites.js. In it a rectangle is always x, z = its middle and
// w, d = its whole sides. Heights are heights of the city (y), not depths.
// parts: { x, z, w, d, y }                               a flat place
//        { x, z, w, d, down: 'x+'|'x-'|'z+'|'z-', y0, y1, count }   a stair, going down from y0 to y1
//        under: only for somebody below this height (a covered way under the street)
//        over: only for somebody above this height (a bridge)
//        open: false, the ground above it stays closed. Covered ways and bridges make no hole.
// walls: { x, z, w, d, top, turn, … } more words as in registerSite(): deck, carsOnly, ceiling
// roofs: { x, z, w, d, top, ceiling } what lies over a covered way
// clear: metres around the hole without trees, lamps and benches
// paint: (c) => {} paints the ground of its tile, in metres of the city
const near = 0.02
export const treadOf = (q) => (q.down[0] === 'x' ? q.w : q.d) / q.count
export const riserOf = (q) => (q.y0 - q.y1) / q.count
// How far down a stair, in metres from its top edge.
const along = (q, x, z) => {
  const [axis, way] = q.down,
    d = axis === 'x' ? x - q.x : z - q.z
  return (way === '+' ? d : -d) + (axis === 'x' ? q.w : q.d) / 2
}
export function heightOf(q, x, z) {
  if (!q.down) return q.y
  const step = Math.min(q.count - 1, Math.max(0, Math.floor(along(q, x, z) / treadOf(q))))
  return q.y0 - (step + 1) * riserOf(q)
}
const within = (q, x, z, pad = 0) => Math.abs(x - q.x) <= q.w / 2 + pad && Math.abs(z - q.z) <= q.d / 2 + pad

export function trench({ name, x, z, angle, parts, walls = [], roofs = [], clear = 1.4, paint }) {
  const site = frame(x, z, angle),
    holes = parts.filter((q) => q.open ?? (q.under === undefined && q.over === undefined))
  // As far as anything of it reaches from the middle.
  const reach = Math.max(...[...parts, ...walls].map((q) => Math.hypot(Math.abs(q.x) + q.w / 2, Math.abs(q.z) + q.d / 2))) + 0.5
  const n = (v) => {
    const s = v.toFixed(3)
    return s.startsWith('-') ? `(${s})` : s
  }
  const c = Math.cos(angle),
    s = Math.sin(angle)
  const v = name.replace(/\W/g, '')
  return {
    name,
    site,
    parts,
    holes,
    reach,
    paint,
    near: (X, Z, r) => Math.hypot(X - x, Z - z) < r + reach,
    glsl: `
      vec2 ${v}=streetUV-vec2(${n(x)},${n(z)});
      if(max(abs(${v}.x),abs(${v}.y))<${n(reach)}){
        ${v}=vec2(dot(${v},vec2(${n(c)},${n(s)})),dot(${v},vec2(${n(-s)},${n(c)})));
        if(${holes.map((q) => `(abs(${v}.x-${n(q.x)})<${n(q.w / 2)}&&abs(${v}.y-${n(q.z)})<${n(q.d / 2)})`).join('||') || 'false'})discard;
      }`,
    floor(X, Z, y = Infinity) {
      if (Math.abs(X - x) > reach || Math.abs(Z - z) > reach) return null
      const p = site.local(X, Z)
      let best = null
      for (const q of parts) {
        if (!within(q, p.x, p.z, near) || (q.under !== undefined && y >= q.under) || (q.over !== undefined && y < q.over)) continue
        const h = heightOf(q, p.x, p.z)
        // A bridge counts before the way below it, a landing before the last step.
        if (best === null || h > best) best = h
      }
      return best
    },
    // The stair at this place, for the way people lift their feet.
    stair(X, Z, y) {
      if (Math.abs(X - x) > reach || Math.abs(Z - z) > reach) return null
      const p = site.local(X, Z)
      return parts.find((q) => q.down && within(q, p.x, p.z) && Math.abs(heightOf(q, p.x, p.z) - y) < 1) ?? null
    },
    // Below a ceiling, where no snow falls.
    dry(X, Z, y) {
      if (Math.abs(X - x) > reach || Math.abs(Z - z) > reach) return false
      const p = site.local(X, Z)
      return parts.some((q) => q.under !== undefined && !q.open && y < q.under && within(q, p.x, p.z))
    },
    // No tree, lamp or bench here.
    clear(X, Z, pad = 0) {
      if (Math.abs(X - x) > reach + clear + pad || Math.abs(Z - z) > reach + clear + pad) return false
      const p = site.local(X, Z)
      return holes.some((q) => within(q, p.x, p.z, clear + pad))
    },
    // In the words of registerSite() in streets.js: half sides.
    walls: walls.map(({ w, d, turn = 0, y = 0, ...q }) => ({ ...q, y, w: w / 2, d: d / 2, angle: turn })),
    roofs: roofs.map(({ top, ceiling, ...q }) => ({
      top,
      ceiling,
      pts: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => site.world(q.x + (a * q.w) / 2, q.z + (b * q.d) / 2)),
    })),
  }
}

// The two walls beside a stair, as high as a parapet above the street on their whole length.
// street: height of the pavement, a number or (x, z) => number in the frame.
export function cheeks(q, { street, parapet = 1, thick = 0.3, sides = [-1, 1] }) {
  const x = q.down[0] === 'x'
  return sides.map((s) => ({
    x: x ? q.x : q.x + s * (q.w / 2 + thick / 2),
    z: x ? q.z + s * (q.d / 2 + thick / 2) : q.z,
    w: x ? q.w : thick,
    d: x ? thick : q.d,
    top: (typeof street === 'function' ? street(q.x, q.z) : street) + parapet,
  }))
}
// Cars stop at the upper edge of a stair, people walk on.
export function threshold(q, top) {
  const x = q.down[0] === 'x',
    s = q.down[1] === '+' ? -1 : 1
  return { x: x ? q.x + (s * q.w) / 2 : q.x, z: x ? q.z : q.z + (s * q.d) / 2, w: x ? 0.26 : q.w, d: x ? q.d : 0.26, top, carsOnly: true }
}

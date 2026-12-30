// Gortsaranain, "the factory one": one wide span over an island platform. A dark waffle of
// concrete stands on short posts, between it and the walls lies a strip of sky. The walls are
// patchwork of Gazgan marble with pairs of carved strips. The way out leads down through an
// escalator hall of red tuff to a round room under the tracks (metroGortsaranainGate.js).
import * as T from 'three'
import { painted, dice } from './outingKit.js'
import { metroParts } from './metroParts.js'
import { blocks, carved, chisel, concrete, dim, facing, granite, inSight, laying, marble, repeated, sculpture, soft, surroundings, under, wetFloor } from './metroOpen.js'
import { gortsaranainGate, down } from './metroGortsaranainGate.js'

const { PI, abs, floor, hypot, max, min, round, sin, cos } = Math
// The edge of the platform, the marble walls behind the tracks, the roof on its posts.
const edge = 4.75, wall = 8.2, thick = 0.5, top = 4, soffit = 5.2, L = 54, S = -50, bay = 6
const cellX = 12, cellZ = 4, high = 0.8

export default async function gortsaranain({ heap, paint, plan, group, crowd, stage, phone, stop, light = {}, step }) {
  const night = (light.evening ?? 0) > 0.5, winter = !!light.winter
  const parts = metroParts({ paint, plan, group, stop }), m = parts.materials
  const set = { granite: granite(), marble: marble() }
  const raw = paint.lit({ map: concrete(), roughness: 0.93, mirror: 0.25 }), slab = paint.lit({ map: set.marble.map, roughness: 0.5, mirror: 0.55 })
  const ground = wetFloor(paint, set.granite.map, { near: 0.9, far: 0.4 }), stone = paint.lit({ map: set.granite.map, roughness: 0.28, mirror: 0.8 })
  await step(0.06)
  const tuff = paint.lit({ map: blocks(), roughness: 0.86, mirror: 0.25 })
  await step(0.1)

  const upper = new T.Group(), shaft = new T.Group(), lower = new T.Group(), pieces = [], twins = []
  group.add(upper, shaft, lower)
  const sun = new T.Vector3(...(light.sun ?? [0.51, 0.62, 0.6])).normalize().transformDirection(new T.Matrix4().extractRotation(group.matrix).invert())

  // Daylight comes only through the long slots under the roof, and once more from the floor.
  function daylight(k) {
    const long = { long: 124, ry: PI / 2 }
    if (night) {
      for (const s of [-1, 1]) k.lamp(s * 2.04, soffit - 0.35, 0, { long: 100, ry: PI / 2, power: 2.5, colour: 0xeaf1ff, reach: 15 })
      return
    }
    for (const s of [-1, 1]) {
      k.lamp(s * 10.4, 4.9, 0, { ...long, power: s < 0 ? 9.5 : 8, colour: s < 0 ? 0xfaf6f0 : 0xeef4ff, reach: 34 })
      k.lamp(s * 2.9, -0.5, 0, { ...long, power: 1.5, colour: s < 0 ? 0xfff0de : 0xe6ecf4, reach: 14 })
    }
  }
  const soft_ = night ? 0x26282e : 0x4a4a4a

  // ------------------------------------------------------------ the roof, one bay of 6 metres
  const inner = wall - 0.05, cw = (inner * 2) / cellX, cd = bay / cellZ, rib = 0.05
  function waffle(k, seed, fine) {
    const roll = dice(seed), tones = ['#8a7d6c', '#81766a', '#908473', '#7b7063', '#978a78', '#85796a'], cut = fine ? 0.75 : 9
    for (let i = 0; i < cellX; i++) for (let j = 0; j < cellZ; j++) {
      const x = -inner + (i + 0.5) * cw, z = (j + 0.5) * cd, a = cw / 2 - rib, b = cd / 2 - rib, t = 0.13, y = soffit + high
      const wet = roll(), colour = wet > 0.94 ? '#a99d8a' : wet < 0.05 ? '#6a5f52' : tones[floor(roll() * tones.length)], how = { cut, size: 2, colour }
      for (const s of [-1, 1]) {
        facing(k, raw, [[x + s * a, soffit, z - b], [x + s * a, soffit, z + b], [x + s * t, y, z + t], [x + s * t, y, z - t]], [-s, -1, 0], how)
        facing(k, raw, [[x - a, soffit, z + s * b], [x + a, soffit, z + s * b], [x + t, y, z + s * t], [x - t, y, z + s * t]], [0, -1, -s], how)
        // The thin ribs between the hollows.
        facing(k, raw, [[x + s * cw / 2, soffit, z - cd / 2], [x + s * cw / 2, soffit, z + cd / 2], [x + s * a, soffit, z + b], [x + s * a, soffit, z - b]], [0, -1, 0], { ...how, cut: 9, colour: '#8f8473' })
        facing(k, raw, [[x - cw / 2, soffit, z + (s * cd) / 2], [x + cw / 2, soffit, z + (s * cd) / 2], [x + a, soffit, z + s * b], [x - a, soffit, z + s * b]], [0, -1, 0], { ...how, cut: 9, colour: '#8f8473' })
      }
      facing(k, raw, [[x - t, y, z - t], [x + t, y, z - t], [x + t, y, z + t], [x - t, y, z + t]], [0, -1, 0], { ...how, cut: 9 })
    }
  }
  const deepDark = (x, y) => (y > soffit + 0.02 ? 1 - 0.55 * soft(0, high, y - soffit) : 1)
  const starts = Array.from({ length: (L * 2) / bay }, (_, i) => [0, 0, -L + i * bay])
  // Two patterns in turn, each finely worked and, for the distance, simply worked.
  const roof = []
  const oneBay = (odd, plain) => {
    const k = heap({ seed: 31 + odd })
    daylight(k)
    waffle(k, 5 + odd * 8, !phone && !plain)
    for (const s of [-1, 1]) {
      // The smooth beam over the posts, the outer face of the roof, the posts themselves.
      const X = (a, b, y0, y1, want, colour = '#a89c89') => facing(k, raw, [[s * a, y0, 0], [s * a, y0, bay], [s * b, y1, bay], [s * b, y1, 0]], want, { colour, size: 2, cut: 3 })
      X(inner, 8.75, soffit, soffit, [0, -1, 0])
      X(8.75, 8.95, soffit, soffit + 0.35, [s, -0.4, 0])
      X(8.95, 8.95, soffit + 0.35, 6.3, [s, 0, 0], '#9c9282')
      X(wall, wall + thick, top, top, [0, 1, 0], '#8f8778')
      k.box(raw, s * (wall + thick / 2), (top + soffit) / 2, bay / 2, 0.5, soffit - top, 0.5, { colour: '#b8ad98', size: 2, cut: plain ? 3 : 0.6 })
      // Under every post a boss like a snail.
      k.into(s * (wall - 0.005), top - 0.24, bay / 2, { ry: (-s * PI) / 2 })
      k.rod(raw, 0, 0, 0, 0, 0, 0.05, 0.16, { colour: '#c4bca8', sides: 14 })
      let [px, py] = [0.02, 0]
      for (let i = 1; !plain && i <= (phone ? 10 : 20); i++) {
        const a = (i / (phone ? 10 : 20)) * 4.4 * PI, r = 0.022 + 0.0082 * a, x = r * cos(a), y = r * sin(a)
        k.rod(raw, px, py, 0.055, x, y, 0.055, 0.016, { colour: '#d6cfbd', sides: 4, caps: false })
        px = x
        py = y
      }
      k.out()
    }
    facing(k, raw, [[-8.95, 6.3, 0], [8.95, 6.3, 0], [8.95, 6.3, bay], [-8.95, 6.3, bay]], [0, 1, 0], { colour: '#8d8a82', cut: 6 })
    // Two lines of light along the platform, hung from the ribs.
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
      const x = s * 2.04, z = (i + 0.5) * 1.5
      k.box(m.gloss, x, soffit - 0.1, z, 0.07, 0.05, 1.46, { colour: '#dcdcd8', cut: 3 })
      k.box(m.gloss, x, soffit - 0.14, z, 0.045, 0.035, 1.42, { colour: '#f6f9ff', glow: night ? 5 : 2.1, cut: 3 })
      if (i % 2 && !plain) k.rod(m.metal, x, soffit - 0.08, z, x, soffit + 0.5, z, 0.008, { colour: '#4a463f', sides: 4, caps: false })
    }
    return dim(k.done(null, { ambient: soft_, corners: false }), deepDark, [raw])
  }
  for (const odd of phone ? [0] : [0, 1]) {
    const places = starts.filter((_, i) => phone || i % 2 === odd), fine = [repeated(upper, oneBay(odd, false), places)]
    await step(0.16 + odd * 0.08)
    const far = [repeated(upper, oneBay(odd, true), places)]
    roof.push({ places, fine, far, near: 15, middle: bay / 2, round: 9.6 })
    pieces.push(...fine, ...far)
    await step(0.2 + odd * 0.08)
  }

  // ------------------------------------------------------------ the marble walls
  const shades = ['#d6d2ca', '#cbc3b7', '#c6c8ca', '#b8bbbe', '#cfc8bc', '#c8b9a9', '#dad7cf', '#c0c1c1', '#ccc7bd', '#d0c8ba'], dark = ['#a4a8ad', '#9a9ea5', '#bba999', '#a8a59e']
  const shade = (roll) => (roll() < 0.14 ? dark[floor(roll() * dark.length)] : shades[floor(roll() * shades.length)])
  {
    const k = heap({ seed: 33 }), lay = laying(k, slab, set.marble, 21)
    daylight(k)
    for (const s of [-1, 1]) {
      lay.wall(s > 0 ? [wall, -L] : [-wall, L], s > 0 ? [wall, L] : [-wall, -L], -0.22, top, { long: 0.74, high: 0.352, shade, uneven: 0.42 })
      facing(k, stone, [[s * wall, -1.5, -L], [s * wall, -1.5, L], [s * wall, -0.22, L], [s * wall, -0.22, -L]], [-s, 0, 0], { colour: '#2b2e34', size: 1.6, cut: 3 })
      facing(k, raw, [[s * (wall + thick), -1.7, -L], [s * (wall + thick), -1.7, L], [s * (wall + thick), top, L], [s * (wall + thick), top, -L]], [s, 0, 0], { colour: '#8d877b', cut: 6 })
      for (const z of [-L, L]) facing(k, raw, [[s * wall, -1.7, z], [s * (wall + thick), -1.7, z], [s * (wall + thick), top, z], [s * wall, top, z]], [0, 0, z], { colour: '#968f82', cut: 2 })
      // The side of the platform.
      facing(k, raw, [[s * edge, -0.24, S], [s * edge, -0.24, L], [s * edge, 0, L], [s * edge, 0, S]], [s, 0, 0], { colour: '#8f8b83', cut: 4 })
      facing(k, raw, [[s * 4.66, -1.7, S - 46], [s * 4.66, -1.7, L], [s * 4.66, -0.2, L], [s * 4.66, -0.2, S - 46]], [s, 0, 0], { colour: '#5a564f', cut: 4 })
    }
    facing(k, raw, [[-edge, -1.7, L], [edge, -1.7, L], [edge, 0, L], [-edge, 0, L]], [0, 0, 1], { colour: '#8f8b83', cut: 3 })
    lay.done()
    await step(0.32)
    const strips = carvedStrips(paint)
    for (const s of [-1, 1]) for (let i = 1; i < 18; i++) {
      const z = -L + i * bay, named = abs(abs(z) - 21) < 4 || abs(z) < 1
      if (named || i === 1) continue
      for (const q of [-1, 1]) strips.put(k, s * wall, z + q * 0.5, s, i + (s > 0 ? 1 : 0))
    }
    // The name on both walls: in Armenian near one end, in Russian near the other.
    const metal = { h: 0.4, deep: 0.07, look: 'gortsaranain', colour: 0x4b4136, gap: 0.62, y: 2.62 }
    parts.letters(k, { ...metal, text: 'ԳՈՐԾԱՐԱՆԱՅԻՆ', x: wall, z: 21, yaw: -PI / 2 })
    parts.letters(k, { ...metal, text: 'ГОРЦАРАНАИН', x: wall, z: -21, yaw: -PI / 2 })
    parts.letters(k, { ...metal, text: 'ԳՈՐԾԱՐԱՆԱՅԻՆ', x: -wall, z: -21, yaw: PI / 2 })
    parts.letters(k, { ...metal, text: 'ГОРЦАРАНАИН', x: -wall, z: 21, yaw: PI / 2 })
    for (const s of [-1, 1]) for (const z of [-33, 0, 33]) parts.strip(k, { x: s * (wall - 0.02), y: 1.72, z: z + (z ? 0 : 0), yaw: (-s * PI) / 2, w: 2.7, h: 0.24, dir: s, frame: 0x8e1f2c })
    k.done(upper, { ambient: soft_, corners: false })
    await step(0.4)
  }

  // ------------------------------------------------------------ the floor
  const stones = { grey: ['#4b4d51', '#46484c', '#515357', '#424448', '#4c4b4b'], red: ['#6f463b', '#674036', '#774c40', '#603b32'], pale: ['#6a6b6a', '#636463', '#70706e'], line: ['#e2bd12'] }
  const pick = (name, roll) => stones[name][floor(roll() * stones[name].length)]
  // Red granite in steps: rhombs that touch each other, and three bands along the middle.
  const tone = (x, z) => {
    const w = (((z + 60) % 12) + 12) % 12 - 6, a = round((abs(x) - 2.6) / 0.5), b = round(abs(w) / 0.75), d = abs(a) + b
    if (abs(x) < 0.2 || (abs(abs(x) - 1.3) < 0.2 && abs(w) > 3)) return 'red'
    return d === 3 || d === 4 ? 'red' : 'grey'
  }
  {
    // Only the middle is a mirror: under the edge lies the contact rail.
    const k = heap({ seed: 34 }), lay = laying(k, ground, set.granite, 22), rim = laying(k, stone, set.granite, 23)
    daylight(k)
    for (const [a, b] of [[S, 2], [2, L]]) {
      for (const s of [-1, 1]) {
        const side = (p, q, how) => rim.floor(min(s * p, s * q), max(s * p, s * q), a, b, 0, { paint: pick, along: true, ...how })
        side(4.22, edge, { long: 1, deep: 0.53, tone: () => 'pale' })
        side(4.11, 4.22, { long: 1.4, deep: 0.11, tone: () => 'line' })
        side(3.75, 4.11, { long: 0.8, deep: 0.36, tone: () => 'red' })
      }
      lay.floor(-3.75, 3.75, a, b, 0, { long: 0.75, deep: 0.375, paint: pick, tone })
      lay.done()
      rim.done()
      await step(0.44)
    }
    // The room behind the glass doors has the same floor.
    k.done(upper, { ambient: soft_, corners: false })
    await step(0.48)
  }
  plan.floor(0, (S + L) / 2, edge * 2, L - S)

  // The sun comes through the slot over the south-east wall and lies on the floor as a
  // strip, broken by the shadow of every post. The stone keeps its pattern in it.
  let warm = null
  if (!night && sun.x < -0.08) {
    const r = -sun.x / sun.y, q = sun.z / sun.y, x0 = -wall + top * r, x1 = -(wall + thick) + (soffit - 0.02) * r, a = x0 - 0.12, b = x1 + 0.12
    if (x1 - x0 > 0.15) {
      const map = painted(128, 256, (g) => {
        const { width: w, height: h } = g.canvas, shot = g.createImageData(w, h)
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
          const x = a + ((b - a) * (i + 0.5)) / w, z = ((j + 0.5) / h) * bay, y = (x + wall + thick / 2) / r
          const along = z + q * y - bay / 2, near = abs(along - bay * round(along / bay)), l = soft(x0 - 0.05, x0 + 0.05, x) * (1 - soft(x1 - 0.07, x1 + 0.07, x)) * soft(0.24, 0.42, near)
          shot.data.set([235 * l, 205 * l, 156 * l, 255], (j * w + i) * 4)
        }
        g.putImageData(shot, 0, 0)
      })
      const g = new T.PlaneGeometry(b - a, L - S - 1).rotateX(-PI / 2), { uv, position } = g.attributes
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (position.getX(i) + (b - a) / 2) / (b - a), -(position.getZ(i) + (S + L + 1) / 2) / bay)
      // It makes what is there brighter, twice at the most.
      const stuff = new T.MeshBasicMaterial({ map, blending: T.CustomBlending, blendSrc: T.DstColorFactor, blendDst: T.OneFactor, depthWrite: false, transparent: true, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
      warm = new T.Group()
      const strip = new T.Mesh(g, stuff)
      strip.position.set((a + b) / 2, 0.004, (S + L + 1) / 2)
      strip.renderOrder = 5
      warm.add(strip)
      warm.free = () => (g.dispose(), stuff.dispose(), map.dispose())
      upper.add(warm)
    }
  }

  // ------------------------------------------------------------ both ends
  {
    const k = heap({ seed: 35 })
    daylight(k)
    // North-east: a wall of red tuff that stands alone, with the song of labour on it.
    const Z = 47, w = 2.6, h = 3.3
    for (const s of [-1, 1]) {
      facing(k, tuff, [[-w, 0, Z + s * 0.3], [w, 0, Z + s * 0.3], [w, h, Z + s * 0.3], [-w, h, Z + s * 0.3]], [0, 0, s], { colour: '#a9654c', size: 4.8, cut: 0.8 })
      facing(k, tuff, [[s * w, 0, Z - 0.3], [s * w, 0, Z + 0.3], [s * w, h, Z + 0.3], [s * w, h, Z - 0.3]], [s, 0, 0], { colour: '#a05e46', size: 4.8, cut: 0.8 })
    }
    facing(k, tuff, [[-w, h, Z - 0.3], [w, h, Z - 0.3], [w, h, Z + 0.3], [-w, h, Z + 0.3]], [0, 1, 0], { colour: '#a05e46', size: 4.8 })
    const song = songOfLabour(), g = carved(song.w, song.h, sculpture(song.shapes), phone ? 0.06 : 0.034)
    k.add(tuff, g, song.w / 2, 0.34, Z - 0.3, { ry: PI, colour: '#ad684f', size: 4.8 })
    k.shade(0, 1.6, Z, w * 2, h, 0.6)
    plan.wall(0, Z, w * 2 + 0.1, 0.7, { h })
    // Each end is a piece of its own: only one of them can be in the picture.
    const north = k.done(upper, { ambient: soft_, corners: false })
    if (!phone) twins.push(under(upper, north))
    await step(0.52)
  }
  {
    const k = heap({ seed: 39 })
    daylight(k)
    // South-west: the stone block with the glass doors, low sheds with bars beside it.
    const front = S + 1.6, W = 2.9, H = 3.75, open = 1.7, sill = 2.65, tan = '#cdc6bb'
    for (const [a, b, c, d] of [[-W, -open, 0, H], [open, W, 0, H], [-open, open, sill, H]]) facing(k, tuff, [[a, c, front], [b, c, front], [b, d, front], [a, d, front]], [0, 0, 1], { colour: tan, size: 4.8, cut: 0.8 })
    for (const s of [-1, 1]) {
      facing(k, tuff, [[s * W, 0, front], [s * W, 0, S - 0.4], [s * W, H, S - 0.4], [s * W, H, front]], [s, 0, 0], { colour: tan, size: 4.8, cut: 0.8 })
      facing(k, tuff, [[s * open, 0, front], [s * open, 0, S], [s * open, sill, S], [s * open, sill, front]], [-s, 0, 0], { colour: '#b3a293', size: 4.8, cut: 0.8 })
      plan.wall((s * (W + open)) / 2, (front + S) / 2, W - open, front - S, { h: H })
      // The shed over the track, and the bars that keep you from walking on.
      const z0 = S - 0.6, z1 = front - 0.5
      facing(k, raw, [[s * W, 3.72, z0], [s * W, 3.72, z1], [s * (wall + 0.2), 3.12, z1], [s * (wall + 0.2), 3.12, z0]], [0, -1, 0], { colour: '#5a4d42', cut: 1.5 })
      facing(k, raw, [[s * W, 3.84, z0], [s * W, 3.84, z1], [s * (wall + 0.2), 3.24, z1], [s * (wall + 0.2), 3.24, z0]], [0, 1, 0], { colour: '#6b5f55', cut: 3 })
      facing(k, raw, [[s * W, 3.72, z1], [s * (wall + 0.2), 3.12, z1], [s * (wall + 0.2), 3.24, z1], [s * W, 3.84, z1]], [0, 0, 1], { colour: '#6e6156', cut: 3 })
      for (let i = 0; i < 12; i++) k.box(m.metal, s * (W + 0.1 + i * 0.155), 1.5, z1 - 0.1, 0.03, 3.0, 0.03, { colour: '#3b342e', cut: 3 })
      for (const y of [0.12, 1.5, 2.95]) k.box(m.metal, s * (W + edge) / 2, y, z1 - 0.1, edge - W, 0.05, 0.04, { colour: '#3b342e', cut: 3 })
      plan.wall((s * (W + edge)) / 2, z1 - 0.1, edge - W, 0.4, { h: 3.2, clear: true })
    }
    facing(k, tuff, [[-open, sill, front], [open, sill, front], [open, sill, S], [-open, sill, S]], [0, -1, 0], { colour: '#8f7a6a', size: 4.8 })
    facing(k, raw, [[-W, H, S - 0.4], [W, H, S - 0.4], [W, H, front], [-W, H, front]], [0, 1, 0], { colour: '#8c857a' })
    parts.hanging(k, { x: 0, y: 3.32, z: front + 0.12, yaw: PI, w: 1.7, h: 0.4, hang: 0, lines: 'exit' })
    parts.clock(k, { x: 2.45, y: 3.0, z: front + 0.14, yaw: PI, dir: 1, h: 0.2, second: true })
    // Behind it the escalator hall, seen from the trains: a plain long house of tuff.
    const Y = 4.0, end = down.far - 0.5
    for (const s of [-1, 1]) facing(k, tuff, [[s * 4.7, -1.7, S], [s * 4.7, -1.7, end], [s * 4.7, Y, end], [s * 4.7, Y, S]], [s, 0, 0], { colour: '#a98c7e', size: 4.8, cut: 3 })
    facing(k, tuff, [[-4.7, -1.7, end], [4.7, -1.7, end], [4.7, Y, end], [-4.7, Y, end]], [0, 0, -1], { colour: '#a98c7e', size: 4.8, cut: 3 })
    for (const [a, b, c, d] of [[-4.7, -open, 0, Y], [open, 4.7, 0, Y], [-open, open, sill, Y]]) facing(k, tuff, [[a, c, S], [b, c, S], [b, d, S], [a, d, S]], [0, 0, 1], { colour: '#a98c7e', size: 4.8, cut: 3 })
    facing(k, raw, [[-4.7, Y, end], [4.7, Y, end], [4.7, Y, S], [-4.7, Y, S]], [0, 1, 0], { colour: '#8c8a84', cut: 4 })
    facing(k, raw, [[-4.7, -0.12, -96], [4.7, -0.12, -96], [4.7, -0.12, end], [-4.7, -0.12, end]], [0, 1, 0], { colour: '#8b877e', cut: 6 })
    const ends = k.done(upper, { ambient: soft_, corners: false })
    if (!phone) twins.push(under(upper, ends))
    await step(0.56)
  }

  // ------------------------------------------------------------ what lies under the shine
  if (!phone) {
    const k = heap({ seed: 36 })
    daylight(k)
    waffle(k, 5, false)
    const twin = dim(k.done(null, { ambient: soft_, corners: false }), (x, y) => deepDark(x, y) * (night ? 0.4 : 0.9), [raw]), all = repeated(null, twin, starts.slice(0, -1))
    twins.push(under(upper, all), all)
    roof.push({ places: starts.slice(0, -1), fine: [twins.at(-2)], middle: bay / 2, round: 9.6 })
    // The walls and the bright slot, as they appear from the middle of the platform.
    const view = paint.lit({ map: painted(64, 256, (g, w, h) => {
      const q = g.createLinearGradient(0, 0, 0, h), at = (metres, colour) => q.addColorStop(metres / 5.2, colour), low = night ? '#86888c' : '#77736b', sky = night ? '#23262d' : '#ffffff', roof = night ? '#3a3c40' : '#2e2a25'
      at(0, low)
      at(1.12, low)
      at(1.28, sky)
      at(1.72, sky)
      at(1.9, roof)
      at(5.2, roof)
      g.fillStyle = q
      g.fillRect(0, 0, w, h)
    }) })
    const s_ = heap({ seed: 37 })
    for (const s of [-1, 1]) {
      const g = new T.PlaneGeometry(L - S, 5.2), { uv } = g.attributes
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 13)
      s_.add(view, g, s * 3.77, -2.62, (S + L) / 2, { ry: (-s * PI) / 2, glow: night ? 0.9 : 1.05 })
    }
    // The two lines of light lie in the floor as well.
    for (const s of [-1, 1]) s_.box(m.gloss, s * 2.04, -soffit + 0.13, (S + L) / 2, 0.075, 0.03, L - S - 2, { colour: '#f6f9ff', glow: night ? 6 : 2.6, cut: 9 })
    s_.done(upper, { corners: false })
    await step(0.6)
  }

  // ------------------------------------------------------------ what stands about
  const places = []
  {
    const k = heap({ seed: 38 })
    daylight(k)
    for (const [z, yaw] of [[-40, PI / 2], [-28, -PI / 2], [-16, PI / 2], [-4, -PI / 2], [8, PI / 2], [20, -PI / 2], [32, PI / 2]]) places.push(...parts.bench(k, { x: 0, z, yaw, kind: 'wood', w: 1.8 }).seats)
    for (const [z, yaw] of [[-30, PI], [-6, 0], [18, PI], [39, 0]]) parts.directions(k, { x: 0, y: 3.55, z, yaw, w: 2.1, h: 0.82, hang: 0.9 })
    for (const s of [-1, 1]) for (const z of [-22, -14, 6, 14, 26]) parts.hanging(k, { x: s * 2.04, y: 3.7, z, yaw: 0, w: 1.15, h: 0.36, deep: 0.1, hang: 0.95, draw: blank, key: 'blank', glow: 1.05 })
    parts.clock(k, { x: -3.3, y: 3.2, z: 47, yaw: 0, dir: -1, h: 0.22, second: true, hang: 1.7 })
    parts.hanging(k, { x: 3.4, y: 3.2, z: 47, yaw: 0, w: 1.3, h: 0.42, hang: 1.6, lines: [['Գործարանային', 0.4, '#1d1d1d', 700], ['Gortsaranain', 0.28, '#1d1d1d']] })
    parts.bin(k, { x: 2.2, z: S + 2.2, kind: 'wood' })
    parts.bin(k, { x: -2.2, z: 46.2, kind: 'dark' })
    parts.vending(k, { x: 1.9, z: 45.9, yaw: 0, kind: 'dark' })
    // A white board and a bench before the relief, as somebody left them there.
    k.box(m.gloss, -0.6, 0.62, 45.7, 1.9, 0.9, 0.05, { colour: '#dedfdc', cut: 2 })
    for (const x of [-1.4, 0.2]) k.box(m.metal, x, 0.55, 45.74, 0.05, 1.1, 0.05, { colour: '#77767a', cut: 2 })
    plan.wall(-0.6, 45.72, 1.9, 0.2, { h: 1.1, clear: true })
    parts.barrier(k, { from: [-edge + 0.1, L - 0.4], to: [edge - 0.1, L - 0.4] })
    for (const s of [-1, 1]) for (const z of [-27, 9, 33]) {
      // Loudspeakers under the roof.
      k.rod(m.gloss, s * 8.05, 4.55, z, s * 7.75, 4.4, z, 0.06, { colour: '#4b4a48', r1: 0.15, sides: 8 })
    }
    k.done(upper, { ambient: soft_, corners: false })
    await step(0.66)
  }

  const seen = inSight(upper, roof)
  const env = surroundings(stage.renderer, [ground, stone, slab, m.metal, m.gloss, m.stone].filter(Boolean), (g, w, h) => {
    g.fillStyle = night ? '#2a2b2e' : '#2f2a24'
    g.fillRect(0, 0, w, h)
    g.fillStyle = night ? '#2a2b2e' : '#4b4c4e'
    g.fillRect(0, h / 2, w, h / 2)
    for (const c of [w / 4, (w * 3) / 4]) {
      g.fillStyle = night ? '#55575b' : '#7c776c'
      g.fillRect(c - w * 0.2, h * 0.4, w * 0.4, h * 0.12)
      g.fillStyle = night ? '#0d1220' : '#f4f8ff'
      g.fillRect(c - w * 0.2, h * 0.34, w * 0.4, h * 0.06)
    }
    g.fillStyle = night ? '#ffffff' : '#c9ccd0'
    for (let i = 0; i < 8; i++) g.fillRect(i * 32 + 8, h * 0.18, 14, 3)
  })

  const below = await gortsaranainGate({ heap, paint, plan, shaft, lower, parts, phone, set, stuff: { tuff, stone, raw, slab }, night, step })

  const seatAt = (z, i = 0) => places.filter((q) => abs(q.z - z) < 1.3)[i]
  const folk = [
    { ...seatAt(-16, 1), style: 6, face: 11, shirt: 0x37424a }, { x: 3.0, z: -9.5, yaw: PI / 2, pose: 'phone', style: 3, face: 8, shirt: 0x2f3b4c },
    { x: -2.9, z: 5.2, yaw: 0.6, pose: 'chat', style: 2, face: 1, shirt: 0x6f6656 }, { x: -2.3, z: 4.3, yaw: 3.6, pose: 'chat', style: 0, face: 5, shirt: 0x7a4a52 },
    { ...seatAt(-4), style: 8, face: 14, shirt: 0x5a5a4a, name: 'a worker', lines: [['Գործարանն այստեղից հինգ րոպե է։', 'The factory is five minutes from here.'], ['Ձմռանը այս ճեղքից ձյուն է գալիս։', 'In winter snow comes in through that gap.']] },
  ].concat(phone ? [] : [
    { ...seatAt(20), style: 7, face: 2, shirt: 0x54463c }, { x: 3.1, z: 26.5, yaw: PI / 2, pose: 'stand', style: 1, face: 10, shirt: 0x9a9384 },
    { x: -2.4, z: 20, yaw: 0, style: 9, face: 3, shirt: 0x3a4a5e, path: [[-2.4, -28], [-2.2, 38]], speed: 1.2 },
  ])
  for (const q of folk) crowd.add(q).up = true
  for (const q of below.people) crowd.add(q).up = false

  return {
    entry: below.doors[0],
    entries: below.doors,
    platform: { x: 1.6, z: -34, yaw: PI },
    exits: [
      { ...below.doors[0], ...below.out[0], r: 2.2, gate: 0, text: 'Go out to the north-west side' },
      { ...below.doors[1], ...below.out[1], r: 2.2, gate: 1, text: 'Go out to the south-east side' },
    ],
    below: (p) => p.y < -3,
    lens: (p) => (p.y < -0.6 || p.z < S ? { back: 2.5, up: 1.66, side: 0.4, fov: 62 } : { back: 2.9, up: 1.68, side: 0.5, fov: 62 }),
    sky: night ? { hemisphere: [0xe4ebf8, 0x5c5c62, 1.7], sun: [0xeaf1ff, 0.7, 0.15, 0.95, 0.2] } : { hemisphere: [0xe4e8ee, 0x8d8377, 2.2], sun: [0xfff0d8, 0.55, ...(light.sun ?? [0.51, 0.62, 0.6])] },
    where: () => [stop.hy, stop.name, 'YEREVAN METRO'],
    update(dt, t, you, tables) {
      // What nobody can see from where you are is not drawn.
      upper.visible = you.y > -3
      lower.visible = you.y < -0.3 || you.z < S - 5
      if (upper.visible) seen.look(stage.camera)
      for (const q of crowd.people) q.hidden = q.up === undefined ? false : !(q.up ? upper : lower).visible
      parts.update(dt, t, you, tables)
    },
    dispose() {
      for (const q of [...pieces, ...twins]) q.free()
      warm?.free()
      env.dispose()
    },
  }
}

const blank = (g, W, H) => {
  g.fillStyle = '#eef2f6'
  g.fillRect(-9, -9, W + 18, H + 18)
}

// ---------------------------------------------------------------- the carved strips
// Three ornaments in pale stone. Each is drawn three times: the shadow of its edge, its
// light, its face, so that it stands out of its darker ground.
function carvedStrips(paint) {
  const W = 192, H = 1000, map = painted(W * 3, H, (g) => {
    const cut = (draw, width) => {
      for (const [dx, dy, tone, more] of [[3.2, 3.6, 'rgba(70,62,50,.85)', 3], [-1.6, -1.8, '#fffaf0', 2], [0, 0, '#dcd6c8', 0]]) {
        g.save()
        g.translate(dx, dy)
        g.strokeStyle = g.fillStyle = tone
        g.lineWidth = width + more * 0.4
        g.lineCap = g.lineJoin = 'round'
        draw()
        g.restore()
      }
    }
    const spiral = (x, y, r, turns, way, from) => {
      g.beginPath()
      for (let i = 0; i <= 60; i++) {
        const t = i / 60, a = from + way * t * turns * 2 * PI, q = r * (1 - 0.86 * t)
        g.lineTo(x + q * cos(a), y + q * sin(a))
      }
      g.stroke()
    }
    for (let n = 0; n < 3; n++) {
      g.save()
      g.translate(n * W, 0)
      g.beginPath()
      g.rect(0, 0, W, H)
      g.clip()
      g.fillStyle = '#c9c2b2'
      g.fillRect(0, 0, W, H)
      g.fillStyle = 'rgba(110,102,88,.3)'
      g.beginPath()
      g.moveTo(20, 24)
      g.lineTo(W - 20, 24)
      g.arc(W / 2, H - 20 - (W / 2 - 20), W / 2 - 20, 0, PI)
      g.fill()
      const x = W / 2, foot = H - 96
      if (n === 0) {
        // Flowers and scales between two edges.
        for (let y = 60; y < 700; y += 74) {
          for (const s of [-1, 1]) cut(() => { g.beginPath(); g.ellipse(x + s * 34, y, 27, 15, s * 0.7, 0, 7); g.fill() })
          cut(() => { g.beginPath(); g.ellipse(x, y + 36, 14, 24, 0, 0, 7); g.fill() })
          cut(() => { g.beginPath(); g.arc(x, y - 2, 9, 0, 7); g.fill() })
        }
      } else if (n === 1) {
        // A vine that winds from side to side, with round grapes in its bends.
        cut(() => { g.beginPath(); for (let y = 40; y < 760; y += 6) g.lineTo(x + 34 * sin((y / 118) * PI), y); g.stroke() }, 11)
        for (let i = 0; i < 6; i++) {
          const y = 100 + i * 118, s = i % 2 ? 1 : -1
          for (const [a, b] of [[0, 0], [16, 4], [6, 18], [20, 20], [12, 32]]) cut(() => { g.beginPath(); g.arc(x - s * (14 + a), y - 14 + b, 9, 0, 7); g.fill() })
          cut(() => { g.beginPath(); g.ellipse(x + s * 46, y + 50, 13, 28, s * 0.5, 0, 7); g.fill() })
        }
      } else {
        // Two ropes that cross again and again.
        for (const s of [-1, 1]) cut(() => { g.beginPath(); for (let y = 40; y < 750; y += 5) g.lineTo(x + s * 38 * cos((y / 88) * PI), y); g.stroke() }, 17)
        for (let y = 40; y < 750; y += 88) cut(() => { g.beginPath(); g.ellipse(x, y, 10, 17, 0, 0, 7); g.fill() })
      }
      // The foot: a pair of small curls and the great spiral.
      for (const s of [-1, 1]) cut(() => spiral(x + s * 40, foot - 118, 28, 1.4, s, s > 0 ? PI : 0), 9)
      cut(() => spiral(x, foot - 8, 62, 2.2, 1, -PI / 2), 12)
      cut(() => { g.beginPath(); g.arc(x, foot - 8, 11, 0, 7); g.fill() })
      g.restore()
    }
  }), stuff = paint.lit({ map, roughness: 0.75, mirror: 0.2 })
  const w = 0.5, h = 2.6, r = w / 2, round_ = 10, line = [[-r, h], [-r, r], ...Array.from({ length: round_ - 1 }, (_, i) => [-r * cos(((i + 1) * PI) / round_), r - r * sin(((i + 1) * PI) / round_)]), [r, r], [r, h]]
  function shape(cell) {
    const p = [], n = [], uv = [], idx = [], z = 0.055
    const at = (x, y, d, nx, ny, nz, u, v) => (p.push(x, y, d), n.push(nx, ny, nz), uv.push(u, v), p.length / 3 - 1)
    const u = (x) => (cell + (x + r) / w) / 3
    // The face, from left to right over the round foot.
    let was = null
    for (let i = 0; i <= round_; i++) {
      const x = -r * cos((i * PI) / round_), y = r - r * sin((i * PI) / round_), low = at(x, y, z, 0, 0, 1, u(x), y / h), up = at(x, h, z, 0, 0, 1, u(x), 1)
      if (was) idx.push(was[0], low, up, was[0], up, was[1])
      was = [low, up]
    }
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = line[i], [c, d] = line[i + 1], l = hypot(c - a, d - b), nx = (d - b) / l, ny = -(c - a) / l
      const e = [at(a, b, 0, nx, ny, 0, u(-r * 0.9), 0.5), at(c, d, 0, nx, ny, 0, u(-r * 0.9), 0.5), at(c, d, z, nx, ny, 0, u(-r * 0.9), 0.5), at(a, b, z, nx, ny, 0, u(-r * 0.9), 0.5)]
      idx.push(e[0], e[1], e[2], e[0], e[2], e[3])
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    return g
  }
  const three = [0, 1, 2].map(shape)
  return { put: (k, x, z, s, n) => k.add(stuff, three[((n % 3) + 3) % 3], x, 1.12, z, { ry: (-s * PI) / 2, colour: '#fffdf6' }) }
}

// ---------------------------------------------------------------- the song of labour
// Our own free version: a man at the wheel, a woman with thread, a hammer under the sun.
function songOfLabour() {
  const { limb, egg, ray, slab } = chisel, shapes = [], x = 2.2
  const man = (cx, s, lift) => [
    egg(cx, 2.18, 0.15, 0.18, 0, 0.13, 0.03), limb(cx - 0.02 * s, 1.98, 0.075, cx, 1.86, 0.09, 0.1, 0.02),
    limb(cx - 0.2, 1.78, 0.15, cx + 0.2, 1.78, 0.15, 0.13, 0.02), limb(cx, 1.72, 0.25, cx, 1.12, 0.17, 0.15, 0.02),
    limb(cx - 0.09, 1.1, 0.13, cx - 0.2, 0.55, 0.1, 0.12), limb(cx - 0.2, 0.55, 0.1, cx - 0.22, 0.08, 0.075, 0.1), limb(cx + 0.09, 1.1, 0.13, cx + 0.22, 0.58, 0.1, 0.12), limb(cx + 0.22, 0.58, 0.1, cx + 0.3, 0.08, 0.075, 0.1),
    limb(cx + s * 0.3, 1.78, 0.085, cx + s * 0.62, lift ? 2.05 : 1.42, 0.07, 0.1, 0.05), limb(cx + s * 0.62, lift ? 2.05 : 1.42, 0.07, cx + s * 0.55, lift ? 2.45 : 1.1, 0.06, 0.09, 0.05),
    limb(cx - s * 0.3, 1.78, 0.085, cx - s * 0.52, 1.45, 0.07, 0.1, 0.05), limb(cx - s * 0.52, 1.45, 0.07, cx - s * 0.3, 1.2, 0.06, 0.09, 0.08),
  ]
  // The wheel with its teeth between the two.
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8
    shapes.push(limb(x + 0.5 * cos(a), 0.98 + 0.5 * sin(a), 0.07, x + 0.5 * cos(a + PI / 8), 0.98 + 0.5 * sin(a + PI / 8), 0.07, 0.07), ray(x + 0.55 * cos(a), 0.98 + 0.55 * sin(a), x + 0.68 * cos(a), 0.98 + 0.68 * sin(a), 0.055, 0.06))
    if (i % 2) shapes.push(ray(x + 0.12 * cos(a), 0.98 + 0.12 * sin(a), x + 0.46 * cos(a), 0.98 + 0.46 * sin(a), 0.028, 0.04))
  }
  shapes.push(egg(x, 0.98, 0.15, 0.15, 0, 0.11))
  // The sun with its rays above them.
  shapes.push(egg(x, 2.36, 0.2, 0.2, 0, 0.09))
  for (let i = 0; i < 13; i++) {
    const a = PI * (0.02 + (0.96 * i) / 12)
    shapes.push(ray(x + 0.27 * cos(a), 2.36 + 0.27 * sin(a), x + (i % 2 ? 0.44 : 0.56) * cos(a), 2.36 + (i % 2 ? 0.3 : 0.38) * sin(a), 0.024, 0.045))
  }
  shapes.push(...man(1.15, 1, true), ...man(3.25, -1, false))
  // His hammer; her thread that runs down to the wheel; ears of wheat at both sides.
  shapes.push(limb(1.7, 2.42, 0.03, 1.42, 2.72, 0.03, 0.06, 0.08), slab(1.42, 2.7, 0.3, 0.15, 0.5, 0.12))
  for (let i = 0; i < 3; i++) shapes.push(limb(2.72, 1.12 - i * 0.05, 0.014, 2.3 - i * 0.06, 1.45 - i * 0.03, 0.014, 0.03, 0.05))
  for (const s of [-1, 1]) for (let q = 0; q < 2; q++) {
    const cx = x + s * (1.78 + q * 0.2)
    shapes.push(limb(cx, 0.1, 0.02, cx, 2.3 - q * 0.3, 0.02, 0.035))
    for (let i = 0; i < 9; i++) for (const w of [-1, 1]) shapes.push(egg(cx + w * 0.06, 1.35 + i * 0.105 - q * 0.3, 0.062, 0.03, w * 0.9, 0.05))
  }
  return { w: 4.4, h: 2.85, shapes }
}

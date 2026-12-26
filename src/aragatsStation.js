// The houses by Lake Kari: the stone restaurant on the shore, the weather station
// up the slope and the cosmic ray station from 1943 on the south side. The outlines
// are from OpenStreetMap, their looks are drawn by hand after photographs.
import * as T from 'three'
import { chance } from './aragatsGround.js'
import { detectors } from './stationArray.js'
import { builder, kit, materials, oblong } from './aragatsKit.js'

const { min, max, hypot, abs, sin, cos, PI } = Math
export const names = {
  187998814: ['Weather station', 'Օդերևութաբանական կայան'],
  1208222195: ['Restaurant by the lake', 'Արագած սար'],
  187998810: ['Cosmic ray station', 'Արագած գիտակայան'],
}
for (const id of [187998808, 187998809, 187998812, 187998813, 187998817, 187998820, 187998821, 187998822]) names[id] = names[187998810]
// Brown basalt, the pale plaster of one house, weathered tin and old red paint.
const basalt = 0xb29a86, dark = 0x9a897a, plaster = 0xf0e6d2, tin = 0xa9b5bb, blue = 0x8ea3b0, maroon = 0x94473c, rust = 0x85573f,
  wood = 0x8f6040, white = 0xe2e0da, concrete = 0xb3aca0

export function station(ground, scene) {
  const k = kit(materials(), scene), h = builder(k), solids = []
  const rings = Object.fromEntries(ground.map.buildings.map((b) => {
    let ring = Array.from({ length: b.ring.length / 2 }, (_, i) => [b.ring[i * 2], b.ring[i * 2 + 1]])
    if (hypot(ring[0][0] - ring.at(-1)[0], ring[0][1] - ring.at(-1)[1]) < 0.01) ring.pop()
    const area = ring.reduce((s, [x, z], i) => s + x * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * z, 0)
    if (area < 0) ring.reverse()
    return [b.id, ring]
  }))
  const y = (x, z) => ground.height(x, z)
  // Where a floor goes: near the high side, so the slope does not come in.
  function floor(ring, share = 0.7) {
    const levels = ring.map(([x, z]) => y(x, z)), low = min(...levels), high = max(...levels)
    return { low: low - 0.8, y: low + (high - low) * share + 0.15 }
  }
  function solid(id, ring) {
    const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1])
    solids.push({ id, ring, box: [min(...xs), max(...xs), min(...zs), max(...zs)], x: (min(...xs) + max(...xs)) / 2, z: (min(...zs) + max(...zs)) / 2 })
  }
  const square = (r, grow = 0) => [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([i, j]) => {
    const p = h.point(r, i * (r.l + grow), 0, j * (r.w + grow))
    return [p[0], p[2]]
  })
  const turned = (x, z, yaw, l, w) => ({ x, z, u: [cos(yaw), sin(yaw)], n: [-sin(yaw), cos(yaw)], l, w })

  // The front door of the main house, filled in when that house is built.
  const entrance = {}, generator = {}

  restaurant()
  weather()
  cosmic()
  around()
  k.done()

  function restaurant() {
    k.at('restaurant')
    const id = 1208222195, ring = rings[id], f = floor(ring, 0.2), eave = f.y + 3.1, ridge = eave + 1.75
    let signs = 0
    solid(id, ring)
    const edges = h.walls(ring, f.low, eave, basalt)
    // The house bends along the shore. Its ridge follows the middle of these lines.
    const west = [[8.9, -20.1], [14, -29.4], [19.5, -40.7], [20.4, -48.1], [19.9, -61], [18.2, -73.8], [22.6, -81.6], [30.5, -89.3]],
      east = [[15.1, -17.5], [20.6, -28.1], [24.8, -36.1], [27.9, -49.3], [26.5, -61], [25.3, -71], [28.6, -77.5], [36.3, -84.9]]
    const out = (p, q, d) => { const l = hypot(p[0] - q[0], p[1] - q[1]); return [p[0] + ((p[0] - q[0]) / l) * d, p[1] + ((p[1] - q[1]) / l) * d] }
    const W = west.map((p, i) => out(p, east[i], 0.45)), E = east.map((p, i) => out(p, west[i], 0.45))
    const mid = W.map((p, i) => [(p[0] + E[i][0]) / 2, (p[1] + E[i][1]) / 2])
    // Past the gables at both ends.
    for (const [i, j] of [[0, 1], [7, 6]]) for (const line of [W, E, mid]) line[i] = out(line[i], line[j], 0.4)
    const low = eave - 0.18
    for (let i = 0; i < 7; i++) {
      const R = [mid[i][0], ridge, mid[i][1]], S = [mid[i + 1][0], ridge, mid[i + 1][1]]
      for (const line of [W, E]) {
        const p = line[i], q = line[i + 1]
        // Two triangles, because a bent roof is not flat.
        k.face('tin', [[p[0], low, p[1]], [q[0], low, q[1]], S], blue)
        k.face('tin', [[p[0], low, p[1]], S, R], blue)
        k.face('plain', [[p[0], low, p[1]], [q[0], low, q[1]], [q[0], low - 0.2, q[1]], [p[0], low - 0.2, p[1]]], 0x4d5154)
        k.face('plain', [[p[0], low - 0.01, p[1]], [q[0], low - 0.01, q[1]], [mid[i + 1][0], low - 0.01, mid[i + 1][1]], [mid[i][0], low - 0.01, mid[i][1]]], 0x4a4038)
      }
    }
    for (const i of [0, 7]) k.face('stone', [[west[i][0], eave, west[i][1]], [east[i][0], eave, east[i][1]], [(west[i][0] + east[i][0]) / 2, ridge - 0.05, (west[i][1] + east[i][1]) / 2]], basalt)
    // Four gables look across the water.
    for (const [a, b] of [[[7.6, -20.7], [10.8, -27.6]], [[17, -41.3], [18, -48.5]], [[17.1, -60.7], [15.8, -66.6]], [[23.4, -85.8], [28.1, -90.4]]]) {
      const l = hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
      let n = [u[1], -u[0]]
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      if (n[0] * (m[0] - 25) + n[1] * (m[1] + 55) < 0) n = [-n[0], -n[1]]
      const r = { x: m[0] - n[0] * 2.4, z: m[1] - n[1] * 2.4, u: n, n: u, l: 2.4, w: l / 2 }
      const p = (i, Y, j) => h.point(r, i, Y, j), tip = eave + 1.55
      for (const s of [1, -1]) {
        k.face('tin', [p(-2.6, eave - 0.1, s * (r.w + 0.35)), p(2.85, eave - 0.1, s * (r.w + 0.35)), p(2.85, tip, 0), p(-2.6, tip, 0)], blue)
        k.face('plain', [p(2.85, eave - 0.1, s * (r.w + 0.35)), p(2.85, tip, 0), p(2.85, tip - 0.22, 0), p(2.85, eave - 0.32, s * (r.w + 0.35))], 0x4d5154)
      }
      k.face('stone', [p(2.4, eave, r.w), p(2.4, eave, -r.w), p(2.4, tip - 0.1, 0)], basalt)
    }
    // Windows in pairs towards the lake, few and small ones towards the road.
    for (const e of edges) {
      const m = [e.o[0] + (e.u[0] * e.long) / 2, e.o[2] + (e.u[1] * e.long) / 2], lake = e.n[0] < -0.35
      if (e.long < 2.6) continue
      if (lake && e.long > 6.4 && e.long < 7.6 && m[1] < -68) entrance(e, e.long / 2)
      else if (lake && e.long > 12) {
        entrance(e, e.long * 0.2)
        for (const s of [0.5, 0.64, 0.86]) h.window(e, e.long * s, f.y + 1, 1, 1.15)
      } else if (e.long > 5) h.row(e, Math.round(e.long / (lake ? 2.6 : 4.4)), f.y + 1, lake ? 1 : 0.8, lake ? 1.15 : 0.8)
      else h.window(e, e.long / 2, f.y + 1, 0.9, 1.1)
    }
    function entrance(e, s) {
      const o = { ...e, o: [e.o[0], f.y, e.o[2]] }
      for (const i of [-1, 0, 1]) h.window(e, s + i * 1.02, f.y + 0.05, 0.9, 2.35, { bars: 0, frame: 0x9a6b45, glass: 0x5f7684 })
      k.block('plain', o, [s - 1.9, s + 1.9, 2.55, 2.7, 0, 1.3], 0x4d5154)
      k.block('stone', o, [s - 2, s + 2, -0.9, 0.02, 0, 1.6], 0xb8ab9d)
      k.block('stone', o, [s - 2.3, s + 2.3, -1.2, -0.17, 0, 2], 0xb8ab9d)
      sign(o, s)
    }
    function sign(o, s) {
      if (signs++) return
      const c = document.createElement('canvas'), w = 3.4, t = 0.62
      ;[c.width, c.height] = [1024, 188]
      const g = c.getContext('2d')
      g.fillStyle = '#3a2418'
      g.fillRect(0, 0, 1024, 188)
      g.strokeStyle = '#d8b271'
      g.lineWidth = 8
      g.strokeRect(12, 12, 1000, 164)
      g.fillStyle = '#f0d9a8'
      g.font = '800 92px "Noto Sans Armenian", sans-serif'
      g.textAlign = 'center'
      g.fillText('ԱՐԱԳԱԾ ՍԱՐ', 512, 127, 940)
      const map = new T.CanvasTexture(c)
      map.colorSpace = T.SRGBColorSpace
      map.anisotropy = 8
      const m = new T.Mesh(new T.PlaneGeometry(w, t), new T.MeshLambertMaterial({ map }))
      m.position.set(o.o[0] + o.u[0] * s + o.n[0] * 1.32, o.o[1] + 2.95, o.o[2] + o.u[1] * s + o.n[1] * 1.32)
      m.rotation.y = Math.atan2(o.n[0], o.n[1])
      scene.add(m)
      k.block('plain', o, [s - w / 2 - 0.05, s + w / 2 + 0.05, 2.6, 3.3, 1.2, 1.3], 0x2c1b12)
    }
    // Chimneys of the kitchen and the stove.
    for (const [x, z] of [[24.2, -46], [24.6, -68.5], [32, -84]]) {
      k.block('stone', { o: [x, ridge - 0.9, z], u: [1, 0], n: [0, 1] }, [-0.35, 0.35, 0, 1.7, -0.35, 0.35], dark)
      k.block('plain', { o: [x, ridge + 0.8, z], u: [1, 0], n: [0, 1] }, [-0.45, 0.45, 0, 0.08, -0.45, 0.45], 0x4d5154)
    }
    // Red canopies on the grass, with a long table under each.
    for (const i of [1208313979, 1208313980, 1208313981, 1208313982]) canopy(oblong(rings[i]))
    // Huts of planks for those who want a wall against the wind.
    for (const i of [1208313974, 1208313977, 1208313978]) {
      const r = oblong(rings[i]), g = floor(rings[i], 1), big = r.w > 2
      solid(i, square(r))
      const s = h.house(r, g.low, g.y + 2.3, wood, 'tin')
      h.roof(r, g.y + 2.3, big ? 1.1 : 0.6, { hip: [1, 1], over: 0.35, color: big ? 0x8f3b2e : tin })
      const seen = [s.front, s.back].sort((a, b) => a.n[0] - b.n[0])[0]
      if (big) h.row(seen, 3, g.y + 0.9, 1.3, 1, { frame: 0x4a2d1c }), h.door(s.right, s.right.long / 2, g.y, 0.95, 2, 0x4a2d1c)
      else h.door(seen, seen.long / 2, g.y, 0.8, 1.9, 0x4a2d1c)
    }
    // The dark cabin at the end, with four white windows.
    const cabin = rings[1208313984], c = floor(cabin, 0.75), r = oblong(cabin.length === 4 ? cabin : [cabin[0], cabin[1], cabin[2], cabin[3]])
    solid(1208313984, square(r))
    const s = h.house(r, c.low, c.y + 2.5, 0x4a3228, 'tin')
    h.roof(r, c.y + 2.5, 0.9, { hip: [1, 1], color: 0x6d6a66 })
    for (const e of [s.front, s.back, s.left, s.right]) if (e.n[0] < -0.3) {
      for (const t of [0.13, 0.33, 0.67, 0.87]) h.window(e, e.long * t, c.y + 0.9, 0.95, 1, { frame: white, glass: 0x8fa0a8 })
      h.door(e, e.long / 2, c.y, 0.9, 2, 0xb8b2a6)
    }
  }

  function canopy(r) {
    const l = max(r.l, 1.7), w = max(min(r.w, 1.9), 1.6), g = y(r.x, r.z), o = h.on(r, g), red = 0xc3302b, top = 2.15
    const p = (i, Y, j) => h.point(r, i, g + Y, j)
    for (const i of [-1, 1]) for (const j of [-1, 1]) {
      const post = [i * (l - 0.05), j * (w - 0.05)], q = h.point(r, post[0], 0, post[1])
      k.tube('plain', [q[0], y(q[0], q[2]) - 0.1, q[2]], [q[0], g + top, q[2]], 0.035, 5, 0xc9c9c6)
    }
    const c = [p(-l, top, w), p(l, top, w), p(l, top, -w), p(-l, top, -w)], tip = [p(-(l - w) * 0.9, top + 0.95, 0), p((l - w) * 0.9, top + 0.95, 0)]
    k.face('plain', [c[0], c[1], tip[1], tip[0]], red)
    k.face('plain', [c[2], c[3], tip[0], tip[1]], red)
    k.face('plain', [c[1], c[2], tip[1]], red)
    k.face('plain', [c[3], c[0], tip[0]], red)
    c.forEach((a, i) => {
      const b = c[(i + 1) % 4]
      k.face('plain', [a, b, [b[0], b[1] - 0.26, b[2]], [a[0], a[1] - 0.26, a[2]]], 0xa92723)
    })
    const t = l - 0.55
    k.block('plain', o, [-t, t, 0.7, 0.75, -0.4, 0.4], 0x9c3034)
    for (const i of [-1, 1]) {
      k.block('plain', o, [i * t * 0.75 - 0.04, i * t * 0.75 + 0.04, -0.3, 0.7, -0.3, 0.3], 0x6b4a36)
      k.block('plain', o, [-t, t, 0.42, 0.47, i * 0.78 - 0.16, i * 0.78 + 0.16], wood)
      for (const j of [-1, 1]) k.block('plain', o, [j * t * 0.75 - 0.04, j * t * 0.75 + 0.04, -0.3, 0.42, i * 0.78 - 0.12, i * 0.78 + 0.12], 0x6b4a36)
    }
    // Clay bowls keep the khash hot over a dish of embers. Lavash lies between them.
    for (let i = -1; i <= 1; i++) {
      if (abs(i) * 0.8 > t) continue
      const q = p(i * 0.8, 0.75, 0.16 * (i % 2 ? 1 : -1))
      k.tube('plain', q, [q[0], q[1] + 0.05, q[2]], 0.13, 10, 0x4b4744, true)
      k.tube('plain', [q[0], q[1] + 0.05, q[2]], [q[0], q[1] + 0.13, q[2]], 0.145, 10, 0xb0714b, true)
      k.block('plain', { ...o, o: p(i * 0.8 + 0.34, 0.75, 0.05) }, [-0.14, 0.14, 0, 0.02, -0.2, 0.2], 0xe4cfa4)
    }
    solid(0, square({ ...r, l: t, w: 0.45 }))
  }

  function weather() {
    k.at('weather')
    const id = 187998814, all = rings[id], r = oblong([[190.8, -364.4], [201.6, -368.2], [207.9, -350.3], [197.1, -346.5]]), f = floor(square(r), 0.55), eave = f.y + 2.9
    solid(id, all)
    const s = h.house(r, f.low, eave, dark)
    // The side that looks down to the lake.
    const flip = r.n[0] > 0, front = flip ? s.back : s.front, back = flip ? s.front : s.back
    const north = s.left.n[1] < 0 ? s.left : s.right, south = north === s.left ? s.right : s.left
    h.roof(r, eave, 2.1, { hip: south === s.left ? [0.75, 0] : [0, 0.75], over: 0.35, color: 0xb9c2c4, wall: dark })
    // From north to south: three wide white windows, a small one, then the porch.
    const along = front.u[1] > 0 ? 1 : -1, at = (m) => (along > 0 ? m : front.long - m)
    for (const m of [6, 8.7, 11.4]) h.window(front, at(m), f.y + 0.8, 1.45, 1.5, { bars: 2, frame: white, sill: white })
    h.window(front, at(15), f.y + 1.2, 0.9, 0.9, { frame: white, sill: white })
    h.row(back, 3, f.y + 1.1, 0.9, 0.9, { frame: white })
    h.window(north, north.long / 2, f.y + 1.1, 1, 1.1, { frame: white })
    porch()
    function porch() {
      const o = { ...south, o: [south.o[0], f.y, south.o[2]] }, m = south.long / 2, drop = f.low - f.y
      h.door(south, m, f.y, 0.95, 2, 0x7a8a8c)
      k.block('plain', o, [m - 2.2, m + 2.2, -0.14, 0, 0, 1.9], wood)
      k.block('tin', o, [m - 2.4, m + 2.4, 2.45, 2.53, 0, 2.2], 0xb9c2c4)
      for (const i of [-2.1, 0, 2.1]) k.block('plain', o, [m + i - 0.05, m + i + 0.05, drop, 2.45, 1.75, 1.85], 0x8d8a82)
      for (const i of [-1, 1]) k.block('plain', o, [m + (i < 0 ? -2.1 : 0.7), m + (i < 0 ? -0.7 : 2.1), 0.85, 0.92, 1.76, 1.84], 0x8d8a82)
      for (let i = 0; i < 4; i++) k.block('plain', o, [m - 0.7, m + 0.7, -0.35 - i * 0.22, -0.2 - i * 0.22, 1.9 + i * 0.28, 2.2 + i * 0.28], 0x8f887d)
    }
    // A stove pipe and the aerial on the roof.
    const pipe = h.point(r, r.l * 0.1, eave + 1.2, 1.2)
    k.tube('plain', pipe, [pipe[0], pipe[1] + 1.7, pipe[2]], 0.11, 7, 0x4a4a4a)
    const rod = h.point(r, -r.l * 0.2, eave + 2, 0)
    k.tube('plain', rod, [rod[0], rod[1] + 4.5, rod[2]], 0.025, 4, 0x777777)
    // Laundry on a line in front of the windows.
    const line = [[at(5), 3.2], [at(12.5), 3.2]].map(([i, d]) => {
      const x = front.o[0] + front.u[0] * i + front.n[0] * d, z = front.o[2] + front.u[1] * i + front.n[1] * d
      k.tube('plain', [x, y(x, z) - 0.2, z], [x, y(x, z) + 1.9, z], 0.05, 5, 0x6b5a48)
      return [x, y(x, z) + 1.8, z]
    })
    k.tube('plain', line[0], line[1], 0.008, 3, 0xdddddd)
    ;[0xd8d4cc, 0x8a3b4a, 0xcfd8de, 0x41618a, 0xd8d4cc, 0x9c8a54].forEach((color, i) => {
      const t = 0.1 + i * 0.14, w = 0.045 + chance(i, 231) * 0.035, q = (s, d) => [0, 1, 2].map((n) => line[0][n] + (line[1][n] - line[0][n]) * s - (n === 1 ? d : 0))
      const long = 0.55 + chance(i, 232) * 0.5
      k.face('plain', [q(t, 0), q(t + w, 0), q(t + w, long), q(t, long)], color)
    })
    // The plot where the observers read their instruments every three hours.
    const px = 176, pz = -386, half = 10
    for (let i = 0; i <= 8; i++) for (const [a, b] of [[i / 4 - 1, -1], [i / 4 - 1, 1], [-1, i / 4 - 1], [1, i / 4 - 1]]) {
      const x = px + a * half, z = pz + b * half
      if (b === 1 && i === 4) continue
      k.tube('plain', [x, y(x, z) - 0.3, z], [x, y(x, z) + 1.15, z], 0.045, 5, 0x8a8174)
    }
    for (const [a, b, c, d] of [[-1, -1, 1, -1], [-1, 1, -0.05, 1], [0.2, 1, 1, 1], [-1, -1, -1, 1], [1, -1, 1, 1]])
      for (const t of [0.55, 1.05]) for (let i = 0; i < 4; i++) {
        const q = (s) => { const x = px + (a + (c - a) * s) * half, z = pz + (b + (d - b) * s) * half; return [x, y(x, z) + t, z] }
        k.tube('plain', q(i / 4), q((i + 1) / 4), 0.012, 3, 0x8f8f8c)
      }
    for (const [x, z] of [[px - 4, pz - 2], [px - 0.5, pz - 2.5]]) {
      // A white box with slats two metres up: the thermometers stand in its shade.
      const g = y(x, z), o = { o: [x, g, z], u: [1, 0], n: [0, 1] }
      for (const i of [-1, 1]) for (const j of [-1, 1]) k.tube('plain', [x + i * 0.34, g - 0.2, z + j * 0.3], [x + i * 0.26, g + 1.55, z + j * 0.24], 0.03, 4, white)
      k.block('plain', o, [-0.3, 0.3, 1.55, 2.1, -0.26, 0.26], 0xf0f0ec)
      for (let i = 0; i < 6; i++) k.block('plain', o, [-0.32, 0.32, 1.59 + i * 0.085, 1.61 + i * 0.085, -0.28, 0.28], 0xb9bbb8)
      k.block('plain', o, [-0.38, 0.38, 2.1, 2.15, -0.34, 0.34], 0xf4f4f0)
      for (let i = 0; i < 3; i++) k.block('plain', o, [-0.25, 0.25, i * 0.35 + 0.2, i * 0.35 + 0.24, 0.4 + (2 - i) * 0.12, 0.55 + (2 - i) * 0.12], 0xb7b4a8)
      solid(0, square(turned(x, z, 0, 0.4, 0.4)))
    }
    // The rain gauge in its ring of petals, and the wind mast.
    const gx = px + 4, gz = pz + 1, gy = y(gx, gz)
    k.tube('plain', [gx, gy - 0.2, gz], [gx, gy + 1.6, gz], 0.04, 5, 0x9a9a98)
    k.tube('plain', [gx, gy + 1.6, gz], [gx, gy + 2, gz], 0.1, 9, 0xb8bcbc)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2, q = (e, R, Y) => [gx + cos(e) * R, gy + Y, gz + sin(e) * R]
      k.face('plain', [q(a - 0.1, 0.28, 1.55), q(a + 0.1, 0.28, 1.55), q(a + 0.16, 0.5, 2.02), q(a - 0.16, 0.5, 2.02)], 0xaeb3b3)
    }
    mast(px + 7, pz - 6, 10)
    mast(px - 7, pz - 6, 10)
    pole(187, -369, 11)
    pole(168, -404, 9)
    // An old fuel tank on the stones.
    tank(213, -341, 0.5, 2.6, 0.6)
  }
  function mast(x, z, high) {
    const g = y(x, z)
    k.tube('plain', [x, g - 0.3, z], [x, g + high, z], 0.05, 6, 0xb5b5b0)
    k.block('plain', { o: [x, g + high - 0.4, z], u: [0.8, 0.6], n: [-0.6, 0.8] }, [-0.8, 0.5, 0, 0.03, -0.015, 0.015], 0x55585a)
    k.block('plain', { o: [x, g + high - 0.4, z], u: [0.8, 0.6], n: [-0.6, 0.8] }, [0.1, 0.5, -0.12, 0.2, -0.01, 0.01], 0x55585a)
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * PI * 2 + 0.6, foot = [x + cos(a) * 3.4, 0, z + sin(a) * 3.4]
      foot[1] = y(foot[0], foot[2])
      k.tube('plain', [x, g + high * 0.75, z], foot, 0.01, 3, 0x777777)
    }
  }
  function pole(x, z, high) {
    const g = y(x, z)
    k.tube('plain', [x, g - 0.4, z], [x, g + high, z], 0.12, 6, 0x4b3a2d)
    k.block('plain', { o: [x, g + high - 0.6, z], u: [0.9, 0.44], n: [-0.44, 0.9] }, [-1, 1, 0, 0.12, -0.05, 0.05], 0x4b3a2d)
  }
  function tank(x, z, yaw, l, r) {
    const u = [cos(yaw), sin(yaw)], ends = [-l, l].map((i) => [x + u[0] * i, 0, z + u[1] * i])
    const g = y(x, z) + r * 0.9
    for (const e of ends) e[1] = g
    k.tube('plain', ends[0], ends[1], r, 18, rust, true)
    for (const i of [-0.6, 0, 0.6]) k.tube('plain', [x + u[0] * l * (i - 0.01), g, z + u[1] * l * (i - 0.01)], [x + u[0] * l * (i + 0.01), g, z + u[1] * l * (i + 0.01)], r + 0.025, 18, 0x6a4632)
    k.tube('plain', [x + u[0] * l * 0.4, g + r * 0.9, z + u[1] * l * 0.4], [x + u[0] * l * 0.4, g + r + 0.35, z + u[1] * l * 0.4], r * 0.22, 9, 0x6a4632, true)
    solid(0, square({ x, z, u, n: [-u[1], u[0]], l, w: r * 0.85 }))
  }

  // A red box on legs with a detector inside. Dozens of them stand around the lake.
  function detector(x, z, yaw, g = y(x, z), legs = 1.3) {
    const o = { o: [x, g, z], u: [cos(yaw), sin(yaw)], n: [-sin(yaw), cos(yaw)] }
    if (legs) for (const i of [-1, 1]) for (const j of [-1, 1]) k.block('plain', o, [i * 0.62 - 0.05, i * 0.62 + 0.05, -0.4, legs, j * 0.62 - 0.05, j * 0.62 + 0.05], 0x3a2622)
    k.block('plain', o, [-0.8, 0.8, legs, legs + 1.05, -0.8, 0.8], maroon)
    k.block('plain', o, [-0.9, 0.9, legs + 1.05, legs + 1.13, -0.9, 0.9], 0xcfcfca)
    if (legs) solid(0, square(turned(x, z, yaw, 0.75, 0.75)))
  }

  function pylon(x, z, high, yaw = 0.3) {
    const g = y(x, z), half = high * 0.1, iron = 0x3b3d3e
    const c = (i, t) => {
      const w = half * (1 - t * 0.86), a = yaw + PI / 4 + (i * PI) / 2
      return [x + cos(a) * w * 1.41, g - 0.3 + t * high, z + sin(a) * w * 1.41]
    }
    const beam = (p, q, r = 0.045) => k.tube('plain', p, q, r, 3, iron)
    for (let i = 0; i < 4; i++) {
      beam(c(i, 0), c(i, 1), 0.08)
      const steps = 7
      for (let s = 0; s < steps; s++) {
        const t = 1 - (1 - s / steps) ** 1.25, t2 = 1 - (1 - (s + 1) / steps) ** 1.25
        beam(c(i, t), c((i + 1) % 4, t2))
        beam(c((i + 1) % 4, t), c(i, t2))
      }
    }
    const tips = []
    for (const [t, w] of [[0.74, 0.19], [0.88, 0.14]]) for (const s of [-1, 1]) {
      const p = [x + cos(yaw) * s * high * w, g + high * t, z + sin(yaw) * s * high * w]
      beam(c(0, t), p); beam(c(2, t), p); beam([x, g + high * (t + 0.07), z], p)
      tips.push([p[0], p[1] - 0.8, p[2]])
      k.tube('plain', p, tips.at(-1), 0.07, 5, 0x6a7a70)
    }
    solid(0, square(turned(x, z, yaw, half, half)))
    return tips
  }
  function wires(a, b, sag) {
    const from = pylon(...a), to = pylon(...b)
    return from.map((p, i) => {
      for (let s = 0; s < 10; s++) {
        const q = (t) => [p[0] + (to[i][0] - p[0]) * t, p[1] + (to[i][1] - p[1]) * t - sag * 4 * t * (1 - t), p[2] + (to[i][2] - p[2]) * t]
        k.tube('plain', q(s / 10), q((s + 1) / 10), 0.022, 3, 0x2f3133)
      }
    })
  }

  function cosmic() {
    k.at('cosmic')
    // The pyramid: a tent of tin over a strip of windows, on a low stone terrace.
    {
      const id = 187998810, r = oblong(rings[id]), base = floor(rings[id], 0.85), wide = { ...r, l: r.l + 1.6, w: r.w + 1.6 }
      solid(id, square(wide))
      h.house(wide, base.low - 1, base.y + 1, dark)
      k.block('plain', h.on(r, base.y + 1), [-wide.l - 0.1, wide.l + 0.1, 0, 0.12, -wide.w - 0.1, wide.w + 0.1], concrete)
      const s = h.house(r, base.y + 1, base.y + 2.5, plaster, 'plain'), Y = base.y + 2.5, peak = [r.x, Y + 14.2, r.z]
      for (const e of [s.front, s.back, s.left, s.right]) h.row(e, 11, base.y + 1.65, 1.55, 0.55, { bars: 0, frame: 0xe5e0d2 })
      const c = square(r, 0.5)
      c.forEach((p, i) => {
        const q = c[(i + 1) % 4]
        k.face('tin', [[p[0], Y - 0.1, p[1]], [q[0], Y - 0.1, q[1]], peak], 0xb4bfc4)
        k.face('plain', [[p[0], Y - 0.1, p[1]], [q[0], Y - 0.1, q[1]], [q[0], Y - 0.32, q[1]], [p[0], Y - 0.32, p[1]]], 0x6e7478)
        k.tube('plain', [p[0], Y - 0.1, p[1]], peak, 0.1, 5, 0xc3cbce)
      })
    }
    // The house by the lake: two storeys of brown stone and a wide arched window.
    {
      const id = 187998809
      solid(id, rings[id])
      const near = oblong([[-184.9, 77.8], [-168.6, 84.5], [-174, 97.5], [-190.4, 91.1]]), far = oblong([[-177.3, 106.3], [-181.8, 117.2], [-201.5, 109], [-197, 98.1]]),
        link = oblong([[-188.3, 92], [-175.5, 96.8], [-179.1, 105.5], [-194, 105.8]])
      const f = floor(rings[id], 0.6), top = f.y + 7
      const L = { ...link, l: 7, w: 6.6 }
      const a = h.house(near, f.low, top, dark), b = h.house(far, f.low, top - 0.6, dark)
      h.house(L, f.low, top - 0.9, dark)
      h.roof(near, top, 2.9, { color: blue })
      h.roof(far, top - 0.6, 2.7, { color: blue })
      h.roof(L, top - 0.9, 2.2, { color: blue, hip: [0, 0], wall: dark })
      for (const s of [a, b]) for (const [e, n] of [[s.front, 6], [s.back, 6], [s.left, 4], [s.right, 4]]) {
        const lake = s === a && e.n[1] < -0.7
        h.row(e, n, top - 2.9, 0.85, 1.6)
        if (e === a.right) for (const t of [0.09, 0.3, 0.7, 0.91]) h.window(e, e.long * t, f.y + 1, 0.85, 1.5)
        else if (!lake) h.row(e, n, f.y + 1, 0.85, 1.5)
        else {
          for (const t of [0.08, 0.92]) h.window(e, e.long * t, f.y + 1, 0.85, 1.5)
          h.window(e, e.long / 2, f.y + 1.1, 3.4, 1.1, { arch: true, bars: 3 })
        }
      }
      aerial(near, top + 2.8)
      h.door(a.right, a.right.long / 2, f.y, 1.1, 2.2)
    }
    diesel(-166, 138, 0.28)
    // The main house of the station: eleven windows wide, with a rusty chimney.
    {
      const id = 187998808
      solid(id, rings[id])
      const r = oblong([[-195.3, 157.8], [-158.6, 167], [-155.2, 154.9], [-192.8, 146.5]]), f = floor(rings[id]), top = f.y + 6.4
      const s = h.house(r, f.low, top, basalt)
      h.roof(r, top, 2.8, { color: tin })
      for (const e of [s.front, s.back]) h.row(e, 11, top - 2.6, 0.95, 1.5)
      h.row(s.front, 11, f.y + 1, 0.95, 1.5)
      // The front door and its plate take the place of two windows.
      for (let i = 0; i < 11; i++) if (i !== 5 && i !== 6) h.window(s.back, (s.back.long * (i + 0.5)) / 11, f.y + 1, 0.95, 1.5)
      for (const e of [s.left, s.right]) h.row(e, 3, top - 2.6, 0.95, 1.5)
      frontDoor(s.back, (s.back.long * 6) / 11, f.y)
      const p = h.point(r, 13, f.y - 0.5, 8.6)
      p[1] = y(p[0], p[2]) - 0.5
      k.tube('plain', p, [p[0], p[1] + 16.5, p[2]], 0.55, 12, rust, true)
      solid(0, square(turned(p[0], p[2], 0, 0.5, 0.5)))
      aerial(r, top + 2.7)
    }
    // The pale house near the shore, with round windows under a broken roof.
    {
      const id = 187998813, r = oblong(rings[id]), f = floor(rings[id], 0.6), eave = f.y + 3.1
      solid(id, rings[id])
      const s = h.house(r, f.low, eave, plaster)
      const p = (i, Y, j) => h.point(r, i, eave + Y, j), knee = 2.6, side = r.w * 0.62, top = 4.5
      for (const j of [1, -1]) {
        k.face('tin', [p(-r.l - 0.4, -0.1, j * (r.w + 0.4)), p(r.l + 0.4, -0.1, j * (r.w + 0.4)), p(r.l + 0.4, knee, j * side), p(-r.l - 0.4, knee, j * side)], blue)
        k.face('tin', [p(-r.l - 0.4, knee, j * side), p(r.l + 0.4, knee, j * side), p(r.l - 1.6, top, 0), p(-r.l + 1.6, top, 0)], blue)
      }
      for (const e of [-1, 1]) {
        k.face('stone', [p(e * r.l, 0, r.w), p(e * r.l, 0, -r.w), p(e * r.l, knee, -side), p(e * r.l, knee, side)], plaster)
        k.face('tin', [p(e * (r.l + 0.4), knee, side), p(e * (r.l + 0.4), knee, -side), p(e * (r.l - 1.6), top, 0)], blue)
      }
      k.face('plain', [p(-r.l - 0.4, -0.12, -r.w - 0.4), p(r.l + 0.4, -0.12, -r.w - 0.4), p(r.l + 0.4, -0.12, r.w + 0.4), p(-r.l - 0.4, -0.12, r.w + 0.4)], 0x5c5a57)
      for (const e of [s.left, s.right]) {
        for (const t of [0.2, 0.5, 0.8]) h.window(e, e.long * t, f.y + 0.9, 0.95, 1.25, { arch: true })
        for (const t of [0.38, 0.62]) h.window(e, e.long * t, eave + 0.25, 0.75, 1.05, { arch: true })
      }
      for (const e of [s.front, s.back]) {
        h.row(e, 5, f.y + 0.9, 0.95, 1.2, { arch: true })
        // Dormers.
        for (const t of [0.3, 0.7]) {
          const o = { ...e, o: [e.o[0], eave, e.o[2]] }, m = e.long * t
          k.block('plain', o, [m - 0.7, m + 0.7, 0.6, 2, -2, -0.35], plaster)
          k.block('tin', o, [m - 0.85, m + 0.85, 2, 2.1, -2.4, -0.2], blue)
          h.window({ ...e, o: [e.o[0] - e.n[0] * 0.35, 0, e.o[2] - e.n[1] * 0.35] }, m, eave + 0.85, 0.8, 0.95)
        }
      }
    }
    // A low square house under a wide roof.
    {
      const id = 187998820, r = oblong([[-138.9, 134.3], [-133.9, 121.1], [-114.9, 126.1], [-120.5, 141.1]]), f = floor(rings[id])
      solid(id, square(r))
      const s = h.house(r, f.low, f.y + 3, 0x9d8c78)
      h.roof(r, f.y + 3, 4, { color: tin })
      for (const e of [s.front, s.back]) h.row(e, 4, f.y + 1, 0.9, 1.2)
      h.row(s.left, 2, f.y + 1, 0.9, 1.2)
      h.door(s.right, s.right.long / 2, f.y, 1.1, 2.1)
    }
    // The long house with a tower at its end.
    {
      const id = 187998821
      solid(id, rings[id])
      const long = oblong([[-86.6, 123.4], [-82.9, 114.3], [-49.8, 127.7], [-53.7, 136.7]]), tower = oblong([[-54.7, 139.4], [-48.5, 142], [-42.8, 128], [-48.9, 125.6]])
      const f = floor(rings[id], 0.6), a = h.house(long, f.low, f.y + 3.4, dark), b = h.house(tower, f.low, f.y + 8, 0xa07b62)
      h.roof(long, f.y + 3.4, 2.2, { color: tin })
      h.roof(tower, f.y + 8, 1.5, { color: tin })
      k.block('stone', h.on(tower, f.y + 8), [2, 4.4, 0.4, 2.1, -1.2, 1.2], 0xa07b62)
      for (const e of [a.front, a.back]) h.row(e, 8, f.y + 1.6, 1.3, 0.7)
      for (const e of [b.front, b.back]) for (const Y of [1, 4.8]) h.row(e, 3, f.y + Y, 0.9, 1.5)
      for (const e of [b.left, b.right]) h.window(e, e.long / 2, f.y + 4.8, 0.9, 1.5)
      h.door(b.front, b.front.long / 2, f.y, 1.1, 2.1)
    }
    // The silver hall, its roof almost down to the grass between stone buttresses.
    {
      const id = 187998822, r = oblong([[-269.7, 162.8], [-264.7, 177.4], [-216.9, 161.1], [-221.7, 146.9]]), wing = oblong([[-249.7, 137.5], [-237.2, 133.2], [-231.3, 150.2], [-244, 154]])
      solid(id, rings[id])
      const f = floor(rings[id]), s = h.house(r, f.low, f.y + 2.2, basalt), w = h.house(wing, f.low, f.y + 3.2, plaster)
      h.roof(r, f.y + 2.2, 5.2, { hip: [0, 0], color: 0xc3cccf, wall: basalt })
      h.roof(wing, f.y + 3.2, 2.3, { hip: [0, 0], color: 0x8a4338, wall: plaster })
      for (const e of [s.front, s.back]) for (let i = 0; i <= 12; i++) {
        const at = 0.4 + ((e.long - 0.8) * i) / 12
        k.block('stone', { ...e, o: [e.o[0], 0, e.o[2]] }, [at - 0.3, at + 0.3, f.low, f.y + 1.5, 0, 0.9], 0xb8aa98)
      }
      for (const e of [s.left, s.right]) {
        h.door(e, e.long / 2, f.y, 3, 3, 0x59626a)
        h.window(e, e.long / 2, f.y + 4.4, 1.2, 1.1)
      }
      for (const e of [w.left, w.right, w.front, w.back]) h.row(e, 3, f.y + 1, 1, 1.3)
    }
    // A garage of red sheets with a white gate.
    {
      const id = 187998812, r = oblong(rings[id]), f = floor(rings[id])
      solid(id, square(r))
      const s = h.house(r, f.low, f.y + 3, maroon, 'tin')
      h.roof(r, f.y + 3, 1.9, { hip: [0, 0], color: tin, wall: maroon, trim: 0x3d3430 })
      const gate = [s.left, s.right].sort((a, b) => b.n[1] - a.n[1])[0]
      k.block('tin', { ...gate, o: [gate.o[0], f.y, gate.o[2]] }, [gate.long * 0.5, gate.long * 0.5 + 3.6, -0.3, 2.6, 0, 0.08], white)
    }
    // The great calorimeter: slabs of concrete on steel legs, open to the sky.
    {
      const id = 187998817, r = oblong(rings[id]), levels = rings[id].map(([x, z]) => y(x, z)), high = max(...levels), Y = high + 1.3
      solid(id, square(r))
      const n = 14
      for (let i = 0; i <= n; i++) for (const [a, b] of [[(i / n) * 2 - 1, 1], [(i / n) * 2 - 1, -1], [1, (i / n) * 2 - 1], [-1, (i / n) * 2 - 1]]) {
        const p = h.point(r, a * (r.l - 0.4), 0, b * (r.w - 0.4))
        k.block('plain', { o: [p[0], 0, p[2]], u: r.u, n: r.n }, [-0.14, 0.14, y(p[0], p[2]) - 0.5, Y, -0.14, 0.14], 0x3f4a4c)
      }
      k.block('plain', h.on(r, Y), [-r.l, r.l, -0.05, 0.25, -r.w, r.w], 0x4d4944)
      for (let i = 0; i < 4; i++) {
        const lo = 0.25 + i * 1.05
        for (const s of [1, -1]) {
          k.block('plain', h.on(r, Y), [-r.l, r.l, lo, lo + 0.9, s > 0 ? r.w - 0.4 : -r.w, s > 0 ? r.w : -r.w + 0.4], i % 2 ? 0xbdb2a0 : 0xc8bdac)
          k.block('plain', h.on(r, Y), [s > 0 ? r.l - 0.4 : -r.l, s > 0 ? r.l : -r.l + 0.4, lo, lo + 0.9, -r.w, r.w], i % 2 ? 0xbdb2a0 : 0xc8bdac)
        }
        k.block('plain', h.on(r, Y), [-r.l + 0.15, r.l - 0.15, lo + 0.9, lo + 1.05, -r.w + 0.15, r.w - 0.15], 0x55504a)
      }
      // Joints between the slabs.
      for (let i = 1; i < 7; i++) for (const s of [1, -1]) {
        const t = (i / 7) * 2 - 1
        k.block('plain', h.on(r, Y), [t * r.l - 0.05, t * r.l + 0.05, 0.2, 4.4, s * r.w - 0.06, s * r.w + 0.06], 0x8a8276)
        k.block('plain', h.on(r, Y), [s * r.l - 0.06, s * r.l + 0.06, 0.2, 4.4, t * r.w - 0.05, t * r.w + 0.05], 0x8a8276)
      }
      for (let i = 0; i < 20; i++) k.block('plain', h.on(r, Y + 4.4), [-r.l, r.l, 0, 0.3, (i / 19) * 2 * (r.w - 0.3) - r.w, (i / 19) * 2 * (r.w - 0.3) - r.w + 0.6], 0xb3ada2)
      for (const [a, b] of [[-0.85, 0.8], [-0.3, 0.7], [0.3, 0.75], [0.85, 0.85], [-0.6, 0.1], [0, 0.05], [0.6, 0.1], [-0.85, -0.7], [-0.2, -0.75], [0.4, -0.6], [0.88, -0.85]]) {
        const p = h.point(r, a * r.l, Y + 4.7, b * r.w)
        detector(p[0], p[2], Math.atan2(r.u[1], r.u[0]), p[1], 0)
      }
      for (const a of [-1, 1]) for (const b of [-1, 1]) {
        const p = h.point(r, a * (r.l + 0.3), Y, b * (r.w + 0.3))
        k.tube('plain', p, [p[0], p[1] + 9, p[2]], 0.13, 7, 0x2c2a28)
      }
    }
    // Two rusty fuel tanks lie side by side below the pyramid.
    tank(-92, 215, 0.35, 5.2, 1.6)
    tank(-88.5, 210.5, 0.35, 5.2, 1.6)
    tank(-106, 96, 0.4, 3, 1)
    // Detectors in rings around the calorimeter and between the houses.
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * PI * 2 + chance(i, 241) * 0.2, R = 42 + (i % 2) * 24 + chance(i, 242) * 6
      detector(-116.5 + cos(a) * R, 329 + sin(a) * R, chance(i, 243) * 0.5)
    }
    for (const { x, z } of detectors) detector(x, z, 0.28)
    k.at('lines')
    wires([-36, 106, 21], [-12, 214, 24], 2.6)
    wires([-62, 262, 24], [-20, 372, 24], 2.6)
  }
  // Two leaves of old wood with patterned glass, a step and the plaque beside them.
  function frontDoor(e, m, Y) {
    const o = { ...e, o: [e.o[0], Y, e.o[2]] }, out = (d) => [e.o[0] + e.u[0] * m + e.n[0] * d, e.o[2] + e.u[1] * m + e.n[1] * d]
    k.block('plain', o, [m - 1.2, m + 1.2, 0, 2.45, 0, 0.05], 0x4b3a2e)
    for (const s of [-1, 1]) {
      const at = (p, q) => (s > 0 ? [m + p, m + q] : [m - q, m - p])
      k.block('plain', o, [...at(0.015, 1.08), 0, 2.32, 0.02, 0.09], 0x7d5a3e)
      k.face('glass', [[at(0.2, 0.9)[0], 1.0], [at(0.2, 0.9)[1], 1.0], [at(0.2, 0.9)[1], 2.1], [at(0.2, 0.9)[0], 2.1]].map(([i, j]) => [o.o[0] + o.u[0] * i + o.n[0] * 0.1, Y + j, o.o[2] + o.u[1] * i + o.n[1] * 0.1]), 0x9fb0b4)
      for (let i = 0; i < 3; i++) k.block('plain', o, [...at(0.2, 0.9), 1.33 + i * 0.27, 1.35 + i * 0.27, 0.09, 0.115], 0x6b4a32)
      k.block('plain', o, [...at(0.2, 0.9), 0.2, 0.8, 0.09, 0.115], 0x6e4d35)
      k.block('plain', o, [...at(0.05, 0.09), 1, 1.22, 0.09, 0.15], 0xb8a060)
    }
    k.block('stone', o, [m - 1.7, m + 1.7, -1.6, 0, 0, 1.3], 0xb0a598)
    k.block('stone', o, [m - 2, m + 2, -1.7, -0.17, 0, 1.75], 0xb0a598)
    k.block('plain', o, [m - 1.6, m + 1.6, 2.75, 2.86, 0, 1.15], 0x5a5e60)
    const c = document.createElement('canvas')
    c.width = 1024
    c.height = 640
    const g = c.getContext('2d')
    g.fillStyle = '#c9b987'
    g.fillRect(0, 0, 1024, 640)
    g.strokeStyle = '#4a3d1f'
    g.lineWidth = 8
    g.strokeRect(20, 20, 984, 600)
    g.fillStyle = '#2f2611'
    g.textAlign = 'center'
    ;[['700 47px', 'ԵՐԵՎԱՆԻ ՖԻԶԻԿԱՅԻ ԻՆՍՏԻՏՈՒՏ'], ['700 47px', '«ԱՐԱԳԱԾ» ԳԻՏԱԿԱՆ ԿԱՅԱՆ'], ['600 40px', 'Ереванский физический институт'], ['600 40px', 'научная станция «Арагац»'], ['600 40px', 'Yerevan Physics Institute'], ['600 40px', '“Aragats” Research Station']].forEach(([font, text], i) => {
      g.font = font + ' "Noto Sans Armenian", Inter, sans-serif'
      g.fillText(text, 512, 110 + i * 88, 940)
    })
    const map = new T.CanvasTexture(c)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 8
    const plate = new T.Mesh(new T.PlaneGeometry(0.88, 0.55), new T.MeshLambertMaterial({ map })), [px, pz] = [e.o[0] + e.u[0] * (m - 1.75) + e.n[0] * 0.04, e.o[2] + e.u[1] * (m - 1.75) + e.n[1] * 0.04]
    plate.position.set(px, Y + 1.75, pz)
    plate.rotation.y = Math.atan2(e.n[0], e.n[1])
    scene.add(plate)
    const [x, z] = out(2.3)
    Object.assign(entrance, { x, z, yaw: Math.atan2(e.n[0], -e.n[1]), y: Y })
  }
  // The spare diesel under a tin roof between the two large houses.
  function diesel(x, z, yaw) {
    const g = y(x, z) + 0.12, u = [cos(yaw), sin(yaw)], n = [-sin(yaw), cos(yaw)], o = { o: [x, g, z], u, n }, at = (i, Y, j) => [x + u[0] * i + n[0] * j, g + Y, z + u[1] * i + n[1] * j]
    k.block('plain', o, [-1.7, 1.7, -1.4, 0, -1, 1], concrete)
    for (const i of [-1.6, 1.6]) for (const j of [-0.9, 0.9]) k.block('plain', o, [i - 0.05, i + 0.05, 0, j > 0 ? 2.5 : 2.2, j - 0.05, j + 0.05], 0x4a4d4f)
    k.face('tin', [at(-1.95, 2.55, 1.2), at(1.95, 2.55, 1.2), at(1.95, 2.17, -1.2), at(-1.95, 2.17, -1.2)], tin)
    k.block('plain', o, [-1.25, 1.2, 0.02, 0.2, -0.42, 0.42], 0x2c2f31)
    k.block('plain', o, [-0.75, 0.35, 0.2, 0.95, -0.33, 0.33], 0x3f6b4c)
    k.block('plain', o, [-0.65, 0.25, 0.95, 1.1, -0.2, 0.2], 0x35593f)
    k.block('plain', o, [-1.02, -0.8, 0.2, 1.12, -0.4, 0.4], 0x26292b)
    k.tube('plain', at(0.35, 0.58, 0), at(1.1, 0.58, 0), 0.31, 16, 0x8a4a30, true)
    k.tube('plain', at(-0.35, 1.72, -0.55), at(0.75, 1.72, -0.55), 0.2, 14, 0xb8a23c, true)
    for (const i of [-0.1, 0.5]) k.block('plain', { ...o, o: at(i, 0, -0.55) }, [-0.03, 0.03, 0, 1.55, -0.03, 0.03], 0x4a4d4f)
    k.tube('plain', at(0.1, 1.05, 0.12), at(0.1, 1.35, 0.12), 0.045, 8, 0x55585a)
    k.tube('plain', at(0.1, 1.35, 0.12), at(0.1, 1.4, 1.35), 0.045, 8, 0x55585a)
    k.tube('plain', at(0.1, 1.4, 1.35), at(0.1, 3.1, 1.35), 0.05, 8, 0x55585a)
    k.block('plain', { ...o, o: at(1.35, 0, 0.6) }, [-0.2, 0.2, 0.7, 1.4, -0.09, 0.09], 0xb9bdba)
    k.block('plain', { ...o, o: at(1.35, 0, 0.6) }, [-0.03, 0.03, 0, 0.7, -0.03, 0.03], 0x4a4d4f)
    solid(0, square(turned(x, z, yaw, 1.7, 0.95)))
    Object.assign(generator, { x, z, pipe: at(0.1, 3.1, 1.35) })
  }
  function aerial(r, Y) {
    for (const i of [-1.5, 0.4, 2]) {
      const p = h.point(r, i, Y - 0.4, 0)
      k.tube('plain', p, [p[0], p[1] + 2 + i * 0.3, p[2]], 0.03, 4, 0x666666)
      k.block('plain', { o: [p[0], p[1] + 1.8 + i * 0.3, p[2]], u: r.u, n: r.n }, [-0.5, 0.5, 0, 0.03, -0.015, 0.015], 0x666666)
    }
  }

  // Everything else: sheds, the empty blocks in the west, and what is left of walls.
  function around() {
    const seen = new Set([1208222195, 187998814, 187998810, 187998809, 187998808, 187998813, 187998820, 187998821, 187998822, 187998812, 187998817,
      1208313974, 1208313977, 1208313978, 1208313979, 1208313980, 1208313981, 1208313982, 1208313984])
    for (const b of ground.map.buildings) {
      if (seen.has(b.id)) continue
      const ring = rings[b.id], f = floor(ring)
      k.at(ring[0][0] < -500 ? 'west' : ring[0][1] < -100 ? 'weather' : 'cosmic')
      if (b.kind === 'ruins' || b.kind === 'construction') {
        solid(b.id, ring)
        const crumbled = h.walls(ring, f.low, f.y + 0.7, dark)
        crumbled.forEach((e, i) => {
          const n = max(1, Math.round(e.long / 1.4))
          for (let s = 0; s < n; s++) k.block('stone', { ...e, o: [e.o[0], f.y - 0.4, e.o[2]] }, [(e.long * s) / n, (e.long * (s + 1)) / n, -0.4, 1.1 + chance(b.id % 997, i, s) * 1.1, -0.35, 0.05], dark)
        })
        const inside = ring.map(([x, z]) => [x, f.y + 0.1, z])
        for (const t of T.ShapeUtils.triangulateShape(ring.map(([x, z]) => new T.Vector2(x, z)), [])) k.face('plain', t.map((i) => inside[i]), 0x6b6255)
        continue
      }
      const r = oblong(ring), area = r.l * r.w * 4
      if (ring.length > 4) {
        solid(b.id, ring)
        h.walls(ring, f.low, f.y + 3, dark)
        h.roof(r, f.y + 3, 1.6)
        continue
      }
      const real = b.id === 187998816
      solid(b.id, real ? ring : square(r))
      if (real) {
        // An unfinished hostel of five floors with empty windows.
        const top = f.y + 16
        for (const e of h.walls(ring, f.low, top, 0xa39a8c, 'plain')) for (let s = 0; s < 5; s++) {
          h.row(e, max(1, Math.round(e.long / 4)), f.y + 0.9 + s * 3.2, 1.6, 1.5, { bars: 0, frame: 0x7f776b, glass: 0x15181a })
          k.block('plain', { ...e, o: [e.o[0], f.y + s * 3.2 + 3.05, e.o[2]] }, [0, e.long, 0, 0.14, 0, 0.06], 0x867e72)
        }
        k.face('plain', ring.map(([x, z]) => [x, top - 0.3, z]), 0x6f6a61)
        continue
      }
      const small = area < 45, high = (b.floors ?? 1) * 3, s = h.house(r, f.low, f.y + (small ? 2.4 : high), small ? maroon : basalt, small ? 'tin' : 'stone')
      h.roof(r, f.y + (small ? 2.4 : high), r.w * (small ? 0.35 : 0.55), { color: small ? 0x8d8f8e : tin, hip: small ? [0, 0] : [1, 1], wall: small ? maroon : basalt })
      if (small) h.door(s.right, s.right.long / 2, f.y, 0.8, 1.9)
      else {
        for (let i = 0; i < (b.floors ?? 1); i++) for (const e of [s.front, s.back]) h.row(e, max(2, Math.round(e.long / 3.4)), f.y + 1 + i * 3, 0.95, 1.3)
        h.door(s.right, s.right.long / 2, f.y, 1, 2)
      }
    }
  }

  // Pushes a circle out of the walls.
  function contact(x, z, r, visit) {
    for (const s of solids) {
      if (x < s.box[0] - r || x > s.box[1] + r || z < s.box[2] - r || z > s.box[3] + r) continue
      let best = Infinity, nx = 0, nz = 0, inside = false
      for (let i = 0, j = s.ring.length - 1; i < s.ring.length; j = i++) {
        const [ax, az] = s.ring[j], [bx, bz] = s.ring[i], dx = bx - ax, dz = bz - az
        const t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)))
        const u = x - ax - dx * t, w = z - az - dz * t, d = hypot(u, w)
        if (d < best) [best, nx, nz] = [d, u / (d || 1), w / (d || 1)]
        if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside
      }
      if (inside) visit(-nx, -nz, best + r, s)
      else if (best < r) visit(nx, nz, r - best, s)
    }
  }
  return { solids, contact, entrance, generator }
}

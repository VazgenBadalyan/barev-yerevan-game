// The white Niva, measured from photographs: every length is in metres, +z is
// the nose, +x the driver's side, and the wheels stand on y = 0. Only shapes
// are made here. carFinish.js has the lacquer, glass and rubber.
import * as T from 'three'
import { Batch, looks } from './carParts.js'
import { curve, rounded, panel, sheet, fold, block, stripe } from './panels.js'

const { PI, hypot, sqrt, abs, sin, cos, asin, min, max } = Math
const { rubber, gap, dark, satin, amber, clear, ruby, chrome, mirror: silvered } = looks
const paint = { ...looks.paint, metal: 0.05, rough: 0.27 },
  plastic = { color: 0x1d1f21, metal: 0, rough: 0.62 },
  mat = { color: 0x101112, metal: 0, rough: 0.9 },
  steel = { color: 0x84888b, metal: 0.4, rough: 0.45 },
  iron = { color: 0x24221f, metal: 0.25, rough: 0.8 },
  alloy = { color: 0xb6babd, metal: 0.7, rough: 0.36 },
  tyre = { color: 0x1b1b1c, metal: 0, rough: 0.86 },
  vinyl = { color: 0x282a2d, metal: 0, rough: 0.74 },
  cloth = { color: 0x3a3d42, metal: 0, rough: 0.93 },
  slat = { color: 0x141516, metal: 0, rough: 0.85 },
  board = { color: 0x17181a, metal: 0, rough: 0.8 },
  bulb = { color: 0xd9dee0, metal: 0.25, rough: 0.3 }
const front = { z: 1.115, r: 0.415, foot: 0.455 },
  rear = { z: -1.085, r: 0.39, foot: 0.475 },
  rest = 0.345,
  sill = 0.42,
  line = 0.895,
  track = 0.712
export const nivaAxles = () =>
  [front.z, rear.z].flatMap((z) => [-track, track].map((x) => ({ x, z, left: x, front: z, rest })))

// The side: half the width along the car, and how far it leans in at each height.
const width = curve([[-1.75, 0.806], [-1.6, 0.816], [-1.2, 0.832], [-0.5, 0.838], [0.6, 0.838], [1.2, 0.832], [1.5, 0.82], [1.7, 0.802]])
const below = curve([[0.41, 0.06], [0.47, 0.035], [0.56, 0.014], [0.68, 0.003], [0.78, 0], [0.86, 0.001], [line, 0.004]])
const above = curve([[line, 0.014], [0.95, 0.018], [1.02, 0.027], [1.07, 0.041], [1.105, 0.057], [1.15, 0.074], [1.3, 0.118], [1.5, 0.18], [1.6, 0.213]])
const side = (y, z) => width(z) - (y < line ? below(y) : above(y))
// The bonnet: its edge, how much higher the middle is, and the raised part.
const edge = curve([[0.6, 1.125], [0.9, 1.105], [1.2, 1.078], [1.5, 1.04], [1.66, 1.012]])
const crown = curve([[0.6, 0.074], [1, 0.062], [1.66, 0.026]])
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
const raised = (z) => 0.34 + (z - 0.6) * 0.2
const bonnet = (x, z) => edge(z) + crown(z) * (1 - (x / 0.8) ** 2) + 0.011 * ease((raised(z) - abs(x)) / 0.05 + 0.5)
const nose = (x, y) => 1.655 - 0.018 * (x / 0.8) ** 2 - 0.09 * max(0, 0.6 - y) ** 1.2
// The windscreen, the back and the roof.
const screen = curve([[1.1, 0.624], [1.125, 0.6], [1.35, 0.386], [1.56, 0.186]])
const glassZ = (x, y) => screen(y) + 0.05 * (1 - (x / 0.72) ** 2)
const tail = curve([[0.44, -1.7], [0.62, -1.714], [0.8, -1.716], [0.9, -1.706], [1, -1.676], [1.2, -1.585], [1.35, -1.503], [1.5, -1.42], [1.6, -1.36]])
const back = (x, y) => tail(y) + 0.026 * (x / 0.75) ** 2
const gutter = curve([[-1.4, 1.48], [-1.25, 1.52], [-0.9, 1.553], [-0.4, 1.565], [0, 1.557], [0.2, 1.54]])
const ridge = curve([[-1.42, 1.553], [-1.2, 1.594], [-0.8, 1.627], [-0.3, 1.638], [0, 1.627], [0.26, 1.597]])
const roof = (x, z) => ridge(z) - 0.042 * (x / 0.6) ** 2

const range = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n))
const mix = (a, b, t) => a + (b - a) * t
const bend = 0.045,
  noseEdge = (y) => nose(side(y, 1.6), y) - bend,
  tailEdge = (y) => back(0.77, y) + 0.06,
  pillar = (y) => screen(y) - 0.028
// Every panel reaches this far under the round edge beside it, so no light
// shows between them.
const tuck = 0.006
const mirror = new T.Matrix4().makeScale(-1, 1, 1)
export const nivaWheel = [0.36, 1.0, 0.1]

// One step after another, so a phone can spread the work over several frames.
// fine: the car beside you. Without it: the same car further down the street.
export function* buildNiva(fine = true) {
  const body = new Batch(),
    fit = new Batch(),
    glass = new Batch(true),
    head = new Batch(),
    brake = new Batch()
  const n = (a, b) => (fine ? a : b)
  const both = (batch, g, look) => batch.add(g, look).add(g, look, mirror)
  const box = (look, x, y, z, w, h, d, { rx = 0, ry = 0, rz = 0, r = 0 } = {}, batch = fit) =>
    batch.add((r && fine ? block(w, h, d, r) : new T.BoxGeometry(w, h, d)).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z), look)
  const rod = (look, a, b, r, r2 = r, sides = n(7, 4)) => {
    const from = new T.Vector3(...a),
      way = new T.Vector3(...b).sub(from)
    const m = new T.Matrix4().compose(from.clone().addScaledVector(way, 0.5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), way.clone().normalize()), new T.Vector3(1, 1, 1))
    fit.add(new T.CylinderGeometry(r2, r, way.length(), sides, 1, true), look, m)
  }
  const trace = (look, path, out, w) => fit.add(stripe(path, out, w), look)
  const lining = { color: 0x8f8b83, metal: 0, rough: 0.96, inside: true }
  // Around a wheel, from the back foot over the top to the front one.
  const arch = n(20, 10)
  const over = (q, r, k = arch) => {
    const [a, b] = q === front ? [sill, q.foot] : [q.foot, sill]
    return range(k, (t) => {
      const u = mix(PI - asin((a - rest) / r), asin((b - rest) / r), t)
      return [q.z + cos(u) * r, rest + sin(u) * r]
    })
  }
  const windows = [
    rounded([[0.35, 1.108], [0.076, 1.492], [-0.5, 1.505], [-0.49, 1.108]], [0.03, 0.05, 0.03, 0.04], n(3, 1)),
    rounded([[-0.582, 1.108], [-0.582, 1.505], [-1.262, 1.466], [-1.372, 1.15], [-1.34, 1.108]], [0.05, 0.05, 0.09, 0.07, 0.05], n(3, 1)),
  ]
  const screenHole = rounded([[-0.672, 1.156], [0.672, 1.156], [0.562, 1.516], [-0.562, 1.516]], 0.055, n(3, 1))
  const tailHole = rounded([[-0.622, 1.108], [0.622, 1.108], [0.532, 1.436], [-0.532, 1.436]], 0.09, n(4, 2))

  // The sides, below and above the pressed line.
  const low = [
    ...over(front, front.r),
    [noseEdge(front.foot) + tuck, front.foot],
    ...range(n(4, 2), (t) => [noseEdge(mix(front.foot + 0.05, line, t)) + tuck, mix(front.foot + 0.05, line, t)]),
    ...range(n(4, 2), (t) => [tailEdge(mix(line, rear.foot, t)) - tuck, mix(line, rear.foot, t)]),
    ...over(rear, rear.r),
  ]
  both(body, panel(low, [], n(0.15, 0.3), (z, y) => [width(z) - below(y), y, z], [1, 0, 0], 0.45), paint)
  yield
  const bonnetEnd = 0.64
  const high = [
    [tailEdge(line) - tuck, line],
    [noseEdge(line) + tuck, line],
    [noseEdge(0.97) + tuck, edge(1.6) - bend + tuck],
    ...range(n(6, 3), (t) => [mix(1.57, bonnetEnd, t), edge(mix(1.57, bonnetEnd, t)) - bend + tuck]),
    [bonnetEnd, 1.118],
    ...range(n(5, 3), (t) => [pillar(mix(1.125, 1.53, t)) + tuck, mix(1.125, 1.53, t)]),
    ...range(n(9, 5), (t) => [mix(0.17, -1.33, t), gutter(mix(0.17, -1.33, t)) + tuck / 2]),
    ...range(n(7, 4), (t) => [tailEdge(mix(1.485, line + 0.03, t)) - tuck, mix(1.485, line + 0.03, t)]),
  ]
  const upper = (size) => panel(high, windows, size, (z, y) => [width(z) - above(y), y, z], [1, 0, 0], 0.45)
  both(body, upper((z, y) => (y > 1.0 && y < 1.16 ? n(0.075, 0.2) : n(0.14, 0.3))), paint)
  const wall = upper(0.35)
  const cabinOnly = (p, a, b, c) => max(p[a + 2], p[b + 2], p[c + 2]) < 0.72 && min(p[a + 1], p[b + 1], p[c + 1]) > 0.88
  fit.add(wall, lining, undefined, cabinOnly).add(wall, lining, mirror, cabinOnly)
  if (fine) both(body, sheet(16, 1, (t, k) => { const z = mix(noseEdge(line), tailEdge(line), t); return [width(z) - mix(0.004, 0.014, k), line + k * 0.002, z] }, [0.3, 1, 0]), paint)
  yield

  // Flared lips around the wheels, and the dark inside of the wheel house.
  for (const q of [front, rear]) {
    const lip = fine ? [[-0.004, -0.05], [-0.003, 0.013], [0.014, 0.022], [0.042, 0.015], [0.088, -0.003]] : [[-0.006, -0.04], [0.012, 0.024], [0.09, 0.001]]
    both(body, sheet(arch, lip.length - 1, (t, k) => {
      const [r, out] = lip[Math.round(k * (lip.length - 1))],
        [f, b] = q === front ? [q.foot, sill] : [sill, q.foot]
      const a = mix(PI - asin((b - rest) / (q.r + r)), asin((f - rest) / (q.r + r)), t),
        z = q.z + cos(a) * (q.r + r),
        y = rest + sin(a) * (q.r + r)
      return [side(y, z) + out, y, z]
    }, [1, 0, 0]), paint)
    both(fit, sheet(n(14, 7), 1, (t, k) => {
      const a = mix(-0.05, PI + 0.05, t),
        z = q.z + cos(a) * (q.r + 0.004),
        y = rest + sin(a) * (q.r + 0.004)
      return [mix(side(max(y, sill), z) - 0.012, 0.44, k), y, z]
    }, [0, -1, 0]), gap)
    both(fit, new T.CircleGeometry(q.r + 0.01, n(14, 7), 0, PI).rotateY(PI / 2).translate(0.445, rest, q.z), gap)
  }

  // The bonnet and its round edges.
  const hem = (x) => 0.655 + 0.045 * (1 - (x / 0.78) ** 2)
  const rim = (z) => side(edge(z) - 0.02, z)
  // More columns where the raised part begins.
  const columns = fine ? [0, 0.22, 0.4, 0.455, 0.49, 0.525, 0.58, 0.72, 0.87, 1] : [0, 0.44, 0.54, 1]
  const across = [...columns.slice(1).reverse().map((v) => -v), ...columns]
  const lid = sheet(across.length - 1, n(9, 4), (u, v) => {
    const x0 = across[Math.round(u * (across.length - 1))],
      z = mix(nose(x0 * 0.76, 1) - bend + tuck, hem(x0 * 0.76), v),
      // The columns follow the edge of the raised part towards the windscreen.
      wide = rim(z) - bend + tuck,
      k = abs(x0),
      x = Math.sign(x0) * (k < 0.49 ? (k / 0.49) * raised(z) : mix(raised(z), wide, (k - 0.49) / 0.51))
    return [x, bonnet(x, z), z]
  }, [0, 1, 0])
  body.add(lid, paint)
  const round = n(4, 2)
  both(body, fold(n(9, 4), (t) => {
    const z = mix(nose(0.76, 1) - bend, bonnetEnd, t),
      y = edge(z),
      x = rim(z)
    return [[side(y - bend, z), y - bend, z], [x, y + 0.004, z], [x - bend, bonnet(x - bend, z), z]]
  }, [1, 1, 0], round), paint)
  const chin = 0.958
  body.add(fold(n(14, 6), (t) => {
    const x = mix(-1, 1, t) * (rim(1.6) - bend),
      z = nose(x, 1)
    return [[x, bonnet(x, z - bend), z - bend], [x, bonnet(x, z) - 0.002, z + 0.002], [x, chin, z]]
  }, [0, 1, 1], round), paint)
  // Where three round edges meet: the front of the bonnet and both ends of the roof.
  const corner = (cx, cy, cz, rx, ry, rz) =>
    both(body, sheet(n(4, 2), n(4, 2), (u, v) => {
      const a = (u * PI) / 2,
        b = (v * PI) / 2
      return [cx + rx * cos(b) * cos(a), cy + ry * sin(b), cz + rz * cos(b) * sin(a)]
    }, [1, 1, Math.sign(rz)]), paint)
  corner(rim(1.6) - bend, edge(1.61) - bend, nose(0.77, 1) - bend, bend, bend * 1.02, bend)
  both(body, fold(n(5, 2), (t) => {
    const y = mix(front.foot, edge(1.61) - bend, t),
      z = nose(0.79, y),
      x = side(y, 1.62)
    return [[side(y, z - bend), y, z - bend], [x, y, z], [x - bend, y, nose(x - bend, y)]]
  }, [1, 0, 1], round), paint)
  body.add(sheet(n(8, 4), n(5, 2), (u, v) => {
    const y = mix(front.foot, chin + tuck, v),
      x = mix(-1, 1, u) * (side(y, 1.62) - bend + tuck)
    return [x, y, nose(x, y)]
  }, [0, 0, 1]), paint)
  yield

  // Roof, windscreen frame and the round edges between them and the sides.
  const roofEdge = (z) => side(gutter(z), z) - 0.05
  const brow = (x) => glassZ(x, 1.55) - 0.045
  const heel = (x) => back(x, 1.52) + 0.05
  body.add(sheet(n(10, 6), n(10, 5), (u, v) => {
    const x0 = mix(-1, 1, u),
      z = mix(brow(x0 * 0.58) + tuck, heel(x0 * 0.58) - tuck, v),
      x = x0 * (roofEdge(z) + tuck)
    return [x, roof(x, z), z]
  }, [0, 1, 0]), paint)
  both(body, fold(n(10, 5), (t) => {
    const z = mix(brow(0.58), heel(0.58), t),
      y = gutter(z),
      x = side(y, z)
    return [[x, y - 0.002, z], [x - 0.012, y + 0.036, z], [x - 0.05, roof(x - 0.05, z), z]]
  }, [1, 1, 0], round), paint)
  body.add(fold(n(10, 4), (t) => {
    const x = mix(-0.59, 0.59, t)
    return [[x, 1.532, glassZ(x, 1.532)], [x, 1.575, glassZ(x, 1.56) + 0.004], [x, roof(x, brow(x)), brow(x)]]
  }, [0, 1, 1], round), paint)
  body.add(fold(n(10, 4), (t) => {
    const x = mix(-0.59, 0.59, t)
    return [[x, 1.47, back(x, 1.47)], [x, 1.535, back(x, 1.53) - 0.006], [x, roof(x, heel(x)), heel(x)]]
  }, [0, 1, -1], round), paint)
  const behind = heel(0.59),
    ahead = brow(0.58),
    [xb, xf] = [roofEdge(behind), roofEdge(ahead)]
  corner(xb, 1.478, behind, 0.052, roof(xb, behind) - 1.478, back(xb, 1.478) - behind - 0.004)
  corner(xf, 1.532, ahead, 0.052, roof(xf, ahead) - 1.532, glassZ(xf, 1.54) - ahead)
  const halfScreen = (y) => side(y, screen(y)) - 0.03 + tuck
  const frame = [...range(n(4, 2), (t) => [-halfScreen(mix(1.12, 1.532, t)), mix(1.12, 1.532, t)]), ...range(n(4, 2), (t) => [halfScreen(mix(1.532, 1.12, t)), mix(1.532, 1.12, t)])]
  const header = panel(frame, [screenHole], n(0.18, 0.4), (x, y) => [x, y, glassZ(x, y)], [0, 0.5, 1])
  body.add(header, paint)
  if (fine) fit.add(header, { ...lining, color: 0x35363a })
  both(body, fold(n(5, 2), (t) => {
    const y = mix(1.12, 1.548, t),
      x = side(y, pillar(y)),
      z = glassZ(x - 0.01, y) + 0.004
    return [[x, y, pillar(y)], [x, y, z], [x - 0.03, y, glassZ(x - 0.03, y)]]
  }, [1, 0, 1], round), paint)
  yield

  // The back: tailgate, window opening and the round rear pillars.
  const halfTail = (y) => side(y, tailEdge(y)) - 0.062 + tuck
  const gate = [...range(n(8, 4), (t) => [-halfTail(mix(rear.foot, 1.47 + tuck, t)), mix(rear.foot, 1.47 + tuck, t)]), ...range(n(8, 4), (t) => [halfTail(mix(1.47 + tuck, rear.foot, t)), mix(1.47 + tuck, rear.foot, t)])]
  const door = panel(gate, [tailHole], n(0.18, 0.4), (x, y) => [x, y, back(x, y)], [0, 0.3, -1])
  body.add(door, paint)
  if (fine) fit.add(door, { ...lining, color: 0x4a4946 }, undefined, (p, a, b, c) => min(p[a + 1], p[b + 1], p[c + 1]) > 0.9)
  both(body, fold(n(10, 5), (t) => {
    const y = mix(rear.foot, 1.5, t),
      x = side(y, tailEdge(y))
    return [[x, y, tailEdge(y)], [x, y, back(x, y) - 0.002], [x - 0.062, y, back(x - 0.062, y)]]
  }, [1, 0, -1], round), paint)
  yield

  // Windows with rubber around them.
  const tint = { color: 0x93a8a6, alpha: 0.3 }
  const pane = (hole, at, facing, look = tint) => glass.add(panel(hole, [], n(0.3, 0.6), at, facing), look)
  const seal = (hole, at, out, w) => {
    // Long sides get points in between, so the rubber follows the curved glass.
    const path = [...hole, hole[0]].flatMap((p, i, all) => {
      const q = all[i - 1] ?? p,
        k = max(1, Math.ceil(hypot(p[0] - q[0], p[1] - q[1]) / n(0.3, 0.45)))
      return i ? range(k, (t) => [mix(q[0], p[0], t), mix(q[1], p[1], t)]).slice(1) : [p]
    }).map(([a, b]) => at(a, b))
    if (fine) fit.ribbon(mat, path, out, w, 0.008)
    else trace(mat, path.map((p) => p.map((v, i) => v + 0.006 * Math.sign(out[i]) * (abs(out[i]) > 0.3))), out, w)
  }
  for (const s of [-1, 1])
    for (const hole of windows) {
      pane(hole, (z, y) => [s * (side(y, z) - 0.013), y, z], [s, 0.3, 0])
      seal(hole, (z, y) => [s * (side(y, z) + 0.001), y, z], [s, 0.38, 0], 0.03)
    }
  pane(screenHole, (x, y) => [x, y, glassZ(x, y) - 0.008], [0, 0.6, 1], { color: 0x93a8a6, alpha: 0.2 })
  seal(screenHole, (x, y) => [x, y, glassZ(x, y)], [0, 0.7, 0.7], 0.044)
  pane(tailHole, (x, y) => [x, y, back(x, y) + 0.008], [0, 0.4, -1])
  seal(tailHole, (x, y) => [x, y, back(x, y)], [0, 0.45, -0.9], 0.04)
  yield

  const lift = 0.0026
  for (const s of [-1, 1]) {
    // Drip rail, down the screen pillar and over the roof to the lamp.
    const rail = [
      ...range(n(4, 2), (t) => { const y = mix(1.14, 1.52, t), z = pillar(y); return [s * (side(y, z) + 0.005), y, z] }),
      ...range(n(9, 4), (t) => { const z = mix(0.13, -1.3, t); return [s * (side(gutter(z), z) + 0.008), gutter(z) + 0.003, z] }),
      ...range(n(7, 3), (t) => { const y = mix(1.46, 0.91, t), z = tailEdge(y) - 0.022; return [s * (side(y, z) + 0.001), y, z] }),
    ]
    trace(mat, rail, [s, 0.3, 0], 0.015)
    const seam = (path, w = 0.008) => trace(gap, path.map(([z, y]) => [s * (side(y, z) + lift), y, z]), [s, 0.05, 0], w)
    const down = (z0, z1, y0, y1, k) => range(n(k, 2), (t) => [mix(z0, z1, t), mix(y0, y1, t)])
    // Bonnet edge, door, fuel flap and the slots in the rear pillar.
    seam([...range(n(6, 2), (t) => [mix(1.56, 0.78, t), line + 0.022]), [0.72, 0.93], [0.675, 0.975], [0.65, 1.04], [0.64, 1.1]])
    seam([[0.355, 1.1], [0.45, 1.085], [0.482, 1.06], [0.49, 1.0], [0.494, 0.9], ...down(0.494, 0.492, 0.86, 0.52, 5), [0.47, 0.465], [0.42, 0.446], [-0.02, 0.446], [-0.48, 0.446], [-0.53, 0.465], ...down(-0.548, -0.543, 0.52, 0.86, 5), [-0.542, 0.9], [-0.54, 1.0], [-0.54, 1.06], [-0.54, 1.12], [-0.541, 1.3], [-0.542, 1.535]])
    // Handle in its dish and the side lamp.
    const hx = side(0.985, -0.43)
    box(mat, s * (hx - 0.004), 0.985, -0.43, 0.014, 0.052, 0.185, { r: 0.006 })
    box(plastic, s * (hx + 0.012), 0.992, -0.425, 0.014, 0.026, 0.16, { r: 0.007 })
    box(mat, s * (side(0.862, 1.52) + 0.002), 0.862, 1.52, 0.012, 0.052, 0.128)
    box({ ...amber, color: 0xe8801a }, s * (side(0.862, 1.52) + 0.009), 0.862, 1.52, 0.016, 0.042, 0.116, { r: 0.007 })
    for (const y of [1.385, 1.315, 1.245]) box(gap, s * side(y, tailEdge(y)), y, tailEdge(y) + 0.042, 0.012, 0.05, 0.016, { rx: 0.42, rz: s * 0.38 })
    if (fine) {
      if (s < 0) seam(rounded([[-0.63, 0.745], [-0.63, 0.88], [-0.78, 0.88], [-0.78, 0.745]], 0.02, 2).concat([[-0.63, 0.755]]), 0.006)
      fit.add(new T.CircleGeometry(0.011, 10).rotateY((s * PI) / 2).translate(s * (side(0.93, -0.47) + 0.004), 0.93, -0.47), satin)
    }
    // Door mirror on its triangle: a box with very round corners.
    box(plastic, s * (side(1.15, 0.33) + 0.006), 1.15, 0.318, 0.016, 0.085, 0.1, { rz: s * 0.33, r: 0.006 })
    rod(plastic, [s * 0.77, 1.142, 0.33], [s * 0.86, 1.152, 0.338], 0.02)
    const soft = (v) => Math.sign(v) * abs(v) ** 0.62
    fit.add(sheet(n(12, 8), n(7, 4), (u, v) => {
      const a = u * 2 * PI,
        b = (v - 0.5) * PI,
        c = soft(cos(b))
      return [s * 0.932 + 0.1 * c * soft(cos(a)), 1.168 + 0.068 * soft(sin(b)), 0.338 + 0.05 * c * soft(sin(a)) - 0.012 * s * cos(a)]
    }, [0, 0, 0]), { ...plastic, rough: 0.5 })
    if (fine) fit.add(new T.ShapeGeometry(new T.Shape(rounded([[-0.088, -0.056], [0.088, -0.056], [0.088, 0.056], [-0.088, 0.056]], 0.03, 2).map(([x, y]) => new T.Vector2(x, y)))).rotateY(PI + s * 0.12).translate(s * 0.932, 1.168, 0.287), silvered)
    // Sill in stone-chip black, and mud flaps.
    box(mat, s * 0.755, 0.402, 0.02, 0.05, 0.05, 1.46)
    box(rubber, s * 0.715, 0.275, -1.555, 0.225, 0.27, 0.012, { rx: 0.06 })
    box(rubber, s * 0.715, 0.3, 0.665, 0.2, 0.2, 0.012, { rx: 0.06 })
    if (fine) for (let i = -3; i <= 3; i++) box(gap, s * 0.715 + i * 0.028, 0.27, -1.563, 0.008, 0.23, 0.004, { rx: 0.06 })
    // Bonnet front corners: clear inside, amber outside.
    const lx = 0.672,
      lz = nose(lx, 1) + 0.004
    box(mat, s * lx, 0.99, lz - 0.02, 0.216, 0.088, 0.06, { ry: s * 0.045, r: 0.012 })
    box({ ...amber, color: 0xee7d18 }, s * (lx + 0.036), 0.99, lz - 0.004, 0.122, 0.068, 0.044, { ry: s * 0.045, r: 0.01 })
    box({ ...clear, color: 0xb9c0c2, rough: 0.3 }, s * (lx - 0.064), 0.99, lz + 0.001, 0.072, 0.068, 0.04, { ry: s * 0.045, r: 0.01 }, head)
    if (fine) for (let i = -3; i <= 3; i++) trace({ ...amber, color: 0xb85a0c }, [-1, 1].map((k) => [s * (lx + 0.036) + k * 0.053, 0.99 + i * 0.0088, lz + 0.0195 - k * s * 0.0024]), [0, 0, 1], 0.0018)
  }
  yield

  // The grille, with a round lamp at each end.
  const mask = rounded([[-0.79, 0.668], [0.79, 0.668], [0.785, 0.912], [-0.785, 0.912]], 0.028, n(3, 1))
  const face = (x, y, out) => [x, y, nose(x, y) + out]
  fit.add(panel(mask, [], 0.5, (x, y) => face(x, y, 0.009), [0, 0, 1]), plastic)
  box(gap, 0, 0.791, 1.6575, 0.99, 0.202, 0.016)
  for (let i = 0; i < n(8, 4); i++) {
    const y = fine ? 0.702 + i * 0.0256 : 0.712 + i * 0.052
    for (const s of [-1, 1]) box(slat, s * 0.273, y, nose(0.27, y) + 0.017, 0.436, n(0.0095, 0.02), 0.022, { rx: 0.35, ry: s * 0.012 })
  }
  if (fine) for (const x of [-0.495, -0.27, 0.27, 0.495]) box(plastic, x, 0.791, nose(x, 0.79) + 0.014, 0.009, 0.202, 0.02)
  box(plastic, 0, 0.791, nose(0, 0.79) + 0.018, 0.11, 0.206, 0.02, { r: 0.006 })
  if (fine) {
    fit.add(new T.TorusGeometry(0.037, 0.0045, 4, 16).scale(1.25, 0.74, 1).translate(0, 0.795, nose(0, 0.79) + 0.03), chrome)
    box(chrome, 0, 0.795, nose(0, 0.79) + 0.03, 0.05, 0.007, 0.006, { rz: 0.42 })
  }
  for (const s of [-1, 1]) {
    const x = s * 0.645,
      y = 0.79,
      r = 0.088,
      z = nose(x, y) + 0.004
    box(plastic, x, y, z + 0.002, 0.236, 0.216, 0.022, { r: 0.01 })
    const cup = [[r * 0.16, 0.0145], [r * 0.66, 0.0165], [r * 1.02, 0.027]].map(([a, b]) => new T.Vector2(a, b))
    // The lamp sits in front of the panel, in a shallow bowl.
    head.add(new T.LatheGeometry(cup.reverse(), n(20, 10)).rotateX(PI / 2).translate(x, y, z), bulb)
    head.add(new T.CircleGeometry(r * 0.17, n(12, 6)).translate(x, y, z + 0.0185), { ...bulb, color: 0x8f979b })
    const bezel = [[1.17, 0.014], [1.1, 0.03], [0.99, 0.024]].map(([a, b]) => new T.Vector2(a * r, b))
    fit.add(new T.LatheGeometry(bezel, n(20, 10)).rotateX(PI / 2).translate(x, y, z), satin)
    if (!fine) continue
    glass.add(new T.SphereGeometry(1, 20, 4, 0, 2 * PI, 0, PI / 2).rotateX(PI / 2).scale(r, r, 0.022).translate(x, y, z + 0.022), { color: 0xe6eded, alpha: 0.12 })
    // Ribs in the glass.
    for (let i = -5; i <= 5; i++) {
      const u = (i / 5.6) * r,
        h = sqrt(r * r - u * u) * 0.9
      const at = (v) => [x + u, y + v, z + 0.0232 + 0.022 * sqrt(max(0, 1 - (u * u + v * v) / (r * r)))]
      for (const [a, b] of [[-h, -h * 0.34], [-h * 0.3, h * 0.3], [h * 0.34, h]]) glass.add(stripe([at(a), at((a + b) / 2), at(b)], [0, 0, 1], 0.0022), { color: 0xffffff, alpha: 0.34 })
    }
  }

  // Bumpers: a black beam with a metal lip and big plastic ends.
  for (const [s, y, reach, at] of [[1, 0.543, 1.79, 1.72], [-1, 0.565, 1.835, 1.78]]) {
    const bow = (x) => s * (reach - 0.03 * (x / 0.7) ** 2),
      k = n(8, 4)
    const beam = (look, y0, y1, out, w) => fit.add(sheet(k, 1, (u, v) => { const x = mix(-w, w, u); return [x, mix(y0, y1, v), bow(x) + s * out] }, [0, 0, s]), look)
    const shelf = (look, h, w, up) => fit.add(sheet(k, 1, (u, v) => { const x = mix(-w, w, u); return [x, h, bow(x) + s * mix(0.004, -0.085, v)] }, [0, up, 0]), look)
    beam(plastic, y - 0.058, y + 0.058, 0, 0.7)
    beam(alloy, y + 0.036, y + 0.058, 0.004, 0.695)
    beam(alloy, y - 0.058, y - 0.044, 0.004, 0.695)
    shelf(alloy, y + 0.058, 0.7, 1)
    if (fine) {
      shelf(plastic, y - 0.058, 0.7, -1)
      beam(rubber, y - 0.02, y + 0.018, 0.007, 0.69)
      for (const side of [-1, 1]) box(iron, side * 0.42, y, s * (reach - 0.09), 0.06, 0.06, 0.14)
    }
    for (const q of [-1, 1]) {
      const cap = rounded([[0.665, bow(0.665) + s * 0.012], [0.76, bow(0.75)], [0.862, s * (reach - 0.105)], [0.872, s * (at - 0.17)], [0.872, s * (at - 0.24)], [0.8, s * (at - 0.24)], [0.8, s * (at - 0.1)], [0.665, s * (at - 0.04)]], 0.03, n(2, 1)).map(([x, z]) => new T.Vector2(x * q, z))
      const g = new T.ExtrudeGeometry(new T.Shape(cap), { depth: 0.112, bevelEnabled: fine, bevelSize: 0.008, bevelThickness: 0.01, bevelSegments: 1, curveSegments: 1 })
      fit.add(g.rotateX(PI / 2).translate(0, y + 0.056, 0), { ...plastic, rough: 0.55 })
    }
  }
  yield

  // The back: lamps around the corners, name strip, handle, hinges and wiper.
  for (const s of [-1, 1]) {
    const at = (u, out) => {
      // From the tailgate round to the side.
      const x = mix(0.585, 0.822, u),
        turn = max(0, (x - 0.752) / 0.07)
      return [s * (x - 0.012 * turn), back(x, 0.74) - out + 0.075 * turn ** 2.2]
    }
    const lens = (batch, look, u0, u1, y0, y1, out) =>
      batch.add(sheet(n(u1 > 0.5 ? 6 : 2, 2), n(2, 1), (u, v) => {
        const [x, z] = at(mix(u0, u1, u), out + 0.006 * sin(PI * v) * min(1, 6 * u, 6 * (1 - u)))
        return [x, mix(y0, y1, v), z]
      }, [s * 0.4, 0, -1]), look)
    lens(fit, plastic, 0, 1, 0.592, 0.898, 0.014)
    const lid2 = (u, v) => { const [x, z] = at(u, 0.014 - 0.02 * v); return [x, 0.898, z] }
    fit.add(sheet(n(6, 3), 1, lid2, [0, 1, 0]), plastic)
    fit.add(sheet(1, 1, (u, v) => { const [x, z] = at(0, 0.014 - 0.02 * u); return [x, mix(0.592, 0.898, v), z] }, [-s, 0, 0]), plastic)
    const red = { ...ruby, color: 0xb3141b },
      rows = [[0.606, 0.676], [0.68, 0.786], [0.79, 0.886]]
    lens(brake, red, 0.05, 0.42, rows[0][0], rows[1][1], 0.02)
    lens(brake, red, 0.05, 0.95, rows[2][0], rows[2][1], 0.02)
    lens(fit, { ...amber, color: 0xef7f12 }, 0.44, 0.95, rows[1][0], rows[1][1], 0.02)
    lens(fit, { ...clear, color: 0xe4e6e3 }, 0.44, 0.95, rows[0][0], rows[0][1], 0.02)
    if (fine) for (let i = 0; i < 18; i++) {
      const y = 0.614 + i * 0.0156
      trace({ color: 0x5a1210, metal: 0, rough: 0.3 }, range(5, (t) => { const [x, z] = at(mix(0.07, 0.93, t), 0.0275); return [x, y, z] }), [s * 0.3, 0, -1], 0.0016)
    }
    // Tailgate seam and hinges.
    const cut = [[0.535, 1.492], [0.59, 1.4], [0.625, 1.25], [0.655, 1.1], [0.67, 1.0], [0.678, 0.93], [0.575, 0.905], [0.568, 0.74], [0.568, 0.6], [0.4, 0.582], [0, 0.578]]
    trace(gap, cut.map(([x, y]) => [s * x, y, back(x, y) - lift]), [0, 0.2, -1], 0.009)
    box(plastic, s * 0.44, 1.533, back(0.44, 1.52) + 0.018, 0.062, 0.03, 0.07, { rx: 0.6, r: 0.012 })
  }
  const on = (x, y, out) => [x, y, back(x, y) - out]
  box(plastic, 0, 0.862, back(0, 0.86) - 0.009, 0.6, 0.056, 0.022, { r: 0.008 })
  box(plastic, 0, 0.652, back(0, 0.65) - 0.012, 0.15, 0.022, 0.03, { r: 0.008 })
  box(mat, 0, 1.075, back(0, 1.075) - 0.014, 0.05, 0.045, 0.045, { r: 0.012 })
  rod(mat, on(0, 1.085, 0.04), on(-0.26, 1.22, 0.034), 0.0065, 0.005)
  rod(rubber, on(-0.07, 1.17, 0.02), on(-0.44, 1.262, 0.02), 0.0055)
  yield

  // In front of the windscreen: vents, dark cowl, wipers and washers.
  fit.add(sheet(n(10, 4), 1, (u, v) => {
    const x = mix(-0.75, 0.75, u)
    return [x, mix(bonnet(x, hem(x)) - 0.016, 1.128 + 0.03 * (1 - (x / 0.75) ** 2), v), mix(hem(x) + 0.004, glassZ(x, 1.128) + 0.004, v)]
  }, [0, 1, 0]), mat)
  trace(gap, range(n(10, 4), (t) => { const x = mix(-0.755, 0.755, t); return [x, bonnet(x, hem(x)) + 0.002, hem(x) + 0.003] }), [0, 1, -0.3], 0.012)
  if (fine) {
    for (const k of [-0.105, 0, 0.105])
      for (let i = -3; i <= 3; i++) {
        const x = k + i * 0.0125
        trace(gap, [0.82, 0.87].map((z) => [x + (z - 0.845) * 0.35, bonnet(x, z) + 0.004, z]), [0, 1, 0], 0.0065)
      }
    for (const x of [-0.23, 0.23]) box(mat, x, bonnet(x, 0.78) + 0.005, 0.78, 0.022, 0.012, 0.03)
    rod(satin, [-0.775, 1.12, 0.6], [-0.66, 1.62, 0.24], 0.0028, 0.0016, 4)
  }
  const wind = (x, y, out) => [x, y - out * 0.4, glassZ(x, y) + out]
  for (const x of [0.13, -0.42]) {
    rod(mat, wind(x, 1.142, 0.03), wind(x + 0.27, 1.196, 0.034), 0.0075, 0.0055)
    rod(rubber, wind(x - 0.02, 1.178, 0.017), wind(x + 0.44, 1.21, 0.017), 0.0055)
  }

  // Underneath: floor, axles, springs, gearbox and exhaust.
  // The floor goes with the body, which casts the shadow.
  box(iron, 0, 0.43, -0.02, 1.3, 0.09, 3.1, {}, body)
  box(iron, 0, 0.42, 1.38, 1.18, 0.14, 0.34, {}, body)
  rod(iron, [-0.62, rest, rear.z], [0.62, rest, rear.z], 0.038)
  if (fine) {
    fit.add(new T.SphereGeometry(1, 10, 6).scale(0.12, 0.13, 0.13).translate(0.05, rest, rear.z), iron)
    fit.add(new T.SphereGeometry(1, 10, 6).scale(0.1, 0.11, 0.12).translate(0.05, rest + 0.01, front.z), iron)
    for (const s of [-1, 1]) {
      rod(iron, [s * 0.1, rest, front.z], [s * 0.6, rest, front.z], 0.022)
      rod(iron, [s * 0.25, 0.27, front.z - 0.1], [s * 0.62, 0.25, front.z], 0.028)
      rod(iron, [s * 0.42, rest, rear.z + 0.05], [s * 0.4, 0.4, rear.z + 0.62], 0.022)
      rod(iron, [s * 0.44, 0.36, rear.z], [s * 0.44, 0.56, rear.z], 0.052)
    }
    rod(iron, [0.03, 0.36, front.z - 0.2], [0.04, 0.35, rear.z + 0.1], 0.032)
    rod(steel, [-0.24, 0.31, 0.5], [-0.3, 0.31, -0.6], 0.024)
    fit.add(new T.CapsuleGeometry(0.075, 0.42, 3, 10).rotateZ(PI / 2).scale(1, 0.8, 1).translate(-0.2, 0.36, -1.52), { ...steel, rough: 0.6 })
    rod(steel, [-0.44, 0.36, -1.52], [-0.5, 0.345, -1.83], 0.021, 0.021, 10)
  }
  yield

  // Inside: seats with headrests, dashboard, wheel, headlining and a mirror.
  const [wx, wy, wz] = nivaWheel
  for (const s of [-1, 1]) {
    box(cloth, s * wx, wy - 0.42, wz - 0.46, 0.5, 0.16, 0.52, { r: 0.05, rx: -0.09 })
    box(cloth, s * wx, wy - 0.07, wz - 0.79, 0.48, 0.62, 0.13, { r: 0.05, rx: -0.2 })
    box(cloth, s * wx, wy + 0.32, wz - 0.87, 0.27, 0.17, 0.09, { r: 0.035, rx: -0.12 })
    if (!fine) continue
    for (const k of [-1, 1]) box(satin, s * wx + k * 0.06, wy + 0.22, wz - 0.86, 0.011, 0.08, 0.011)
    box({ color: 0x3b3c3f, metal: 0, rough: 0.9 }, s * 0.715, 0.86, 0, 0.03, 0.42, 1.5)
    box(dark, s * 0.69, 0.93, -0.1, 0.05, 0.05, 0.5)
    box({ color: 0x9b978f, metal: 0, rough: 0.95 }, s * 0.31, 1.522, 0.13, 0.4, 0.016, 0.13, { rx: 0.5 })
    rod(dark, [s * 0.665, 1.4, -0.53], [s * 0.7, 1.0, -0.56], 0.014)
  }
  box(cloth, 0, wy - 0.4, wz - 1.34, 1.2, 0.16, 0.48, { r: 0.05 })
  box(cloth, 0, wy - 0.12, wz - 1.48, 1.2, 0.52, 0.13, { r: 0.05, rx: -0.2 })
  box(board, 0, 0.97, 0.45, 1.4, 0.24, 0.34, { r: 0.04 })
  box(mat, 0, 0.47, -0.4, 1.4, 0.02, 2.2)
  fit.add(sheet(n(6, 3), n(6, 3), (u, v) => {
    const z = mix(brow(0) - 0.02, heel(0), v),
      x = mix(-1, 1, u) * (roofEdge(z) + 0.02)
    return [x, roof(x, z) - 0.035, z]
  }, [0, -1, 0]), { color: 0xa9a59b, metal: 0, rough: 0.97 })
  if (fine) {
    box(looks.black, wx, wy + 0.1, 0.4, 0.36, 0.1, 0.2, { r: 0.03 })
    box({ color: 0x3d4a4c, metal: 0, rough: 0.2 }, wx, wy + 0.1, 0.298, 0.31, 0.07, 0.006)
    for (const k of [-0.1, 0.1]) fit.add(new T.RingGeometry(0.024, 0.027, 14).rotateY(PI).translate(wx + k, wy + 0.1, 0.294), clear)
    box(vinyl, 0, 0.7, -0.02, 0.2, 0.2, 0.75, { r: 0.04 })
    for (const [x, z, h] of [[-0.02, 0.2, 0.32], [0.03, 0.04, 0.2], [-0.05, 0.04, 0.2]]) {
      rod(satin, [x, 0.78, z], [x, 0.78 + h, z - 0.06], 0.007, 0.007, 5)
      fit.add(new T.SphereGeometry(0.022, 6, 4).translate(x, 0.79 + h, z - 0.06), mat)
    }
    box(plastic, 0, 1.455, 0.2, 0.2, 0.055, 0.022, { r: 0.01 })
    box(silvered, 0, 1.455, 0.187, 0.186, 0.044, 0.004)
    rod(dark, [wx, wy - 0.02, wz + 0.04], [wx, wy - 0.12, wz + 0.3], 0.03)
  }
  // The wheel leans towards the driver.
  const tilt = new T.Matrix4().makeRotationX(0.42).setPosition(wx, wy, wz)
  fit.add(new T.TorusGeometry(0.19, 0.013, n(6, 3), n(22, 10)), board, tilt)
  box(board, wx, wy, wz, 0.34, 0.05, 0.03, { rx: 0.42, r: 0.01 })
  yield

  const wheels = [-1, 1].map((s) => nivaWheels(s, fine))
  return {
    paint: body.geometry(),
    fittings: fit.geometry(),
    glass: glass.geometry(),
    head: head.geometry(),
    brake: brake.geometry(),
    wheels,
  }
}

// A tall 16 inch tyre with blocks, on a pressed steel wheel with real holes.
// s: which side looks out into the street.
function nivaWheels(s, fine) {
  const b = new Batch(),
    w = 0.088,
    rim = 0.212,
    r = rest,
    turns = fine ? 32 : 16
  const lathe = (points, look, n = turns) => {
    // Points run along x from the street side inwards.
    const g = new T.LatheGeometry(points.map(([a, x]) => new T.Vector2(a, x)), n).rotateZ(-PI / 2)
    b.add(g, look, s < 0 ? mirror : undefined)
  }
  // From the rim out over the shoulder.
  const wall = fine
    ? [[r - 0.013, w * 0.86], [r - 0.018, w * 1.0], [0.284, w * 1.08], [0.281, w * 1.03], [0.238, w * 1.03], [rim, w * 0.86]]
    : [[r, w * 0.6], [r - 0.012, w], [0.28, w * 1.06], [rim, w * 0.86]]
  lathe(wall, tyre)
  lathe([[rim, -w * 0.9], [0.28, -w * 1.05], [r - 0.012, -w * 0.95], [r - (fine ? 0.013 : 0), -w * 0.7]], tyre, turns / 2)
  lathe([[r - (fine ? 0.013 : 0), -w * 0.9], [r - (fine ? 0.013 : 0), w * 0.9]], fine ? gap : tyre)
  if (fine) {
    // Rows of blocks. The outer ones reach over the shoulder.
    const count = 28,
      long = ((2 * PI * r) / count) * 0.66
    for (let i = 0; i < count; i++)
      for (const [x, wide, turn, shift] of [[-0.066, 0.042, 0.1, 0], [-0.021, 0.036, -0.38, 0.5], [0.021, 0.036, -0.38, 0], [0.066, 0.042, 0.1, 0.5]]) {
        const g = new T.BoxGeometry(wide, 0.0135, long)
        // Leave out the faces nobody sees: on the tyre, and between two rows.
        g.setIndex([...g.index.array].filter((_, k) => k < 18 ? abs(x) > 0.05 && (x > 0 ? k < 6 : k >= 6 && k < 12) || k >= 12 : k >= 24))
        b.add(g.rotateY(turn).translate(x, r - 0.0068 - max(0, abs(x) - 0.05) * 0.16, 0).rotateX(((i + shift) / count) * 2 * PI), tyre)
      }
  }
  const out = s < 0 ? mirror : undefined
  const dish = curve([[0.028, 0.05], [0.075, 0.049], [0.092, 0.03], [0.11, 0.022], [0.135, 0.034], [0.165, 0.043], [0.186, 0.03], [0.2, 0.012]])
  lathe((fine ? [0.2, 0.186, 0.165, 0.135, 0.11, 0.092, 0.075, 0.036] : [0.2, 0.165, 0.11, 0.075, 0.03]).map((q) => [q, dish(q)]), steel)
  // The openings are dark ovals with a pressed edge, laid on the crest.
  for (let i = 0; i < 12; i++) {
    const spot = (k, up, look) => b.add(new T.CircleGeometry(1, fine ? 8 : 5).rotateY(PI / 2).scale(1, 0.0135 * k, 0.019 * k).translate(0.0432 + up, 0.164, 0).rotateX((i * PI) / 6), look, out)
    if (fine) spot(1.25, 0.0005, { ...steel, color: 0x6d7174 })
    spot(1, 0.0015, gap)
  }
  lathe([[0.216, w * 0.82], [0.215, w * 0.94], [0.204, w * 0.86], [0.199, 0.01]], steel)
  lathe([[0.199, -0.02], [0.208, -w * 0.88], [0.216, -w * 0.9]], iron, 14)
  lathe([[0.001, 0.081], [0.03, 0.079], [0.036, 0.07], [0.036, 0.046]].reverse(), plastic, fine ? 14 : 6)
  if (fine)
    for (let i = 0; i < 5; i++) {
      const a = (i * 2 * PI) / 5
      b.add(new T.CylinderGeometry(0.0105, 0.0115, 0.02, 6).rotateZ(-PI / 2).translate(0.056, sin(a) * 0.062, cos(a) * 0.062), satin, out)
    }
  // The brake drum behind it.
  b.add(new T.CylinderGeometry(0.15, 0.19, 0.05, fine ? 14 : 8).rotateZ(PI / 2).translate(-0.03, 0, 0), iron, out)
  return b.geometry()
}
// What little light gets under the car: dark below the floor, darkest where the
// tyres touch the road. Drawn flat, x across and y towards the back.
export function nivaShade() {
  const [w, l] = [1.24, 2.3],
    g = new T.PlaneGeometry(w * 2, l * 2, 16, 28),
    { position } = g.attributes,
    rgba = new Float32Array(position.count * 4)
  const soft = (d, inner, outer) => 1 - ease((d - inner) / (outer - inner))
  for (let i = 0; i < position.count; i++) {
    const x = abs(position.getX(i)),
      z = -position.getY(i)
    const floor = 0.62 * soft(x, 0.42, 1.06) * soft(abs(z), 1.25, 2.12)
    const tyre = max(...[front.z, rear.z].map((q) => 0.72 * soft(hypot((x - track) / 0.19, (z - q) / 0.25), 0.25, 1.35)))
    rgba.set([0.02, 0.018, 0.02, x > w - 0.01 || abs(z) > l - 0.01 ? 0 : 1 - (1 - floor) * (1 - tyre)], i * 4)
  }
  g.setAttribute('color', new T.BufferAttribute(rgba, 4))
  g.deleteAttribute('uv')
  return g
}
// Somebody at the wheel: a man of the city in a flat cap, or you
// in the red Yerevan jacket with white sleeves.
export function nivaDriver(you = false) {
  const b = new Batch(),
    [x, y, z] = nivaWheel,
    skin = { color: 0xc58f69, rough: 0.62 },
    coat = { color: you ? 0xb01724 : 0x343a42, rough: 0.92 },
    sleeve = you ? { color: 0xe6e2da, rough: 0.9 } : coat,
    hat = { color: 0x4a4640, rough: 0.95 },
    hair = { color: you ? 0x15110f : 0x77736e, rough: 0.9 }
  const ball = (look, px, py, pz, rx, ry, rz, k = 10) => b.add(new T.SphereGeometry(1, k, Math.ceil(k * 0.6)).scale(rx, ry, rz).translate(px, py, pz), look)
  const limb = (look, from, to, r, r2) => {
    const a = new T.Vector3(...from),
      way = new T.Vector3(...to).sub(a)
    b.add(new T.CylinderGeometry(r2, r, way.length(), 8, 1, true), look, new T.Matrix4().compose(a.clone().addScaledVector(way, 0.5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), way.clone().normalize()), new T.Vector3(1, 1, 1)))
  }
  const h = y + 0.31,
    d = z - 0.58
  ball(coat, x, y - 0.1, d - 0.03, 0.19, 0.31, 0.13)
  ball(coat, x, y + 0.09, d - 0.02, 0.225, 0.1, 0.11)
  limb(skin, [x, y + 0.13, d], [x, h - 0.04, d + 0.02], 0.052, 0.046)
  ball(skin, x, h, d + 0.035, 0.074, 0.104, 0.088, 12)
  ball(skin, x, h - 0.012, d + 0.125, 0.014, 0.022, 0.016, 6)
  ball(hair, x, h + (you ? 0.034 : 0.02), d + 0.008, 0.081, 0.088, 0.09, 14)
  if (!you) {
    ball(hat, x, h + 0.062, d + 0.022, 0.094, 0.05, 0.106, 12)
    b.add(block(0.13, 0.013, 0.08, 0.006).rotateX(0.16).translate(x, h + 0.05, d + 0.135), hat)
  }
  for (const s of [-1, 1]) {
    ball(skin, x + s * 0.076, h - 0.005, d + 0.025, 0.012, 0.026, 0.018, 6)
    ball({ color: 0x0c0c0d, rough: 0.2 }, x + s * 0.03, h + 0.012, d + 0.113, 0.012, 0.009, 0.01, 6)
    if (!you && s > 0) b.add(block(0.074, 0.017, 0.022, 0.006).translate(x, h - 0.036, d + 0.122), hair)
    const elbow = [x + s * 0.27, y - 0.13, z - 0.32],
      wrist = [x + s * 0.17, y + 0.02, z - 0.06]
    limb(sleeve, [x + s * 0.2, y + 0.09, d], elbow, 0.058, 0.046)
    ball(sleeve, x + s * 0.2, y + 0.09, d, 0.062, 0.062, 0.062, 8)
    ball(sleeve, ...elbow, 0.046, 0.046, 0.046, 8)
    limb(sleeve, elbow, wrist, 0.046, 0.036)
    ball(skin, x + s * 0.168, y + 0.04, z - 0.03, 0.036, 0.042, 0.036, 8)
  }
  return b.geometry()
}

const ready = {},
  work = {}
// Do one step. True while there is more to do.
export function nivaStep(kind = 'near') {
  if (ready[kind]) return false
  const { value, done } = (work[kind] ??= buildNiva(kind === 'near')).next()
  if (done) {
    ready[kind] = value
    delete work[kind]
  }
  return !done
}
export function nivaShape(kind = 'near') {
  while (nivaStep(kind));
  return ready[kind]
}

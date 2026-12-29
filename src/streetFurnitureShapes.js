// The shapes of everything that stands on a pavement, in metres. Every shape is
// one small mesh with its colours in the corners, so the whole city shares one
// material. x runs along the kerb, z points at the road, y is up, the origin
// is on the ground. Drawn after photos of Yerevan, see CREDITS.md.
import * as T from 'three'
import { lanterns } from './oldStreet.js'

// Places in the one picture all shapes share: left, top, width, height.
export const sheet = 1024
export const cells = {
  white: [0, 960, 64, 64],
  poster0: [0, 0, 176, 256],
  poster1: [180, 0, 176, 256],
  poster2: [360, 0, 176, 256],
  poster3: [540, 0, 176, 256],
  coffee: [724, 0, 128, 256],
  stop: [856, 0, 96, 144],
  board0: [0, 262, 440, 220],
  board1: [444, 262, 440, 220],
  board2: [236, 764, 392, 196],
  board3: [632, 764, 392, 196],
  press: [0, 490, 256, 128],
  flowers: [260, 490, 256, 128],
  timetable: [520, 490, 96, 128],
  halt: [620, 490, 256, 48],
  hazard: [880, 490, 64, 64],
  crossing: [0, 630, 128, 128],
  nostop: [132, 630, 128, 128],
  parking: [264, 630, 128, 128],
  speed: [396, 630, 128, 128],
  main: [528, 630, 128, 128],
  arrows: [660, 630, 64, 96],
  cup: [0, 764, 128, 180],
  notes: [132, 764, 96, 128],
}

const steel = 0x9da09e,
  dark = 0x3a3d3f,
  black = 0x17181a,
  led = 0xfff6e4,
  wood = 0x8a5a36,
  concrete = 0xaaa69c
const up = new T.Vector3(0, 1, 0)

class Shape {
  constructor() {
    this.lists = { position: [], normal: [], uv: [], color: [], glow: [] }
    this.index = []
  }
  // Adds a ready geometry. cell: a part of the shared picture. glow: 0 to 1.
  add(geometry, tone, { at = [0, 0, 0], turn = [0, 0, 0], scale = [1, 1, 1], matrix, cell, glow = 0 } = {}) {
    const m =
      matrix ??
      new T.Matrix4().compose(
        new T.Vector3(...at),
        new T.Quaternion().setFromEuler(new T.Euler(...turn, 'YXZ')),
        new T.Vector3(...scale),
      )
    const g = geometry.clone().applyMatrix4(m)
    const { position, normal, uv, color, glow: light } = this.lists,
      first = position.length / 3
    const rgb = new T.Color(tone),
      [x, y, w, h] = cells[cell ?? 'white']
    for (let i = 0; i < g.attributes.position.count; i++) {
      position.push(g.attributes.position.getX(i), g.attributes.position.getY(i), g.attributes.position.getZ(i))
      normal.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i))
      // Plain parts look at the middle of the white spot.
      const u = cell ? g.attributes.uv.getX(i) : 0.5,
        v = cell ? g.attributes.uv.getY(i) : 0.5
      uv.push((x + u * w) / sheet, 1 - (y + (1 - v) * h) / sheet)
      color.push(rgb.r, rgb.g, rgb.b)
      light.push(glow)
    }
    if (g.index) for (const i of g.index.array) this.index.push(first + i)
    else for (let i = 0; i < g.attributes.position.count; i++) this.index.push(first + i)
    return this
  }
  box(w, h, d, x, y, z, tone, more = {}) {
    return this.add(unit, tone, { ...more, at: [x, y, z], scale: [w, h, d] })
  }
  // An upright round part from y to y + h.
  post(r0, r1, h, x, y, z, tone, sides = 8, more = {}) {
    return this.add(new T.CylinderGeometry(r1, r0, h, sides, 1, !more.lid), tone, { ...more, at: [x, y + h / 2, z] })
  }
  // A pipe along points.
  pipe(points, r, tone, sides = 5, end = r) {
    const p = points.map((q) => new T.Vector3(...q))
    for (let i = 1; i < p.length; i++) {
      const d = p[i].clone().sub(p[i - 1]),
        l = d.length()
      const from = r + ((end - r) * (i - 1)) / (p.length - 1),
        to = r + ((end - r) * i) / (p.length - 1)
      const m = new T.Matrix4().compose(
        p[i - 1].clone().addScaledVector(d, 0.5),
        new T.Quaternion().setFromUnitVectors(up, d.normalize()),
        new T.Vector3(1, 1, 1),
      )
      this.add(new T.CylinderGeometry(to, from, l + r * 0.5, sides, 1, true), tone, { matrix: m })
    }
    return this
  }
  // A picture on a plate, seen from the front (turn 0 looks at the road).
  picture(cell, w, h, x, y, z, turn = 0, glow = 0, tone = 0xffffff) {
    return this.add(sheetPlane, tone, { at: [x, y, z], turn: [0, turn, 0], scale: [w, h, 1], cell, glow })
  }
  round(cell, r, x, y, z, turn = 0) {
    return this.add(disc, 0xffffff, { at: [x, y, z], turn: [0, turn, 0], scale: [r * 2, r * 2, 1], cell })
  }
  turned(profile, sides, tone, more = {}) {
    return this.add(new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), sides), tone, more)
  }
  // Boxes in the format of the street batch: centre, size, angle, colour, roll.
  boxes(list) {
    for (const [x, y, z, w, h, d, a, tone, roll = 0] of list)
      this.box(w, h, d, x, y, z, tone, { turn: [0, a, roll], glow: tone === 0xffebbf ? 1 : 0 })
    return this
  }
  // A bush or a cushion of flowers: a dark ball under many small leaves, each
  // one triangle that lies loosely on it.
  bush(x, y, z, w, h, d, tones, seed, leaves, size) {
    this.add(new T.IcosahedronGeometry(1, 1), tones[0], { at: [x, y, z], scale: [w * 0.86, h * 0.86, d * 0.86] })
    const { position, normal, uv, color, glow } = this.lists
    const out = new T.Vector3(),
      along = new T.Vector3(),
      side = new T.Vector3(),
      rgb = new T.Color(),
      [a, b, c, e] = cells.white
    for (let k = 0; k < leaves; k++) {
      // Evenly over the ball, without its foot.
      const v = 1 - (1.35 * (k + 0.5)) / leaves,
        turn = k * 2.39996 + seeded(seed + k),
        r = Math.sqrt(Math.max(0, 1 - v * v))
      out.set(Math.cos(turn) * r, v, Math.sin(turn) * r)
      const px = x + out.x * w,
        py = y + out.y * h,
        pz = z + out.z * d
      along.set(seeded(seed + k * 2.1) - 0.5, seeded(seed + k * 3.3) - 0.2, seeded(seed + k * 4.7) - 0.5)
      along.addScaledVector(out, 0.45 - along.dot(out)).normalize()
      side.crossVectors(out, along).normalize()
      const l = size * (0.75 + 0.6 * seeded(seed + k * 5.1)),
        first = position.length / 3
      for (const [s, t] of [[-0.3, -0.35], [0.3, -0.35], [0, 0.65]]) position.push(px + (along.x * t - side.x * s) * l, py + (along.y * t - side.y * s) * l, pz + (along.z * t - side.z * s) * l)
      // Leaves catch the light from above on all sides.
      out.y += 0.6
      out.normalize()
      rgb.set(tones[1 + Math.floor(seeded(seed + k * 7.7) * (tones.length - 1))])
      for (let i = 0; i < 3; i++) {
        normal.push(out.x, out.y, out.z)
        uv.push((a + c / 2) / sheet, 1 - (b + e / 2) / sheet)
        color.push(rgb.r, rgb.g, rgb.b)
        glow.push(0)
        this.index.push(first + i)
      }
    }
    return this
  }
  done() {
    const g = new T.BufferGeometry()
    for (const [name, list] of Object.entries(this.lists))
      g.setAttribute(name, new T.Float32BufferAttribute(list, name === 'uv' ? 2 : name === 'glow' ? 1 : 3))
    g.setIndex(this.index)
    g.computeBoundingBox()
    g.computeBoundingSphere()
    return g
  }
}
const unit = new T.BoxGeometry(1, 1, 1),
  sheetPlane = new T.PlaneGeometry(1, 1),
  disc = new T.CircleGeometry(0.5, 18)
const seeded = (n) => {
  const v = Math.sin(n * 127.1) * 43758.5453
  return v - Math.floor(v)
}

// ---------------------------------------------------------------- lamps

// Where the light of each lamp comes from: along the kerb, height, to the road.
export const lights = {
  avenue: [[-0.46, 9.86, 2.35], [0.46, 9.86, 2.35]],
  double: [[0, 9.78, 2.3], [0, 9.78, -2.3]],
  trolley: [[-0.46, 9.38, 2.3], [0.46, 9.38, 2.3]],
  single: [[0, 7.93, 1.86]],
  classic: [[-0.78, 4.816, 0], [0, 5.342, 0], [0.78, 4.816, 0]],
  crown: [0, 1, 2, 3, 4].map((k) => (k ? [Math.cos((k * Math.PI) / 2) * 0.92, 7.62, Math.sin((k * Math.PI) / 2) * 0.92] : [0, 8.56, 0])),
  globe: [[0, 3.62, 0]],
  disc: [[0, 4.12, 0]],
  wood: [[0, 6.42, 1.36]],
  concrete: [[0, 6.72, 1.5]],
}
// The wires of the trolleybus hang from this arm: height and distances from the pole.
export const hanger = { y: 6.02, near: 3.97, far: 4.57 }

function head(s, x, y, z, turn, far) {
  s.box(0.27, 0.085, 0.66, x, y + 0.05, z, far ? steel : 0x7d8182, { turn: [0, turn, 0] })
  s.box(0.2, 0.024, 0.5, x, y - 0.003, z, led, { turn: [0, turn, 0], glow: 1 })
}
function foot(s, r, tone) {
  s.box(r * 3.4, 0.05, r * 3.4, 0, 0.025, 0, 0x77797a)
  s.post(r * 1.32, r * 1.32, 0.95, 0, 0, 0, tone, 8)
  s.box(0.11, 0.3, 0.03, 0, 0.62, r * 1.3, 0x808381)
}
const masts = {
  avenue(s, far) {
    s.post(0.125, 0.06, 9.45, 0, 0, 0, steel, far ? 4 : 9)
    if (!far) foot(s, 0.125, steel)
    for (const k of [-1, 1]) {
      s.pipe(far ? [[0, 9.2, 0], [k * 0.46, 9.88, 2.1]] : [[0, 9.05, 0], [k * 0.12, 9.5, 0.35], [k * 0.36, 9.8, 1.2], [k * 0.46, 9.9, 2.1]], 0.04, steel, far ? 3 : 6, 0.028)
      head(s, k * 0.46, 9.86, 2.35, 0, far)
    }
  },
  double(s, far) {
    s.post(0.13, 0.062, 9.5, 0, 0, 0, steel, far ? 4 : 9)
    if (!far) foot(s, 0.13, steel)
    for (const k of [-1, 1]) {
      s.pipe(far ? [[0, 9.3, 0], [0, 9.8, k * 2.05]] : [[0, 9.05, 0], [0, 9.5, k * 0.42], [0, 9.74, k * 1.2], [0, 9.82, k * 2.05]], 0.042, steel, far ? 3 : 6, 0.03)
      head(s, 0, 9.78, k * 2.3, 0, far)
    }
  },
  // The tall pale mast that carries the light, the trolleybus wires and a
  // bundle of cables, as on Mashtots.
  trolley(s, far) {
    const pale = 0xb3b2ac
    s.post(0.175, 0.105, 9.1, 0, 0, 0, pale, far ? 4 : 10)
    for (const k of [-1, 1]) {
      s.pipe(far ? [[0, 8.9, 0], [k * 0.46, 9.4, 2.05]] : [[0, 8.75, 0], [k * 0.14, 9.12, 0.4], [k * 0.4, 9.34, 1.25], [k * 0.46, 9.42, 2.05]], 0.04, pale, far ? 3 : 6, 0.03)
      head(s, k * 0.46, 9.38, 2.3, 0, far)
    }
    s.pipe([[0, 6.42, 0], [0, 6.42, 4.86]], 0.034, dark, far ? 3 : 5)
    if (far) return
    s.box(0.5, 0.06, 0.5, 0, 0.03, 0, concrete)
    s.pipe([[0, 7.62, 0.1], [0, 6.46, 3.4]], 0.012, dark, 3)
    for (const y of [6.42, 7.6, 8.4]) s.post(0.165, 0.165, 0.07, 0, y, 0, dark, 8)
    for (const z of [hanger.near, hanger.far]) {
      s.post(0.02, 0.02, 0.34, 0, hanger.y + 0.05, z, dark, 4)
      s.post(0.045, 0.045, 0.1, 0, hanger.y + 0.24, z, 0x6a3f2c, 5)
    }
    s.box(0.24, 0.42, 0.17, 0, 2.7, -0.22, 0xa3a5a2)
    s.picture('timetable', 0.21, 0.29, 0, 1.55, 0.172, 0, 0, 0xd8d8d4)
  },
  single(s, far) {
    s.post(0.092, 0.052, 7.35, 0, 0, 0, 0xa5a8a5, far ? 4 : 8)
    if (!far) foot(s, 0.092, 0xa5a8a5)
    s.pipe(far ? [[0, 7.3, 0], [0, 7.98, 1.6]] : [[0, 7.3, 0], [0, 7.66, 0.14], [0, 7.88, 0.5], [0, 7.98, 1.0], [0, 7.98, 1.62]], 0.045, 0xa5a8a5, far ? 3 : 6, 0.032)
    head(s, 0, 7.93, 1.86, 0, far)
  },
  // Abovyan: the black post with three lanterns, the shape the game had.
  classic(s, far) {
    const list = []
    lanterns(list, 0, 0, 0)
    s.boxes(far ? list.filter(([, , , w, h, d, , tone]) => tone !== 0xba9457 && Math.max(w, h, d) > 0.4) : list)
  },
  // Mashtots by Buzand and Aram: a tall black candelabrum with five lanterns.
  crown(s, far) {
    if (far) s.post(0.17, 0.09, 7.9, 0, 0, 0, black, 4)
    else {
      s.turned([[0.36, 0], [0.36, 0.16], [0.26, 0.3], [0.24, 0.95], [0.29, 1.02], [0.17, 1.14], [0.14, 1.6], [0.12, 4.2], [0.155, 4.28], [0.115, 4.4], [0.095, 6.3], [0.16, 6.42], [0.1, 6.6], [0.08, 7.7], [0.13, 7.78], [0.05, 8.1]], 9, black)
    }
    for (const [x, y, z] of lights.crown) {
      if (x || z) {
        const [a, b] = [x / 0.92, z / 0.92]
        s.pipe(far ? [[0, 6.6, 0], [x, 7.2, z]] : [[0, 6.45, 0], [a * 0.45, 6.62, b * 0.45], [a * 0.82, 6.86, b * 0.82], [x, 7.3, z]], 0.036, black, far ? 3 : 5)
        if (!far) s.pipe([[a * 0.1, 7.05, b * 0.1], [a * 0.42, 7.16, b * 0.42], [a * 0.5, 6.9, b * 0.5], [a * 0.36, 6.82, b * 0.36]], 0.02, black, 4)
      }
      const sides = far ? 4 : 6
      s.post(0.11, 0.11, 0.05, x, y - 0.28, z, black, sides)
      s.post(0.115, 0.2, 0.44, x, y - 0.24, z, 0xf4ead2, sides, { glow: 1 })
      s.post(0.24, 0.05, 0.2, x, y + 0.2, z, black, sides)
      if (!far) s.post(0.03, 0.01, 0.16, x, y + 0.38, z, black, 4)
    }
  },
  globe(s, far) {
    s.post(0.055, 0.04, 3.42, 0, 0, 0, 0x2f3a36, far ? 3 : 7)
    if (!far) {
      s.post(0.1, 0.07, 0.5, 0, 0, 0, 0x2f3a36, 7, { lid: true })
      s.post(0.09, 0.12, 0.09, 0, 3.36, 0, 0x2f3a36, 7, { lid: true })
    }
    s.add(new T.SphereGeometry(0.215, far ? 5 : 10, far ? 4 : 7), 0xf6f2e6, { at: [0, 3.62, 0], glow: 1 })
  },
  disc(s, far) {
    s.post(0.06, 0.045, 4.1, 0, 0, 0, 0x55595b, far ? 3 : 7)
    if (!far) s.box(0.24, 0.03, 0.24, 0, 0.015, 0, 0x55595b)
    s.post(0.37, 0.33, 0.08, 0, 4.16, 0, 0x4b4f51, far ? 6 : 12, { lid: true })
    s.post(0.3, 0.3, 0.05, 0, 4.12, 0, led, far ? 6 : 12, { lid: true, glow: 1 })
  },
  wood(s, far) {
    const bark = 0x5f4b3a
    s.post(0.145, 0.1, 8.7, 0, 0, 0, bark, far ? 4 : 7)
    s.box(0.1, 0.1, 1.5, 0, 8.05, 0, bark)
    s.pipe([[0, 6.2, 0], [0, 6.62, 0.7], [0, 6.56, 1.34]], 0.024, 0x6f7270, far ? 3 : 4)
    s.post(0.16, 0.05, 0.14, 0, 6.46, 1.36, 0x6f7270, far ? 4 : 7)
    s.post(0.12, 0.12, 0.03, 0, 6.44, 1.36, led, far ? 4 : 6, { lid: true, glow: 1 })
    if (far) return
    for (const z of [-0.66, -0.24, 0.24, 0.66]) s.post(0.045, 0.03, 0.15, 0, 8.1, z, 0xe5e3da, 5)
    s.box(0.26, 0.36, 0.17, 0, 2.05, -0.18, 0x9a9d9a)
    s.pipe([[0.05, 2.2, -0.14], [0.05, 7.9, -0.1]], 0.014, black, 3)
  },
  concrete(s, far) {
    s.post(0.2, 0.125, 8.9, 0, 0, 0, concrete, 4, { turn: [0, Math.PI / 4, 0], lid: true })
    s.box(0.08, 0.08, 1.4, 0, 8.32, 0, 0x6d6f6e)
    s.pipe([[0, 6.4, 0], [0, 6.8, 0.6], [0, 6.84, 1.3]], 0.026, 0x8a8d8b, far ? 3 : 5)
    head(s, 0, 6.72, 1.5, 0, far)
    if (far) return
    for (const z of [-0.62, -0.22, 0.22, 0.62]) s.post(0.045, 0.03, 0.15, 0, 8.36, z, 0xe5e3da, 5)
    // The steps for the fitter and the box of the meters.
    for (const y of [5.2, 5.75, 7.0, 7.55]) s.box(0.34, 0.03, 0.03, 0, y, 0.17, 0x6d6f6e)
    s.box(0.34, 0.46, 0.18, 0, 1.9, -0.24, 0x8f9390)
  },
}

// ---------------------------------------------------------------- pavement

const pole = (s, h, tone = 0x9c9f9e) => s.post(0.032, 0.032, h, 0, 0, 0, tone, 6)
// A plate with its picture to one side and grey sheet metal behind.
function sign(s, kind, r, y) {
  if (kind === 'main') {
    for (const [turn, tone] of [[0, 0], [Math.PI, 0x8f9294]])
      s.add(sheetPlane, tone || 0xffffff, { at: [turn ? -0.0 : 0, y, turn ? 0.034 : 0.05], turn: [0, turn, Math.PI / 4], scale: [r * 1.6, r * 1.6, 1], cell: tone ? undefined : 'main' })
  } else if (kind === 'crossing' || kind === 'parking') {
    s.box(r * 2, r * 2, 0.012, 0, y, 0.04, 0x8f9294)
    s.picture(kind, r * 2, r * 2, 0, y, 0.052)
  } else {
    s.add(disc, 0x8f9294, { at: [0, y, 0.034], turn: [0, Math.PI, 0], scale: [r * 2, r * 2, 1] })
    s.round(kind, r, 0, y, 0.05)
  }
}
// Blossoms on the cushions, [x, z, height] of the ground below them from "over".
function blossoms(s, n, w, d, over, tones, seed) {
  for (let k = 0; k < n; k++) {
    const x = (seeded(seed + k * 1.7) - 0.5) * w,
      z = (seeded(seed + k * 3.1) - 0.5) * d
    s.add(new T.TetrahedronGeometry(0.03 + 0.016 * seeded(seed + k * 5)), tones[Math.floor(seeded(seed + k * 7) * tones.length)], { at: [x, over(x, z), z], turn: [seeded(k) * 3, seeded(k * 5) * 6, 0] })
  }
}
function poster(s, cell, old) {
  const frame = old ? 0x1d3a2c : 0x1b1c1e
  s.box(0.95, 0.42, 0.13, 0, 0.21, 0, old ? frame : 0x8d8f90)
  s.box(1.3, 1.98, 0.15, 0, 1.4, 0, frame)
  if (old) {
    s.box(1.46, 0.12, 0.27, 0, 2.43, 0, frame)
    s.box(1.36, 0.12, 0.2, 0, 2.55, 0, frame)
    for (const x of [-0.66, 0.66]) s.box(0.12, 2.1, 0.2, x, 1.36, 0, frame)
  }
  for (const [z, turn] of [[0.084, 0], [-0.084, Math.PI]]) s.picture(cell, 1.16, 1.72, 0, 1.44, z, turn, 0.42)
}
const things = {
  bench(s) {
    for (const x of [-0.74, 0.74]) {
      s.pipe([[x, 0, 0.24], [x, 0.24, 0.17], [x, 0.43, 0.25]], 0.022, black, 4)
      s.pipe([[x, 0, -0.26], [x, 0.4, -0.18], [x, 0.93, -0.3]], 0.022, black, 4)
      s.pipe([[x, 0.63, -0.24], [x, 0.68, 0.06], [x, 0.43, 0.25]], 0.017, black, 4)
      s.box(0.04, 0.035, 0.44, x, 0.42, 0.03, black)
    }
    for (let k = 0; k < 4; k++) s.box(1.7, 0.034, 0.095, 0, 0.455, 0.2 - k * 0.112, k % 2 ? wood : 0x7d5030)
    for (let k = 0; k < 3; k++) s.box(1.7, 0.095, 0.03, 0, 0.6 + k * 0.125, -0.215 - k * 0.028, k % 2 ? 0x7d5030 : wood, { turn: [-0.2, 0, 0] })
  },
  benchStone(s) {
    for (const x of [-0.72, 0.72]) s.box(0.34, 0.4, 0.46, x, 0.2, 0, 0x8e8a83)
    for (let k = 0; k < 4; k++) s.box(1.9, 0.055, 0.105, 0, 0.43, 0.18 - k * 0.12, k % 2 ? 0x9a6a42 : wood)
  },
  // Brown laths in a black frame, all over the centre.
  bin(s) {
    s.post(0.185, 0.185, 0.7, 0, 0.06, 0, 0x2b2420, 10)
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6
      s.box(0.082, 0.66, 0.022, Math.sin(a) * 0.205, 0.41, Math.cos(a) * 0.205, k % 3 ? 0x6b3f2a : 0x7a4a31, { turn: [0, a, 0] })
    }
    for (const y of [0.06, 0.72]) s.post(0.226, 0.226, 0.035, 0, y, 0, black, 12)
    s.post(0.216, 0.216, 0.012, 0, 0.7, 0, 0x101010, 10, { lid: true })
  },
  binSteel(s) {
    for (const x of [-0.24, 0.24]) s.post(0.02, 0.02, 0.86, x, 0, 0, dark, 5)
    s.post(0.15, 0.2, 0.52, 0, 0.28, 0, 0x6f7a72, 9, { lid: true })
    s.post(0.185, 0.185, 0.012, 0, 0.795, 0, 0x151616, 9, { lid: true })
  },
  stopPole(s) {
    pole(s, 2.9)
    for (const [z, turn] of [[0.036, 0], [-0.036, Math.PI]]) s.picture('stop', 0.46, 0.69, 0, 2.52, z, turn)
    s.box(0.46, 0.69, 0.05, 0, 2.52, 0, 0x1f4fa3)
    s.picture('timetable', 0.36, 0.48, 0, 1.5, 0.036)
    s.box(0.38, 0.5, 0.04, 0, 1.5, 0, 0x8f9294)
  },
  signal(s) {
    s.post(0.06, 0.05, 3.7, 0, 0, 0, 0x74787a, 7)
    s.box(0.3, 0.96, 0.22, 0, 3.2, 0.1, 0x151616)
    for (const [k, tone] of [0x56a677, 0x604627, 0x692420].entries()) {
      s.add(disc, tone, { at: [0, 2.9 + k * 0.3, 0.216], scale: [0.2, 0.2, 1], glow: k ? 0 : 0.5 })
      s.box(0.24, 0.02, 0.16, 0, 3.02 + k * 0.3, 0.29, 0x151616)
    }
  },
  shelter(s) {
    const frame = 0x43484b
    for (const x of [-2.02, 0, 2.02]) s.box(0.075, 2.36, 0.075, x, 1.18, -0.66, frame)
    for (const x of [-2.02, 2.02]) s.box(0.07, 2.34, 0.07, x, 1.17, 0.36, frame)
    // A roof that bows up in the middle and reaches out to the kerb.
    for (let k = -2; k <= 2; k++) s.box(0.93, 0.055, 1.52, k * 0.89, 2.51 - k * k * 0.026, -0.03, 0x4c5457, { turn: [0, 0, -k * 0.058] })
    s.box(4.4, 0.2, 0.05, 0, 2.34, 0.7, 0x294b7c)
    s.picture('halt', 1.02, 0.19, 0, 2.34, 0.728, 0, 0.3)
    for (const y of [0.32, 2.2]) s.box(4.0, 0.05, 0.05, 0, y, -0.66, frame)
    for (const x of [-0.85, 0.85]) s.box(0.06, 0.42, 0.32, x, 0.21, -0.36, frame)
    for (let k = 0; k < 3; k++) s.box(2.3, 0.045, 0.11, 0, 0.45, -0.24 - k * 0.125, wood)
    // The lit poster closes one end.
    s.box(0.13, 1.95, 1.16, 2.02, 1.2, -0.14, 0x26292b)
    for (const [x, turn] of [[2.09, Math.PI / 2], [1.95, -Math.PI / 2]]) s.picture('poster1', 1.02, 1.68, x, 1.25, -0.14, turn, 0.42)
    s.picture('timetable', 0.5, 0.68, -1.1, 1.45, -0.6)
  },
  // A block of the row in the middle of an avenue: a blue end and a white one, on a
  // foot that is a little wider.
  barrier(s) {
    for (const [w, x, tone] of [[1.5, -1.5, 0x2456a6], [3, 0.75, 0xe4e4de]]) {
      s.box(w, 0.7, 0.28, x, 0.5, 0, tone)
      s.box(w, 0.24, 0.42, x, 0.1, 0, tone)
    }
  },
  crossingSign(s) {
    pole(s, 2.95)
    sign(s, 'crossing', 0.31, 2.6)
  },
  mainSign(s) {
    pole(s, 3.5)
    sign(s, 'main', 0.36, 3.12)
    sign(s, 'crossing', 0.3, 2.36)
  },
  nostopSign(s) {
    pole(s, 2.9)
    sign(s, 'nostop', 0.3, 2.56)
    s.box(0.26, 0.4, 0.012, 0, 2.03, 0.04, 0x8f9294)
    s.picture('arrows', 0.25, 0.38, 0, 2.03, 0.052)
  },
  parkingSign(s) {
    pole(s, 2.75)
    sign(s, 'parking', 0.3, 2.42)
  },
  speedSign(s) {
    pole(s, 3.5)
    sign(s, 'speed', 0.32, 3.12)
    sign(s, 'nostop', 0.3, 2.46)
  },
  bollards(s) {
    for (let k = -2; k <= 2; k++) bollard(s, k * 1.45)
  },
  chain(s) {
    for (let k = -2; k <= 2; k++) chainPost(s, k * 1.5, k < 2)
  },
  // The same posts one by one, for when a car takes some of them along (breakables.js).
  bollard: (s) => bollard(s, 0),
  chainPost: (s) => chainPost(s, 0, true),
  chainEnd: (s) => chainPost(s, 0, false),
  // White on purpose: each one gets its own green or grey.
  cabinet(s) {
    s.box(1.16, 0.16, 0.44, 0, 0.08, 0, 0xb0aba2)
    s.box(1.1, 1.2, 0.38, 0, 0.76, 0, 0xffffff)
    s.box(1.18, 0.06, 0.46, 0, 1.39, 0, 0xdcdcd8)
    s.box(0.016, 1.1, 0.012, 0, 0.75, 0.192, 0x4a4d4c)
    for (const x of [-0.08, 0.08]) s.box(0.024, 0.13, 0.03, x, 0.82, 0.2, 0x53565a)
    for (const x of [-0.3, 0.3]) for (let k = 0; k < 3; k++) s.box(0.3, 0.014, 0.012, x, 1.14 + k * 0.05, 0.192, 0x777a78)
    s.picture('hazard', 0.15, 0.15, -0.3, 0.92, 0.193)
    // The side that drivers see: ribs, a grille, old paper notes.
    for (const x of [-0.545, 0, 0.545]) s.box(0.05, 1.2, 0.03, x, 0.76, -0.192, 0xd2d4d0)
    for (let k = 0; k < 6; k++) s.box(0.36, 0.016, 0.02, -0.27, 1.02 + k * 0.045, -0.192, 0x666966)
    s.picture('hazard', 0.17, 0.17, 0.27, 1.12, -0.194, Math.PI)
    s.picture('notes', 0.33, 0.44, 0.25, 0.72, -0.1935, Math.PI)
    for (const [x, turn] of [[0.553, Math.PI / 2], [-0.553, -Math.PI / 2]]) for (let k = 0; k < 5; k++) s.box(0.24, 0.016, 0.014, x, 0.3 + k * 0.05, 0, 0x666966, { turn: [0, turn, 0] })
  },
  poster0: (s) => poster(s, 'poster0'),
  poster1: (s) => poster(s, 'poster1'),
  poster2: (s) => poster(s, 'poster2'),
  poster3: (s) => poster(s, 'poster3'),
  posterOld0: (s) => poster(s, 'poster1', true),
  posterOld1: (s) => poster(s, 'poster3', true),
  board0: (s) => board(s, 'board0', 'board2'),
  board1: (s) => board(s, 'board1', 'board3'),
  board2: (s) => board(s, 'board2', 'board1'),
  board3: (s) => board(s, 'board3', 'board0'),
  press: (s) => kiosk(s, 'press', 0x4d5a52, 0x2f3b36),
  flowerKiosk: (s) => kiosk(s, 'flowers', 0x5b4436, 0x3d5a35),
  coffee(s) {
    s.box(0.94, 0.14, 0.82, 0, 0.07, 0, 0x26211f)
    s.box(0.9, 1.92, 0.78, 0, 1.1, 0, 0x7a2620)
    s.box(1.0, 0.1, 0.88, 0, 2.09, 0, 0x33201b)
    s.picture('coffee', 0.8, 1.72, 0, 1.14, 0.396, 0, 0.35)
    // Three sides carry the same print, a grille below it.
    for (const [x, z, turn, w] of [[0, -0.396, Math.PI, 0.86], [0.456, 0, Math.PI / 2, 0.74], [-0.456, 0, -Math.PI / 2, 0.74]]) {
      s.picture('cup', w, 1.42, x, 1.3, z, turn)
      for (let k = 0; k < 6; k++) s.box(w * 0.7, 0.018, 0.012, x, 0.24 + k * 0.045, z, 0x2a1512, { turn: [0, turn, 0] })
    }
  },
  // Parked on its stand, leaning a little.
  scooter(s) {
    const lean = 0.07
    for (const x of [-0.46, 0.46]) s.add(new T.CylinderGeometry(0.115, 0.115, 0.05, 10), 0x2c2c2c, { at: [x, 0.115, 0], turn: [Math.PI / 2, 0, 0] })
    s.box(0.68, 0.055, 0.15, -0.02, 0.17, 0, 0xffffff)
    s.box(0.6, 0.012, 0.13, -0.02, 0.204, 0, 0x3a3a3a)
    s.pipe([[0.46, 0.14, 0], [0.4, 0.45, lean * 0.4], [0.31, 1.1, lean]], 0.03, 0xffffff, 6)
    s.pipe([[0.31, 1.1, lean - 0.23], [0.3, 1.13, lean], [0.31, 1.1, lean + 0.23]], 0.017, 0x2c2c2c, 5)
    s.pipe([[-0.1, 0.16, 0.05], [-0.14, 0.01, 0.17]], 0.01, 0x55585a, 3)
  },
  rack(s) {
    for (const x of [-0.8, 0, 0.8]) s.pipe([[x, 0, -0.36], [x, 0.62, -0.36], [x, 0.78, -0.2], [x, 0.78, 0.2], [x, 0.62, 0.36], [x, 0, 0.36]], 0.024, 0xa7abab, 6)
  },
  container(s) {
    const body = new T.CylinderGeometry(0.79, 0.68, 0.98, 4, 1, false).rotateY(Math.PI / 4).toNonIndexed()
    body.computeVertexNormals()
    s.add(body, 0xffffff, { at: [0, 0.66, 0], scale: [1.16, 1, 0.96] })
    s.box(1.36, 0.07, 1.12, 0, 1.17, 0, 0xe2e2e2)
    s.add(new T.CylinderGeometry(0.52, 0.52, 1.26, 10, 1, false, 0, Math.PI), 0xeeeeee, { at: [0, 1.17, 0], turn: [0, 0, Math.PI / 2], scale: [0.34, 1, 1] })
    for (const x of [-0.72, 0.72]) s.box(0.12, 0.06, 0.5, x, 0.98, 0, 0x6a6a6a)
    for (const x of [-0.46, 0.46]) for (const z of [-0.36, 0.36]) s.add(new T.CylinderGeometry(0.09, 0.09, 0.06, 7), 0x3a3a3a, { at: [x, 0.09, z], turn: [0, 0, Math.PI / 2] })
  },
  bed(s) {
    for (const z of [-0.45, 0.45]) s.box(2.6, 0.42, 0.13, 0, 0.21, z, 0x8b8782)
    for (const x of [-1.235, 1.235]) s.box(0.13, 0.42, 0.78, x, 0.21, 0, 0x827e79)
    s.box(2.36, 0.05, 0.8, 0, 0.34, 0, 0x4a3b2d)
    const mounds = [-0.95, -0.47, 0.02, 0.5, 0.96]
    for (const [k, x] of mounds.entries()) s.bush(x, 0.38, k % 2 ? 0.04 : -0.04, 0.29, 0.2, 0.31, [0x2f4424, 0x4c6a35, 0x5c7a3d, 0x3f5b30, 0x6b8a44], k + 3, 30, 0.15)
    const over = (x, z) => 0.41 + 0.2 * Math.sqrt(Math.max(0.08, 1 - Math.min(...mounds.map((m) => ((x - m) / 0.3) ** 2)) - (z / 0.36) ** 2))
    blossoms(s, 36, 2.3, 0.56, over, [0xd8443c, 0xd8443c, 0xf0e6da, 0xe05a78], 41)
  },
  planter(s) {
    s.turned([[0.3, 0], [0.42, 0.1], [0.5, 0.46], [0.53, 0.5], [0.46, 0.52], [0.4, 0.44], [0, 0.44]], 12, 0x9b968d)
    s.bush(0, 0.68, 0, 0.42, 0.36, 0.42, [0x2c4122, 0x46632f, 0x587a3b, 0x3b552b, 0x6f8c4a], 9, 380, 0.15)
  },
  table(s) {
    cafeTable(s)
    for (const [x, turn] of [[-0.68, Math.PI / 2], [0.68, -Math.PI / 2]]) cafeChair(s, x, turn)
  },
  cafeTable,
  cafeChair: (s) => cafeChair(s, 0, 0),
  parasol(s) {
    s.post(0.024, 0.024, 2.6, 0, 0, 0, 0xb5b0a6, 6)
    s.box(0.5, 0.07, 0.5, 0, 0.035, 0, 0x8f8c86)
    s.add(new T.ConeGeometry(1.86, 0.5, 4, 1, true).rotateY(Math.PI / 4).toNonIndexed(), 0xffffff, { at: [0, 2.62, 0] })
    s.add(new T.ConeGeometry(1.86, 0.5, 4, 1, true).rotateY(Math.PI / 4).toNonIndexed().scale(-1, 1, 1), 0xcfc9bf, { at: [0, 2.6, 0] })
    for (const [x, z, w, d] of [[0, 1.31, 2.63, 0.02], [0, -1.31, 2.63, 0.02], [1.31, 0, 0.02, 2.63], [-1.31, 0, 0.02, 2.63]]) s.box(w, 0.2, d, x, 2.29, z, 0xf1ece2)
  },
}
function bollard(s, x) {
  s.turned([[0.085, 0], [0.085, 0.09], [0.055, 0.13], [0.05, 0.72], [0.07, 0.75], [0.06, 0.82], [0, 0.87]], 8, 0x1f2224, { at: [x, 0, 0] })
  s.post(0.0545, 0.0535, 0.07, x, 0.55, 0, 0xe9e7dc, 8)
}
function chainPost(s, x, chain) {
  s.post(0.042, 0.036, 0.82, x, 0, 0, 0x2a2d2f, 6)
  s.add(new T.SphereGeometry(0.056, 7, 5), 0x2a2d2f, { at: [x, 0.85, 0] })
  if (chain) s.pipe([0, 0.25, 0.5, 0.75, 1].map((t) => [x + t * 1.5, 0.74 - 0.72 * t * (1 - t), 0]), 0.013, 0x33373a, 3)
}
function cafeTable(s) {
  s.post(0.34, 0.34, 0.03, 0, 0.72, 0, 0x8c6a49, 10, { lid: true })
  s.post(0.025, 0.025, 0.72, 0, 0, 0, dark, 5)
  s.post(0.2, 0.18, 0.02, 0, 0, 0, dark, 8, { lid: true })
}
function cafeChair(s, x, turn) {
  const c = new T.Matrix4().compose(new T.Vector3(x, 0, 0), new T.Quaternion().setFromAxisAngle(up, turn), new T.Vector3(1, 1, 1))
  const put = (w, h, d, a, b, e, tone) => s.add(unit, tone, { matrix: c.clone().multiply(new T.Matrix4().makeTranslation(a, b, e)).multiply(new T.Matrix4().makeScale(w, h, d)) })
  put(0.42, 0.035, 0.42, 0, 0.45, 0, 0x6b4d36)
  put(0.42, 0.36, 0.03, 0, 0.72, -0.2, 0x6b4d36)
  for (const a of [-0.18, 0.18]) for (const e of [-0.18, 0.18]) put(0.025, 0.45, 0.025, a, 0.22, e, dark)
}
function board(s, front, back) {
  s.post(0.24, 0.22, 3.4, 0, 0, 0, 0x6c7072, 9)
  s.box(1.1, 0.14, 1.1, 0, 0.07, 0, concrete)
  s.box(6.2, 3.2, 0.32, 0, 4.9, 0, 0x5b5f61)
  s.box(6.2, 0.08, 0.9, 0, 3.22, 0, 0x6c7072)
  s.picture(front, 6, 3, 0, 4.9, 0.165, 0, 0.3)
  s.picture(back, 6, 3, 0, 4.9, -0.165, Math.PI, 0.3)
}
function kiosk(s, goods, body, trim) {
  s.box(2.7, 0.12, 2.0, 0, 0.06, 0, 0x8e8a84)
  s.box(2.5, 2.36, 1.8, 0, 1.3, 0, body)
  s.box(2.86, 0.16, 2.16, 0, 2.55, 0, trim)
  s.box(2.6, 0.1, 1.9, 0, 2.67, 0, trim)
  // The counter looks at the walkers, away from the road.
  s.picture(goods, 2.2, 1.18, 0, 1.62, -0.906, Math.PI, 0.5)
  s.box(2.3, 0.05, 0.24, 0, 0.99, -1.0, 0xb8b2a6)
  for (const [x, turn] of [[1.256, Math.PI / 2], [-1.256, -Math.PI / 2]]) s.picture(goods, 1.4, 0.95, x, 1.68, 0, turn, 0.5)
  s.box(2.5, 0.03, 0.75, 0, 2.3, -1.22, trim, { turn: [-0.24, 0, 0] })
  // The back that drivers see: seams, a grille and a picture.
  for (const x of [-0.62, 0.62]) s.box(0.04, 2.3, 0.03, x, 1.28, 0.91, trim)
  for (let k = 0; k < 4; k++) s.box(0.44, 0.03, 0.03, 0.93, 2.02 + k * 0.08, 0.91, trim)
  s.box(1.02, 1.5, 0.05, 0, 1.36, 0.92, trim)
  s.picture(goods === 'press' ? 'poster2' : 'poster1', 0.92, 1.4, 0, 1.36, 0.952, 0, 0.35)
}

export function shelterGlass() {
  const g = new Shape()
  for (const x of [-1.01, 1.01]) g.add(sheetPlane, 0xffffff, { at: [x, 1.26, -0.665], scale: [1.92, 1.8, 1] })
  g.add(sheetPlane, 0xffffff, { at: [-2.02, 1.26, -0.15], turn: [0, Math.PI / 2, 0], scale: [0.94, 1.8, 1] })
  return g.done()
}
// Every shape by name. Lamps have a second, plain one for the distance.
export function oneShape(name) {
  const s = new Shape()
  things[name](s)
  return s.done()
}
export function allShapes() {
  const list = new Map()
  for (const [name, draw] of Object.entries(masts)) {
    const near = new Shape(),
      far = new Shape()
    draw(near, false)
    draw(far, true)
    list.set(name, near.done()).set(name + ' far', far.done())
  }
  for (const [name, draw] of Object.entries(things)) {
    const s = new Shape()
    draw(s)
    list.set(name, s.done())
  }
  return list
}

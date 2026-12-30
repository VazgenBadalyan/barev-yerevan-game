// The furniture of the workshop: work tables of pine, shelves on white brackets, open racks,
// chairs with a shell, the deck chair, the low table of the wheel. k is a heap of
// outingKit.js, on the surfaces, plan what stops the feet, blocks what stops the light.
import * as T from 'three'
import { phone } from './engine.js'

const { PI, sin, cos, max, abs } = Math
const worn = new T.Color(), dusty = new T.Color(0xe9ddd3), slip = new T.Color(0xdfe1ee)

export function furniture({ k, on, plan, blocks }) {
  const { pine, matte, gloss } = on
  const block = (x, y, z, w, h, d) => blocks.push([x - w / 2, x + w / 2, y - h / 2, y + h / 2, z - d / 2, z + d / 2])
  let shift = 0
  // A board: the grain runs along its longest side, and no two show the same piece of it.
  function plank(x, y, z, w, h, d, { colour = 0xd8b07a, m = pine, pale = 0.45, dust = dusty, cut = phone ? 0.8 : 0.32, ...turn } = {}) {
    const g = new T.BoxGeometry(w, h, d, max(1, Math.ceil(w / cut)), 1, max(1, Math.ceil(d / cut))), { position: p, normal: n, uv } = g.attributes
    const size = [w, h, d], long = size.indexOf(max(w, h, d))
    shift = (shift + 0.377) % 1
    for (let i = 0; i < p.count; i++) {
      const at = [p.getX(i), p.getY(i), p.getZ(i)], out = [n.getX(i), n.getY(i), n.getZ(i)].findIndex((q) => abs(q) > 0.5)
      const rest = [0, 1, 2].filter((q) => q !== long && q !== out)
      uv.setXY(i, out === long ? at[rest[0]] / 0.6 + shift : at[long] / 1.3 + shift, at[rest.at(-1)] / 0.62 + shift * 3)
    }
    // Pine that has stood in the sun and in dust of clay for years is pale.
    k.add(m, g, x, y, z, { colour: worn.set(colour).lerp(dust, m === pine ? pale : 0).getHex(), ...turn })
  }
  const wood = 0xc9925a
  return {
    plank, block,
    // The long table: a worn top, white from clay, a board below for bottles.
    long({ x, z, w, d, h }) {
      const t = 0.042, n = 5
      // The top is made of boards, each a hair higher or lower.
      for (let i = 0; i < n; i++) plank(x - w / 2 + ((i + 0.5) * w) / n, h - t / 2 - (i % 2) * 0.0012, z, w / n - 0.0025, t, d, { colour: [0xb9ada0, 0xc1b5a7, 0xb3a798, 0xbfb1a0, 0xb8ab9b][i], pale: 0.84, dust: slip, cut: phone ? 0.6 : 0.2 })
      for (const s of [-1, 1]) {
        plank(x + s * (w / 2 - 0.05), h - t - 0.055, z, 0.028, 0.11, d - 0.12, { colour: wood })
        plank(x, h - t - 0.055, z + s * (d / 2 - 0.05), w - 0.12, 0.11, 0.028, { colour: wood })
        for (const q of [-1, 1]) plank(x + s * (w / 2 - 0.055), (h - t) / 2, z + q * (d / 2 - 0.055), 0.075, h - t, 0.075, { colour: 0xc08a55 })
        plank(x + s * (w / 2 - 0.075), 0.2, z, 0.028, 0.07, d - 0.18, { colour: wood })
      }
      const shelf = 4
      for (let i = 0; i < shelf; i++) plank(x - w / 2 + 0.07 + ((i + 0.5) * (w - 0.14)) / shelf, 0.248, z, (w - 0.14) / shelf - 0.012, 0.022, d - 0.1, { colour: [0xc59a68, 0xbd9364, 0xc9a273, 0xc09768][i] })
      block(x, h - 0.03, z, w, 0.06, d)
      block(x, 0.248, z, w - 0.14, 0.022, d - 0.1)
      plan.wall(x, z, w - 0.02, d - 0.02, { h, clear: true })
    },
    // The other table: thick square legs, two and two joined by rails.
    strong({ x, z, w, d, h }) {
      const t = 0.045, n = 4
      for (let i = 0; i < n; i++) plank(x - w / 2 + ((i + 0.5) * w) / n, h - t / 2 - (i % 2) * 0.001, z, w / n - 0.002, t, d, { colour: [0xc4ad91, 0xccb498, 0xbfa78b, 0xc8b095][i], pale: 0.8, dust: slip, cut: phone ? 0.6 : 0.2 })
      for (const q of [-1, 1]) {
        const at = z + q * (d / 2 - 0.2)
        for (const s of [-1, 1]) plank(x + s * (w / 2 - 0.13), (h - t) / 2, at, 0.1, h - t, 0.09, { colour: 0xc79358 })
        plank(x, h - t - 0.05, at, w - 0.06, 0.1, 0.07, { colour: 0xcb985e })
        plank(x, 0.13, at, w - 0.1, 0.09, 0.07, { colour: 0xbf8c54 })
      }
      plank(x, 0.42, z, 0.09, 0.07, d - 0.36, { colour: 0xc79358 })
      block(x, h - 0.03, z, w, 0.06, d)
      plan.wall(x, z, w - 0.02, d - 0.02, { h, clear: true })
    },
    // A bench along the wall under the windows, its front hung with linen.
    counter({ x0, x1, z0, z1, h }) {
      const x = (x0 + x1) / 2, z = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) plank(x0 + (w * (i + 0.5)) / 3, h - 0.017, z0 + (d * (j + 0.5)) / 2, w / 3 - 0.003, 0.034, d / 2 - 0.002, { colour: [0xcf9f63, 0xd6a96f, 0xca9a60, 0xd3a468, 0xcc9d64, 0xd8ac74][i * 2 + j], cut: phone ? 0.6 : 0.2 })
      for (let i = 0; i <= 3; i++) plank(x0 + 0.04 + ((w - 0.08) * i) / 3, (h - 0.034) / 2, z1 - 0.11, 0.05, h - 0.034, 0.05, { colour: wood })
      block(x, h / 2, z - 0.07, w, h, d - 0.14)
      plan.wall(x, z, w, d, { h, clear: true })
    },
    // One board on the wall, on white steel brackets. side: 1 right wall, -1 left wall.
    board({ side, wall, y, z0, z1, deep = 0.27, rail = null, colour = 0xd3a05c }) {
      const x = wall - side * (deep / 2 + 0.012), long = z1 - z0
      plank(x, y - 0.012, (z0 + z1) / 2, deep, 0.024, long, { colour })
      const at = long < 1 ? [0.2, 0.8] : [0.13, 0.87]
      for (const q of long > 2.4 ? [0.08, 0.5, 0.92] : at) {
        const z = z0 + long * q, c = 0xe8e8e6
        // A bracket: along the board, down the wall, and a rib between them.
        k.box(matte, wall - side * (deep * 0.44), y - 0.029, z, deep * 0.82, 0.01, 0.022, { colour: c })
        if (rail === null) k.box(matte, wall - side * 0.008, y - 0.115, z, 0.012, 0.18, 0.022, { colour: c })
        k.rod(matte, wall - side * 0.014, y - 0.13, z, wall - side * deep * 0.72, y - 0.034, z, 0.006, { colour: c, sides: 5, caps: false })
      }
      block(x, y - 0.012, (z0 + z1) / 2, deep, 0.024, long)
    },
    // Slotted rails that several boards hang on.
    rails({ side, wall, y0, y1, at }) {
      for (const z of at) {
        k.box(matte, wall - side * 0.009, (y0 + y1) / 2, z, 0.014, y1 - y0, 0.026, { colour: 0xe9e9e7 })
        for (let y = y0 + 0.03; y < y1 - 0.02; y += 0.05) if (!phone) k.add(matte, new T.PlaneGeometry(0.005, 0.016), wall - side * 0.0168, y, z, { ry: (-side * PI) / 2, colour: 0x6e6e6c })
      }
    },
    // An open rack of pine. turn: 0 it looks along +z, PI / 2 along +x.
    rack({ x, z, w, d, h, boards, turn = 0, colour = 0xd2a566 }) {
      k.into(x, 0, z, turn)
      for (const a of [-1, 1]) for (const b of [-1, 1]) plank(a * (w / 2 - 0.022), h / 2, b * (d / 2 - 0.016), 0.044, h, 0.032, { colour })
      for (const y of boards) {
        for (let i = 0; i < 3; i++) plank(0, y - 0.01, -d / 2 + ((i + 0.5) * d) / 3, w - 0.006, 0.02, d / 3 - 0.012, { colour: i % 2 ? 0xd8ae72 : 0xcc9d5e })
        for (const a of [-1, 1]) plank(a * (w / 2 - 0.022), y - 0.04, 0, 0.03, 0.04, d - 0.05, { colour })
      }
      k.out()
      const across = abs(sin(turn)) > 0.5, ww = across ? d : w, dd = across ? w : d
      for (const y of boards) block(x, y - 0.01, z, ww, 0.02, dd)
      plan.wall(x, z, ww, dd, { h })
    },
    // A chair with a moulded shell on four wooden legs. It looks along yaw like a person.
    shell({ x, z, yaw, colour = 0xf1f1ee, solid = true }) {
      k.into(x, 0, z, PI - yaw)
      const across = phone ? 6 : 10, along = phone ? 8 : 12, p = [], idx = [], uv = []
      // Its middle line from the front edge of the seat to the top of the back.
      const line = new T.CatmullRomCurve3([[0.235, 0.425], [0.2, 0.448], [0.08, 0.44], [-0.06, 0.428], [-0.15, 0.45], [-0.2, 0.53], [-0.235, 0.67], [-0.262, 0.83]].map(([q, y]) => new T.Vector3(0, y, q)))
      const wide = (t) => (t < 0.5 ? 0.215 + 0.03 * sin(t * PI) : 0.245 - 0.075 * ((t - 0.5) / 0.5) ** 1.6)
      const at = (u, t, off) => {
        const c = line.getPoint(t), back = T.MathUtils.smoothstep(t, 0.42, 0.72), w = wide(t) * (t > 0.93 ? 1 - ((t - 0.93) / 0.07) ** 2 * 0.22 : 1), q = u * u
        const up = (1 - back) * (0.055 * q * q + 0.02 * q), front = back * 0.085 * q, d = line.getTangent(t)
        return [u * w, c.y + up + d.z * off, c.z + front - d.y * off]
      }
      for (const [off, flip] of [[0, false], [0.008, true]]) {
        const base = p.length / 3
        for (let j = 0; j <= along; j++) for (let i = 0; i <= across; i++) p.push(...at((i / across) * 2 - 1, j / along, off)), uv.push(0, 0)
        for (let j = 0; j < along; j++) for (let i = 0; i < across; i++) {
          const a = base + j * (across + 1) + i, b = a + across + 1
          flip ? idx.push(a, b, a + 1, a + 1, b, b + 1) : idx.push(a, a + 1, b, a + 1, b + 1, b)
        }
      }
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      g.setIndex(idx)
      g.computeVertexNormals()
      k.add(gloss, g, 0, 0, 0, { colour })
      for (const a of [-1, 1]) {
        for (const b of [-1, 1]) {
          k.rod(pine, a * 0.115, 0.415, b * 0.1 - 0.01, a * 0.215, 0.012, b * 0.2 - 0.01, 0.0135, { r1: 0.0095, sides: 7, colour: 0xd9b27c })
          k.rod(matte, a * 0.115, 0.4, b * 0.1 - 0.01, a * 0.06, 0.432, b * 0.05, 0.005, { sides: 4, colour: 0x1d1e20 })
        }
        // Black wire crosswise between the legs.
        k.rod(matte, a * 0.14, 0.31, 0.12, -a * 0.14, 0.31, -0.14, 0.0035, { sides: 4, colour: 0x1d1e20, caps: false })
        k.rod(matte, a * 0.18, 0.15, 0.155, a * 0.13, 0.34, -0.13, 0.0035, { sides: 4, colour: 0x1d1e20, caps: false })
      }
      k.out()
      blocks.push([x - 0.2, x + 0.2, 0.42, 0.45, z - 0.2, z + 0.2])
      if (solid) plan.round(x, z, 0.24, { h: 0.8, clear: true })
    },
    // Canvas between bamboo poles.
    deck({ x, z, yaw }) {
      k.into(x, 0, z, PI - yaw)
      const c = 0xd9b680, w = 0.29
      for (const s of [-1, 1]) {
        k.rod(pine, s * w, 0.02, 0.56, s * w, 1.02, -0.46, 0.0165, { sides: 8, colour: c })
        k.rod(pine, s * (w - 0.045), 0.02, -0.44, s * (w - 0.045), 0.46, 0.5, 0.0165, { sides: 8, colour: 0xd2ad74 })
        k.rod(pine, s * (w + 0.028), 0.74, -0.18, s * (w + 0.028), 0.12, -0.36, 0.011, { sides: 6, colour: c })
        // Knots of the bamboo.
        for (let i = 1; i < 5; i++) k.rod(pine, s * w, 0.02 + i * 0.2, 0.56 - i * 0.204, s * w, 0.035 + i * 0.2, 0.545 - i * 0.204, 0.0185, { sides: 8, colour: 0xc39c62 })
      }
      for (const [y, q, a] of [[1.0, -0.44, w], [0.45, 0.485, w], [0.04, 0.54, w], [0.05, -0.41, w - 0.04], [0.13, -0.355, w + 0.03]]) k.rod(pine, -a - 0.03, y, q, a + 0.03, y, q, 0.0135, { sides: 8, colour: c })
      const sag = new T.CatmullRomCurve3([[0.485, 0.468], [0.36, 0.37], [0.14, 0.3], [-0.08, 0.37], [-0.26, 0.6], [-0.44, 1.016]].map(([q, y]) => new T.Vector3(0, y, q))).getPoints(phone ? 10 : 20)
      const p = [], uv = [], idx = [], rows = sag.length, cols = 6
      for (const off of [0, -0.006]) for (const [j, q] of sag.entries()) for (let i = 0; i <= cols; i++) {
        const u = (i / cols) * 2 - 1
        p.push(u * (w - 0.055), q.y + off - 0.012 * (1 - u * u) * sin((j / rows) * PI), q.z)
        uv.push(0, 0)
      }
      for (let s = 0; s < 2; s++) for (let j = 0; j + 1 < rows; j++) for (let i = 0; i < cols; i++) {
        const a = s * rows * (cols + 1) + j * (cols + 1) + i, b = a + cols + 1
        s ? idx.push(a, b, a + 1, a + 1, b, b + 1) : idx.push(a, a + 1, b, a + 1, b + 1, b)
      }
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      g.setIndex(idx)
      g.computeVertexNormals()
      k.add(matte, g, 0, 0, 0, { colour: 0xf0eee7 })
      k.out()
      blocks.push([x - 0.25, x + 0.25, 0.36, 0.38, z - 0.35, z + 0.35])
      plan.wall(x, z, 0.62, 1.04, { turn: PI - yaw, h: 0.9, clear: true })
    },
    // The low black table of the wheel with its basin.
    wheelTable({ x, y, z }) {
      const top = y - 0.085
      k.box(gloss, x - 0.02, top - 0.014, z, 0.5, 0.026, 0.62, { colour: 0xcfccb4, soft: 0.006 })
      for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(matte, x - 0.02 + a * 0.215, (top - 0.028) / 2, z + b * 0.275, 0.042, top - 0.028, 0.042, { colour: 0x1f2124 })
      for (const b of [-1, 1]) k.box(matte, x - 0.02, top - 0.06, z + b * 0.275, 0.4, 0.06, 0.02, { colour: 0x232528 })
      k.box(matte, x - 0.23, top - 0.06, z, 0.02, 0.06, 0.52, { colour: 0x232528 })
      // The motor below, with its belt box.
      k.box(gloss, x - 0.02, top - 0.17, z, 0.26, 0.24, 0.3, { colour: 0x2f3338, soft: 0.02 })
      const basin = [[0.05, top], [0.185, top], [0.222, top + 0.03], [0.236, y + 0.024], [0.244, y + 0.026], [0.246, y + 0.02], [0.23, y + 0.016], [0.212, top + 0.034], [0.18, top + 0.012], [0.05, top + 0.012]]
      for (const list of [basin.slice(0, 5), basin.slice(4)]) k.add(gloss, new T.LatheGeometry(list.map(([a, b]) => new T.Vector2(a, b)), phone ? 20 : 36), x, 0, z, { colour: 0xb9bfbf })
      // Grey water at its bottom.
      k.add(gloss, new T.CircleGeometry(0.2, phone ? 18 : 32), x, top + 0.024, z, { rx: -PI / 2, colour: 0x8d8b87 })
      // The pedal, and a cable that goes to the wall.
      k.box(gloss, x + 0.34, 0.035, z - 0.3, 0.26, 0.03, 0.12, { colour: 0x33373c, rz: 0.12, soft: 0.008 })
      k.box(matte, x + 0.34, 0.012, z - 0.3, 0.28, 0.022, 0.13, { colour: 0x1d1f22 })
      blocks.push([x - 0.24, x + 0.24, top - 0.03, top + 0.03, z - 0.28, z + 0.28])
      plan.wall(x - 0.02, z, 0.5, 0.62, { h: 0.6, clear: true })
    },
    // A cable on the floor or the wall, through several points.
    cable(points, r = 0.0045, colour = 0x1c1d1f) {
      k.add(matte, new T.TubeGeometry(new T.CatmullRomCurve3(points.map((q) => new T.Vector3(...q))), points.length * (phone ? 3 : 6), r, 5), 0, 0, 0, { colour })
    },
    stool({ x, z, h, r = 0.17, colour = 0xcf9d62 }) {
      k.add(pine, new T.CylinderGeometry(r, r, 0.03, phone ? 14 : 24), x, h - 0.015, z, { colour })
      for (let i = 0; i < 4; i++) {
        const a = PI / 4 + (i * PI) / 2
        k.rod(pine, x + cos(a) * r * 0.62, h - 0.03, z + sin(a) * r * 0.62, x + cos(a) * r * 1.05, 0, z + sin(a) * r * 1.05, 0.014, { sides: 7, colour: 0xc4915a })
      }
      blocks.push([x - r, x + r, h - 0.03, h, z - r, z + r])
      plan.round(x, z, r, { h, clear: true })
    },
  }
}

// Linen gathered on a string, before the open boards of the counter. Soft folds that run
// together on the way down, no two of the same width.
export function gathered({ x0, x1, z1, h }, m) {
  const p = [], uv = [], c = [], idx = [], across = phone ? 280 : 520, rows = phone ? 3 : 5, wide = x1 - x0 - 0.06, top = h - 0.036, foot = 0.018
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= across; i++) {
    const v = j / rows, s = (i / across) * wide
    const large = s * 27 + 2.3 * sin(s * 4.7) + 1.5 * sin(s * 11.3 + 1) + v * (1.1 * sin(s * 7.3) + 0.7 * sin(s * 2.9 + 2)), fine = s * 49 + 1.9 * sin(s * 8.1 + 2) + v * 0.9 * sin(s * 5.5)
    const calm = 0.62 + 0.38 * sin(s * 3.1 + 0.8 * sin(s * 7.9)), fold = (0.7 * abs(cos(large)) ** 0.8 + 0.3 * (0.5 + 0.5 * sin(fine))) * calm + (1 - calm) * 0.62
    p.push(x0 + 0.03 + s + 0.02 * v * sin(s * 1.7) * sin((i / across) * PI), top + (foot - top) * v + (j === rows ? 0.008 * sin(s * 6.3) + 0.005 * fold : 0), z1 - 0.058 + (0.02 + 0.026 * v) * fold + 0.012 * v * sin(s * 4.1))
    uv.push(s, v)
    // Less light in a valley and under the edge of the board.
    const light = (0.64 + 0.36 * fold) * (0.74 + 0.26 * Math.min(1, v * 4))
    c.push(0.86 * light, 0.81 * light ** 1.05, 0.725 * light ** 1.1)
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < across; i++) {
    const a = j * (across + 1) + i, b = a + across + 1
    idx.push(a, b, a + 1, a + 1, b, b + 1)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
  g.setAttribute('glow', new T.BufferAttribute(new Float32Array(p.length), 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  const o = new T.Mesh(g, m)
  o.name = 'gathered linen'
  return o
}

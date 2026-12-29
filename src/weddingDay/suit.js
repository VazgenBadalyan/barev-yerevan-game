// "The suit": Narek at the barber's, the drive to the yard, and the washing that has to be
// off Auntie's line before she has pulled it in.
import * as T from 'three'
import { label as sign, scene, std, V } from '../engine.js'
import { ground } from '../terrain.js'
import { streets } from '../streets.js'
import { actionSound, carHorn, chime, impact, readyHorn, ringing, spoken, whistle } from '../sound.js'
import { file, parts, scoldNames } from './suitVoices.js'
import { barber, courtyard, placeOf } from './places.js'
import { cast, clock, groom, model, person, poses, set, snowy, soft } from './stage.js'
import { guide } from './drives.js'
import { balcony, blocks, cover, covers, flying, inside, line, onLine, rail, roof, solidAt, start, suits, taken, theft, topAt } from './suitPlan.js'

const { world, local } = placeOf(courtyard)
const { sin, cos, min, max, hypot, atan2, abs, PI } = Math
const box = (w, h, d) => new T.BoxGeometry(w, h, d)
const smooth = (k) => { const q = min(1, max(0, k)); return q * q * (3 - 2 * q) }
// The balcony looks over the yard at an angle.
const facing = atan2(balcony.nu, -balcony.nv)

// The three talks: on the phone, at the barber's, and with the suit on. Aram's half is on
// the button.
const talks = {
  call: [
    ['Aram! Where are you? Are you awake?', 'I am now. What happened?'],
    ['Nothing happened. …Something happened. Come to the barber’s on Mashtots.', 'You’re getting a shave? NOW?'],
    ['I’m getting married, aren’t I? Come quick. And not a word to Ani.', 'What am I not telling Ani?'],
    ['Come, and I’ll tell you.', 'I’m on my way'],
  ],
  talk: [
    ['Aram, jan… there is something I have to tell you.', 'Where’s your suit?'],
    ['Vartan has it.', 'Why does Vartan have it?'],
    ['We were playing nardi… and it’s gone.', 'You bet your WEDDING suit?'],
    ['His wife washed it and hung it out. Go, take it, come back. She doesn’t know you.', 'You mean steal it?'],
    ['It’s not stealing. It’s mine. Almost.', 'Give me the keys'],
  ],
  after: [
    ['', 'Now you look like a groom'],
    ['Wait… wait. Aram. Where’s the ring?', 'You’re asking ME?'],
    ['It was in my pocket last night. I showed it to everybody.', 'Who is everybody?'],
    ['The khorovats man, the nardi player, the taxi driver… Come, we’re going to Vernissage.', 'Drive. I’ll shout on the way'],
  ],
}

// A flat shape with round edges, as cloth has them.
function cut(points, deep, round = 0.018) {
  const o = new T.Shape()
  o.moveTo(...points[0])
  for (const q of points.slice(1)) q.length === 2 ? o.lineTo(...q) : q.length === 4 ? o.quadraticCurveTo(...q) : o.bezierCurveTo(...q)
  const g = new T.ExtrudeGeometry(o, { depth: deep, bevelEnabled: round > 0, bevelThickness: round, bevelSize: round, bevelSegments: 4, curveSegments: 14 })
  g.translate(0, 0, -deep / 2)
  return g
}
const mirror = (points) => points.map((q) => q.map((n, i) => (i % 2 ? n : -n)))
// Jacket and trousers on a hanger, as they hang on the line. Its top is at 0.
export function garment(color) {
  return model((put) => {
    const c = new T.Color(color), dark = c.clone().multiplyScalar(0.62), light = c.clone().lerp(new T.Color(0xffffff), 0.025)
    // The hanger.
    put(new T.TorusGeometry(0.035, 0.007, 8, 20, 4.4), 0x9aa0a6, 0, 0.03, 0)
    put(new T.CylinderGeometry(0.006, 0.006, 0.05, 8), 0x9aa0a6, 0, -0.02, 0)
    // Trousers behind it: two legs with a crease, a little apart at the hem.
    for (const s of [-1, 1]) {
      const leg = [[0.012, -0.62], [0.165, -0.62], [0.19, -0.95, 0.158, -1.42], [0.05, -1.42], [0.03, -1, 0.012, -0.62]]
      put(cut(s > 0 ? leg : mirror(leg), 0.03, 0.02), dark.clone().lerp(c, 0.35), 0, 0, -0.035)
      put(new T.CylinderGeometry(0.0035, 0.0035, 0.74, 6), light, s * 0.103, -1.03, 0.004)
    }
    // The body: sloping shoulders, a waist, a rounded hem that opens at the front.
    const half = [[0, -0.075], [0.065, -0.05], [0.15, -0.075, 0.225, -0.125], [0.235, -0.2, 0.2, -0.3], [0.178, -0.44, 0.205, -0.6], [0.215, -0.72, 0.2, -0.75], [0.12, -0.775, 0.055, -0.72], [0.015, -0.62, 0, -0.5]]
    for (const s of [-1, 1]) put(cut(s > 0 ? half : mirror(half), 0.075, 0.024), c)
    // Sleeves: a bend at the elbow and a cuff.
    for (const s of [-1, 1]) {
      const way = new T.CatmullRomCurve3([[0.2, -0.13, 0], [0.262, -0.25, 0], [0.285, -0.42, 0.012], [0.272, -0.6, 0.04], [0.262, -0.7, 0.055]].map(([x, y, z]) => new T.Vector3(s * x, y, z)))
      put(new T.TubeGeometry(way, 22, 0.05, 14), light)
      put(new T.SphereGeometry(0.056, 14, 10), light, s * 0.2, -0.135, 0)
      put(new T.CylinderGeometry(0.046, 0.046, 0.03, 14), 0xf6f3ea, s * 0.261, -0.715, 0.057, -0.2)
      put(new T.CylinderGeometry(0.047, 0.043, 0.012, 14), dark, s * 0.262, -0.697, 0.054, -0.2)
      for (const y of [0, 0.025, 0.05]) put(new T.SphereGeometry(0.006, 8, 6), 0xd9c79a, s * 0.303, -0.68 + y, 0.075)
    }
    // Shirt, tie, lapels, pockets, buttons, and the red flower.
    put(cut([[-0.062, -0.07], [0.062, -0.07], [0.035, -0.22, 0, -0.4], [-0.035, -0.22, -0.062, -0.07]], 0.01, 0.004), 0xf8f6ef, 0, 0, 0.058)
    put(cut([[-0.014, -0.115], [0.014, -0.115], [0.024, -0.3], [0, -0.345], [-0.024, -0.3], [-0.014, -0.115]], 0.006, 0.005), 0x8f1a2c, 0, 0, 0.07)
    put(cut([[-0.02, -0.085], [0.02, -0.085], [0.013, -0.118], [-0.013, -0.118], [-0.02, -0.085]], 0.01, 0.005), 0x8f1a2c, 0, 0, 0.071)
    for (const s of [-1, 1]) {
      const lapel = [[0.05, -0.052], [0.1, -0.075], [0.098, -0.15], [0.128, -0.152], [0.12, -0.27, 0.004, -0.43], [0.02, -0.26, 0.05, -0.052]]
      put(cut(s > 0 ? lapel : mirror(lapel), 0.008, 0.007), dark, 0, 0, 0.066)
      put(cut([[-0.045, 0], [0.045, 0], [0.045, -0.026], [-0.045, -0.026], [-0.045, 0]], 0.004, 0.005), dark, s * 0.115, -0.545, 0.064, 0, 0, s * 0.05)
    }
    for (const y of [-0.455, -0.525]) put(new T.CylinderGeometry(0.011, 0.011, 0.008, 14), 0xd9c79a, 0.014, y, 0.067, PI / 2)
    for (let i = 0; i < 6; i++) put(new T.SphereGeometry(0.016, 10, 8), 0xd41f35, 0.112 + 0.017 * cos(i * 1.05), -0.19 + 0.017 * sin(i * 1.05), 0.083)
    put(new T.SphereGeometry(0.013, 10, 8), 0x9d1024, 0.112, -0.19, 0.094)
    put(cut([[0, 0], [0.02, -0.02, 0.006, -0.05], [-0.012, -0.03, 0, 0]], 0.003, 0.002), 0x3f7a35, 0.116, -0.205, 0.08)
  }, soft)
}
// A piece of cloth with folds, hanging from its upper edge.
const prints = ['#f7f4ec|#8fb0cf|stripe', '#f4e3e3|#c4576b|flower', '#eef3e6|#6f9a5b|flower', '#f3ead2|#c9893f|stripe', '#cfdfea|#5b86ab|stripe', '#d8564a|#f4e9dd|dot']
const papers = new Map()
function paper(look) {
  if (papers.has(look)) return papers.get(look)
  const [back, ink, kind] = prints[look].split('|'), o = document.createElement('canvas'), g = o.getContext('2d')
  o.width = o.height = 256
  g.fillStyle = back
  g.fillRect(0, 0, 256, 256)
  g.fillStyle = ink
  if (kind === 'stripe') for (const [y, h] of [[14, 10], [30, 3], [222, 10], [214, 3]]) g.fillRect(0, y, 256, h)
  else for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
    const x = 21 + i * 43 + (j % 2) * 21, y = 21 + j * 43
    if (kind === 'dot') (g.beginPath(), g.arc(x, y, 7, 0, 7), g.fill())
    else for (let k = 0; k < 5; k++) (g.beginPath(), g.arc(x + 6 * cos(k * 1.257), y + 6 * sin(k * 1.257), 4.4, 0, 7), g.fill())
  }
  const t = new T.CanvasTexture(o)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  papers.set(look, t)
  return t
}
function linen(w, h, look) {
  const g = new T.PlaneGeometry(w, h, Math.ceil(w * 22), Math.ceil(h * 8)), a = g.attributes.position
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i), k = 0.5 - a.getY(i) / h
    // Deeper folds further down, and a hem that is not quite straight.
    a.setZ(i, (0.25 + 0.75 * k) * (0.034 * sin(x * 9.5 + look) + 0.018 * sin(x * 23 + 2 * look + k)))
    a.setX(i, x * (1 - 0.035 * k * k))
    a.setY(i, a.getY(i) - h / 2 - 0.02 * k * sin(x * 5 + look))
  }
  g.computeVertexNormals()
  const o = new T.Mesh(g, std(0xffffff, { map: paper(look), roughness: 0.93, side: T.DoubleSide }))
  o.castShadow = o.receiveShadow = true
  return o
}
// Everything in the yard that does not move, in one drawing.
function yard(cold) {
  const white = 0xf2f5f8, wood = 0x8d6a48, iron = 0x59636a
  return model((put) => {
    const at = (g, c, u, y, v, rx, ry, rz) => put(g, c, u, y, -v, rx, ry, rz)
    const snow = (b, over = 0.12) => cold && at(box(b.w + over, 0.09, b.d + over), white, b.u, b.top + 0.01, b.v)
    for (const b of blocks) {
      if (b.kind === 'crates') {
        const high = b.top / 1.05
        for (const [du, y, dv, s] of [[-0.42, 0.26, 0, 0.52], [0.42, 0.26, 0.05, 0.52], [0, 0.78, 0, 0.5], [-0.42, 0.26, -0.45, 0.5], [0.42, 0.26, -0.45, 0.5], [-0.42, 0.78, -0.3, 0.5], [0.45, 0.78, 0.3, 0.5]]) {
          at(box(s * 1.55, s * high, s * 1.3), wood, b.u + du, y * high, b.v + dv)
          for (const k of [-1, 0, 1]) at(box(s * 1.57, 0.03, s * 1.32), 0x6d4f34, b.u + du, (y + k * s * 0.32) * high, b.v + dv)
        }
      } else {
        at(box(b.w, b.top - 0.12, b.d), 0xa9a08f, b.u, (b.top - 0.12) / 2, b.v)
        at(box(b.w + 0.16, 0.14, b.d + 0.2), 0x6f7478, b.u, b.top - 0.07, b.v)
        for (const s of [-1, 1]) {
          const u = b.u + s * 1.47, f = b.v - b.d / 2 - 0.03
          at(box(2.7, 2.9, 0.07), b.paint, u, 1.47, f)
          at(box(0.05, 2.9, 0.09), 0x20262a, u, 1.47, f - 0.01)
          for (const y of [0.4, 1.45, 2.5]) at(box(2.62, 0.05, 0.1), new T.Color(b.paint).multiplyScalar(0.75), u, y, f - 0.01)
          at(new T.CylinderGeometry(0.05, 0.05, 0.06, 10), 0xc9a24a, u + 0.16, 1.02, f - 0.06, PI / 2)
        }
      }
      snow(b)
    }
    // The racks for the sheets.
    for (const c of covers) {
      for (const k of [-1, 1]) at(new T.CylinderGeometry(0.03, 0.038, cover.high + 0.1, 12), iron, c.u - c.dv * k * (cover.wide / 2 + 0.06), roof + cover.high / 2, c.v + c.du * k * (cover.wide / 2 + 0.06))
      at(new T.CylinderGeometry(0.014, 0.014, cover.wide + 0.14, 8), iron, c.u, roof + cover.high + 0.02, c.v, 0, atan2(c.du, -c.dv), PI / 2)
    }
    // The pole at the far end, with its wheel.
    at(new T.CylinderGeometry(0.06, 0.08, line.y + 0.35, 10), iron, line.to.u, (line.y + 0.35) / 2, line.to.v)
    at(new T.TorusGeometry(0.12, 0.03, 6, 16), 0x3a4045, line.to.u, line.y, line.to.v, PI / 2)
  })
}
// Her balcony, built onto the house years ago without asking anybody. z: away from the wall.
function perch(cold) {
  const { floor: y, deep, wide } = balcony
  return model((put) => {
    const wall = 0xd9c7a6, iron = 0x3f6f63
    put(box(wide + 0.5, 3.5, 0.24), wall, 0, y + 1.45, 0.02)
    put(box(wide, 0.18, deep), 0xa79c8a, 0, y - 0.09, deep / 2)
    for (const s of [-1, 1]) put(box(0.14, 0.16, deep * 1.15), 0x7d7467, s * (wide / 2 - 0.4), y - 0.32, deep * 0.42, 0.5)
    // The door with its strings of beads, and a window.
    put(box(1.12, 2.22, 0.06), 0x5f4634, 0.75, y + 1.11, 0.15)
    put(box(0.94, 2.1, 0.07), 0x120f0e, 0.75, y + 1.05, 0.16)
    for (let i = 0; i < 12; i++) put(box(0.05, 2.02, 0.012), [0xc2456a, 0xe2b04a, 0x4c8f8a][i % 3], 0.33 + i * 0.077, y + 1.08, 0.2)
    put(box(1.3, 1.15, 0.06), 0x5f4634, -1.1, y + 1.5, 0.15)
    put(box(1.14, 0.99, 0.07), 0x9fc0cf, -1.1, y + 1.5, 0.16)
    put(box(0.05, 1, 0.09), 0x5f4634, -1.1, y + 1.5, 0.16)
    // The rail, with a carpet over it, and a roof of iron sheet.
    for (const h of [0.16, 0.98]) (put(box(wide, 0.05, 0.05), iron, 0, y + h, deep - 0.04), [-1, 1].forEach((s) => put(box(0.05, 0.05, deep), iron, s * wide / 2, y + h, deep / 2)))
    for (let i = 0; i <= 22; i++) put(box(0.025, 0.84, 0.025), iron, -wide / 2 + (wide * i) / 22, y + 0.56, deep - 0.04)
    for (const s of [-1, 1]) (put(box(0.07, 2.5, 0.07), iron, s * wide / 2, y + 1.25, deep - 0.04), [0.35, 0.8, 1.2].forEach((z) => put(box(0.025, 0.84, 0.025), iron, s * wide / 2, y + 0.56, z)))
    put(box(1.25, 0.78, 0.03), 0x9d2f35, -1.35, y + 0.62, deep + 0.01)
    for (const q of [0.24, 0.42]) put(box(1.25 - q, 0.78 - q, 0.034), q < 0.3 ? 0xe0b75a : 0x2f4668, -1.35, y + 0.62, deep + 0.012)
    put(box(wide + 0.4, 0.06, deep + 0.35), 0x8a5a44, 0, y + 2.62, deep / 2 + 0.05, 0.12)
    if (cold) put(box(wide + 0.4, 0.09, deep + 0.35), 0xf2f5f8, 0, y + 2.68, deep / 2 + 0.05, 0.12)
    // The wheel the line runs over, a basket, geraniums, and what she throws.
    put(new T.TorusGeometry(0.12, 0.03, 6, 16), 0x3a4045, 0, line.y - 0, deep + 0.16, 0, PI / 2)
    put(box(0.05, 0.05, 0.3), 0x3a4045, 0, line.y, deep + 0.02)
    put(new T.CylinderGeometry(0.3, 0.23, 0.32, 14), 0xb98d54, -1.75, y + 0.16, 0.7)
    put(new T.SphereGeometry(0.25, 10, 6, 0, 7, 0, 1.6), 0xf4f1ea, -1.75, y + 0.24, 0.7)
    for (const x of [0.9, 1.3, 1.7]) (put(box(0.3, 0.18, 0.2), 0xb5573a, x, y + 1.08, deep), put(new T.IcosahedronGeometry(0.15, 1), 0x4f8a3f, x, y + 1.26, deep), put(new T.IcosahedronGeometry(0.06, 1), 0xe0304a, x + 0.05, y + 1.38, deep + 0.05))
    for (let i = 0; i < 12; i++) put(box(0.1, 0.05, 0.25), [0xc2456a, 0x3b6fa5, 0x7a9b4a][i % 3], 1.5 + (i % 4) * 0.13, y + 0.03 + Math.floor(i / 4) * 0.055, 0.6, 0, 0.2 * (i % 2))
  })
}
// The barber's, behind its own shopfront on the avenue: a warm room with a window and a door
// where the house has them. 0 is under the chair; z: towards the street.
const room = { wide: 7.8, back: -1.35, front: 3.5, high: 3 }
function salon() {
  const { wide: w, back, front, high: h } = room, deep = front - back, mid = (front + back) / 2
  return model((put) => {
    const cream = 0xefe3cb, green = 0x2f6d62, wood = 0x7b4a2d, dark = 0x5f3721
    // Tiles, walls with a green panel below, a ceiling with two lamps.
    put(box(w, 0.05, deep), 0xe7e0d2, 0, 0.02, mid)
    for (let i = 0; i < 13; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) put(box(0.6, 0.012, 0.606), 0x3a3f43, -w / 2 + 0.3 + i * 0.6, 0.048, back + 0.303 + j * 0.606)
    put(box(w, h, 0.1), cream, 0, h / 2, back - 0.05)
    for (const x of [-1, 1]) (put(box(0.1, h, deep), cream, x * w / 2, h / 2, mid), put(box(0.04, 0.95, deep), green, x * (w / 2 - 0.06), 0.48, mid), put(box(0.06, 0.05, deep), wood, x * (w / 2 - 0.07), 0.97, mid))
    put(box(w, 0.95, 0.04), green, 0, 0.48, back + 0.01)
    put(box(w, 0.05, 0.06), wood, 0, 0.97, back + 0.02)
    put(box(w, 0.08, deep), 0xf6f1e6, 0, h, mid)
    // The street side: window, door, two windows.
    const holes = [[-3.7, -1.7, 0.75, 2.6], [-1.12, -0.28, 0, 2.45], [-0.1, 1, 0.75, 2.6], [1.6, 3.75, 0.75, 2.6]]
    let x = -w / 2
    for (const [a, b, low, top] of holes) {
      put(box(a - x, h, 0.12), cream, (a + x) / 2, h / 2, front)
      if (low) (put(box(b - a, low, 0.12), green, (a + b) / 2, low / 2, front), put(box(b - a + 0.1, 0.05, 0.3), wood, (a + b) / 2, low, front - 0.08))
      put(box(b - a, h - top, 0.12), cream, (a + b) / 2, (h + top) / 2, front)
      for (const q of [a, b]) put(box(0.07, top - low, 0.16), wood, q, (low + top) / 2, front)
      put(box(b - a, 0.07, 0.16), wood, (a + b) / 2, top, front)
      x = b
    }
    put(box(w / 2 - x, h, 0.12), cream, (w / 2 + x) / 2, h / 2, front)
    // Three places, each with a mirror and a shelf of bottles. Narek has the middle one.
    for (const u of [-2.5, 0, 2.5]) {
      put(box(1.7, 0.07, 0.42), wood, u, 0.86, back + 0.24)
      put(box(1.36, 1.3, 0.06), dark, u, 1.68, back + 0.03)
      put(box(1.2, 1.14, 0.065), 0xc4dbe2, u, 1.68, back + 0.035)
      for (const k of [-0.5, -0.25, 0, 0.25, 0.5]) put(new T.SphereGeometry(0.045, 12, 8), 0xfff1c4, u + k * 1.1, 2.42, back + 0.09)
      for (const [k, y, c] of [[-0.68, 0.22, 0x3b6fa5], [-0.56, 0.16, 0xe2d9c4], [0.5, 0.2, 0x7a9b4a], [0.62, 0.14, 0xc2456a], [0.72, 0.24, 0xd9b25c]]) put(new T.CylinderGeometry(0.035, 0.045, y, 12), c, u + k, 0.9 + y / 2, back + 0.26)
      // The chair.
      const z = u ? 0.15 : 0.1
      put(new T.CylinderGeometry(0.3, 0.34, 0.08, 24), 0xb7bcc1, u, 0.1, z)
      put(new T.CylinderGeometry(0.07, 0.07, 0.36, 16), 0x8d9398, u, 0.3, z)
      put(cut([[-0.29, -0.28], [0.29, -0.28], [0.33, 0, 0.29, 0.28], [-0.29, 0.28], [-0.33, 0, -0.29, -0.28]], 0.09, 0.03), 0x8e2230, u, 0.5, z, PI / 2)
      put(cut([[-0.27, -0.36], [0.27, -0.36], [0.3, 0.2, 0.2, 0.4], [0, 0.46, -0.2, 0.4], [-0.3, 0.2, -0.27, -0.36]], 0.07, 0.03), 0x8e2230, u, 0.93, z - 0.34, -0.12)
      for (const k of [-1, 1]) (put(cut([[-0.24, -0.02], [0.24, -0.02], [0.26, 0.03, 0.2, 0.04], [-0.24, 0.04], [-0.24, -0.02]], 0.06, 0.015), 0x2a2d31, u + k * 0.36, 0.76, z, 0, PI / 2), put(new T.CylinderGeometry(0.02, 0.02, 0.26, 10), 0x8d9398, u + k * 0.36, 0.62, z + 0.16))
      put(box(0.5, 0.04, 0.2), 0x8d9398, u, 0.2, z + 0.52)
    }
    // A bench for those who wait, a coat stand, a plant, a picture of Ararat, a radio.
    put(box(1.8, 0.08, 0.42), wood, -2.75, 0.45, front - 0.42)
    for (const k of [-0.8, 0.8]) put(box(0.06, 0.44, 0.38), dark, -2.75 + k, 0.22, front - 0.42)
    put(new T.CylinderGeometry(0.02, 0.025, 1.75, 10), dark, 3.55, 0.88, 2.7)
    for (let i = 0; i < 5; i++) put(new T.CylinderGeometry(0.012, 0.012, 0.22, 8), dark, 3.55 + 0.09 * cos(i * 1.257), 1.7, 2.7 + 0.09 * sin(i * 1.257), 0.7 * sin(i * 1.257), 0, -0.7 * cos(i * 1.257))
    put(cut([[-0.16, 0], [0.16, 0], [0.24, -0.4, 0.2, -0.95], [-0.2, -0.95], [-0.24, -0.4, -0.16, 0]], 0.1, 0.03), 0x3d5a73, 3.5, 1.68, 2.62)
    put(new T.CylinderGeometry(0.17, 0.13, 0.3, 18), 0xb5573a, 1.3, 0.2, front - 0.35)
    for (let i = 0; i < 9; i++) put(new T.SphereGeometry(0.1, 10, 8).scale(0.45, 2.4, 0.9), i % 2 ? 0x3f7a3a : 0x55944a, 1.3 + 0.13 * cos(i * 0.7), 0.6 + 0.05 * (i % 3), front - 0.35 + 0.13 * sin(i * 0.7), 0.5 * sin(i * 0.7), 0, -0.5 * cos(i * 0.7))
    put(box(0.04, 0.8, 1.15), dark, w / 2 - 0.09, 1.85, 0.9)
    put(box(0.045, 0.7, 1.05), 0x9fc3dc, w / 2 - 0.092, 1.85, 0.9)
    for (const [z, r, y] of [[0.72, 0.34, 0.42], [1.2, 0.2, 0.26]]) {
      put(new T.ConeGeometry(r, y, 4, 1).scale(0.03, 1, 1), 0x6f86a6, w / 2 - 0.12, 1.52 + y / 2, z)
      put(new T.ConeGeometry(r * 0.45, y * 0.45, 4, 1).scale(0.05, 1, 1), 0xffffff, w / 2 - 0.125, 1.52 + y * 0.775, z)
    }
    for (const u of [-1.9, 1.9]) (put(new T.CylinderGeometry(0.012, 0.012, 0.4, 8), 0x2a2d31, u, h - 0.2, 1.2), put(new T.CylinderGeometry(0.08, 0.26, 0.2, 24, 1, true), 0x2f6d62, u, h - 0.45, 1.2), put(new T.SphereGeometry(0.09, 14, 10), 0xfff1c4, u, h - 0.52, 1.2))
  }, indoors)
}
// Lit by its own lamps: the house keeps the sun out.
const indoors = std(0xffffff, { vertexColors: true, roughness: 0.8, side: T.DoubleSide })
indoors.onBeforeCompile = (o) => { o.fragmentShader = o.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3(.42, .385, .33);') }
indoors.customProgramCacheKey = () => 'barber-indoors'
// Red, blue, white: the whole world knows this pole. It hangs by the door.
const stripes = () => model((put) => {
  put(box(0.05, 0.05, 0.26), 0x8d9398, 0, 0.2, -0.12)
  for (let i = 0; i < 12; i++) put(new T.CylinderGeometry(0.09, 0.09, 0.05, 20), [0xc62f36, 0xf4f1ea, 0x2f5597, 0xf4f1ea][i % 4], 0, -0.3 + i * 0.05, 0.04)
  for (const y of [-0.36, 0.3]) put(new T.SphereGeometry(0.1, 14, 10), 0xd9b25c, 0, y, 0.04)
})
const projectile = (kind) => model((put) => {
  if (kind === 'slipper') (put(box(0.15, 0.04, 0.36), 0xc2456a), put(new T.TorusGeometry(0.075, 0.028, 6, 10, PI), 0x8f2347, 0, 0.03, 0.07))
  else (put(new T.CylinderGeometry(0.27, 0.22, 0.08, 20), 0x1d2022), put(new T.CylinderGeometry(0.235, 0.2, 0.082, 20), 0x3a3f43, 0, 0.004), put(box(0.05, 0.03, 0.42), 0x5b3a28, 0, 0.02, 0.45))
})
// Where it is safe: a green place on the roof behind a sheet.
function haven() {
  const o = document.createElement('canvas'), g = o.getContext('2d')
  o.width = 256
  o.height = 200
  g.fillStyle = '#35d07f55'
  g.strokeStyle = '#2fe08a'
  g.lineWidth = 10
  g.setLineDash([26, 15])
  g.beginPath()
  g.roundRect(10, 10, 236, 180, 34)
  g.fill()
  g.stroke()
  const t = new T.CanvasTexture(o)
  t.colorSpace = T.SRGBColorSpace
  return new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 })
}
// The sign over her balcony: an eye, a shut eye, or a warning.
function badge(kind) {
  const o = document.createElement('canvas'), g = o.getContext('2d')
  o.width = o.height = 128
  g.fillStyle = { open: '#e0281e', shut: '#23a566', soon: '#f0a81c' }[kind]
  g.beginPath()
  g.arc(64, 64, 58, 0, 7)
  g.fill()
  g.strokeStyle = g.fillStyle = '#fff'
  g.lineWidth = 8
  g.lineCap = 'round'
  if (kind === 'soon') {
    g.font = '900 84px sans-serif'
    g.textAlign = 'center'
    g.fillText('!', 64, 94)
  } else {
    g.beginPath()
    g.moveTo(24, 64)
    g.quadraticCurveTo(64, kind === 'open' ? 22 : 98, 104, 64)
    if (kind === 'open') g.quadraticCurveTo(64, 106, 24, 64)
    g.stroke()
    if (kind === 'open') (g.beginPath(), g.arc(64, 64, 14, 0, 7), g.fill())
    else for (const [x, y, a, b] of [[38, 78, 30, 92], [64, 84, 64, 100], [90, 78, 98, 92]]) (g.beginPath(), g.moveTo(x, y), g.lineTo(a, b), g.stroke())
  }
  const t = new T.CanvasTexture(o)
  t.colorSpace = T.SRGBColorSpace
  const q = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, sizeAttenuation: false, toneMapped: false }))
  q.scale.setScalar(0.075)
  q.renderOrder = 9
  q.visible = false
  return q
}

export function suit(ctx) {
  const { ui, game } = ctx, p = game.player.pos
  let run = null, made = null, me = { u: 0, v: 0, y: 0, vu: 0, vv: 0 }, last = null, carried = null, prompt = '', t = 0, pant = 9
  let stage = '', said = 0, warned = 0, car = null, home = null, reached = false, left = null, exit = false, score = 0
  const voices = spoken(file, parts), at = V(), floor = ground(courtyard.x, courtyard.z)
  // The way in from the street, and the frame of the barber's: z towards the street.
  const kerb = streets.nearest(courtyard.x, courtyard.z, true), road = streets.nearest(barber.x, barber.z, true)
  const turned = atan2(road.x - barber.x, road.z - barber.z), low = ground(barber.x, barber.z)
  // front: on the pavement, wall: where the house begins. shop: inside, from the chair.
  const front = (x, z) => ({ x: barber.x + cos(turned) * x + sin(turned) * z, z: barber.z - sin(turned) * x + cos(turned) * z })
  const wall = -2.05, shop = (x, z) => front(x - 4.4, z + wall - room.front - 0.25), door = front(-5.1, wall + 1)
  // His car at the kerb in front of it, pointing the way the traffic goes on that side.
  const toRoad = { x: sin(turned), z: cos(turned) }, wide = hypot(road.x - barber.x, road.z - barber.z) - road.edge.street.w / 2
  const kerbside = { x: barber.x + toRoad.x * (wide + 1.2), z: barber.z + toRoad.z * (wide + 1.2), a: turned - PI / 2 }
  const barberKerb = { x: kerbside.x, z: kerbside.z }
  function make() {
    const place = new T.Group(), q = world(0, 0)
    place.position.set(q.x, floor, q.z)
    place.add(yard(snowy()))
    for (const b of blocks.filter((q) => q.number)) {
      const o = new T.Mesh(new T.PlaneGeometry(0.5, 0.36), sign('№ ' + b.number, '#e9e2cf', '#2a2a2a', 1.4))
      o.position.set(b.u, 3.22, -(b.v - b.d / 2 - 0.09))
      place.add(o)
    }
    const nest = perch(snowy())
    nest.position.set(balcony.u, 0, -balcony.v)
    nest.rotation.y = facing
    place.add(nest)
    // The two halves of the rope, and everything that hangs on it and moves.
    const slope = atan2(line.to.v - line.from.v, line.to.u - line.from.u), rope = model((put) => {
      const mid = onLine(line.long / 2)
      for (const y of [line.y + 0.1, line.y - 0.1]) put(new T.CylinderGeometry(0.012, 0.012, line.long, 5), 0xf4efe0, mid.u, y, -mid.v, 0, slope, PI / 2)
    })
    place.add(rope)
    const sheets = covers.map((c) => {
      const o = linen(cover.wide, cover.high - 0.12, c.look)
      o.material.transparent = true
      o.position.set(c.u, roof + cover.high, -c.v)
      o.rotation.y = atan2(c.du, -c.dv)
      place.add(o)
      return o
    })
    const green = haven(), havens = covers.map((c) => {
      const deep = cover.far - cover.near, o = new T.Mesh(new T.PlaneGeometry(cover.wide, deep).rotateX(-PI / 2), green), k = cover.near + deep / 2
      o.position.set(c.u + c.du * k, roof + (snowy() ? 0.07 : 0.02), -(c.v + c.dv * k))
      o.rotation.y = atan2(c.du, -c.dv)
      place.add(o)
      return o
    })
    const signs = Object.fromEntries(['open', 'shut', 'soon'].map((k) => { const o = badge(k); scene.add(o); return [k, o] }))
    const glance = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 8, 1, true).rotateX(PI / 2).translate(0, 0, 0.5), new T.MeshBasicMaterial({ color: 0xff2a1a, transparent: true, depthWrite: false, toneMapped: false }))
    glance.visible = false
    scene.add(glance)
    const hung = Object.fromEntries(Object.entries(suits).map(([k, s]) => [k, garment(s.color)]))
    const wash = [[4.4, 1, 1.1, 3], [6.4, 0.6, 0.7, 5], [8.2, 0.9, 1.15, 4], [11.8, 0.8, 1, 2], [15.3, 0.75, 0.9, 1], [18.6, 0.95, 1.2, 0]].map(([s, w, h, c]) => ({ s, o: linen(w, h, c) }))
    for (const o of [...Object.values(hung), ...wash.map((q) => q.o)]) {
      o.rotation.y = slope
      place.add(o)
    }
    scene.add(place)
    const ring = (c) => {
      const o = new T.Mesh(new T.RingGeometry(0.62, 0.8, 36).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }))
      o.visible = false
      scene.add(o)
      return o
    }
    const flights = Object.fromEntries(['slipper', 'pan'].map((k) => [k, [0, 1, 2].map(() => { const o = projectile(k); o.visible = false; scene.add(o); return o })]))
    // The chair stands where Narek sits.
    const inside = salon(), pole = stripes(), foam = model((put) => {
      put(new T.SphereGeometry(0.095, 12, 8), 0xffffff, 0, -0.03, 0.075, 0, 0, 0)
      for (const s of [-1, 1]) put(new T.SphereGeometry(0.06, 10, 7), 0xffffff, s * 0.07, 0.01, 0.06)
    }), cape = model((put) => {
      const g = new T.CylinderGeometry(0.17, 0.44, 0.62, 18, 1, true)
      g.scale(1, 1, 0.86)
      put(g, 0xf3f5f7, 0, -0.1, 0.05)
    }, soft)
    const c = shop(0, 0), o = front(-4.35, wall + 0.28)
    inside.position.set(c.x, low, c.z)
    pole.position.set(o.x, low + 2, o.z)
    inside.rotation.y = pole.rotation.y = turned
    inside.castShadow = false
    scene.add(inside, pole)
    made = { place, sheets, havens, green, signs, glance, grooms: {}, hung, wash, slope, rings: [ring(0xff4a2f), ring(0xff4a2f), ring(0xff4a2f)], wide: ring(0xff1f1f), flights, salon: inside, pole, foam, cape, narek: person({ ...cast.narek, indoors: true }), tatik: person(cast.tatik), man: person({ ...cast.valod, indoors: true }) }
    made.narek.body.bones.Head.add(foam)
    made.narek.body.bones.Chest.add(cape)
    made.man.pose((b) => {
      // A brush that never stops.
      set(b.UpperArm_R, -1.25, 0, -0.35 + 0.1 * sin(t * 7)); set(b.LowerArm_R, -0.7 + 0.2 * sin(t * 7), 0, 0)
      set(b.UpperArm_L, -0.7, 0, 0.3); set(b.LowerArm_L, -1.1, 0, 0)
    })
    made.tatik.pose((b) => {
      const k = max(0, 1 - pant * 2.4), raise = run?.wind ? 1 : 0
      if (run?.mode === 'look' && run.pull > 0) {
        // Hand over hand.
        for (const [s, o] of [['L', 0], ['R', PI]]) (set(b['UpperArm_' + s], -1.5 + 0.35 * sin(t * 8 + o), 0, s === 'L' ? 0.25 : -0.25), set(b['LowerArm_' + s], -0.5 - 0.4 * sin(t * 8 + o), 0, 0))
        return
      }
      set(b.UpperArm_L, 0.15 - 2.3 * raise, 0, 0.75 * (1 - raise)); set(b.LowerArm_L, -0.6, 0, -1.5 * (1 - raise))
      const up = max(k, raise)
      set(b.UpperArm_R, 0.15 - 2.7 * up, 0, -0.75 * (1 - up)); set(b.LowerArm_R, -0.6 * (1 - up) - 0.4 * up, 0, 1.5 * (1 - up))
    })
  }
  const seated = (b) => {
    for (const s of ['L', 'R']) (set(b['UpperLeg_' + s], -1.45, 0, 0), set(b['LowerLeg_' + s], 1.35, 0, 0), set(b['UpperArm_' + s], -0.45, 0, s === 'L' ? 0.15 : -0.15), set(b['LowerArm_' + s], -0.75, 0, 0))
    // He turns his head to Aram when there is something to say.
    b.Head.rotation.y += 0.35
  }
  function carry(k) {
    carried?.removeFromParent()
    carried = null
    if (!k) return
    carried = garment(suits[k].color)
    // Over his shoulder.
    carried.position.set(-0.13, 0.27, -0.2)
    carried.rotation.set(0.12, PI, 0.1)
    game.player.bones[2].add(carried)
  }
  const own = {
    light: 10.6 * 60,
intro: { title: 'The suit' },
    get pause() {
      return stage === 'yard' || stage === 'walk'
        ? 'Get up on the garages by the crates. While she looks, stand on the green behind a sheet: only there she cannot see you. Move while she is inside. Take the black suit off the line before she has pulled it in, then run to the car. Red ring: a slipper, jump aside. Big red ring: the pan.'
        : stage === 'return' || stage === 'home' ? 'Drive back to the barber’s on Mashtots, park, and give Narek the suit.' : 'Get in the car and follow the gold route to Vartan’s yard. Park where you like: you will need the car in a hurry.'
    },
    get holds() { return stage === 'talk' || stage === 'after' },
    get indoors() { return own.holds || stage === 'back' },
    get drives() { return stage === 'drive' || stage === 'return' },
    get action() { return own.drives ? 'Honk!' : '' },
    get prompt() { return prompt },
    get state() { return { ...run, me, stage } },
    // Says true when it goes on in the yard, without the talk and the drive.
    start(again) {
      if (!made) make()
      made.place.visible = made.salon.visible = made.pole.visible = true
      run = theft()
      carry('')
      t = said = warned = 0
      pant = 9
      car = game.pink
      home ??= { pos: car.pos.clone(), rot: car.group.rotation.clone() }
      exit = false
      voices.stop()
      voices.ready()
      made.narek.pose(seated)
      if (again && reached) {
        setCar(left)
        seat()
        return true
      }
      setCar(kerbside)
      reached = false
      left = null
      stage = 'call'
      seat()
      // A little way down the avenue, on the same pavement.
      const spot = [24, 20, 27, 16, -20, -24].map((x) => front(x, 3.6)).find((q) => !game.blocked(q.x, q.z, ground(q.x, q.z))) ?? front(8, 3.6), n = door
      game.place({ ...spot, yaw: atan2(n.x - spot.x, spot.z - n.z) })
      return true
    },
    begin() {
      if (stage !== 'call') return again()
      ringing()
      say(0)
    },
    stop() {
      voices.stop()
      carry('')
      ui.root.classList.remove('spotted', 'dark', 'safe', 'spot')
      made.place.visible = made.salon.visible = made.pole.visible = false
      for (const k of ['narek', 'tatik', 'man']) made[k].hide()
      for (const o of [...made.rings, made.wide, made.glance, ...Object.values(made.signs), ...Object.values(made.flights).flat()]) o.visible = false
      for (const o of Object.values(made.grooms)) o.hide()
      if (own.drives) getOut()
      if (home) (car.pos.copy(home.pos), car.group.rotation.copy(home.rot))
      home = null
      stage = ''
    },
    hit(x, z, r, y) {
      if (!made?.place.visible || abs(x - courtyard.x) > 18 || abs(z - courtyard.z) > 18) return false
      const q = local(x, z)
      return solidAt(q.u, q.v, r, y - floor)
    },
    top(x, z, y) {
      if (!made?.place.visible || abs(x - courtyard.x) > 18 || abs(z - courtyard.z) > 18) return -Infinity
      const q = local(x, z)
      return floor + topAt(q.u, q.v, y - floor)
    },
    press(k) {
      if (own.drives) {
        if (k === 'KeyE' && exit) return arrive(), true
        if (k === 'KeyE' || k === 'KeyH' || k === 'Enter') carHorn(car.name)
        if (k === 'KeyR') game.recover()
        return true
      }
      if (k !== 'KeyE' || !prompt) return false
      if (stage === 'come') return sitDown(), true
      if (stage === 'street') return drives('drive'), true
      if (stage === 'home') return give(), true
      if (stage !== 'yard') return false
      if (atCar()) return drives('return'), true
      const near = run.near(me)
      if (near) {
        const before = run.carrying
        run.take(near)
        carry(near)
        chime()
        whistle()
        aram(near === 'black' ? 'Black. Red flower. Now down, quick, before she gets another slipper.' : before ? 'Alright, this one then.' : 'Well, a suit’s a suit.', 3.4)
      }
      return true
    },
    play(dt, _, speed = 0) {
      t += dt
      if (stage === 'call') return ui.head('ԿՈՍՏՅՈՒՄԸ　/　The suit', 'Narek is calling'), people(dt)
      if (own.holds) return ui.head('ԿՈՍՏՅՈՒՄԸ　/　The suit', 'At the barber’s'), people(dt)
      if (own.drives) return drive(dt, speed)
      if (stage === 'yard') return steal(dt)
      stroll(dt)
    },
    rest(dt) {
      t += dt
      people(dt)
      if (run) draw(dt)
    },
    look(dt) {
      if (own.holds) chat(dt)
    },
    view(dt, age, phase) {
      if (stage !== 'yard') return chat(dt)
      // After a failure: him on the ground, or her and the empty line.
      const h = made.tatik.pos, gone = run.phase === 'gone'
      const a = gone ? world(-5.4, 0.8) : { x: p.x + sin(age * 0.12 + 0.6) * 3.1, z: p.z + cos(age * 0.12 + 0.6) * 3.1 }
      ctx.film.look(dt, { x: a.x, y: gone ? floor + 5.6 : p.y + 1.9, z: a.z }, gone ? { x: h.x, y: floor + 5, z: h.z } : { x: p.x, y: p.y + 0.35, z: p.z }, 46, 3)
    },
  }
  // ---------------------------------------------------------------- the barber's
  function chat(dt, age = 9) {
    if (stage === 'after' || stage === 'back') {
      const a = shop(-0.75, 3.15), b = shop(0.5, 0.95)
      return ctx.film.look(dt, { x: a.x, y: low + 1.5, z: a.z }, { x: b.x, y: low + 0.95, z: b.z }, 52, 3)
    }
    const k = smooth(age / 3.2), a = shop(1.5 + 0.5 * (1 - k), 2.6 + 2.1 * (1 - k)), b = shop(-0.05, 0.1)
    ctx.film.look(dt, { x: a.x, y: low + 1.5, z: a.z }, { x: b.x, y: low + 0.98, z: b.z }, 42, 3)
  }
  function say(i) {
    const list = talks[stage], man = stage === 'after' ? made.grooms[run.carrying] : made.narek
    let [text, reply] = list[i]
    if (stage === 'after' && !i) {
      text = suits[run.carrying].says
      if (run.carrying !== 'black') reply = 'It’s a suit. Say thank you.'
    }
    man.talks(1.2 + text.length * 0.045)
    ui.ask({ who: stage === 'call' ? 'Narek　·　☎' : 'Narek', text }, [{ label: reply }], () => (list[i + 1] ? say(i + 1) : { call: come, talk: street, after: finish }[stage]()))
  }
  function come() {
    stage = 'come'
    ctx.turned()
  }
  function sitDown() {
    const a = shop(1.75, 1.15)
    stage = 'talk'
    prompt = ''
    ui.where(null)
    game.place({ x: a.x, z: a.z, y: low + 0.05, yaw: PI - (turned + PI - 0.75) })
    game.face(PI - (turned + PI + 0.65))
    ctx.turned()
    say(0)
  }
  function people(dt) {
    if (stage === 'yard' || stage === 'walk') return made.tatik.tick(dt)
    made.narek.tick(dt)
    made.man.tick(dt)
    for (const o of Object.values(made.grooms)) o.tick(dt)
  }
  // ---------------------------------------------------------------- on the way
  function seat() {
    const n = shop(0, 0.12), m = shop(-0.62, -0.1)
    for (const o of [made.foam, made.cape]) o.visible = true
    made.narek.put(n.x, n.z, turned, low - 0.29)
    made.narek.look(null)
    made.man.put(m.x, m.z, turned + 1.2, low + 0.05)
    made.man.look(null)
  }
  function setCar({ x, z, a }) {
    car.pos.set(x, ground(x, z), z)
    car.group.rotation.set(0, a, 0)
  }
  const from = (q) => hypot(q.x - p.x, q.z - p.z)
  const atCar = () => !!run.carrying && p.y - floor < 1 && run.down <= 0 && from(car.pos) < 3.6
  // Out of the door, onto the avenue.
  function outside() {
    game.place({ x: door.x, z: door.z, yaw: PI - turned })
  }
  // From the door to the car, on his own feet.
  function street() {
    stage = 'street'
    outside()
    game.face(atan2(car.pos.x - p.x, p.z - car.pos.z))
    ctx.turned()
    ui.bars([])
  }
  function drives(which) {
    stage = which
    exit = false
    prompt = ''
    ui.root.classList.remove('spotted', 'safe', 'spot')
    const { x, z } = car.pos, to = which === 'drive' ? kerb : barberKerb
    game.drive(car, { x, z, yaw: PI - car.group.rotation.y, street: streets.nearest(x, z, true).edge.street })
    readyHorn()
    if (which === 'return') (draw(0), seat(), made.tatik.hide())
    game.nav.select({ x: to.x, z: to.z }, which === 'drive' ? 'Vartan’s yard' : 'The barber’s')
    ctx.turned()
  }
  function drive(dt, speed) {
    people(dt)
    const there = stage === 'drive', to = there ? kerb : barberKerb, q = there ? courtyard : barber
    guide(ui, game.nav, car.pos, to, 'ԿՈՍՏՅՈՒՄԸ　/　The suit', there ? 'Vartan’s yard' : 'The barber’s')
    const near = hypot(q.x - car.pos.x, q.z - car.pos.z) < (there ? 68 : 26)
    exit = near && abs(speed) < 2.2
    ui.bars([])
    ui.facts(near ? 'Park here, and mind which way the car points.' : there ? '' : 'Narek is waiting.')
    ui.act(exit ? 'Get out' : 'Honk!')
  }
  // Out on the side of where he is going, if there is room.
  function getOut() {
    const a = car.group.rotation.y, q = stage === 'drive' ? kerb : barber, first = cos(a) * (q.x - car.pos.x) - sin(a) * (q.z - car.pos.z) < 0 ? -1 : 1
    const side = [first, -first].find((s) => !game.blocked(car.pos.x + cos(a) * 1.9 * s, car.pos.z - sin(a) * 1.9 * s, car.pos.y)) ?? first
    game.place({ x: car.pos.x + cos(a) * 1.9 * side, z: car.pos.z - sin(a) * 1.9 * side, y: car.pos.y, yaw: PI - a })
  }
  function arrive() {
    const there = stage === 'drive'
    left = { x: car.pos.x, z: car.pos.z, a: car.group.rotation.y }
    getOut()
    setCar(left)
    game.nav.select(null, '')
    exit = false
    stage = there ? 'walk' : 'home'
    if (there) nest()
    ctx.turned()
  }
  function nest() {
    const i = world(rail().u, rail().v)
    made.tatik.put(i.x, i.z, facing, floor + balcony.floor)
    made.tatik.look(null)
  }
  // Between the two houses, the only way from the street into the yard. Where to go next.
  const gap = [{ u: 23.5, v: -17.5 }, { u: 30.5, v: -25 }]
  function way(q, to) {
    const side = (o) => (o.v > -15.5 && o.u < 24 ? 0 : o.v > -21.5 && o.u < 29 ? 1 : 2), a = side(q), b = side(to)
    return a === b ? to : a < b ? gap[a] : gap[a - 1]
  }
  // On foot: to the car, into the yard, to Narek.
  function stroll(dt) {
    people(dt)
    draw(dt)
    prompt = ''
    ui.bars([])
    if (stage === 'come') {
      const d = from(door)
      prompt = d < 1.7 ? 'Go in' : ''
      ui.head('ԿՈՍՏՅՈՒՄԸ　/　The suit', 'To the barber’s')
      ui.facts('')
      return ui.where({ x: door.x, y: low, z: door.z }, 2.6, Math.round(d) + ' m')
    }
    if (stage === 'street') {
      const d = from(car.pos)
      prompt = d < 3.6 ? 'Get in' : ''
      ui.head('ԿՈՍՏՅՈՒՄԸ　/　The suit', 'Narek’s car')
      ui.facts('It is the pink one.')
      return ui.where(car.pos, 2.4, Math.round(d) + ' m')
    }
    if (stage === 'home') {
      const d = from(door)
      prompt = d < 1.7 ? 'Go in' : ''
      ui.head('ԿՈՍՏՅՈՒՄԸ　/　The suit', 'Take it to Narek')
      ui.facts('')
      return ui.where({ x: door.x, y: low, z: door.z }, 2.6, Math.round(d) + ' m')
    }
    const q = local(p.x, p.z), g = way(q, { u: 9, v: -7 }), e = world(g.u, g.v), goal = world(9, -7)
    ui.head('ԿՈՍՏՅՈՒՄԸ　/　The suit', 'Into the yard')
    ui.facts('On foot, and quietly.')
    ui.where({ x: e.x, y: floor, z: e.z }, 2, Math.round(from(goal)) + ' m')
    if (abs(q.u) < 19 && q.v > -13.5 && q.v < 12) enter()
  }
  // ---------------------------------------------------------------- the yard
  function enter() {
    stage = 'yard'
    reached = true
    run = theft()
    last = null
    nest()
    aram('She’s pulling the washing in. I wait until she goes inside.', 4.5)
  }
  // After a failure: at once in the yard, the car where he left it.
  function again() {
    const s = world(start.u, start.v)
    game.place({ x: s.x, z: s.z, yaw: -0.68 })
    enter()
    ctx.turned()
  }
  function steal(dt) {
    const q = local(p.x, p.z), y = p.y - floor
    const vu = last ? (q.u - last.u) / dt : 0, vv = last ? (q.v - last.v) / dt : 0
    last = q
    me = { u: q.u, v: q.v, y, vu: max(-7, min(7, vu)), vv: max(-7, min(7, vv)) }
    const before = run.told.length, event = run.step(dt, me), what = event?.kind
    pant += dt

    warned = max(0, warned - dt)
    const h = made.tatik, on = (along) => { const w = rail(along), a = world(w.u, w.v); return { x: a.x, z: a.z, y: floor + balcony.floor } }
    if (what === 'out') {
      const d = world(inside.u, inside.v)
      h.put(d.x, d.z, facing, floor + balcony.floor)
      h.go([on(run.her.along)], 3.4)
      actionSound('splash', 0.25)
    }
    if (what === 'in') {
      const d = world(inside.u, inside.v)
      h.go([{ x: d.x, z: d.z, y: floor + balcony.floor }], 2)
    }
    if (what === 'taken') chime()
    if (what === 'seen') whistle()
    if (what === 'throw') (actionSound('splash', 0.5), (pant = 0))
    if (what === 'miss') event.with === 'pan' ? impact() : actionSound('splash', 0.35)
    if (what === 'pan') warned = 3.2
    if (what === 'hit') {
      impact()
      const a = world(event.u, event.v), o = world(0, 0), hard = event.with === 'pan' ? 2.2 : 4.4
      if (event.with === 'pan') (impact(), voices.stop(), ui.talk(''))
      else aram('Auntie, jan, don’t hit me!', 2)
      // Off his feet, and off the roof if he stands near its edge.
      game.trip((a.x - o.x) * hard, (a.z - o.z) * hard, event.with === 'pan' ? 0.4 : 1.6)
    }
    if (run.told.length > before) {
      const i = run.told.at(-1), long = voices.say(scoldNames[i], ears(h.pos))
      ui.talk('Auntie', run.line, max(2.6, long))
      h.talks(long || 1.6)
    }
    if (!h.walking && run.mode !== 'in') {
      const w = on(run.her.along)
      h.pos.x = w.x
      h.pos.z = w.z
      h.look(run.seen || run.mode === 'angry' ? p : lookout())
    } else if (h.walking) h.look(null)
    draw(dt)
    h.tick(dt)
    const root = ui.root.classList
    root.toggle('spotted', run.mode === 'angry' && run.seen)
    root.toggle('dark', run.phase !== 'steal' && run.phase !== 'gone')
    if (run.phase === 'caught') {
      h.talks(voices.say('auntie-eat', { wait: 0.4 }))
      return ctx.fail('Մորքուր　/　Auntie', 'Knocked out by the pan', '“Sit. Eat. Then you explain.”　When she calls Vartan, the pan comes next. Get out of the big red ring.')
    }
    if (run.phase === 'gone') return ctx.fail('Վարդան　/　Vartan', 'He is trying it on', 'She has pulled the suit in, and it fits him. Climb while she is inside, and stand on the green while she looks.')
    show()
  }
  // While she has not seen anybody, her eyes go up and down the line.
  const eyes = V()
  function lookout() {
    const w = onLine(6 + 5 * sin(t * 0.8)), a = world(w.u, w.v)
    return eyes.set(a.x, 0, a.z)
  }
  // Where a voice comes from: quieter from far, and from its side of the picture.
  function ears(from) {
    const dx = from.x - p.x, dz = from.z - p.z, d = hypot(dx, dz) || 1, e = game.camera.matrixWorld.elements
    return { near: max(0.55, min(1, 1.15 - d * 0.028)), side: max(-0.6, min(0.6, ((dx * e[0] + dz * e[2]) / d) * min(1, d / 5) * 0.6)) }
  }
  function aram(text, seconds) {
    ui.talk('Aram', text, seconds)
  }
  // Narek sees what it is, and has it on in no time.
  function give() {
    const n = run.give(), k = run.carrying, s = shop(0.25, 1), a = shop(1.4, 1.55)
    ctx.mark({ suit: k })
    carry('')
    run.thrown.length = 0
    ui.root.classList.remove('spotted', 'dark', 'safe', 'spot')
    reached = false
    for (const o of [made.foam, made.cape]) o.visible = false
    made.narek.hide()
    const man = (made.grooms[k] ??= groom(suits[k].color))
    man.put(s.x, s.z, turned, low + 0.05)
    man.pose(k === 'black' ? poses.wave(() => t) : poses.crossed)
    game.place({ x: a.x, z: a.z, y: low + 0.05, yaw: PI - (turned + PI) })
    stage = 'after'
    prompt = ''
    ui.where(null)
    ui.bars([])
    ui.facts('')
    chime(true)
    ctx.turned()
    ctx.picture()
    score = n
    say(0)
    man.talks(voices.say('narek-' + k, { wait: 0.5 }))
  }
  // The ring: the next chapter has already begun.
  function finish() {
    const k = run.carrying
    stage = 'back'
    ctx.win(score, k === 'black' ? 'A groom without a ring' : 'It is a suit', `One suit found, one ring lost.　·　${clock(run.time)}　·　${run.hits} ${run.hits === 1 ? 'hit' : 'hits'}`)
  }
  // What she sees, for everybody to see: the eye over her balcony, the line of her look, and
  // the places where it does not reach.
  function signals() {
    if (run.phase !== 'steal') return
    const out = run.mode !== 'in', soon = !out && run.left < 1.1, o = made.signs[out ? 'open' : soon ? 'soon' : 'shut'], w = world(rail().u, rail().v)
    o.visible = true
    o.position.set(w.x, floor + balcony.floor + 3.6, w.z)
    o.scale.setScalar(0.075 * (soon ? 1 + 0.15 * sin(t * 16) : 1))
    made.green.opacity = out || soon ? 0.75 + 0.25 * sin(t * 6) : 0.55
    if (!run.seen) return
    const h = made.tatik.pos, g = made.glance, a = eyes2.set(h.x, h.y + 1.42, h.z), r = 0.012 + 0.03 * run.notice
    g.visible = true
    g.position.copy(a)
    g.lookAt(p.x, p.y + 1.15, p.z)
    g.scale.set(r, r, hypot(p.x - a.x, p.y + 1.15 - a.y, p.z - a.z))
    g.material.opacity = 0.35 + 0.5 * run.notice
  }
  const eyes2 = V()
  function draw(dt) {
    for (const o of [...made.rings, made.wide, made.glance, ...Object.values(made.signs), ...Object.values(made.flights).flat()]) o.visible = false
    if (stage === 'yard') signals()
    else if (stage !== 'walk') return
    const eye = local(game.camera.position.x, game.camera.position.z), high = game.camera.position.y - floor
    covers.forEach((c, i) => {
      // Does this sheet hang between the camera and him?
      const from = (eye.u - c.u) * c.du + (eye.v - c.v) * c.dv, to = (me.u - c.u) * c.du + (me.v - c.v) * c.dv, k = from / (from - to || 1e-9)
      const u = eye.u + (me.u - eye.u) * k, v = eye.v + (me.v - eye.v) * k, y = high + (me.y + 1 - high) * k
      const between = k > 0 && k < 1 && abs((v - c.v) * c.du - (u - c.u) * c.dv) < cover.wide / 2 + 0.4 && y > roof - 0.2 && y < roof + cover.high + 0.5
      const o = made.sheets[i], m = o.material
      m.opacity += ((between ? 0.25 : 1) - m.opacity) * min(1, (dt || 0.02) * 9)
      m.depthWrite = m.opacity > 0.9
      o.rotation.x = 0.02 * sin(t * 1.3 + i * 2)
    })
    // The washing sways, more when she pulls.
    const sway = run.pull > 0 && run.mode === 'look' ? 0.16 : 0.05
    const hang = (o, s, on, i) => {
      const w = onLine(s)
      // Nothing hangs in front of him when he lies there.
      o.visible = on && s > taken * 0.8 && !(run.phase === 'caught' && hypot(w.u - me.u, w.v - me.v) < 4.5)
      if (!o.visible) return
      o.position.set(w.u, line.y - 0.1, -w.v)
      o.rotation.set(sway * sin(t * 2.1 + i), made.slope, 0.03 * sin(t * 3 + i))
    }
    Object.keys(suits).forEach((k, i) => hang(made.hung[k], suits[k].s - run.moved, run.hanging(k), i))
    made.wash.forEach((q, i) => hang(q.o, q.s - run.moved, true, i + 4))
    const used = {}
    let ring = 0
    for (const o of run.thrown) {
      const q = flying(o), w = world(q.u, q.v), i = (used[o.kind] = (used[o.kind] ?? -1) + 1), view = made.flights[o.kind][i]
      if (view && !(q.down && o.hit && o.kind !== 'pan')) {
        view.visible = true
        view.position.set(w.x, floor + (q.down ? o.to.y + 0.06 : q.y), w.z)
        const a = q.down ? o.flight : o.age
        view.rotation.set(q.down ? 0 : o.spin + a * 9, o.spin + a * 5, 0)
      }
      if (q.down) continue
      const big = o.kind === 'pan', r = big ? made.wide : made.rings[ring++]
      if (!r) continue
      const e = world(o.to.u, o.to.v), k = o.age / o.flight
      r.visible = true
      r.position.set(e.x, floor + o.to.y + (snowy() && o.to.y > 1 ? 0.09 : 0.05), e.z)
      r.scale.setScalar((big ? 1.65 : 1) * (1.6 - 0.6 * k))
      r.material.opacity = big ? 0.55 + 0.45 * abs(sin(o.age * 14)) : 0.4 + 0.55 * k
    }
  }
  function show() {
    const near = run.near(me), k = run.carrying, away = atCar()
    prompt = near ? (k ? 'Swap for ' : 'Take ') + suits[near].name.toLowerCase() : away ? 'Drive off' : ''
    const coming = run.mode === 'in' && run.left < 1.1
    const up = me.y > 1.6
    ui.head('ԿՈՍՏՅՈՒՄԸ　/　The suit',
      run.phase === 'out' ? 'Bonk.' : warned ? 'THE PAN! Move!' : run.seen ? 'She sees you!' : run.mode === 'angry' ? (k ? 'To the car!' : run.hidden ? 'Hidden. Stay there.' : 'Stay hidden')
        : coming ? 'She is coming back!' : run.mode === 'in' ? (k ? 'Inside. Run!' : 'She is inside. Go!') : run.hidden ? 'Hidden. Stay there.' : up ? 'Into the green!' : 'She is looking. Wait.')
    ui.root.classList.toggle('safe', !run.seen && !warned && (run.hidden || run.mode === 'in') && !coming)
    ui.root.classList.toggle('spot', run.seen || !!warned || coming)
    ui.bars([{ name: 'She notices', value: run.notice, bad: true }, { name: 'Suit to her', value: run.hanging('black') ? 1 - (suits.black.s - run.moved - taken) / (suits.black.s - taken) : 0, bad: true, out: !run.hanging('black') }])
    ui.facts(k ? 'You have a suit. Run to the car.' : 'Get the black one off the line. Green is safe.')
    if (k) {
      const g = way(me, local(car.pos.x, car.pos.z)), w = world(g.u, g.v)
      at.set(w.x, floor, w.z)
    }
    else {
      const q = run.at('black'), w = world(q.u, q.v)
      at.set(w.x, floor + roof, w.z)
    }
    ui.where(at, k ? 1.9 : 2.2, Math.round(k ? from(car.pos) : from(at)) + ' m')
  }
  return own
}

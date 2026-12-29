import { freezing } from './frozen.js'
import { winter } from './season.js'
import { cameraStall } from './cameraStall.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { quarter } from './marketDetails.js'
import * as T from 'three'
import {
  PI,
  TAU,
  paint,
  std,
  flat,
  label,
  box,
  decal,
  cyl,
  orb,
  cone,
  mesh,
  mat,
  rnd,
  pick,
  shade,
  beginProp,
  endThing,
} from './engine.js'
import { market, runs, pools, stalls, counterBay, carpetLines } from './vernissagePlan.js'
import { goods } from './vernissageArt.js'

const iron = 0x372f2d,
  wood = 0x724331,
  brass = 0xc69a54,
  oak = 0xb37846
const sides = [-1, 1]
const colours = [0x792927, 0xb7653e, 0x33777b, 0xe0b978, 0x234650, 0x933537, 0xf1d9ad, 0x694637]
const roof = (x) => 3.112 + 1.031 * (1 - (x / 2.822) ** 2)
function crest(word) {
  const map = paint(1280, 280, (c, w, h) => {
    const parabola = (x) => 43 + 213 * (x / 640 - 1) ** 2
    c.beginPath()
    c.moveTo(0, h)
    for (let x = 0; x <= 1280; x += 2) c.lineTo(x, parabola(x))
    c.lineTo(w, h)
    c.clip()
    c.strokeStyle = '#44352b'
    c.lineWidth = 10
    for (let i = -320; i < 1640; i += 69)
      for (const sign of sides) {
        c.beginPath()
        c.moveTo(i, 0)
        c.lineTo(i + sign * h, h)
        c.stroke()
      }
    c.lineWidth = 1.9
    c.strokeStyle = '#89674c'
    for (let i = -320; i < 1640; i += 69)
      for (const sign of sides) {
        c.beginPath()
        c.moveTo(i - 3, 0)
        c.lineTo(i + sign * h - 3, h)
        c.stroke()
      }
    c.font = 'bold 94px "Noto Sans Armenian", Georgia, serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    for (let i = 0; i < word.length; i++) {
      const x = 640 + 811 * (i / (word.length - 1) - 0.5)
      c.save()
      c.translate(x, parabola(x) + 67)
      c.rotate(Math.atan((x - 640) * 0.00104))
      c.strokeStyle = '#301d14'
      c.lineWidth = 9
      c.strokeText(word[i], 0, 2)
      c.fillStyle = '#ffdc87'
      c.fillText(word[i], 0, 0)
      c.restore()
    }
    c.fillStyle = '#ffeed0'
    c.beginPath()
    c.arc(640, 214, 34, 0, TAU)
    c.fill()
    c.font = '700 44px serif'
    c.fillStyle = '#2f211b'
    c.fillText('28', 640, 218)
  })
  return std(0xffffff, { map, transparent: true, alphaTest: 0.38, side: T.DoubleSide, emissive: 0x281406 })
}
function stripe() {
  const map = paint(512, 232, (c, w, h) => {
    c.fillStyle = '#d4b984'
    c.fillRect(0, 0, w, h)
    for (const y of [18, 213]) {
      c.beginPath()
      for (let x = 0; x <= 512; x += 16) c.lineTo(x, y + 9 * Math.cos((x * PI) / 16))
      c.lineWidth = 8
      c.strokeStyle = '#60462f'
      c.stroke()
    }
    c.font = 'bold 53px Georgia'
    c.textAlign = 'center'
    c.fillStyle = '#4c3728'
    c.fillText('VERNISSAGE', 256, 137)
  })
  return std(0xffffff, { map })
}
function materials() {
  const grid = paint(512, 512, (c) => {
    c.fillStyle = '#b57a3e'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 64; i++) {
      c.fillStyle = (i + Math.floor(i / 8)) % 2 ? '#562f21' : '#edd198'
      c.fillRect(16 + 60 * (i % 8), 16 + 60 * Math.floor(i / 8), 60, 60)
    }
  })
  return {
    tops: [crest('ՎԵՐՆԻՍԱԺ'), crest('VERNISSAGE')],
    stripe: stripe(),
    // Reuse the woven image but turn it sideways only on upright rails.
    runners: goods('rugs').map((item) => {
      const map = item.map.clone()
      map.center.set(0.5, 0.5)
      map.rotation = PI / 2
      return { material: std(0xffffff, { map, roughness: 0.81 }) }
    }),
    board: std(0xffffff, { map: grid }),
    signs: stalls.map(([key, name, hy]) =>
      label(hy + '  •  ' + name, key === 'coffee' ? '#493025' : '#293f40', '#ffdb94', 7),
    ),
  }
}
// Every row has a roof sheet of its own, and the sellers hang light or coloured cloths
// behind and over their tables, as on the photos of the market (Tamara Areshian, 2007,
// acid holic, 2023).
const sheets = [[0xb9ad93, 0xc0b59c], [0xa6b1b4, 0xb1bbbd], [0xb39f85, 0xbdaa92], [0x9aaa9d, 0xa6b5a8], [0xc4c0b6, 0xcdc9c0]]
const cloths = [0xe9e3d6, 0x6f93ae, 0xefe9dc, 0xb4584a, 0xd9b978, 0xdde5e8, 0x5d8a82, 0xe6dcc8]
function frameRoof({ x, start, end, row }, m) {
  const lane = Math.round((x + 14.64) / 9.7),
    tins = sheets[(row * 2 + lane * 3) % sheets.length]
  const mid = (start + end) / 2,
    len = end - start
  const n = Math.round(len / 3.9)
  for (let j = -6; j < 6; j++) {
    const a = j * 0.47,
      b = a + 0.47,
      angle = Math.atan2(roof(b) - roof(a), 0.47)
    const y = (roof(a) + roof(b)) * 0.5
    box(
      tins[j % 2 ? 0 : 1],
      x + (a + b) * 0.5,
      y,
      mid,
      0.48 / Math.cos(angle),
      0.084,
      len + 0.346,
      null,
      0,
      0,
      angle,
    )
    box(iron, x + a, roof(a) - 0.045, mid, 0.057, 0.118, len + 0.352)
    for (const sign of sides)
      box(
        iron,
        x + (a + b) * 0.5,
        y,
        mid + sign * (len / 2 + 0.17),
        0.49 / Math.cos(angle),
        0.121,
        0.124,
        null,
        0,
        0,
        angle,
      )
  }
  for (let i = 0; i <= n; i++) {
    const z = start + (len * i) / n
    box(iron, x, 2.06, z, 0.109, 4.106, 0.106)
    box(iron, x, 3.064, z, 5.735, 0.098, 0.088)
    for (const s of sides) {
      box(iron, x + s * 0.936, 2.821, z, 2.111, 0.067, 0.081, null, 0, 0, s * 0.277)
      if (i === 0 || i === n) {
        for (let j = 0; j < 10; j++) {
          const a = j * 0.451,
            r = 0.24 - 0.017 * j
          box(
            iron,
            x + s * (1.34 + r * Math.sin(a)),
            2.777 + r * Math.cos(a),
            z,
            0.129,
            0.043,
            0.081,
            null,
            0,
            0,
            -s * a,
          )
        }
      }
      cyl(iron, x + s * 1.817, 2.804, z, 0.019, 0.541)
      cone(iron, x + s * 1.817, 2.615, z, 0.171, 0.212)
      orb(mat.bulb, x + s * 1.817, 2.466, z, 0.164, 0.244, 0.164)
    }
  }
  for (const s of sides) {
    const sign = +(s * x > 0)
    decal(m.tops[sign], x, 3.592, mid + s * (len / 2 + 0.244), 5.656, 1.27, s > 0 ? 0 : PI)
    box(iron, x + s * 2.801, 3.047, mid, 0.075, 0.176, len + 0.47)
    if (s === 1) box(0x846349, x, 1.65, mid, 0.102, 2.868, len)
    for (let j = 0; j < n; j++) box(cloths[(j * 3 + row * 5 + lane + (s > 0 ? 4 : 0)) % cloths.length], x + s * 0.068, 1.79, start + ((j + 0.5) * len) / n, 0.03, 1.98, len / n - 0.24)
    // Continuous counters and their sun-faded embroidered fronts.
    const q = x + s * 1.958
    box(wood, q, 0.431, mid, 0.885, 0.748, len)
    box(0xeed6ad, q, 0.839, mid, 0.961, 0.074, len + 0.066)
    for (let j = 0; j < n * 2; j++) {
      const z = start + ((j + 0.5) * len) / (2 * n)
      // A cloth hangs over the table, or the painted board shows.
      if ((j + row + lane) % 3) box(cloths[(j * 5 + row * 3 + lane * 2 + (s > 0 ? 3 : 0)) % cloths.length], q + s * 0.46, 0.55, z, 0.035, 0.62, len / (2 * n) - 0.08)
      else decal(m.stripe, q + s * 0.45, 0.446, z, len / (2 * n) - 0.04, 0.647, (s * PI) / 2)
    }
    for (const dir of sides) {
      const v = mid + dir * (len / 2 + 0.021),
        px = x + s * 0.814
      const item = (s * dir > 0 ? m.runners : goods('art'))[Math.floor(Math.abs(x + v)) % 3]
      const rug = s * dir > 0
      box(wood, px, 1.523, v, 1.411, 2.331, 0.097)
      decal(item.material, px, 1.517, v + 0.059 * dir, 1.329, rug ? 2.142 : 0.955, dir > 0 ? 0 : PI)
      if (!rug)
        for (const j of sides)
          decal(m.stripe, px, 1.509 + j * 0.782, v + 0.057 * dir, 1.28, 0.495, dir > 0 ? 0 : PI)
    }
    for (const dir of sides)
      decal(m.stripe, q, 0.451, mid + dir * (len / 2 + 0.009), 0.87, 0.666, dir > 0 ? 0 : PI)
  }
  shade(x, 0.01, mid, 7.7, len + 4)
}
function hang(item, x, z, d, y, w, h) {
  box(wood, x, y, z, 0.068, h + 0.084, w + 0.088)
  decal(item.material, x + d * 0.039, y, z, w, h, (d * PI) / 2)
}
function display(x, s, m, { z, i, key, type }) {
  const u = x + s * 1.975
  if (type === 'cameras') return cameraStall(u, z)
  // A row of leather purses with brass snaps, and a rail of woven scarves.
  const back = x + s * 0.202
  const rail = x + s * 0.412
  box(oak, back, 2.671, z, 0.152, 0.117, 3.81)
  for (let k = -3; k <= 3; k++) {
    const v = z + k * 0.501,
      colour = colours[(i + 9 + k) % 8]
    if (i % 2 === 0 || key) {
      const t = k % 2 ? 0xc48449 : 0x914127
      for (const side of sides) box(t, back, 2.414, v + side * 0.091, 0.029, 0.466, 0.032, null, side * 0.351)
      box(colour, back, 2.049, v, 0.192, 0.373, 0.423)
      box(t, back + s * 0.103, 2.121, v, 0.043, 0.147, 0.411)
      box(brass, back + s * 0.129, 2.066, v, 0.018, 0.039, 0.072)
    } else {
      const y = i % 3 === 1 ? 1.33 : 0.93
      box(colour, back, (2.71 + y) / 2, v, 0.062, 2.71 - y, 0.478)
      if ((k + i) % 3 === 0)
        decal(m.runners[(i + k + 3) % 3].material, back + s * .036, 2.02, v, .47, 1.33, s * PI / 2)
      for (const a of [0.08, 0.17]) box(brass, back + s * 0.043, y + a, v, 0.021, 0.043, 0.467)
    }
  }
  // A second shelf of folded fabrics below the pieces on display.
  box(oak, rail, 1.069, z, 0.575, 0.083, 3.711)
  for (let j = -2; j <= 2; j++)
    for (let k = 0; k < 3; k++)
      box(colours[(i + k + j + 2) % 8], rail, 1.149 + k * 0.096, z + j * 0.69, 0.511, 0.095, 0.645)
  if (type === 'rugs' || type === 'art') {
    const art = type === 'art'
    const t = goods(type)
    for (let j = -1; j <= 1; j++) {
      const index = (i + j + 4) % 3,
        item = t[index]
      hang(
        art ? item : m.runners[index],
        x + s * (art ? 0.72 : 0.69),
        z + j * 1.213,
        s,
        art ? 1.954 : 1.802,
        1.112,
        art ? 0.752 : 1.724,
      )
      if (!art) {
        for (let k = 0; k < 3; k++)
          box(colours[(i + k + j + 2) % 8], u, 0.919 + k * 0.071, z + j * 1.175, 0.735, 0.092, 0.999)
        decal(item.material, u, 1.111, z + j * 1.175, 1, 0.696, PI / 2, -PI / 2)
      } else hang(item, u - s * 0.235, z + j * 1.172, s, 1.166, 0.69, 0.48)
    }
  } else if (type === 'coffee') {
    for (let j = -3; j <= 3; j++) {
      const v = z + j * 0.389
      cyl(brass, u, 0.946, v, 0.155, 0.097)
      cyl(j % 2 ? 0x95502b : 0xbb7953, u, 1.128, v, 0.099, 0.327)
      box(wood, u - 0.012, 1.238, v + 0.154, 0.06, 0.048, 0.242, null, -0.25)
      cyl(0x432a20, u, 1.294, v, 0.083, 0.012)
    }
    for (const j of [-1, 0, 1]) {
      const v = z + j * 0.847
      cyl(0xaa5f33, x + s * 0.246, 1.694, v, 0.241, 0.722)
      orb(brass, x + s * 0.253, 2.037, v, 0.58, 0.24, 0.56)
    }
  } else if (type === 'ceramics') {
    // Ceramic pomegranates and the narrow necks of glazed pitchers.
    for (let j = -5; j <= 5; j++) {
      const v = z + j * 0.292,
        h = 0.212 + 0.083 * ((j + 6) % 3),
        paint = j % 3 === 0 ? 0x197479 : j % 2 ? 0xb0412f : 0xde9755
      orb(paint, u, 0.891 + h * 0.48, v, 0.246, h, 0.253)
      cyl(paint, u, 0.926 + h, v, 0.051, 0.139)
      cyl(brass, u, 0.994 + h, v, 0.068, 0.027)
      // Glazed bands and a dark open mouth on the taller jugs.
      if (j % 2 === 0) {
        cyl(0xf5d8a3, u, 0.891 + h * .48, v, .134, .022)
        cyl(0x382022, u, 1.009 + h, v, .045, .007)
      }
      orb(0x932a21, u + s * 0.271, 0.954, v, 0.149, 0.155, 0.152)
      cone(brass, u + s * 0.271, 1.043, v, 0.032, 0.091, 0, 0, PI)
    }
    for (let j = -2; j <= 2; j++) {
      const v = z + j * 0.627
      cyl(brass, x + s * 0.14, 1.942, v, 0.297, 0.079, 0, 0, PI / 2)
      cyl(j % 2 ? 0x225c69 : 0x95362a, x + s * 0.191, 1.942, v, 0.211, 0.047, 0, 0, PI / 2)
    }
  } else if (type === 'chess') {
    for (let j = -1; j <= 1; j++) {
      const v = z + j * 0.925
      box(wood, u, 0.914, v, 0.732, 0.083, 0.732)
      decal(m.board, u, 0.959, v, 0.7, 0.7, 0, -PI / 2)
      if (!j)
        for (const d of sides)
          for (let k = 0; k < 8; k++) {
            const a = u + (k - 3.5) * 0.082,
              b = v + d * 0.283,
              t = d === 1 ? 0xf7dcac : 0x45261f
            cyl(t, a, 1.021, b, 0.028, 0.122)
            orb(t, a, 1.084, b, 0.071)
            if (k === 3 || k === 4) cone(t, a, 1.142, b, 0.041, 0.086)
          }
      hang({ material: m.board }, x + s * 0.207, v, s, 1.87, 0.794, 0.794)
    }
  } else {
    for (let j = -3; j <= 3; j++) {
      const v = z + j * 0.494,
        cloth = pick(colours)
      cyl(brass, x + s * 0.601, 2.43, v, 0.046, 0.313)
      box(cloth, x + s * 0.651, 2.104, v, 0.169, 0.492, 0.397)
      box(0xe7b074, x + s * 0.746, 2.184, v, 0.032, 0.079, 0.378)
      box(wood, u, 0.96, v, 0.526, 0.117, 0.384)
      box(cloth, u, 1.079, v, 0.486, 0.107, 0.377)
      box(brass, u + s * .246, 1.081, v, .018, .045, .069)
    }
  }
  if (key) {
    const p = stalls.findIndex((t) => t[0] === key)
    box(iron, u, 2.622, z, 0.077, 0.487, 3.247)
    decal(m.signs[p], u + s * 0.053, 2.622, z, 3.14, 0.443, (s * PI) / 2)
  }
}
// Walls of carpets that hang from a line between posts, as along the street.
function carpets(m) {
  const { x, step, spans } = carpetLines
  for (const [from, to] of spans) {
    const n = Math.floor((to - from) / step)
    box(0x8d8f8e, x, 2.62, (from + to) / 2, 0.03, 0.03, to - from)
    for (let k = 0; k <= n; k += 3) cyl(iron, x, 1.32, from + k * step, 0.035, 2.64)
    for (let k = 0; k < n; k++) {
      const z = from + (k + 0.5) * step,
        h = 2.05 + 0.3 * Math.abs(Math.sin(k * 7.3)),
        w = step - 0.1 - 0.22 * Math.abs(Math.sin(k * 3.1))
      const item = m.runners[(k * 2 + Math.floor(k / 4)) % 3]
      for (const s of sides) decal(item.material, x + s * (0.035 + 0.012 * (k % 2)), 2.6 - h / 2, z, w, h, (s * PI) / 2)
    }
  }
}
function goodsRow(run, m) {
  const { x, start, end } = run,
    count = Math.round((end - start) / 3.97)
  for (const s of sides)
    for (let j = 0; j < count; j++) display(x, s, m, counterBay(run, s, j))
}
function lamp(x, z) {
  beginProp()
  cyl(iron, x, 1.96, z, 0.068, 3.934)
  cyl(iron, x, 0.322, z, 0.166, 0.632)
  for (let i = 0; i < 5; i++) {
    const a = i * PI * 0.5,
      u = x + (i ? 0.647 : 0) * Math.cos(a),
      v = z + (i ? 0.647 : 0) * Math.sin(a),
      y = i ? 3.635 : 4.285
    if (i) box(iron, (x + u) / 2, 3.096, (z + v) / 2, 0.798, 0.081, 0.081, null, 0, -a, 0.292)
    cyl(iron, u, y - 0.397, v, 0.084, 0.301)
    box(mat.bulb, u, y, v, 0.259, 0.406, 0.253)
    cone(iron, u, y + 0.305, v, 0.307, 0.268)
    for (const s of sides)
      for (const k of sides) box(iron, u + s * 0.129, y, v + k * 0.131, 0.027, 0.439, 0.027)
  }
  endThing(x, z, 0.34, 0.34, 0, 4.72, 'lamp')
}
let still
function fountain([x, z, r], jets) {
  still ??= freezing(std(0x46858d))
  cyl(0xbb9d83, x, 0.185, z, r, 0.396)
  cyl(0xd8c0a3, x, 0.44, z, r + 0.059, 0.167)
  cyl(still, x, 0.536, z, r - 0.193, 0.032)
  for (let j = 0; j < 48; j++) {
    const a = (TAU * j) / 48
    box(0xa88e75, x + r * Math.cos(a), 0.464, z + r * Math.sin(a), 0.244, 0.13, 0.044, null, 0, -a)
  }
  spray(x, z, 0.54, jets)
}
function spray(x, z, y, jets) {
  const stream = flat(0xb7e7f2, { transparent: true, opacity: 0.58, depthWrite: false })
  const arcs = [[], []]
  for (let i = 0; i < 24; i++) {
    const a = (i * TAU) / 24,
      d = i % 2 ? 0.31 : 1.394
    const path = new T.QuadraticBezierCurve3(
      new T.Vector3(0, 0.011, 0),
      new T.Vector3(d * 0.05 * Math.cos(a), i % 2 ? 4.69 : 2.72, d * 0.05 * Math.sin(a)),
      new T.Vector3(d * Math.cos(a), 0.012, d * Math.sin(a)),
    )
    arcs[i % 2].push(new T.TubeGeometry(path, 14, i % 2 ? 0.039 : 0.019, 5, false))
  }
  for (const group of arcs) jets.push(mesh(mergeGeometries(group), stream, x, y, z, false))
  // The drops are one mesh of their own, so that they go with the jets in winter.
  const drops = []
  const drop = (px, py, pz, sx, sy, sz) => drops.push(new T.SphereGeometry(0.5, 6, 5).scale(sx, sy, sz).translate(px, py, pz))
  for (let i = 0; i < 88; i++) {
    const a = i * 2.399,
      r = 0.1 + 0.52 * Math.abs(Math.sin(i * 0.81))
    drop(r * Math.cos(a), 0.69 + 1.76 * Math.abs(Math.sin(i * 4.14)), r * Math.sin(a), 0.025, 0.048, 0.025)
  }
  for (let i = 0; i < 18; i++)
    drop(Math.sin(i) * 0.171, 0.575, Math.cos(i) * 0.171, 0.146, 0.68 + rnd(0, 0.899), 0.151)
  jets.push(mesh(mergeGeometries(drops), flat(0xb4dae0), x, 0, z, false))
}
export function fair(build) {
  const m = materials(),
    jets = []
  const updateQuarter = quarter(build, m, (x, z, y) => spray(x, z, y, jets))
  const pavilions = build(market, 'Վերնիսաժ', () => {
    for (const run of runs) frameRoof(run, m)
    carpets(m)
    for (const [x, z] of [
      [-7, 35],
      [7, 35],
      [4.92, 80.5],
      [-4.92, 119],
      [4.92, 153],
      [1.5, 214],
      [-5, 329],
      [7, 329],
    ])
      lamp(x, z)
    for (const pool of pools) fountain(pool, jets)
  })
  const groups = []
  for (let i = 0; i < 8; i++) {
    const row = runs.filter((q) => q.row === i)
    const group = build(market, 'Վերնիսաժ · ' + (i + 1), () => {
      for (const q of row) goodsRow(q, m)
    })
    groups.push({ group, z: (row[0].start + row[0].end) / 2 })
  }
  return (p, t) => {
    const { x, z } = market.local(p.x, p.z)
    updateQuarter(x, z, t)
    pavilions.visible = Math.abs(x) < 302 && z > -275 && z < 617
    for (const r of groups) r.group.visible = Math.abs(x) < 74 && Math.abs(z - r.z) < 91
    if (pavilions.visible)
      for (const [i, jet] of jets.entries()) {
        jet.visible = !winter.value
        jet.scale.y = 0.95 + 0.161 * Math.sin(t * 3 + i * 0.57)
      }
  }
}

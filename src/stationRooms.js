// Inside the cosmic ray station: a cold lobby, the hall with its marble stairs, the
// rest room with a billiard table and the room where the counters are read. The hall
// and the rest room follow videos of the real rooms in winter. The counting room is a
// guess. No frame of the videos and none of the pictures on those walls is bundled.
import * as T from 'three'
import { arrival, faces } from './engine.js'
import { blob } from './actors.js'
import { resident } from './residents.js'
import { chance } from './aragatsGround.js'
import { kit, picture } from './aragatsKit.js'
import { detectors, sheet } from './stationArray.js'

const { PI, abs, atan2, cos, exp, floor, hypot, max, min, sin } = Math
// The rooms stand far away from everything outside, so nothing there is ever near.
export const O = 9000
export const rooms = {
  lobby: [-1.6, 1.6, -2.2, 0], hall: [-3.6, 3.6, -11.4, -2.4], rest: [-11.2, -3.9, -11.4, -2.8], counting: [3.9, 10.4, -11.4, -2.8],
}
export const stairs = { x: 1.35, low: -7, high: -9.9, up: 1.8 }
export const pool = { x: -7.5, z: -7.1 }
export const floorAt = (x, z) => (z < stairs.high && abs(x) < 3.6 ? stairs.up : abs(x) < stairs.x && z < stairs.low ? (stairs.up * (stairs.low - z)) / (stairs.low - stairs.high) : 0)

// The physicist on duty is invented. What he says about the station is not.
export const ashotLines = [
  ['Բարև։ Ներս արի, դրսում ցուրտ է։', 'Hello! Come in, it is cold outside.'],
  ['Այստեղ չափում են տիեզերական ճառագայթները՝ 1943 թվականից։', 'Cosmic rays have been measured here since 1943.'],
  ['Ձմռանը հերթափոխը մնում է մեկ ամիս։', 'In winter a shift stays up here for weeks. The road is under snow.'],
  ['Դրա համար էլ բիլիարդ ունենք։', 'That is why we have a billiard table.'],
]
const wood = 0x8a5a36, cream = 0xe9dfc6, marble = 0xe6e0d4, dark = 0x3b2a1e, red = 0x9b2f2c, white = 0xeceae4

function textures() {
  const lambert = (map) => new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, map })
  return {
    plain: lambert(null),
    ceiling: lambert(null),
    // Herringbone, worn pale where people walk.
    parquet: lambert(picture((g) => {
      g.fillStyle = '#7b5130'
      g.fillRect(0, 0, 1024, 1024)
      const w = 32, l = 128
      for (let j = -5; j < 38; j++) for (let i = -5; i < 14; i++) for (const s of [0, 1]) {
        const v = chance(((i % 8) + 8) % 8, ((j % 32) + 32) % 32, s + 501), c = 136 + v * 36
        g.save()
        g.translate(i * l + (j % 4) * w + (s ? w : 0) - 32, j * w)
        g.fillStyle = `rgb(${c + 34},${c - 8},${c - 54})`
        if (s) g.fillRect(l - w + 1, 1 - l + w * 2, w - 2, l - 2)
        else g.fillRect(1, 1, l - 2, w - 2)
        g.restore()
      }
      for (let i = 0; i < 5000; i++) {
        g.fillStyle = chance(i, 511) < 0.6 ? '#00000014' : '#ffffff12'
        g.fillRect(chance(i, 512) * 1024, chance(i, 513) * 1024, 2 + chance(i, 514) * 14, 1.5)
      }
    }, 1024)),
    tile: lambert(picture((g) => {
      for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
        const v = 214 + chance(i, j, 521) * 26
        g.fillStyle = '#a8a296'
        g.fillRect(i * 64, j * 64, 64, 64)
        g.fillStyle = `rgb(${v},${v - 5},${v - 16})`
        g.fillRect(i * 64 + 1.5, j * 64 + 1.5, 61, 61)
        for (let k = 0; k < 5; k++) {
          g.fillStyle = '#8a7f7018'
          g.fillRect(i * 64 + chance(i, j, k, 1) * 50, j * 64 + chance(i, j, k, 2) * 50, 4 + chance(i, j, k, 3) * 12, 3)
        }
      }
    })),
    // Panels of varnished wood, a groove every 15 centimetres.
    panel: lambert(picture((g) => {
      for (let i = 0; i < 8; i++) {
        const v = 176 + chance(i, 531) * 34
        g.fillStyle = `rgb(${v + 26},${v - 12},${v - 62})`
        g.fillRect(i * 64, 0, 64, 512)
        for (let k = 0; k < 26; k++) {
          g.fillStyle = chance(i, k, 532) < 0.5 ? '#3a1d0a1c' : '#ffe0b01a'
          g.fillRect(i * 64 + chance(i, k, 533) * 62, 0, 1 + chance(i, k, 534) * 2, 512)
        }
        g.fillStyle = '#1e0e05b0'
        g.fillRect(i * 64, 0, 2.5, 512)
      }
    })),
    curtain: lambert(picture((g) => {
      const tones = ['#c96a24', '#6b3418', '#e2a04c', '#8c4a1f', '#d9803a', '#4e2613', '#e8b46a', '#a4551f']
      for (let i = 0; i < 16; i++) {
        g.fillStyle = tones[i % 8]
        g.fillRect(i * 32, 0, 32, 512)
        g.fillStyle = '#00000022'
        g.fillRect(i * 32, 0, 6, 512)
      }
    })),
    flowers: lambert(picture((g) => {
      g.fillStyle = '#f2ead8'
      g.fillRect(0, 0, 512, 512)
      for (let i = 0; i < 70; i++) {
        const x = chance(i, 541) * 512, y = chance(i, 542) * 512
        for (let k = 0; k < 6; k++) {
          g.fillStyle = k === 5 ? '#e8c04a' : ['#c23b4e', '#d9728a', '#7a8f3c'][i % 3]
          g.beginPath()
          g.arc(x + (k < 5 ? cos(k * 1.257) * 9 : 0), y + (k < 5 ? sin(k * 1.257) * 9 : 0), k < 5 ? 7 : 4, 0, 7)
          g.fill()
        }
      }
    })),
  }
}

// A drawing on the wall, on a screen or on paper.
function board(w, h, wide, draw, glow = false) {
  const c = document.createElement('canvas')
  c.width = wide
  c.height = Math.round((wide * h) / w)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new (glow ? T.MeshBasicMaterial : T.MeshLambertMaterial)({ map }))
  m.userData.paint = (...more) => {
    draw(c.getContext('2d'), c.width, c.height, ...more)
    map.needsUpdate = true
  }
  m.userData.paint()
  return m
}
const old = {
  // Three pictures on the walls, drawn here: a temple, a church and the mountain.
  temple(g, w, h) {
    sky(g, w, h)
    g.fillStyle = '#4a4a4a'
    g.fillRect(w * 0.2, h * 0.78, w * 0.6, h * 0.06)
    for (let i = 0; i < 6; i++) g.fillRect(w * (0.25 + i * 0.094), h * 0.45, w * 0.035, h * 0.34)
    g.fillRect(w * 0.22, h * 0.39, w * 0.56, h * 0.06)
    shape(g, [[w * 0.2, h * 0.39], [w * 0.5, h * 0.22], [w * 0.8, h * 0.39]])
  },
  church(g, w, h) {
    sky(g, w, h)
    g.fillStyle = '#474747'
    g.fillRect(w * 0.25, h * 0.52, w * 0.5, h * 0.3)
    shape(g, [[w * 0.25, h * 0.52], [w * 0.5, h * 0.4], [w * 0.75, h * 0.52]])
    g.fillRect(w * 0.42, h * 0.3, w * 0.16, h * 0.2)
    shape(g, [[w * 0.39, h * 0.3], [w * 0.5, h * 0.12], [w * 0.61, h * 0.3]])
    g.fillStyle = '#191919'
    g.fillRect(w * 0.47, h * 0.66, w * 0.06, h * 0.16)
  },
  mountain(g, w, h) {
    sky(g, w, h)
    g.fillStyle = '#565656'
    shape(g, [[0, h * 0.8], [w * 0.2, h * 0.5], [w * 0.3, h * 0.56], [w * 0.46, h * 0.3], [w * 0.6, h * 0.5], [w * 0.74, h * 0.4], [w, h * 0.78]])
    g.fillStyle = '#dedede'
    shape(g, [[w * 0.4, h * 0.4], [w * 0.46, h * 0.3], [w * 0.53, h * 0.4], [w * 0.47, h * 0.44]])
  },
}
function shape(g, points) {
  g.beginPath()
  points.forEach(([x, y]) => g.lineTo(x, y))
  g.fill()
}
function sky(g, w, h) {
  const f = g.createLinearGradient(0, 0, 0, h)
  f.addColorStop(0, '#9a9a9a')
  f.addColorStop(0.75, '#dcdcdc')
  f.addColorStop(0.8, '#6e6e6e')
  f.addColorStop(1, '#484848')
  g.fillStyle = f
  g.fillRect(0, 0, w, h)
}

// The map of all detectors, on the wall and, larger, in the hands of the player.
// counts: what each one has seen. mark: [x, z] of a cross. The rest is always the same.
export function paintMap(g, w, h, ground, { counts, mark, ring, dead } = {}) {
  const { x0, x1, z0, z1 } = sheet, X = (x) => ((x - x0) / (x1 - x0)) * w, Y = (z) => ((z - z0) / (z1 - z0)) * h, u = w / 1000
  g.fillStyle = '#eef0e6'
  g.fillRect(0, 0, w, h)
  g.strokeStyle = '#c9d2cc'
  g.lineWidth = u
  for (let x = x0 - (x0 % 20); x < x1; x += 20) g.strokeRect(X(x), -2, 0.01, h + 4)
  for (let z = z0 - (z0 % 20) + 20; z < z1; z += 20) g.strokeRect(-2, Y(z), w + 4, 0.01)
  const area = (points) => {
    g.beginPath()
    points.forEach(([x, z]) => g.lineTo(X(x), Y(z)))
    g.closePath()
    g.fill()
    g.stroke()
  }
  if (ground) {
    g.fillStyle = '#b9d6e2'
    g.strokeStyle = '#6a97ab'
    g.lineWidth = 3 * u
    area(ground.lake)
    g.fillStyle = '#d2cbb9'
    g.strokeStyle = '#6e6656'
    g.lineWidth = 2 * u
    for (const { ring: r } of ground.map.buildings) area(Array.from({ length: r.length / 2 }, (_, i) => [r[i * 2], r[i * 2 + 1]]))
  }
  g.textAlign = 'center'
  const most = counts ? max(...counts, 1) : 1
  detectors.forEach(({ id, x, z }, i) => {
    const n = counts?.[i], share = n ? (Math.log10(n + 1) / Math.log10(most + 1)) ** 2 : 0, s = 13 * u
    if (share) {
      g.fillStyle = `rgba(226,60,34,${0.12 + share * 0.3})`
      g.beginPath()
      g.arc(X(x), Y(z), (18 + share * 42) * u, 0, 7)
      g.fill()
    }
    g.fillStyle = dead === i ? '#2b2b2b' : '#a5382c'
    g.fillRect(X(x) - s, Y(z) - s, 2 * s, 2 * s)
    g.fillStyle = '#fff'
    g.font = `700 ${17 * u}px Inter, sans-serif`
    g.fillText(id, X(x), Y(z) + 6 * u)
    if (n === undefined) return
    g.fillStyle = '#1c2326'
    g.font = `700 ${25 * u}px Inter, sans-serif`
    g.fillText(n, X(x), Y(z) + 38 * u)
  })
  if (ring) {
    g.strokeStyle = '#1d6fd0'
    g.lineWidth = 4 * u
    g.beginPath()
    g.arc(X(ring[0]), Y(ring[1]), ring[2] ? (ring[2] / (x1 - x0)) * w : 26 * u, 0, 7)
    g.stroke()
  }
  if (mark) {
    const [x, y] = [X(mark[0]), Y(mark[1])]
    g.strokeStyle = '#111'
    g.lineWidth = 4 * u
    g.beginPath()
    for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.moveTo(x + a * 9 * u, y + b * 9 * u), g.lineTo(x + a * 34 * u, y + b * 34 * u)
    g.stroke()
    g.beginPath()
    g.arc(x, y, 22 * u, 0, 7)
    g.stroke()
  }
}
// One of the screens on the desk: counts for every minute.
function trace(g, w, h, t = 0, k = 0, values) {
  g.fillStyle = '#071410'
  g.fillRect(0, 0, w, h)
  g.strokeStyle = '#12352a'
  g.lineWidth = 1
  for (let i = 1; i < 8; i++) g.strokeRect(-1, (i * h) / 8, w + 2, 0.01), g.strokeRect((i * w) / 8, -1, 0.01, h + 2)
  g.strokeStyle = ['#54ffa0', '#ffd34f', '#5cc8ff'][k]
  g.lineWidth = 2.5
  g.beginPath()
  const n = 90
  for (let i = 0; i < n; i++) {
    const v = values ? (values[floor((i / n) * values.length)] ?? null) : 0.2 + chance(i + floor(t * 2), k, 591) * 0.1
    if (v !== null) g.lineTo((i / (n - 1)) * w, h * (0.93 - v * 0.84))
  }
  g.stroke()
}

export function stationRooms(phone, ground) {
  const scene = new T.Scene(), root = new T.Group()
  scene.background = new T.Color(0x0b0d10)
  root.position.z = O
  scene.add(root)
  const kinds = textures(), k = kit(kinds, root, { parquet: 3.2, tile: 3.2, panel: 1.2, curtain: 1.6, flowers: 0.9 })
  const solids = [], lamps = []
  const frame = (x, z, yaw = 0, y = 0) => ({ o: [x, y, z], u: [cos(yaw), sin(yaw)], n: [-sin(yaw), cos(yaw)] })
  // Something you walk around: a box on the floor, turned by quarters only.
  const solid = (x0, x1, z0, z1, top = 3) => solids.push([min(x0, x1), max(x0, x1), min(z0, z1), max(z0, z1), top])
  function put(m, x, y, z, yaw = 0, tip = 0) {
    m.position.set(x, y, z)
    m.rotation.set(tip, yaw, 0, 'YXZ')
    root.add(m)
    return m
  }

  // Four walls of a room. bands: [top, kind, colour] from the floor up. holes for each
  // side: [from, to, sill, top] along x or z.
  function walls([x0, x1, z0, z1], bands, holes = {}, base = 0) {
    for (const [name, o, u, n, a, b] of [['north', [0, z0], [1, 0], [0, 1], x0, x1], ['south', [0, z1], [1, 0], [0, -1], x0, x1], ['west', [x0, 0], [0, 1], [1, 0], z0, z1], ['east', [x1, 0], [0, 1], [-1, 0], z0, z1]]) {
      const cuts = holes[name] ?? [], edges = [...new Set([a, b, ...cuts.flatMap((c) => [c[0], c[1]])])].sort((p, q) => p - q)
      const P = (s, y) => [o[0] + u[0] * s, y, o[1] + u[1] * s]
      for (let i = 0; i < edges.length - 1; i++) {
        const [s, e] = [edges[i], edges[i + 1]], hole = cuts.find((c) => c[0] <= s && c[1] >= e)
        let y = base
        for (const [top, kind, color] of bands) {
          for (const [lo, hi] of hole ? [[y, min(top, hole[2])], [max(y, hole[3]), top]] : [[y, top]])
            if (hi > lo + 0.001) k.face(kind, [P(s, lo), P(e, lo), P(e, hi), P(s, hi)], color)
          y = top
        }
        if (hole && hole[2] <= 0) continue
        const t = 0.14
        solid(...(u[0] ? [s, e, o[1], o[1] - n[1] * t] : [o[0], o[0] - n[0] * t, s, e]), 9)
      }
      // The depth of the wall in every opening, and its frame.
      for (const [s, e, lo, hi] of cuts) {
        const f = { o: [o[0], 0, o[1]], u, n }, t = 0.07, d = 0.3
        for (const [p, q] of [[s - t, s], [e, e + t]]) k.block('plain', f, [p, q, max(lo, 0) - (lo ? t : 0), hi + t, -d, 0.05], lo ? white : wood)
        k.block('plain', f, [s, e, hi, hi + t, -d, 0.05], lo ? white : wood)
        if (lo) k.block('plain', f, [s - 0.12, e + 0.12, lo - t, lo, -d, 0.16], white)
      }
    }
  }
  const slab = (kind, [x0, x1, z0, z1], y, color) => k.face(kind, [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], color)

  const door = [-5.9, -4.5, 0, 2.2]
  k.at('lobby')
  walls(rooms.lobby, [[1.2, 'plain', 0x9aa1a3], [3, 'plain', 0xdedfdb]], { north: [[-0.8, 0.8, 0, 2.25]], south: [[-1.05, 1.05, 0, 2.3]] })
  slab('tile', rooms.lobby, 0, 0xb9b3a8)
  slab('ceiling', rooms.lobby, 3, 0xd6d6d2)
  slab('tile', [-0.8, 0.8, -2.4, -2.2], 0, 0xb9b3a8)
  // The front door from inside: two leaves of old wood with frosted glass.
  for (const s of [-1, 1]) {
    k.block('plain', frame(0, 0), [min(0, s * 1.05), max(0, s * 1.05), 0, 2.3, 0.02, 0.09], 0x7a5436)
    k.block('plain', frame(0, 0), [s > 0 ? 0.16 : -0.9, s > 0 ? 0.9 : -0.16, 0.95, 2.05, -0.01, 0.03], 0xb9c8cc)
    k.block('plain', frame(0, 0), [s > 0 ? 0.06 : -0.1, s > 0 ? 0.1 : -0.06, 1, 1.2, -0.05, 0.02], 0xb8a05a)
  }
  solid(-1.1, 1.1, 0, 0.14, 9)
  // Boots, a shovel and a coat rack.
  for (let i = 0; i < 4; i++) {
    k.block('plain', frame(-1.42, -0.5 - i * 0.27), [-0.14, 0.14, 0, 0.09, -0.05, 0.05], [0x2a2a2c, 0x4b3a28][i % 2])
    k.block('plain', frame(-1.5, -0.5 - i * 0.27), [-0.06, 0.06, 0, 0.3, -0.05, 0.05], [0x2a2a2c, 0x4b3a28][i % 2])
  }
  k.tube('plain', [1.5, 0, -0.5], [1.52, 1.35, -0.62], 0.018, 6, 0x8a6a44)
  k.block('plain', frame(1.5, -0.5, 0.3), [-0.13, 0.13, 0, 0.36, -0.01, 0.01], 0x7c8486)
  for (let i = 0; i < 4; i++) {
    k.block('plain', frame(1.55, -1.95 + i * 0.27), [-0.09, 0, 1.68, 1.72, -0.02, 0.02], dark)
    if (i !== 2) k.block('plain', frame(1.52, -1.95 + i * 0.27), [-0.14, 0.02, 0.75, 1.68, -0.11, 0.11], [0x2f4a66, 0xb23a2c, 0, 0x4c5a3a][i])
  }

  k.at('hall')
  const tall = 6.2
  // White below, green above, as in many houses of those years.
  walls(rooms.hall, [[1.5, 'plain', 0xe4e2da], [3.5, 'plain', 0xf0eee6], [tall, 'plain', 0x8fb09a]], { south: [[-0.8, 0.8, 0, 2.25]], west: [door], east: [door], north: [[-1.1, 1.1, 3.2, 5.1]] })
  slab('tile', rooms.hall, 0, 0xffffff)
  slab('ceiling', [-3.6, 3.6, -6.75, -2.4], 3.5, 0xeeece6)
  slab('ceiling', [-3.6, 3.6, -11.4, -6.45], tall, 0xe6e8e2)
  for (const s of [-1, 1]) slab('tile', s < 0 ? [-3.9, -3.6, door[0], door[1]] : [3.6, 3.9, door[0], door[1]], 0, 0xd8d2c4)
  // The beam across the hall, a silver pipe under it and a green clock.
  k.block('plain', frame(0, -6.6), [-3.6, 3.6, 2.82, 4.1, -0.15, 0.15], 0xf3f1ea)
  k.tube('plain', [-3.6, 2.7, -6.3], [3.6, 2.7, -6.3], 0.075, 10, 0xb9bfc2)
  for (const x of [-2.6, 0, 2.6]) k.tube('plain', [x, 2.7, -6.3], [x, 2.95, -6.3], 0.02, 5, 0x8a9092)
  const clock = put(board(0.86, 0.26, 256, (g, w, h, time = '11:23') => {
    g.fillStyle = '#0a0f0b'
    g.fillRect(0, 0, w, h)
    if (!time) return
    g.fillStyle = '#4dff7c'
    g.font = '700 66px ui-monospace, Menlo, monospace'
    g.textAlign = 'center'
    g.fillText(time, w / 2, h * 0.79)
  }, true), 0, 3.12, -6.43)
  k.block('plain', frame(0, -6.45), [-0.47, 0.47, 2.95, 3.29, -0.03, 0.01], 0x1c1f1d)
  // Marble steps between two balustrades, with a red runner.
  const steps = 11, run = (stairs.low - stairs.high) / steps, rise = stairs.up / steps
  for (let i = 0; i < steps; i++) {
    const z = stairs.low - i * run
    k.block('plain', frame(0, z), [-1.55, 1.55, 0, (i + 1) * rise, -run, 0], i % 2 ? marble : 0xdcd5c6)
    k.block('plain', frame(0, z), [-0.6, 0.6, (i + 1) * rise, (i + 1) * rise + 0.012, -run, 0.012], 0x8f2a2a)
    k.block('plain', frame(0, z), [-0.6, 0.6, i * rise + 0.01, (i + 1) * rise + 0.01, 0, 0.012], 0x7c2323)
  }
  slab('plain', [-3.6, 3.6, -11.4, stairs.high], stairs.up, marble)
  k.block('plain', frame(0, stairs.high), [-0.6, 0.6, stairs.up, stairs.up + 0.012, -1.3, 0], 0x8f2a2a)
  k.block('plain', frame(0, stairs.high), [-3.6, 3.6, stairs.up - 0.24, stairs.up - 0.01, -0.12, 0], 0xd9d2c2)
  // Below the landing it is closed on both sides.
  for (const s of [-1, 1]) {
    k.block('plain', frame(0, stairs.high), [s < 0 ? -3.6 : 1.55, s < 0 ? -1.55 : 3.6, 0, stairs.up - 0.2, -0.1, 0], 0xe4e2da)
    solid(s * 1.55, s * 3.6, stairs.high, -11.4, 1.5)
    solid(s * 1.38, s * 1.6, stairs.low + 0.12, stairs.high, 9)
    const rail = (z) => floorAt(0, min(z, stairs.low - 0.01)) + 0.86
    const a = [s * 1.47, rail(stairs.low), stairs.low + 0.05], b = [s * 1.47, stairs.up + 0.9, stairs.high]
    for (const y of [0, -0.72]) k.tube('plain', [a[0], a[1] + y, a[2]], [b[0], b[1] + y, b[2]], y ? 0.05 : 0.07, 8, cream)
    for (let i = 0; i < 15; i++) {
      const z = stairs.low - ((i + 0.5) / 15) * (stairs.low - stairs.high), y = floorAt(0, z)
      k.tube('plain', [s * 1.47, y + 0.14, z], [s * 1.47, y + 0.5, z], 0.052, 8, cream)
      k.tube('plain', [s * 1.47, y + 0.46, z], [s * 1.47, y + 0.86, z], 0.03, 8, cream)
    }
    k.block('plain', frame(s * 1.47, stairs.low + 0.12), [-0.13, 0.13, 0, 1.12, -0.13, 0.13], marble)
    k.tube('plain', [s * 1.47, 1.12, stairs.low + 0.12], [s * 1.47, 1.22, stairs.low + 0.12], 0.1, 12, cream, true)
    // Along the landing.
    for (const y of [0.16, 0.86]) k.tube('plain', [s * 1.47, stairs.up + y, stairs.high], [s * 3.6, stairs.up + y, stairs.high], 0.055, 8, cream)
    for (let i = 0; i < 9; i++) k.tube('plain', [s * (1.7 + i * 0.22), stairs.up + 0.16, stairs.high], [s * (1.7 + i * 0.22), stairs.up + 0.86, stairs.high], 0.034, 8, cream)
    solid(s * 1.55, s * 3.6, stairs.high - 0.08, stairs.high + 0.08, 9)
    // Two panels in blue and yellow over the landing.
    const mural = board(1.7, 1.5, 512, (g, w, h) => {
      g.fillStyle = '#24508c'
      g.fillRect(0, 0, w, h)
      for (let i = 0; i < 34; i++) {
        const a0 = (i / 34) * PI * 2
        g.strokeStyle = i % 3 ? '#e8b93a' : '#7db4dc'
        g.lineWidth = 2 + chance(i, 551) * 7
        g.beginPath()
        g.moveTo(w * (0.5 - s * 0.18), h * 0.34)
        g.lineTo(w * 0.5 + cos(a0) * w, h * 0.34 + sin(a0) * w)
        g.stroke()
      }
      g.fillStyle = '#f2cf5a'
      g.beginPath()
      g.arc(w * (0.5 - s * 0.18), h * 0.34, w * 0.11, 0, 7)
      g.fill()
      g.fillStyle = '#132c50'
      shape(g, [[0, h], [w * 0.2, h * 0.66], [w * 0.38, h * 0.8], [w * 0.6, h * 0.58], [w, h * 0.86], [w, h]])
    })
    put(mural, s * 2.35, 3.2, -11.37)
    // Boards with photographs, here with plots of old measurements.
    const stand = board(1.15, 0.9, 512, (g, w, h) => {
      g.fillStyle = '#dcd8cb'
      g.fillRect(0, 0, w, h)
      for (let i = 0; i < 6; i++) {
        const x = w * (0.05 + (i % 3) * 0.31), y = h * (0.07 + floor(i / 3) * 0.46)
        g.save()
        g.translate(x, y)
        if (i % 2) {
          g.fillStyle = '#fff'
          g.fillRect(0, 0, w * 0.27, h * 0.38)
          g.strokeStyle = '#26415f'
          g.lineWidth = 2
          g.beginPath()
          for (let q = 0; q < 40; q++) g.lineTo(6 + q * (w * 0.25) / 40, h * 0.3 - exp(-(((q - 18 - i) / 6) ** 2)) * h * 0.2 - chance(q, i, 552) * 8)
          g.stroke()
        } else {
          g.beginPath()
          g.rect(0, 0, w * 0.27, h * 0.38)
          g.clip()
          old[['mountain', 'temple', 'church'][(i / 2 + (s > 0 ? 1 : 0)) % 3]](g, w * 0.27, h * 0.38)
        }
        g.restore()
      }
    })
    put(stand, s * 3.57, 1.62, -8.1, -s * PI / 2)
    k.block('plain', frame(s * 3.6, -8.1, 0), [s > 0 ? -0.02 : 0, s > 0 ? 0 : 0.02, 1.12, 2.12, -0.63, 0.63], wood)
  }
  const grille = [-0.75, 0.75, 5.35, 5.8]
  k.block('plain', frame(0, -11.4), [...grille, 0, 0.03], 0xb7bdb8)
  for (let i = 0; i < 7; i++) k.block('plain', frame(0, -11.4), [-0.7, 0.7, 5.39 + i * 0.056, 5.415 + i * 0.056, 0.03, 0.045], 0x5a625d)
  k.block('plain', frame(-3.3, -3.2), [-0.28, 0.24, 0, 1.75, -0.42, 0.42], 0xa3352f)
  k.block('plain', frame(-3.05, -3.2), [0, 0.02, 0.8, 0.95, -0.03, 0.03], 0xd8d4c8)
  solid(-3.6, -3.05, -3.63, -2.77, 1.75)
  k.block('plain', frame(3.2, -3), [-0.3, 0.3, 0, 0.5, -0.3, 0.3], 0xa65f3c)
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4, r = 0.2 + chance(i, 561) * 0.32, y = 0.75 + chance(i, 562) * 0.7
    k.tube('plain', [3.2, 0.5, -3], [3.2 + cos(a) * r * 0.5, y, -3 + sin(a) * r * 0.5], 0.012, 4, 0x4d6a34)
    k.face('plain', [[3.2 + cos(a) * r * 0.4, y - 0.03, -3 + sin(a) * r * 0.4], [3.2 + cos(a + 0.4) * r, y + 0.06, -3 + sin(a + 0.4) * r], [3.2 + cos(a) * r * 1.3, y - 0.06, -3 + sin(a) * r * 1.3], [3.2 + cos(a - 0.4) * r, y + 0.03, -3 + sin(a - 0.4) * r]], i % 2 ? 0x3f7033 : 0x5a8a42)
  }
  solid(2.9, 3.6, -3.3, -2.4, 1)

  const screens = [], chart = board(2.5, 2.09, phone ? 700 : 1100, (g, w, h, state) => paintMap(g, w, h, ground, state))
  rest()
  counting()
  const views = [view(-13.4, -7.1, PI / 2, 11), view(12.6, -7.1, -PI / 2, 11), view(0, -13.2, 0, 6, 4.2)]
  k.done()
  // Light grazes the ceiling. Shadows there would only be noise.
  root.traverse((m) => m.material === kinds.ceiling && (m.castShadow = m.receiveShadow = false))
  corners()

  function view(x, z, yaw, w, y = 1.7) {
    const m = new T.Mesh(new T.PlaneGeometry(w, w * 0.5), new T.MeshBasicMaterial({ color: 0xffffff }))
    return put(m, x, y, z, yaw)
  }
  function windowAt(side, x, z) {
    // Bars and two striped curtains. side: 1 when the room lies towards +x.
    const f = frame(x, z, side > 0 ? -PI / 2 : PI / 2)
    k.block('plain', f, [-0.03, 0.03, 0.95, 2.55, -0.2, -0.14], white)
    k.block('plain', f, [-0.8, 0.8, 1.98, 2.03, -0.2, -0.14], white)
    for (const s of [-1, 1]) for (let i = 0; i < 8; i++) {
      const p = (t, y) => { const a = s * (0.62 + t * 0.07), d = 0.215 + 0.045 * sin(t * 2.4); return [x + side * d, y, z + a] }
      k.face('curtain', [p(i, 0.35), p(i + 1, 0.35), p(i + 1, 2.86), p(i, 2.86)], i % 2 ? 0xffffff : 0xd8d0c8)
    }
    k.tube('plain', [x + side * 0.22, 2.88, z - 1.35], [x + side * 0.22, 2.88, z + 1.35], 0.022, 6, 0x9a7a44)
  }

  function rest() {
    k.at('rest')
    const [x0, x1, z0, z1] = rooms.rest, top = 3.4
    walls(rooms.rest, [[1.3, 'panel', 0xe2bd96], [top, 'plain', cream]], { west: [[-10, -8.4, 0.95, 2.55], [-6.2, -4.6, 0.95, 2.55]], east: [door] })
    slab('parquet', rooms.rest, 0, 0xffffff)
    slab('ceiling', rooms.rest, top, 0xf1ece0)
    for (const z of [-9.2, -5.4]) windowAt(1, x0, z)
    // A rail over the panels, and blind arches with a rosette between them.
    for (const [f, a, b] of [[frame(0, z0), x0, x1], [frame(0, z1, PI), -x1, -x0], [frame(x1, 0, PI / 2), z0, door[0] - 0.2]]) {
      const n = Math.round((b - a) / 1.15), w = (b - a) / n
      k.block('plain', f, [a, b, 1.3, 1.36, 0, 0.05], wood)
      k.block('plain', f, [a, b, top - 0.12, top, 0, 0.09], 0xf6f1e4)
      for (let i = 0; i < n; i++) {
        const m = a + w * (i + 0.5), r = w * 0.36, P = (s, y, d) => [f.o[0] + f.u[0] * s + f.n[0] * d, y, f.o[2] + f.u[1] * s + f.n[1] * d]
        const bow = Array.from({ length: 13 }, (_, q) => [m - cos((q / 12) * PI) * r, 2.42 + sin((q / 12) * PI) * r])
        k.face('plain', [[m - r, 1.5], ...bow, [m + r, 1.5]].map(([s, y]) => P(s, y, 0.012)), 0xdcceae)
        const line = [[m - r, 1.5], ...bow, [m + r, 1.5]]
        for (let q = 0; q < line.length - 1; q++) k.tube('plain', P(...line[q], 0.02), P(...line[q + 1], 0.02), 0.022, 5, 0xf6f1e4)
        k.tube('plain', P(m + w / 2, 2.98, 0), P(m + w / 2, 2.98, 0.035), 0.085, 14, 0xf6f1e4, true)
        k.tube('plain', P(m + w / 2, 2.98, 0), P(m + w / 2, 2.98, 0.05), 0.035, 10, 0xc7b283, true)
      }
    }
    // A red sofa by the south wall.
    const s = frame(-8.6, z1 - 0.5, PI)
    k.block('plain', s, [-1.05, 1.05, 0.12, 0.44, -0.42, 0.42], red)
    k.block('plain', s, [-1.05, 1.05, 0.44, 0.95, -0.42, -0.2], 0x8c2927)
    for (const e of [-1, 1]) {
      k.block('plain', s, [e > 0 ? 0.88 : -1.08, e > 0 ? 1.08 : -0.88, 0.12, 0.66, -0.42, 0.42], 0x7f2422)
      k.block('plain', s, [e > 0 ? 0.03 : -0.86, e > 0 ? 0.86 : -0.03, 0.44, 0.53, -0.2, 0.44], 0xa93a35)
    }
    solid(-9.7, -7.5, z1 - 0.95, z1, 0.6)
    // The red piano, with a picture on it.
    const f = frame(-6.1, z0 + 0.36)
    k.block('plain', f, [-0.74, 0.74, 0, 1.24, -0.34, 0.02], 0x6e1f1c)
    k.block('plain', f, [-0.74, 0.74, 0.62, 0.72, 0.02, 0.34], 0x7a2521)
    k.block('plain', f, [-0.66, 0.66, 0.72, 0.745, 0.08, 0.3], 0xf4f1e6)
    for (let i = 0; i < 28; i++) if (![2, 6].includes(i % 7)) k.block('plain', f, [-0.63 + i * 0.047, -0.605 + i * 0.047, 0.745, 0.76, 0.08, 0.21], 0x161616)
    for (const e of [-0.68, 0.68]) k.block('plain', f, [e - 0.05, e + 0.05, 0, 0.62, 0.24, 0.34], 0x6e1f1c)
    k.block('plain', f, [-0.78, 0.78, 1.24, 1.28, -0.36, 0.06], 0x5c1816)
    put(board(0.3, 0.38, 128, old.mountain), -6.35, 1.49, z0 + 0.22, 0.16, -0.12)
    k.block('plain', frame(-6.35, z0 + 0.2, -0.16), [-0.17, 0.17, 1.28, 1.7, -0.02, 0], 0x2a1a10)
    solid(-6.86, -5.34, z0, z0 + 0.72, 1.3)
    const stool = [-6.1, z0 + 1.1]
    k.tube('plain', [stool[0], 0, stool[1]], [stool[0], 0.46, stool[1]], 0.03, 8, 0x4a3020)
    k.tube('plain', [stool[0], 0.46, stool[1]], [stool[0], 0.52, stool[1]], 0.18, 16, 0x1f1a18, true)
    k.tube('plain', [stool[0], 0, stool[1]], [stool[0], 0.03, stool[1]], 0.16, 12, 0x4a3020, true)
    solid(stool[0] - 0.16, stool[0] + 0.16, stool[1] - 0.16, stool[1] + 0.16, 0.5)
    // Four grey chairs in a row with an old television under them.
    for (let i = 0; i < 4; i++) {
      const c = frame(-4.35, -10.55 + i * 0.58, PI / 2)
      k.block('plain', c, [-0.24, 0.24, 0.42, 0.48, -0.22, 0.26], 0x7f858a)
      k.block('plain', c, [-0.24, 0.24, 0.5, 0.92, -0.26, -0.21], 0x747a7f)
      for (const a of [-0.2, 0.2]) for (const b of [-0.2, 0.2]) k.block('plain', c, [a - 0.013, a + 0.013, 0, 0.42, b - 0.013, b + 0.013], 0x33363a)
    }
    k.block('plain', frame(-4.4, -9.97), [-0.2, 0.2, 0, 0.36, -0.24, 0.24], 0x6b4a30)
    k.block('plain', frame(-4.4, -9.97), [-0.215, -0.2, 0.05, 0.32, -0.21, 0.12], 0x39413f)
    solid(-4.68, -3.9, -10.85, -8.55, 0.9)
    // Boxes to the ceiling, a white scale, a table with flowers on the cloth.
    for (let i = 0; i < 13; i++) {
      const col = i % 4, row = floor(i / 4), w = 0.26 + chance(i, 571) * 0.03
      k.block('plain', frame(-10.75 + col * 0.58, z0 + 0.33 + chance(i, 573) * 0.04, (chance(i, 572) - 0.5) * 0.09), [-w, w, row * 0.42, row * 0.42 + 0.41, -0.26, 0.26], [0xb58a5a, 0xa87c4c, 0xc29a68][i % 3])
      k.block('plain', frame(-10.75 + col * 0.58, z0 + 0.6), [-0.03, 0.03, row * 0.42 + 0.02, row * 0.42 + 0.41, 0, 0.004], 0xd9c79a)
    }
    solid(x0, -8.7, z0, z0 + 0.66, 1.7)
    const w = [x0 + 0.42, -7.3]
    k.block('plain', frame(...w), [-0.18, 0.22, 0, 0.07, -0.15, 0.15], 0xf0f0ee)
    k.block('plain', frame(...w), [-0.17, -0.11, 0.07, 1.35, -0.04, 0.04], 0xf4f4f2)
    k.block('plain', frame(...w), [-0.18, -0.1, 1.32, 1.4, -0.26, 0.26], 0xf4f4f2)
    k.block('plain', frame(...w), [-0.2, -0.16, 1.3, 1.36, 0.02, 0.09], 0x3a3f44)
    solid(w[0] - 0.24, w[0] + 0.24, w[1] - 0.24, w[1] + 0.24, 1.4)
    const t = frame(-10.55, z1 - 0.55)
    k.block('flowers', t, [-0.55, 0.55, 0.5, 0.76, -0.42, 0.42], 0xffffff)
    for (const a of [-0.48, 0.48]) for (const b of [-0.35, 0.35]) k.block('plain', t, [a - 0.025, a + 0.025, 0, 0.5, b - 0.025, b + 0.025], wood)
    k.tube('plain', [-10.7, 0.76, z1 - 0.5], [-10.7, 0.93, z1 - 0.5], 0.09, 14, 0xe9e4da, true)
    k.tube('plain', [-10.61, 0.86, z1 - 0.5], [-10.52, 0.92, z1 - 0.5], 0.016, 6, 0xe9e4da)
    for (const [a, b] of [[-10.35, -0.7], [-10.2, -0.42]]) k.tube('plain', [a, 0.76, z1 + b], [a, 0.83, z1 + b], 0.036, 10, 0xd9c08a, true)
    solid(x0, -9.98, z1 - 1, z1, 0.78)
    const ball = new T.Mesh(new T.SphereGeometry(0.3, 24, 16), new T.MeshLambertMaterial({ color: 0x3f9a4d }))
    ball.castShadow = true
    put(ball, -5, 0.3, z1 - 0.42)
    solid(-5.25, -4.75, z1 - 0.7, z1, 0.6)
    // Pictures in old frames, and the white chart of all the detectors.
    for (const [draw, x, z, yaw] of [[old.temple, -4.6, z0 + 0.03, 0], [old.church, -7.6, z0 + 0.03, 0], [old.mountain, -6.3, z1 - 0.03, PI]]) {
      put(board(0.62, 0.46, 256, draw), x, 2.02, z + (yaw ? -0.02 : 0.02), yaw)
      k.block('plain', frame(x, z, yaw), [-0.35, 0.35, 1.75, 2.29, 0.005, 0.018], 0x22160e)
    }
    chandelier()
  }

  function chandelier() {
    const g = new T.Group(), brass = new T.MeshLambertMaterial({ color: 0xc79a45 }), n = 8
    const bulb = new T.MeshBasicMaterial({ color: 0xfff0cc })
    const add = (geometry, m, x, y, z) => {
      const o = new T.Mesh(geometry, m)
      o.position.set(x, y, z)
      g.add(o)
      return o
    }
    add(new T.CylinderGeometry(0.012, 0.012, 0.42, 6), brass, 0, 0.42, 0)
    add(new T.SphereGeometry(0.09, 14, 10), brass, 0, 0.18, 0)
    add(new T.TorusGeometry(0.36, 0.014, 6, 36), brass, 0, 0.06, 0).rotation.x = PI / 2
    const drops = []
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2, x = cos(a) * 0.36, z = sin(a) * 0.36
      add(new T.CylinderGeometry(0.018, 0.018, 0.09, 8), brass, x, 0.1, z)
      add(new T.SphereGeometry(0.03, 10, 8), bulb, x, 0.18, z)
      for (let q = 0; q < 5; q++) drops.push([cos(a + q * 0.157) * 0.36, 0.0 - (q % 2) * 0.04, sin(a + q * 0.157) * 0.36])
      for (let q = 1; q < 5; q++) drops.push([x * (1 - q / 5), 0.06 - sin((q / 5) * PI) * 0.09 - q * 0.02, z * (1 - q / 5)])
    }
    const m = new T.InstancedMesh(new T.OctahedronGeometry(0.02), new T.MeshPhongMaterial({ color: 0xe8f2f8, specular: 0xffffff, shininess: 120, transparent: true, opacity: 0.8, flatShading: true }), drops.length)
    const at = new T.Object3D()
    drops.forEach((d, i) => {
      at.position.set(...d)
      at.scale.set(1, 1.7, 1)
      at.updateMatrix()
      m.setMatrixAt(i, at.matrix)
    })
    g.add(m)
    g.userData.bulb = bulb
    put(g, pool.x, 2.72, pool.z)
    lamps.push([bulb, 0xfff0cc])
  }

  function counting() {
    k.at('counting')
    const [x0, x1, z0, z1] = rooms.counting, top = 3.2
    walls(rooms.counting, [[1.1, 'plain', 0x8fa5ad], [1.14, 'plain', 0x50646c], [top, 'plain', 0xe8e8e0]], { east: [[-8, -6.4, 0.95, 2.45]], west: [door] })
    slab('tile', rooms.counting, 0, 0xc9cdc6)
    slab('ceiling', rooms.counting, top, 0xf0f0ea)
    k.block('plain', frame(x1, -7.2), [0.14, 0.2, 0.95, 2.45, -0.03, 0.03], white)
    for (const z of [-8.8, -5.2]) {
      k.block('plain', frame(7.1, z), [-1.1, 1.1, top - 0.09, top - 0.02, -0.09, 0.09], 0xd9dbd8)
      const tube = new T.Mesh(new T.BoxGeometry(2, 0.03, 0.1), new T.MeshBasicMaterial({ color: 0xf4fbff }))
      put(tube, 7.1, top - 0.1, z)
      lamps.push([tube.material, 0xf4fbff])
    }
    // Racks of electronics along the south wall.
    for (let i = 0; i < 4; i++) {
      const f = frame(6.7 + i * 0.78, z1 - 0.36, PI)
      k.block('plain', f, [-0.36, 0.36, 0, 2.05, -0.34, 0.32], 0x59656b)
      for (let q = 0; q < 9; q++) {
        k.block('plain', f, [-0.32, 0.32, 0.14 + q * 0.21, 0.32 + q * 0.21, 0.32, 0.345], [0x2f3639, 0x9aa3a2, 0x394a52][(q + i) % 3])
        for (const e of [-0.24, 0.24]) k.tube('plain', [f.o[0] + f.u[0] * e, 0.23 + q * 0.21, f.o[2] + f.n[1] * 0.345], [f.o[0] + f.u[0] * e, 0.23 + q * 0.21, f.o[2] + f.n[1] * 0.375], 0.018, 8, 0x15181a, true)
      }
    }
    solid(6.3, 9.45, z1 - 0.72, z1, 2)
    put(chart, 7.9, 1.98, z0 + 0.03)
    k.block('plain', frame(7.9, z0), [-1.31, 1.31, 0.88, 3.08, 0, 0.02], 0x5d4630)
    // Three screens on the desk, left of the map.
    for (let i = 0; i < 3; i++) {
      const x = 5.05 + i * 0.6
      k.block('plain', frame(x, z0 + 0.42), [-0.27, 0.27, 0.86, 1.24, -0.03, 0.012], 0x202426)
      k.block('plain', frame(x, z0 + 0.4), [-0.03, 0.03, 0.77, 0.9, -0.02, 0.02], 0x202426)
      k.block('plain', frame(x, z0 + 0.42), [-0.12, 0.12, 0.77, 0.785, -0.09, 0.09], 0x202426)
      const m = board(0.5, 0.33, 320, (g, w, h, t, values) => trace(g, w, h, t, i, values), true)
      screens.push(m)
      put(m, x, 1.05, z0 + 0.437)
    }
    // The long desk under the wall map.
    const d = frame(7, z0 + 0.62)
    k.block('plain', d, [-2.2, 2.2, 0.72, 0.77, -0.42, 0.42], 0xb58a5c)
    for (const e of [-2.1, -0.7, 0.7, 2.1]) k.block('plain', d, [e - 0.03, e + 0.03, 0, 0.72, -0.38, 0.38], 0x5d4630)
    k.block('plain', d, [-1.5, -0.95, 0.77, 0.79, 0.05, 0.25], 0x2b2f31)
    k.block('plain', d, [0.15, 0.7, 0.77, 0.79, 0.05, 0.25], 0x2b2f31)
    k.block('plain', d, [1.2, 1.55, 0.77, 0.8, -0.05, 0.22], 0xf6f3ea)
    k.tube('plain', [8.95, 0.77, z0 + 0.6], [8.95, 0.86, z0 + 0.6], 0.04, 12, 0xb8493c, true)
    solid(4.75, 9.25, z0, z0 + 1.08, 0.8)
    for (const x of [5.8, 7.4]) {
      k.tube('plain', [x, 0, z0 + 1.45], [x, 0.44, z0 + 1.45], 0.03, 8, 0x2c2f31)
      k.block('plain', frame(x, z0 + 1.45), [-0.23, 0.23, 0.44, 0.52, -0.21, 0.21], 0x34424c)
      k.block('plain', frame(x, z0 + 1.64), [-0.21, 0.21, 0.6, 1, 0, 0.05], 0x34424c)
      for (let i = 0; i < 5; i++) k.tube('plain', [x, 0.06, z0 + 1.45], [x + cos(i * 1.257) * 0.27, 0.04, z0 + 1.45 + sin(i * 1.257) * 0.27], 0.018, 5, 0x2c2f31)
      solid(x - 0.24, x + 0.24, z0 + 1.2, z0 + 1.7, 1)
    }
    // A shelf with folders, a kettle for the night shift.
    const s = frame(x1 - 0.22, -4.3, PI / 2)
    k.block('plain', s, [-0.75, 0.75, 0, 0.82, -0.22, 0.2], 0x8a6a48)
    for (let q = 0; q < 2; q++) k.block('plain', s, [-0.75, 0.75, 1.45 + q * 0.42, 1.48 + q * 0.42, -0.2, 0.12], 0x8a6a48)
    for (let i = 0; i < 20; i++) k.block('plain', s, [-0.72 + i * 0.07, -0.66 + i * 0.07, 1.48 + (i % 2) * 0.42, 1.79 + (i % 2) * 0.42, -0.16, 0.08], [0x37506b, 0x8f3a34, 0x4c6a48, 0xc9a24a][floor(chance(i, 581) * 4)])
    k.tube('plain', [x1 - 0.24, 0.82, -4.7], [x1 - 0.24, 1.02, -4.7], 0.085, 14, 0xc8ced0, true)
    for (const z of [-4.3, -4.12]) k.tube('plain', [x1 - 0.3, 0.82, z], [x1 - 0.3, 0.9, z], 0.036, 10, 0xf0ede4, true)
    solid(x1 - 0.45, x1, -5.05, -3.55, 0.85)
  }

  // A soft dark edge where walls meet the floor. It keeps the furniture on the ground.
  function corners() {
    const c = document.createElement('canvas')
    c.width = 4
    c.height = 64
    const g = c.getContext('2d'), f = g.createLinearGradient(0, 0, 0, 64)
    f.addColorStop(0, '#00000000')
    f.addColorStop(1, '#000000b0')
    g.fillStyle = f
    g.fillRect(0, 0, 4, 64)
    const m = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, opacity: 0.42, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
    const v = [], uv = [], quad = (a, b, d, e) => {
      v.push(...a, ...b, ...d, ...a, ...d, ...e)
      uv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1)
    }
    const w = 0.42, y = 0.006
    for (const [x0, x1, z0, z1] of Object.values(rooms)) {
      quad([x0, y, z0], [x1, y, z0], [x1, y, z0 + w], [x0, y, z0 + w])
      quad([x1, y, z1], [x0, y, z1], [x0, y, z1 - w], [x1, y, z1 - w])
      quad([x0, y, z1], [x0, y, z0], [x0 + w, y, z0], [x0 + w, y, z1])
      quad([x1, y, z0], [x1, y, z1], [x1 - w, y, z1], [x1 - w, y, z0])
    }
    for (const [x0, x1, z0, z1, top] of solids) {
      if (top > 2.5 || x1 - x0 < 0.3) continue
      const q = 0.16
      quad([x0, y, z1], [x1, y, z1], [x1 + q, y, z1 + q], [x0 - q, y, z1 + q])
      quad([x1, y, z0], [x0, y, z0], [x0 - q, y, z0 - q], [x1 + q, y, z0 - q])
      quad([x0, y, z0], [x0, y, z1], [x0 - q, y, z1 + q], [x0 - q, y, z0 - q])
      quad([x1, y, z1], [x1, y, z0], [x1 + q, y, z0 - q], [x1 + q, y, z1 + q])
    }
    const b = new T.BufferGeometry()
    b.setAttribute('position', new T.Float32BufferAttribute(v, 3))
    b.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    root.add(new T.Mesh(b, m))
  }

  return { scene, root, solids, views, clock, board, solid, lamps, frame, screens, chart }
}

// Lights, the people in the house, and the rules of a place for whoever walks in it.
export function indoors(phone, ground) {
  const r = stationRooms(phone, ground), { scene, root, solids, lamps } = r
  const day = new T.HemisphereLight(0xe6edf2, 0x8a7862, 1.35)
  scene.add(day)
  const lights = []
  const lamp = (x, y, z, color, power, reach = 12) => {
    const l = new T.PointLight(color, power, reach, 1.7)
    l.position.set(x, y, z)
    l.userData.power = power
    root.add(l)
    lights.push(l)
    return l
  }
  const star = lamp(pool.x, 2.62, pool.z, 0xffdfb0, 15)
  star.castShadow = !phone
  star.shadow.mapSize.setScalar(512)
  star.shadow.bias = -0.012
  star.shadow.normalBias = 0.09
  star.shadow.radius = 5
  lamp(0, 3.1, -4.6, 0xfff2dc, 11)
  lamp(0, 5.3, -9.4, 0xeaf6ff, 9)
  lamp(7.1, 2.8, -7, 0xeef7ff, 13)
  lamp(0, 2.6, -1.1, 0xffe9c8, 4, 6)
  // A small lamp with its own battery.
  const spare = new T.PointLight(0xff4a30, 0, 9, 1.6)
  spare.position.set(0, 2.5, -5)
  const spares = [spare, spare.clone(), spare.clone()]
  spares[1].position.set(7.1, 2.6, -8)
  spares[2].position.set(-6, 2.6, -5)
  root.add(...spares)
  let powered = true, level = 1, drawn = -1

  const people = []
  function person(look, serial, x, z, face, more) {
    const [style, tile, shirt] = look
    const body = resident(serial % 7, blob, style, { parent: root, serial, shirt, tile })
    const q = { body, style, look: serial, wave: 0, talk: 0, shown: true, home: face, ...more }
    body.expression.w = 0.4
    body.pos.set(x, 0, z)
    body.group.rotation.y = face
    people.push(q)
    return q
  }
  const physicist = person([6, 5, 0xdfe6ea], 81, -5.6, -5.2, -PI * 0.75, { name: 'Ashot', line: 0, lines: ashotLines })
  arrival(faces[physicist.style], () => {})
  const turnTo = (a, b) => atan2(sin(b - a), cos(b - a))
  const crew = {
    people, physicist,
    near(p, reach = 2.4) {
      return people.find((q) => hypot(q.body.pos.x - p.x, q.body.pos.z + O - p.z) < reach) ?? null
    },
    words: () => ['Բարև։', 'Hello!'],
    greet(p) {
      const q = this.near(p, 6)
      if (q) q.wave = 1.9
      return q ? [q] : []
    },
    contact(x, z, reach, visit) {
      for (const { body: { pos } } of people) {
        const dx = x - pos.x, dz = z - O - pos.z, d = hypot(dx, dz), gap = 0.3 + reach
        if (d < gap) visit(dx / (d || 1), dz / (d || 1), gap - d)
      }
    },
    update(dt, t, p) {
      for (const q of people) {
        const { body } = q, { pos, group, bones } = body, to = q.goal, d = hypot(pos.x - p.x, pos.z + O - p.z)
        let speed = 0, face = d < 4 ? atan2(p.x - pos.x, p.z - O - pos.z) : q.home
        if (to?.length) {
          const [x, z] = to[0], dx = x - pos.x, dz = z - pos.z, left = hypot(dx, dz)
          if (left < 0.08) to.shift()
          else {
            speed = q.pace ?? 1.35
            pos.x += (dx / left) * min(left, speed * dt)
            pos.z += (dz / left) * min(left, speed * dt)
            face = atan2(dx, dz)
          }
        }
        group.rotation.y += turnTo(group.rotation.y, face) * (1 - exp(-dt * 6))
        body.move(dt, speed, 0, false, 0, speed > 0)
        // On the red sofa, with his hands around a glass.
        if (q.pose === 'sofa') {
          body.root.position.y = 0.6
          for (const [s, f] of [['L', 1], ['R', -1]]) {
            bones['UpperLeg_' + s].rotation.set(-1.5, 0.1 * f, 0)
            bones['LowerLeg_' + s].rotation.set(1.42, 0, 0)
            bones['UpperArm_' + s].rotation.set(-0.42, 0, -0.03 * f)
            bones['LowerArm_' + s].rotation.set(-0.9, 0, -0.3 * f)
          }
          group.rotation.y = q.home
        }
        if (q.wave > 0) {
          q.wave -= dt
          const up = min(1, q.wave * 3, (1.9 - q.wave) * 4)
          bones.UpperArm_R.rotation.x += (-2.3 - bones.UpperArm_R.rotation.x) * up
          bones.UpperArm_R.rotation.z += (-0.35 - bones.UpperArm_R.rotation.z) * up
          bones.LowerArm_R.rotation.x += (-0.55 - bones.LowerArm_R.rotation.x) * up
          bones.LowerArm_R.rotation.z = 0.4 * sin(q.wave * 11) * up
        }
        if (q.talk > 0) q.talk -= dt
        group.userData.talking = q.talk > 0
      }
    },
  }

  // Walls, furniture and the edge of the stairs.
  function contact(x, z, reach, visit) {
    z -= O
    for (const [x0, x1, z0, z1] of solids) {
      const px = max(x0, min(x1, x)), pz = max(z0, min(z1, z)), dx = x - px, dz = z - pz, d = hypot(dx, dz)
      if (d >= reach) continue
      if (d > 0) visit(dx / d, dz / d, reach - d)
      else {
        // Inside a box: out through the closest side.
        const [gap, nx, nz] = [[x - x0, -1, 0], [x1 - x, 1, 0], [z - z0, 0, -1], [z1 - z, 0, 1]].sort((a, b) => a[0] - b[0])[0]
        visit(nx, nz, gap + reach)
      }
    }
  }
  const room = (x, z) => Object.entries(rooms).find(([, [x0, x1, z0, z1]]) => x > x0 - 0.2 && x < x1 + 0.2 && z - O > z0 - 0.2 && z - O < z1 + 0.2)?.[0]
  return {
    ...r, crew, spares, day,
    land: { left: 0, count: 0 },
    ground: { height: (x, z) => floorAt(x, z - O), slope: () => [0, 0], open: () => true, offshore: () => -1e3, wayAt: () => null, snow: () => 0, hill: () => 0, stony: () => 0 },
    stones: { solid() {} },
    buildings: { contact },
    // A camera must not look through a wall.
    blocked(x, y, z) {
      const q = z - O
      if (y > (room(x, z) === 'hall' && q < -6.6 ? 6 : 3)) return true
      if (room(x, z) === 'hall' && y < floorAt(x, q) + 0.25) return true
      return solids.some(([x0, x1, z0, z1, top]) => top > y && x > x0 - 0.16 && x < x1 + 0.16 && q > z0 - 0.16 && q < z1 + 0.16) || (!room(x, z) && !(abs(x) < 4 && q > -6 && q < -2))
    },
    room,
    power(on) {
      powered = on
    },
    get powered() {
      return powered
    },
    // flash: lightning in the windows. dusk: how dark the day is.
    update(p, t, budget, dt = 0.016, dusk = 0, flash = 0) {
      level = powered ? min(1, level + dt * (level < 0.5 ? 1.2 : 3)) : 0
      // Tubes flicker before they burn.
      const glow = level < 1 && level > 0.05 ? (sin(t * 71) > 0.2 - level ? level : 0.08) : level
      for (const l of lights) l.intensity = l.userData.power * glow
      for (const l of spares) l.intensity = powered ? 0 : 2.6 + 0.3 * sin(t * 5)
      for (const [m, color] of lamps) m.color.set(color).multiplyScalar(0.06 + 0.94 * glow)
      day.intensity = 1.35 * (1 - dusk * 0.62) * (powered ? 1 : 0.42) + flash * 2.6
      // The screens move on twice a second. Without power they are black.
      const step = floor(t * 2) + (powered ? 0 : 0.5)
      if (step !== drawn && room(p.x, p.z) === 'counting') {
        drawn = step
        r.screens.forEach((m, i) => m.userData.paint(t, this.values?.[i]))
      }
      for (const m of r.screens) m.material.color.setScalar(powered ? 1.3 : 0)
      r.clock.material.color.setScalar(powered ? 1.5 : 0)
      for (const v of r.views) v.material.color.setScalar(1 + flash * 2.4)
    },
  }
}

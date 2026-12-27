import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

// Alexander Tamanyan at the foot of the Cascade: the sculptor A. Hovsepyan and
// the architect S. Petrosyan set him up in 1973, leaning on his table over the
// plan of Yerevan. The figure comes from tools/tamanyan.py. This file sets it on
// its polished platform.
// Metres from the middle of the monument, z runs towards Moskovyan Street.
export const model = 'models/tamanyan.glb'
export const plinth = { west: -4.83, east: 8.035, north: -3.495, south: 7.602, top: 0.486 }
// The city plan lies in a lowered corner of the platform.
export const plan = { west: 5.211, east: 8.035, north: 4.794, south: 7.602, top: 0.338 }
// A carved block stands out of the opposite corner.
export const block = { west: -5.1, east: -4.03, north: 6.66, south: 7.73, top: 0.625 }
export const words = {
  front: 'ՃԱՐՏԱՐԱՊԵՏ  ԱԼԵՔՍԱՆԴՐ ԹԱՄԱՆՅԱՆ',
  plan: 'ՆԱ ՏԵՍԵԼ Է ԵՐԵՎԻ ԱՐԵՎԱՅԻՆ ՄԻ ՔԱՂԱՔ...',
  poet: 'ԵՂԻՇԵ ՉԱՐԵՆՑ',
}
// The game knows no floor on the platform. Who jumped onto it would sink into
// the stone and stay there, so its edge stops a jump as well (1.74 m at most).
export const guard = 1.9
const wall = (west, east, north, south) => ({
  x: (west + east) / 2,
  z: (north + south) / 2,
  w: east - west,
  d: south - north,
  y: 0,
  height: guard,
})
export const walls = [
  wall(plinth.west, plinth.east, plinth.north, plinth.south),
  wall(block.west, block.east, block.north, block.south),
]
// Metres at which the light version of the figure takes over.
export const swap = { desktop: 46, phone: 24 }

// ---- the picture of all polished and carved faces, on one sheet ------------
export const sheet = { w: 2048, h: 1408 }
const at = {
  plan: [0, 0, 900, 900],
  top: [908, 0, 1140, 984],
  front: [0, 992, 2048, 100],
  side: [0, 1100, 2048, 100],
  step: [0, 1208, 1100, 58],
  south: [1108, 1208, 340, 200],
  west: [1456, 1208, 340, 200],
}
const rough = '#7f807a',
  edge = '#3a3f41'
// The streets of the plan, in hundredths of the slab, read off the stone:
// width, then points from west to east and from north to south.
export const streets = [
  // The ring of boulevards and the arcs outside and inside of it.
  [1.7, 45, 83.6, 50, 85, 57, 84.6, 64, 82.4, 71, 79, 77, 74.5, 82, 68, 85.6, 60, 87.2, 51, 86.4, 42, 83, 32, 77, 23, 70, 17, 62, 13.2, 52, 11.7, 42, 12.6, 33, 15.6, 26, 20.8, 21, 28, 19, 36, 18.7, 45, 20, 53, 23, 60],
  [1.2, 50, 80.8, 58, 79.4, 66, 75, 73, 68.5, 78, 60, 80.2, 51, 79.6, 41, 76, 32, 70.5, 25.5],
  [1, 55, 75, 61, 73.6, 67, 69.2, 71, 63, 72.8, 56],
  [1.4, 50, 94.4, 60, 93, 69, 89.8, 78, 84],
  [1, 83, 77.5, 88, 71, 93, 61, 95, 51, 94.6, 44, 92, 38],
  [3, 100, 51, 92, 67, 86, 84, 78.6, 100],
  // The northern avenue, the squares on it and the street to the south.
  [1, 48.2, 0, 48.2, 31],
  [1, 51.2, 0, 51.2, 31],
  [1.7, 49.4, 30, 49.2, 100],
  [2.4, 50, 76.4, 62, 67.4, 70, 60.4, 79, 53.5, 86, 50],
  [1.6, 32, 46, 39, 51, 45, 57, 53, 61, 62, 68, 70, 74, 80, 80.5],
  [1.6, 23, 56, 31, 65, 36, 71.5, 41.5, 79],
  [1.4, 60, 66, 63, 76, 68, 89, 72.4, 100],
  // Streets of the old grid, one way and the other.
  [0.9, 26, 57, 33, 50, 42, 41.5, 52, 32.5, 63, 23, 75, 13, 84, 5],
  [0.9, 29.6, 60.4, 41, 50.5, 52, 41, 62, 31.6, 72, 22.5, 81, 14],
  [0.8, 34, 60.6, 44, 51.5, 57, 41, 66, 34, 74, 28, 88, 21.5],
  [0.9, 50.6, 58.4, 58, 53, 66, 45, 74, 37],
  [0.9, 50.8, 62.4, 60, 56, 67, 50, 74.4, 44],
  [0.9, 51, 67.6, 62, 60.2, 74.4, 51],
  [0.7, 27, 47, 33, 40, 39, 33.6],
  [0.8, 31, 31, 41, 40, 50, 47.4, 60, 55.4],
  [0.8, 28, 35, 38, 44, 47.4, 53],
  [0.9, 41, 29.6, 49, 36, 57, 44, 66, 52.4],
  [0.9, 45, 28.8, 56, 37, 66, 45, 74, 53],
  [0.9, 55, 29, 67, 39, 74.4, 46],
  [0.8, 59, 30, 66, 36, 74, 42],
  [0.8, 62, 25.4, 74, 35.4],
  [0.8, 65, 21.6, 73, 28.4],
  [0.9, 57, 52.6, 61.6, 60, 65.4, 64.6],
  [0.8, 60.6, 49, 69, 61],
  [1, 30, 60.4, 36, 60.2, 42, 61],
  [0.7, 34, 62, 36.6, 66.4],
  [0.7, 37.4, 61, 39.4, 65],
  [0.8, 31, 64, 35, 61.4],
  [0.8, 34, 68.6, 45, 62.6],
  [0.8, 36.6, 70.6, 45.4, 65.4],
  [0.8, 38.4, 73, 49, 66.6],
  [0.8, 40, 75.4, 49.4, 69.4],
  [0.8, 42, 77, 49.4, 72.4],
  [0.8, 41, 67.6, 44, 72, 48, 79],
  [0.8, 45, 70, 49, 76],
  [1.1, 45.4, 63, 43.4, 72, 41.4, 78.4],
  [1, 43.6, 81.4, 49.4, 77],
  // The hills in the north.
  [1, 24, 3, 32, 3.4, 42, 6, 50, 7, 58, 6.4, 65, 3.2],
  [0.9, 41, 0.6, 45, 2.8, 50, 3.4, 56, 2.8, 60, 0.6],
  [1.4, 35, 5, 40, 12, 45.4, 19.6],
  [1.4, 66, 3, 60, 11, 55, 18],
  [1, 30, 31, 36, 26, 41, 24, 46.6, 22.4],
  [1.2, 69.4, 12, 68, 9, 69.4, 6.4, 73, 5, 77, 6.4, 83, 11, 90, 21, 88.6, 30, 92, 36, 100, 38],
  [1, 74, 16, 80, 10, 86, 4, 95, 5, 100, 8],
  [1, 88, 5, 88.6, 11, 85, 17, 81, 20, 80, 24, 82, 28],
  [1, 100, 6, 93, 13, 90, 21],
  [0.8, 75, 34, 83, 28, 90, 21],
  [0.9, 75, 43, 84, 41.4, 95, 39],
  [1.1, 81, 56, 86, 60, 92, 64.4],
  // The west: a round quarter, a star of streets, the way out of the city.
  [1.3, 0, 22, 10, 21, 16, 18, 21, 15],
  [1.2, 20.6, 0, 20, 4, 16, 8, 16.6, 15, 15.4, 23, 17.4, 29],
  [1, 16, 8, 11, 12.4],
  [1.2, 11, 21.4, 13, 26, 14, 30, 16, 32.6],
  [2, 0, 40.6, 8, 37, 15.4, 32, 24, 37, 32, 46],
  [1, 4, 40, 1.8, 47, 3.4, 54, 9, 57.4, 20, 59, 27, 60.4],
  [0.9, 4, 47.4, 14, 46, 24, 47.6],
  [0.9, 8, 41, 14, 46, 19.4, 53, 22, 59],
  [0.9, 13.4, 39, 14, 46, 12, 56, 18.6, 67],
  [1.1, 23, 60, 18.6, 67, 15, 74, 22, 84],
  [1.6, 0, 73.4, 7, 74, 15, 75],
  [0.5, 17, 79, 12, 80, 12, 86, 17.4, 91.6],
  [1.2, 20.6, 89, 18, 92, 19.2, 96, 19.4, 100],
  [0.8, 18, 73, 24, 78, 29, 84],
  [1, 22, 70, 27, 77, 33, 86],
  [0.8, 20, 80, 26, 76.6],
  [0.8, 17.4, 74, 24, 71],
  [1.1, 22, 84.4, 31, 84],
  [1.4, 22, 89.6, 34, 89.4],
  [0.6, 30.4, 84, 30.4, 89.4],
  [1, 22.4, 84.4, 20.6, 89.6],
]
// Squares, parks and lakes: x, y, half the width, half the height, turn.
export const squares = [
  [45.4, 61, 4, 3.6, 0],
  [26, 10, 8.2, 5.4, -0.45],
  [81, 81, 3.5, 3.9, 0],
  [18.6, 67, 2.6, 2.7, 0],
  [79, 53, 2.9, 2.7, 0],
  [57.4, 52.6, 2, 1.8, 0],
  [32.6, 47, 2.8, 2.6, 0],
  [86, 4, 3, 2.7, 0],
  [49.6, 32, 3, 2.2, 0],
]
const parade = [
  [31, 82, 40, 76.4, 44.6, 83, 35, 89.4, 36.4, 92, 34.4, 100, 32, 100, 32, 90, 33.4, 88],
  [22.4, 70, 31, 65, 34, 69, 27, 74, 26.4, 77, 24.4, 77],
]

function random(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}
function granite(c, [x, y, w, h], tone, rand) {
  c.fillStyle = tone
  c.fillRect(x, y, w, h)
  for (let i = 0; i < (w * h) / 26; i++) {
    c.fillStyle = rand() < 0.5 ? 'rgba(12,14,14,.16)' : 'rgba(225,228,220,.1)'
    c.fillRect(x + rand() * (w - 2), y + rand() * (h - 2), 0.6 + rand() * 1.3, 0.6 + rand() * 1.3)
  }
}
const joint = (c, x, y, X, Y, wide = 1.6) => {
  c.lineWidth = wide
  c.strokeStyle = '#141616'
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(X, Y)
  c.stroke()
}
function curve(c, q) {
  const n = q.length / 2,
    p = (i) => [q[2 * Math.min(n - 1, Math.max(0, i))], q[2 * Math.min(n - 1, Math.max(0, i)) + 1]]
  c.beginPath()
  c.moveTo(...p(0))
  for (let i = 0; i < n - 1; i++) {
    const [a, b, d, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)]
    // Long streets stay straight, only the rounder ones bend at their points.
    const k = n > 4 ? 1 / 6 : 1 / 14
    c.bezierCurveTo(
      b[0] + (d[0] - a[0]) * k,
      b[1] + (d[1] - a[1]) * k,
      d[0] - (e[0] - b[0]) * k,
      d[1] - (e[1] - b[1]) * k,
      ...d,
    )
  }
}
function cityPlan(c, box, rand) {
  const [x, y, w, h] = box
  granite(c, box, '#4d5459', rand)
  c.save()
  c.beginPath()
  c.rect(x, y, w, h)
  c.clip()
  c.translate(x, y)
  c.scale(w / 100, h / 100)
  c.lineCap = c.lineJoin = 'round'
  // Twice: the shaded edge of the groove first, its rough floor over it.
  for (const [tone, shift, more] of [
    [edge, -0.16, 0.42],
    [rough, 0, 0],
  ]) {
    c.save()
    c.translate(shift, shift)
    c.strokeStyle = c.fillStyle = tone
    for (const [width, ...q] of streets) {
      c.lineWidth = width + more
      curve(c, q)
      c.stroke()
    }
    for (const [a, b, r, s, turn] of squares) {
      c.beginPath()
      c.ellipse(a, b, r + more / 2, s + more / 2, turn, 0, 7)
      c.fill()
    }
    for (const q of parade) {
      c.beginPath()
      for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1])
      c.closePath()
      c.lineWidth = 0.6 + more
      c.stroke()
      c.fill()
    }
    c.restore()
  }
  for (let i = 0; i < 9000; i++) {
    c.fillStyle = rand() < 0.5 ? 'rgba(20,20,18,.13)' : 'rgba(255,250,235,.12)'
    c.fillRect(rand() * 100, rand() * 100, 0.16, 0.16)
  }
  for (const k of [24.6, 51, 75]) joint(c, k, 0, k, 100, 0.34)
  joint(c, 0, 49.8, 100, 49.8, 0.26)
  c.restore()
}
function paving(c, box, rand) {
  const [x, y, w, h] = box
  granite(c, box, '#585d61', rand)
  const metre = w / (plinth.east - plinth.west)
  for (let z = 0; z < h; ) {
    const deep = Math.min(h - z, (0.62 + rand() * 0.42) * metre)
    for (let a = -rand() * metre; a < w; ) {
      const long = (0.8 + rand() * 1.3) * metre,
        left = Math.max(0, a),
        right = Math.min(w, a + long)
      if (right > left) {
        c.fillStyle = rand() < 0.5 ? `rgba(255,255,255,${rand() * 0.06})` : `rgba(0,0,0,${rand() * 0.1})`
        c.fillRect(x + left, y + z, right - left, deep)
        if (a > 0) joint(c, x + a, y + z, x + a, y + z + deep, 1)
        // Some slabs have sunk and left a black slot.
        if (rand() < 0.16) joint(c, x + left, y + z, x + Math.min(right, left + 0.5 * metre), y + z, 3.4)
      }
      a += long
    }
    joint(c, x, y + z, x + w, y + z, 1)
    z += deep
  }
  // Dust and old rain. The stone is dark where the monument keeps it dry.
  for (let i = 0; i < 90; i++) {
    const a = x + rand() * w,
      b = y + rand() * h,
      r = 14 + rand() * 80,
      g = c.createRadialGradient(a, b, 0, a, b, r)
    g.addColorStop(0, rand() < 0.5 ? 'rgba(190,196,196,.07)' : 'rgba(10,12,14,.1)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    c.save()
    c.beginPath()
    c.rect(x, y, w, h)
    c.clip()
    c.fillStyle = g
    c.fillRect(a - r, b - r, 2 * r, 2 * r)
    c.restore()
  }
  const px = (a) => x + (a - plinth.west) * metre,
    pz = (a) => y + (a - plinth.north) * metre
  c.save()
  c.filter = 'blur(9px)'
  c.fillStyle = 'rgba(4,6,8,.5)'
  for (const s of [-1, 1]) c.fillRect(px(s * 2.3 - 0.5), pz(0.12), metre, 0.9 * metre)
  c.beginPath()
  c.ellipse(px(-0.03), pz(-0.45), 1.12 * metre, 1.02 * metre, 0, 0, 7)
  c.fill()
  c.restore()
}
// Upright polished slabs over a rough foot in the shade.
function upright(c, box, joints, rand, tone = '#666e6c') {
  const [x, y, w, h] = box
  granite(c, box, tone, rand)
  let last = 0
  for (const k of [...joints, 1]) {
    c.fillStyle = rand() < 0.5 ? `rgba(255,255,240,${rand() * 0.08})` : `rgba(0,0,0,${rand() * 0.16})`
    c.fillRect(x + last * w, y, (k - last) * w, h)
    last = k
  }
  for (let i = 0; i < w / 40; i++) {
    const a = x + rand() * w,
      r = 10 + rand() * 24,
      g = c.createRadialGradient(a, y + h * 0.8, 0, a, y + h * 0.8, r)
    g.addColorStop(0, 'rgba(150,158,140,.13)')
    g.addColorStop(1, 'rgba(150,158,140,0)')
    c.fillStyle = g
    c.fillRect(Math.max(x, a - r), y, 2 * r, h)
  }
  for (const k of joints) joint(c, x + k * w, y, x + k * w, y + h * 0.92, 1.8)
  c.fillStyle = 'rgba(235,240,235,.16)'
  c.fillRect(x, y, w, h * 0.014 + 1)
  c.fillStyle = '#121413'
  c.fillRect(x, y + h * 0.915, w, h * 0.05)
  c.fillStyle = '#6d6658'
  c.fillRect(x, y + h * 0.955, w, h * 0.045)
}
// Thin letters cut into the stone. The city's font is heavier than the chisel
// was, so each letter keeps only what it shares with itself moved a little.
function carve(c, text, x, X, y, size) {
  const [full, thin] = [0, 1].map(() => {
    const own = document.createElement('canvas')
    own.width = X - x
    own.height = size * 2
    return own.getContext('2d')
  })
  full.textBaseline = 'middle'
  full.font = `400 ${size}px "Noto Sans Armenian", "Inter Variable", sans-serif`
  full.scale(full.canvas.width / (full.measureText(text).width || 1), 1)
  full.fillStyle = '#d8d3c0'
  full.fillText(text, 0, size)
  thin.drawImage(full.canvas, 0, 0)
  thin.globalCompositeOperation = 'destination-in'
  for (let a = 0; a < 8; a++)
    thin.drawImage(full.canvas, Math.cos((a * Math.PI) / 4) * size * 0.036, Math.sin((a * Math.PI) / 4) * size * 0.036)
  c.save()
  // The upper edge of a groove lies in its own shade.
  c.shadowColor = 'rgba(8,8,6,.8)'
  c.shadowOffsetX = c.shadowOffsetY = -size * 0.02
  c.drawImage(thin.canvas, x, y - size)
  c.restore()
}
function rosette(c, x, y, r) {
  c.save()
  c.strokeStyle = '#d5ccb0'
  c.lineWidth = r * 0.11
  c.beginPath()
  c.arc(x, y, r, 0, 7)
  c.stroke()
  c.lineWidth = r * 0.08
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    c.beginPath()
    c.moveTo(x, y)
    c.quadraticCurveTo(x + Math.cos(a - 0.6) * r * 0.62, y + Math.sin(a - 0.6) * r * 0.62, x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86)
    c.quadraticCurveTo(x + Math.cos(a + 0.6) * r * 0.62, y + Math.sin(a + 0.6) * r * 0.62, x, y)
    c.stroke()
  }
  c.restore()
}
// The carved block. A band of five ribs runs round the edge, throws hooked
// feathers inwards and knots itself in the middle: over two pomegranates on
// the front, round a single leaf on the west side.
function carving(c, box, leaf, rand) {
  const [x, y, w, h] = box,
    pale = '#8d8a7d',
    dark = '#4b4c47',
    rib = '#7d7b6e'
  granite(c, box, pale, rand)
  c.save()
  c.beginPath()
  c.rect(x, y, w, h)
  c.clip()
  c.translate(x, y)
  c.scale(w / 170, h / 100)
  c.lineCap = c.lineJoin = 'round'
  const raised = (draw, wide, tone = dark) => {
    c.save()
    c.shadowColor = 'rgba(20,14,6,.75)'
    c.shadowOffsetX = 1.6
    c.shadowOffsetY = 2
    c.shadowBlur = 1.6
    c.strokeStyle = c.fillStyle = tone
    c.lineWidth = wide
    draw()
    c.restore()
  }
  const line = (draw, wide = 0.7) => {
    c.strokeStyle = rib
    c.lineWidth = wide
    draw()
  }
  for (const s of [-1, 1]) {
    c.save()
    c.translate(85, 0)
    c.scale(s, 1)
    // Feathers, longest at the bottom.
    for (let i = 0; i < 5; i++) {
      const b = 36 + i * 13.4,
        reach = 47 - (i ? 0 : 5)
      const hook = () => {
        c.beginPath()
        c.moveTo(75, b - 24)
        c.bezierCurveTo(74, b - 6, 63, b + 5, reach + 2, b + (i ? 3 : -2))
        c.stroke()
      }
      raised(hook, 9)
      raised(() => {
        c.beginPath()
        c.arc(reach + 1, b + (i ? 1.6 : -4), 4.4, 0, 7)
        c.fill()
      }, 1)
      line(hook)
      c.beginPath()
      c.arc(reach + 1, b + (i ? 1.6 : -4), 2, 0, 7)
      c.fillStyle = i ? pale : dark
      c.fill()
    }
    const band = (k) => () => {
      c.beginPath()
      c.moveTo(79.5 - k, 104)
      c.lineTo(79.5 - k, 22)
      c.quadraticCurveTo(79.5 - k, 4.5 + k, 62, 4.5 + k)
      c.lineTo(14, 4.5 + k)
      c.bezierCurveTo(2 - k * 0.3, 4.5 + k, 2 - k * 0.3, 24 + k * 0.6, -8 + k * 0.3, 30 + k * 0.5)
    }
    const ribs = [0, 4, 8, 12, 16]
    raised(() => {
      for (const k of ribs) {
        band(k)()
        c.stroke()
      }
    }, 5)
    for (const k of ribs) line(() => (band(k)(), c.stroke()))
    if (!leaf) {
      // A small spiral beside the knot.
      raised(() => {
        c.beginPath()
        c.arc(31, 29, 4.6, -1.6, 4.2)
        c.stroke()
      }, 2.4)
      // A branch with its leaves, and the fruit at its end.
      raised(() => {
        c.beginPath()
        c.moveTo(3, 34)
        c.quadraticCurveTo(24, 44, 14, 72)
        c.stroke()
      }, 6)
      for (let i = 0; i < 4; i++)
        for (const t of [-1, 1])
          raised(() => {
            const a = 15 + 3 * Math.sin(i),
              b = 45 + i * 7.4
            c.beginPath()
            c.moveTo(a, b + 3)
            c.quadraticCurveTo(a + t * 5, b + 3, a + t * 11.5, b - 5)
            c.quadraticCurveTo(a + t * 11, b + 5, a, b + 7)
            c.fill()
          }, 1)
      raised(() => {
        c.beginPath()
        c.ellipse(14, 78, 7, 7.6, 0, 0, 7)
        c.fill()
        c.beginPath()
        c.moveTo(10.4, 91)
        c.lineTo(14, 83)
        c.lineTo(17.6, 91)
        c.fill()
      }, 1)
      line(() => {
        c.beginPath()
        c.moveTo(3, 35)
        c.quadraticCurveTo(24, 45, 14, 71)
        c.stroke()
      })
    }
    c.restore()
  }
  c.translate(85, 0)
  if (leaf) {
    for (const k of [0, 4.6, 9.2]) {
      const oval = () => {
        c.beginPath()
        c.ellipse(0, 57, 22 - k, 30 - k, 0, 0, 7)
        c.stroke()
      }
      raised(oval, 4.6)
      line(oval)
    }
    for (let i = 0; i < 5; i++)
      for (const t of [-1, 1])
        raised(() => {
          c.beginPath()
          c.moveTo(0, 48 + i * 7)
          c.quadraticCurveTo(t * 5, 46 + i * 7, t * (9 - i), 38 + i * 7)
          c.stroke()
        }, 2.6)
  } else
    for (const t of [1, -1])
      raised(() => {
        c.beginPath()
        c.moveTo(-t * 9, 24)
        c.bezierCurveTo(-t * 9, 32, t * 9, 30, t * 9, 40)
        c.stroke()
      }, 6)
  c.restore()
}
export function drawSheet(c) {
  const rand = random(1973)
  c.fillStyle = '#4a4e4e'
  c.fillRect(0, 0, sheet.w, sheet.h)
  cityPlan(c, at.plan, rand)
  paving(c, at.top, rand)
  // Joints and letters of the front as measured on a photo, in metres.
  const long = plan.west - plinth.west,
    along = (m) => (m - plinth.west) / long
  upright(c, at.front, [-3.98, -2.79, -0.7, 0.91, 2.25, 3.05, 3.96].map(along), rand)
  const [fx, fy, fw, fh] = at.front
  carve(c, words.front, fx + along(-3.636) * fw, fx + along(1.094) * fw, fy + fh * 0.43, 62)
  rosette(c, fx + along(4.62) * fw, fy + fh * 0.46, fh * 0.25)
  upright(c, at.side, [0.09, 0.2, 0.33, 0.42, 0.55, 0.68, 0.79, 0.9], rand)
  const [sx, sy, sw, sh] = at.step
  granite(c, at.step, '#454a4b', rand)
  joint(c, sx + 0.757 * sw, sy, sx + 0.757 * sw, sy + sh, 2)
  rosette(c, sx + 26, sy + sh / 2, 19)
  carve(c, words.plan, sx + 0.05 * sw, sx + 0.872 * sw, sy + sh * 0.54, 40)
  carve(c, words.poet, sx + 0.884 * sw, sx + 0.978 * sw, sy + sh * 0.62, 17)
  carving(c, at.south, false, rand)
  carving(c, at.west, true, rand)
}

// ---- the platform as one shape with that one picture -----------------------
export function platform() {
  const position = [],
    normal = [],
    uv = [],
    index = []
  // A flat face from its upper left corner, as seen from outside.
  const face = (o, a, b, n, [x, y, w, h], [u0, v0, u1, v1] = [0, 0, 1, 1]) => {
    const i = position.length / 3
    for (const [s, t] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]) {
      position.push(...o.map((p, k) => p + a[k] * s + b[k] * t))
      normal.push(...n)
      uv.push((x + 1 + (u0 + (u1 - u0) * s) * (w - 2)) / sheet.w, 1 - (y + 1 + (v0 + (v1 - v0) * t) * (h - 2)) / sheet.h)
    }
    index.push(i, i + 3, i + 1, i + 1, i + 3, i + 2)
  }
  const p = plinth,
    q = plan,
    b = block,
    U = [1, 0, 0],
    foot = -0.04
  const lie = (west, east, north, south, y) =>
    face([west, y, north], [east - west, 0, 0], [0, 0, south - north], [0, 1, 0], at.top, [
      Math.max(0, (west - p.west) / (p.east - p.west)),
      (north - p.north) / (p.south - p.north),
      (east - p.west) / (p.east - p.west),
      Math.min(1, (south - p.north) / (p.south - p.north)),
    ])
  const down = (top) => [0, foot - top, 0],
    S = [0, 0, 1],
    N = [0, 0, -1],
    W = [-1, 0, 0]
  lie(p.west, q.west, p.north, p.south, p.top)
  lie(q.west, p.east, p.north, q.north, p.top)
  face([q.west, q.top, q.north], [q.east - q.west, 0, 0], [0, 0, q.south - q.north], [0, 1, 0], at.plan)
  face([p.west, p.top, p.south], [q.west - p.west, 0, 0], down(p.top), S, at.front)
  face([q.west, q.top, q.south], [q.east - q.west, 0, 0], down(q.top), S, at.side, [0.02, 0.3, 0.31, 1])
  face([q.west, p.top, q.north], [q.east - q.west, 0, 0], [0, q.top - p.top, 0], S, at.step)
  face([q.west, p.top, q.south], [0, 0, q.north - q.south], [0, q.top - p.top, 0], U, at.side, [0.56, 0, 0.84, 0.3])
  face([p.east, p.top, q.north], [0, 0, p.north - q.north], down(p.top), U, at.side, [0, 0, 0.82, 1])
  face([p.east, q.top, q.south], [0, 0, q.north - q.south], down(q.top), U, at.side, [0.6, 0.3, 0.88, 1])
  face([p.west, p.top, p.north], [0, 0, p.south - p.north], down(p.top), W, at.side)
  face([p.east, p.top, p.north], [p.west - p.east, 0, 0], down(p.top), N, at.side)
  face([b.west, b.top, b.south], [b.east - b.west, 0, 0], down(b.top), S, at.south)
  face([b.west, b.top, b.north], [0, 0, b.south - b.north], down(b.top), W, at.west)
  face([b.east, b.top, b.south], [0, 0, b.north - b.south], down(b.top), U, at.side, [0.1, 0.05, 0.2, 0.9])
  face([b.east, b.top, b.north], [b.west - b.east, 0, 0], down(b.top), N, at.side, [0.1, 0.05, 0.2, 0.9])
  face([b.west, b.top, b.north], [b.east - b.west, 0, 0], [0, 0, b.south - b.north], [0, 1, 0], at.top, [0.02, 0.8, 0.103, 0.9])
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  return g
}

// ---- the tooled basalt of the figure ---------------------------------------
// Dark porous veins run round him as they do through the real block. Each is a
// height, in halves of the table, for a direction seen from above (degrees, 0
// is the front) and a strength. Between -34 and 33 degrees the coat is open.
export const veins = [
  [[-180, 1.39, 0.7], [-143, 1.374, 0.9], [-126, 1.36, 1], [-103, 1.333, 1], [-90, 1.31, 1], [-77, 1.303, 1], [-72, 1.322, 1], [-62, 1.338, 1], [-51, 1.336, 1], [-41, 1.359, 1], [-34, 1.376, 1], [33, 1.504, 0.8], [43, 1.511, 1], [57, 1.513, 1], [68, 1.509, 1], [73, 1.5, 1], [79, 1.477, 1], [85, 1.463, 1], [92, 1.472, 1], [100, 1.459, 1], [111, 1.443, 1], [127, 1.447, 0.9], [140, 1.437, 0.8], [180, 1.39, 0.7]],
  [[-180, 1.4, 0], [-78, 1.41, 0], [-74, 1.421, 0.5], [-67, 1.434, 0.6], [-59, 1.437, 0.6], [-48, 1.459, 0.7], [-43, 1.483, 0.5], [-34, 1.491, 0.3], [-20, 1.49, 0], [180, 1.4, 0]],
  [[-180, 1.21, 0], [-95, 1.24, 0], [-79, 1.235, 0.4], [-63, 1.221, 0.55], [-54, 1.221, 0.55], [-45, 1.225, 0.6], [-36, 1.23, 0.6], [33, 1.244, 0.5], [45, 1.245, 0.6], [54, 1.24, 0.6], [62, 1.218, 0.7], [67, 1.194, 0.7], [71, 1.178, 0.6], [79, 1.187, 0.5], [92, 1.19, 0.3], [110, 1.2, 0], [180, 1.21, 0]],
  [[-180, 0.82, 0.5], [-160, 0.79, 0.4], [-146, 0.78, 0], [-143, 1.345, 0.6], [-126, 1.313, 0.8], [-101, 1.294, 0.8], [-79, 1.271, 0.7], [-70, 1.26, 0], [90, 0.88, 0], [100, 0.9, 0.4], [120, 0.84, 0.6], [145, 0.87, 0.5], [165, 0.8, 0.6], [180, 0.82, 0.5]],
]
// Within the open coat they are read from his right to his left.
export const inner = [
  [[-0.32, 1.33, 0.9], [-0.21, 1.34, 1], [-0.14, 1.36, 1], [-0.08, 1.423, 1], [0, 1.462, 1], [0.08, 1.479, 1], [0.13, 1.468, 1], [0.16, 1.47, 1], [0.32, 1.5, 0.9]],
  [[-0.32, 1.36, 0], [-0.2, 1.365, 0.6], [-0.13, 1.358, 0.8], [-0.04, 1.383, 0.8], [0.05, 1.372, 0.7], [0.13, 1.371, 0.6], [0.2, 1.36, 0]],
]
const along = (rows, x) => {
  let i = 1
  while (i < rows.length - 1 && rows[i][0] < x) i++
  const [a, b] = [rows[i - 1], rows[i]],
    t = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0])))
  return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
}
export function veinMap() {
  const n = 256,
    data = new Uint16Array(n * 4 * 4),
    put = (row, i, k, v) => (data[(row * n + i) * 4 + k] = T.DataUtils.toHalfFloat(v))
  for (let i = 0; i < n; i++) {
    veins.forEach((rows, k) => {
      const [y, strength] = along(rows, ((i + 0.5) / n) * 360 - 180)
      put(0, i, k, y)
      put(1, i, k, strength)
    })
    inner.forEach((rows, k) => {
      const [y, strength] = along(rows, ((i + 0.5) / n) * 0.8 - 0.4)
      put(2, i, k, y)
      put(3, i, k, strength)
    })
  }
  const map = new T.DataTexture(data, n, 4, T.RGBAFormat, T.HalfFloatType)
  map.wrapS = T.RepeatWrapping
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}
const noise = `
float bHash(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float bNoise(vec3 p){
  vec3 a=floor(p),v=fract(p); v=v*v*(3.-2.*v); vec2 s=vec2(1,0);
  return mix(mix(mix(bHash(a),bHash(a+s.xyy),v.x),mix(bHash(a+s.yxy),bHash(a+s.xxy),v.x),v.y),
    mix(mix(bHash(a+s.yyx),bHash(a+s.xyx),v.x),mix(bHash(a+s.yxx),bHash(a+1.),v.x),v.y),v.z);
}
// A run of rain from a down to b over the round of the head.
float bDrip(vec3 p,vec3 a,vec3 b,float w){
  const vec3 c=vec3(-.06,1.934,-.322);
  float off=abs(dot(p-c,normalize(cross(a-c,b-c))))+(bNoise(p*60.)-.5)*.003;
  return (1.-smoothstep(w*.5,w,off))*step(0.,dot(p-c,a+b-2.*c))*smoothstep(b.y-.004,b.y+.02,p.y)*(1.-smoothstep(a.y-.01,a.y,p.y));
}
`
export function basalt(std) {
  const m = std(0x7c898c, { roughness: 0.94, vertexColors: true }),
    map = veinMap()
  m.customProgramCacheKey = () => 'tamanyan-basalt'
  m.onBeforeCompile = (s) => {
    s.uniforms.bVeins = { value: map }
    s.vertexShader =
      'varying vec3 bAt;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n bAt=position;')
    s.fragmentShader =
      'varying vec3 bAt;\nuniform sampler2D bVeins;\n' +
      noise +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
   // u is measured in halves of the table, as the sculptor's script does.
   vec3 u=(bAt-vec3(0.,.486,1.05))/2.25;
   float bNear=1.-smoothstep(.003,.014,length(fwidth(bAt)));
   float bBroad=bNoise(bAt*1.6)*.6+bNoise(bAt*4.7)*.4;
   // Blows of the hammer, a good centimetre apart.
   float bPick=bNoise(bAt*vec3(128.,104.,128.)), bFine=bNoise(bAt*230.);
   // The face was dressed finer than the coat.
   float bCoarse=1.-.5*smoothstep(1.72,1.8,u.y)*step(u.z,-.05);
   float bRain=bNoise(vec3(bAt.x*15.,bAt.y*.7,bAt.z*15.))*.6+bNoise(vec3(bAt.x*5.,bAt.y*.4,bAt.z*5.))*.4;
   float bSky=smoothstep(0.,.85,vColor.r), bGroove=1.-smoothstep(.18,.72,vColor.g);
   float bWave=(bNoise(bAt*3.1)-.5)*.03+(bNoise(bAt*13.)-.5)*.014;
   float bTurn=atan(u.x,u.z+.55)/6.2831853+.5;
   vec4 bHigh=mix(texture2D(bVeins,vec2(u.x/.8+.5,.625)),texture2D(bVeins,vec2(bTurn,.125)),step(.5,vColor.a));
   vec4 bPower=mix(texture2D(bVeins,vec2(u.x/.8+.5,.875)),texture2D(bVeins,vec2(bTurn,.375)),step(.5,vColor.a));
   vec4 bOff=abs(vec4(u.y+bWave)-bHigh);
   float bPits=smoothstep(.3,.62,bNoise(bAt*41.));
   vec4 bLine=(1.-smoothstep(vec4(.004,.0015,.0015,.002),vec4(.0125,.005,.0055,.007),bOff))*bPower;
   float bVein=max(bLine.x*(.62+.38*bPits),max(bLine.y,max(bLine.z,bLine.w))*(.6+.4*bPits));
   bVein*=step(.62,u.y)*smoothstep(.04,-.02,u.z);
   // One crack in the block under his right hand.
   float bCrack=abs(u.x+.93+(u.y-.2)*.07+bWave*.5);
   bVein=max(bVein,(1.-smoothstep(.0012,.0045,bCrack))*step(u.y,.37)*step(.03,u.y)*step(-.1,u.z)*.8);
   vec3 bStone=diffuse*mix(.84,1.13,bBroad);
   bStone*=mix(vec3(1.),vec3(1.03,1.,.95),bNoise(bAt*.9+7.));
   bStone*=1.-.17*smoothstep(.5,.85,bRain);
   bStone*=mix(1.,.72+.4*bPick+.2*bFine,.25+.75*bNear);
   bStone*=mix(.5,1.,bSky)*(1.-.42*bGroove)*(1.+.07*(vColor.b-.5));
   bStone*=1.-.62*bVein;
   // Pigeons and rain have left white lines on his head.
   if(u.y>1.88){
     float bWhite=max(bDrip(u,vec3(-.005,2.08,-.27),vec3(.04,1.905,-.228),.0026),
       max(bDrip(u,vec3(-.088,2.075,-.22),vec3(-.1,1.965,-.15),.0028),bDrip(u,vec3(-.16,2.0,-.25),vec3(-.168,1.95,-.236),.0026)));
     bStone=mix(bStone,vec3(.5,.49,.46),bWhite*smoothstep(.2,.7,bNoise(bAt*33.))*.8);
   }
   diffuseColor.rgb=bStone;
   `,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `
   #include <normal_fragment_maps>
   // The same blows as relief, in metres.
   float bDeep=((bPick-.5)*.0042+(bFine-.5)*.0013)*bNear*bCoarse-bVein*.009;
   vec3 bX=dFdx(-vViewPosition), bY=dFdy(-vViewPosition);
   vec3 bA=cross(bY,normal), bB=cross(normal,bX);
   float bDet=dot(bX,bA);
   vec3 bSlope=sign(bDet)*(dFdx(bDeep)*bA+dFdy(bDeep)*bB);
   normal=normalize(abs(bDet)*normal-bSlope*min(1.,.6+.4*bNear));
   `,
        )
        .replace(
          '#include <aomap_fragment>',
          `
   #include <aomap_fragment>
   reflectedLight.indirectDiffuse*=mix(.34,1.,bSky)*(1.-.35*bGroove);
   reflectedLight.indirectSpecular*=bSky;
   reflectedLight.directDiffuse*=1.-.2*bGroove;
   `,
        )
  }
  return m
}
// Polished where it is dark, rough in the pale lines cut into it.
function polished(std, map) {
  const m = std(0xffffff, { map, roughness: 0.2 })
  m.customProgramCacheKey = () => 'tamanyan-polished'
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <roughnessmap_fragment>',
      `#include <roughnessmap_fragment>
   roughnessFactor=mix(.2,.95,smoothstep(.15,.21,dot(diffuseColor.rgb,vec3(.3,.6,.1))));`,
    )
  }
  return m
}

// Numbers in the file are small whole ones. Turn them back into metres.
export function shapes(scene) {
  const out = {}
  for (const name of ['near', 'far']) {
    const node = scene.getObjectByName(name)
    node.updateMatrixWorld(true)
    const g = node.geometry,
      from = g.attributes.position,
      to = new Float32Array(from.count * 3),
      v = new T.Vector3()
    for (let i = 0; i < from.count; i++) v.fromBufferAttribute(from, i).applyMatrix4(node.matrixWorld).toArray(to, i * 3)
    g.setAttribute('position', new T.BufferAttribute(to, 3))
    g.boundingBox = null
    g.computeBoundingBox()
    g.computeBoundingSphere()
    out[name] = g
  }
  return out
}
// The figure is fetched when somebody first comes near enough to see it.
function statue(std, warmUp, distance) {
  const lod = new T.LOD(),
    material = basalt(std)
  let next = 0
  const bring = () => {
    if (performance.now() < next) return
    next = Infinity
    new GLTFLoader()
      .setMeshoptDecoder(MeshoptDecoder)
      .loadAsync(globalThis.window?.bundleFiles?.[model] || './' + model)
      .then(async ({ scene }) => {
        const { near, far } = shapes(scene),
          make = (g) => {
            const part = new T.Mesh(g, material)
            part.castShadow = part.receiveShadow = true
            return part
          }
        const close = make(near)
        await warmUp(close).catch(() => {})
        lod.addLevel(close, 0)
        lod.addLevel(make(far), distance, 0.06)
      })
      // No figure is better than no city. Try again in a while.
      .catch((e) => {
        console.warn('Tamanyan', e)
        next = performance.now() + 20000
      })
  }
  const update = lod.update
  lod.update = (camera) => {
    if (next < Infinity) bring()
    update.call(lod, camera)
  }
  lod.name = 'tamanyan'
  return lod
}
export function tamanyanMonument({ scene, mesh, solid, paint, std, shade, warmUp, phone }) {
  mesh(platform(), polished(std, paint(sheet.w, sheet.h, drawSheet)))
  for (const q of walls) solid(q.x, q.z, q.w, q.d, q.y, q.height)
  shade(1.6, 0.016, 2.05, 14.4, 12.7)
  scene.add(statue(std, warmUp, phone ? swap.phone : swap.desktop))
}

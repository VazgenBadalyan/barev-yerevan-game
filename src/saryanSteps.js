import * as T from 'three'
import { mesh, orb, paint, phone, std } from './engine.js'
import { block, beam, coping, crate, floor, honed, lay, steel } from './saryanKit.js'
import { courses, paintMosaic } from './saryanMosaic.js'
import { edgeAt, fromSteps, laneSteps, rise, topLevel, topStart, tread, yardSteps } from './saryanRise.js'
import { above, halfStair, kerbPots, laneEnd, pole, yardIslands, middleRails, planterEdge, potLine, riserAt, sideWalls, start, terraces } from './saryanStairPlan.js'
import { elevation } from './elevation.js'
import { evening } from './squareShow.js'

// In this file z is counted like in the plan: s metres uphill are z = 4.8 - s.
const Z = (s) => start - s
const level = (s, t) => {
  const p = fromSteps(s, t)
  return elevation(p.x, p.z)
}
const stepStone = 0x86878a,
  lip = 0.06

// ------------------------------------------------------------- the picture

// From far away 256 dots are enough. The big picture is painted when somebody
// comes near and given back when they leave. It may be 2048 wide: 1,620 tiles,
// each a hand wide, that one passes at arm's length while climbing.
const small = () => paint(256, 160, (c, w, h) => paintMosaic(c, w, h))
let tiles
export function mosaic() {
  const pos = [],
    uv = [],
    index = []
  for (let i = 1; i <= courses; i++) {
    const z = Z(riserAt(i)) + 0.004,
      y = i * rise,
      n = pos.length / 3
    for (const [x, h, u, v] of [[-halfStair, y, 0, 0], [halfStair, y, 1, 0], [halfStair, y + rise - lip, 1, 1], [-halfStair, y + rise - lip, 0, 1]]) {
      pos.push(x, h, z)
      uv.push(u, (i - 1 + v) / courses)
    }
    index.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => +(i % 3 === 2)), 3))
  g.setIndex(index)
  // By day every tile gets the light that the pale tread below it throws up.
  const map = small(),
    m = std(0xffffff, { map, roughness: 0.46, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0 })
  tiles = { m, small: m.map, big: null }
  const picture = mesh(g, m, 0, 0, 0, false)
  picture.name = 'Հայաստան, 1923'
  return picture
}
// Called with the place of the player.
export function updateMosaic(p) {
  if (!tiles) return
  tiles.m.emissiveIntensity = 0.2 * (1 - evening.value)
  const d = Math.hypot(p.x - fromSteps(8, 0).x, p.z - fromSteps(8, 0).z)
  if (!tiles.big && d < 200) {
    // A phone paints everything at a third of its size: this one 1024 wide.
    const w = phone ? 3072 : 2048
    tiles.big = paint(w, (w * 5) / 8, paintMosaic)
    tiles.big.anisotropy = 8
    tiles.m.map = tiles.m.emissiveMap = tiles.big
  } else if (tiles.big && d > 250) {
    tiles.m.map = tiles.m.emissiveMap = tiles.small
    tiles.big.dispose()
    tiles.big = null
  }
}

// --------------------------------------------------------------- the steps

export function drawSteps(f) {
  const w = halfStair
  for (let i = 0; i <= courses; i++) {
    const s = riserAt(i),
      y = (i + 1) * rise,
      deep = (i === courses ? topStart + 0.35 : riserAt(i + 1)) - s,
      z = Z(s)
    if (!i) lay(f, [[-w, 0, z], [w, 0, z], [w, y, z], [-w, y, z]], 47, stepStone)
    // the honed edge above the tiles stands out a little
    lay(f, [[-w, y - lip, z + 0.02], [w, y - lip, z + 0.02], [w, y, z + 0.02], [-w, y, z + 0.02]], 21, i % 4 ? 0x85878b : 0x8d8f93)
    f.quad([[-w, y - lip, z], [w, y - lip, z], [w, y - lip, z + 0.02], [-w, y - lip, z + 0.02]], 21, 0x3b3a3d)
    lay(f, [[-w, y, z + 0.02], [w, y, z + 0.02], [w, y, z - deep - 0.01], [-w, y, z - deep - 0.01]], 47, i % 3 ? stepStone : 0x8c8d8f)
  }
  // the cheeks: blocks of grey stone with a slab on each
  for (const [a, b, top] of sideWalls)
    for (const k of [-1, 1]) {
      const [l, r] = k < 0 ? [-w - 0.4, -w] : [w, w + 0.4]
      block(f, l, r, 0, top - 0.07, Z(b), Z(a), honed, 47, 'frlb')
      block(f, l - 0.03, r + 0.03, top - 0.07, top, Z(b) - 0.02, Z(a) + 0.03, coping, 47, 'frltbu')
    }
  // stepped planters on the right, and the slope of concrete beside them
  for (const [a, b, top] of terraces) {
    block(f, w + 0.4, planterEdge, 0, top - 0.08, Z(b), Z(a), 0x6d7074, 47, 'fr')
    const z0 = Z(b),
      z1 = Z(a) + 0.04
    for (const [x0, x1, u, v] of [[w + 0.4, planterEdge + 0.04, z1 - 0.2, z1], [planterEdge - 0.16, planterEdge + 0.04, z0, z1 - 0.2]])
      block(f, x0, x1, top - 0.08, top, u, v, coping, 47, 'frltb')
    lay(f, [[w + 0.4, top - 0.12, z1 - 0.2], [planterEdge - 0.16, top - 0.12, z1 - 0.2], [planterEdge - 0.16, top - 0.12, z0], [w + 0.4, top - 0.12, z0]], 37, 0x4c3f31)
  }
  const slope = [[0.9, 0.35], [7, 3], [14, 5.6], [21, 7.9], [23.25, 7.95]]
  block(f, planterEdge, 8.42, 0, slope[0][1], Z(slope[0][0]) - 0.1, Z(slope[0][0]), 0x8f8d88, 37, 'frt')
  for (let i = 1; i < slope.length; i++) {
    const [a, p] = slope[i - 1],
      [b, q] = slope[i]
    lay(f, [[planterEdge, p, Z(a)], [8.42, p, Z(a)], [8.42, q, Z(b)], [planterEdge, q, Z(b)]], 37, 0x8f8d88)
  }
  landing(f)
  rails(f)
}

function rails(f) {
  const bar = 0.06
  // the flat rail with a post every second step; it ends in a post at the foot
  const flight = (x, a, b, step = 1.4) => {
    const p = (s) => above(Math.min(s, topStart + 0.1)) + 0.02,
      line = (s) => rise + (Math.min(1, Math.max(0, (s - a) / (b - a))) * (p(b) - p(a))) + p(a) - rise + 0.92
    const n = Math.round((b - a) / step)
    for (let i = 0; i <= n; i++) {
      const s = a + ((b - a) * i) / n
      beam(f, [x, p(s) - 0.02, Z(s)], [x, line(s), Z(s)], bar, bar * 0.8, steel)
    }
    beam(f, [x, line(a) + 0.02, Z(a) + 0.05], [x, line(b) + 0.02, Z(b) - 0.05], 0.075, 0.05, steel)
  }
  for (const [a, b] of middleRails) for (const x of [-0.15, 0.15]) flight(x, a, b)
  for (const [a, b] of [[0.7, 5.8], [8.5, 13.6], [16.3, 21.4]]) for (const k of [-1, 1]) flight(k * (halfStair - 0.12), a, b)
}

// -------------------------------------------------- the landing at the top

function landing(f) {
  const w = halfStair
  const flat = (x0, x1, s0, s1, y, color, kind = 47) => lay(f, [[x0, y, Z(s0)], [x1, y, Z(s0)], [x1, y, Z(s1)], [x0, y, Z(s1)]], kind, color)
  flat(-w - 0.4, w, topStart + 0.3, laneSteps.s, topLevel + 0.012, 0x929190)
  // ten steps to the lane, six to the yard behind number 12
  for (let i = 0; i < laneSteps.count; i++) {
    const y = topLevel + (i + 1) * laneSteps.rise,
      z = Z(laneSteps.s + i * laneSteps.tread)
    block(f, laneSteps.t0, laneSteps.t1, y - laneSteps.rise - 0.02, y, z - laneSteps.tread - 0.02, z, i % 2 ? 0x8b8a88 : 0x929190, 47, 'ft')
  }
  for (let i = 0; i < yardSteps.count; i++) {
    const y = topLevel + (i + 1) * yardSteps.rise,
      x = yardSteps.t + i * yardSteps.tread
    lay(f, [[x, y - yardSteps.rise, Z(yardSteps.s1)], [x, y - yardSteps.rise, Z(yardSteps.s0)], [x, y, Z(yardSteps.s0)], [x, y, Z(yardSteps.s1)]], 47, 0x7e7e80)
    lay(f, [[x, y, Z(yardSteps.s0)], [x + yardSteps.tread + 0.02, y, Z(yardSteps.s0)], [x + yardSteps.tread + 0.02, y, Z(yardSteps.s1)], [x, y, Z(yardSteps.s1)]], 47, 0x929190)
  }
  // low walls of basalt hold the little park back
  const wall = (t0, t1, s0, s1, top) => {
    block(f, t0, t1, topLevel - 0.3, top - 0.08, Z(s1), Z(s0), 0x77757a, 38)
    block(f, t0 - 0.04, t1 + 0.04, top - 0.08, top, Z(s1) - 0.04, Z(s0) + 0.04, coping, 47)
  }
  const park = level(28.5, -3) + 0.42,
    right = level(28.5, 3) + 0.42,
    end = laneEnd
  wall(-w - 0.4, laneSteps.t0 - 0.3, laneSteps.s, laneSteps.s + 0.42, park)
  wall(laneSteps.t1 + 0.3, w + 0.4, laneSteps.s, laneSteps.s + 0.42, right)
  wall(laneSteps.t0 - 0.3, laneSteps.t0, laneSteps.s, end, park)
  wall(laneSteps.t1, laneSteps.t1 + 0.3, laneSteps.s, end, right)
  wall(w, w + 0.4, yardSteps.s1, laneSteps.s + 0.42, right)
  wall(w + 0.4, yardSteps.t + yardSteps.count * yardSteps.tread, yardSteps.s1, yardSteps.s1 + 0.3, right)
  wall(w, w + 0.4, topStart, yardSteps.s0, topLevel + 0.62)
  // a long bench of white concrete on the side of the tiled roof
  block(f, -w - 0.4, -w + 0.05, topLevel - 1, topLevel + 0.46, Z(laneSteps.s), Z(topStart + 0.05), 0xc9c6bf, 37)
  block(f, -w - 0.4, -w - 0.28, topLevel + 0.46, topLevel + 1.02, Z(laneSteps.s), Z(topStart + 0.05), 0xb9b6af, 37)
  yard(f)
}

// The pavement of the upper yard next to the steps. Behind the edges of the
// walls the drawn ground stays low for a stride, and this covers it.
function yard(f) {
  const ground = (x, z) => level(start - z, x) + 0.035
  const across = [-15, -13.2, -11.4, -9.6, -7.8, -6, -4.37, -1.9 - 0.3, 1.9 + 0.3, halfStair + 0.4, yardSteps.t + 6 * yardSteps.tread, 7.4, 8.41, 10.2, 12, 13.8]
  for (let i = 1; i < across.length; i++) {
    const x0 = across[i - 1],
      x1 = across[i],
      mid = (x0 + x1) / 2
    let from = edgeAt(mid) + 0.02
    if (mid > -halfStair - 0.4 && mid < halfStair + 0.4) from = laneSteps.s + 0.4
    if (mid > laneSteps.t0 - 0.1 && mid < laneSteps.t1 + 0.1) from = laneEnd
    if (mid > halfStair + 0.4 && mid < yardSteps.t + yardSteps.count * yardSteps.tread) from = yardSteps.s1 + 0.28
    const n = Math.ceil((33.6 - from) / 1.5)
    for (let k = 0; k < n; k++) {
      const a = from + ((33.6 - from) * k) / n,
        b = from + ((33.6 - from) * (k + 1)) / n,
        green = (Math.abs(mid) > 2.2 && Math.abs(mid) < 4.4 && b < 31.5) || (mid > 4.4 && mid < 6.2 && b < 30)
      floor(f, x0, x1, Z(b), Z(a), ground, green ? 0x59613c : (i + k) % 5 ? 0x8d8a85 : 0x86837e, green ? 36 : 47)
    }
  }
}

// ------------------------------------------- what is only seen from nearby

let board
function boardFace() {
  board ??= std(0xffffff, {
    roughness: 0.5,
    transparent: true,
    alphaTest: 0.35,
    map: paint(1024, 1080, (c, all, h) => {
      const w = 360
      c.clearRect(0, 0, all, h)
      // the name of the kiosk, once for the wall and once for the awning
      c.textBaseline = 'middle'
      c.textAlign = 'center'
      c.font = '700 44px "Noto Sans Armenian", "Inter Variable", sans-serif'
      c.fillStyle = '#241a16'
      c.fillText('ՊԻՑՑԱ ՌԻԱ     PIZZA RIA', 696, 60, 620)
      c.font = '700 26px "Noto Sans Armenian", "Inter Variable", sans-serif'
      c.fillStyle = '#3a3533'
      c.fillText('ՊԻՑՑԱ ՌԻԱ', 540, 160, 200)
      c.fillText('PIZZA RIA', 850, 160, 200)
      c.textBaseline = 'alphabetic'
      c.textAlign = 'left'
      c.fillStyle = '#c9cfd6'
      c.fillRect(0, 0, w, h)
      const p = document.createElement('canvas')
      p.width = 512
      p.height = 640
      paintMosaic(p.getContext('2d'), 512, 640)
      c.drawImage(p, 16, 22, w - 32, 432)
      c.fillStyle = '#2b2f36'
      const text = (s, x, y, size, weight = 400, face = '"Inter Variable", "Noto Sans Armenian", sans-serif') => {
        c.font = `${weight} ${size}px ${face}`
        c.fillText(s, x, y, w - x - 18)
      }
      text('Martiros Saryan', 20, 486, 17, 600)
      text('Armenia, 1923', 20, 508, 16)
      text('Մարտիրոս Սարյան', 190, 486, 17, 600)
      text('Հայաստան, 1923', 190, 508, 16)
      text('SARYAN STEPS', 20, 566, 41, 400, 'Optima, "Inter Variable", sans-serif')
      text('ՍԱՐՅԱՆԻ ԱՍՏԻՃԱՆՆԵՐ', 20, 662, 30, 600)
      c.fillStyle = '#5b626b'
      for (const [y, n] of [[588, 3], [684, 3]]) for (let i = 0; i < n; i++) c.fillRect(20, y + i * 14, (w - 44) * (i === n - 1 ? 0.6 : 1), 5)
    }),
  })
  return board
}

// The board and the two signs of the kiosk lie on one picture: one draw call.
function signs() {
  const pos = [],
    uv = [],
    index = []
  const put = (x, y, z, w, h, l, top, width, height) => {
    const n = pos.length / 3
    for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      pos.push(x + (i - 0.5) * w, y + (j - 0.5) * h, z)
      uv.push((l + i * width) / 1024, 1 - (top + (1 - j) * height) / 1080)
    }
    index.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  put(halfStair + 0.62, 1.03, Z(-0.12) + 0.002, 0.62, 1.96, 0, 0, 360, 1080)
  put(-6.585, 3.4, Z(4.62) + 0.03, 3.7, 0.41, 376, 24, 640, 71)
  put(-6.785, 2, Z(4.62) + 1.462, 3.8, 0.24, 376, 140, 640, 40)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => +(i % 3 === 2)), 3))
  g.setIndex(index)
  mesh(g, boardFace(), 0, 0, 0, false)
}
// A round pot of concrete in the mesh of the stone.
function pot(f, x, y, z, r, color) {
  const at = (i, j) => {
    const a = (i * Math.PI) / 8,
      b = -1.1 + (j * 2.2) / 6
    return [x + r * Math.cos(b) * Math.sin(a), y + r * 0.92 * Math.sin(b), z + r * Math.cos(b) * Math.cos(a)]
  }
  for (let j = 0; j < 6; j++) for (let i = 0; i < 16; i++) f.quad([at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], 21, color, null, 0.96)
}
// The old concrete pole beside the steps and the few wires that hang from it: to
// the corner of number 16 on the left and to the wall of number 12 on the right.
function poleAndWires(f) {
  const { t, s } = pole,
    z = Z(s),
    lean = 0.22
  const at = (y) => [t - (lean * y) / 9, y, z]
  for (const [a, b, w] of [[0, 3, 0.27], [3, 6.2, 0.235], [6.2, 9, 0.2]]) beam(f, at(a), at(b), w, w, 0xa9a69e, 37)
  crate(f, 0x8d9599, t + 0.02, 1.55, z + 0.2, 0.36, 0.62, 0.16)
  beam(f, [t - lean - 0.42, 8.72, z], [t - lean + 0.42, 8.72, z], 0.07, 0.07, 0x5b5f60)
  for (const k of [-0.36, -0.12, 0.12, 0.36]) crate(f, 0xd9d6cc, t - lean + k, 8.82, z, 0.06, 0.13, 0.06)
  // a coil of spare cable, as on every such pole
  for (let i = 0; i < 10; i++) {
    const p = (j) => [t - 0.18 + 0.2 * Math.sin((j * Math.PI) / 5), 6.7 + 0.34 * Math.cos((j * Math.PI) / 5), z + 0.15]
    beam(f, p(i), p(i + 1), 0.05, 0.07, 0x26272a)
  }
  const wire = (a, b, sag, w) => {
    let last = a
    for (let i = 1; i <= 9; i++) {
      const u = i / 9,
        p = a.map((v, k) => v + (b[k] - v) * u - (k === 1 ? 4 * sag * u * (1 - u) : 0))
      beam(f, last, p, w, w, 0x232427)
      last = p
    }
  }
  const [x] = at(8.8)
  for (const [y, h, sag, w] of [[8.86, 9.3, 0.5, 0.022], [7.75, 8.2, 0.55, 0.045], [7.4, 7.8, 0.7, 0.03]]) wire([x, y, z], [-15.2, h, Z(4.02)], sag, w)
  for (const [y, h, w] of [[8.86, 9.1, 0.022], [7.75, 8.6, 0.04]]) wire([x, y, z], [15, h, Z(5.85)], 0.2, w)
}
// Kerbs around the two planted islands of the yard above.
function kerbs(f) {
  for (const island of yardIslands)
    island.forEach(([s0, t0], i) => {
      const [s1, t1] = island[(i + 1) % island.length]
      if (t0 > 8.5 && t1 > 8.5 && s0 < 60) return // along the wall of the house
      const n = Math.ceil(Math.hypot(s1 - s0, t1 - t0) / 2.6),
        p = (u) => [t0 + (t1 - t0) * u, level(s0 + (s1 - s0) * u, t0 + (t1 - t0) * u) + 0.03, Z(s0 + (s1 - s0) * u)]
      for (let k = 0; k < n; k++) beam(f, p(k / n), p((k + 1) / n), 0.16, 0.24, 0x9b9891, 37)
    })
}

// Box, clipped with shears: hundreds of leaves, each as long as a fingernail.
let box
const boxwood = () =>
  (box ??= std(0xffffff, {
    roughness: 0.88,
    map: paint(256, 256, (c, w, h) => {
      let seed = 23
      const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      c.fillStyle = '#1c2a17'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 2600; i++) {
        const x = chance() * w,
          y = chance() * h,
          a = chance() * 3.14
        c.fillStyle = ['#2a4022', '#34502a', '#3f5e31', '#4a6b38', '#5c7f43'][Math.min(4, Math.floor((i / 2600) * 3 + chance() * 2.4))]
        for (const u of [0, x < 8 ? w : -w])
          for (const v of [0, y < 8 ? h : -h]) {
            c.beginPath()
            c.ellipse(x + u, y + v, 4.6, 2.3, a, 0, 7)
            c.fill()
          }
      }
    }),
  }))
const ball = (x, y, z, r) => {
  const m = boxwood()
  m.map.wrapS = m.map.wrapT = 1000
  orb(m, x, y, z, 2 * r, 2.05 * r, 2 * r, undefined, 0, x * 7)
  for (let i = 0; i < 4; i++) {
    const a = i * 2.4 + z
    orb(m, x + Math.cos(a) * r * 0.13, y + (i - 1.5) * r * 0.12, z + Math.sin(a) * r * 0.13, 1.84 * r, 1.84 * r, 1.84 * r, undefined, a, a * 2)
  }
}
export function drawDetails(f) {
  for (const x of kerbPots) {
    const z = Z(potLine)
    pot(f, x, 0.33, z, 0.38, 0xa5a39e)
    crate(f, 0x3b3026, x, 0.63, z, 0.3, 0.06, 0.3)
    ball(x, 0.9, z, 0.3)
  }
  // box balls and low shrubs in the stepped planters
  terraces.forEach(([a, b, top], i) => {
    const z = (Z(a) + Z(b)) / 2
    if (i === 0) return
    if (i % 2) {
      ball(halfStair + 1.15, top + 0.34, z + 0.2, 0.42)
      if (i > 2) ball(halfStair + 2.2, top + 0.3, z - 0.3, 0.38)
    }
  })
  // flower boxes on the left cheek, as on the photographs of the opening
  for (const i of [3, 4]) {
    const [a, b, top] = sideWalls[i],
      z = Z((a + b) / 2)
    crate(f, 0xa3827a, -halfStair - 0.2, top + 0.13, z, 0.36, 0.26, 0.9)
  }
  // the board with the name, at the right of the first step
  const x = halfStair + 0.62,
    z = Z(-0.12)
  crate(f, 0xb9c0c8, x, 1.02, z - 0.09, 0.66, 2.04, 0.17)
  signs()
  poleAndWires(f)
  kerbs(f)
  // narrow lamps in the posts of the rails
  for (const s of [2.1, 4.4, 10, 12.3, 17.8, 20.1])
    for (const k of [-1, 1]) f.panel(k * (halfStair - 0.12), above(s) + 0.12, above(s) + 0.42, Z(s) + 0.05, 0.03, 0xffdda3, 31)
}

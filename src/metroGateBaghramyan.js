import { mesh, paint, phone, scene, std, tree } from './engine.js'
import { gateGlass, Leaves, Shell } from './metroGateKit.js'
import { metroSign } from './metroSign.js'
import { evening } from './squareShow.js'
import { kinds } from './treeShapes.js'
import { bridge, court, curl, curlHeight, deckAt, eastStair, floor, house, landing, lane, metroHouse, roof, street, terrace, westStair, yardLevel, yardStair } from './metroGateBaghramyanPlan.js'

// How the station Marshal Baghramyan is drawn. All places are in the frame of the house:
// x along the avenue to the east, z into the park, heights are those of the city.
const { PI, abs, cos, exp, hypot, max, min, sin } = Math
const black = 0x3b4147, iron = 0x1c1f22, granite = 0x6d7175, rail = 0x8b959d, white = 0xcfd0cd, slab = 0xaca8a2, step = 0xa9a39d
const clamp = (v) => min(1, max(0, v))
const under = 25.95, ceiling = roof.under + 0.42
const lying = [-1, 1]
const indoors = (x, z) => x > house.x0 && x < house.x1 && z > house.z0 && z < house.z1

// ---- light. Tubes over the name boards, lamps in the grid of the roof and under the terrace.
const tubes = lying.flatMap((s) => [-1, 0, 1].map((k) => [s * 2.9, 26.94, lane.z + k * 1.1, s]))
const hall = []
for (let x = -12.6; x < 18; x += 3.8) for (let z = 3.8; z < 22; z += 3.8) hall.push([x, ceiling - 0.05, z])
const below = [[-2.4, 26.7], [2.4, 26.7]]
function lampAt([x, y, z], n) {
  let sum = 0
  const add = (lx, ly, lz, power, soft = 0.35) => {
    const dx = lx - x, dy = ly - y, dz = lz - z, d = dx * dx + dy * dy + dz * dz + soft, c = (dx * n[0] + dy * n[1] + dz * n[2]) / Math.sqrt(d)
    if (c > 0) sum += (power * c) / d
  }
  if (z < 0.05) {
    for (const [lx, ly, lz, s] of tubes) if (x * s > 2.5) add(lx, ly, lz, 1.9)
    // what comes out of the doors and through the front
    if (y < 26 && abs(x) < 8) add(0, 24.9, 0.5, 5.2, 1.6), add(-1.4, 25.8, -4.6, 1.6, 0.5), add(1.4, 25.8, -4.6, 1.6, 0.5)
    if (y > 26 && z > -9) sum += 0.1 * exp(z / 4) * (n[2] > 0.5 ? 2 : 1)
  } else if (z < house.z1) {
    // the hall is lit all over, a little stronger below every lamp
    const up = n[1] > 0.5 ? 1 : n[1] < -0.5 ? 0.34 : 0.62
    const mx = abs(((x + 12.6 + 380) % 3.8) - 1.9) / 1.9, mz = abs(((z - 3.8 + 380) % 3.8) - 1.9) / 1.9
    sum += up * (2.5 + 0.9 * mx * mz) * (abs(x) < 2.6 && y < 26.6 ? 0.8 : 1)
  } else if (y < 26) for (const [lx, lz] of below) add(lx, 25.8, lz, 2.2, 0.5), add(0, 24.9, 23.4, 1.8, 1.4)
  else sum += 0.22 * exp((house.z1 - z) / 3)
  return sum
}
// ---- how much of the sky a place sees
function skyAt([x, y, z], n) {
  if (y > ceiling - 0.2) return n[1] < -0.5 ? 0.2 : 1
  const covered = x > house.x0 - roof.out && x < house.x1 + roof.out && z > -roof.out && z < house.z1 + roof.out
  if (indoors(x, z)) {
    const side = min(x - house.x0, house.x1 - x, z, house.z1 - z)
    const lit = 0.74 + 0.26 * exp(-side / 3)
    return (y < 26.4 ? lit * (0.55 + (0.45 * (y - floor)) / 3.3) : lit) * (n[1] < -0.5 ? 0.7 : 1)
  }
  if (z < 0 && z > landing.z0 - 0.02 && y < street(x, z) + 0.2) {
    const deep = clamp((street(x, z) - y) / 4)
    // below the bridge it gets darker towards the middle
    const cover = y < 26 ? 0.42 + 0.58 * clamp((abs(x) - 1) / 3) : 1
    const back = z > -7.7 ? 0.82 : 1
    return max(0.2, (1 - 0.42 * deep) * (0.2 + 0.8 * cover) * back) * (n[1] < -0.5 ? 0.85 : 1)
  }
  if (z >= house.z1 - 0.3 && y < 26) {
    const out = clamp((z - 25) / 6)
    if (abs(x) < terrace.half + 0.05) return max(0.24, 0.28 + 0.6 * out)
  }
  if (covered) return y > 29 ? 0.42 : 0.62
  return n[1] < -0.5 ? 0.35 : 1
}
// ---- where the snow lies in winter
function snowAt([x, y, z]) {
  if (y > ceiling) return 1
  const covered = x > house.x0 - 1.5 && x < house.x1 + 1.5 && z > -1.4 && z < house.z1 + 1.5
  if (covered) return 0
  if (y < 26 && ((abs(x) < 2.6 && z < 0) || (abs(x) < 4.9 && z > 23 && z < 30.2))) return 0
  // people keep the middle of the way free
  if (abs(x) < 2.3 && z < 0 && y > 26.5) return 0.22 + 0.62 * clamp((abs(x) - 1.35) / 0.8)
  if (z < 0 && z > landing.z0 && y < street(x, z) - 0.05) return 0.24 + 0.55 * clamp((abs(z - lane.z) - 0.75) / 0.8)
  if (abs(x) < 4.7 && z > 25 && z < 30 && y > 26) return 0.4
  if (z > 27 && y < 26.6) return 0.34
  return 1
}

// ---- the name of the station on brown boards
const boards = () =>
  paint(1024, 512, (g, w, h) => {
    g.fillStyle = '#2c1812'
    g.fillRect(0, 0, w, h)
    const board = (x, y, wide, high, rows, text, size, gap, tx = 0.5, most = wide * 0.93) => {
      for (let i = 0; i < rows; i++) {
        const t = y + (i * high) / rows, b = high / rows
        const shade = g.createLinearGradient(0, t, 0, t + b)
        shade.addColorStop(0, '#5a3a2e')
        shade.addColorStop(0.18, '#4a2d24')
        shade.addColorStop(0.86, '#3e251e')
        shade.addColorStop(1, '#170c09')
        g.fillStyle = shade
        g.fillRect(x, t, wide, b)
        for (let k = 0; k < 26; k++) {
          g.fillStyle = k % 2 ? 'rgba(20,8,4,.16)' : 'rgba(150,104,80,.09)'
          g.fillRect(x + ((k * 197) % wide), t + 2 + ((k * 7) % max(1, b - 4)), 40 + ((k * 53) % 150), 1.2)
        }
      }
      g.save()
      g.beginPath()
      g.rect(x, y, wide, high)
      g.clip()
      g.font = `500 ${size}px "Noto Sans Armenian","Inter",sans-serif`
      g.textBaseline = 'middle'
      g.textAlign = 'left'
      // Letters cut one by one and set wide apart.
      const chars = [...text], sizes = chars.map((c) => (c === ' ' ? size * 0.5 : g.measureText(c).width)), all = sizes.reduce((a, b) => a + b, 0) + gap * (chars.length - 1)
      const fit = min(1, most / all)
      g.translate(x + wide * tx, 0)
      g.scale(fit, 1)
      for (const [dx, dy, colour] of [[3, 4, 'rgba(8,3,1,.75)'], [1.4, 1.8, '#5f4a28'], [-0.6, -0.7, '#e6d8b0'], [0, 0, '#b09a68']]) {
        g.fillStyle = colour
        let u = -all / 2
        chars.forEach((c, i) => {
          g.fillText(c, u + dx * (size / 74), y + high * 0.53 + dy * (size / 74))
          u += sizes[i] + gap
        })
      }
      g.restore()
    }
    board(0, 0, 1024, 118, 4, 'ՄԱՐՇԱԼ ԲԱՂՐԱՄՅԱՆ', 84, 15, 0.5, 940)
    board(0, 124, 600, 58, 2, 'ԿԱՐԵՆ ԴԵՄԻՐՃՅԱՆԻ', 40, 6, 0.41, 450)
    board(0, 188, 600, 32, 1, 'ԵՐԵՎԱՆԻ ՄԵՏՐՈՊՈԼԻՏԵՆ', 22, 8)
    board(0, 226, 230, 32, 1, 'ԿԱՅԱՐԱՆ', 22, 8)
    g.font = '500 20px "Noto Sans Armenian","Inter",sans-serif'
    g.fillStyle = '#b09a68'
    g.textBaseline = 'middle'
    g.fillText('ԱՆՎԱՆ', 498, 158)
    // a clock, and backs of books
    g.translate(900, 380)
    g.fillStyle = '#5c4a34'
    g.beginPath(), g.arc(0, 0, 100, 0, PI * 2), g.fill()
    g.fillStyle = '#efeadb'
    g.beginPath(), g.arc(0, 0, 86, 0, PI * 2), g.fill()
    g.strokeStyle = g.fillStyle = '#25211c'
    for (let i = 0; i < 12; i++) g.save(), g.rotate((i * PI) / 6), g.fillRect(-4, -80, 8, i % 3 ? 10 : 18), g.restore()
    g.lineWidth = 7
    g.beginPath(), g.moveTo(0, 0), g.lineTo(-34, -24), g.moveTo(0, 0), g.lineTo(16, -62), g.stroke()
    g.setTransform(1, 0, 0, 1, 0, 0)
    const spines = ['#6b2f28', '#c2b28c', '#34506b', '#7d7b52', '#a2552f', '#d8d0bc', '#3b3a3d', '#8c6a3c', '#516b52', '#a33a35']
    for (let r = 0; r < 4; r++) {
      let x = 0
      for (let i = 0; x < 760; i++) {
        const a = 9 + ((i * 7 + r * 11) % 12), b = 44 + ((i * 13 + r * 5) % 15)
        g.fillStyle = spines[(i * 7 + r * 3 + ((i * i) % 5)) % spines.length]
        g.fillRect(x, 270 + r * 60 + 58 - b, a, b)
        g.fillStyle = 'rgba(255,240,205,.5)'
        g.fillRect(x + 2, 270 + r * 60 + 66 - b, a - 4, 3)
        x += a + 1
      }
      g.fillStyle = '#a98a5e'
      g.fillRect(0, 270 + r * 60 + 57, 760, 3)
    }
  })

// ---- the house: roof, columns, bars of the glass. Seen from far away too.
const sill = (x, z) => (z <= 0 && x >= landing.x0 && x <= landing.x1 ? 25.65 : street(x, z) + 0.2)
function houseShell(o) {
  const s = new Shell({ light: (p, n) => [skyAt(p, n), lampAt(p, n)], snow: snowAt })
  const { x0, x1, z0, z1 } = house, a = x0 - roof.out, b = x1 + roof.out, c = z0 - roof.out, d = z1 + roof.out
  const steel = { kind: 'steel', colour: black, gloss: 0.5 }, dark = { kind: 'steel', colour: iron, gloss: 0.35 }
  // the plate round the roof, with a flange above and below and a rib every two metres
  s.block([a, roof.under, c], [b, roof.top, d], { but: 'y-', ...steel, cut: 4, on: { 'y+': { kind: 'plain', colour: 0x54534f, cut: 6 } } })
  const ring = (y, h, out, steel) => {
    s.block([a - out, y, c - out], [b + out, y + h, c], { but: 'z+', ...steel, cut: 9 })
    s.block([a - out, y, d], [b + out, y + h, d + out], { but: 'z-', ...steel, cut: 9 })
    s.block([a - out, y, c], [a, y + h, d], { but: 'x+ z', ...steel, cut: 9 })
    s.block([b, y, c], [b + out, y + h, d], { but: 'x- z', ...steel, cut: 9 })
  }
  const edge = { ...steel, colour: 0x59626a }
  ring(roof.top - 0.05, 0.06, 0.1, edge)
  ring(roof.under - 0.02, 0.05, 0.1, edge)
  const across = 19, along = 14, rib = { but: 'y', ...steel, colour: 0x5c656d, cut: 9 }
  for (let i = 0; i <= across; i++) {
    const x = a + ((b - a) * i) / across
    s.block([x - 0.03, roof.under, c - 0.09], [x + 0.03, roof.top - 0.05, c], { ...rib, but: 'y z+' })
    s.block([x - 0.03, roof.under, d], [x + 0.03, roof.top - 0.05, d + 0.09], { ...rib, but: 'y z-' })
  }
  for (let i = 1; i < along; i++) {
    const z = c + ((d - c) * i) / along
    s.block([a - 0.09, roof.under, z - 0.03], [a, roof.top - 0.05, z + 0.03], { ...rib, but: 'y x+' })
    s.block([b, roof.under, z - 0.03], [b + 0.09, roof.top - 0.05, z + 0.03], { ...rib, but: 'y x-' })
  }
  // the ceiling and its grid of beams
  s.quad([a, ceiling, c], [b, ceiling, c], [b, ceiling, d], [a, ceiling, d], { kind: 'steel', colour: 0x1b1e21, cut: 3.8 })
  for (let i = 1; i < across; i++) {
    const x = a + ((b - a) * i) / across
    s.block([x - 0.05, roof.under, c], [x + 0.05, ceiling, d], { but: 'y+ z', ...dark, cut: 3.8 })
  }
  for (let i = 1; i < along; i++) {
    const z = c + ((d - c) * i) / along
    s.block([a, roof.under + 0.05, z - 0.05], [b, ceiling, z + 0.05], { but: 'y+ x', ...dark, cut: 3.8 })
  }
  for (const [x, y, z] of hall) s.block([x - 0.6, y - 0.16, z - 0.12], [x + 0.6, y - 0.08, z + 0.12], { colour: 0xf2ecdc, lamp: 2.9, sky: 0.8, cut: 9 })
  // columns outside the glass, each of two crossed plates
  for (const [x, z] of [[-11.8, -1], [15.2, -1], [-11.8, 24.7], [15.2, 24.7], [-16.4, 5], [-16.4, 18.7], [19.8, 5], [19.8, 18.7]]) {
    const y = street(x, z) - 0.3
    for (const [w, e] of [[0.19, 0.035], [0.035, 0.19]]) s.block([x - w, y, z - e], [x + w, roof.under + 0.03, z + e], { but: 'y', ...steel, cut: 3 })
    s.block([x - 0.21, y, z - 0.21], [x + 0.21, street(x, z) + 0.05, z + 0.21], { but: 'y-', ...dark })
  }
  // walls of granite below the glass, outside and inside
  const wall = (px, pz, qx, qz, nx, nz) => {
    const n = Math.ceil(hypot(qx - px, qz - pz) / 3), t = 0.13
    for (let i = 0; i < n; i++) {
      const A = [px + ((qx - px) * i) / n, pz + ((qz - pz) * i) / n], B = [px + ((qx - px) * (i + 1)) / n, pz + ((qz - pz) * (i + 1)) / n]
      const p = (q, k, y) => [q[0] + nx * k * t, y, q[1] + nz * k * t]
      const inner = nz ? 0.01 : 0, low = (q) => (q[1] <= 0 && A[0] >= landing.x0 - 0.01 && B[0] <= landing.x1 + 0.01 ? floor : street(q[0] + nx, q[1] + nz) - 0.35)
      const top = (q) => (q === A ? sill(A[0] + (B[0] - A[0]) * 0.01, A[1]) : sill(B[0] - (B[0] - A[0]) * 0.01, B[1]))
      const stone = { kind: 'granite', colour: granite, gloss: 0.3, cut: 1.7 }
      s.quad(p(A, 1, low(A)), p(B, 1, low(B)), p(B, 1, top(B)), p(A, 1, top(A)), stone)
      s.quad(p(B, -1, floor), p(A, -1, floor), p(A, -1, top(A)), p(B, -1, top(B)), { ...stone, gloss: 0.5 + inner })
      s.quad(p(A, 1, top(A)), p(B, 1, top(B)), p(B, -1, top(B)), p(A, -1, top(A)), { kind: 'plain', colour: 0x3c3f41, cut: 9 })
      // bars of the glass stand on it
      const m = Math.round(hypot(B[0] - A[0], B[1] - A[1]) / 1.2)
      for (let j = 0; j < m; j++) {
        const f = (j + 0.5) / m, x = A[0] + (B[0] - A[0]) * f, z = A[1] + (B[1] - A[1]) * f, y = top(A) + (top(B) - top(A)) * f
        s.block([x - (nz ? 0.03 : 0.07), y - 0.02, z - (nz ? 0.07 : 0.03)], [x + (nz ? 0.03 : 0.07), roof.under + 0.05, z + (nz ? 0.07 : 0.03)], { but: 'y', ...dark, cut: 3 })
      }
      s.bar([A[0], 28.0, A[1]], [B[0], 28.0, B[1]], 0.09, 0.05, dark)
    }
  }
  // Against the clock when seen from outside: front from east to west.
  wall(x1, z0, landing.x1, z0, 0, -1)
  wall(landing.x1, z0, bridge.half, z0, 0, -1)
  wall(-bridge.half, z0, landing.x0, z0, 0, -1)
  wall(landing.x0, z0, x0, z0, 0, -1)
  wall(x0, z0, x0, z1, -1, 0)
  wall(x0, z1, -terrace.half, z1, 0, 1)
  wall(terrace.half, z1, x1, z1, 0, 1)
  wall(x1, z1, x1, z0, 1, 0)
  // the way through the house runs between two walls of glass
  for (const k of lying)
    for (let z = z0; z < z1 + 0.1; z += z1 / 20)
      s.block([k * 2.6 - 0.06, deckAt(z), z - 0.03], [k * 2.6 + 0.06, roof.under + 0.05, z + 0.03], { but: 'y', ...dark, cut: 3 })
  for (const k of lying)
    for (const z of [z1]) for (let x = bridge.half + 0.4; x < terrace.half; x += 0.95) s.block([k * x - 0.03, 26.6, z - 0.07], [k * x + 0.03, roof.under + 0.05, z + 0.07], { but: 'y', ...dark, cut: 3 })
  return s.build('Marshal Baghramyan metro, house', o)
}
function panes(o) {
  const g = new Leaves(), top = roof.under, { x0, x1, z0, z1 } = house
  const line = (ax, az, bx, bz, lowA, lowB = lowA) => g.quad([ax, lowA, az], [bx, lowB, bz], [bx, top, bz], [ax, top, az])
  const many = (ax, az, bx, bz, n) => {
    for (let i = 0; i < n; i++) {
      const p = (f) => [ax + (bx - ax) * f, az + (bz - az) * f], A = p(i / n), B = p((i + 1) / n)
      line(...A, ...B, street(...A) + 0.2, street(...B) + 0.2)
    }
  }
  many(x1, z0, landing.x1, z0, 3)
  line(landing.x1, z0, bridge.half, z0, 25.65)
  line(-bridge.half, z0, landing.x0, z0, 25.65)
  many(landing.x0, z0, x0, z0, 3)
  many(x0, z0, x0, z1, 8)
  many(x0, z1, -terrace.half, z1, 1)
  many(terrace.half, z1, x1, z1, 1)
  many(x1, z1, x1, z0, 8)
  for (const k of lying) {
    line(k * 2.6, k > 0 ? z0 : z1, k * 2.6, k > 0 ? z1 : z0, 26.7)
    line(k > 0 ? bridge.half : -terrace.half, z1, k > 0 ? terrace.half : -bridge.half, z1, 26.65)
  }
  // the doors below the bridge and below the terrace
  const door = (z, w, y) => g.quad([w, floor + 0.02, z], [-w, floor + 0.02, z], [-w, y, z], [w, y, z])
  door(0, 2.1, under)
  door(2.5, 2.1, under)
  door(z1, 4.5, under)
  const m = g.build('Marshal Baghramyan metro, glass', gateGlass(), o)
  m.receiveShadow = false
  m.renderOrder = 2
  return m
}

// ---- everything one only sees from near by
function details(o) {
  const s = new Shell({ light: (p, n) => [skyAt(p, n), lampAt(p, n)], snow: snowAt })
  const stone = { kind: 'granite', colour: granite, gloss: 0.42, cut: 1.5 }, rows = { kind: 'courses', colour: 0x64686b, gloss: 0.24, cut: 1.5 }
  const cap = { kind: 'plain', colour: 0x8d8a86, gloss: 0.1, cut: 2.4 }, beton = { kind: 'concrete', colour: white, cut: 1.5 }
  const steps = { tread: { kind: 'paving', colour: step, gloss: 0.12, cut: 1.2 }, riser: { kind: 'plain', colour: 0x7e7873, cut: 1.2 } }
  const zA = landing.z0, zB = lane.z + lane.w / 2
  // The long wall beside the avenue, low above the pavement and broad.
  const xs = [-15.1, -11.4, -7.6, landing.x0, -bridge.half, bridge.half, landing.x1, 11, 14.8, 18.46]
  const down = (x) => (x > landing.x1 ? max(floor, eastStair.y0 - ((18.46 - x) / eastStair.w) * (eastStair.y0 - floor) - 0.5) : x < landing.x0 ? max(floor, westStair.y0 - ((x + 15.1) / westStair.w) * (westStair.y0 - floor) - 0.5) : floor)
  for (let i = 1; i < xs.length; i++) {
    const a = xs[i - 1], b = xs[i], mid = i === 5
    const y = (x) => (mid ? under : street(x, zA) + 0.44)
    s.quad([a, down(a), zA], [b, down(b), zA], [b, y(b), zA], [a, y(a), zA], stone)
    if (mid) continue
    s.block([a, (x) => street(x, zA) - 0.2, zA - 0.6], [b, (x) => street(x, zA) + 0.43, zA - 0.02], { but: i === 1 ? 'x+ y-' : i === 4 ? 'x- y-' : i === 6 ? 'x+ y-' : i === 9 ? 'x- y-' : 'x y-', ...rows })
    s.block([a, (x) => street(x, zA) + 0.43, zA - 0.64], [b, (x) => street(x, zA) + 0.52, zA + 0.05], { but: i === 1 || i === 6 ? 'x+' : i === 4 || i === 9 ? 'x-' : 'x', ...cap })
  }
  // The other side of the stairs, with a black fence on it, and the two sides of the landing.
  const fence = (a, b) => {
    const l = hypot(b[0] - a[0], b[2] - a[2]), n = Math.round(l / 2.1), m = Math.round(l / 0.17), at = (f, y) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + y, a[2] + (b[2] - a[2]) * f]
    const paint = { kind: 'steel', colour: iron, gloss: 0.35 }
    for (const y of [0.1, 0.74]) s.bar(at(0, y), at(1, y), 0.035, 0.045, paint)
    for (let i = 0; i <= n; i++) {
      const p = at(i / n, 0)
      s.block([p[0] - 0.035, p[1], p[2] - 0.035], [p[0] + 0.035, p[1] + 0.86, p[2] + 0.035], { but: 'y-', ...paint, cut: 9 })
    }
    const ux = (b[0] - a[0]) / l, uz = (b[2] - a[2]) / l
    for (let i = 1; i < m; i++) {
      // Flat bars that lean to each other in twos.
      const p = at(i / m, 0.12), q = at(i / m, 0.76), k = (i % 4 < 2 ? 1 : -1) * (i % 2 ? 0.045 : -0.02), w = 0.013
      s.quad([p[0] - ux * w, p[1], p[2] - uz * w], [p[0] + ux * w, p[1], p[2] + uz * w], [q[0] + ux * (w + k), q[1], q[2] + uz * (w + k)], [q[0] + ux * (k - w), q[1], q[2] + uz * (k - w)], { ...paint, cut: 9, double: true })
    }
  }
  const south = (xa, xb, open) => {
    const n = 3
    for (let i = 0; i < n; i++) {
      const a = xa + ((xb - xa) * i) / n, b = xa + ((xb - xa) * (i + 1)) / n, y = (x) => street(x, zB) + 0.3
      s.quad([b, down(b), zB], [a, down(a), zB], [a, y(a), zB], [b, y(b), zB], rows)
      s.block([a, (x) => y(x), zB - 0.05], [b, (x) => y(x) + 0.09, zB + 0.34], { but: (i ? 'x-' : '') + (i < n - 1 ? 'x+' : ''), ...cap })
      s.quad([a, street(a, zB) - 0.2, zB + 0.3], [b, street(b, zB) - 0.2, zB + 0.3], [b, y(b), zB + 0.3], [a, y(a), zB + 0.3], rows)
    }
    const y = (x) => street(x, zB) + 0.38
    fence([xa, y(xa), zB + 0.14], [xb, y(xb), zB + 0.14])
  }
  south(landing.x1, 18.46)
  south(-15.1, landing.x0)
  for (const [x, out] of [[landing.x1, 1], [landing.x0, -1]]) {
    const y = street(x + out * 0.2, -4) + 0.3, p = (z, h, k = 0) => [x + out * k, h, z]
    if (out > 0) s.quad(p(zB, floor), p(-0.13, floor), p(-0.13, y), p(zB, y), stone)
    else s.quad(p(-0.13, floor), p(zB, floor), p(zB, y), p(-0.13, y), stone)
    s.block([min(x - out * 0.05, x + out * 0.34), y, zB + 0.02], [max(x - out * 0.05, x + out * 0.34), y + 0.09, -0.13], cap)
    fence([x + out * 0.14, y + 0.08, zB + 0.2], [x + out * 0.14, y + 0.08, -0.2])
  }
  // stairs, landing, gratings at the foot of the stairs
  s.stair(eastStair, steps)
  s.stair(westStair, steps)
  const flags = { kind: 'paving', colour: 0x93877d, gloss: 0.36, cut: 1.4 }
  s.quad([landing.x0, floor, 0], [landing.x1, floor, 0], [landing.x1, floor, zA], [landing.x0, floor, zA], flags)
  for (const x of [landing.x0 + 0.3, landing.x1 - 0.3]) s.quad([x - 0.16, floor + 0.012, zB], [x + 0.16, floor + 0.012, zB], [x + 0.16, floor + 0.012, zA], [x - 0.16, floor + 0.012, zA], { kind: 'grille', colour: 0x4a4c4d, gloss: 0.4, run: true, snow: 0.1 })
  // ---- the bridge
  s.block([-bridge.half - 0.1, bridge.y0 - 0.5, bridge.z0 - 0.45], [bridge.half + 0.1, (x, z) => (z < bridge.z0 - 0.1 ? street(x, z) + 0.02 : bridge.y0 + 0.004), bridge.z0 + 0.02], { but: 'y-', kind: 'slabs', colour: slab, gloss: 0.16, snow: 0.62 })
  const ends = [bridge.z0, -7.4, -3.7, 0, 5.9, 11.85, 17.8, house.z1]
  for (let i = 1; i < ends.length; i++) {
    const a = ends[i - 1], b = ends[i], y = (x, z) => deckAt(z), h = bridge.half
    s.quad([-h, y(0, b), b], [h, y(0, b), b], [h, y(0, a), a], [-h, y(0, a), a], { kind: 'slabs', colour: slab, gloss: 0.16, cut: 1.3 })
    for (const k of lying) {
      // the pale side of the bridge, a low kerb on it, and the beam below
      const [l, r] = k > 0 ? [h - 0.24, h + 0.14] : [-h - 0.14, -h + 0.24]
      s.block([l, (x, z) => (y(x, z) - bridge.thick), a], [r, (x, z) => y(x, z) + 0.1, b], { but: 'z', ...beton, on: { 'y+': { kind: 'plain', colour: 0xaaa79f } } })
    }
    s.quad([-h + 0.24, y(0, a) - 1.03, a], [h - 0.24, y(0, a) - 1.03, a], [h - 0.24, y(0, b) - 1.03, b], [-h + 0.24, y(0, b) - 1.03, b], { kind: 'ribs', colour: 0xb3bac2, gloss: 0.35, cut: 1.4 })
  }
  // Rails: a deep beam of steel on flat posts.
  const beam = (pts, every = 2.45) => {
    const paint = { kind: 'steel', colour: rail, gloss: 0.34 }
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], l = hypot(b[0] - a[0], b[2] - a[2])
      s.bar([a[0], a[1] + 0.6, a[2]], [b[0], b[1] + 0.6, b[2]], 0.1, 0.29, paint)
      const n = max(1, Math.round(l / every))
      for (let j = i === 1 ? 0 : 1; j <= n; j++) {
        const f = j / n, inset = i === 1 && !j ? 0.12 / l : i === pts.length - 1 && j === n ? -0.12 / l : 0, p = a.map((q, k) => q + (b[k] - q) * (f + inset))
        s.bar([p[0] - ((b[0] - a[0]) / l) * 0.03, p[1], p[2] - ((b[2] - a[2]) / l) * 0.03], [p[0] + ((b[0] - a[0]) / l) * 0.03, p[1], p[2] + ((b[2] - a[2]) / l) * 0.03], 0.16, 0.6, paint)
      }
    }
  }
  for (const k of lying) beam([[k * 2.4, deckAt(-11.7) + 0.1, -11.6], [k * 2.4, deckAt(0) + 0.1, 0], [k * 2.4, deckAt(23.7) + 0.1, 23.7]])
  // white columns under the bridge, and the steel frame of the doors
  for (const k of lying) s.block([k * 2.36 - 0.2, floor, -0.5], [k * 2.36 + 0.2, under + 0.02, -0.08], { but: 'y', ...beton })
  const frameAt = (z, half, leaves, top = under) => {
    const paint = { kind: 'steel', colour: iron, gloss: 0.4 }
    for (const y of [2.32, top - floor - 0.12]) s.block([-half, floor + y, z - 0.05], [half, floor + y + 0.11, z + 0.05], { but: 'x', ...paint, cut: 9 })
    for (let i = 0; i <= leaves; i++) {
      const x = -half + (2 * half * i) / leaves
      s.block([x - 0.035, floor, z - 0.05], [x + 0.035, top, z + 0.05], { but: 'y', ...paint, cut: 9 })
      if (i < leaves) {
        const m = x + half / leaves, w = half / leaves - 0.06
        s.block([m - w, floor + 0.02, z - 0.025], [m + w, floor + 0.2, z + 0.025], { but: 'x', ...paint, cut: 9 })
        for (const k of lying) s.block([m + w * (i % 2 ? -0.8 : 0.8) - 0.018, floor + 0.85, z + k * 0.07 - 0.015], [m + w * (i % 2 ? -0.8 : 0.8) + 0.018, floor + 1.35, z + k * 0.07 + 0.015], { colour: 0xb9bcbc, gloss: 0.7, cut: 9 })
      }
    }
  }
  frameAt(0, 2.12, 4)
  frameAt(2.5, 2.12, 4)
  frameAt(house.z1, 4.6, 6)
  // tubes over the boards, in dark frames
  for (const [x, y, z, k] of tubes) {
    s.block([min(k * 2.64, k * 2.8), y - 0.06, z - 0.54], [max(k * 2.64, k * 2.8), y + 0.07, z + 0.54], { colour: 0x33363a, but: '', cut: 9 })
    for (const h of [-0.03, 0.03]) s.block([min(k * 2.8, k * 2.835), y + h - 0.018, z - 0.51], [max(k * 2.8, k * 2.835), y + h + 0.018, z + 0.51], { colour: 0xfff6e6, lamp: 3, sky: 1, cut: 9 })
  }
  // a bin of wooden laths at the wall
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * 2 * PI, x = 3.1 + 0.21 * cos(a), z = zA + 0.36 + 0.21 * sin(a)
    s.post(x, z, floor + 0.12, floor + 0.86, 0.034, { n: 4, colour: 0x7c4a35, cap: false })
  }
  s.post(3.1, zA + 0.36, floor, floor + 0.82, 0.17, { colour: 0x24211f })

  // ---- the hall
  const tile = { kind: 'tiles', colour: 0x4a4742, gloss: 0.72, cut: 1.9 }, { x0, x1, z1 } = house
  const hole = { x0: 12.4, x1: 18.4, z0: 10.2, z1: 14.2 }
  const ground = (a, c, b, d) => s.quad([a, floor, d], [b, floor, d], [b, floor, c], [a, floor, c], tile)
  ground(x0, 0, hole.x0, z1)
  ground(hole.x0, 0, x1, hole.z0)
  ground(hole.x0, hole.z1, x1, z1)
  ground(hole.x1, hole.z0, x1, hole.z1)
  // the heads of the escalators
  s.quad([hole.x0, floor, hole.z1], [hole.x1, floor - 3.4, hole.z1], [hole.x1, floor - 3.4, hole.z0], [hole.x0, floor, hole.z0], { colour: 0x2a2b2c, cut: 1.5, sky: 0.12, lamp: 0.5 })
  for (let i = 0; i < 4; i++) {
    const z = hole.z0 + 0.2 + i * 1.2
    s.block([11.2, floor, z - 0.17], [18.4, floor + 0.94, z + 0.17], { but: 'y-', colour: 0xa9572c, gloss: 0.5, cut: 2, on: { 'y+': { colour: 0x1b1b1c } } })
  }
  // gates, the booth beside them and a white rail with blue cloth
  for (let i = 0; i < 6; i++) {
    const z = 8 + i * 1.02
    s.block([7.1, floor + 0.06, z - 0.14], [8.4, floor + 1.03, z + 0.14], { but: 'y-', colour: 0xb4b6b5, gloss: 0.72, cut: 2 })
    if (i < 5) s.bar([7.7, floor + 0.86, z + 0.14], [7.7, floor + 0.86, z + 0.62], 0.04, 0.04, { colour: 0xc4c6c5, gloss: 0.7 })
  }
  s.block([7, floor + 0.05, 14.4], [8.6, floor + 1.12, 16], { but: 'y-', colour: 0xdedcd4, kind: 'grille', run: true })
  for (const x of [7, 8.6]) for (const z of [14.4, 16]) s.post(x, z, floor, floor + 2.5, 0.05, { n: 6, colour: 0xa32a28, gloss: 0.4 })
  s.block([6.95, floor + 2.3, 14.35], [8.65, floor + 2.42, 16.05], { colour: 0x2f3234 })
  for (const [a, b] of [[4.2, 7.6], [16.4, 21.6]]) {
    s.bar([7.8, floor + 0.95, a], [7.8, floor + 0.95, b], 0.05, 0.05, { colour: 0xe4e3de })
    s.bar([7.8, floor + 0.42, a + 0.1], [7.8, floor + 0.42, b - 0.1], 0.03, 0.42, { colour: 0x274f86 })
  }
  // the long counter with books along the west side, an office of glass in the corner
  s.block([-14.6, floor, 5.4], [-13.7, floor + 1.02, 17.6], { but: 'y-', colour: 0xb09a68, gloss: 0.2, on: { 'y+': { colour: 0x4a3b2c, gloss: 0.4 } } })
  s.block([-15.2, floor + 2.12, 5.2], [-13.4, floor + 2.3, 17.8], { colour: 0x2f2a26 })
  s.block([-15.2, floor, 18.4], [-10.6, floor + 0.95, 18.5], { but: 'y-', colour: 0x8a7a5e })
  for (let x = -15.2; x <= -10.6; x += 1.15) s.post(x, 18.45, floor, floor + 2.6, 0.03, { n: 4, colour: iron, cap: false })
  for (const x of [-9.6, 9.6]) for (const z of [6.2, 17.4]) s.post(x, z, floor, roof.under, 0.2, { n: 10, colour: 0xb8b5ac, cap: false })
  for (const k of lying) for (const z of [6, 12, 18]) s.block([k * 2.36 - 0.2, floor, z - 0.2], [k * 2.36 + 0.2, under + 0.02, z + 0.2], { but: 'y', ...beton })

  // ---- the terrace on the park side and what lies below it
  const { half, z0: ta, z1: tb, y: ty } = terrace
  s.quad([-half, ty, tb], [half, ty, tb], [half, ty, ta], [-half, ty, ta], { kind: 'slabs', colour: slab, gloss: 0.14, cut: 1.6 })
  s.block([-half - 0.02, ty - 0.85, tb - 0.22], [half + 0.02, ty + 0.12, tb + 0.12], { but: '', ...beton })
  for (const k of lying) {
    s.block([min(k * (half - 0.2), k * (half + 0.12)), ty - 0.85, ta], [max(k * (half - 0.2), k * (half + 0.12)), ty + 0.12, 27.9], { but: 'z', ...beton })
    const [m, n] = k > 0 ? [ta, tb] : [tb, ta]
    s.quad([k * half, floor, m], [k * half, floor, n], [k * half, ty - 0.8, n], [k * half, ty - 0.8, m], rows)
    s.quad([k * half, floor, tb], [k * court.mouth, floor, tb], [k * court.mouth, ty - 0.8, tb], [k * half, ty - 0.8, tb], { ...rows, double: true })
    beam([[k * 4.66, ty + 0.12, 23.9], [k * 4.66, ty + 0.12, 27.75]], 1.9)
  }
  s.quad([-half, ty - 0.8, ta], [half, ty - 0.8, ta], [half, ty - 0.8, tb], [-half, ty - 0.8, tb], { kind: 'ribs', colour: 0xb0b3b0, gloss: 0.2, cut: 1.6 })
  beam([[-4.4, ty + 0.12, tb - 0.05], [4.4, ty + 0.12, tb - 0.05]])
  s.quad([-half, floor, tb + 0.9], [half, floor, tb + 0.9], [half, floor, ta], [-half, floor, ta], flags)
  for (const [x, z] of below) s.post(x, z, ty - 0.92, ty - 0.79, 0.16, { colour: 0xf6efdd, lamp: 2.6 }), s.quad([x - 0.16, ty - 0.92, z - 0.16], [x + 0.16, ty - 0.92, z - 0.16], [x + 0.16, ty - 0.92, z + 0.16], [x - 0.16, ty - 0.92, z + 0.16], { colour: 0xf6efdd, lamp: 2.8 })
  s.stair(yardStair, steps)
  for (const k of lying) {
    const x = k * (court.mouth + 0.02), w = k * (court.mouth + 0.32)
    s.block([min(x, w), floor, tb], [max(x, w), yardLevel + 0.42, 34.3], { but: 'y-', ...beton, on: { 'y+': { kind: 'plain', colour: 0xb4b1a8 } } })
    curved(s, k, { steps, beton, beam })
  }
  return s.build('Marshal Baghramyan metro, near', o)
}

// One of the two stairs that turn from the terrace down to the yard. k: side.
function curved(s, k, { steps, beton, beam }) {
  const { count, r0, r1, from, to } = curl
  const at = (r, part, y) => {
    const a = from + part * (to - from)
    return [k * (curl.x + r * cos(a)), y, curl.z + r * sin(a)]
  }
  // Corners the other way round on the side that is mirrored.
  const quad = (a, b, c, d, q) => (k > 0 ? s.quad(a, b, c, d, q) : s.quad(b, a, d, c, q))
  const n = count, height = (part) => curlHeight(clamp(part))
  for (let i = 0; i < n; i++) {
    const a = i / (n - 1), b = min(1, (i + 1) / (n - 1)), y = terrace.y - ((terrace.y - yardLevel) * (i + 1)) / n, up = y + (terrace.y - yardLevel) / n
    if (a < 1 && i < n - 1) quad(at(r0, a, y), at(r0, b, y), at(r1, b, y), at(r1, a, y), steps.tread)
    quad(at(r0, a, y), at(r1, a, y), at(r1, a, up), at(r0, a, up), steps.riser)
  }
  // A concrete band outside and inside, falling with the steps, and a rail on it.
  const parts = 12, line = (part) => terrace.y + 0.16 + (yardLevel - terrace.y) * part
  for (const [r, w, foot] of [[r1, 0.24, yardLevel - 0.2], [r0 - 0.2, 0.2, yardLevel - 0.2]])
    for (let i = 0; i < parts; i++) {
      const a = i / parts, b = (i + 1) / parts, A = line(a), B = line(b)
      quad(at(r + w, a, foot), at(r + w, b, foot), at(r + w, b, B), at(r + w, a, A), beton)
      quad(at(r, b, foot), at(r, a, foot), at(r, a, A), at(r, b, B), beton)
      quad(at(r, a, A), at(r, b, B), at(r + w, b, B), at(r + w, a, A), { ...beton, kind: 'plain', colour: 0xb4b1a8 })
      if (i === parts - 1) quad(at(r, b, foot), at(r + w, b, foot), at(r + w, b, B), at(r, b, B), beton)
    }
  for (const [r, every] of [[r1 + 0.12, 1.1], [r0 - 0.1, 0.9]]) beam(Array.from({ length: 9 }, (_, i) => at(r, i / 8, line(i / 8))), every)
}

// What is painted: the name over both ways down, the books at the counter and the clock.
function pictures(o) {
  const g = new Leaves(), px = ([x, y, w, h]) => [x / 1024, y / 512, w / 1024, h / 512]
  for (const k of lying) {
    const board = (y, high, wide, at, shift = 0) => g.quad([k * 2.69, y, lane.z + shift + (k * wide) / 2], [k * 2.69, y, lane.z + shift - (k * wide) / 2], [k * 2.69, y + high, lane.z + shift - (k * wide) / 2], [k * 2.69, y + high, lane.z + shift + (k * wide) / 2], px(at))
    board(26.15, 0.345, 3, [0, 0, 1024, 118])
    board(26.62, 0.17, 1.76, [0, 124, 600, 58], k * 0.02)
    board(26.51, 0.095, 1.76, [0, 188, 600, 32], k * 0.02)
    board(26.04, 0.095, 0.68, [0, 226, 230, 32])
  }
  const west = house.x0 + 0.2
  for (const z of [8.2, 12.4]) g.quad([west, floor + 1.08, z + 1.9], [west, floor + 1.08, z - 1.9], [west, floor + 2.1, z - 1.9], [west, floor + 2.1, z + 1.9], px([0, 270, 760, 240]))
  g.quad([west, floor + 2.42, 9.24], [west, floor + 2.42, 8.76], [west, floor + 2.9, 8.76], [west, floor + 2.9, 9.24], px([798, 278, 204, 204]))
  const map = boards(), stuff = std(0xffffff, { map, roughness: 0.55, emissiveMap: map, emissive: 0xffe6c0, emissiveIntensity: 0 })
  const m = g.build('Marshal Baghramyan metro, name', stuff, o)
  m.onBeforeRender = () => (stuff.emissiveIntensity = 0.03 + 0.62 * evening.value)
  return m
}

// A blue spruce and a hedge between the stair and the house, bushes at the curved stairs.
function plants() {
  const put = (x, z, h, kind, turn = x * 1.7) => tree(x, street(x, z) - 0.06, z, h, kind, turn, false)
  put(16.2, -4.7, 7.5, kinds.spruce)
  for (let x = 8.6; x < 14.5; x += 1.15) put(x, -5.9 + 0.3 * sin(x * 3), 1.7 + 0.25 * cos(x * 5), kinds.bush)
  for (let x = -14.2; x < -4.6; x += 1.5) put(x, -5.6 + 0.4 * sin(x * 2), 1.4 + 0.25 * cos(x * 4), kinds.bush)
  for (const k of lying) put(k * 4.85, 31.5, 1.35, kinds.bush), put(k * 9.6, 27, 1.5, kinds.bush), put(k * 8.2, 25, 1.7, kinds.bush)
}

export function gateBaghramyan(build) {
  let near = []
  // A phone draws a place only when it is shown for the first time, see whenNear.js.
  const place = build(metroHouse, 'Marshal Baghramyan metro', () => {
    houseShell(scene)
    panes(scene)
    near = [details(scene), pictures(scene)]
    plants()
    metroSign(12.7, -14.4, PI / 2, { y: street(12.7, -14.4) })
  }, 0)
  return (p) => {
    const d = hypot(p.x - metroHouse.origin.x, p.z - metroHouse.origin.z)
    place.visible = d < (phone ? 600 : 1500)
    for (const m of near) m.visible = d < (phone ? 110 : 170)
  }
}

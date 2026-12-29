// Lights over the streets and the windows and doors of shops and cafés at New Year.
// The news name the streets: Abovyan, Tumanyan between Abovyan and Saryan, Mashtots and
// Northern Avenue. Which shop hangs up what is an estimate, the same on every visit.
import { avenue, addSolid } from './winterPlan.js'
import { central } from './roadPlan.js'
import { design, die, doorOf, glassOf } from './shopFronts.js'
import { colours, fir, garland, gift, look, sparkle, starOf, wreath } from './winterThings.js'

const { PI, sin, cos, hypot, abs, floor, min, max, atan2 } = Math
export const tile = 144
export const tileOf = (x, z) => floor(x / tile) * 2000 + floor(z / tile)

const festive = {
  'Abovyan Street': { from: (p) => p.z > 2980 && p.z < 3760, kind: 'stars', step: 27 },
  'Tumanyan Street': { from: (p) => p.x > -6402 && p.x < -5790, kind: 'icicles', step: 25 },
}
const height = 7.1
// From wall to wall, where both sides of the street have one high enough.
function across(net, x, z, nx, nz, reach) {
  const p = { x, y: height, z },
    l = net.rayDistance(p, { x: -nx, y: 0, z: -nz }, reach),
    r = net.rayDistance(p, { x: nx, y: 0, z: nz }, reach)
  if (l >= reach - 0.1 || r >= reach - 0.1 || l + r < 9) return null
  return { a: [x - nx * (l - 0.1), height, z - nz * (l - 0.1)], b: [x + nx * (r - 0.1), height, z + nz * (r - 0.1)] }
}
export function streetStrings(net) {
  const found = []
  const put = (x, z, nx, nz, kind, step, reach) => {
    if (found.some((q) => q.kind === kind && hypot(q.x - x, q.z - z) < step)) return
    const line = across(net, x, z, nx, nz, reach)
    if (line) found.push({ ...line, x, z, kind })
  }
  for (const e of net.edges) {
    const want = festive[e.street.en]
    if (!want) continue
    const l = hypot(e.b.x - e.a.x, e.b.z - e.a.z)
    if (l < 1) continue
    const dx = (e.b.x - e.a.x) / l,
      dz = (e.b.z - e.a.z) / l
    for (let d = 2; d < l; d += 5) {
      const x = e.a.x + dx * d,
        z = e.a.z + dz * d
      if (want.from({ x, z })) put(x, z, -dz, dx, want.kind, want.step, 23)
    }
  }
  const c = cos(avenue.angle),
    s = sin(avenue.angle)
  for (let v = 112; v < 548; v += 7) {
    const p = avenue.world(0, v)
    put(p.x, p.z, c, s, 'avenue', 27, 24)
  }
  return found
}
export function drawString(o, q, small) {
  const step = small ? 0.62 : 0.34
  const [a, b] = [q.a, q.b],
    l = hypot(b[0] - a[0], b[2] - a[2]),
    sag = 0.035 * l + 0.2
  const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]
  // Ornaments look along the street.
  const face = atan2(-(b[2] - a[2]) / l, (b[0] - a[0]) / l)
  o.string(a, b, { sag, step, colour: q.kind === 'icicles' ? colours.honey : colours.ivory, size: 0.5 })
  if (q.kind === 'icicles') {
    const n = floor(l / (small ? 1.15 : 0.62))
    for (let i = 1; i < n; i++) {
      const p = at(i / n),
        m = 2 + floor(o.chance(0, 5))
      for (let k = 1; k <= m; k++) o.bulb(p[0], p[1] - k * 0.19, p[2], i % 3 ? colours.honey : colours.ivory, 0.36)
    }
    const p = at(0.5)
    starOf(o, p[0], p[1] - 1.05, p[2], 0.34)
    return
  }
  const marks = [],
    n = max(3, 2 * floor(l / 11) + 1),
    wide = q.kind === 'avenue' ? 1.25 : 0.95
  for (let i = 0; i < n; i++) marks.push([(i + 1) / (n + 1), i === (n - 1) / 2 ? wide : i % 2 === ((n - 1) / 2) % 2 ? 0.8 : 0.55])
  for (const [t, r] of marks) {
    const p = at(t)
    sparkle(o, p[0], p[1] - r - 0.12, p[2], r, { face, colours: t === 0.5 ? [colours.ivory, colours.frost] : [colours.frost, colours.azure] })
  }
}

// Ornaments on the lamp posts of Mashtots Avenue.
export function lampMarks(net, heads) {
  const list = []
  for (const [x, y, z, lamp] of heads) {
    if (!central(x, z) || y < 4.4) continue
    const { edge, d } = net.nearest(x, z)
    if (edge.street.en !== 'Mesrop Mashtots Avenue' || d > 14) continue
    if (list.some((q) => hypot(q.x - x, q.z - z) < 12)) continue
    list.push({ x, y, z, lamp, yaw: atan2(edge.b.x - edge.a.x, edge.b.z - edge.a.z) })
  }
  return list
}
export const drawMark = (o, q, i) => sparkle(o, q.x, q.y - 1.15, q.z, 0.72, { face: q.yaw, colours: i % 2 ? [colours.ivory, colours.honey] : [colours.frost, colours.azure] })

const lively = new Set(['coffee', 'bakery', 'sweets', 'restaurant', 'pub', 'wine', 'flowers', 'souvenirs']),
  pretty = new Set(['clothes', 'menswear', 'shoes', 'bags', 'books', 'jewellery', 'beauty', 'electronics', 'phones', 'grocery', 'snack'])
// 0 nothing, 1 a string of lights, 2 fir, balls and frost, 3 the whole entrance.
export function dressing(shop) {
  if (shop.role || shop.special) return 0
  const { trade, closed } = design(shop),
    v = die(shop.seed, 71)
  if (closed) return 0
  const inner = central(shop.x, shop.z)
  if (lively.has(trade)) return inner ? (v < 0.2 ? 3 : v < 0.72 ? 2 : v < 0.88 ? 1 : 0) : v < 0.12 ? 2 : v < 0.45 ? 1 : 0
  if (pretty.has(trade)) return inner ? (v < 0.06 ? 3 : v < 0.36 ? 2 : v < 0.62 ? 1 : 0) : v < 0.25 ? 1 : 0
  return inner && v < 0.12 ? 1 : 0
}
const drift = look('snow', 0xffffff, 0.12, 1.2),
  white = look('plain', 0xffffff, 0.3)
export function drawShop(o, shop, small) {
  const level = dressing(shop)
  if (!level) return
  const plan = design(shop),
    door = doorOf(shop, plan),
    g = glassOf(shop.role) + 0.012,
    out = g + 0.2
  const of = (k) => die(shop.seed, k),
    half = shop.w / 2 - 0.06,
    head = plan.top - 0.6
  const tone = of(72) < 0.62 ? [colours.honey] : of(72) < 0.86 ? [colours.ivory] : [colours.ruby, colours.honey, colours.jade, colours.azure]
  const step = small ? 0.34 : 0.19
  // Along the lower edge of the board, or round the whole front.
  const row = (a, b) => {
    const l = hypot(b[0] - a[0], b[1] - a[1]),
      n = max(1, Math.round(l / step))
    for (let i = 0; i <= n; i++) o.bulb(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, a[2], tone[i % tone.length], 0.36)
  }
  const top = plan.top + 0.05
  row([-half, top, out + 0.04], [half, top, out + 0.04])
  if (level === 1 || of(73) < 0.4) for (const k of [-1, 1]) row([k * half, 0.3, out], [k * half, top, out])
  if (level === 1) return
  // Icicles of light below the board.
  if (of(74) < 0.5 && !plan.awning && plan.style !== 'cloth') {
    const n = floor((half * 2) / (small ? 0.5 : 0.27))
    for (let i = 0; i <= n; i++) for (let k = 0, m = 1 + floor(o.chance(0, 4)); k < m; k++) o.bulb(-half + (2 * half * i) / n, head - 0.05 - k * 0.12, out + 0.02, tone[0], 0.28)
  }
  const balls = small ? 2 : max(2, floor(shop.w * 1.1))
  garland(o, [-half, top + 0.06, out + 0.06], [half, top + 0.06, out + 0.06], { r: level === 3 ? 0.16 : 0.11, colours: tone, step: small ? 0.3 : 0.16, balls })
  // Artificial snow in the corners of the glass, and flakes stuck on it.
  if (of(75) < 0.7) {
    const s = 0.34 + 0.2 * of(76)
    for (const k of [-1, 1]) {
      const x = k * (half - 0.1),
        y = 0.5,
        p = [[x, y, g + 0.02], [x - k * s * 1.7, y, g + 0.02], [x - k * s * 0.8, y + s * 0.34, g + 0.02], [x - k * s * 0.24, y + s * 0.86, g + 0.02], [x, y + s * 1.5, g + 0.02]]
      for (let i = 1; i < 4; i++) k > 0 ? o.tri(p[0], p[i + 1], p[i], drift) : o.tri(p[0], p[i], p[i + 1], drift)
    }
    const n = min(6, floor(shop.w))
    for (let i = 0; i < n; i++) {
      const x = -half + 0.5 + ((half * 2 - 1) * (i + 0.5)) / n
      if (door && abs(x - door[0]) < door[1] / 2 + 0.12) continue
      flake(o, x, 1.55 + 0.42 * of(80 + i), g + 0.02, 0.1 + 0.07 * of(90 + i))
    }
  }
  if (!door) return
  const [m, wide] = door,
    q = wide / 2 + 0.13,
    // Nothing may stick out through an awning.
    under = plan.awning || plan.style === 'cloth',
    tall = under ? 2 : min(2.32, head)
  if (level === 3) {
    // Fir, balls and lights all round the door, presents and trees beside it.
    for (const k of [-1, 1]) garland(o, [m + k * q, 0.1, out], [m + k * q, tall, out], { r: 0.17, colours: tone, step: small ? 0.24 : 0.12, balls: 6 })
    garland(o, [m - q, tall, out + 0.02], [m + q, tall, out + 0.02], { r: 0.2, colours: tone, step: small ? 0.24 : 0.12, balls: 5 })
    if (under) wreath(o, m, 1.62, g + 0.08, 0.2)
    else wreath(o, m, tall + 0.04, out + 0.16, 0.27)
  } else if (of(77) < 0.6) wreath(o, m, 1.72, g + 0.08, 0.2)
  if (shop.d < 0.8 || of(78) > (level === 3 ? 1 : 0.55)) return
  for (const k of [-1, 1]) {
    const x = m + k * (q + 0.42)
    if (abs(x) > half + 0.2) continue
    const h = 1.35 + 0.5 * of(79)
    o.at(x, 0, out + 0.3, 0, () => fir(o, { h, spread: 0.27, pot: true, colours: tone, star: level === 3 }))
    if (level === 3 && shop.w > 4) o.at(x + k * 0.55, 0, out + 0.32, k, () => gift(o, { s: 0.4, paper: floor(of(81) * 6) }))
  }
}
function flake(o, x, y, z, r) {
  for (let i = 0; i < 3; i++) {
    const a = (PI * i) / 3,
      u = [cos(a) * r, sin(a) * r],
      v = [-sin(a) * r * 0.09, cos(a) * r * 0.09]
    o.quad([x - u[0] - v[0], y - u[1] - v[1], z], [x + u[0] - v[0], y + u[1] - v[1], z], [x + u[0] + v[0], y + u[1] + v[1], z], [x - u[0] + v[0], y - u[1] + v[1], z], white)
  }
}
// The potted firs beside a door are thin, but nobody walks through them.
export function shopSolids(shop) {
  if (dressing(shop) < 2 || shop.d < 0.8) return []
  const plan = design(shop),
    door = doorOf(shop, plan)
  if (!door || die(shop.seed, 78) > (dressing(shop) === 3 ? 1 : 0.55)) return []
  const out = glassOf(shop.role) + 0.512
  return [-1, 1].flatMap((k) => {
    const a = door[0] + k * (door[1] / 2 + 0.55)
    return abs(a) > shop.w / 2 + 0.14 ? [] : [{ x: shop.x + shop.nz * a + shop.nx * out, z: shop.z - shop.nx * a + shop.nz * out, r: 0.24, h: 1.6 }]
  })
}
export { addSolid }

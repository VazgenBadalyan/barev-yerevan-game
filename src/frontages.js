import { venues as adontsVenues } from './yerazPlan.js'
import { gardens, gardenBays } from './tamanyanDining.js'
import { beerBoard, beerTable } from './beerHall.js'
import { gardenCorners } from './gardenCorners.js'
import { cafeGuests, charlesDoor, roofRidges } from './tamanyan.js'
import { Stone, masonry } from './stonework.js'
import { box, orb, cyl, mat, solid, PI, paint, label, std, shade, rnd, beginProp, endProp } from './engine.js'
import { galleryAboveArcade } from './tamanyanGarden.js'
import { hill, localShops } from './sites.js'
import { point } from './actors.js'
import { stops } from './avenue.js'

// Ground-floor tenancies placed by street frontage. Menus and prices are
// game items. Recesses, furniture and hand lettering are built locally.
const coffee = [
  ['Սուրճ · Armenian coffee', 600, 20],
  ['Gata & tea', 950, 32],
]
const sweet = [
  ['Apricot tart', 950, 28],
  ['Nazook & coffee', 1150, 40],
]
const lunch = [
  ['Jengyalov hats', 1000, 33],
  ['Grilled trout & lavash', 2100, 65],
]
const italian = [
  ['Espresso & biscotti', 900, 26],
  ['Margherita', 1900, 58],
]
const wine = [
  ['Tarragon lemonade', 650, 19],
  ['Cheese, walnuts & dried apricots', 1600, 51],
]
const beer = [
  ['Pretzel & mustard', 900, 30],
  ['Grilled sausages', 2100, 66],
]
const ink = '#212c2d',
  berry = '#6d2030',
  cream = '#fff0cf',
  sage = '#234a3b',
  umber = '#552f1c',
  navy = '#13294f'
const storefronts = [
  // side, distance along Tamanyan, name, ground-floor glazing, width, fascia, food, type
  [-1, 10.65, 'PAULANER', 14, 11.8, navy, beer, 'beer'],
  [-1, 24.9, 'Charles', 14, 13.7, ink, lunch, 'script'],
  [-1, 44.3, 'Gotcha', 12, 16.4, umber, coffee, 'script'],
  [-1, 62.55, 'Limone', 12, 18, cream, italian, 'lemon'],
  [-1, 79.95, 'Bartard', 13, 10.57, berry, sweet, 'script'],
  [-1, 115.6, 'EDEN   •   ՊԱՆԴՈԿ', 14, 12.4, umber, lunch, 'stripe'],
  [-1, 130, 'Malocco', 12, 13.6, sage, coffee, 'script'],
  [-1, 142.6, 'CASCADE   CHOCOLATERIA', 13, 10.7, '#ad2025', sweet, 'script'],
  [-1, 149.96, 'ՍՈՒՐՃ', 12, 3.68, '#c1212d'],
  [-1, 158.3, 'MELROSE AVENUE', 16, 12.7, ink],
  [-1, 175.1, 'Hemingway’s', 14, 13.4, berry, lunch, 'script'],
  [1, 23, 'Retro Café', 12, 13.4, berry, coffee, 'stripe'],
  [1, 42.4, 'CAFEOPIA', 12, 15.2, sage, coffee],
  [1, 59.2, 'DABOO   •   ԲԱՐ', 14, 12.7, ink, wine],
  [1, 73, 'Saroyan Pub', 14, 12.1, umber, lunch, 'script'],
  [1, 116.2, 'WINE REPUBLIC', 14, 15.2, ink, wine, 'wine'],
  [1, 131, 'AUGUST', 15, 11.4, ink],
  [1, 149, 'THE COAST', 14, 12.5, '#215361', lunch],
  [1, 162.6, 'BEIJING', 14, 11.6, berry, lunch],
  [1, 176.8, 'Sorriso', 12, 11.2, sage, italian, 'stripe'],
]
// How else people look for a place.
const alsoCalled = { PAULANER: ['Paulaner Beerhouse', 'Պաուլաներ', 'Պաուլանէր', 'Пауланер'] }
const adontsStyle = {
  Mayis: [berry, coffee, 'mayis'],
  'MIX   •   ՀԱՑԱՏՈՒՆ': [umber, sweet, 'stripe'],
  YUME: [ink],
  Vanilla: [cream, sweet, 'script'],
  Telcell: ['#e15a26'],
  'YEREVAN CITY': ['#1f8a43'],
  'ԱՄԵՆ ԻՆՉ ՏԱՆ ՀԱՄԱՐ': ['#c4262c'],
  1001: ['#b51f28'],
  'ԱՐԴՇԻՆԲԱՆԿ': ['#153e82'],
  'Danieljan   •   ART': [umber],
  'Be Friends': [umber, lunch, 'script'],
  'THE COFFEE': [ink, coffee, 'stripe'],
  'Peter Marker': [ink],
}
const adonts = adontsVenues.map((v) => [...v, ...adontsStyle[v[3]]])
function wordmark(name, bg, type) {
  if (type === 'beer') return beerBoard(name, bg)
  const map = paint(1024, 136, (c, w, h) => {
    c.fillStyle = bg
    c.fillRect(0, 0, w, h)
    c.fillStyle = bg === cream ? '#233930' : '#fff0d3'
    c.font =
      type === 'script' || type === 'mayis' || type === 'lemon'
        ? '114px "Yellowtail",serif'
        : '700 74px "Noto Sans Armenian","Inter Variable",sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(name, w / 2, h * 0.53, w * 0.9)
    c.strokeStyle = bg === cream ? '#c3953c' : '#e5bc7f'
    for (const y of [5, h - 5]) c.fillRect(0, y, w, 2)
    if (type === 'lemon') {
      for (const x of [300, 724]) {
        c.fillStyle = '#faaf17'
        c.beginPath()
        c.ellipse(x, 75, 29, 20, -0.42, 0, PI * 2)
        c.fill()
        c.fillStyle = '#2f6343'
        c.beginPath()
        c.ellipse(x + 15, 45, 21, 8, 0.32, 0, PI * 2)
        c.fill()
      }
    }
  })
  return std(0xffffff, { map, emissiveMap: map, emissive: 0x867458 })
}
function post(f, m, x, y, d, r, h) {
  const [u, v] = f.point(x, d)
  cyl(m, u, y, v, r, h)
}
function bulb(f, m, x, y, d, w, h = w, l = w) {
  const [u, v] = f.point(x, d)
  orb(m, u, y, v, w, h, l, null, 0, f.yaw)
}
// kind: what a car can knock over there, see endProp() in engine.js.
function obstacle(f, x, d, w, l, h = 1, kind = null) {
  const [u, v] = f.point(x, d)
  const side = Math.abs(f.cos) < 0.5
  if (kind) endProp(u, v, side ? l : w, side ? w : l, 0, h, kind)
  else solid(u, v, side ? l : w, side ? w : l, 0, h)
}
function planter(f, x, d, length) {
  f.box(0x403933, x, 0.285, d, length, 0.57, 0.42)
  f.box(0x845238, x, 0.55, d, length + 0.07, 0.074, 0.46)
  // Dense small leaf clusters break up the outline. Leave space between
  // the trailing foliage and the pot so its lip remains visible.
  for (let j = 0; j < 6; j++) {
    const u = x + ((j - 2.5) * length) / 6
    bulb(f, 0x374b1e, u, 0.688, d, 0.27, 0.28, 0.32)
    for (let k = 0; k < 13; k++) {
      const angle = k * 2.399,
        l = rnd(0.079, 0.22)
      const [a, b] = f.point(u + Math.sin(angle) * l, 0.026 + d + Math.cos(angle) * l)
      const y = 0.68 + rnd(-0.099, 0.277)
      orb(
        [0x496928, 0x8a9737, 0x596d24, 0x385924][k % 4],
        a,
        y,
        b,
        0.076,
        0.218,
        0.085,
        null,
        Math.cos(k),
        angle,
        Math.sin(k),
        false,
      )
      if (k % 4 === 0)
        orb(j % 2 ? 0xbb262d : 0xe44f41, a, y + 0.073, b, 0.076, 0.071, 0.075, null, 0, 0, 0, false)
    }
  }
  obstacle(f, x, d, length, 0.44, 0.88)
}
// taken: somebody sits there, so it stays when a car comes.
function cafeSet(f, x, d, type, taken) {
  if (!taken) beginProp()
  const wood = type === 'mayis' ? 0xd7c6a4 : type === 'wine' ? 0x674934 : 0x9b623a
  const top = type === 'mayis' ? 0xf8e2ce : wood
  const [u, v] = f.point(x, d)
  shade(u, 0, v, 2.65, 1.85, f.yaw)
  post(f, mat.dark, x, 0.38, d, 0.05, 0.75)
  post(f, mat.dark, x, 0.055, d, 0.29, 0.077)
  f.box(top, x, 0.77, d, 0.76, 0.065, 0.78)
  for (let k of [-1, 1]) {
    const a = x + k * 0.665
    for (let side of [-1, 1]) {
      f.box(0x332b23, a, 0.237, d + side * 0.19, 0.46, 0.03, 0.03)
      for (let i of [-1, 1]) f.box(0x302a25, a + i * 0.192, 0.23, d + side * 0.19, 0.035, 0.46, 0.035)
    }
    f.box(wood, a, 0.474, d, 0.46, 0.056, 0.47)
    for (let i = 0; i < 3; i++)
      f.box(wood, a + k * 0.225, 0.64 + i * 0.102, d, 0.046, 0.079, 0.468, -k * 0.075)
    for (let i of [-1, 1]) f.box(0x413229, a + k * 0.221, 0.669, d + i * 0.196, 0.035, 0.43, 0.035, -k * 0.07)
    post(f, 0xffefd9, x + k * 0.205, 0.815, d + 0.026, 0.092, 0.021)
    post(f, 0xfff6e6, x + k * 0.205, 0.862, d + 0.026, 0.048, 0.08)
    post(f, 0x321507, x + k * 0.205, 0.902, d + 0.026, 0.043, 0.007)
  }
  post(f, 0x4b6441, x, 0.925, d - 0.224, 0.057, 0.25)
  bulb(f, 0xa82633, x, 1.074, d - 0.224, 0.136)
  obstacle(f, x, d, 1.65, 0.79, 0.85, !taken && 'set')
}
function lanterns(f, w, d) {
  for (let i = -4; i <= 4; i++) {
    const x = (i * w) / 10,
      drop = 0.18 * (1 - (i * i) / 16)
    f.box(0x2a2421, x, 2.893 - drop, d, w / 10 + 0.03, 0.014, 0.014, 0.018 * i)
    post(f, 0x262120, x, 2.84 - drop, d, 0.019, 0.108)
    bulb(f, mat.bulb, x, 2.744 - drop, d, 0.103, 0.142, 0.103)
  }
}
function bottles(f, x, d, red) {
  for (let i of [-1, 0, 1]) {
    const a = x + i * 0.974
    f.box(red ? 0x781535 : 0x341d14, a, 1.82, d, 0.92, 1.55, 0.13)
    if (red) bulb(f, 0x781535, a, 2.576, d, 0.92, 0.91, 0.13)
    for (let j = 0; j < 3; j++) {
      const y = 1.17 + j * 0.457
      f.box(0x814e28, a, y, d + 0.162, 0.93, 0.055, 0.23)
      for (let k = -2; k <= 2; k++) {
        const u = a + k * 0.158,
          m = [0x34421c, 0x4b2921, 0x253025, 0x826a31][(k + j + 2) % 4]
        post(f, m, u, y + 0.146, d + 0.18, 0.048, 0.236)
        post(f, 0xdac79c, u, y + 0.145, d + 0.18, 0.049, 0.096)
        post(f, m, u, y + 0.29, d + 0.18, 0.022, 0.11)
      }
    }
  }
  f.box(red ? 0x661e34 : 0x3b2a24, x, 0.539, d + 0.32, 3.17, 1.05, 0.53)
  for (let i = -17; i <= 17; i++)
    f.box(red ? 0x86334a : 0x684339, x + i * 0.09, 0.521, d + 0.59, 0.05, 0.94, 0.054)
  f.box(0xe1caac, x, 1.086, d + 0.325, 3.29, 0.072, 0.65)
  obstacle(f, x, d + 0.36, 3.2, 0.62)
}
function menuBoard(f, x, d, items, wish = 'Anush lini!') {
  const map = paint(272, 382, (c, w, h) => {
    c.fillStyle = '#20332e'
    c.fillRect(0, 0, w, h)
    c.textAlign = 'center'
    c.fillStyle = '#f8dd9c'
    c.font = 'bold 32px "Noto Sans Armenian"'
    c.fillText('ՄԵՆՅՈՒ', w / 2, 58)
    c.fillRect(19, 82, w - 38, 2)
    items.forEach(([label, price], i) => {
      c.fillStyle = '#fff4d6'
      c.font = 'bold 21px "Inter Variable"'
      c.fillText(label, w / 2, 128 + 94 * i, w - 24)
      c.fillStyle = '#ffdf98'
      c.fillText(price + ' ֏', w / 2, 163 + 94 * i)
    })
    c.font = '36px "Yellowtail"'
    c.fillText(wish, w / 2, 337)
  })
  beginProp()
  f.box(0x8c6041, x, 0.615, d, 0.707, 0.942, 0.097)
  f.sign(std(0xffffff, { map }), x, 0.615, d + 0.052, 0.637, 0.889)
  for (let k of [-1, 1]) f.box(0x6e4231, x + k * 0.306, 0.105, d, 0.063, 0.21, 0.186)
  obstacle(f, x, d, 0.67, 0.19, 1, 'board')
}
function venue(guests, frame, f, name, kind, width, bg, items, type) {
  const recessed = frame === hill && f.x < -32
  const garden = frame === hill && gardens.has(name)
  const w = width - 1.1,
    hw = w / 2,
    awning = name === 'Charles' ? berry : type === 'lemon' ? cream : bg
  f.box(0x403934, 0, 1.91, -0.16, width, 3.82, 0.365)
  f.panel(0, 0, 3.91, 0.028, width, 0xd3b6a2, 0)
  const n = width > 12 || type === 'beer' ? 4 : 3
  for (let i = 0; i < n; i++) {
    const x = ((i - (n - 1) / 2) * w) / n
    // Alternate the views into the dining room with darker side glazing.
    const side = i === 0 || i === n - 1
    f.panel(
      x,
      0.146,
      3.12,
      0.106,
      w / n - 0.06,
      garden ? (side ? 0x89898b : 0xcab6aa) : 0xffffff,
      garden && side ? (i ? 10 : 8) : kind,
      0.79,
    )
    if (garden && side) {
      f.box(0x44352d, x, 0.776, 0.267, w / n - 0.14, 0.116, 0.329)
      for (let j = -2; j <= 2; j++) {
        const u = x + j * 0.39
        post(f, type === 'beer' ? 0x4a2712 : j % 2 ? 0x683129 : 0x263a29, u, 1.016, 0.257, 0.075, 0.379)
        post(f, 0xc3a583, u, 1.008, 0.257, 0.078, 0.102)
        post(f, 0x281e18, u, 1.236, 0.257, 0.033, 0.103)
      }
    }
    for (const s of [-1, 1]) f.box(mat.dark, x + s * (w / n / 2 - 0.044), 1.59, 0.128, 0.088, 3.04, 0.14)
    f.box(0x28231f, x, 2.523, 0.14, w / n, 0.088, 0.11)
  }
  f.box(0x554532, 0, 0.102, 0.14, w, 0.19, 0.35)
  for (const k of [-1, 1]) {
    f.box(mat.dark, 0.702 * k, 1.28, 0.203, 0.104, 2.48, 0.12)
    f.box(0xbea277, 0.128 * k, 1.15, 0.321, 0.04, 0.64, 0.06)
    f.box(mat.dark, 0.038 * k, 1.28, 0.18, 0.057, 2.48, 0.105)
    f.box(0x9a7961, k * (hw + 0.21), 1.96, 0.14, 0.27, 3.92, 0.34)
  }
  f.box(0xcdb69f, 0, 0.056, 0.369, 1.65, 0.11, 0.65)
  f.box(bg, 0, 3.45, 0.213, w + 0.45, 0.816, 0.34)
  for (let side of [-1, 1]) f.box(0xcbaf84, 0, 3.45 + side * 0.366, 0.387, w + 0.45, 0.022, 0.019)
  const sign = wordmark(name, bg, type)
  f.sign(sign, 0, 3.45, 0.399, type === 'beer' ? w : Math.min(6, w), 0.789)
  if (items) {
    const reach = recessed ? 1.18 : frame === hill && f.x < 0 ? 2.08 : 2.52
    const count = type === 'stripe' || type === 'lemon' ? Math.floor(w / 0.38) : 1
    if (garden) gardenBays(f, name, w, items, sign, recessed, obstacle)
    else
      for (let i = 0; i < count; i++) {
        const x = ((i - (count - 1) / 2) * w) / count
        const cloth = i % 2 === 1 ? 0xf7e4bc : awning
        const [a, b] = f.point(x, 0.12 + reach / 2)
        box(cloth, a, 2.915, b, w / count + 0.006, 0.059, reach + 0.093, null, 0.169, f.yaw)
        f.box(cloth, x, 2.799 - reach * 0.085, 0.12 + reach, w / count + 0.004, 0.22, 0.07)
      }
    if (!garden) f.sign(sign, 0, 2.796 - reach * 0.085, 0.162 + reach, 2.59, 0.275)
    const d = recessed ? 2.06 : 1.39
    if (type === 'lemon' || type === 'wine' || type === 'mayis' || type === 'script')
      menuBoard(f, 1.58, d + 0.2, items)
    if (type === 'beer') menuBoard(f, 1.36, d + 0.2, items, 'Prost!')
    for (const k of [-1, 1]) {
      const x = k * hw * 0.64
      if (k === -1 && (type === 'wine' || type === 'mayis')) bottles(f, x, 0.234, type === 'mayis')
      else if (type === 'beer')
        for (const u of [2.74, 4.4]) beerTable(f, k * u, 1.5, k === 1 && u < 3 && guests, obstacle)
      else {
        const taken =
          (name === 'Limone' && k === 1) ||
          (name === 'Charles' && k === -1) ||
          (name === 'DABOO   •   ԲԱՐ' && k === 1) ||
          (name === 'WINE REPUBLIC' && k === 1) ||
          (name === 'Malocco' && k === -1)
        cafeSet(f, x, d, type, taken)
        if (taken) guests?.table(f, x, d)
      }
      if (!garden || recessed || hw > 6.25) planter(f, k * (hw - 0.68), recessed ? 3.19 : 2.444, 1.19)
    }
    if (type === 'wine' || type === 'lemon' || type === 'mayis' || type === 'stripe')
      lanterns(f, w, recessed ? 3.24 : 2.37)
    if (name === 'Charles') charlesDoor(f)
    if (type === 'lemon') {
      for (let k of [-1, 1]) {
        const a = k * 2.55
        for (let i = 0; i < 5; i++) f.box(0xad7248, a, 0.55 + i * 0.126, 0.42, 1.97, 0.095, 0.072)
        f.box(0x96633d, a, 0.46, 0.61, 1.99, 0.091, 0.514)
        for (let s of [-1, 1]) f.box(mat.dark, a + s * 0.85, 0.226, 0.55, 0.075, 0.45, 0.461)
        obstacle(f, a, 0.56, 2, 0.64)
      }
      for (let j = -4; j <= 4; j++) {
        const a = j * 1.8,
          d = 2.4 + (j % 2) * 0.59
        const y = 3.19 + Math.sin(j) * 0.28
        post(f, mat.dark, a, (4.61 + y) / 2, d, 0.012, 4.61 - y)
        post(f, [0xbd6f2f, 0x669c94, 0xe0b96e, 0xa4352b, 0xf0d6a3][(j + 4) % 5], a, y, d, 0.256, 0.38)
        for (let n = 0; n < 12; n++)
          post(
            f,
            0x804937,
            a + Math.cos((n * PI) / 6) * 0.257,
            y,
            d + Math.sin((n * PI) / 6) * 0.257,
            0.008,
            0.39,
          )
        post(f, mat.bulb, a, y - 0.211, d, 0.214, 0.065)
      }
    }
  }
  const [u, v] = f.point(0, items ? 1.58 : 0.95)
  const q = frame.world(u, v)
  localShops.push({ ...q, name, aliases: alsoCalled[name], walk: [q] })
  if (items)
    stops.push(
      Object.assign(point(q.x, q.z), {
        name,
        cafe: { name, ...q, items, district: frame === hill ? 'ԹԱՄԱՆՅԱՆ' : 'ԱԴՈՆՑ' },
      }),
    )
  obstacle(f, 0, -0.024, width, 0.21, 3.8)
}
function arcade(b) {
  const mid = 62.5,
    length = 54.2,
    bay = length / 12
  const f = b.frame(-28.07, mid, -PI / 2)
  f.box(0xe2cbb3, 0, 4.742, -2.24, length, 0.27, 4.94)
  f.box(mat.brick, 0, 0.006, -2.28, length, 0.02, 4.59)
  // The narrow passage at No. 3 meets the rear of the arcade at z 73.45.
  // Keep the colonnade itself open on both sides of the door.
  const door = mid - 73.45
  for (const [lo, hi] of [
    [-length / 2, door - 0.517],
    [door + 0.517, length / 2],
  ])
    f.box(mat.wall, (lo + hi) / 2, 2.415, -4.79, hi - lo, 4.83, 0.27)
  f.box(mat.wall, door, 4.064, -4.79, 1.035, 1.535, 0.27)
  f.box(0xcbb295, door, 3.331, -4.55, 1.345, 0.119, 0.34)
  for (const s of [-1, 1]) f.box(0x976748, door + s * 0.609, 1.638, -4.62, 0.171, 3.316, 0.207)
  f.box(0xba876f, 0, 4.932, 0, length, 0.25, 0.86)
  for (let i = 0; i < 12; i++) {
    const x = (i - 5.5) * bay
    f.arch(x, 2.47, 1.8, 0, 4.86, bay, 0.51, 'pass')
    obstacle(f, x - bay / 2, -0.244, 0.97, 0.63, 4.86)
  }
  for (const k of [-1, 1]) {
    f.box(mat.wall, k * (length / 2 - 0.139), 2.38, -2.29, 0.32, 4.76, 4.58)
    obstacle(f, k * (length / 2 - 0.139), -2.29, 0.32, 4.58, 4.76)
  }
  // Three storeys over the column line. Leave the walk behind the arches open.
  galleryAboveArcade(f, length)
}
// Isahakyan returns of Tamanyan 3 and 1. The north pavement is narrow,
// so hang the canopy off the wall and keep all supports behind the path.
function isahakyanCorner(b) {
  const north = b.frame(-42.44, 90.31, -0.049)
  const south = b.frame(-43.66, 107.07, PI - 0.087)
  const walnut = 0x502b20
  for (const f of [north, south]) {
    const cafe = f === north
    const span = cafe ? 15.5 : 21.7
    const bays = cafe ? 7 : 9
    const depth = cafe ? 1.58 : 2.38
    const cloth = cafe ? 0xffe6b9 : 0xc7a273
    for (let j = 0; j < bays; j++) {
      const u = (j - (bays - 1) / 2) * span / bays
      f.panel(u, 0.12, 2.83, 0.245, span / bays - 0.06, 0xd1b59e, cafe ? 12 : 14, 0.79)
      f.box(walnut, u - span / bays / 2, 1.49, 0.34, 0.092, 2.98, 0.15)
      f.box(0x40271e, u, 2.25, 0.336, span / bays, 0.062, 0.128)
      f.box(mat.bulb, u, 2.71, 0.512, 0.43, 0.045, 0.19)
      if (!cafe && j % 3 !== 1) {
        f.box(0x653421, u, 0.474, 1.55, 2.36, 0.92, 0.216)
        for (let k = -2; k <= 2; k++)
          bulb(f, k % 2 ? 0x4d5e29 : 0x657734, u + k * 0.464, 0.978, 1.56, 0.32, 0.27, 0.305)
        obstacle(f, u, 1.55, 2.36, 0.216)
      }
    }
    f.box(walnut, 0, 3.34, 0.25, span, 0.98, 0.44)
    f.box(0x261e19, 0, 2.87, 0.54, span + 0.17, 0.091, 0.26)
    const [x,z] = f.point(0, 0.36 + depth / 2)
    box(cloth, x, 2.79, z, span + 0.19, 0.071, depth + 0.09, null, 0.193, f.yaw)
    f.box(cloth, 0, 2.69 - depth * 0.096, 0.357 + depth, span + 0.19, 0.205, 0.073)
    if (cafe) {
      f.sign(label('COFFEESHOP', '#45261c', '#fff8ea', 8), 2.83, 3.514, 0.482, 4.26, 0.584)
      f.sign(label('C O M P A N Y', '#45261c', '#fff8ea', 9), 2.03, 3.075, 0.482, 2.67, 0.254)
    }
    f.sign(label('ԻՍԱՀԱԿՅԱՆ   /   ISAHAKYAN', '#203853', '#ffffff', 6), cafe ? 8.84 : -11.66, 3.46, 0.514, 2.13, 0.37)
  }
}
export function frontages(frame) {
  const b = new Stone(masonry(), true, 0, (x, z) => ({ x, z }))
  const guests = frame === hill ? cafeGuests() : null
  if (frame === hill) {
    gardenCorners(b)
    isahakyanCorner(b)
    roofRidges()
    arcade(b)
    for (const [k, v, ...data] of storefronts) {
      const x =
        k < 0 ? (v < 18 ? -28.15 : v < 35 ? -27.94 : v < 90 ? -32.48 : v < 161 ? -28.27 : -27.83) : v < 86 ? 30.65 : 28.54
      venue(guests, frame, b.frame(x, v, (k * PI) / 2), ...data)
    }
    for (const k of [-1, 1]) {
      const f = b.frame(k * 28.07, 109, (k * PI) / 2)
      f.box(mat.dark, 0, 2.64, 0.38, 2.045, 0.393, 0.082)
      f.sign(label('ԹԱՄԱՆՅԱՆ   /   TAMANYAN', '#19304e', '#ffffff', 6), 0, 2.64, 0.43, 1.99, 0.34)
    }
  } else {
    for (const [x, z, dir, ...data] of adonts) {
      const f = b.frame(x, z, dir).shift(0, 0.19)
      venue(guests, frame, f, ...data)
    }
    b.frame(211.6, 95.05, 0).sign(label('ԱԴՈՆՑ  6   /   ADONTS', '#183459', '#fff', 5), 0, 2.94, 0.14, 1.64, 0.34)
  }
  b.finish(frame === hill ? 'Tamanyan arcades' : 'Yeraz storefronts')
  return guests?.update
}

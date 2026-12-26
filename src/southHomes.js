// Frontage groups follow the mapped apartment rows. Actual levels, outline,
// address, storefront cutouts and any recorded door come from the individual plot.
const rows = new Map()
function row(style, wall, pitch, ids) {
  for (const id of ids) rows.set(id, { style, wall, pitch })
}
row('corbel', 0xd4987d, 3.63, [531981203, 222273302, 222273304, 216061423, 473426850])
row('portico', 0xe2c2a1, 4.04, [31728452, 32387840])
row('arcades', 0xdeac8c, 3.91, [31728453, 424490252, 31728454, 424490254])
row('screens', 0xdebea3, 3.41, [31728455, 32389468, 32390013, 216252085])
row('rose', 0xb37c68, 3.82, [32389463, 223099237, 223099233, 32389050, 477080108, 32389040])
row('loggia', 0xe0b292, 3.74, [32389038, 32388501])
row('yard', 0xc59a83, 3.33, [32389032, 32389033, 32389034, 32389035, 32389036])
row('corbel', 0xc9907c, 3.43, [223099257, 32388495, 223099247, 32388308])
row('ochre', 0xdbb18f, 3.69, [32388306, 32388305, 32388304, 32388303, 474872264])
row('rust', 0xb27961, 3.92, [32388311, 32388309])
row('studio', 0xc9bbab, 3.126, [439342028, 31651861, 128105734])
row('bayTower', 0xceb39e, 3.41, [222273287, 222273290, 222273299])
row('terraces', 0xceb9ab, 3.778, [222273288, 222273292, 217280601])
row('screens', 0xc6ad9d, 3.718, [82681428, 82681459, 475914297])
row('slabs', 0xd4c2ab, 3.401, [82681473, 82681509, 217280575, 217280578, 217280580])
const avenues = new Set(['Tigran Mets Avenue', 'Movses Khorenatsi Street', 'Sasuntsi Davit Street'])
const colours = [0xd3ac8c, 0xc79d89, 0xae7864, 0xb39583, 0xc89677, 0x997663, 0xd2ae9c, 0x936c61]
export function southernHouse(id, p, h) {
  if (!avenues.has(p.en)) return null
  const known = rows.get(id)
  let style = known?.style
  const floors = p.floors || Math.max(1, Math.round(h / 3.36))
  if (!style) {
    if (p.use === 'industrial') style = 'workshop'
    else if (/^(school|government|hospital|kindergarten|university)$/.test(p.use)) style = 'institution'
    else if (/^(commercial|office|retail|hotel)$/.test(p.use)) style = floors === 1 ? 'kiosk' : 'studio'
    else if (/^(house|detached)$/.test(p.use) || floors <= 2) style = 'courtyard'
    else if (floors > 7) style = id % 2 ? 'screens' : 'terraces'
    else style = ['yard', 'rose', 'corbel', 'basalt', 'slabs'][id % 5]
  }
  const wall = known?.wall ?? colours[(id + 3 * floors) % colours.length]
  const pin = p.pin ? (p.sign > 0 ? p.pin / 100 : 1 - p.pin / 100) : null
  return { id, style, floors, wall, pin, pitch: known?.pitch ?? (style === 'workshop' ? 5.68 : 3.72) }
}
export function southFace(plan, primary, w) {
  if (!plan || w < 2.22 || (!primary && w < 5.82)) return null
  const bays = Math.max(1, Math.round(w / plan.pitch))
  const doorBay = Math.min(
    bays - 1,
    Math.floor((plan.pin ?? (plan.style === 'courtyard' && bays > 1 ? plan.id % 2 : 0.5)) * bays),
  )
  return { ...plan, bays, doorBay, primary, prospect: true }
}

// The lower lanes have stone plinths, small windows, corrugated or paneled
// yard gates, exposed pipes and planted trellises instead of rows of shops.
export function yardFront(q, w, h, stores, t) {
  const { panel, block, strip, sash, door, bar, boxOfFlowers, canopy, quad } = t
  const { bays: n, primary, id, doorBay, wall } = q
  const industrial = q.style === 'workshop'
  const step = h / Math.max(1, Math.min(q.floors, Math.floor(h / 2.74)))
  const width = w / n,
    iron = 0x352c26,
    base = 0x69574f
  const enamel = [0x5b3d35, 0x6b332b, 0x486065, 0x456354, 0x554342, 0x7c4633, 0x564d43][id % 7]
  strip(iron, h - 0.082, 0.174, 0.459)
  panel(base, 0, Math.min(q.grade(-w / 2), q.grade(w / 2)) - 0.62, 0.514, 0.037, w, 1)
  for (let i = 0; i < n; i++) {
    let x = width * (i + 0.5 - n * 0.5)
    const gap = stores(x, width * 0.475)
    const gate = primary && (doorBay === i || industrial)
    const y = q.grade(x),
      top = Math.min(step - 0.329, y + (industrial ? 3.637 : 2.597))
    if (!gap && gate) {
      const span = Math.min(industrial ? 4.63 : 3.318, width - 0.372),
        rise = top - y
      if (span < 2.232) door(x, 1.16, Math.min(2.209, top), enamel, 0.127, y)
      else {
        panel(iron, x, y - 0.047, top + 0.11, 0.079, span + 0.233)
        for (const s of [-1, 1]) {
          const a = x + s * span * 0.25,
            l = span * 0.487
          block(enamel, a, y + rise / 2, 0.104, l, rise, 0.081)
          for (let k = -3; k <= 3; k++)
            block(
              id % 3 === 0 ? iron : enamel,
              a + k * l * 0.14,
              y + rise * 0.51,
              0.179,
              0.027,
              rise * 0.928,
              0.044,
            )
          for (const k of [0.067, 0.592, 0.931]) block(iron, a, y + rise * k, 0.189, l, 0.064, 0.044)
          if (id % 2 === 1)
            for (const d of [-1, 1])
              bar(iron, a + d * l * 0.419, y + rise * 0.31, a, y + rise * 0.53, 0.209, 0.051)
          block(0xc8aa78, x + 0.129 * s, y + rise * 0.457, 0.218, 0.064, 0.255, 0.066)
        }
        block(wall, x, top + 0.176, 0.13, span + 0.438, 0.22, 0.38)
      }
      if ((id + i) % 3 === 0) canopy(x, top + 0.161, span + 0.27, enamel, 0.628)
    } else if (!gap) {
      const l = Math.min(width * 0.549, 1.639),
        head = Math.min(top, y + 2.374)
      sash(x, y + 0.81, head, l, base, id + i)
      if (primary && id % 3 !== 0)
        for (let j = -2; j <= 2; j++)
          block(iron, x + l * j * 0.187, (head + y + 0.79) / 2, 0.203, 0.029, head - y - 0.76, 0.033)
      if (primary && (i + id) % 3 === 1) boxOfFlowers(x, y + 0.743, l)
    }
    for (let k = 1; k * step < h - 0.4; k++) {
      const lo = k * step + 0.684,
        l = width * (industrial ? 0.757 : 0.534)
      sash(x, lo, lo + step - 1.234, l, wall, id + k + i)
      if (primary && !industrial && (i + id + k) % 4 === 1) boxOfFlowers(x, lo - 0.075, l)
    }
  }
  if (!primary) return
  block(base, -w / 2 + 0.173, h / 2, 0.227, 0.094, h, 0.139)
  if (industrial || id % 3 === 0 || w < 5.7 || h < 3.038) return
  const a = (doorBay < n * 0.5 ? 1 : -1) * (w / 2 - 1.778)
  const height = Math.min(3.184, step - 0.125)
  block(iron, a, height, 0.781, 3.351, 0.104, 0.077)
  for (let k = -4; k <= 4; k += 2) block(iron, a + k * 0.387, height + 0.021, 0.388, 0.045, 0.06, 0.924)
  // A vine on the iron: leaves of a hand's breadth lie on the bars and hang over the front edge.
  const greens = [0x556328, 0x45591f, 0x636d29, 0x718337, 0x3d4f1e]
  const stir = (k) => {
    const v = Math.sin((k + (id % 97)) * 91.7) * 43758.5453
    return v - Math.floor(v)
  }
  for (let k = 0; k < 132; k++) {
    const hangs = k % 3 > 0,
      u = a + (stir(k) - 0.5) * 3.5,
      r = 0.065 + 0.055 * stir(k + 200),
      out = hangs ? 0.8 + 0.12 * stir(k + 400) : 0.05 + 0.8 * stir(k + 400),
      // The hanging part ends in tongues.
      top = height + (hangs ? 0.1 - (0.18 + 0.5 * (0.5 + 0.5 * Math.sin(u * 3.1 + id)) ** 2) * stir(k + 600) : 0.08 + 0.06 * stir(k + 600)),
      turn = (stir(k + 800) - 0.5) * 1.1,
      c = Math.cos(turn) * r,
      s = Math.sin(turn) * r,
      back = hangs ? 0.35 : k % 2 ? 0.95 : -0.95 // a leaf on the bars lies nearly flat, half of them show to the street below
    const at = (x, y) => [u + x, top + y * (hangs ? 1 : 0.4), out - y * back]
    quad([at(-s, -c * 1.5), at(c, 0.3 * c - s), at(s * 0.6, c * 0.8), at(-c, 0.3 * c + s)], 21, greens[Math.floor(stir(k + 900) * 5)], null, 0.8 + 0.35 * stir(k + 950))
  }
}

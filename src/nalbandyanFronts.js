import { upperFacades } from './upperNalbandyanFronts.js'
const iron = 0x423d38,
  wood = 0x5a4033,
  ash = 0x97908a
// The Treasury reads as two tall storeys over a low, windowed plinth.
// Match the recorded entrance, with projecting balustrades at either end.
function treasury(q, w, h, { panel, block, strip, arch, sash, door, pediment, balcony, bar, frieze }) {
  const bay = w / q.bays,
    ink = 0x373335,
    lintel = 0x70625b
  const entry = ((q.pin ?? 0.5) - 0.5) * w
  panel(ink, 0, -0.16, 1.89, 0.024, w, 22)
  for (let i = 0; i < 9; i++) strip(iron, 1.98 + i * 0.401, 0.036, 0.056)
  strip(q.trim, 1.92, 0.19, 0.31)
  strip(ink, 5.53, 0.38, 0.43)
  strip(q.trim, 5.76, 0.097, 0.466)
  frieze(lintel)
  for (let i = 0; i < q.bays; i++) {
    const x = (i - 8) * bay
    const centre = i === 8
    const u = centre ? entry : x + (i === 7 ? -0.26 : 0)
    if (centre) {
      for (let s of [-1, 1]) {
        block(lintel, u + s * 1.657, 2.344, 0.27, 0.38, 4.7, 0.53)
        block(q.trim, u + s * 1.657, 4.55, 0.28, 0.54, 0.25, 0.64)
        bar(q.trim, u + s * 2.41, 4.835, u, 5.485, 0.473, 0.213, 0.44)
      }
      block(q.trim, u, 4.759, 0.32, 4.912, 0.214, 0.692)
      arch(u, 0.09, 2.743, 1.21, 1.187, q.trim)
      door(u, 2.34, 2.736, 0x3c302c)
    } else {
      panel(0x858887, x, 0.236, 1.178, 0.046, 1.09, 7, 0.54)
      block(q.trim, x, 0.721, 0.084, 0.075, 0.974, 0.123)
      sash(x, 2.468, 4.743, 1.418, lintel, i, 7 + (i % 4), 0xc7bda7)
    }
    arch(x, 5.99, 8.34, 0.865, 0.925, lintel, 6 + (i % 5), 0.16)
    if (i < 3 || i > 13 || centre) {
      for (const s of [-1, 1]) block(lintel, x + s * 1.242, 7.826, 0.136, 0.28, 4.22, 0.31)
    }
    if (i === 1 || i === 15) balcony(x, 5.857, bay * 2.94, q.trim, 1.145, true)
    if (i === 1 || i === 15 || centre) {
      const span = centre ? 3.99 : 5.73
      block(ink, x, h + 0.093, 0.025, span, 0.51, 0.71)
      pediment(x, h + 0.398, span, q.trim)
      if (centre) {
        arch(x, h + 0.041, h + 0.448, 1.003, 0.845, q.trim)
        block(iron, x, h + 0.215, 0.102, 2.04, 0.424, 0.19)
      }
    }
  }
}
function piers(q, w, h, { panel, block, strip }) {
  const bay = w / q.bays
  strip(0x534e4a, h - 0.098, 0.225, 0.76)
  strip(q.trim, h - 0.337, 0.16, 0.55)
  strip(0x6c5d53, 3.56, 0.29, 0.67)
  for (let i = 0; i <= q.bays; i++) {
    const x = i * bay - w * 0.5
    block(q.trim, x, h / 2 - 0.21, 0.145, 0.68, h - 0.4, 0.393)
    for (const y of [3.51, h - 0.643]) block(q.trim, x, y, 0.235, 0.934, 0.343, 0.636)
    if (i === q.bays) break
    const u = x + bay / 2,
      garage = q.pattern[i] === 'a'
    panel(garage ? 0x36312c : 0xa3acb8, u, garage ? 0.025 : 0.655, 3.393, 0.089, bay - 0.79, garage ? 21 : 6)
    if (!garage) for (let j = -6; j <= 6; j++) block(iron, u + j * 0.306, 2.02, 0.153, 0.045, 2.81, 0.065)
    else {
      block(0x242222, u, 2.97, 0.17, bay - 0.805, 0.46, 0.423)
      for (const s of [-1, 1]) block(0x595251, u + s * (bay * 0.5 - 0.636), 1.35, 0.117, 0.432, 2.72, 0.18)
    }
    for (let j = 0; j < 2; j++) {
      const y = 4.467 + j * 3.002
      panel(iron, u, y - 0.103, y + 1.87, 0.032, 3.752)
      for (let k = -1; k <= 1; k++) {
        panel(0x969aa1, u + k * 1.263, y, y + 1.798, 0.049, 1.034, 7 + ((j + i) % 4), 0.67)
        block(q.trim, u + k * 1.263, y + 1.308, 0.082, 1.12, 0.088, 0.12)
      }
      block(q.trim, u, y - 0.109, 0.129, 3.987, 0.204, 0.348)
    }
  }
}
export function nalFront(q, w, h, stores, tools) {
  if (upperFacades[q.type]) return upperFacades[q.type](q, w, h, tools)
  if (q.type === 'treasury' && q.primary) return treasury(q, w, h, tools)
  if (q.type === 'piers' && q.primary) return piers(q, w, h, tools)
  return rowFront(q, w, h, stores, tools)
}
export function rowFront(q, w, h, stores, tools) {
  const { panel, block, strip, arch, sash, door, balcony, boxOfFlowers } = tools
  const bay = w / q.bays,
    front = q.primary,
    step = h / q.floors
  const entrance = front && q.pin !== null ? Math.floor(q.pin * q.bays) : q.pattern.indexOf('d')
  strip(iron, h - 0.073, 0.146, 0.523)
  strip(q.trim, h - 0.269, 0.207, 0.39)
  if (q.floors > 1) strip(q.trim, step - 0.067, 0.148, 0.354)
  if (q.type === 'tower' && q.k === 0) {
    block(q.wall, 0, h + 0.32, -2.65, 6.615, 0.882, 5.51)
    block(iron, 0, h + 0.751, -2.65, 6.82, 0.121, 5.672)
  }
  for (let i = 0; i < q.bays; i++) {
    const x = bay * (i + 0.5 - q.bays / 2),
      kind = q.pattern[i],
      t = !!(i === entrance),
      seed = (q.id % 146) + i
    const span = Math.min(1.73, bay * 0.53)
    const portal = kind === 'a' && q.floors >= 3
    if (!stores(x, span * 0.52)) {
      if (t)
        door(
          q.pin && front ? (q.pin - 0.5) * w : x,
          Math.min(2.01, bay * 0.73),
          2.587,
          wood,
          0.131,
          q.grade(x),
        )
      else if (portal) {
        arch(x, 0.045, 3.098, bay * 0.402, 1.524, q.trim, 8, 0.256)
        panel(0x282429, x, 0.04, 3.089, 0.168, bay * 0.811)
        for (let k = -5; k <= 5; k++) block(iron, x + k * bay * 0.069, 1.537, 0.195, 0.053, 3.082, 0.085)
      } else sash(x, 0.79, 2.647, span, q.trim, seed)
    }
    for (let j = 1; j < q.floors; j++) {
      if (j === 1 && portal) continue
      const y = j * step
      const stack = kind === 'b' && bay > 2.37 && (q.floors < 6 || j !== q.floors - 1)
      const glazing = kind === 'e'
      const edge = seed + j
      if (glazing) {
        block(q.trim, x, y + step * 0.459, 0.344, bay * 0.889, step, 0.753)
        panel(0xadb8b8, x, y + 0.766, y + step - 0.314, 0.734, bay * 0.807, 6 + (edge % 5))
        for (let s of [-1, 0, 1])
          block(iron, x + bay * 0.21 * s, y + step * 0.546, 0.776, 0.069, step * 0.691, 0.08)
      } else {
        if (portal && j === 2) arch(x, y + 0.456, y + 2.025, 0.794, 0.723, q.trim)
        else
          sash(
            x,
            y + (stack ? 0.188 : 0.731),
            y + step - 0.546,
            span,
            q.trim,
            edge,
            6 + (edge % 6),
            edge % 5 ? 0xe4ddd3 : wood,
          )
        if (stack) {
          balcony(x, y + 0.09, bay * 0.841, q.trim, 1.169)
          if (edge % 3 === 0)
            block([0xb97e48, 0x536859, 0x9e9487][j % 3], x, y + 0.63, 1.215, bay * 0.844, 0.782, 0.09)
        } else if (front && j % 3 === 1 && edge % 3 === 2) boxOfFlowers(x, y + 0.626, 1.021)
        if (front && bay > 3.19 && edge % 4 === 0) {
          block(0xd0c8bc, x + bay * 0.355, y + 0.713, 0.226, 0.779, 0.491, 0.37)
          panel(0x584f47, x + bay * 0.381, y + 0.556, y + 0.87, 0.421, 0.394)
        }
      }
    }
  }
}

// Design rows on either side of the park. Dimensions and bay counts
// still follow each individual wall, storey count and entrance record.
const rows = new Map()
function row(style, wall, spacing, ids) {
  for (const id of ids) rows.set(id, { style, wall, spacing })
}
// Nalbandyan from the metro to Koryun.
row('corbel', 0xd49a7e, 3.585, [31662732, 412964768, 137377158, 217834439, 473403654, 473403655])
row('officeCourt', 0xd1a782, 3.628, [31855158, 31855159, 492099724, 217834452, 217834453, 32805590, 31868912])
row('rust', 0xb67d68, 3.36, [1015338621, 473403656, 473403657, 31869257, 31869254, 119521892])
row(
  'loggia',
  0xd5ae9d,
  3.941,
  [217810445, 217810452, 821224754, 217839597, 49734489, 32848404, 351705141, 217839593],
)
row('screens', 0xab9189, 3.845, [636293799, 636293808, 713459362, 405987577])
// Hanrapetutyan and the paired corners of Vardanants.
row(
  'basalt',
  0x8e6655,
  3.304,
  [33046008, 224539906, 33046055, 536069917, 476252651, 218754250, 217810464, 217810463, 222273508],
)
row(
  'rose',
  0xdeb398,
  3.55,
  [
    224539910, 220423851, 31663181, 31663183, 376641896, 31856603, 31856527, 31857029, 217834462, 31857058,
    31859030,
  ],
)
row('bayTower', 0xd7c4ab, 3.743, [216061424, 32861157, 32861159, 32861161, 217841337, 217841338, 218665876])
row(
  'arcades',
  0xd7a593,
  3.622,
  [218703441, 360172406, 472039868, 360172407, 217841332, 217841334, 217841336, 217841329, 1455971828],
)
row(
  'offWhite',
  0xd6ccc4,
  3.162,
  [98621068, 17854705, 472676589, 472676587, 82683526, 82683581, 472698226, 31651602, 31651603],
)
row('slabs', 0xcdaf94, 3.311, [223099235, 82681519, 31868898, 223099232, 223099234, 539711071, 33073772])
// Khanjyan follows the bend of Circular Park. Long recessed balconies
// and repeated narrow piers on the walk towards the university.
row('terraces', 0xd59e84, 3.713, [472698228, 472698225, 225477503, 1005602958, 49449979, 475922702])
row(
  'parkBay',
  0xc49f86,
  3.432,
  [
    678730225, 822275852, 822275853, 822275854, 217810453, 223131990, 217810455, 217810457, 217810458,
    217810459, 133085780, 472396560, 223163847, 476374951, 31835247,
  ],
)
row(
  'officeCourt',
  0xd2a28b,
  3.44,
  [
    31663190, 133270759, 1015255219, 98621073, 31822891, 31853541, 82681442, 31835254, 31835256, 31835260,
    31868905, 31868908, 31868909, 31868913, 472648519,
  ],
)
// Charents. Open galleries are selectively glazed, the tall twin
// apartment houses have their own end bays and service balconies.
row(
  'parkBay',
  0xdcb39d,
  3.108,
  [32848395, 32848396, 32848397, 32848398, 32848400, 431047598, 49735129, 223163838, 473610503, 31868910],
)
row(
  'corbel',
  0xc78f70,
  3.412,
  [
    174010335, 174010343, 174010345, 174010346, 223163841, 223163843, 223163844, 31868903, 424582117,
    476336979,
  ],
)
row(
  'offWhite',
  0xb9b7b2,
  3.251,
  [223163845, 223163846, 223163848, 472393026, 473400403, 472698230, 476374952],
)
export const easternStreet = (en) =>
  /^(Nalbandyan|Hanrapetutyan|Vardanants|Khanjyan|Alek Manou?kyan|Charents) Street( (\d+(st|nd|rd|th) )?lane)?$/i.test(
    en,
  )
export function easternHouse(id, p, h) {
  if (!easternStreet(p.en)) return null
  const chosen = rows.get(id)
  const f = p.floors || Math.max(1, Math.round(h / 3.4))
  let style = chosen?.style
  if (f === 1 && style === 'rust') style = 'kiosk'
  if (!style) {
    if (/garage|service|industrial|warehouse/.test(p.use)) style = 'workshop'
    else if (/school|office|government|university/.test(p.use)) style = 'officeCourt'
    else if (/commercial|retail|kiosk|hotel/.test(p.use)) style = f > 1 ? 'studio' : 'kiosk'
    else if (f <= 2 || /house|detached/.test(p.use)) style = 'courtyard'
    else style = f > 7 ? 'offWhite' : id % 3 ? 'parkBay' : 'yard'
  }
  return {
    id,
    style,
    wall: chosen?.wall ?? [0xb58563, 0xd6a181, 0xb9977f, 0xae8777, 0xd9c2ac, 0xd2aa9a][id % 6],
    spacing: chosen?.spacing ?? 3.61,
    floors: f,
    pin: p.pin ? (p.sign === 1 ? p.pin / 100 : 1 - p.pin / 100) : null,
  }
}
export function easternFace(p, primary, w) {
  if (!p || w < 1.78 || (!primary && w < 4.2)) return null
  const bays = Math.max(1, Math.round(w / p.spacing))
  return {
    ...p,
    prospect: true,
    primary,
    bays,
    doorBay: Math.min(bays - 1, Math.floor(bays * (p.pin ?? 0.5))),
  }
}
const sides = [-1, 1],
  iron = 0x3b3937,
  cream = 0xe8d9c2
export function parkFront(q, w, h, stores, t) {
  const { block, strip, panel, sash, door, bar, boxOfFlowers, canopy } = t
  const { bays: n, wall, id } = q
  const formal = q.style === 'officeCourt',
    tall = q.style === 'offWhite'
  const bays = Math.min(q.floors, Math.max(1, Math.floor(h / 2.73)))
  const dy = h / bays,
    l = w / n
  const street = q.primary || w > 18
  strip(tall ? 0x847d74 : 0xa27764, h - 0.16, 0.225, 0.528)
  strip(formal ? 0xebcca6 : wall, h - 0.377, 0.176, 0.378)
  if (bays > 1) strip(0x846453, dy, 0.217, 0.528)
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5 - n / 2) * l,
      seed = id + j,
      foot = q.grade(x)
    if (!stores(x, l * 0.468)) {
      if (q.primary && j === q.doorBay) {
        door(x, Math.min(1.66, l * 0.64), Math.min(2.67, dy - 0.24), 0x694235, 0.132, foot)
        canopy(x, Math.min(2.86, dy - 0.17), Math.min(l - 0.12, 2.47), formal ? 0x584039 : 0x294639, 1.06)
      } else if (!formal && street && !q.residential) {
        panel(0x35302d, x, foot - 0.02, dy - 0.23, 0.057, l - 0.253)
        panel(0xffefd2, x, foot + 0.138, dy - 0.56, 0.088, l - 0.403, 12 + (seed % 9))
        block(iron, x, (dy + foot) / 2, 0.122, 0.062, dy - foot, 0.069)
        if (seed % 5 === 1) canopy(x, dy - 0.38, l - 0.225, 0x65342e, 0.863)
      } else sash(x, 0.749, dy - 0.515, l * 0.51, wall, seed)
    }
    if (formal && bays > 1 && street) {
      block(wall, x - l * 0.43, (h + dy) / 2, 0.142, 0.363, h - dy, 0.361)
      block(cream, x - l * 0.43, h - 0.68, 0.197, 0.572, 0.284, 0.576)
    }
    for (let k = 1; k < bays; k++) {
      const y = k * dy,
        a = seed * 13 + k * 17
      if (!street || formal || (!tall && j % 4 === 1)) {
        sash(x, y + 0.622, y + dy - 0.514, Math.min(l * 0.514, 1.748), formal ? 0xd1a78b : wall, a)
        if (!formal && a % 7 === 0) block(cream, x + 0.6, y + 0.442, 0.271, 0.657, 0.464, 0.331)
        continue
      }
      // Recessed bay with a dark soffit, low sill and independent infill.
      const depth = tall ? 1.09 : 0.914
      panel(0x4b3732, x, y + 0.08, y + dy - 0.155, 0.041, l - 0.095)
      block(wall, x, y + 0.083, depth * 0.48, l, 0.166, depth + 0.117)
      block(tall ? cream : wall, x - l * 0.473, y + dy * 0.5, depth * 0.44, 0.189, dy, depth + 0.07)
      if (tall || a % 5 < 2) {
        const trim = a % 5 ? 0x645454 : 0xe1dfcf
        panel(0xa3b4bc, x, y + 0.82, y + dy - 0.27, depth - 0.073, l - 0.181, 7 + (a % 5))
        for (let m = -1; m <= 1; m++)
          block(trim, x + l * m * 0.293, y + dy * 0.5, depth, 0.047, dy - 0.296, 0.082)
        block(trim, x, y + dy - 0.63, depth, l, 0.057, 0.068)
        block(a % 3 ? wall : cream, x, y + 0.494, depth - 0.04, l - 0.045, 0.753, 0.128)
        if (tall && a % 3 === 1)
          for (let m = 0; m < 4; m++)
            block(0x91857b, x, y + 0.234 + 0.132 * m, depth + 0.039, l - 0.27, 0.037, 0.058)
      } else {
        sash(x, y + 0.228, y + dy - 0.42, l * 0.611, 0x714636, a)
        block(iron, x, y + 1.12, depth, l, 0.081, 0.079)
        for (let m = -4; m <= 4; m++) block(iron, x + l * m * 0.113, y + 0.602, depth, 0.038, 1.05, 0.043)
        if (a % 7 === 0) boxOfFlowers(x, y + 1.084, l * 0.65)
      }
    }
  }
}

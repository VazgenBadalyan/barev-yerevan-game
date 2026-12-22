import { teryanWings } from './teryanWings.js'
// Street-facing groups, by building footprint. Corner returns and back walls
// inherit the same trim but use their own width and window spacing.
import { easternFace as centreFace } from './eastHomes.js'
export { centreFace }
const rows = new Map()
function row(style, wall, spacing, ids) {
  for (const id of ids) rows.set(id, { style, wall, spacing })
}
// King Pap from the square towards Mashtots. Low tuff apartments on
// the odd side, then the deep mixed-use buildings beyond the crossing.
row('corbel', 0xc59078, 3.52, [1011241619, 1011241618, 32851910, 32851909, 463557810, 218664806])
row('rose', 0xd7a17d, 3.46, [416536432, 532546013, 798913975, 33293149, 82550754, 217495888, 173656558])
row('bayTower', 0xd4c1ab, 3.36, [173656561, 416540117, 173656568, 173656564, 49735119])
row('offWhite', 0xcbbca9, 3.29, [173656567, 1011874364, 1011874365, 800469769])
// Zakian, its first lane and the blocks on the approach to English Park.
row('loggia', 0xd3a286, 3.75, [1011241620, 218664816, 412964769, 223630149])
row('veranda', 0xb08272, 3.31, [218703437, 218703443, 33045813, 33045817, 33045816])
row('offWhite', 0xd4bab0, 3.35, [32851899, 798888723])
// The high Koghbatsi houses have paired projecting bays.
row('veranda', 0xc4a490, 3.52, [33293145, 33293147, 33293148, 32851908, 82550821, 33292763, 33292766])
row('basalt', 0x936552, 3.52, [33292769, 464941052, 218697572, 1011874377])
row('rose', 0xd29674, 3.47, [167997247, 168367652, 1214344705, 82550763])
// Ministries, flats and offices along Vazgen Sargsyan and Lusavorich.
row(
  'officeCourt',
  0xd1b799,
  3.36,
  [
    531981194, 31652487, 531981196, 531981197, 532530919, 31624090, 48378248, 896197839, 476152829, 424596920,
    31664263,
  ],
)
row('slabs', 0xc29c85, 3.51, [1046200642, 752942581, 31664266, 173661039, 82566834, 57880954])
row('veranda', 0xd1a88a, 3.63, [33074128, 173301837, 877923283, 474450621, 57880953, 133142437, 173486205])
row('rust', 0xb67d62, 3.57, [404829454, 474285505, 373730534, 417303188])
export const centreStreet = (en) =>
  /^(Amiryan|(?:King Pap|Yeznik Koghba(?:ts|c)i|Vazgen Sargsyan|Zakian|Grigor Lusavorich|Teryan|Yekmalyan|Hin Yerevantsi|Byuzand|Deghatan|Mher Mkrtchyan|Tchaykovsky|Parpetsi|Aleksandr Spendiarian|Argishti|Italy|Kamarak|Kamaraki) Street(?: (?:1st|2nd) lane)?)$/i.test(
    en,
  )
export function centreHouse(id, p, h) {
  if (!centreStreet(p.en)) return null
  const chosen = teryanWings.get(id) || rows.get(id)
  const floors = p.floors || Math.max(1, Math.round(h / 3.4))
  let style = chosen?.style
  if (style === 'rust' && h < 8) style = 'rose'
  if (!style) {
    if (/garage|service|industrial|warehouse/.test(p.use)) style = 'workshop'
    else if (/school|office|government|university/.test(p.use)) style = 'officeCourt'
    else if (/commercial|retail|kiosk|hotel/.test(p.use)) style = floors > 1 ? 'studio' : 'kiosk'
    else if (floors <= 2 || /house|detached/.test(p.use)) style = 'courtyard'
    else if (floors > 8) style = id % 2 ? 'offWhite' : 'bayTower'
    else style = ['yard', 'loggia', 'veranda', 'rose', 'corbel'][id % 5]
  }
  return {
    ...chosen,
    id,
    style,
    wall: chosen?.wall ?? [0xd6a28a, 0xac8064, 0xc19d88, 0xb5897e, 0xe4bba1][id % 5],
    spacing: chosen?.spacing ?? 3.54,
    floors,
    pin: p.pin ? (p.sign === 1 ? p.pin / 100 : 1 - p.pin / 100) : null,
  }
}
// Stagger open balconies and enclosed sunrooms within the same concrete
// frame. Keep the seams between bays aligned from floor to floor.
export function verandaFront(q, w, h, stores, t) {
  const { block, strip, panel, sash, door, boxOfFlowers, canopy } = t
  const { wall, bays: n, id } = q,
    bay = w / n
  const floors = Math.min(q.floors, Math.max(1, Math.floor(h / 2.83))),
    dy = h / floors
  const cream = 0xeddcc6,
    iron = 0x514540
  strip(cream, h - 0.194, 0.28, 0.574)
  if (floors > 1) strip(0x916850, dy - 0.128, 0.267, 0.39)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * bay,
      foot = q.grade(x)
    if (!stores(x, bay * 0.47)) {
      if (q.primary && q.doorBay === i) {
        door(x, Math.min(1.47, bay * 0.62), Math.min(2.42, dy - 0.4), 0x523831, 0.17, foot)
        canopy(x, Math.min(dy - 0.25, 2.65), bay * 0.88, 0x3d514f, 1.26)
      } else sash(x, foot + 0.76, foot + dy - 0.6, bay * 0.66, iron, id + i)
    }
    const projecting = (q.primary || w > 16) && (i + id) % 4 < 2
    for (let k = 1; k < floors; k++) {
      const y = dy * k,
        a = (id + 37 * i + 59 * k) % 71
      if (!projecting) {
        sash(x, y + 0.75, y + dy - 0.52, bay * 0.57, a % 4 ? iron : cream, a)
        block(cream, x, y + 0.72, 0.123, bay * 0.65, 0.113, 0.31)
        if (a % 9 === 4) boxOfFlowers(x, y + 0.79, bay * 0.48)
        continue
      }
      const d = 1.083
      block(0x9e7966, x, y + 0.08, 0.5, bay, 0.17, 1.18)
      block(wall, x - bay * 0.477, y + dy * 0.5, 0.542, 0.163, dy, 0.984)
      block(cream, x, y + dy - 0.15, 0.542, bay, 0.177, 1.08)
      if (a % 3 === 1) {
        panel(0x644335, x, y + 0.17, y + dy - 0.22, 0.04, bay - 0.22)
        sash(x, y + 0.24, y + dy - 0.38, bay * 0.617, cream, a)
        for (let j = -4; j <= 4; j++) block(iron, x + j * bay * 0.109, y + 0.602, d, 0.041, 0.836, 0.048)
        block(iron, x, y + 1.035, d, bay, 0.072, 0.093)
        if (a % 5 < 3) boxOfFlowers(x, y + 1.02, bay * 0.53)
      } else {
        const trim = [0x855643, 0xedead7, 0x5b483b, 0x66585a][a % 4]
        panel(0xb7c6ca, x, y + 0.9, y + dy - 0.219, d - 0.1, bay - 0.13, 7 + (a % 5))
        block(a % 2 ? wall : 0xcebeae, x, y + 0.53, d - 0.068, bay - 0.062, 0.77, 0.183)
        for (let j = -2; j <= 2; j++)
          block(trim, x + bay * 0.235 * j, y + dy * 0.5 + 0.33, d, 0.058, dy - 1, 0.082)
        for (let v of [0.902, dy - 0.677]) block(trim, x, y + v, d, bay, 0.061, 0.076)
        if (a % 5 === 2)
          for (let m = 0; m < 4; m++)
            block(iron, x, y + 0.286 + m * 0.127, d + 0.054, bay - 0.42, 0.028, 0.036)
      }
    }
  }
}

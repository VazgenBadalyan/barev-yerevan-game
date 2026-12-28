import { easternFace } from './eastHomes.js'
export const gorgeFace = easternFace
export const cliffStreet = (en) =>
  /^(?:(?:Simeon Yerevantsi|Tairov|Israyelyan|Atenk|Sisvan|Voskerichnery|Tsagh|Kor|Tadevos Avdalbegyan|Sergey Mergelyan|Proshyan) Street(?: 1st lane)?|Admiral Isakov Avenue)$/i.test(
    en,
  )
const details = new Map()
function row(style, wall, spacing, ids) {
  for (const id of ids) details.set(id, { style, wall, spacing })
}
// Follow Israyelyan from the cathedral up to the bend above Dzoragyugh.
row('cliff', 0xaf765e, 3.725, [218635815])
row('cliff', 0xb79985, 3.457, [474442408, 474442409, 218635810])
row('loggia', 0xcea580, 3.941, [218635808, 537461715])
row('rose', 0xc48668, 3.62, [424279798, 82566836])
// West bank walk-ups and the corner shop at the fork of Voskerichnery.
row('studio', 0xad7961, 3.659, [373722237, 376824460])
row('veranda', 0xd3aa8c, 3.418, [220283474, 220283488, 220283493, 220283498, 534015054, 534015055])
row('courtyard', 0xb68965, 3.443, [563616296, 566150304, 566286773, 991108711, 402034224, 561356847])
row('corbel', 0xcd977a, 3.527, [563581283, 563581285, 405059745, 825349233])
row('basalt', 0x8d7567, 3.859, [175223780, 678982089, 1229744468])
export function gorgeHouse(id, p, h) {
  if (!cliffStreet(p.en)) return null
  const custom = details.get(id),
    floors = p.floors || Math.max(1, Math.round(h / 3.55))
  let style = custom?.style
  if (!style) {
    if (/garage|service|industrial|warehouse/.test(p.use)) style = 'workshop'
    else if (/government|office|school/.test(p.use)) style = 'officeCourt'
    else if (/commercial|kiosk|retail/.test(p.use)) style = floors === 1 ? 'kiosk' : 'studio'
    else if (floors <= 2 || /house|detached/.test(p.use)) style = 'courtyard'
    else if (floors > 7) style = 'cliff'
    else style = ['veranda', 'loggia', 'corbel', 'ochre'][id % 4]
  }
  return {
    id,
    style,
    floors,
    spacing: custom?.spacing ?? 3.55,
    wall: custom?.wall ?? [0xbf906d, 0xba8f79, 0xb9927c, 0x9e7c69, 0xd4997b][id % 5],
    pin: p.pin ? (p.sign === 1 ? p.pin / 100 : 1 - p.pin / 100) : null,
  }
}
// Recessed concrete frames alternate with timber and aluminium glazing.
// Keep the record's doorway on the street side as the terrain falls away.
export function cliffFront(q, w, h, stores, t) {
  const { strip, block, panel, sash, door, boxOfFlowers } = t
  const n = q.bays,
    bay = w / n,
    levels = Math.max(1, Math.min(q.floors, Math.floor(h / 2.63))),
    dy = h / levels
  const trim = 0xdbbba2,
    dark = 0x43332b
  strip(trim, h - 0.104, 0.211, 0.451)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * bay
    if (!stores(x, bay * 0.49)) {
      if (q.primary && i === q.doorBay) {
        // Move only the threshold. The staircase still owns this whole bay.
        const at = q.doorX ?? x
        door(at, Math.min(1.784, bay * 0.651), Math.min(2.53, dy - 0.14), dark, 0.173, q.grade(at))
      } else sash(x, 0.775, dy - 0.377, bay * 0.538, trim, q.id + i)
    }
    for (let j = 1; j < levels; j++) {
      const y = dy * j,
        seed = q.id + 37 * i + 17 * j
      const hall = i === q.doorBay && q.primary
      if (hall || i % 4 === 1 || bay < 2.8) {
        sash(x, y + 0.676, y + dy - 0.487, bay * (hall ? 0.364 : 0.53), seed % 3 ? dark : trim, seed)
        block(trim, x, y + 0.578, 0.141, bay * 0.633, 0.105, 0.372)
        if (!hall && seed % 4 === 2) {
          block(0xdddbce, x + bay * 0.33, y + 0.423, 0.224, 0.573, 0.371, 0.37)
          for (let k = -2; k <= 2; k++)
            block(0x716961, x + bay * 0.33, y + 0.405 + k * 0.049, 0.416, 0.369, 0.014, 0.018)
        }
        continue
      }
      const enclosed = seed % 5 < 3,
        depth = 1.089,
        color = [0x825e41, 0xe8e0d6, 0xad9a85, 0x613e31][seed % 4]
      block(trim, x, y + 0.043, depth * 0.47, bay - 0.033, 0.17, depth + 0.193)
      block(q.wall, x - bay * 0.477, y + dy * 0.5, 0.549, 0.173, dy, 1.078)
      panel(0x483735, x, y + 0.14, y + dy - 0.11, 0.056, bay - 0.16)
      if (enclosed) {
        panel(0xb1bcc7, x, y + 0.881, y + dy - 0.121, depth - 0.082, bay - 0.22, 6 + (seed % 6))
        block(color, x, y + 0.483, depth - 0.105, bay - 0.1, 0.741, 0.175)
        for (let j = -2; j <= 2; j++)
          block(color, x + j * bay * 0.229, y + (dy + 0.747) * 0.5, depth, 0.066, dy - 0.86, 0.084)
        block(color, x, y + dy - 0.156, depth, bay - 0.12, 0.086, 0.094)
      } else {
        sash(x, y + 0.202, y + dy - 0.427, bay * 0.597, trim, seed)
        for (let k = -5; k <= 5; k++) block(iron, x + bay * k * 0.084, y + 0.585, depth, 0.045, 0.847, 0.053)
        block(iron, x, y + 1.044, depth, bay - 0.14, 0.068, 0.078)
        if (seed % 2 === 0) boxOfFlowers(x, y + 1.068, bay * 0.51)
      }
    }
  }
}
const iron = 0x373230

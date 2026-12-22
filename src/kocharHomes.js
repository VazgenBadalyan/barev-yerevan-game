import { easternFace } from './eastHomes.js'
export const kocharFace = easternFace
export const kocharStreet = (en) =>
  /^(?:(?:Yervand Kochar|Nar-Dos|Zavaryan|Rostom|Simon Vratsyan|Kajaznuni|Agatangeghos|Grigor Chubaryan|Kristapor|Tolstoy) Street(?: \d+(?:st|nd|rd|th) lane)?|(?:Movses )?Khorenatsi Street \d+(?:st|nd|rd|th) (?:lane|deadlock))$/i.test(
    en,
  )
const details = new Map()
function row(style, wall, spacing, ids) {
  for (const id of ids) details.set(id, { style, wall, spacing })
}
// From the paired slabs on the north side of the curve to the point
// blocks above Tolstoy and the lower courtyards towards Tigran Mets.
row('kochar', 0xd0ad92, 3.37, [31651601, 31832726])
row('cliff', 0xc09177, 3.46, [49455701, 31832724])
row('kochar', 0xbb8163, 3.81, [31822897])
row('kochar', 0xd6b594, 3.48, [31822900, 32390017])
row('cliff', 0xc2977a, 3.53, [31822901, 31822902])
row('kochar', 0xc6a08f, 3.76, [49455700, 49455699, 49455696])
row('cliff', 0xaa9986, 3.33, [49455697, 49455698, 257620773])
row('parkBay', 0xb88369, 3.52, [31852713])
row('loggia', 0xddba93, 3.83, [466450961])
// Kajaznuni, Vratsyan, Zavaryan and Rostom.
row('kochar', 0xd2a482, 3.42, [31822895, 31822904, 33046282, 31868899])
row('rose', 0xc68b65, 3.52, [31822896, 31852593, 33073771, 31822898, 31822899])
row('cliff', 0xb79b86, 3.34, [33073804, 49449978, 32389043, 32389044, 32390740])
row('kochar', 0xb08c78, 3.76, [32853607, 33046284])
row('offWhite', 0xe2be99, 3.77, [229226696])
// Nar-Dos and the lanes leading towards Kristapor.
row('veranda', 0xb98969, 3.48, [32389037, 33046285, 33073775, 32389054])
row('kochar', 0xb69482, 3.54, [32389041, 33073773, 33073774])
row('corbel', 0xcb947b, 3.41, [32389039, 520020797, 375608015])
row('basalt', 0x956f5b, 3.62, [82072429, 173301306, 173301317])
row('cliff', 0xcf9e85, 3.81, [564962105])
export function kocharHouse(id, p, h) {
  if (!kocharStreet(p.en)) return null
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

// Shallow bowed loggias cast a continuous shadow down each stack.
// Some have been glazed in at different times. Others have original
// railings, flower trays, a blind or an air conditioner on the return.
export function kocharFront(q, w, h, stores, t) {
  const { strip, block, panel, sash, door, canopy, boxOfFlowers } = t
  const levels = Math.min(q.floors, Math.max(1, Math.floor(h / 2.63)))
  const step = h / levels,
    b = w / q.bays,
    light = 0xdac5aa,
    dark = 0x393737
  strip(0x74685f, h - 0.09, 0.18, 0.58)
  strip(light, h - 0.274, 0.164, 0.452)
  strip(q.wall, step - 0.14, 0.211, 0.481)
  for (let i = 0; i < q.bays; i++) {
    const x = b * (i + 0.5 - q.bays / 2),
      hall = q.primary && i === q.doorBay
    const seed = q.id + 11 * i
    const foot = q.grade(x)
    if (!stores(x, b * 0.485)) {
      if (hall) {
        door(x, Math.min(1.86, b * 0.61), Math.min(2.44, step - 0.38), 0x49362b, 0.212, foot)
        canopy(x, step - 0.33, b * 0.89, 0x72685e, 1.23)
      } else {
        sash(x, foot + 0.75, step - 0.476, b * 0.593, light, seed)
        block(0x9b745e, x, foot + 0.636, 0.183, b * 0.694, 0.134, 0.412)
      }
    }
    const loggia = !hall && b >= 2.87 && ((i + q.id) % 5 < 2 || q.bays < 4)
    if (hall) panel(0x70635c, x, step, h - 0.35, 0.032, b * 0.68)
    for (let k = 1; k < levels; k++) {
      const y = step * k,
        s = seed + 37 * k
      if (!loggia) {
        sash(x, y + 0.764, y + step - 0.48, b * (hall ? 0.442 : 0.517), s % 5 ? light : dark, s)
        if (!hall && s % 7 === 2) {
          block(0xe5e0cd, x + b * 0.331, y + 0.49, 0.23, 0.596, 0.422, 0.369)
          block(0x695f56, x + b * 0.331, y + 0.493, 0.419, 0.418, 0.24, 0.027)
        }
        continue
      }
      const tint = [0x884b33, 0xb79b83, 0xe5ded1, 0x696866][s % 4]
      const closed = s % 7 < 3
      panel(0x59473c, x, y + 0.057, y + step - 0.052, 0.042, b - 0.061)
      sash(x, y + 0.204, y + step - 0.288, b * 0.63, dark, s)
      block(light, x, y + 0.023, 0.42, b - 0.05, 0.162, 0.962)
      block(q.wall, x - 0.481 * b, y + step * 0.5, 0.49, 0.153, step, 0.98)
      for (let j = -2; j <= 2; j++) {
        const depth = 1.216 - 0.079 * j * j,
          u = x + j * b * 0.192
        block(q.wall, u, y + 0.48, depth - 0.121, 0.207 * b, 0.918, 0.267)
        block(light, u, y + 0.953, depth, 0.206 * b, 0.094, 0.121)
        if (closed) {
          panel(0xbabcbc, u, y + 1.001, y + step - 0.058, depth - 0.026, 0.199 * b, 6 + (s % 6))
          block(tint, u - b * 0.089, y + step * 0.5 + 0.426, depth + 0.02, 0.064, step - 0.96, 0.097)
        } else block(dark, u, y + 1.061, depth - 0.018, 0.204 * b, 0.043, 0.07)
      }
      if (!closed && s % 5 === 1) boxOfFlowers(x, y + 1.048, b * 0.51)
    }
  }
}

import { easternFace as museumFace } from './eastHomes.js'
export { museumFace }
export const museumStreet = (en) =>
  /^(?:(?:Tamanyan|Moskovyan|Avetik Isahakyan|Gevorg Qochar|Koryun|Raphael Lemkin|Isaac Alikhanian|Sarmen|Zarobyan|Derenik Demirchyan|Antarayin|Verin Antarayin|Gr\. Harutyunyan|Silva Kaputikyan) Street(?: (?:1st lane|deadlock))?|Aram Street lane)$/i.test(
    en,
  )
const rows = new Map()
function set(style, wall, spacing, ids) {
  for (const id of ids) rows.set(id, { style, wall, spacing })
}
// Two facing wings, the recessed portico at No 3 and the return onto
// Isahakyan. The special portico has its own upper wall in frontages.js.
set('cascade', 0xd59c7f, 3.84, [33230616, 33075062, 33075064, 217848037])
set('veranda', 0xd9ae8a, 3.55, [217848033, 217850616, 512846992, 49773089, 217856362, 1394017927])
set(
  'rose',
  0xd49e81,
  3.26,
  [33075066, 217848038, 217850622, 217838524, 32848406, 217836307, 217839596, 217839595],
)
set('basalt', 0x926d5a, 3.52, [168053380, 49840581, 1077989611, 49840580, 424035777])
set('institution', 0xe2c09b, 3.52, [133000076, 133008194, 31869252, 57880952, 49734480, 32851967])
// The two approaches to the Tumanyan museum, the buildings facing
// the fan of parks north of the Opera and the curve back to Khanjyan.
set(
  'loggia',
  0xdba789,
  3.616,
  [82681405, 223145471, 119476972, 217850621, 217850619, 217848035, 33169074, 473048623, 473048626],
)
set('screens', 0xc2ab97, 3.57, [119476956, 1013678619, 82550789, 168053386, 49770038])
set('rose', 0xbb8970, 3.112, [49770047, 49770046, 476292788, 49734487, 32805815])
set('officeCourt', 0xdec0a8, 3.57, [133085781, 49734479, 32805747, 137377151])
// Koryun from Mashtots to Heratsi. Entrances still follow each wall.
set(
  'corbel',
  0xc58f71,
  3.465,
  [217838523, 217838522, 98621077, 217836434, 217836306, 217836305, 217836310, 218222198, 173938868],
)
set('institution', 0xd2a685, 3.56, [56071052, 168360079, 1554294598, 168367917, 132952131, 98621061])
set('offWhite', 0xdbbeaa, 3.746, [56071061, 98621062, 217836433, 32848411, 217839602, 827842611])
set('parkBay', 0xbc8b74, 3.61, [463798169, 463798166, 184428591, 223182203])
// Demirchyan rises towards Parliament, then the residential lanes.
set(
  'veranda',
  0xc89d82,
  3.461,
  [49735106, 49735123, 49773084, 49773085, 82681437, 217630858, 476065676, 476065678],
)
set(
  'loggia',
  0xb98a75,
  3.427,
  [49735125, 82681403, 82683501, 82683516, 223145466, 471184225, 476065674, 476065675],
)
set(
  'courtyard',
  0xb18162,
  3.276,
  [
    326693266, 457736523, 464565689, 503513249, 542153954, 542153956, 542153957, 542153958, 542153959,
    542153962, 84790690, 84790702, 98621076, 168053401, 168360062, 168360063, 168360067, 846964620,
  ],
)
set(
  'bayTower',
  0xe6c6a7,
  3.63,
  [82681488, 542146079, 455459080, 455466590, 168360053, 455660638, 1006476827, 375592271],
)
set(
  'terraces',
  0xd4aa8b,
  3.84,
  [
    461586407, 461586932, 461587318, 461588003, 461588548, 461588771, 461588930, 463868261, 463868289,
    615449954, 763585661, 381615241,
  ],
)
export function museumHouse(id, p, h) {
  if (!museumStreet(p.en) && id !== 33075064) return null
  const row = rows.get(id),
    floors = p.floors || Math.max(1, Math.round(h / 3.44))
  let style = row?.style
  if (!style) {
    if (/garage|service|industrial|warehouse/.test(p.use)) style = 'workshop'
    else if (/school|office|university|government/.test(p.use)) style = 'officeCourt'
    else if (/commercial|retail|kiosk|restaurant/.test(p.use)) style = floors < 2 ? 'kiosk' : 'studio'
    else if (floors <= 2 || /detached|house/.test(p.use)) style = 'courtyard'
    else if (floors > 7) style = id % 2 ? 'offWhite' : 'bayTower'
    else style = ['terraces', 'corbel', 'rose', 'veranda'][id % 4]
  }
  return {
    style,
    id,
    wall: row?.wall ?? [0xbd886d, 0xca997e, 0xdba38d, 0xbb947f, 0x997769, 0xdcc7ae][id % 6],
    spacing: row?.spacing ?? 3.45,
    floors,
    pin: p.pin ? (p.sign === 1 ? p.pin / 100 : 1 - p.pin / 100) : null,
  }
}
// Existing shop awnings, café furniture and arcades occupy the ground
// floor. The apartment balconies project above them on the long walls.
export function cascadeFace(q, w, h, stores, t) {
  const { strip, block, sash, door, boxOfFlowers } = t
  const n = q.bays,
    bay = w / n,
    dy = (h - 4.016) / (q.floors - 1),
    trim = 0xf0d1a6
  const street = (w > 57 && w < 85) || q.primary
  strip(trim, h - 0.119, 0.232, 0.713)
  strip(0x966345, h - 0.471, 0.204, 0.48)
  strip(trim, 4.017, 0.221, 0.56)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * bay
    if (!street && !stores(x, bay * 0.47)) {
      if (i === q.doorBay) door(x, Math.min(1.86, bay * 0.57), 2.853, 0x604432, 0.158, q.grade(x))
      else sash(x, 1.062, 3.472, bay * 0.552, trim, i)
    }
    for (let j = 1; j < q.floors; j++) {
      const y = 4.016 + (j - 1) * dy,
        k = q.id + i + j * 29
      const balcony = street && i > 0 && i < n - 1 && ((i + 1) % 4 < 2 || i === Math.floor(n / 2))
      sash(x, y + (balcony ? 0.23 : 0.778), y + dy - 0.731, Math.min(2.143, bay * 0.532), trim, k)
      if (balcony) {
        const d = k % 7 === 0 ? 1.211 : 0.91
        block(trim, x, y + 0.053, d * 0.47, bay - 0.064, 0.183, d + 0.294)
        block(0x3e3833, x, y + 1.12, d, bay - 0.119, 0.078, 0.081)
        for (let m = -5; m <= 5; m++) block(0x55423a, x + bay * 0.086 * m, y + 0.659, d, 0.038, 0.913, 0.053)
        if (k % 4 === 0) boxOfFlowers(x, y + 1.146, bay * 0.535)
      } else block(trim, x, y + dy - 0.621, 0.133, bay * 0.617, 0.122, 0.312)
      if (k % 7 === 4 && bay > 3.165) {
        block(0xe9dfd2, x - bay * 0.383, y + 0.972, 0.194, 0.557, 0.409, 0.332)
        for (let k = 0; k < 4; k++)
          block(0x807670, x - bay * 0.382, y + 0.872 + k * 0.059, 0.375, 0.374, 0.023, 0.027)
      }
    }
  }
}

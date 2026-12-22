import { gardenSide } from './tamanyanGarden.js'
// The order of walls is the footprint winding in kentron.json. Read rows
// from left to right when standing outside. Preserve party walls, the arcade
// on 3 and the stepped corner of the museum instead of fitting windows there.
// o sash, f planter, b iron gallery, s stone balusters, v glazed veranda,
// d entrance, p pilaster, - blank. A tall north return starts above the roof.
export const tamanyanHomes = new Map([
  [
    33230616,
    {
      wall: 0xdba984,
      floors: 4,
      faces: {
        0: 'ooboo',
        1: 'ovodobo',
        2: 'ovboofdfoobvo',
        4: 'soboofboobfoobobs',
        5: 'sbofboodoobfos',
      },
      cafes: [4],
      front: 4,
    },
  ],
  [
    33075062,
    {
      wall: 0xd7a17c,
      floors: 5,
      faces: {
        0: 'bo',
        2: 'ovodovo',
        4: 'fvo',
        9: 'obovodb',
        10: 'sfoos',
        11: 'sboofobofs',
        13: 'oo',
        14: 'sbofobofbboofobos',
      },
      cafes: [14],
      front: 14,
    },
  ],
  [
    217848033,
    {
      wall: 0xc88f69,
      floors: 8,
      faces: {
        0: 'ooobdoo',
        1: 'boob',
        2: 'ooo',
        3: 'ovo',
        5: 'fo',
      },
      cafes: [1],
      front: 1,
      tower: 2,
      above: 4,
    },
  ],
  [
    217850616,
    {
      wall: 0xd09b73,
      floors: 9,
      faces: {
        0: 'obdo',
        1: 'vobo',
        2: 'ooo',
        3: 'boob',
      },
      cafes: [3],
      front: 3,
      tower: 2,
      above: 5,
    },
  ],
  [
    512846992,
    {
      wall: 0xd9ac82,
      floors: 6,
      faces: {
        1: 'ofbobobs',
        2: '-',
        3: 'sbo',
        4: 'ofdo',
        5: 'ovb',
        7: 'ofvodofvo',
      },
      cafes: [1],
      front: 1,
    },
  ],
  [
    49773089,
    {
      wall: 0xb17a64,
      floors: 4,
      faces: {
        0: 'sbfodobfs',
        2: 'ovofovfo',
        3: 'oobo',
      },
      front: 0,
    },
  ],
  [
    33075066,
    {
      wall: 0xb77961,
      floors: 2,
      faces: {
        0: 'ofodboo',
        1: 'ofdo',
        2: 'obofofo',
      },
      front: 0,
    },
  ],
  // The long east return has no street label in the extract.
  [
    33075064,
    {
      wall: 0xd5a17a,
      floors: 5,
      faces: {
        0: 'soos',
        2: 'ovoodobvofoovodovboovbo',
        3: 'obofdo',
        4: 'obbo',
        6: 'sboofobobfooboobofobs',
        8: 's',
      },
      cafes: [6, 8],
      front: 6,
    },
  ],
  [
    217848038,
    {
      wall: 0xe0b490,
      floors: 4,
      faces: {
        0: 'sboodo',
        1: 'oof',
        3: 'ovodvoo',
        5: 'sffobdobos',
      },
      front: 5,
    },
  ],
])

export function tamanyanFace(id, k) {
  const plan = tamanyanHomes.get(id)
  const row = plan?.faces[k]
  if (!row) return null
  return {
    ...plan,
    id,
    edge: k,
    row,
    style: 'tamanyan',
    prospect: true,
    primary: plan.front === k,
    bays: row.length,
    residential: true,
    cafe: plan.cafes?.includes(k),
    high: k === plan.tower,
    museum: id === 33075064 && k === 8,
  }
}

export function apartmentFront(q, w, h, stores, t) {
  if (gardenSide(q, w, h, t)) return
  const { block, strip, sash, boxOfFlowers, frieze, door, pier, balcony, panel, bar, arch } = t
  const step = (h - 4.04) / (q.floors - 1)
  const bay = w / q.bays
  const trim = q.tower != null ? 0xd4a683 : 0xe4bd97
  const base = q.high ? q.above : 1
  if (q.row === '-') return
  if (q.primary || q.high || q.museum) frieze(trim)
  else strip(trim, h - 0.18, 0.22, 0.53)
  if (!q.high) strip(trim, 4.008, 0.189, 0.56)
  if (q.primary) {
    for (const s of [-1, 1]) {
      pier(trim, s * (w / 2 - 0.32), 4.07, h - 0.58, 0.47, false)
      block(0x80675c, s * (w / 2 - 0.14), h / 2, 0.277, 0.088, h, 0.102)
    }
  }
  for (let i = 0; i < q.bays; i++) {
    const x = (i + 0.5) * bay - w / 2
    const mark = q.row[i]
    if (!q.high && !q.museum && !q.cafe && !stores(x, bay * 0.47)) {
      if (mark === 'd') {
        const paint = q.id === 33075062 ? 0x235e59 : q.id === 33230616 ? 0x733428 : 0x453733
        arch(x, 0.2, 2.55, 1.03, 0.784, trim, 9)
        door(x, 1.77, 2.577, paint, 0.225, q.grade(x))
        block(paint, x, 2.84, 0.502, 2.56, 0.13, 1.12)
        for (const s of [-1, 1]) bar(0x392b25, x + s * 0.81, 2.395, x + s * 1.19, 2.803, 0.408, 0.054)
        block(0x3d3b3b, x + 1.279, 1.417, 0.179, 0.214, 0.388, 0.147)
        for (let j = 0; j < 4; j++) block(0xd5ba87, x + 1.27, 1.3 + j * 0.058, 0.261, 0.134, 0.022, 0.031)
      } else if (q.primary && bay > 3.3) arch(x, 0.561, 2.55, 1.12, 0.89, trim, 9)
      else sash(x, 0.937, 3.125, Math.min(bay * 0.52, 1.81), trim, i)
    }
    for (let j = base; j < q.floors; j++) {
      const y = 4.04 + (j - 1) * step
      const seed = q.id + 19 * j + i * 31
      const rail = 'bsv'.includes(mark) || (!q.high && mark === 'd' && j > 1)
      const width = q.high ? 1.39 : Math.min(rail ? 2.04 : 1.575, bay * 0.513)
      const wood = seed % 4 === 1 ? 0x62473b : 0xece2ce
      const head = y + step - (j === q.floors - 1 ? 0.894 : 0.587)
      sash(x, y + (rail ? 0.189 : 0.718), head, width, trim, seed, 6 + (seed % 6), wood)
      if (rail) {
        const span = Math.min(bay - 0.15, mark === 's' ? 4.18 : 3.08)
        if (mark === 'v' && j % 3 !== 0) {
          block(trim, x, y + 0.076, 0.477, span, 0.184, 1.08)
          block(wood, x, y + 0.489, 0.96, span, 0.839, 0.128)
          panel(0xbbc9c7, x, y + 0.807, head, 1.01, span, seed % 2 ? 7 : 10)
          for (let m = -2; m <= 2; m++)
            block(wood, x + m * span * 0.244, (y + 0.79 + head) / 2, 1.058, 0.066, head - y - 0.74, 0.09)
          block(wood, x, head, 1.014, span, 0.142, 0.151)
          for (const s of [-1, 1])
            block(wood, x + s * (span * 0.5 - 0.039), (y + head) / 2, 0.54, 0.095, head - y, 1.04)
        } else balcony(x, y + 0.074, span, trim, mark === 's' ? 1.165 : 0.91, mark === 's')
      } else if (mark === 'f' && seed % 3) boxOfFlowers(x, y + 0.778, width * 0.915)
      if (!q.high && bay > 3.31 && seed % 8 === 3) {
        block(0xe1d9cb, x + bay * 0.376, y + 1.059, 0.229, 0.608, 0.461, 0.39)
        for (let m = -2; m <= 2; m++)
          block(0x615956, x + bay * 0.376, y + 1.059 + m * 0.064, 0.436, 0.428, 0.024, 0.019)
      }
    }
  }
}

export const yardPlanting = [
  [57, 134, 12, 1],
  [67, 138, 11, 4],
  [78, 130, 13, 0],
  [91, 131, 11, 1],
  [66, 160, 12, 0],
  [55, 166, 9, 4],
  [72, 153, 10, 1],
  [58, 152, 11, 0],
  [-60, 138, 10, 0],
  [-57, 159, 11, 1],
  [-66, 151, 11, 4],
]
export const gardenPlanting = [
  ...yardPlanting,
  ...[-1, 1].flatMap((s) => [
    [s * 15.53, 22, 10, 0],
    [s * 15.53, 63, 10, 4],
    [s * 15.53, 84, 9, 1],
    [s * 15.53, 124, 16, 2],
    [s * 15.53, 141, 14, 2],
    [s * 15.53, 164, 12, 1],
  ]),
]

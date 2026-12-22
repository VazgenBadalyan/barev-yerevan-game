import { buildingEight, ysuFront, annex, serviceWing, clinicYard } from './ysuFront.js'
import { gardenWall, kitchen } from './greenGarden.js'
import { danceFront, school } from './campusFronts.js'
import { chemist, clinic, pickup, streetPharmacy, glassShop, clinicWall } from './abovyanPark.js'
import { serviceId, serviceWall } from './moskovyanCourts.js'
import { yardStoreId, storeWall } from './saryanStores.js'
import { washId, washFace } from './saryanWash.js'
import { foldedHouse, highYard } from './sarianCourts.js'
import { ringoWall } from './ringo.js'
// Inferred sides of the seven main streets. Wall indices follow each OSM
// ring. Read each row left to right looking at that wall from outside.
// A row after / replaces the row below it, then repeats to the eaves.
// . solid, w casement, s stair, g enclosed balcony, o open balcony,
// p shop glass, r shutter, v louvre, h high light, c tall paired lights.
// Never dispatch over a passage, mapped shop, or a studied elevation.
import { band, ledge, row, sides } from './amiryanStone.js'

const plans = new Map([
  // Abovyan. The stepped bays at 4 turn around a lower adjoining roof.
  [
    475880209,
    [
      9,
      0xd9ad87,
      0xefe1cb,
      {
        0: 'w',
        1: 'p/g',
        2: 'p/w',
        3: 's',
        4: 's',
        5: 's',
        6: 's',
        8: 'ww',
        10: 'sw',
        12: '../../../../../wg',
        14: '.',
        15: 'g',
        16: '.',
        17: 'o',
        18: '.',
        19: 'g',
        20: 'w',
        21: 's',
        22: 'ww',
      },
    ],
  ],
  [32804198, [8, 0xdfc4a3, 0xf4e3c8, { 2: 'whshww/wgsoow' }]], // 5
  [827832146, [1, 0x8a6752, 0x554239, { 0: 'rhv', 2: '.', 3: 'v', 4: 'pp' }]], // 29/1
  [995267350, [2, 0x9c7457, 0x64726e, { 3: 'rh./wog' }]], // 29/4
  [894380656, [1, 0xb67264, 0x853e39, { 2: 'hvr' }]], // 33/2
  [1381118271, [5, 0x9c7257, 0xd5b290, { 1: 'whs./ggsw' }]], // 38/6
  [217836316, [3, 0xa4866a, 0x5e5960, { 3: '.' }]], // 40, blind party wall
  [827842618, [3, 0xce9f78, 0x884a38, { 3: 'w.....' }]], // 42A, last five bays touch a neighbour
  // 54/3. Only the last quarter clears the neighbouring low building
  // at the bottom. The long row of loggias starts above the roof.
  [
    424304088,
    [6, 0x9d8670, 0xe1caa8, { 0: '.........whs/.........wws/.........wws/wggwswowggws', 1: 'wh./wgs' }],
  ],

  // Aram 54. Match the rear wing's service windows and grey stone base.
  [82550810, [4, 0x9d8374, 0x73695e, { 3: 'hhswh/ccscc', 5: '.', 9: 'hh/wc' }]],
  // Moskovyan
  [137377151, [3, 0xbe9571, 0xecd1b0, { 4: 'wwsww' }]], // 9, raised basement
  [
    49770047,
    [
      3,
      0xd6b686,
      0x945343,
      { 0: 'hwwsw/gowsw', 3: 'wws./ogsw', 4: 'hw', 5: 'rhwwh/wgoog', 6: 'wwhh/owgw', 7: 's' },
    ],
  ], // 24
  [82681405, [4, 0xa2796e, 0x77433e, { 3: 'h' }]], // 38
  // Pushkin 38/18. Short end of the small office in the court.
  [1059068105, [2, 0xb8927c, 0xe7ddc8, { 1: 'hc/cc' }]],
  // Saryan, including the doglegs at the back of the small plots.
  [
    492137875,
    [
      2,
      0xbe8862,
      0x714037,
      { 0: 'w', 1: 'h', 4: '.', 6: '.', 7: '.', 8: 's', 9: 'hw/ow', 10: 'v/w', 11: 'wr/gg', 13: 'ww/ow' },
    ],
  ], // 3/1
  [965341049, [2, 0xb38474, 0x914032, { 2: '.', 3: 'rw/og' }]], // 4/1
  [
    965339309,
    [2, 0x9b7862, 0x68706b, { 0: 'h', 1: 'w/g', 9: 'v/h', 10: 'r/o', 12: 'whw/gwo' }],
  ], // 4/6


  // Tumanyan. Keep the two wall openings of 11A for the passage renderer.
  [379811843, [2, 0xa88263, 0x644f49, { 0: 'hwv./wog.', 2: '.../wgw' }]], // 9/6
  [1015155514, [1, 0x806759, 0x57524c, { 2: 'v', 4: 'h', 5: 'v', 6: '.', 7: 'hh', 9: 'rv' }]], // 9/10
  [217810438, [10, 0xcc9e80, 0xe9c8a7, { 1: 'whswhw/ogswgw', 2: 'whshw/wosgg' }]], // 11A
  [167997249, [5, 0xbaa289, 0x6e5755, { 0: 'whs./ogsw', 2: 'h/w', 3: 'ww/og' }]], // 27A
  [32804178, [6, 0xbf906f, 0xe2bc8b, { 4: '............/wggwswwswoow' }]], // 32/1, continuous lower roof
  [82681458, [4, 0x955f4e, 0x635650, { 1: 's', 2: 'wwr/wog', 3: '.', 4: 'hwsh/ogsw' }]], // 33A
  [173656560, [3, 0xb18567, 0x844537, { 1: 'hrww/wogw', 3: 'hwsww/ggswo' }]], // 34/1
  [492137874, [2, 0xc18f64, 0x644440, { 2: 'wrhh/wggo' }]], // 35G
  [412858071, [3, 0x9e7456, 0x585353, { 3: 'hwwshw/gowsww' }]], // 35/11
])

export function returnStudy(b, k) {
  if (b.passageWalls?.has(k)) return
  if (b.id === buildingEight && (k === 2 || (k >= 4 && k <= 14))) return ysuFront
  if ((b.id === annex && [2, 6, 8].includes(k)) || (b.id === serviceWing && k === 3)) return clinicYard
  if (b.id === school && [3, 5, 6, 7, 8].includes(k)) return danceFront
  if (b.id === kitchen && k >= 2 && k <= 6 && k !== 3) return gardenWall
  if (b.id === clinic && k === 2) return clinicWall
  if (b.id === chemist && (k === 0 || k === 2)) return streetPharmacy
  if (b.id === pickup && (k === 1 || k === 2)) return glassShop
  if (b.id === serviceId && (k === 1 || k === 3 || k === 4)) return serviceWall
  if (b.id === yardStoreId && (k === 0 || k === 2)) return storeWall
  if (b.id === washId && k !== 5 && k !== 7) return washFace
  if (b.id === 965339309 && (k === 4 || k === 7)) return foldedHouse
  if (b.id === 965341049 && k === 1) return highYard
  if (b.id === 1344566106 && (k === 0 || k === 5)) return ringoWall
  if (plans.get(b.id)?.[3][k]) return render
}

const shadow = 0x51433f,
  iron = 0x403c3b,
  cream = 0xe0d5be
function service(f, x, y, w, trim, vent) {
  const width = vent ? Math.min(1.16, w * 0.63) : Math.min(w - 0.32, 3.23)
  const top = y + (vent ? 2.37 : 2.58),
    low = y + (vent ? 1.91 : 0.02)
  f.panel(x, low - 0.06, top + 0.07, 0.07, width + 0.137, shadow, 21)
  f.panel(x, low, top, 0.088, width, vent ? 0x373532 : trim, 25)
  const n = vent ? 4 : 8
  for (let i = 1; i < n; i++)
    band(f, x, low + ((top - low) * i) / n, 0.108, width, vent ? 0.035 : 0.024, vent ? 0x988a7a : iron)
  if (!vent) {
    ledge(f, x, top + 0.096, 0.315, width + 0.14, 0.104, 0.301, trim)
    band(f, x, y + 0.403, 0.124, 0.31, 0.06, iron)
  }
}

function balcony(f, x, y, w, h, trim, seed, closed) {
  const span = w - 0.22,
    depth = closed ? 0.548 : 0.638
  f.panel(x, y, y + h - 0.1, 0.071, span, shadow, 21)
  ledge(f, x, y + 0.068, depth, span, 0.136, depth - 0.042, trim)
  if (closed) {
    // Two narrow cheeks and a continuous fascia close the extension at
    // oblique angles. Some owners have replaced the old timber frames.
    const frame = seed % 4 === 2 ? 0x714d39 : cream
    for (const dir of sides) {
      const u = x + (dir * span) / 2
      const cheek = [
        [u, y + 0.131, 0.063],
        [u, y + 0.131, depth],
        [u, y + h - 0.1, depth],
        [u, y + h - 0.1, 0.063],
      ]
      f.quad(dir < 0 ? cheek : cheek.reverse(), 25, trim)
    }
    f.panel(x, y + 0.125, y + h - 0.102, depth, span, frame, 25)
    f.panel(x, y + 0.735, y + h - 0.22, depth + 0.016, span - 0.133, 0xa0acaf, 6 + (seed % 6))
    for (const dir of sides)
      band(f, x + (dir * span) / 6, y + h * 0.5 + 0.255, depth + 0.036, 0.056, h - 0.94, frame)
    band(f, x, y + h - 0.634, depth + 0.041, span - 0.085, 0.043, frame)
    band(f, x, y + 0.436, depth + 0.022, span, 0.573, seed % 5 ? trim : 0x989691)
  } else {
    f.panel(x, y + 0.11, y + h - 0.35, 0.092, span * 0.763, 0x9faaaa, 6 + (seed % 6))
    band(f, x - 0.103, y + h * 0.5, 0.12, 0.061, h - 0.26, cream)
    for (const height of [0.261, 1.031]) band(f, x, y + height, depth, span, 0.055, iron)
    row(7, span * 0.958, (u) => band(f, u, y + 0.634, depth - 0.012, 0.037, 0.796, iron), x)
    for (const dir of sides) {
      const u = x + dir * (span / 2 - 0.034)
      ledge(f, u, y + 1.026, depth, 0.05, 0.052, depth - 0.041, iron)
    }
    if (seed % 3 === 1) {
      band(f, x - 0.19, y + 0.999, depth + 0.013, span * 0.36, 0.205, 0x934f3f)
      band(f, x - 0.19, y + 1.151, depth + 0.022, span * 0.39, 0.135, 0x566638)
    }
  }
}
function render(b, k, f, w, h, grade, busy) {
  const [floors, stone, trim, sidesByIndex] = plans.get(b.id)
  const rows = sidesByIndex[k].split('/')
  const raised = b.id === 137377151
  const turn = b.id === 475880209 && k >= 3 && k <= 6
  const start = raised ? 1.462 : 0
  const step = (h - 0.247 - start) / floors
  const bottom = Math.min(grade(-w / 2), grade(w / 2)) - 0.23
  f.panel(0, bottom, h, 0.032, w, stone, floors === 1 ? 25 : 1, 0.92)
  f.panel(0, bottom, raised ? start : 0.391, 0.049, w, 0x766359, 22, 0.89)
  if (rows.length === 1 && !/[^.]/.test(rows[0])) return
  ledge(f, 0, h - 0.126, 0.236, w, 0.219, 0.225, trim)
  if (raised) for (const y of [1.485, 4.78, 11.732]) band(f, 0, y, 0.182, w, 0.136, trim)
  for (let j = 0; j < floors; j++) {
    const pattern = rows[Math.min(j, rows.length - 1)],
      span = w / pattern.length
    const y = start + j * step
    row(pattern.length, w, (x, i) => {
      const type = pattern[i],
        seed = i + 2 * j + k
      if (type === '.' || (!j && busy(x, span * 0.464))) return
      if (type === 'v' || type === 'r') return service(f, x, grade(x), span, trim, type === 'v')
      if (j > 0 && (type === 'o' || type === 'g'))
        return balcony(f, x, y, span, step, trim, seed, type === 'g')
      const store = type === 'p',
        stairs = type === 's',
        pair = type === 'c'
      const width = turn
        ? span - 0.215
        : store
          ? span - 0.261
          : Math.min(span * 0.735, stairs ? 1.068 : pair ? 2.154 : 1.651)
      const low = store ? grade(x) + 0.223 : y + step * (stairs ? 0.106 : type === 'h' ? 0.582 : 0.234)
      const top = store ? y + Math.min(3.06, step - 0.203) : y + step * (stairs ? 0.943 : 0.847)
      const paint = stairs ? trim : store ? iron : seed % 4 === 0 ? 0x785443 : cream
      f.panel(x, low - 0.075, top + 0.094, 0.066, width + 0.163, shadow, 21)
      f.panel(
        x,
        low,
        top,
        0.093,
        width,
        store ? 0xf1dfc9 : 0xa2afbc,
        store ? 12 + (seed % 6) : 6 + (seed % 6),
        stairs ? 0.71 : store ? 0.84 : 0.94,
      )
      if (pair || store) {
        for (const sign of sides)
          band(f, x + sign * width * 0.1667, (low + top) * 0.5, 0.126, 0.059, top - low, paint)
        band(f, x, top - 0.39, 0.132, width, 0.061, paint)
      } else band(f, x, (low + top) * 0.5, 0.134, 0.067, top - low, paint)
      band(f, x, low - 0.029, 0.159, width + 0.196, 0.093, trim)
      if (raised && !j) f.panel(x, 0.33, 1.081, 0.077, width * 0.712, 0x8b9395, 7)
      if (store) ledge(f, x, top + 0.081, 0.545, span - 0.05, 0.126, 0.514, trim)
    })
  }
}

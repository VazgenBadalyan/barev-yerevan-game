import { frame } from './sites.js'
// Frontage centre, angle, height and viewpoint in the street extract's
// local metre grid. Height includes parapets, signs and roof structures.
export const addresses = [
  [
    'arena',
    1305738186,
    'Tashir Arena',
    'Տաշիր Արենա',
    -475.15,
    1483.65,
    -0.535,
    26.4,
    'Yerevan Circus|Agatangeghos 1|Կրկես',
    -458.84,
    1511.18,
    0.31,
  ],
  [
    'press',
    476282993,
    'Press House',
    'Մամուլի շենք',
    -635.4,
    1634.65,
    -1.11,
    50.4,
    'Press Building|Arshakuniats Avenue 4',
    -594.99,
    1690.44,
    0.318,
  ],
  [
    'arc',
    476282992,
    'Arshakuniats 2',
    'Արշակունյաց 2',
    -594.65,
    1576.5,
    -1.47,
    15.5,
    'Arshakuniats Avenue 2',
    -571.96,
    1570.75,
    0.23,
  ],
  [
    'sas',
    461012212,
    'SAS Food Court',
    'ՍԱՍ Ֆուդ Կորտ',
    -783.7,
    2083.65,
    2,
    11.4,
    'Arshakuniats Avenue 11/1',
    -788.55,
    2072.63,
    0.23,
  ],
  [
    'petak',
    57880951,
    'Petak',
    'Փեթակ',
    -699.5,
    2496.15,
    1.8,
    9.3,
    'Arshakuniats Avenue 17Ա|Petak Trade Center',
    -727.74,
    2489.56,
    0.12,
  ],
  [
    'museum',
    374522005,
    'Komitas Museum',
    'Կոմիտասի թանգարան',
    -1082.8,
    2535.25,
    0.25,
    12.18,
    'Komitas Museum-Institute|Pantheon|Arshakuniats Avenue 28',
    -1090.65,
    2558.7,
    0.168,
  ],
  [
    'sofia',
    472112343,
    'Sofia Suite',
    'Սոֆիա Սուիթ',
    495.85,
    2019.5,
    2.9,
    20.65,
    'Nar-Dos Street 88|Sofia Suite Hotel',
    494.34,
    1992.06,
    0.3,
  ],
  [
    'maison',
    1192072234,
    'Maison Hotel',
    'Մեզոն',
    449.35,
    2174.4,
    1.27,
    10.74,
    'Aghyusagorcner Street 51|Maison Yerevan',
    435.12,
    2180.17,
    0.228,
  ],
  [
    'school',
    474455866,
    'School No. 39',
    'Թիվ 39 դպրոց',
    221.95,
    2493.65,
    1.29,
    8.35,
    'Tskhakhotagortsneri Street 1',
    208.15,
    2494.5,
    0.15,
  ],
]
const point = (x, z) => ({ x: -6000 + x, z: 3000 + z })
function view(x, z, u, v, pitch) {
  return { ...point(x, z), pitch, yaw: Math.atan2(u - x, z - v), visit: true }
}
export const frontage = (k) => {
  const [, , , , x, z, a] = addresses.find((q) => q[0] === k)
  return frame(x - 6000, z + 3000, a)
}
export const arena = frontage('arena'),
  museum = frontage('museum')
export const printHeights = new Map(addresses.map((a) => [a[1], a[7]]))
// Mapped octagonal basin south of the museum.
export const komitasPool = [
  [-1087.9, 2554.7],
  [-1086.7, 2556.5],
  [-1083.5, 2557],
  [-1081.8, 2555.5],
  [-1081.4, 2553.4],
  [-1082.5, 2551.4],
  [-1085.4, 2550.7],
  [-1087.2, 2551.7],
].map(([x, z]) => point(x, z))
const parkPath = [
  [-958, 2503],
  [-987, 2502],
  [-1004, 2500],
  [-1052, 2539],
  [-1075, 2559],
  [-1083, 2560],
].map(([x, z]) => point(x, z))
export const maisonFlight = { x: -1.28, width: 1.987, start: 0.85, n: 17, depth: 0.28, top: 3.261 }
export const printSteps = [
  [
    'maison',
    maisonFlight.width,
    maisonFlight.start,
    0,
    maisonFlight.top,
    maisonFlight.n,
    maisonFlight.depth,
    maisonFlight.x,
  ],
  ['arena', 8.34, 0.101, 0.0505, 0.1505, 4, 0.31],
  ['museum', 25.708, 0.7975, 0.1895, 0.3875, 9, 0.411],
  ['sas', 9.83, 0.06, 0.0595, 0.1435, 6, 0.302],
].map(([key, ...args]) => [...addresses.find((row) => row[0] === key).slice(4, 7), ...args])
export const ticketWindow = { ...arena.world(0, 1.45), yaw: arena.angle, pitch: 0.094, visit: true }
export const listeningPoint = { ...museum.world(0, 4.94), yaw: museum.angle, pitch: 0.112, visit: true }
export const byArena = (p) => Math.hypot(ticketWindow.x - p.x, ticketWindow.z - p.z) < 2.17
export const byMuseum = (p) => Math.hypot(listeningPoint.x - p.x, listeningPoint.z - p.z) < 3.3
export function forecourt(x, z) {
  return (
    (Math.abs(x + 793) < 14 && Math.abs(z - 2082) < 17) ||
    (Math.abs(x + 474) < 46 && Math.abs(z - 1477) < 22) ||
    (Math.abs(x + 1087) < 21 && Math.abs(z - 2548) < 20) ||
    (Math.abs(x + 630) < 21 && Math.abs(z - 1634) < 10) ||
    (Math.abs(x + 724) < 29 && Math.abs(z - 2495) < 10) ||
    (Math.abs(x - 442) < 9 && Math.abs(z - 2177) < 7)
  )
}
function visit(id, name, hy, look, aliases) {
  return { ...look, id, name, hy, aliases, walk: [look] }
}
export const arshak = []
for (let [key, id, name, hy, u, v, , h, names, x, z, pitch] of addresses) {
  const pos = view(x, z, u, v, pitch),
    q = visit(id, name, hy, pos, names.split('|'))
  if (key === 'arena') {
    Object.assign(q, { curb: pos, lookout: pos, tour: 'Walk to the arena', walk: [pos, ticketWindow] })
    arshak.push(q, {
      ...visit(null, 'Arena entrance', 'Մուտք', ticketWindow, []),
      curb: pos,
      walk: [pos, ticketWindow],
    })
  } else if (key === 'museum') {
    const curb = parkPath[0]
    const path = [...parkPath.slice(1), pos]
    Object.assign(q, { curb, lookout: pos, tour: 'Walk to the museum', walk: [...path, listeningPoint] })
    arshak.push(q, {
      ...visit(null, 'Komitas · 1912', 'Կոմիտաս', listeningPoint, ['Alagyaz']),
      curb,
      walk: q.walk,
    })
  } else arshak.push(q)
}
const residential = [
  [
    173300307,
    'Arshakuniats 22',
    'Արշակունյաց 22',
    -904.68,
    2262.06,
    -918.6,
    2258.35,
    0.12,
    'Arshakuniats Avenue 22',
  ],
  [
    173300318,
    'Arshakuniats 20',
    'Արշակունյաց 20',
    -886.01,
    2192.97,
    -905.6,
    2187.95,
    0.16,
    'Arshakuniats Avenue 20',
  ],
  [
    1003840527,
    'Arshakuniats 18/4Բ3',
    'Արշակունյաց 18/4Բ3',
    -1005.11,
    1925.15,
    -974.05,
    1941.4,
    0.45,
    'Arshakuniats Avenue 18/4Բ3',
  ],
  [
    512312481,
    'Arshakuniats 5/6',
    'Արշակունյաց 5/6',
    -579.21,
    1771.19,
    -562.95,
    1769.5,
    0.18,
    'Arshakuniats Avenue 5/6',
  ],
  [
    173300301,
    'Arshakuniats 9/5',
    'Արշակունյաց 9/5',
    -743.62,
    2000.23,
    -734.9,
    2004.65,
    0.05,
    'Arshakuniats Avenue 9/5',
  ],
  [271522048, 'Getari 4/8', 'Գետառի 4/8', -412.39, 1763.44, -397.9, 1749.9, 0.2, 'Getari Street 4/8'],
  [1047146249, 'Getari 10/1', 'Գետառի 10/1', -478.72, 1763.01, -481.7, 1772.95, 0.13, 'Getari Street 10/1'],
  [993985246, 'Getari 33/2', 'Գետառի 33/2', -346.18, 1883.43, -341.4, 1875.8, 0.04, 'Getari Street 33/2'],
  [
    220283501,
    'Arshakuniats I 1',
    'Արշակունյաց 1 նրբ. 1',
    -983.4,
    2106.56,
    -985.5,
    2132.25,
    0.22,
    'Arshakuniats Avenue 1st Lane 1',
  ],
  [
    375127156,
    'Arshakuniats I 3',
    'Արշակունյաց 1 նրբ. 3',
    -1028.31,
    2078.62,
    -1030.3,
    2103,
    0.18,
    'Arshakuniats Avenue 1st Lane 3',
  ],
  [791093765, 'Bryusov 28/2', 'Բրյուսովի 28/2', -967.88, 1916.31, -963, 1881.65, 0.45, 'Bryusov Street 28/2'],
  [474149220, 'Bryusov 26', 'Բրյուսովի 26', -933.55, 1884.68, -929.35, 1854.85, 0.21, 'Bryusov Street 26'],
  [220283477, 'Bryusov 1', 'Բրյուսովի 1', -1096.09, 1772.73, -1061.25, 1776.65, 0.45, 'Bryusov Street 1'],
  [
    738828847,
    'Arshakuniats II 42',
    'Արշակունյաց 2 նրբ. 42',
    -987.3,
    2314.04,
    -976.9,
    2314.55,
    0.13,
    'Arshakuniats Avenue 2nd lane 42',
  ],
  [
    990266207,
    'Arshakuniats II 38/11',
    'Արշակունյաց 2 նրբ. 38/11',
    -959.56,
    2344.91,
    -969.15,
    2345,
    0.12,
    'Arshakuniats Avenue 2nd lane 38/11',
  ],
  [
    986704274,
    'Aghyusagorcner 104/1',
    'Աղյուսագործների 104/1',
    504.38,
    2474.5,
    494.15,
    2471.55,
    0.13,
    'Aghyusagorcner Street 104/1',
  ],
  [
    987422331,
    'Aghyusagorcner 106/1',
    'Աղյուսագործների 106/1',
    521.96,
    2439.22,
    515.25,
    2446.55,
    0.12,
    'Aghyusagorcner Street 106/1',
  ],
  [
    569514450,
    'Aghyusagorcner 59',
    'Աղյուսագործների 59',
    445.95,
    2214.49,
    454.6,
    2212,
    0.05,
    'Aghyusagorcner Street 59',
  ],
  [
    788224362,
    'Aghyusagorcner 92',
    'Աղյուսագործների 92',
    507.61,
    2391.81,
    499.3,
    2395.8,
    0.04,
    'Aghyusagorcner Street 92',
  ],
  [
    525095252,
    'Gurzadyan 2',
    'Գուրզադյան 2',
    -88.16,
    2797.41,
    -110.45,
    2796.05,
    0.21,
    'Grigor and Sargis Gurzadyan Street 2',
  ],
  [
    793249429,
    'Gurzadyan 6/6',
    'Գուրզադյան 6/6',
    -104.62,
    2869.14,
    -115.45,
    2868.7,
    0.14,
    'Grigor and Sargis Gurzadyan Street 6/6',
  ],
  [686894464, 'Tsaturyan 36', 'Ծատուրյան 36', 347.22, 2438.58, 342.5, 2446.25, 0.05, 'Tsaturyan Street 36'],
  [
    474459460,
    'Tsaturyan 34/3',
    'Ծատուրյան 34/3',
    261.99,
    2444.96,
    259.45,
    2436.1,
    0.05,
    'Tsaturyan Street 34/3',
  ],
  [
    986704188,
    'Tskhakhotagortsneri 68',
    'Ծխախոտագործների 68',
    334.14,
    2726.59,
    329.2,
    2717.55,
    0.13,
    'Tskhakhotagortsneri Street 68',
  ],
  [
    986704201,
    'Tskhakhotagortsneri 45',
    'Ծխախոտագործների 45',
    369.61,
    2527.76,
    367.5,
    2517.85,
    0.13,
    'Tskhakhotagortsneri Street 45',
  ],
  [
    683528500,
    'Tskhakhotagortsneri 26',
    'Ծխախոտագործների 26',
    330.98,
    2550.87,
    321.5,
    2553.8,
    0.13,
    'Tskhakhotagortsneri Street 26',
  ],
  [
    986704177,
    'Tskhakhotagortsneri 8/3',
    'Ծխախոտագործների 8/3',
    194.02,
    2519.39,
    192.75,
    2528.3,
    0.12,
    'Tskhakhotagortsneri Street 8/3',
  ],
  [735201425, 'Ostrovski 23', 'Օստրովսկու 23', 243.71, 2639.11, 254.7, 2636.3, 0.12, 'Ostrovski Street 23'],
  [793287909, 'Ostrovski 6', 'Օստրովսկու 6', 173.61, 2622, 182.5, 2627.2, 0.12, 'Ostrovski Street 6'],
  [793288779, 'Ostrovski 28', 'Օստրովսկու 28', 249.73, 2689.17, 240.9, 2694.1, 0.13, 'Ostrovski Street 28'],
  [
    986704172,
    'Ostrovski 41/2',
    'Օստրովսկու 41/2',
    308.87,
    2738.77,
    305.2,
    2730.55,
    0.04,
    'Ostrovski Street 41/2',
  ],
  [
    990266156,
    'Kashegortsner 302',
    'Կաշեգործների 302',
    -1216.25,
    2637.92,
    -1204.7,
    2637.8,
    0.12,
    'Kashegortsner Street 302',
  ],
  [
    990266183,
    'Kashegortsner 154',
    'Կաշեգործների 154',
    -1162.06,
    2329.71,
    -1151.6,
    2328.55,
    0.13,
    'Kashegortsner Street 154',
  ],
  [
    357261722,
    'Tigran Mets III 8',
    'Տիգրան Մեծ 3 նրբ. 8',
    -192.85,
    1810.4,
    -177.15,
    1786.95,
    0.26,
    'Tigran Mets Avenue 3rd lane 8',
  ],
  [
    948024699,
    'Tigran Mets I 19',
    'Տիգրան Մեծ 1 նրբ. 19',
    6.52,
    2432.25,
    3.95,
    2422.6,
    0.12,
    'Tigran Mets Avenue 1st lane 19',
  ],
  [512293690, 'Sevan 12', 'Սևանի 12', -587.12, 2190.55, -614.65, 2190.8, 0.25, 'Sevan Street 12'],
  [986294174, 'Achemyan 71', 'Աճեմյան 71', -234.96, 3039.11, -225, 3038.9, 0.13, 'Vardan Achemyan Street 71'],
  [986294122, 'Burnazyan 25', 'Բուռնազյան 25', -24, 2974.68, -13.1, 2975.65, 0.12, 'Burnazyan Street 25'],
  [474860247, 'Glinka 1Ա', 'Գլինկայի 1Ա', -510.49, 2757.16, -510.35, 2742.9, 0.12, 'Glinka Street 1Ա'],
  [
    474865278,
    'Tigran Mets Ct. 16',
    'Տիգրան Մեծ 1 փկղ. 16',
    -520.55,
    2813.39,
    -514.25,
    2804.45,
    0.14,
    'Tigran Mets Avenue 1st deadlock 16',
  ],
]
for (const [id, name, hy, x, z, u, v, pitch, address] of residential)
  arshak.push(visit(id, name, hy, view(x, z, u, v, pitch), [address]))

// These aprons are rasterised into the same ground tiles as the street
// markings so the kerbs and crossings still run across their ends.
const aprons = [
  ['press', 32, 18, '#b5a69a'],
  ['arena', 90, 22, '#c9bfb2'],
  ['museum', 34, 29, '#d8c2a6'],
  ['petak', 89, 38, '#77716b'],
  ['school', 35, 14, '#bdb1a3'],
  ['sas', 43, 19, '#b6aa9e'],
  ['maison', 26, 8, '#c6b9ab'],
  ['sofia', 21, 13, '#c9b7a7'],
].map(([key, w, d, color]) => ({ key, w, d, color, site: frontage(key) }))
export function printPaving(c, u, v, radius) {
  if (Math.hypot(u + 7023, v - 5532) < radius + 85) {
    c.save()
    c.beginPath()
    for (const p of parkPath) c.lineTo(p.x, p.z)
    for (const [w, tint] of [
      [4.286, '#af9680'],
      [3.81, '#d5c1a7'],
    ]) {
      c.strokeStyle = tint
      c.lineWidth = w
      c.stroke()
    }
    c.restore()
  }
  for (const { site, key, w, d, color } of aprons) {
    const p = site.origin
    if (Math.hypot(u - p.x, v - p.z) > radius + Math.hypot(w / 2, d)) continue
    c.save()
    c.translate(p.x, p.z)
    c.rotate(site.angle)
    c.fillStyle = color
    if (key === 'museum') {
      c.fillRect(-16.21, -1, 32.42, 10)
      c.fillRect(-4.03, 8, 12.08, 19)
      c.translate(2.945, 18.61)
      for (const [r, tint] of [
        [10.59, '#ae8c74'],
        [10.23, '#ccb699'],
        [7.21, '#b2896e'],
        [6.97, '#d6c0a4'],
        [4.45, '#a98a75'],
        [4.18, '#e6cbae'],
      ]) {
        c.beginPath()
        c.arc(0, 0, r, 0, 2 * Math.PI)
        c.fillStyle = tint
        c.fill()
      }
      for (let j = 0; j < 24; j++) {
        c.rotate(Math.PI / 12)
        c.fillStyle = '#a48670'
        c.fillRect(-0.062, 4.19, 0.124, 6.16)
      }
    } else {
      c.fillRect(-w / 2, -2, w, d + 2)
      if (key === 'petak' || key === 'sas') {
        const from = key === 'petak' ? 17 : 10
        c.fillStyle = '#6a6864'
        c.fillRect(-w / 2, from, w, d - from)
        c.fillStyle = '#e6decd'
        for (let side of [-1, 1])
          for (let j = 4; j < w / 2.65 / 2; j++) {
            c.fillRect(side * j * 2.65, from + 0.12, 0.172, 4.92)
            if (key === 'petak') c.fillRect(side * j * 2.65, d - 5.34, 0.172, 5.2)
          }
      }
      if (key === 'arena' || key === 'press') {
        c.fillStyle = '#938679'
        for (let x = -w / 2; x < w / 2; x += 4.1) c.fillRect(x, 0, 0.155, d)
        for (let z = 0; z < d; z += 3.735) c.fillRect(-w / 2, z, w, 0.144)
        for (let side of [-1, 1]) c.fillRect(side * 4.322, 0, 0.461, d)
      }
    }
    c.restore()
  }
}

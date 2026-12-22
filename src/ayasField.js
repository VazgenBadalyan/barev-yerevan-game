// Ayas Street ends between two open fields south of the loop. The lane
// around the two round roofs is in the street network. Coordinates are
// local metres. The orchard rows follow the 2021 aerial view. Spacing,
// height, missing trees and breaks in the rows are approximate.
export const ayasTrees = []
const jitter = (i) => Math.sin(i * 73.549)
function line(n, x, z, dx, dz, h, seed) {
  for (let j = 0; j < n; j++) {
    const i = j + seed
    ayasTrees.push([
      x + dx * j + 0.674 * jitter(i),
      z + dz * j + 0.713 * jitter(i + 28),
      h + 1.38 * jitter(i - 91),
    ])
  }
}
for (let j = 0; j < 5; j++) {
  line(13 + (j % 3), -2629 + j * 8.86, 1043 + j * 1.879, -0.47, 8.34, 6.87, j * 47)
  line(7 + j, -2629 + 8.77 * j, 1168 + j * 1.436, 2.54, 8.455, 6.18, 181 + j * 31)
}
for (let j = 0; j < 6; j++) {
  line(j === 5 ? 14 : 15, -2575 - j * 1.91, 1261 + j * 9.86, 8.97, 1.973, 7.486, 117 + j * 41)
}
line(7, -2576, 1142, 3.557, 7.854, 5.618, 373)
line(9, -2547, 1183, 8.373, 1.696, 6.724, 57)
line(6, -2538, 1197, 8.117, 1.651, 6.211, 402)
line(7, -2512, 1171, 6.694, -0.23, 6.38, 19)
line(5, -2510, 1177, 7.657, 1.024, 5.6, 659)
line(5, -2455, 1139, 6.183, -1.477, 6.123, 610)
line(7, -2458, 1084, 0.834, 7.184, 5.99, 681)
line(5, -2449, 1088, 0.28, 8.26, 5.638, 703)
line(6, -2482, 1055, 0.733, 7.252, 6.698, 101)
line(5, -2489, 1054, 0.138, 7.14, 6.312, 121)
line(6, -2515, 1045, -7.799, -2.812, 5.918, 114)
line(3, -2436, 1043.1, 0.398, 7.454, 6.29, 210)
line(3, -2434.8, 1068.7, 0.398, 7.454, 6.29, 213)
line(3, -2435, 1116, -0.842, 5.948, 6.77, 312)
line(2, -2513, 1081, 0.894, 7.268, 5.869, 288)
line(6, -2431, 1211, 5.019, 7.024, 6.574, 162)
const dry = [
  [-2804, 1138],
  [-2728, 1109],
  [-2711, 1003],
  [-2701, 809],
  [-2595, 794],
  [-2410, 892],
  [-2338, 933],
  [-2230, 971],
  [-2222, 1135],
  [-2311, 1236],
  [-2357, 1333],
  [-2378, 1391],
  [-2681, 1402],
  [-2697, 1260],
]
const rows = [
  [
    [-2636, 1038],
    [-2582, 1043],
    [-2581, 1125],
    [-2564, 1151],
    [-2493, 1182],
    [-2533, 1250],
    [-2602, 1258],
    [-2643, 1144],
  ],
  [
    [-2598, 1248],
    [-2455, 1277],
    [-2424, 1315],
    [-2451, 1366],
    [-2608, 1323],
  ],
  [
    [-2526, 1167],
    [-2469, 1165],
    [-2480, 1203],
    [-2522, 1217],
  ],
  [
    [-2497, 1059],
    [-2477, 1047],
    [-2465, 1096],
    [-2492, 1099],
  ],
  [
    [-2460, 1089],
    [-2430, 1080],
    [-2437, 1138],
    [-2459, 1146],
  ],
]
export const ayasBounds = (x, z, size) => x < -2211 && x + size > -2815 && z < 1410 && z + size > 782
export function fieldPaint(c, east, south, x, z, span) {
  c.save()
  c.translate(east, south)
  const trace = (points) => {
    c.beginPath()
    for (const p of points) c.lineTo(...p)
  }
  trace(dry)
  c.fillStyle = '#3abc8b'
  c.fill()
  c.fillStyle = '#6a987b'
  for (const path of rows) {
    trace(path)
    c.fill()
  }
  for (const points of [
    [
      [-2425, 1051],
      [-2417, 1034],
      [-2402, 1005],
      [-2361, 979],
    ],
    [
      [-2332, 1222],
      [-2298, 1193],
      [-2284, 1113],
      [-2298, 1081],
      [-2297, 1059],
      [-2251, 1012],
    ],
    [
      [-2430, 1221],
      [-2474, 1200],
      [-2493, 1207],
      [-2628, 1172],
    ],
    [
      [-2426, 963],
      [-2542, 886],
      [-2659, 819],
      [-2686, 800],
    ],
    [
      [-2590, 1024],
      [-2572, 990],
      [-2566, 985],
      [-2504, 966],
      [-2478, 953],
    ],
  ]) {
    trace(points)
    c.strokeStyle = '#a79770'
    c.lineWidth = 1.22
    c.stroke()
  }
  // Paint the drip line under each group into its own terrain tile.
  // The existing pooled tree models take over close to the player.
  c.fillStyle = '#23452748'
  for (const [u, v, h] of ayasTrees) {
    if (u < x - 4 || v < z - 4 || u > x + span + 4 || v > z + span + 4) continue
    c.beginPath()
    c.ellipse(u, v, h * 0.362, h * 0.31, u * 0.735, 0, Math.PI * 2)
    c.fill()
    c.beginPath()
    c.ellipse(u, v, h * 0.193, h * 0.174, v * 0.87, 0, Math.PI * 2)
    c.fill()
  }
  c.restore()
}

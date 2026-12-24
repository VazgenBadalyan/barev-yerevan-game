// The gardens and playgrounds inside the ring houses of Yeraz, in metres in
// the Adonts frame. Lawns, paths, courts and drinking fountains follow the map
// and satellite photos of 2024 and 2026. The equipment of 2/5, 2/4 and 6/2
// follows photos taken in those yards. The kind of slide or swing in 6, 6/1, 4
// and 4/3 is a guess: from above only its place and colours can be seen.
const rect = (l, t, r, b) => [[l, t], [r, t], [r, b], [l, b]]
const move = (pts, u, v) => pts.map(([x, z, ...rest]) => [x + u, z + v, ...rest])

// Every ring is convex and runs clockwise from above.
export const lawns = [
  // No. 6, with the way from the tunnels to Aram's door left open
  rect(201.4, 31, 204, 51.4), rect(206.3, 34.6, 225, 51.4), rect(185, 54.6, 204, 70.4), rect(206.8, 54.6, 225, 70.4),
  // 6/1, four lawns round the fountain
  [[52.5, 31], [84.3, 31], [84.3, 46], [81.5, 49.6], [59.5, 49.6]],
  [[62, 53.4], [81.5, 53.4], [85.6, 57.2], [85.6, 73], [82.5, 73], [75.5, 66.6]],
  [[88, 31], [109, 31], [109, 47.9], [92.4, 47.9], [88, 44.5]],
  [[92.6, 51.6], [109.6, 51.6], [109.6, 71.4], [89.4, 71.4], [89.4, 55.2]],
  // No. 4, cut by its slanting wing
  rect(302.5, 32.2, 320, 50.4), [[324.4, 35.4], [345.2, 44.5], [347, 50.3], [324.4, 50.3]],
  rect(303.5, 54.5, 320.3, 71.3), rect(324.6, 54.5, 348.6, 68.6),
  // 6/2 and 4/3
  [[141.6, -53.8], [170, -53.8], [170, -34], [165.5, -31.2], [141.6, -31.2]],
  [[244.4, -52.8], [298, -52.8], [301, -45], [301, -32], [244.4, -32]],
]
// Pale paths across the grass: points and width.
export const paths = [
  [[[189.6, 70.4], [190.2, 58.8], [191.6, 56.9], [204, 56.9]], 1.5],
  [[[196.6, 57], [196.8, 70.4]], 1.5],
  [[[206.8, 56.9], [212.2, 57.1], [216.3, 58.6], [217.8, 62], [217.5, 70.4]], 1.5],
  [[[79.8, 53.4], [79.8, 56.6]], 1.6],
  [[[88, 41.6], [94.4, 41.6]], 5],
  [[[308.7, 50.4], [308.7, 43]], 1.3],
  [[[141.6, -49.3], [149.6, -42.5], [154.7, -37.5], [156, -34.7], [156.2, -31.2]], 1.6],
  [[[141.6, -36.5], [152, -44], [157, -49.1], [159, -53.8]], 1.6],
  [[[244.4, -43], [280.6, -43]], 1.5],
  [[[251, -52.8], [251, -42.2], [255.5, -32]], 1.5],
  [[[263.5, -52.8], [263.5, -43]], 1.3],
  [[[260.5, -50.4], [266.5, -50.4]], 3.1],
  [[[275, -52.8], [275, -42.4], [272.4, -32]], 1.5],
]
// Sports courts: centre, size, colour of the ground. Netted ones have a gate
// in the west side, near its south corner.
export const courts = [
  { x: 195, z: 41, w: 11.6, d: 19.4, tint: 0x716c6a, ends: 'goal' },
  { x: 69, z: 39.3, w: 22, d: 11.4, tint: 0x8c4a3d, ends: 'goal' },
  { x: 264.5, z: -21.4, w: 11.9, d: 15.6, tint: 0x3f7a55, ends: 'hoop' },
  { x: 336.4, z: 61.3, w: 21.4, d: 10.6, tint: 0x4f8b45, ends: 'net' },
]
export const netTop = 3.8
export const gate = 1.7
// Play areas: outline, surface and whether a low timber fence stands round it.
export const grounds = [
  { ring: rect(208, 36.8, 216.6, 48), look: 'rubber' },
  { ring: rect(93.5, 55, 104.5, 69.4), look: 'sand' },
  { ring: rect(307.7, 58.2, 317.5, 67.8), look: 'tiles' },
  { ring: rect(157.6, -44.4, 166.4, -35.4), look: 'rubber' },
  { ring: rect(142, -45.2, 146.2, -40.2), look: 'rubber' },
  { ring: [[288, -50.4], [294.4, -50.4], [296.4, -47.5], [296.4, -38], [286.2, -38], [286.2, -47.5]], look: 'mosaic' },
]
// kind, x, z, turn, posts, roof, slide
export const gear = [
  ['double', 211.6, 41, 0.72, 0x2f62b5, 0x3f58bd, 0xe9e6da],
  ['seesaw', 214.4, 45.6, 0.5, 0xe2b43a, 0x5b9a4b],
  ['rider', 209.6, 46.4, -0.6, 0xe2b43a, 0x4c9a5c],
  ['tower', 101.2, 65, Math.PI, 0xb93b34, 0xc8453a, 0xeac23c],
  ['swing', 96.2, 59.4, 0, 0xb93b34],
  ['rider', 96, 65.4, 0.8, 0xc8453a, 0xf0ece0],
  ['wood', 311.2, 61.4, 0, 0xc97a35, 0x5e4034, 0x2f56c4],
  ['spin', 315.3, 65.6, 0, 0x2f56c4, 0xe8c22e],
  ['tower', 162.4, -40.4, 0, 0xc23a30, 0x2f8a5b, 0xf0bb2c],
  ['rider', 159, -37, 0.5, 0x2f8a5b, 0xf0bb2c],
  ['slides', 143.6, -44, 0, 0x4a4a4c, 0, 0xf0bb2c],
  ['double', 291.4, -46.2, 0, 0xd8742c, 0x2f7f9a, 0xeac23c],
  ['swing', 291.4, -40, 0, 0x2f7f9a],
  // An outdoor gym on the small pads in the corner lawn of No. 4
  ...[[327.2, 39.6, 0], [327.2, 43.2, 1], [327.2, 46.8, 2], [331.6, 43.4, 3], [331.6, 47, 4]].map(([x, z, n]) => ['gym', x, z, n % 2 ? Math.PI : 0, 0x2f62b5, n]),
]
// Timber gazebos: x, z, side of the entrance.
export const gazebos = [
  [79.8, 58.6, 3],
  [282.4, -43, 4],
]
// Rough stone rings round young trees.
export const rings = []
export const springs = [
  // map number for the drinking fountain, x, z
  [900000061, 51.4, 33.4], [900000062, 218, 51.95], [900000063, 219.4, 60.6], [900000064, 158.7, -30.2], [900000065, 265.4, -41.6],
]
export const basin = { x: 86.9, z: 50.7, r: 2.1 }
// Height 0 marks a clipped thuja, which is drawn with the gardens.
export const trees = [
  [202.7, 48.8, 4.6], [219, 36.2, 4.4], [222.6, 38.4, 5.6], [223.4, 44, 4.8], [222.8, 49.4, 4.2],
  [187, 60, 5.6], [187.4, 67.4, 4.4], [193.6, 64, 5], [200.6, 61.6, 6], [201.6, 68, 4.6],
  [211.8, 61.6, 4.8], [210.6, 68, 4.4], [213.8, 64.4, 5.8], [222.6, 58, 5], [222.6, 66.6, 5.6],
  [56, 47, 5], [82.6, 33, 5.6], [83, 44.6, 5], [70.6, 47.6, 4.6], [60.4, 48, 4.4],
  [97, 34, 5.6], [106.4, 35, 5], [101, 41, 6], [106.4, 45.4, 4.6],
  [67.4, 55.4, 4.8], [73.4, 60.4, 5.4], [83, 62.4, 5], [82.4, 70, 4.4],
  [91, 59, 4.6], [91, 67.4, 5.2], [107, 54.4, 5.4], [107.2, 66, 4.8],
  [304.8, 35, 4.4], [311, 34.6, 5], [317, 42.2, 6.6], [304.8, 47.6, 4.6], [313.4, 47.8, 4.2],
  [305.2, 56.4, 4.4], [318.6, 56.4, 4.8], [305.2, 69.4, 5], [318.6, 69.4, 4.2], [336.6, 47.4, 4.6],
  [148.4, -50.6, 6], [152.4, -34, 5], [166, -50.6, 5.6], [167.4, -40, 4.8],
  [247.2, -49.8, 4.6], [257.2, -48.4, 5], [269.6, -47.6, 4.6], [281, -50, 5.2], [247, -36, 5], [261.6, -36.4, 4.6], [280.6, -35.4, 5.2], [298.6, -42.6, 4.4], [298.4, -34.6, 5],
]
export const thujas = [
  ...[143.4, 146, 151, 153.6, 156, 161.6, 164].map((x) => [x, -52.6, 2.6]),
  ...[143.6, 146.2, 148.8, 159, 161.6, 164].map((x) => [x, -32.5, 2.2]),
  [156.4, -45.4, 3], [167.2, -45.6, 2.8], [157, -34.4, 2.6], [148, -45.2, 2.4], [152.6, -46.6, 2.8], [149.4, -38.6, 2.6],
  ...[33.2, 37, 41, 45].map((z) => [186.4, z, 2.4]),
]
// Flower beds in the flat lawns: centre, size, colour.
export const beds = [
  [212.4, 66.4, 3.4, 2.2, 0xe34855], [193.3, 60.4, 3.2, 2, 0xf8bd3e], [221.4, 41.6, 2.4, 2, 0xe86d9c],
  [102.2, 45, 3.4, 2, 0xe34855], [70.8, 56.4, 3.2, 2, 0xf4efe0], [106.4, 60.6, 2.4, 2.2, 0xf8bd3e],
  [315.4, 46.6, 3, 2, 0xe86d9c], [340.4, 45.6, 3, 1.8, 0xf8bd3e], [163.6, -48.4, 3.4, 2, 0xe34855], [269.4, -37.4, 3.2, 2, 0xf4efe0],
]
// The yards of 2/4 and 2/5 lie on the slope. The others are level.
export const uphill = (x) => x > 360
export const benches = [
  // x, z, side of the back
  [203.2, 44.5, -1], [203.2, 60.4, -1], [207.6, 50, 1], [207.6, 66, 1],
  [94.6, 41.6, 1], [90.4, 62, 1], [84.8, 62.6, -1], [92.6, 60.4, -1],
  [308.7, 42, -1], [301.4, 58, -1], [306.6, 63, -1],
  [149.6, -47.6, -1], [167.6, -37, 1], [160.6, -50.2, -1],
  [262, -50.4, -1], [265.2, -50.4, 1], [285, -48.4, -1],
]
export const lamps = [
  [205.2, 39], [205.2, 53], [205.2, 67], [186, 53], [226, 53],
  [93.4, 49.8], [111, 49.8], [81.2, 51.6], [87.4, 72.6],
  [322.2, 52.4], [300.4, 52.4], [350.4, 52.4], [322.2, 33.6],
  [153.8, -43.6], [139.8, -30], [171.4, -44],
  [252.6, -41.4], [276.6, -41.4], [256.4, -30.6],
]
// 2/4 and 2/5 were laid out as twins: a gazebo, a netted court and a
// playground on three lawns, with stone rings along their edges.
const twin = {
  lawns: [
    [[423.6, 30], [449.6, 30], [449.6, 46.2], [430.6, 46.2]], rect(454.6, 30, 482, 45.4),
    [[432, 50.4], [449.8, 50.4], [449.8, 61.8], [434.4, 54]], [[455, 50.4], [482, 50.4], [482, 66], [463.5, 66], [455, 61.8]],
  ],
  rings: [
    ...[427, 431.2, 435.4, 439.6, 443.8, 447.8].map((x) => [x, 31.8]), ...[434, 438.4, 442.8, 447.6].map((x) => [x, 44.4]), [429.6, 38.4],
    ...[456.6, 461.2, 465.8, 470.4, 475, 480.2].map((x) => [x, 43]), [480.2, 32.4], [480.2, 37.6],
    ...[438.4, 441.6, 445, 448.2].map((x) => [x, 52]), [448, 57.4], [443.2, 55],
    ...[457, 461.6, 466.2, 470.8, 475.4, 480.2].map((x) => [x, 52.2]), [480.2, 56.6], [480.2, 61], [457, 56.8], [457.6, 61],
    ...[466.6, 471.2, 475.8, 480.2].map((x) => [x, 64.6]),
  ],
  court: { x: 467.6, z: 35.7, w: 20.2, d: 9.4, tint: 0x4f8b45, ends: 'net' },
}
for (const [u, v] of [[0, 0], [-49, -103.8]]) {
  const second = u < 0
  lawns.push(...twin.lawns.map((q) => move(q, u, v)))
  rings.push(...move(twin.rings, u, v))
  courts.push({ ...twin.court, x: twin.court.x + u, z: twin.court.z + v })
  paths.push([move([[445.6, 38.4], [449.6, 38.4]], u, v), 1.7])
  grounds.push({ ring: move(rect(463.4, 54.2, 474.4, 62.6), u, v), look: second ? 'gravel' : 'tiles', fence: second })
  gazebos.push([444 + u, 38.4 + v, 0])
  gear.push(
    ['wood', 467.2 + u, 56.6 + v, 0, 0xc97a35, 0x5e4034, second ? 0x2f45c8 : 0xc23a30],
    ['spin', 465.2 + u, 61 + v, 0, 0x2347a8, 0xe8c22e],
    ['seesaw', 472.6 + u, 60.6 + v, 1.35, 0xe8d02e, 0x2347a8],
  )
  thujas.push([437.4 + u, 38 + v, 2.4])
  benches.push([448.4 + u, 41.4 + v, -1], [456.4 + u, 47.6 + v, 1])
  lamps.push([452.2 + u, 31 + v], [452.2 + u, 48 + v], [484 + u, 48 + v], [429 + u, 48.4 + v])
}

// What a walker bumps into. Low things keep people from jumping on top, so
// their walls are taller than a jump.
const high = 2.1
const feet = {
  wood: [[0, 0, 2.2, 1.9, 3.2], [3.9, 0, 0.3, 1.9, 2.4], [0.55, 2.3, 0.7, 2.7, high], [-0.5, 1.4, 1, 1, high]],
  tower: [[0, 0, 1.7, 1.7, 3], [0, 2.1, 0.8, 2.6, high]],
  double: [[0, 0, 5, 1.7, 3], [-1.7, 2.1, 0.8, 2.6, high]],
  slides: [[0, 0.6, 1.8, 3.4, high]],
  swing: [[-1.9, 0, 0.3, 1.6, 2.3], [1.9, 0, 0.3, 1.6, 2.3]],
  seesaw: [[0, 0, 3, 0.5, high]],
  spin: [[0, 0, 1.7, 1.7, high]],
  gym: [[0, 0, 0.9, 1.3, high]],
  rider: [],
}
export function place(x, z, turn, u, v) {
  const c = Math.cos(turn),
    s = Math.sin(turn)
  return [x + u * c + v * s, z - u * s + v * c]
}
const wall = (a, b, top) => ({
  x: (a[0] + b[0]) / 2,
  z: (a[1] + b[1]) / 2,
  w: Math.hypot(b[0] - a[0], b[1] - a[1]) / 2,
  d: 0.07,
  y: 0,
  top,
  angle: Math.atan2(b[1] - a[1], b[0] - a[0]),
})
// The timber fence is open in the middle of its south side.
export function railings({ ring }) {
  return ring.flatMap((a, i) => {
    const b = ring[(i + 1) % ring.length]
    if (i !== 2) return [[a, b]]
    const mid = (a[0] + b[0]) / 2
    return [[a, [mid + gate / 2, a[1]]], [[mid - gate / 2, a[1]], b]]
  })
}
export function netting({ x, z, w, d }) {
  const [a, b, c, e] = rect(x - w / 2, z - d / 2, x + w / 2, z + d / 2)
  return [[a, b], [b, c], [c, e], [[e[0], e[1] - gate], a]]
}
export function gazeboSides([x, z, open], r = 1.72) {
  const corner = (i) => [x + r * Math.cos((i * Math.PI) / 3 + Math.PI / 6), z + r * Math.sin((i * Math.PI) / 3 + Math.PI / 6)]
  return Array.from({ length: 6 }, (_, i) => [corner(i - 1), corner(i)]).filter((_, i) => i !== open)
}
export const yardWalls = [
  ...gear.flatMap(([kind, x, z, turn]) =>
    feet[kind].map(([u, v, w, d, top]) => {
      const [a, b] = place(x, z, turn, u, v)
      return { x: a, z: b, w: w / 2, d: d / 2, y: 0, top, angle: -turn }
    }),
  ),
  ...courts.filter((q) => q.ends === 'net').flatMap((q) => netting(q).map(([a, b]) => wall(a, b, netTop))),
  ...courts.filter((q) => q.ends !== 'net').flatMap((q) => goalPosts(q).map(([a, b]) => wall(a, b, 2.2))),
  ...grounds.filter((q) => q.fence).flatMap((q) => railings(q).map(([a, b]) => wall(a, b, high))),
  ...gazebos.flatMap((q) => gazeboSides(q).map(([a, b]) => wall(a, b, high))),
  ...rings.map(([x, z]) => ({ x, z, w: 0.45, d: 0.45, y: 0, top: high })),
  ...[0, 1, 2, 3].map((i) => ({ x: basin.x, z: basin.z, w: basin.r * 0.98, d: basin.r * 0.4, y: 0, top: high, angle: (i * Math.PI) / 4 })),
]
// The two ends of a court: middle of the goal line and the way into the field.
export function ends({ x, z, w, d }) {
  return w > d
    ? [[x - w / 2, z, 1, 0], [x + w / 2, z, -1, 0]]
    : [[x, z - d / 2, 0, 1], [x, z + d / 2, 0, -1]]
}
function goalPosts(q) {
  return ends(q).map(([x, z, u, v]) => {
    const r = q.ends === 'hoop' ? 0.3 : 1.5
    return [[x - v * r + u * 0.2, z - u * r + v * 0.2], [x + v * r + u * 0.2, z + u * r + v * 0.2]]
  })
}

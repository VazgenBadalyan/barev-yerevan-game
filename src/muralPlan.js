// The painted walls of today's Yerevan: where they are, who painted them and which part of
// the wall they cover. No browser code. The drawings are in muralArt*.js, what hangs them
// on the walls is murals.js, what is known about each work is in sights.
// wall: [building, number], from and to in metres from its left end as seen from the
//   street, bottom and top in metres above the highest ground around the house.
// line: instead of a wall, a front of our own [left, right, height], see living/kit.js.
// area: which part of the picture that is, [left, top, right, bottom] in its own units.
// holes: windows that stay windows, [x, y, width, height, arch], x is the middle.
// floor: how far the last colour of the picture runs on below it. gable: [x, y] of its top.
// pipes: [x, bottom, top, radius], pipes that are painted over with the wall.
// side: pixels on the longer side of the picture.
// tint: the picture times this colour, for a wall that has the evening sun full on it.
// ground: for a picture on the road, see muralRoad.js.
export const murals = [
  {
    key: 'woman',
    wall: [464791035, 2],
    from: 3.6,
    to: 9.85,
    bottom: -0.35,
    top: 13.78,
    area: [-73, 0, 100, 395.6],
    // Four times as high as wide: 2048 is no more than a square of 1024 has.
    side: 2048,
  },
  {
    key: 'mother',
    wall: [482805046, 3],
    from: 0,
    to: 9.8,
    bottom: 4.196,
    top: 14.388,
    area: [0, -6, 100, 98],
    floor: -0.3,
    eave: 13.8,
    gable: [4.85, 14.33],
    holes: [[7.29, 11.9, 1.16, 1.28], [7.4, 9.19, 2.18, 1.3], [7.6, 6.25, 2.14, 1.58]],
    pipes: [[4.88, 3, 13.98, 0.115]],
    // Beads and coins of a hand's size, and people stand right below them.
    side: 1536,
  },
  {
    key: 'carpet',
    // Across Abovyan Street from kerb to kerb, just before Pushkin Street. Measured in two
    // photos with the corner house and people of known size: 8.8 m and 4.25 m, to 0.3 m.
    ground: { x: -5967.95, z: 3475.2, turn: 134.4, length: 8.8, width: 4.25, tracks: [-3.95, -2.45, -0.75, 0.75, 2.45, 3.95] },
    // People walk on it, a finger's width is a pixel at 1024.
    side: 2048,
  },
  {
    key: 'ermine',
    // The front of living/streets/teryan25.js, over the ends of two houses of the map.
    line: [[-6044.44, 3212.18], [-6057.52, 3200.35], 14.3],
    from: 0,
    to: 17.62,
    bottom: 0,
    top: 14.3,
    area: [0, 0, 100, 81.16],
    floor: -0.3,
    holes: [
      // windows, floor by floor from the top, left to right
      [2.17, 10.9, 0.81, 2.13], [4.22, 11.6, 1.67, 1.64], [7.58, 10.95, 1.06, 1.85], [10.89, 11.58, 1.75, 1.66], [12.93, 10.9, 0.65, 2.43], [15.67, 11.58, 1.73, 1.66],
      [2.27, 7.41, 0.67, 2.31], [4.2, 7.95, 1.69, 1.67], [7.65, 6.37, 1.02, 1.94], [10.9, 7.81, 1.71, 1.76], [12.89, 7.41, 0.67, 2.17], [15.72, 7.83, 1.71, 1.71],
      [2.29, 4, 0.71, 2.36], [4.46, 4.64, 1.16, 1.73], [7.7, 3.19, 1.08, 1.85], [10.98, 4.6, 1.59, 1.62], [13, 4, 0.62, 1.6], [15.69, 4.6, 1.76, 1.66],
      [2.57, 1.5, 1.13, 1.64], [4.45, 1.47, 1.15, 1.67], [11.02, 1.5, 1.59, 1.52], [15.78, 1.43, 1.59, 1.41], [7.62, -0.3, 1.06, 2.38],
    ],
    pipes: [[0.24, 0.1, 14.2, 0.07], [8.95, 2.5, 14.2, 0.075], [17.42, 0.1, 14.2, 0.07]],
    // 17.6 m wide with a face, lace and pearls of a finger's size, seen from the pavement
    // right below: 2048 gives 116 pixels to a metre, less than the other walls have.
    side: 2048,
  },
  {
    key: 'musician',
    // The end of the same house that stands back, left of the lady. The last metre of it is
    // behind the corner in every photo.
    wall: [168367690, 2],
    from: 0,
    to: 4.67,
    bottom: 3.62,
    top: 13.8,
    area: [0, 5, 163, 360],
    holes: [[2.09, 11.4, 1.69, 1.62], [2.09, 7.88, 1.69, 1.7], [2.09, 4.8, 1.69, 1.6]],
  },
  {
    key: 'gioconda',
    // The long side of the same house on Teryan Street.
    wall: [168367690, 1],
    from: 0,
    to: 16.9,
    bottom: 3.85,
    top: 13.8,
    area: [-23.9, 0.3, 114.9, 82],
    holes: [
      [1.88, 11.26, 0.73, 1.79], [3.42, 11.43, 1.58, 1.66], [6.59, 10.85, 1.1, 1.81], [9.53, 11.39, 1.32, 1.72], [11.84, 11.26, 0.75, 1.79], [14.42, 11.49, 1.83, 1.66],
      [1.88, 7.53, 0.73, 2.02], [3.42, 8.04, 1.58, 1.66], [6.59, 6.63, 1.1, 1.77], [9.74, 7.96, 1.75, 1.62], [11.84, 7.53, 0.75, 2.02], [14.42, 7.92, 1.83, 1.68],
      [1.88, 4.24, 0.73, 2.26], [3.42, 4.95, 1.58, 1.63], [6.59, 3.85, 1.1, 1.34], [9.72, 4.95, 1.78, 1.62], [11.84, 4.24, 0.75, 2.26], [14.42, 4.91, 1.83, 1.63],
    ],
    // As wide as the lady's wall and as full of small things.
    side: 2048,
  },
  {
    key: 'parajanov',
    // Teryan Street 23, the right end of its long side.
    wall: [1011874376, 1],
    from: 15.5,
    to: 38.02,
    bottom: 3.55,
    top: 10.8,
    area: [-3, 0, 222.2, 72.5],
    holes: [
      [18.05, 7.6, 1.7, 1.9], [23.15, 7, 1.7, 2.6], [26.76, 7.72, 1.94, 1.8], [30.78, 8.8, 1.05, 1.9], [34.13, 7.8, 1.65, 1.75], [36.49, 7, 0.9, 2.32],
      [18.05, 4.25, 1.7, 1.85], [23.15, 4.25, 1.7, 1.85], [26.65, 4, 1.9, 1.8], [30.58, 5.55, 1.25, 2.1], [30.15, 3.8, 0.7, 0.62], [34, 4.2, 1.8, 1.95], [36.4, 3.7, 1, 2.6],
      // doors of the top floor
      [18.35, 10.4, 1.7, 0.4], [23.5, 10.4, 1.45, 0.4], [36.49, 10.4, 0.9, 0.4],
    ],
    pipes: [[20.35, 3.55, 10.8, 0.1]],
    // 22.5 m wide: 2048 gives 91 pixels to a metre, half of what the woman's wall has.
    side: 2048,
  },
  {
    key: 'narekatsi',
    // The blind end wall of Israyelyan Street 21, see living/streets/israyelyan21.js.
    wall: [218635815, 2],
    from: 0.2,
    to: 9.87,
    bottom: 1.4,
    top: 15.3,
    area: [0, 0, 100, 143.8],
    holes: [[2.2, 1.965, 0.88, 0.41]],
    pipes: [[9.6, 8.24, 15.3, 0.115]],
    tint: 0xcacfd8,
    // 14 m high and people stand right below it: 147 pixels to a metre.
    side: 2048,
  },
]

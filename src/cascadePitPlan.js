// The unfinished top of the Cascade, laid out after the 2024 panorama from the
// viewing deck. Plain numbers only, shared by the drawing, the street painter
// and the tests. Metres from the city origin.
// Ground that belongs to the site. The street painter fills this outline
// with open soil instead of the pavement of a built-up block.
export const pitGround = [
  [-7, -884], [33, -884], [88, -884], [104, -889], [116, -905], [116, -985], [106, -1006], [100, -1015],
  [22, -1015], [11, -1013], [5, -995], [1, -975], [-4, -949], [-7, -914],
]
// Walls: x, z, length, top above the pit floor, heading (0 runs south to north).
// Gaps are doorways. No room is closed, so nobody can get stuck.
export const pitWalls = [
  // Long spine from the deck to the last finished flight.
  [74, -970, 13, 2.7, 0], [74, -951, 15, 2.5, 0], [74, -927, 21, 2.3, 0],
  // Rooms below the viewing deck.
  [84.5, -981, 15, 2.9, 90], [90.5, -991, 5, 2.3, 90], [79.5, -991, 6, 2.3, 90], [92, -986, 10, 2.8, 0],
  [86.5, -984.4, 5.4, 2.1, 0], [80.6, -984.2, 5.2, 2.2, 0],
  // West rooms, half open to the city.
  [66, -977, 12, 2.6, 90], [60, -970.5, 12, 2.6, 0], [67.2, -971.4, 7, 2.2, 0], [64, -964, 6.4, 2.3, 90],
  [60, -953.5, 8, 2.1, 0], [65.5, -949, 9, 2.2, 90], [70.4, -957, 7, 2, 0],
  // Two retaining walls near the finished steps.
  [48, -897, 22, 2.5, 90], [71, -897, 15, 2.5, 90], [57, -913, 17, 1.7, 90], [41, -921, 12, 1.5, 0],
]
export const heading = (a) => (a * Math.PI) / 180
export const ends = ([x, z, len, , a]) => {
  const u = Math.sin(heading(a)),
    v = -Math.cos(heading(a))
  return (t) => [x + u * (t - 0.5) * len, z + v * (t - 0.5) * len]
}

// Secondary elevations follow the footprint and storey survey. Stone
// colours, bay spacing and the proportions of glazing are estimates.
// ID, wall, trim, bay width, central stair interval, window fraction
const wings = [
  [56071057, 0xd0a585, 0xf0d1ae, 3.76, 6, 0.62], // 74, south classroom wing
  [56071058, 0xbb8e76, 0xe7ccb1, 3.32, 9, 0.57],
  [56071074, 0xa77f65, 0xc09881, 3.99, 0, 0.69],
  [49173255, 0xb37c68, 0xe6d5bc, 3.46, 4, 0.78], // 105/7, high-rise block
  [49173262, 0xe2bc91, 0xe4d3b5, 3.72, 0, 0.57],
  [49173263, 0xc89872, 0xe7c9ad, 3.89, 0, 0.59],
  [49173319, 0xcb856c, 0xe4d6bf, 3.45, 5, 0.68], // 105/5
  [49173322, 0xd9ae87, 0x995c4f, 3.86, 0, 0.56], // 105/3
  [49343544, 0xb38571, 0xcbc3aa, 3.09, 6, 0.75], // 105/8
  [1178476, 0xddae83, 0xf2d6b1, 3.85, 7, 0.57], // 105/6, angled corner
  [56071068, 0xb69780, 0xd5c6ac, 3.38, 5, 0.71], // 127A
]
export const teryanWings = new Map(
  wings.map(([id, wall, trim, spacing, interval, glazing]) => [
    id,
    { id, wall, trim, spacing, interval, glazing, style: 'faculty' },
  ]),
)

export function facultyFront(q, w, h, stores, { panel, strip, block, door, canopy }) {
  const { wall, trim, bays: n, interval, glazing, primary, doorBay } = q
  const bay = w / n,
    floors = Math.min(q.floors, Math.max(1, Math.floor(h / 2.68))),
    dy = h / floors
  const high = floors >= 6,
    lintel = 0x574238
  strip(lintel, h - 0.047, 0.109, 0.584)
  strip(trim, h - 0.241, 0.293, high ? 0.456 : 0.635)
  if (!high) strip(trim, dy - 0.156, 0.229, 0.396)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * bay - w / 2,
      foot = q.grade(x)
    const stair = interval && n >= interval && (i - doorBay) % interval === 0
    if (i && high) block(trim, x - bay * 0.5, h * 0.5, 0.157, 0.18, h - 0.445, 0.381)
    if (stair) panel(lintel, x, dy - 0.05, h - 0.44, 0.034, bay * 0.797)
    for (let k = 0; k < floors; k++) {
      if (k === 0) {
        if (stores(x, bay * 0.47)) continue
        if (primary && i === doorBay) {
          door(x, Math.min(bay * 0.63, 2.172), Math.min(2.558, dy - 0.419), lintel, 0.162, foot)
          canopy(x, Math.min(2.826, dy - 0.193), bay * 0.847, trim, 1.36)
          continue
        }
      }
      const stairwell = stair && k > 0
      const y = k * dy,
        bottom = y + (stairwell ? 0.082 : 0.727) + (k ? 0 : foot)
      const top = y + dy - (stairwell && k < floors - 1 ? 0.09 : 0.573)
      const width = bay * (stairwell ? 0.682 : glazing)
      const seed = (k * 13 + i * 7 + q.id) % 6
      panel(lintel, x, bottom - 0.08, top + 0.08, 0.064, width + 0.194)
      panel(stairwell ? 0x8b9c9a : 0xc7c5b7, x, bottom, top, 0.091, width, 6 + seed, 0.79)
      for (const s of [-1, 1])
        block(
          high ? trim : lintel,
          x + s * width * 0.179,
          (top + bottom) * 0.5,
          0.136,
          0.069,
          top - bottom,
          0.085,
        )
      block(stairwell ? wall : trim, x, bottom - 0.071, 0.146, width + 0.335, 0.132, 0.311)
      if (!high && primary) block(trim, x, top + 0.115, 0.147, width + 0.401, 0.18, 0.351)
    }
  }
}

// The green strip in the middle of Sayat-Nova Avenue between the Opera and Teryan Street,
// and the clipped hedges along the pavement at numbers 5, 7 and 13.
//
// Seen in photos on Wikimedia Commons, Sayat Nova Avenue (Yerevan) 07, 08, 11, 14 and 25
// (23artashes, May 2019): one lawn from kerb to kerb, maples and blue spruces with white
// feet, a round bed at the tip and beside it the blue "keep right" sign over a board with
// red and white stripes. The lawn itself is painted in kentron.js with the ground.
// Guesses: where exactly each spruce stands, the colours of the flowers.
const seven = 493510221,
  five = 820116224,
  thirteen = 678756168

// The middle line of the strip. The lane from Byron Street to the Opera cuts it in two.
const south = { from: [-5898, 2877], look: 56 },
  north = { from: [-5932.8, 2825.7], look: 56 }

export const places = [
  { name: 'strip, tip at Teryan Street', ...along(south, 120), spruces: [[-8, 7.4]], beds: [[12.5, 2.6, 'flowers']], sign: 16.6 },
  { name: 'strip, at Sayat-Nova 5', ...along(south, 84), spruces: [[-14, 6.2], [10, 8]], beds: [[-2, 5, 'flowers']] },
  { name: 'strip, at Sayat-Nova 3', ...along(south, 40), spruces: [[4, 7]], beds: [[-14, 4, 'flowers'], [22, 4, 'flowers']] },
  { name: 'strip, at the Opera', ...along(north, 0), spruces: [[-9, 7.6], [14, 6.4]], beds: [[2, 4.4, 'flowers']] },
  { name: 'hedge, Sayat-Nova 5', wall: [five, 0], hedges: [[0.5, 4.6], [8.2, 20], [23, 34.4], [38, 43.4]], z: 4.7 },
  { name: 'hedge, Sayat-Nova 7', wall: [seven, 0], hedges: [[1, 14], [18, 27.5]], z: 6.4 },
  { name: 'hedge, Sayat-Nova 13', wall: [thirteen, 0], hedges: [[0.6, 9.8], [16.6, 24.4]], z: 6.1 },
]
// No benches and no old bushes on the lawn: it is five metres wide between two roads.
export const clear = [
  { from: [-5960, 2785], to: [-5898, 2877], width: 8, keep: ['trees', 'lamps'] },
  { from: [-5898, 2877], to: [-5822, 2990], width: 8, keep: ['trees', 'lamps'] },
]
// Metres along the middle line, to the south-east.
function along({ from: [x, z], look }, s) {
  const a = (look * Math.PI) / 180
  return { spot: [x + Math.cos(a) * s, z + Math.sin(a) * s], look }
}

export function build(at, place, kit) {
  for (const [from, to] of place.hedges ?? []) at.hedge({ x: (from + to) / 2, z: place.z, w: to - from, d: 0.7, h: 0.9, tone: 0x4f7034 })
  for (const [x, h] of place.spruces ?? []) at.tree({ x, h, kind: 'spruce', grate: false, blue: h > 6.3 })
  for (const [x, w, plants] of place.beds ?? []) at.bed({ x, w, d: 1.5, plants, kerb: null })
  if (place.sign) keepRight(at.spot(place.sign, 0.5, -90), kit)
}

// Faces the drivers who come from Teryan Street.
function keepRight(at, kit) {
  const { MIDDLE, NEAR } = kit.levels
  at.post({ r: 0.035, y: -0.1, h: 2.75, tone: 0x9a9d9f, level: MIDDLE })
  const w = 0.24,
    low = 0.55,
    high = 1.75
  at.box({ y: low, z: 0.04, w: 2 * w, h: high - low, d: 0.03, tone: 'white', level: MIDDLE })
  // Stripes that run down towards the lane.
  for (let i = -1; i < 4; i++) {
    const y = low + 0.02 + i * 0.32,
      clip = (v) => Math.max(low + 0.02, Math.min(high - 0.02, v))
    const a = [clip(y + 0.3), clip(y - 0.02), clip(y + 0.14), clip(y + 0.46)]
    if (a[3] - a[0] < 0.04 && a[2] - a[1] < 0.04) continue
    at.quad([[-w + 0.02, a[0], 0.088], [w - 0.02, a[1], 0.088], [w - 0.02, a[2], 0.088], [-w + 0.02, a[3], 0.088]], 0xc7202f, { level: MIDDLE })
  }
  const disc = (r, z, tone) => {
    const p = (i) => [Math.sin((i * Math.PI) / 7) * r, 2.18 + Math.cos((i * Math.PI) / 7) * r, z]
    for (let i = 0; i < 7; i++) at.quad([p(14 - i), p(13 - i), p(i + 1), p(i)], tone, { level: MIDDLE })
  }
  disc(0.35, 0.06, 'white')
  disc(0.325, 0.08, 0x1c5fae)
  at.quad([[-0.2, 2.35, 0.1], [0.08, 2.07, 0.1], [0.13, 2.12, 0.1], [-0.15, 2.4, 0.1]], 'white', { level: NEAR })
  at.quad([[-0.02, 1.98, 0.1], [0.2, 1.98, 0.1], [0.2, 2.05, 0.1], [-0.02, 2.05, 0.1]], 'white', { level: NEAR })
  at.quad([[0.13, 2.05, 0.1], [0.2, 2.05, 0.1], [0.2, 2.2, 0.1], [0.13, 2.2, 0.1]], 'white', { level: NEAR })
}

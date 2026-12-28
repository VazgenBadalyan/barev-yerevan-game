// Abovyan 26 at the crossing with Sayat-Nova Avenue: the low glass shop with a wide flat
// roof, and over it the end wall of the long house with its ornament of black and yellow
// stone, the first thing one sees from the crossing.
//
// Seen on "Abovyan street, Yerevan 52" and "68" by 23artashes, 2019, CC BY-SA 4.0. The
// ornament is drawn anew from bars, simpler than the real one. The word over the shop is
// invented.
const shop = 821217190
const long = '136620288,3605,1371'

export const takes = [[shop, 0, 7], [long, 0]]
export const places = [
  { name: 'Abovyan 26, ornament', wall: [long, 0], part: ornament },
  { name: 'Abovyan 26, glass shop, Abovyan Street', wall: [shop, 7], part: pavilion },
  { name: 'Abovyan 26, glass shop, Sayat-Nova Avenue', wall: [shop, 0], part: pavilion },
]
export function build(at, place, kit) {
  place.part(at, kit)
}

const soot = 0x3d3936
const straw = 0xc8b07f
// Bars as left, bottom, right, top in hundredths of the wall above the shop.
const bars = [
  // left and right edge
  [7, 88, 37, 93], [7, 62, 14, 93], [16, 82, 30, 85], [16, 68, 18.6, 85], [26, 70, 29, 79], [21, 63, 29, 66], [8, 56, 22, 61], [10, 50, 22, 53.4], [10, 43, 22, 46.4], [10, 35, 22, 39.4],
  [70, 88, 96, 93], [89, 62, 96, 93], [77, 81, 87.4, 84], [77, 67, 79.6, 84], [84.8, 66, 87.4, 84], [77, 61, 89, 64], [83, 55, 96, 59.6], [83, 49, 92, 52.4], [83, 42, 96, 45.4], [83, 35, 92, 38.4], [83, 28, 96, 32], [92, 3, 96, 32],
  // three stones on top, a gate, the middle stone
  [45, 86, 49.4, 90.6], [51, 86, 55.4, 90.6], [57, 86, 61.4, 90.6],
  [34, 78, 72, 81], [34, 62, 36.6, 81], [69.4, 56, 72, 81], [39, 72, 67, 75], [39, 62, 41.6, 75], [64.4, 56, 67, 75], [48, 50, 58, 65],
  // three basins, one in the other
  [28, 27, 77, 30.4], [28, 27, 30.6, 59], [74.4, 27, 77, 57], [28, 56, 41, 59], [66, 54, 77, 57],
  [34, 35, 72, 38], [34, 35, 36.6, 51.4], [69.4, 35, 72, 50], [34, 48.4, 41, 51.4], [66, 47, 72, 50],
  [39, 41, 67, 44], [39, 41, 41.4, 46.4], [64.6, 41, 67, 46],
  // the foot
  [10, 3, 34, 8], [16, 12, 34, 15], [16, 12, 18.6, 28.4], [16, 25.4, 22, 28.4], [20.6, 18, 34, 21], [20.6, 18, 23, 23.4],
  [38, 3, 44.6, 15.6], [46.2, 3, 52.8, 15.6], [54.4, 3, 61, 15.6], [62.6, 3, 69, 15.6],
  [72, 12, 88.6, 15], [86, 12, 88.6, 25.4], [82.6, 22.4, 88.6, 25.4], [72, 17.6, 84, 20.4], [81.6, 17.6, 84, 22],
]
const roof = 8.2
function ornament(w, kit) {
  const { ALWAYS } = kit.levels,
    low = roof + 0.3,
    W = w.length / 100,
    H = (w.height - low) / 100
  w.stone({ tone: soot, course: 0.6 })
  for (const [l, b, r, t] of bars)
    w.quad([[l * W, low + b * H, 0.03], [r * W, low + b * H, 0.03], [r * W, low + t * H, 0.03], [l * W, low + t * H, 0.03]], straw, { kind: 'ashlar', level: ALWAYS })
}

// Two floors of glass: shop windows below, a gallery above, then the edge of the roof.
function pavilion(w, kit) {
  const { ALWAYS } = kit.levels,
    L = w.length,
    H = w.height,
    end = w.passages[0]?.from ?? L,
    n = Math.max(3, Math.round(end / 3.4)),
    step = end / n
  w.stone({ tone: 0x4a4644, kind: 'plaster' })
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * step
    if (i === (n > 5 ? 4 : 1)) w.door({ x, w: 2, h: 2.5, style: 'glass', frame: 'graphite', goods: 'grocery', leaves: 2 })
    else w.display({ x, w: step - 0.3, y: 0.3, h: 2.9, goods: i % 2 ? 'grocery' : 'wine', frame: 'graphite', bays: 2 })
  }
  w.box({ x: end / 2, y: 3.42, z: 0, w: end - 0.1, h: 0.74, d: 0.22, tone: 0x1d1d1f, level: ALWAYS })
  w.sign({ text: 'ԳԱՍՏՐՈՆՈՄ', x: Math.min(end / 2, 5.6), y: 3.54, z: 0.24, w: 4.4, h: 0.5, style: 'letters', fg: 'white' })
  const m = Math.round(L / 2.3)
  w.windows({ y: 4.4, w: L / m - 0.12, h: 2.3, count: m, panes: 'one', frame: 'graphite', sill: null })
  w.box({ x: L / 2, y: H - 1.36, z: 0, w: L + 0.5, h: 0.72, d: 0.5, tone: 0xb3a48a, level: ALWAYS })
  w.box({ x: L / 2, y: H - 0.62, z: 0, w: L + 1.6, h: 0.42, d: 1.15, tone: 0x37302c, level: ALWAYS })
}

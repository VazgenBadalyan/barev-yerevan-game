import { koghFront } from './koghHomes.js'
// Plans for long blocks, with one symbol per bay facing the public way.
// Open ironwork, enclosed loggias, stair stacks and paired bays share
// construction details with the blocks on Koghbatsi.
const plans = [
  [391333929, 0x967966, 0xceac89, 'tttwtttwtttwtttwtttwtt', 7],
  [32389041, 0xb99a80, 0xe5c5ae, 'lppswwlwswwppl', 3],
  [32389037, 0xac8065, 0xdcb08e, 'wwiwwsiwwlwwwwsiwwlwwiwww', 7],
  [488914718, 0xc29477, 0xf4d2af, 'wiisww', 3],
  [223099239, 0xca9071, 0xedc69e, 'wippwswppiw', 5],
  [223099253, 0xd1b597, 0xefd1a3, 'lpwswpl', 3],
  [33073773, 0xbd9e83, 0xe2d3b5, 'ppwlswlpp', 4],
  [33046285, 0xc38968, 0xe0b49a, 'iwiwiwwwsiwiwi', 8],
  [33073775, 0xcb926e, 0xe2b793, 'iwlwwiswwiwwli', 6],
  [520020796, 0xb48b6d, 0xe8c393, 'wiw', 0],
]
export const narApartments = new Map(
  plans.map(([id, wall, trim, rhythm, door]) => [
    id,
    { wall, trim, rhythm, door, style: 'narBlock', material: 0 },
  ]),
)
// Keep tight clearances in the lanes. Metalwork and gas pipes need at
// least 58 cm to the next boundary, a balcony needs the full 1.46 m.
export function narBlock(q, w, h, stores, tools) {
  const pattern = q.primary ? q.rhythm : q.floors > 6 ? 'wwswpp' : 'wwiw'
  if (!q.depth) return
  const bays = q.primary
    ? Math.min(q.rhythm.length, Math.max(1, Math.floor(w / 2.46)))
    : Math.max(1, Math.round(w / 3.53))
  if (q.depth === 1) {
    const { panel } = tools,
      step = h / q.floors
    for (let i = 0; i < bays; i++) {
      const x = w * ((i + 0.5) / bays - 0.5)
      for (let j = 0; j < q.floors; j++) {
        const y = j * step,
          l = Math.min(1.73, (w / bays) * 0.61)
        panel(q.trim, x, y + 0.69, y + step - 0.537, 0.014, l + 0.176, 1)
        panel(0xa7b6c6, x, y + 0.777, y + step - 0.61, 0.032, l, 6 + ((i + j) % 6))
      }
    }
    return
  }
  koghFront(
    { ...q, bays, pattern: q.depth < 3 ? pattern.replace(/[pil]/g, 'w') : pattern },
    w,
    h,
    stores,
    tools,
  )
  if (!q.primary || w < 16) return
  for (const s of [-1, 1]) {
    const x = s * (w * 0.5 - 0.353)
    tools.block(0x77544a, x, h * 0.5, 0.178, 0.114, h, 0.118)
    tools.block(0xa9a09a, x, 2.245, 0.197, 0.153, 0.219, 0.155)
  }
}
// Individually placed paint and gate details in the two small lanes.
export const narGates = new Map([
  [987731976, [0xb28670, 0x376266, 0x996052, 3.44]],
  [987731983, [0xc6a998, 0x903d38, 0x766b63, 3.35]],
  [987732008, [0xb38f72, 0x33546e, 0x915242, 3.93]],
  [987732010, [0xc7a18a, 0x473e3e, 0x8e7365, 3.71]],
  [987732016, [0xdeab83, 0x79473c, 0x966b61, 3.249]],
  [820494585, [0x957869, 0x4f7377, 0x726f67, 3.29]],
  [793174028, [0xd1a68c, 0x92462e, 0x715953, 3.22]],
  [948032325, [0xb57860, 0x38515d, 0xb15e4f, 3.74]],
  [488906420, [0xd39c83, 0x43676b, 0x9d5947, 3.19]],
  [987732085, [0xc4a485, 0x623d31, 0x934632, 3.67]],
  [987732037, [0xb4896b, 0x324860, 0x975848, 3.446]],
])
export function narDesign(id) {
  if (narApartments.has(id)) return narApartments.get(id)
  const plan = narGates.get(id)
  if (plan) {
    const [wall, paint, roof, spacing] = plan
    return { style: 'laneHouse', wall, paint, roof, spacing }
  }
}

// Towers of today: 9 to 23 floors, nearly all built after 2000. Five designs.
// The whole building follows one of them, each wall is divided into upright
// stripes, written as one letter per bay:
//   w  a window in the stone        s  a slot of dark glass with a balcony
//   g  glass from floor to floor    b  a bay of balconies in the second stone
//   -  stone without an opening
import { choose, dice } from './lowPlan.js'
import { surfaceOf } from '../houseFacts/index.js'

export const towerDesigns = ['slots', 'stacks', 'frame', 'bands', 'glass']
const work = new Set(['commercial', 'office', 'hotel', 'retail'])

// The second stone always stands out from the first one.
const deep = [0x7f6d5f, 0x8a6f5e, 0x6c625b, 0x94765f, 0x5f5c5a],
  pale = [0xd8cbb4, 0xcfc4b0, 0xe0d6c2]
const light = (c) => ((c >> 16) * 3 + ((c >> 8) & 255) * 6 + (c & 255)) / 2550
const rails = [0x34373b, 0x4a4e52, 0xdedfdc, 0x3b3532]

export function towerDesign({ id, profile: p }) {
  if (work.has(p.use)) return id % 2 ? 'glass' : 'bands'
  const n = dice(id, 1)
  // Towers of one estate are numbered in a row: the design changes with every
  // second one, the colours with each.
  return n < 0.31 ? 'slots' : n < 0.63 ? 'stacks' : n < 0.87 ? 'frame' : n < 0.94 ? 'bands' : 'glass'
}
let last = null,
  plan = null
export function towerPlan(building, style) {
  if (last === building) return plan
  const { id } = building
  const fact = building.fact?.type === 'tower' ? building.fact : null
  const design = towerDesigns.includes(fact?.design) ? fact.design : towerDesign(building)
  last = building
  plan = {
    id,
    design,
    wall: style.tint, // the far city shows the same colour, see wallTints.js
    surface: (fact && surfaceOf(fact)) || 34, // light slabs
    second: fact?.trim ?? choose(light(style.tint) > 0.64 ? deep : pale, id, 3),
    rail: choose(rails, id, 4),
    // Rails of glass or of steel bars, or a closed parapet of stone.
    guard: design === 'stacks' ? choose(['stone', 'stone', 'iron'], id, 5) : choose(['glass', 'glass', 'iron'], id, 5),
    frame: choose([0x33363a, 0x3f3a36, 0xe2e2de], id, 6),
    crown: choose(['pergola', 'storey', 'parapet'], id, 7),
    base: fact?.base ?? choose([0x4a4643, 0x5d544d, 0x7a7069, 0x968a7d, 0xb7a994], id, 8), // granite to travertine
  }
  return plan
}
// The letters of one wall, the same from the left and from the right.
export function stripes(design, w, id = 0) {
  const n = Math.max(1, Math.round(w / 3.35))
  if (w < 2.6) return '-'
  if (design === 'bands' || design === 'glass') return design === 'glass' ? 'g'.repeat(n) : 'r'.repeat(n)
  if (n === 1) return id % 2 ? 'w' : '-'
  if (n === 2) return 'ww'
  const half = Math.ceil(n / 2)
  // From the corner inwards.
  const tile = { slots: 'gsww', stacks: 'wbwwb', frame: 'wwbww' }[design]
  let out = ''
  for (let i = 0; i < half; i++) out += tile[i % tile.length]
  // Two balconies never touch in the middle.
  if (n % 2 === 0 && 'sb'.includes(out.at(-1))) out = out.slice(0, -1) + 'w'
  const back = [...out].reverse().join('')
  return out + (n % 2 ? back.slice(1) : back)
}

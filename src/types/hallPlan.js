import { choose, dice } from './lowPlan.js'
import { footprint } from './sovietPlan.js'

// Factories, depots and rows of garages: about 1,000 buildings, the largest
// 250 m long. Photos of the old works show tuff or concrete panels, one tall
// band of small steel panes high up in the wall, a few gates and little else.
const works = [0xb79a8a, 0xa98e80, 0xc0a591, 0xb5a08c]
const panels = [0xaaa59b, 0xb5afa2, 0xa39d93]
const blocks = [0x9d9a94, 0xa89f92, 0xb29a86, 0x8f8a84]

export function hallPlan({ id, h, pts, profile: p }) {
  const area = footprint(pts),
    big = h >= 5 && (area > 250 || h >= 8)
  if (!big) return { form: p.use === 'service' || p.use === 'kiosk' ? 'box' : 'garages', wall: choose(blocks, id, 1) }
  if (area < 1000 && h >= 6.5 && dice(id, 2) < 0.65) return { form: 'office', wall: choose(works, id, 1) }
  const concrete = dice(id, 3) < 0.4
  return { form: concrete ? 'panel' : 'works', wall: choose(concrete ? panels : works, id, 1) }
}

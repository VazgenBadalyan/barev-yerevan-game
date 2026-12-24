import { yard } from './sites.js'
import { houses, siteGround, paved, podium } from './yerazPlan.js'
import { lawns } from './yerazYards.js'

// Ground of the Yeraz quarter on the pavement tiles: paved streets round the
// finished houses, their gardens, and bare earth behind the site fence.
export function paintYeraz(c, x, z, size) {
  const q = yard.local(x, z),
    r = size * 0.75
  if (q.x < 0 - r || q.x > 740 + r || q.z < -190 - r || q.z > 110 + r) return
  const fill = (ring, colour) => {
    c.beginPath()
    for (const [u, v] of ring) c.lineTo(u, v)
    c.closePath()
    c.fillStyle = colour
    c.fill()
  }
  c.save()
  c.translate(yard.origin.x, yard.origin.z)
  c.rotate(yard.angle)
  for (const ring of paved) fill(ring, '#beb7ad')
  fill(siteGround, '#04a030')
  // The truck road is packed grit.
  c.strokeStyle = '#a4978a'
  c.lineWidth = 7
  c.lineJoin = 'round'
  c.beginPath()
  for (const [u, v] of [[645.5, 97], [640.5, 84], [640, 4], [684, -6], [684, -108], [655, -126], [645.5, -140]]) c.lineTo(u, v)
  c.stroke()
  fill([[podium.x - podium.w / 2, podium.z - podium.d / 2], [podium.x + podium.w / 2, podium.z - podium.d / 2], [podium.x + podium.w / 2, podium.z + podium.d / 2], [podium.x - podium.w / 2, podium.z + podium.d / 2]], '#d9d5cc')
  for (const h of houses) if (h.garden) fill(h.garden, h.stage === 'home' || h.stage === 'new' ? '#beb7ad' : '#04a030')
  for (const ring of lawns) fill(ring, '#6a987b')
  c.restore()
}

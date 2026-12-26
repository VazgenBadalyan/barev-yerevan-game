// Shops whose front was measured from photos and does not follow the general plan.
import { design } from './shopFronts.js'
import { cellOf } from './shopKinds.js'
import { glass, plain, written } from './shopSheet.js'

export const specialOf = (id, node, name, dress) => (node === 10781766406 ? 'plinth' : dress ? 'dress' : null)

function board(o, spot, l, r, lo, hi, d, tint, ink) {
  o.face(l, r, lo, hi, d, plain(tint))
  if (!spot) return
  const h = Math.min((hi - lo) * 1.1, (r - l - 0.1) / spot.long),
    y = (lo + hi) / 2
  o.face((l + r - spot.long * h) / 2, (l + r + spot.long * h) / 2, y - h / 2, y + h / 2, d + 0.022, written(spot, ink, { raised: false, light: 0.8 }))
}
export function drawSpecial(o, shop, find) {
  const plan = design(shop),
    name = find(plan.text, plan.font)
  if (shop.special === 'plinth')
    // Nalbandyan 5. Keep the shop's mapped entrance and sign but fit
    // the sign to the stone plinth below the colonnade.
    return board(o, name, -1.134, 1.134, 1.126, 1.552, 0.246, '#654934', '#fff4dc')
  // Asantore Dress: two display windows flank a narrow central door.
  board(o, name, -2.934, -0.089, 2.881, 3.326, 0.287, '#632335', '#f3d6a0')
  for (const centre of [-4.504, 1.493]) o.face(centre - 1.185, centre + 1.185, 0.094, 2.081, 0.172, glass(cellOf('clothes'), '#2a2b2d', 0.31, 2.37, 1.987))
}

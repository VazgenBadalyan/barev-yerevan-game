import { onAragats } from './aragatsSpot.js'
import { readSpot } from './wishSpot.js'
import pins from './cardPins.json' with { type: 'json' }
import views from '../server/views.json' with { type: 'json' }

// The photographed place nearest to a message, preferably one that looks the same way.
// The pictures are taken in the game and live in web/views, his head always at the same
// point so the bubble fits. views.json has [name, x, z, turn°] for each. Far from all of
// them the page shows Ararat, and the loading screen Republic Square. The climb up
// Aragats has a few pictures, and one of them always fits better than the city.
const reach = 110,
  climb = 3000
const picture = (view) => '/views/' + view[0] + '.jpg'
// Without taking lists apart: the loading screen runs this in browsers from 2019 too.
export function nearestView(spot, list = views) {
  let best = null,
    least = Infinity
  for (const view of spot ? list : []) {
    const far = Math.hypot(view[1] - spot.x, view[2] - spot.z),
      off = Math.abs(((((view[3] - (spot.yaw * 180) / Math.PI) % 360) + 540) % 360) - 180)
    if (far > (onAragats(spot) ? climb : reach) || far + off / 3 >= least) continue
    best = view
    least = far + off / 3
  }
  return best ? picture(best) : ''
}

// The picture for a link that opens somewhere in the city: ?start=wish&at=… or
// ?start=card&card=… Highlights without a picture of their own show the nearest place.
export function linkedView(search) {
  const query = new URLSearchParams(search),
    start = query.get('start')
  if (start === 'wish') return nearestView(readSpot((query.get('at') || '').split(',')))
  const pin = start === 'card' && pins.find((q) => q[0] === query.get('card'))
  if (!pin) return ''
  const own = views.find((q) => q[0] === pin[0])
  return own ? picture(own) : nearestView({ x: pin[1], z: pin[2], yaw: (pin[3] * Math.PI) / 180 })
}

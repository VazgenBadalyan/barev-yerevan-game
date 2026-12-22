import { frame } from './sites.js'
import { westShops } from './kondPlan.js'

// The three counters at 40 share a frontage, not an order radius.
// The two shops already in the Saryan walk keep their original till positions.
const collective = frame(-6176.2, 3262.7, 0.746)
const passage = frame(-5939.1, 3486.75, 0.74506)
function counter(id, name, hy, site, u, z, viewU, viewZ, items, story, aliases) {
  const door = site.world(u, z),
    pos = site.world(viewU, viewZ)
  const view = { ...pos, visit: true, yaw: Math.atan2(door.x - pos.x, pos.z - door.z), pitch: 0.117 }
  const entrance = { ...door, yaw: site.angle, pitch: 0.034, visit: true }
  return {
    id,
    name,
    hy,
    aliases,
    ...view,
    lookout: view,
    walk: [view],
    entrance,
    story,
    guide: 'Press E by the entrance to order',
    cafe: { ...door, name, district: 'ՊՈՒՇԿԻՆ', items },
  }
}
export const mov = counter(
  119521906,
  'Mov · No. 12',
  'Մով · Պուշկինի 12',
  passage,
  -6.17,
  -1.48,
  -5.82,
  9.89,
  [
    ['Herb salad with chanakh', 900, 28],
    ['Slow-cooked lamb and lavash', 1850, 70],
  ],
  'Find the blue awnings next to Dolmama. Step under the arch and follow the lights to the entrance.',
  ['Mov Restaurant', 'Pushkin 12', 'Մով'],
)
export const minas = counter(
  470727771,
  'Minas Cocktail Room',
  'Մինաս · Պուշկինի 40',
  collective,
  -13.84,
  2.14,
  -11.82,
  5.413,
  [
    ['Tarragon fizz', 850, 31],
    ['Pomegranate sour', 1250, 44],
  ],
  'The cocktail room is part of Collective. Look for the painted hills and the lamps on the left of the shared entrance.',
  ['Minas', 'Collective', '40 Pushkin'],
)
export const gallia = counter(
  470727771,
  'Gallia',
  'Գալիա · Պուշկինի 40',
  collective,
  -6.89,
  2.18,
  -7.14,
  14.78,
  [
    ['Margherita', 1400, 53],
    ['Rocket and prosciutto pizza', 1850, 70],
  ],
  'Look for the tall door in the pleated stone surround. This is the shared entrance for Collective. The terrace runs along Pushkin.',
  ['Gallia Pizza', 'Collective', 'Pushkin 40'],
)
export const extraMeals = [mov, minas, gallia]
export function existingMeal(key) {
  const q = westShops.find((c) => c.key === key)
  const site = frame(-6000 + q.x, 3000 + q.z, q.angle)
  const pos = site.local(-6000 + q.u, 3000 + q.v)
  return counter(q.id, q.name, q.hy, site, 0, key === 'dolma' ? 0.8 : 1.44, pos.x, pos.z, q.items, '', [
    q.name + ' Yerevan',
  ])
}

import { frame } from './sites.js'

// Edge 4 of the old Triumph footprint faces Isahakyan. Positive Z is the street.
export const ai9ID = 430091920
export const ai9Frame = frame(-6000 + 403.75, 3000 - 363.5, Math.atan2(-14.2, -24.1))
const at = (x, z, yaw, pitch) => ({ ...ai9Frame.world(x, z), yaw: ai9Frame.angle + yaw, pitch, visit: true })
const door = at(1.9, 2.46, 0, 0.042)
const view = at(-4.72, 16.44, 0.327, 0.148)
export const ai9Stop = {
  id: ai9ID,
  ...view,
  lookout: view,
  walk: [view],
  entrance: door,
  viaView: true,
  name: 'AI9 Startup Campus',
  hy: 'AI9 · Իսահակյան 9',
  aliases: ['AI9', 'AI 9', '9 Isahakyan', 'Boxx', 'Circular Park campus', 'Triumph'],
  guide: 'Look for the red entrance across from the school. Coffee at BOXX.',
  cafe: {
    ...door,
    name: 'BOXX · AI9',
    district: 'ԻՍԱՀԱԿՅԱՆ',
    items: [
      ['Espresso', 700, 23],
      ['Iced latte', 1150, 35],
    ],
  },
}
export function campusClear(x, z) {
  if (Math.abs(x - 404) > 34 || Math.abs(z + 363) > 40) return false
  const q = ai9Frame.local(x - 6000, z + 3000)
  return (Math.abs(q.x) < 14.4 && q.z > 0 && q.z < 4.6) || (Math.abs(q.x) < 9.8 && q.z < -20 && q.z > -29)
}

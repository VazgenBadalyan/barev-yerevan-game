import { hill } from './sites.js'
import { kozern } from './kozernPlan.js'

// One set of metre offsets from the foot of the Cascade, shared by actors,
// checkpoints and shortcuts. All external positions are in the city frame.
export const aniAtGarden = hill.world(-7.95, 19)
export const filmByCat = hill.world(10.82, 22.21)
export const gtAtGarden = { ...hill.world(8.4, 12.4), yaw: hill.angle - Math.PI / 2 }
export const gardenCircuit = [
  [-16, 13],
  [-22, 19],
  [-22.6, 48],
  [-22.6, 83],
  [-22.9, 116],
  [-23.2, 154],
  [-23.4, 198],
  [-19, 206],
  [13, 206],
  [20.7, 200],
  [21.5, 154],
  [22.4, 119],
  [23, 81],
  [23, 41],
  [23, 19],
  [18, 12.5],
  [6, 12.5],
].map(([x, z]) => hill.world(x, z))

// Turn west off the Tamanyan promenade. Cross to the north side of
// Baghramyan, follow its bend uphill, then use the main gate crossing.
const walk = [
  [-9.15, 90.45],
  [-12, 93.6],
  [-17.7, 93.55],
  [-23, 91.1],
  [-86, 95.3],
  [-108, 96.2],
  [-165.1, 105.1],
  [-225.1, 24.97],
  [-240.9, 5.1],
  [-252.8, -8.1],
  [-270.8, -26.7],
  [-294.3, -46.7],
  [-323.6, -68.4],
  [-354, -85.4],
  [-399, -104],
  [-430.6, -113.7],
  [-463, -120.5],
  [-512, -125.7],
  // Leave room for the taxi rank at the near end of the Assembly drive.
  [-509.5, -119.4],
  [-510.9, -101.5],
  [-516.8, -99.6],
].map(([x, z]) => hill.world(x, z))
const gate = kozern[0].lookout
walk.push(gate)
const lookout = { ...walk[0], yaw: hill.angle - 1.15, pitch: 0.06, visit: true }
export const parliamentWalk = {
  ...gate,
  name: 'Cascade to Parliament',
  hy: 'Կասկադից Ազգային ժողով',
  aliases: ['Walk from Cascade', 'Isahakyan to Baghramyan'],
  tour: 'Walk to Parliament',
  guide: 'Hold W · Left on Isahakyan, then right up Baghramyan. Steer to explore on your own.',
  curb: hill.world(-9.15, 96),
  lookout,
  courtRoute: true,
  walk,
}

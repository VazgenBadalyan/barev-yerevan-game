// The people of the winter: skaters on Swan Lake, sellers in the houses of the fairs
// and visitors before the counters. Positions only, actors.js brings them to life.
import { places } from './winterPlan.js'

const { PI, sin, cos, atan2, hypot, max } = Math
const [, fair, rink, seasons] = places

// The skaters go round against the clock on four ovals inside the long shape of the
// pond, clear of the fence and of the island with its footbridge.
const middle = { u: 63, v: 61 },
  lean = 2.5
export function oval(k, a) {
  const long = 13.6 + (k % 4) * 4.9,
    wide = long * 0.45
  const x = long * cos(a),
    y = wide * sin(a),
    dx = -long * sin(a),
    dy = wide * cos(a)
  const c = cos(lean),
    s = sin(lean)
  const p = rink.frame.world(middle.u + x * c - y * s, middle.v + x * s + y * c),
    q = rink.frame.world(middle.u + (x + dx) * c - (y + dy) * s, middle.v + (x + dx) * s + (y + dy) * c)
  return { x: p.x, z: p.z, yaw: atan2(q.x - p.x, q.z - p.z), rate: 1 / hypot(dx, dy) }
}
// Everybody on one oval has the same pace, so nobody runs through anybody.
export const skaters = Array.from({ length: 11 }, (_, k) => ({ i: [2, 5, 3, 1, 6, 4, 0, 2, 3, 5, 6][k], k, angle: (k % 4) * 0.9 + (k >> 2) * 2.1 + (k % 3) * 0.2, speed: 2 + (k % 4) * 0.46 }))

// `strength` 0 stands still. The arms stay free when a snowball is in the hand.
export function skating(b, phase, strength, arms = true) {
  const s = sin(phase)
  for (const [side, out] of [['L', 1], ['R', -1]]) {
    const push = max(0, out * s) * strength
    b['UpperLeg_' + side].rotation.set(-0.3 * strength + 0.72 * push, 0, out * (0.04 + 0.42 * push))
    b['LowerLeg_' + side].rotation.set(0.5 * strength + 0.1 * push, 0, 0)
    if (!arms) continue
    b['UpperArm_' + side].rotation.x += out * s * 0.62 * strength
    b['UpperArm_' + side].rotation.z += out * 0.2 * strength
    b['LowerArm_' + side].rotation.x -= 0.42 * strength
  }
  b.Spine.rotation.x += 0.27 * strength
  b.Head.rotation.x -= 0.17 * strength
}

const lines = {
  // In the order of the boards over the counters.
  seller: [
    'Տաք գինի՜։ Hot wine with cinnamon and orange. Careful, it’s hot!',
    'Նվերներ ունենք։ Something for everybody. I’ll wrap it for you.',
    'Մեղր, չիր… Honey from Lori, dried apricots from Ararat. Try one!',
    'Տաք գաթա՜։ Take one for the way, it’s still warm.',
    'Ձեռքի գործ ա։ My mother knitted these. Your ears will thank you.',
    'Մեղրամոմ ա։ Real beeswax. Smell it!',
    'Սո՞ւրճ, թե՞ թեյ։ Coffee, or thyme tea from the mountains?',
    'Տոնածառի խաղալիքներ։ Glass toys, like the ones on grandmother’s tree.',
  ],
  guest: [
    'Every year I say I’ll only look. Every year I go home with three bags.',
    'Ձմեռ Պապիկին տեսա՞ր։ Have you seen Dzmer Papik? The children are asking.',
    'First the fair, then the rink. That’s our tradition.',
  ],
  skater: ['Երևանի կենտրոնում սառույց։ Ice in the middle of Yerevan! In July there are boats here.', 'Hold on to the fence, the first round is the hardest.'],
}
export const fairPeople = []
function crew(place, make, every, start) {
  const stalls = place.things.filter((t) => t.make === make)
  stalls.forEach((t, n) => {
    if ((n + start) % every) return
    // Behind the counter, and one or two before it with a little room for the player.
    const at = (a, d) => place.frame.world(t.x + a * cos(t.yaw) + d * sin(t.yaw), t.z - a * sin(t.yaw) + d * cos(t.yaw))
    const yaw = t.yaw - place.frame.angle,
      k = fairPeople.length
    fairPeople.push({ i: [4, 5, 2, 3][k % 4], ...at(0.45, 0.3), yaw, role: 'offer', line: lines.seller[t.o.kind % 8], seller: true })
    fairPeople.push({ i: [3, 0, 6, 1, 5][k % 5], ...at(-0.42, 1.95), yaw: yaw + PI + 0.2, role: 'browse', line: lines.guest[k % 3] })
    if (n % 2) fairPeople.push({ i: [2, 4, 5][k % 3], ...at(0.5, 2.15), yaw: yaw + PI - 0.35, role: 'coffee', line: lines.guest[(k + 1) % 3] })
  })
}
crew(fair, 'house', 4, 1)
crew(rink, 'house', 3, 0)
crew(seasons, 'kiosk', 4, 2)
export const skaterLine = (k) => lines.skater[k % 2]

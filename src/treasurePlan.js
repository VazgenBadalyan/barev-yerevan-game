import { market } from './vernissagePlan.js'
import { metroFloor } from './metroCourt.js'

export const stall = { ...market.world(-0.99, 44), yaw: market.angle - 1.867, pitch: -0.108, visit: true }
export const nearCamera = (p) => Math.hypot(p.x - stall.x, p.z - stall.z) < 1.83
export const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export const bearing = (a, b) => Math.atan2(b.x - a.x, a.z - b.z)

// Each walk begins at the previous exposure. The last one uses the park
// staircase and continues below street level. A player above it cannot win.
const turns = [
  [
    [-0.99, 44],
    [0, 36],
    [-4.65, 31],
    [-4.9, 21],
    [-6.76, 6],
    [-1.23, -10],
    [-1.4, -15],
    [-14, -16],
    [-23.7, -16.8],
  ],
  [
    [-23.7, -16.8],
    [-9, -24],
    [-6, -36],
    [-6, -50],
    [-8, -61],
    [-8, -72],
    [-3.64, -80],
    [-1.53, -87],
  ],
  [
    [-1.53, -87],
    [-1.65, -110],
    [12.45, -110],
    [15, -116],
    [21, -122],
    [34, -129],
    [49, -132],
    [60.2, -136.4],
    [67, -139.16],
    [71, -140.75],
    [78, -143.55],
    [81, -146],
    [82, -153],
  ],
]
export const frames = [
  [
    'House',
    'The corner hotel',
    'Cross Hanrapetutyan. Look for a curved balcony and four dark columns.',
    -2.131,
    0.254,
    2.62,
  ],
  [
    'First',
    'The carved rose',
    'Pass the bronze cloak and the first fountain. Look right for the spiral on the second stone.',
    1.19,
    -0.032,
    1.86,
  ],
  [
    'Below',
    'Sky underground',
    'Turn right before the square pool. Follow the Մ sign downstairs to the open sky.',
    0.57,
    0.21,
    2.92,
  ],
].map(([file, title, clue, a, pitch, radius], i) => {
  let y = 0
  const route = turns[i].map(([x, z]) => {
    const p = market.world(x, z)
    y = metroFloor(p.x, p.z, y) ?? 0
    return { ...p, y }
  })
  return { file, title, clue, route, ...route.at(-1), yaw: market.angle + a, pitch, radius }
})
export function align(frame, p, yaw, pitch) {
  const distance = gap(p, frame)
  // The stone is close to the player. Correct parallax for a person standing
  // off-centre so the reticle still points at the carving.
  const range = frame.file === 'First' ? 5.14 : frame.file === 'House' ? 24 : 22
  const dx = frame.x + range * Math.sin(frame.yaw) - p.x,
    dz = p.z - frame.z + range * Math.cos(frame.yaw)
  const turn = angle(Math.atan2(dx, dz) - yaw),
    tilt = Math.atan2(range * Math.tan(frame.pitch), Math.hypot(dx, dz)) - pitch
  const near = distance < frame.radius && Math.abs(p.y - frame.y) < 0.8
  const match = near && Math.abs(turn) < 0.171 && Math.abs(tilt) < 0.128
  const sharp = match && distance < 1.1 && Math.abs(turn) < 0.074 && Math.abs(tilt) < 0.066
  return { distance, near, turn, tilt, match, sharp }
}
// Project onto the nearest leg, then follow the next bend. Use the nearest
// point itself if the player has strayed off the path.
export function nextBend(route, p) {
  let best = Infinity,
    result
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1],
      b = route[i],
      dx = b.x - a.x,
      dz = b.z - a.z
    const u = Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz)))
    const q = { x: a.x + u * dx, z: a.z + u * dz }
    const d = gap(p, q)
    if (d <= best) {
      best = d
      result = d > 2.4 ? q : gap(p, b) < 0.82 && route[i + 1] ? route[i + 1] : b
    }
  }
  return { point: result, offset: best }
}
export function deal(choice, offer, cash) {
  if (choice === 'borrow' || cash < 850)
    return { price: 0, loan: true, line: 'Take it on loan. I get the first print. You get the adventure.' }
  if (choice === 'inspect')
    return { offer: 1100, line: 'A scratch? That’s my signature. All right, eleven hundred.' }
  if (choice === 'bid')
    return offer === 1800
      ? { offer: 1350, line: 'Eight hundred? The lens cap alone has been to Paris. Make it 1,350.' }
      : {
          price: offer === 1100 ? 850 : Math.min(cash, 1100),
          line: 'Լավ, լավ։ The film is yours too. Three frames left on it.',
        }
  if (offer > cash) return { offer, line: 'Short on cash? Borrow it and bring me the first print.' }
  return { price: offer, line: 'Sold! Wait a minute. There’s a roll in here from my last walk home.' }
}
export const density = (t) => 0.5 - 0.5 * Math.cos(t * 2.63)
export const printable = (n) => n >= 0.59 && n <= 0.845
export function bounty(shots, loan) {
  return (loan ? 850 : 2600) + shots.filter((s) => s.sharp).length * 250
}

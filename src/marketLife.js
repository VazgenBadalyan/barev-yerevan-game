import { market } from './vernissagePlan.js'
import { serve } from './marketSales.js'
import { skating } from './winterPeople.js'

// Local metres. Leave a clear lane down the centre of every aisle.
export const neighbours = []
function person(i, role, x, z, dx, dz = 0, speed = 0) {
  neighbours.push({
    i,
    role,
    p: market.world(x, z),
    q: speed ? market.world(x + dx, z + dz) : market.world(x, z),
    yaw: Math.atan2(dx, dz) - market.angle,
    speed,
  })
}
for (const [j, z] of [
  45, 56, 71, 89, 102, 113, 131, 145, 158, 174, 185, 227, 238, 258, 276, 289, 304, 315,
].entries()) {
  const side = j % 3 === 1 || j === 6 ? -1 : 1
  // Face each other across a real counter. Leave the 9.8 m line clear
  // and a second spot beside the customer for the player.
  const outer = j % 2 === 0
  const out = outer ? -side : side
  const counter = (outer ? 14.64 : 4.92) * side
  person([4, 5, 2, 3][j % 4], 'offer', counter + 1.156 * out, z, out)
  person([5, 3, 6, 0][j % 4], 'browse', counter + 3.12 * out, z + 1.12, -out, -0.44)
}
for (const [i, x, z] of [
  [5, 1.91, 45.26],
  [4, -1.91, 56.78],
  [2, 1.91, 68.22],
  [3, -1.93, 86.84],
  [0, 1.9, 145.85],
  [5, -1.9, 163.12],
  [2, 1.84, 227.12],
  [4, -1.92, 257.12],
  [2, 1.96, 280.12],
  [3, -1.87, 312.88],
])
  person(i, 'haggle', x, z, Math.sign(x))
for (const [x, z, to, speed] of [
  [-9.4, 38.7, 74, 0.94],
  [9.62, 110, 66, 1.05],
  [-9.35, 127, 181, 0.96],
  [9.44, 287, 232, 1.12],
  [-9.5, 319, 280, 1.16],
]) {
  person(2, 'walk', x, z, 0, to - z, speed)
  person(4, 'walk', x + Math.sign(x) * 0.94, z + 0.14, 0, to - z, speed)
}
for (const [i, x, z, dx, dz, role] of [
  [2, -2.89, 36.8, -1, 1, 'chat'],
  [3, -3.79, 37.55, 1, -1, 'chat'],
  [5, 4.81, 36.3, -1, 0.3, 'photo'],
  [4, -11.7, 38.97, 0, -1, 'offer'],
  [5, -15.2, 38.95, 0, -1, 'offer'],
  [6, -10.58, 36.86, -0.3, 1, 'browse'],
  [3, -16.32, 36.95, 0.4, 1, 'haggle'],
  [4, -11.39, 30, 1, 0, 'nardi'],
  [3, -9.81, 30, -1, 0, 'nardi'],
  [2, 1.82, 165.24, 1, 0.2, 'coffee'],
  [4, 1.41, 164.12, 1, 1, 'coffee'],
  [5, 1.73, 163, 0.3, 1, 'coffee'],
  [0, -5.42, 216, -1, 0.45, 'chat'],
  [3, -6.4, 216.47, 1, -0.45, 'chat'],
  [5, 3.77, 207, 0, -1, 'photo'],
  [2, 2.8, 325.71, -0.3, -1, 'photo'],
  [4, -6, 325.8, -1, 0.7, 'chat'],
  [0, -7.2, 326.4, 1, -0.5, 'chat'],
  [4, 74.8, 89.9, 1, 0, 'nardi'],
  [6, 76.4, 89.9, -1, 0, 'nardi'],
  [5, 69.55, 105.1, 1, -0.3, 'yard'],
  [2, 70.85, 104.9, -1, 0, 'yard'],
  [3, 84.3, 96, 1, 0.3, 'court'],
  [6, 98.3, 102, -1, -1, 'court'],
  [4, 24.7, -41, 0.7, -1, 'yard'],
  [2, 25.8, -41.7, -1, 0.8, 'chat'],
])
  person(i, role, x, z, dx, dz)
person(3, 'walk', 75, 101.8, 7, -0.25, 1.03)
person(5, 'walk', 30.8, -62, -0.34, 29, 0.96)
person(0, 'walk', -3.8, 33.6, -0.9, -13, 1.1)
person(6, 'walk', -6.3, 21, -0.3, 8, 0.97)
// Cross at the gaps, not through the wooden partitions.
for (const [i, x, z, dx, speed] of [
  [4, -8.55, 39.87, 17.45, 1.06],
  [5, -9.31, 40.22, 17.45, 1.06],
  [3, 9.85, 80.17, -19.16, 1.11],
  [2, 9.2, 119.15, -18.62, 0.85],
  [4, -9.32, 152.3, 17.87, 1.02],
  [2, 9.14, 247.5, -18.32, 0.88],
  [3, -9.7, 297.2, 19.1, 1.28],
])
  person(i, 'walk', x, z, dx, 0, speed)
person(5, 'walk', 0.38, 40.99, 0, 27.7, 0.98)
person(4, 'walk', -0.41, 41.03, 0, 27.7, 0.98)
person(2, 'walk', -0.3, 91.87, 0, -38.2, 1.17)
person(4, 'chat', 4.08, 18.35, 1, 0.3)
person(2, 'chat', 5.23, 18.71, -1, -0.3)
person(4, 'chess', -11.39, 22.92, 1)
person(5, 'cross', 30.24, 296.5, 7.13, -0.04, 1.09)
person(3, 'cross', 39.63, 21.2, -9.61, 0.07, 1.19)
person(4, 'photo', 1.49, -101.3, 1, -0.08)
person(5, 'chat', -9.32, -78.64, 1, 0.21)
person(6, 'chat', -8.26, -78.43, -1, -0.21)
person(3, 'walk', -2, -109, 0, 27, 0.83)
person(2, 'walk', 11.12, -52, -0.05, -66, 1.09)
const lines = {
  skate: ['Սահենք։ Let’s skate!'],
  cross: ['Կանցնե՞նք։ Let’s cross while they’re stopped.'],
  chess: ['Շախմատ խաղա՞նք։ You take white.'],
  offer: [
    'Բարև, ջան։ Take a closer look. My brother makes these by hand.',
    'Քեզ համար՝ կես գնով։ Half price for you. Just don’t tell my wife.',
    'Մոտ արի։ Come closer, the good ones are in the back.',
  ],
  browse: [
    'Մի րոպե։ I said I’d only be a minute. That was two rows ago.',
    'My grandmother has one just like that. She says hers is older.',
  ],
  haggle: [
    'Մի քիչ էժան չի՞ լինի։ I’m trying to get him down another thousand.',
    'He said it was his last one yesterday, too.',
  ],
  photo: ['Մի վայրկյան։ Can you step to the left? I want both rows in the picture.'],
  coffee: ['Երկու սուրճ, խնդրում եմ։ One for me and one for the lady who saved my place.'],
  nardi: [
    'Շեշ ու բեշ։ Six and five! Now watch what he does with those two pieces.',
    'Նարդի խաղա՞նք։ He still owes me a coffee from yesterday.',
  ],
  yard: [
    'Մեր բակն է։ This is our yard. The court is just past the swings.',
    'Careful with the ball. I just hung that washing.',
  ],
  court: ['Դե՛, նետի՛ր։ Stand on the white dot and shoot when the marker hits the middle.'],
  chat: [
    'Սուրճ խմե՞նք։ There’s coffee halfway down the middle aisle.',
    'Look for the passage between 14/1 and 14/2. We play ball in there.',
  ],
  walk: [
    'Where’s the court? Turn by the end of the first row and cross Aram.',
    'Միասին գնա՞նք։ We’re walking down to Khanjyan.',
  ],
}
export function localRole(person, role, n) {
  person.role = role
  person.phase = n * 2.39996
  person.facing = person.body.group.rotation.y
  const replies = lines[role]
  person.body.group.userData.marketLine = replies[n % replies.length]
}
// Applied after the rig resets to the neutral gait. Never pull a pocketed
// hand out of a scan, and keep both feet planted while reaching.
export function gesture(person, attention = 0) {
  const { role, phase: t, body } = person,
    b = body.bones
  if (body.counter) return serve(body, t, attention)
  const motion = Math.max(0, Math.sin(t * 1.32)) ** 2
  const look = body.group.userData.talking ? 0 : 1
  if (role === 'walk' || role === 'cross') return
  if (role === 'skate') return skating(b, t * 1.5 + person.index, Math.min(1, (person.pace || 0) / 1.6), body.canLift)
  b.Head.rotation.x +=
    look * (role === 'browse' || role === 'nardi' ? 0.34 : 0.08) * (0.75 + 0.25 * Math.cos(t * 2))
  b.Chest.rotation.y += 0.092 * Math.sin(t * 1.28)
  b.Spine.rotation.x += role === 'browse' ? 0.115 + 0.06 * motion : 0.025
  if (role === 'nardi' || role === 'chess') {
    body.root.position.y -= 0.397
    b.Spine.rotation.x += 0.19
    for (const arm of ['L', 'R']) {
      b['UpperLeg_' + arm].rotation.x = -1.47
      b['LowerLeg_' + arm].rotation.x = 1.48
    }
  }
  if (!body.canLift) return
  if (role === 'photo') {
    const up = 0.5 + 0.5 * Math.tanh(3 * Math.sin(t))
    for (const arm of ['L', 'R']) {
      b['UpperArm_' + arm].rotation.x -= 0.86 * up
      b['LowerArm_' + arm].rotation.x -= 1.58 * up
      b['LowerArm_' + arm].rotation.z += (arm === 'R' ? 1 : -1) * 0.59 * up
    }
  } else if (role === 'nardi' || role === 'chess') {
    b.UpperArm_R.rotation.x -= 0.43 + 0.71 * motion
    b.LowerArm_R.rotation.x -= 0.73 - 0.33 * motion
    b.LowerArm_L.rotation.x -= 1.1
  } else if (
    role === 'coffee' ||
    role === 'haggle' ||
    role === 'browse' ||
    role === 'offer' ||
    role === 'chat' ||
    role === 'yard'
  ) {
    b.UpperArm_R.rotation.x -= 0.08 + (role === 'offer' ? 0.76 : role === 'browse' ? 0.21 : 0.33) * motion
    b.LowerArm_R.rotation.x -= (role === 'coffee' ? 0.87 : 0.22) + (0.85 + 0.12 * Math.sin(5 * t)) * motion
    b.UpperArm_R.rotation.z -= 0.085 * motion
    if (person.cup) person.cup.rotation.x = -b.LowerArm_R.rotation.x - b.UpperArm_R.rotation.x
  }
}

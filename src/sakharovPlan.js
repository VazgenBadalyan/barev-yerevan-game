import { frame } from './sites.js'

// Centre of the mapped segments in the roundabout. Keep the two arcs
// of parking off the through lanes, including the Vardanants exit.
export const island = frame(-6000 + 180.55, 3000 + 586.3, 0.922)
export const planterRadius = 4.65
export const rim = Array.from({ length: 20 }, (_, i) => {
  const angle = (i * Math.PI) / 10
  return { x: 4.33 * Math.sin(angle), z: -4.33 * Math.cos(angle), angle, w: 0.715, d: 0.31, y: 0, top: 0.92 }
})
rim.push({ x: 0, z: 0, w: 0.39, d: 0.39, y: 0, top: 4.51 })
export const squareCars = [
  [155.5, 572.6, 1, -0.66],
  [158, 570.7, 3, -0.66],
  [160.6, 568.68, 2, -0.66],
  [165.8, 564.6, 4, -0.66],
  [168.5, 562.5, 6, -0.66],
  [173.85, 558.3, 2, -0.66],
  [202.2, 602.8, 5, 2.49],
  [204.9, 600.8, 1, 2.49],
  [207.6, 598.8, 3, 2.49],
  [213.5, 594.38, 6, 2.49],
  [216.3, 592.3, 4, 2.49],
]
export const squareWalkers = [
  [5, 153, 568.5, 177, 549.82, 1.12],
  [2, 179, 549.54, 157, 566.66, 1.27],
  [4, 201.5, 608.4, 229, 588.02, 1.08],
  [0, 97, 654.25, 139.55, 621.08, 1.31],
]
export const squareTrees = [
  [150.5, 572.8, 7.6, 1],
  [163.44, 563.36, 7.18, 2],
  [176.74, 553.1, 9.2, 1],
  [199.07, 608.13, 6.77, 2],
  [210.55, 597.7, 8.4, 1],
  [220.29, 590.7, 7.54, 2],
]
function stop(name, hy, x, z, tx, tz, pitch, aliases) {
  const p = { x: x - 6000, z: z + 3000, yaw: Math.atan2(tx - x, z - tz), pitch, visit: true }
  return { name, hy, aliases, ...p, lookout: p, walk: [p] }
}
export const squareStops = [
  stop('Sakharov Square', 'Սախարովի հրապարակ', 175.45, 590, 180.55, 586.3, 0.042, [
    'Andrei Sakharov',
    'Սախարով',
    'Sakharov monument',
  ]),
  stop('Old Treasury', 'Հին գանձատուն', 120, 617, 126, 636, 0.157, [
    'Nalbandyan 48',
    '48 Nalbandyan',
    'Նալբանդյան 48',
  ]),
  stop('Nalbandyan 50', 'Նալբանդյան 50', 185, 591.8, 219, 597, 0.09, ['50 Nalbandyan']),
]

export function squareAsphalt(c, x, z, r) {
  if (Math.abs(x - island.origin.x) > r + 55 || Math.abs(z - island.origin.z) > r + 55) return
  c.save()
  c.translate(-6000, 3000)
  function polygon(points, paint) {
    c.beginPath()
    for (const [x, z] of points) c.lineTo(x, z)
    c.closePath()
    c.fillStyle = paint
    c.fill()
  }
  const apron = [
    [130, 599],
    [143, 589],
    [157, 570],
    [176, 555],
    [193, 556],
    [212, 542],
    [226, 560],
    [229, 590],
    [193, 617],
    [157, 629],
    [145, 614],
  ]
  polygon(apron, '#b8afa7')
  const road = [
    [134, 601],
    [150, 587],
    [152, 572],
    [177, 553],
    [188, 566],
    [205, 557],
    [219, 567],
    [220.5, 591.4],
    [199, 607.5],
    [184.5, 611],
    [158, 624],
    [146, 612],
  ]
  polygon(road, '#686b72')
  c.translate(180.55, 586.3)
  c.rotate(-0.664)
  // Chevrons separate arriving traffic from the short parking lanes.
  for (let i = 0; i < 2; i++) {
    c.rotate(Math.PI)
    c.save()
    c.beginPath()
    c.moveTo(17, -2)
    c.lineTo(34, -1)
    c.lineTo(17, 2)
    c.closePath()
    c.strokeStyle = '#d7cdbc'
    c.lineWidth = 0.18
    c.stroke()
    c.clip()
    c.fillStyle = '#d4c39b'
    for (let k = 0; k < 10; k++) {
      c.save()
      c.translate(17 + 1.8 * k, 0)
      c.rotate(-0.48)
      c.fillRect(-0.42, -4, 0.84, 8)
      c.restore()
    }
    c.restore()
  }
  c.beginPath()
  c.arc(0, 0, 7.38, 0, 2 * Math.PI)
  c.fillStyle = '#928a7f'
  c.fill()
  c.strokeStyle = '#ece4ce'
  c.lineWidth = 0.23
  c.stroke()
  c.restore()
}

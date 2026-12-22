// Forecourt of Nor Dzoraberd on the gorge side of Dzorapi.
// Keep the ground, parking spaces and the driveable vehicles in one frame.
const yaw = 0.565,
  cos = Math.cos(yaw),
  sin = Math.sin(yaw)
const origin = [-1463.6, 462.2],
  pitch = 2.924
export const courtParking = [
  [-1, 1, 0xaeb8c0],
  [1, 3, 0x37363c],
].map(([i, model, tint]) => [origin[0] + pitch * cos * i, origin[1] + pitch * sin * i, -yaw, model, tint])
export const pool = { x: -7442.6, z: 3470.3, r: 2.81 }
export function poolFloor(x, z) {
  const dx = x - pool.x
  if (Math.abs(dx) > pool.r) return null
  const dz = z - pool.z,
    r2 = dx * dx + dz * dz
  if (r2 > pool.r * pool.r) return null
  return r2 > (pool.r - 0.32) ** 2 ? 0.574 : 0.446
}
export function courtPaving(c, east, south) {
  c.save()
  c.translate(east, south)
  c.beginPath()
  const perimeter = [
    [-1476, 459],
    [-1466, 453],
    [-1456, 457],
    [-1423, 466],
    [-1421, 479],
    [-1435, 487],
    [-1462, 479],
    [-1475, 469],
  ]
  for (const [x, z] of perimeter) c.lineTo(x, z)
  c.closePath()
  c.fillStyle = '#79777a'
  c.fill()
  c.save()
  c.translate(...origin)
  c.rotate(yaw)
  c.fillStyle = '#ded8c7'
  for (let i = -2.5; i <= 2.5; i++) c.fillRect(i * pitch, -2.625, 0.136, 5.25)
  c.fillRect(-pitch * 2.5, 2.56, pitch * 5, 0.126)
  c.restore()
  c.beginPath()
  c.arc(pool.x - east, pool.z - south, pool.r + 0.747, 0, 2 * Math.PI)
  c.fillStyle = '#474541'
  c.fill()
  c.restore()
}
// Short courses share the street furniture batch. The paving here is
// flat at city datum. A shallow inset lets the player step into the basin.
export function courtBasin(boxes) {
  const n = 32
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n,
      dx = Math.sin(a),
      dz = Math.cos(a)
    const stone = [0x534c4b, 0x625d58, 0x75665b, 0x665d58, 0x887968][i % 5]
    for (const [radius, y, w, h, d, color] of [
      [pool.r - 0.156, 0.239, 0.521, 0.515, 0.281, stone],
      [pool.r - 0.158, 0.532, 0.555, 0.084, 0.342, 0x9b9286],
      [(pool.r - 0.279) * 0.5, 0.409, 0.501, 0.074, pool.r - 0.248, 0x438eaa],
    ])
      boxes.push([pool.x + dx * radius, y, pool.z + dz * radius, w, h, d, a, color])
  }
}
export const gorgeTrees = [
  [-1162, 838, 6.24, 1],
  [-1150, 854, 7.15, 1],
  [-1145, 862, 5.57, 3],
  [-1134, 881, 7.61, 1],
  [-1548, 351, 5.27, 3],
  [-1533, 370, 7.12, 1],
  [-1551, 343, 6.37, 1],
]

// At No. 1 and the towers the best view is on a different pavement.
// Keep the driving anchors along the eastbound itinerary.
function stop(name, hy, x, z, yaw, guide, pitch = 0.143, walkX = x, walkZ = z) {
  const lookout = { x: walkX - 6000, z: walkZ + 3000, yaw, pitch, visit: true }
  return { name, hy, ...lookout, x: x - 6000, z: z + 3000, lookout, walk: [lookout], guide }
}
export const komitas = [
  stop(
    'Komitas · No. 1',
    'Կոմիտաս 1',
    -1800,
    -1752,
    -0.296,
    'The supermarket and bank at the start of the avenue',
    0.268,
    -1756,
    -1795,
  ),
  stop(
    'Komitas · west',
    'Կոմիտասի սկիզբ',
    -1560,
    -1871,
    -0.11,
    'Twin arches at No. 5, between the old stone blocks',
    0.261,
  ),
  stop(
    'Komitas · stone blocks',
    'Կոմիտասի պողոտա',
    -941,
    -2193,
    1.15,
    'Walk past the shops east of Vahram Papazyan.',
  ),
  stop(
    'Komitas · No. 29',
    'Կոմիտաս 29',
    -815,
    -2268,
    -0.233,
    'Look for the red corner and the cream chevron above the shops.',
    0.126,
  ),
  stop(
    'Komitas · twin towers',
    'Կոմիտաս 38',
    -740,
    -2308,
    2.2,
    'The tall arch and the apricot balconies opposite the shops',
    0.493,
    -742,
    -2338,
  ),
  stop(
    'Komitas · the bend',
    'Կոմիտասի թեքություն',
    -545.8,
    -2409.2,
    1.1,
    'Follow the curve toward Vratsakan.',
  ),
  stop(
    'Komitas · Griboyedov',
    'Կոմիտաս և Գրիբոյեդով',
    -145.5,
    -2405.9,
    1.42,
    'East along the shaded side of the avenue',
  ),
  stop(
    'Komitas · No. 49',
    'Կոմիտաս 49',
    58,
    -2388,
    -0.002,
    'Look across the avenue for long rows of windows and a raised roof canopy',
    0.308,
  ),
  stop(
    'Komitas · shop row',
    'Կոմիտասի խանութներ',
    564.4,
    -2354,
    1.84,
    'Low storefronts and apartment towers toward Lambada',
  ),
  stop(
    'Komitas · Lambada approach',
    'Դեպի Լամբադա',
    767.8,
    -2336.8,
    1.6,
    'Continue east to the Azatutyan junction.',
  ),
]

// Select pairs of cars from marked parking lanes. Reserve the outside
// pavement, junctions, crosswalks and through lanes for moving traffic.
export function komitasParking(net) {
  const spaces = []
  const zones = new Set()
  const reserved = net.data.fixtures.filter(
    ([kind, x, z]) => x >= -20500 && x <= 9700 && z < -14200 && (kind === 'crossing' || kind === 'bus_stop'),
  )
  for (const e of net.edges) {
    const m = e.street.marking
    if (e.street.en !== 'Komitas Avenue' || !e.street.one || e.length < 45 || e.street.w / 2 - m.max < 1.96)
      continue
    const zone = Math.floor((e.a.x + e.b.x) / 300)
    if (zones.has(zone)) continue
    const offset = e.street.w / 2 - 1
    for (const t of [e.length * 0.5 - 3.31, e.length * 0.5 + 3.31]) {
      const x = e.a.x + t * e.nx - e.nz * offset,
        z = e.a.z + t * e.nz + e.nx * offset
      if (
        reserved.some(
          (q) => Math.hypot(q[1] * 0.1 - 6000 - x, q[2] * 0.1 + 3000 - z) < (q[0] === 'crossing' ? 7 : 13),
        )
      )
        continue
      if (net.solid(x, z) || net.contact(x, z, 1.43) || !net.contains(x, z)) continue
      if (
        net.near(x, z).some((r) => {
          if (r === e) return false
          const dx = x - r.a.x,
            dz = z - r.a.z
          const v = Math.max(0, Math.min(r.length, dx * r.nx + dz * r.nz))
          return Math.hypot(dx - v * r.nx, dz - v * r.nz) < r.street.w / 2 + 3.4
        })
      )
        continue
      if (spaces.some((q) => Math.hypot(q.x - x, q.z - z) < 6.2)) continue
      zones.add(zone)
      spaces.push({ x, z, yaw: Math.atan2(e.nx, e.nz) })
    }
  }
  return spaces
}

// Short pairs of walking paths on the wide shop pavements.
export const komitasWalks = [
  [1, 572, -2353.2, 602, -2351.17, 0.94],
  [5, 596, -2350.3, 553, -2353.24, 1.19],
  [3, 548, -2354.8, 580, -2352.7, 0.82],
  [4, -955.62, -2194.396, -914.025, -2216.345, 1.09],
  [6, -1579.16, -1861.64, -1545.72, -1879.88, 1.15],
  [0, -122, -2405.524, -173, -2409.706, 0.91],
]

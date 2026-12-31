// Where a car may be put down: when a mission or the map sets it on a road, and when
// the player asks to be helped out (R). Another car, a bus or a wall may be in the way,
// and most streets of Yerevan climb, so the next free place is often a little higher.
const { abs, hypot, max, min, sin, cos } = Math

// Half the length of a car without its rounded end, see reach() in impacts.js.
const far = (v) => max(1.32, (v.long ?? 0) / 2 - 0.96)
const probes = [-1.35, 0, 1.35]

// Does a car at x, z, looking along yaw, touch one of the others? With "roomy" there is
// also space to drive off. Parked cars lie 3.05 m under the street while they are only
// pictures (carPark.js), they count as well.
export function touches({ x, y, z, yaw }, cars, except, roomy = true) {
  const dx = sin(yaw),
    dz = -cos(yaw)
  return cars.some((v) => {
    if (v === except) return false
    const up = v.pos.y - y
    if (up > 2.8 || up < -3.4 || abs(v.pos.x - x) > 14 || abs(v.pos.z - z) > 14) return false
    if (roomy && hypot(v.pos.x - x, up, v.pos.z - z) < 4.9) return true
    const a = v.group.rotation.y,
      s = sin(a),
      c = cos(a),
      long = far(v),
      room = 2.03 + max(0, (v.wide ?? 0) / 2 - 0.94)
    return probes.some((q) => {
      const u = x + dx * q - v.pos.x,
        w = z + dz * q - v.pos.z,
        t = max(-long, min(long, u * s + w * c))
      return hypot(u - s * t, w - c * t) < room
    })
  })
}

const along = [0, -5.6, 5.6, -11.2, 11.2, -16.8, 16.8, -22.4, 22.4],
  further = [-28, 28, -33.6, 33.6, -39.2, 39.2, -44.8, 44.8, -50.4, 50.4, -56, 56]

// at: { x, z, yaw } wanted. height(x, z) of the ground, closed({x, y, z, yaw}) says
// whether a wall is there, taken(spot, roomy) whether a car is, road(x, z) gives the
// nearest point of the street with its width, or nothing away from streets.
export function freeSpot(at, { height, closed, taken, road }) {
  const { x, z, yaw } = at,
    y = height(x, z)
  const place = (d, side) => {
    let X = x + sin(yaw) * d + cos(yaw) * side,
      Z = z - cos(yaw) * d + sin(yaw) * side,
      turn = yaw
    // Far away the street may bend. Stay on it, looking the same way.
    if (abs(d) > 23) {
      const r = road?.(X, Z)
      if (!r || r.d > 9) return null
      const back = cos(r.yaw - yaw) < 0
      turn = back ? r.yaw + Math.PI : r.yaw
      X = r.x
      Z = r.z
    }
    return { x: X, y: height(X, Z), z: Z, yaw: turn }
  }
  const level = (d, q) => abs(q.y - y) <= 0.1 + abs(d) * 0.17
  const flat = (d, q) => abs(q.y - y) <= 0.1
  // First what was always tried. Then uphill and downhill, then the other lanes.
  const r = road?.(x, z),
    off = r ? (x - r.x) * cos(yaw) + (z - r.z) * sin(yaw) : 0,
    lanes = [-3, 3, -6, 6].filter((s) => r && abs(off + s) < r.w / 2 - 1.3)
  for (const [list, sides, right, roomy] of [
    [along, [0], flat, true],
    [along, [0], level, true],
    [along, [0, ...lanes], level, false],
    [further, [0], level, true],
    [further, [0], level, false],
  ])
    for (const d of list)
      for (const side of sides) {
        const q = place(d, side)
        if (q && right(d, q) && !closed(q) && !taken(q, roomy)) return q
      }
  // On steep, narrow streets the queue can extend beyond the permitted
  // change in height. Look beside it only if the entire car fits on the
  // road. Keep this last so ordinary arrivals stay in their usual lane.
  if (r) for (const d of along) for (const side of [-2.12, 2.12]) {
    const q = place(d, side)
    if (!level(hypot(d, side), q) || closed(q) || taken(q, false)) continue
    const fits = probes.every((s) => {
      const lane = road(q.x + sin(yaw) * s, q.z - cos(yaw) * s)
      return lane && lane.d + 1.1 <= lane.w / 2
    })
    if (fits) return q
  }
  return { x, y, z, yaw }
}

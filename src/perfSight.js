// What stands behind the houses around the eye. In a street four of five things
// in front of the camera are hidden by the first row of houses, and drawing them
// is wasted. The houses of the map are known: outline, ground and roof. From them
// this makes a skyline all around the eye, one for every distance. A thing that
// stays below the skyline of the houses in front of it cannot be seen.
// Plain numbers only, so the tests can run it without a browser.
const rays = 2048,
  mask = rays - 1,
  perTurn = rays / (2 * Math.PI)
// How far away the houses of each skyline may stand, in metres.
export const rings = [14, 24, 36, 50, 70, 95, 125, 160, 200, 250, 310, 390]
const reach = rings.at(-1)
// A house counts from this far behind its wall. Shop rooms and doors lie a
// little inside the outline and are seen through their openings.
const inside = 5
const dirX = new Float64Array(rays),
  dirZ = new Float64Array(rays)
for (let k = 0; k < rays; k++) {
  dirX[k] = Math.cos((k + 0.5) / perTurn)
  dirZ[k] = Math.sin((k + 0.5) / perTurn)
}
const ringAt = new Uint8Array(reach + inside + 2)
for (let t = 0; t < ringAt.length; t++) ringAt[t] = rings.findIndex((r) => r >= t)
const below = -1e9

// One house for the skyline: its outline as [x, z, x, z ...] and the height one
// cannot look over. The drawn roof edge is a little higher in most cases.
export function wallOf(pts, top) {
  const line = new Float64Array(pts.length * 2)
  let x0 = Infinity,
    z0 = Infinity,
    x1 = -Infinity,
    z1 = -Infinity
  pts.forEach((p, i) => {
    line[i * 2] = p.x
    line[i * 2 + 1] = p.z
    x0 = Math.min(x0, p.x)
    x1 = Math.max(x1, p.x)
    z0 = Math.min(z0, p.z)
    z1 = Math.max(z1, p.z)
  })
  return { line, top, x0, z0, x1, z1 }
}
// Is the point inside the outline or closer to it than the margin?
export function within(line, x, z, margin) {
  let odd = false
  for (let i = 0, n = line.length; i < n; i += 2) {
    const j = i + 2 === n ? 0 : i + 2
    const ax = line[i],
      az = line[i + 1],
      bx = line[j],
      bz = line[j + 1]
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) odd = !odd
    const dx = bx - ax,
      dz = bz - az
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)))
    if ((ax + t * dx - x) ** 2 + (az + t * dz - z) ** 2 < margin * margin) return true
  }
  return odd
}

export function skylines() {
  const rows = new Float32Array(rings.length * rays)
  let ex = 0,
    ey = 0,
    ez = 0,
    ahead = 0,
    half = Math.PI
  return {
    rows,
    // Only what lies this far to the left and right of a direction matters.
    look(towards, width = Math.PI) {
      ahead = towards
      half = width
    },
    // Draws the skylines anew for an eye at this place.
    draw(x, y, z, houses) {
      ex = x
      ey = y
      ez = z
      rows.fill(below)
      for (const { line, top, x0, z0, x1, z1 } of houses) {
        const gx = Math.max(x0 - ex, 0, ex - x1),
          gz = Math.max(z0 - ez, 0, ez - z1)
        const gap = gx * gx + gz * gz
        if (gap > reach * reach) continue
        // Somebody who stands inside a house, or whose camera does, sees out.
        if (gap < 0.3 && within(line, ex, ez, 0.5)) continue
        const rise = top - ey
        const n = line.length
        let px = line[n - 2] - ex,
          pz = line[n - 1] - ez,
          pa = Math.atan2(pz, px)
        for (let i = 0; i < n; i += 2) {
          const qx = line[i] - ex,
            qz = line[i + 1] - ez,
            qa = Math.atan2(qz, qx)
          let turn = qa - pa
          if (turn > Math.PI) turn -= 2 * Math.PI
          else if (turn < -Math.PI) turn += 2 * Math.PI
          const from = turn > 0 ? pa : pa + turn,
            span = Math.abs(turn)
          const a = Math.ceil(from * perTurn - 0.5),
            b = Math.floor((from + span) * perTurn - 0.5)
          if (b >= a) {
            const dx = qx - px,
              dz = qz - pz,
              c = px * dz - pz * dx
            for (let k = a; k <= b; k++) {
              const ray = k & mask
              const away = c / (dirX[ray] * dz - dirZ[ray] * dx)
              // Not-a-number and walls behind the eye fail this too.
              if (!(away > 0.2 && away < reach)) continue
              const cell = ringAt[Math.ceil(away) + inside] * rays + ray,
                slope = rise / away
              if (cell < rows.length && slope > rows[cell]) rows[cell] = slope
            }
          }
          px = qx
          pz = qz
          pa = qa
        }
      }
      // What hides things from 50 m on also hides those beyond 70 m.
      for (let k = rays; k < rows.length; k++) if (rows[k - rays] > rows[k]) rows[k] = rows[k - rays]
    },
    // Is a thing within these corners hidden completely?
    hides(x0, y0, z0, x1, y1, z1) {
      const gx = Math.max(x0 - ex, 0, ex - x1),
        gz = Math.max(z0 - ez, 0, ez - z1)
      const gap = Math.hypot(gx, gz)
      if (gap < rings[0]) return false
      let ring = 0
      while (ring + 1 < rings.length && rings[ring + 1] <= gap) ring++
      const rise = y1 - ey
      const slope =
        (rise > 0 ? rise / gap : rise / Math.hypot(Math.max(Math.abs(x0 - ex), Math.abs(x1 - ex)), Math.max(Math.abs(z0 - ez), Math.abs(z1 - ez)))) + 0.002
      const cx = (x0 + x1) / 2 - ex,
        cz = (z0 + z1) / 2 - ez
      const mid = Math.atan2(cz, cx)
      let lo = 0,
        hi = 0
      for (let i = 0; i < 4; i++) {
        const x = (i & 1 ? x1 : x0) - ex,
          z = (i & 2 ? z1 : z0) - ez
        const turn = Math.atan2(cx * z - cz * x, cx * x + cz * z)
        if (turn < lo) lo = turn
        if (turn > hi) hi = turn
      }
      // Leave out what is beside the picture.
      let off = mid - ahead
      if (off > Math.PI) off -= 2 * Math.PI
      else if (off < -Math.PI) off += 2 * Math.PI
      if (half < 1.5) {
        // A wide thing can reach around the eye and come in from the other side.
        if (off + lo < half - 2 * Math.PI || off + hi > 2 * Math.PI - half) return false
        lo = Math.max(lo, -half - off)
        hi = Math.min(hi, half - off)
        if (hi < lo) return true
      }
      const row = ring * rays,
        last = Math.ceil((mid + hi) * perTurn - 0.5) + 1
      for (let k = Math.floor((mid + lo) * perTurn - 0.5) - 1; k <= last; k++) if (rows[row + (k & mask)] < slope) return false
      return true
    },
  }
}

// The houses near a place, from all houses of the city. Asked again only after
// the eye has gone some way.
export function quarter(walls, side = 130) {
  const cells = new Map()
  for (const w of walls)
    for (let i = Math.floor(w.x0 / side); i <= Math.floor(w.x1 / side); i++)
      for (let j = Math.floor(w.z0 / side); j <= Math.floor(w.z1 / side); j++) {
        const key = i * 4096 + j
        if (!cells.has(key)) cells.set(key, [])
        cells.get(key).push(w)
      }
  let last = null,
    found = []
  return (x, z) => {
    const i = Math.floor(x / side),
      j = Math.floor(z / side),
      key = i * 4096 + j
    if (key === last) return found
    last = key
    const near = new Set(),
      wide = Math.ceil(reach / side)
    for (let a = i - wide; a <= i + wide; a++)
      for (let b = j - wide; b <= j + wide; b++) for (const w of cells.get(a * 4096 + b) ?? []) near.add(w)
    return (found = [...near])
  }
}

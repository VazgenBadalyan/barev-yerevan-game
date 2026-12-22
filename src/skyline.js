// Use the street model at long range. Each wall carries up to 22 openings
// using two exact 22-bit integers in the old pair of texture coordinates.
// Long walls split only at the 23rd bay. The two triangles of a segment
// always share both words, even at an oblique camera angle.
export function wallPlan(p) {
  return (
    p.southwest ??
    p.downtown ??
    p.core ??
    p.aygestan ??
    p.noragyugh ??
    p.plaza ??
    p.southeast ??
    p.campus ??
    p.prospect ??
    p.cascade
  )
}

export function distantWall(building, style, side, length, emit) {
  const p = building.profile
  const plan = wallPlan(p)
  const pattern = plan?.sides?.[side]
  const scheduled = typeof pattern === 'string'
  const front = (plan?.front ?? p.front) === side
  const plain = scheduled ? !pattern || !/[^-]/.test(pattern) : length < 1.85 || (style.util && !front)
  const bays = plain
    ? 1
    : scheduled
      ? pattern.length
      : Math.max(1, Math.round(length / (style.small ? 3.05 : style.formal ? 3.28 : 3.65)))
  const single = style.floors < 2
  const shop = front && (style.shop || /^(store|arcade|gallery|colonnade)$/.test(plan?.kind))
  const balcony = !single && !style.formal && !style.util && !style.shop && length >= 6
  // The detailed renderer draws patterns left to right as seen from outside.
  for (let start = 0; start < bays; start += 22) {
    const count = Math.min(bays - start, 22)
    let low = 0,
      high = 0
    for (let i = 0; !plain && i < count; i++) {
      const n = p.sign === 1 ? start + i : bays - start - i - 1
      const code = pattern?.[n]
      const type = scheduled
        ? code === '-'
          ? 0
          : code === 'e' || code === 'p'
            ? 3
            : code === 'b' || code === 'l' || code === 'a'
              ? 2
              : 1
        : style.shop
          ? 3
          : balcony && n % 3 === 1
            ? 2
            : 1
      if (i < 11) low |= type << (2 * i)
      else high |= type << (2 * (i - 11))
    }
    // Bit 22 flags a shop base. The remaining 22 bits describe the upper floors.
    if (shop && !plain) high |= 1 << 22
    emit(start / bays, (start + count) / bays, count, low, high)
  }
}

// Keep the measured roof faces, without generating pipes, solar panels,
// parapets or trim. Skip the base triangulation entirely when replacing it.
// Gable ends close at the eave instead of leaving a slit against the sky.
export function skylineRoof(record, origin, top, positions, uv, colors, tint, scale = 1) {
  const [, paint, degrees, xyz, triangles, edges, , , pigments] = record
  const radians = (degrees * Math.PI) / 180
  const c = Math.cos(radians) / 580,
    s = Math.sin(radians) / 580
  function vertex(i, base = false) {
    const k = i * 3,
      x = xyz[k],
      z = xyz[k + 2]
    const lift = base ? 0 : xyz[k + 1] * scale
    positions.push(origin.x + x / 100, top + lift / 100, origin.z + z / 100)
    uv.push(x * c + z * s, z * c - x * s + lift / 580)
    colors.push(tint.r, tint.g, tint.b)
  }
  for (let i = 0; i < triangles.length; i += 3) {
    tint.setHex(pigments[i / 3] ?? paint)
    vertex(triangles[i])
    vertex(triangles[i + 1])
    vertex(triangles[i + 2])
  }
  tint.setHex(paint).multiplyScalar(0.7)
  for (let i = 0; i < edges.length; i += 2) {
    const a = edges[i],
      b = edges[i + 1]
    if (xyz[a * 3 + 1]) {
      vertex(a, true)
      vertex(b, true)
      vertex(a)
    }
    if (xyz[b * 3 + 1]) {
      vertex(b, true)
      vertex(b)
      vertex(a)
    }
  }
}

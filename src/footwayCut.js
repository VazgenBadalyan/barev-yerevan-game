// Trim only panels added for this wall. Interpolate UVs and colour at
// each intersection so stone courses continue across both sides of a door.
function half(poly, k, value, sign) {
  const result = []
  let a = poly.at(-1)
  for (const b of poly) {
    const u = sign * (a[k] - value),
      v = sign * (b[k] - value)
    if (u * v < 0) {
      const t = u / (u - v)
      result.push(a.map((x, i) => x + (b[i] - x) * t))
    }
    if (v >= 0) result.push(b)
    a = b
  }
  return result
}
function cut(poly, l, r, h) {
  const low = half(poly, 1, h, -1)
  return [half(poly, 1, h, 1), half(low, 8, l, -1), half(low, 8, r, 1)].filter((p) => p.length > 2)
}
function append(w, poly, kind) {
  if (poly.length < 3) return
  for (let t = 1; t < poly.length - 1; t += 2) {
    for (const a of [poly[0], poly[t], poly[t + 1], poly[t + 2] || poly[t + 1]]) {
      if (w.count === w.capacity) w.grow(w.capacity * 2)
      const n = w.count++
      for (let j = 0; j < 3; j++) {
        w.pos[3 * n + j] = a[j]
        w.colors[3 * n + j] = a[j + 3]
      }
      w.tex[2 * n] = a[6]
      w.tex[2 * n + 1] = a[7]
      w.ids[n] = kind
    }
  }
}
function patch(w, n, u) {
  const i = n * 3
  return [
    w.pos[i],
    w.pos[i + 1],
    w.pos[i + 2],
    w.colors[i],
    w.colors[i + 1],
    w.colors[i + 2],
    w.tex[n * 2],
    w.tex[n * 2 + 1],
    u,
  ]
}
function overlaps(bounds, l, r) {
  return bounds.some(([a, b]) => l < b && r > a)
}
function slice(w, first, u, bounds, h) {
  if (!w || w.count === first) return
  const end = w.count
  // Delay writing extra pieces until the unread source has been compacted.
  const edits = []
  let dst = first
  for (let n = first; n < end; n += 4) {
    let lo = Infinity,
      hi = -Infinity,
      y = Infinity
    for (let j = 3 * n; j < 3 * n + 12; j += 3) {
      const x = u(w.pos[j], w.pos[j + 2])
      lo = Math.min(lo, x)
      hi = Math.max(hi, x)
      y = Math.min(y, w.pos[j + 1])
    }
    if (y < h && overlaps(bounds, lo, hi)) {
      let polygons = [[0, 1, 2, 3].map((j) => patch(w, n + j, u(w.pos[(n + j) * 3], w.pos[(n + j) * 3 + 2])))]
      for (const [l, r] of bounds) polygons = polygons.flatMap((poly) => cut(poly, l, r, h))
      for (const poly of polygons) edits.push([poly, w.ids[n]])
      continue
    }
    if (dst !== n) {
      w.pos.copyWithin(dst * 3, n * 3, n * 3 + 12)
      w.colors.copyWithin(dst * 3, n * 3, n * 3 + 12)
      w.tex.copyWithin(dst * 2, n * 2, n * 2 + 8)
      w.ids.copyWithin(dst, n, n + 4)
    }
    dst += 4
  }
  w.count = dst
  for (const [poly, kind] of edits) append(w, poly, kind)
}

// Body, glazing, relief, plaques and awnings all use the same horizontal
// cut. Don't open a door in the masonry and leave the old shop across it.
export function openWall(building, k, stone, render, trim, pos, uv) {
  const a = building.pts[k],
    b = building.pts[(k + 1) % building.pts.length],
    len = Math.hypot(b.x - a.x, b.z - a.z)
  const dx = (b.x - a.x) / len,
    dz = (b.z - a.z) / len
  const u = (x, z) => (x - a.x) * dx + (z - a.z) * dz
  const bounds = building.footway.openings
    .get(k)
    .map(([l, r]) => [l < 0.022 ? -1.6 : l - 0.003, r > len - 0.022 ? len + 1.6 : r + 0.003])
  const h = building.footway.ceiling,
    first = stone.vertexCount,
    solids = trim.length,
    signs = pos.length
  render()
  slice(stone.writer, first, u, bounds, h)
  // Keep address text whole. Drop a label if its anchor is now an opening.
  let out = signs
  for (let j = signs; j < pos.length; j += 18) {
    const u0 = u(pos[j], pos[j + 2]),
      u1 = u(pos[j + 6], pos[j + 8])
    if (pos[j + 1] < h && overlaps(bounds, Math.min(u0, u1), Math.max(u0, u1))) continue
    if (j !== out) {
      pos.copyWithin(out, j, j + 18)
      uv.copyWithin((out / 3) * 2, (j / 3) * 2, (j / 3) * 2 + 12)
    }
    out += 18
  }
  pos.length = out
  uv.length = (out / 3) * 2
  const prior = trim.splice(solids)
  for (const p of prior) {
    const [x, y, z, w, height, depth, yaw, col, roll = 0] = p
    const cx = Math.cos(yaw) * dx - Math.sin(yaw) * dz,
      cz = Math.sin(yaw) * dx + Math.cos(yaw) * dz
    const side = (Math.abs(cx * w) + Math.abs(cz * depth) + Math.abs(height * Math.sin(roll))) * 0.5
    const bottom = y - (Math.abs(height * Math.cos(roll)) + Math.abs(w * Math.sin(roll))) * 0.5
    const center = u(x, z),
      lo = center - side,
      hi = center + side
    if (bottom >= h - 0.002 || !overlaps(bounds, lo, hi)) {
      trim.push(p)
      continue
    }
    if (roll || Math.abs(cx) < 0.999) continue
    let sections = [[lo, hi]]
    for (const [l, r] of bounds)
      sections = sections
        .flatMap(([i, j]) => [
          [i, Math.min(j, l)],
          [Math.max(r, i), j],
        ])
        .filter(([i, j]) => j - i > 0.021)
    for (const [i, j] of sections) {
      const offset = (i + j) * 0.5 - center
      trim.push([x + offset * dx, y, z + offset * dz, j - i, height, depth, yaw, col, roll])
    }
  }
}

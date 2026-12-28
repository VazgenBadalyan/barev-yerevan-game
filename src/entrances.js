// Positions are stored as centimetres along a surveyed edge. Project them
// into world coordinates using the same edge as the visible façade.
export function placeEntries(profile, pts, entries) {
  const s = profile.sign
  profile.entrances = entries.map(([edge, cm, type, design]) => {
    const a = pts[edge],
      b = pts[(edge + 1) % pts.length],
      w = Math.hypot(b.x - a.x, b.z - a.z)
    const u = cm / 100,
      dx = (b.x - a.x) / w,
      dz = (b.z - a.z) / w
    const door = { edge, type, offset: s * (u - w / 2), x: a.x + dx * u, z: a.z + dz * u, nx: -dz * s, nz: dx * s }
    if (design === 'front') door.front = true
    // The shop painter already draws the glass door, step and lettering.
    if (design === 'shop') door.shop = true
    return door
  })
  // These are exterior details. Keep the existing walking targets aligned
  // with the collision openings of enterable buildings.
}

export function wallEntries(profile, edge, occupied) {
  if (!profile.entrances) return []
  return profile.entrances.filter((q) => q.edge === edge && !q.shop && !occupied(q.offset, 0.73))
}

// The adjacent threshold and the end of the wall limit each leaf.
function openingRoom(entries, i, width) {
  const x = entries[i].offset
  const before = entries[i - 1],
    after = entries[i + 1]
  return Math.min(
    width / 2 - Math.abs(x),
    before ? Math.abs(x - before.offset) / 2 : Infinity,
    after ? Math.abs(x - after.offset) / 2 : Infinity,
  )
}

// The widest panel of a garage includes its frame. Leave space on either
// side for the meter box and keep the pipe away from the moving leaves.
export function meterPosition(entries, edge, width, preferred) {
  if (!entries?.some(q => q.edge === edge && q.type === 6)) return preferred
  const row = entries.filter(q => q.edge === edge)
  const clear = u => row.every((q, i) => {
    const half = Math.min(openingRoom(row, i, width) - 0.01, q.type === 6 ? 1.6 : 1.04)
    return Math.abs(q.offset - u) > half + 0.18
  })
  if (clear(preferred)) return preferred
  return clear(-preferred) ? -preferred : null
}

// Each entry uses the existing wall and trim batches. Glazing, transom,
// handle, buzzer, sill and small overhang. No per-door materials or lights.
export function drawEntries(entries, f, add, grade, top) {
  for (let i = 0; i < entries.length; i++) {
    const { offset: x, type } = entries[i],
      y = grade(x)
    const room = openingRoom(entries, i, f.width)
    const height = Math.min(2.48, top - y - 0.27)
    if (room < 0.74 || height < 1.87) continue
    if (type === 6) {
      // Double garage leaves, fitted to the measured space either side.
      const width = Math.min(room * 2 - 0.14, 3.08)
      f.panel(x, y - 0.18, y + height + 0.13, 0.04, width + 0.12, 0x484542, 21)
      f.panel(x, y - 0.12, y + height, 0.06, width, 0x59615c, 21)
      f.panel(x, y, y + height, 0.08, 0.057, 0x241f1d, 21)
      add(x + 0.15, y + 1.06, 0.11, 0.16, 0.04, 0.065, 0x282526)
      continue
    }
    const shop = type === 3,
      service = type === 4 || type === 5
    const w = Math.min(room * 2 - 0.28, shop || type === 1 ? 1.82 : service ? 1.03 : 1.31)
    const metal = service ? 0x51595b : shop ? 0x282625 : 0x343e42
    const rim = 0x282526
    f.panel(x, y - 0.1, y + height + 0.1, 0.119, w + 0.22, rim, 21)
    f.panel(x, y, y + height, 0.144, w, metal, 21)
    if (!service) {
      f.panel(x, y + height - 0.43, y + height - 0.041, 0.16, w - 0.1, 0xb9c3cc, 8)
      if (shop || type === 1) {
        for (const s of [-1, 1])
          f.panel(x + s * w * 0.25, y + 0.22, y + height - 0.57, 0.16, w * 0.5 - 0.1, 0xa4b3b2, 7)
      } else {
        f.panel(x, y + 0.196, y + height - 0.585, 0.16, w - 0.23, 0x494f4f, 21)
        f.panel(x - w * 0.19, y + 0.99, y + height - 0.669, 0.178, w * 0.174, 0x7e919b, 7)
        add(x + w * 0.5 + 0.064, y + 1.26, 0.195, 0.12, 0.219, 0.08, 0x928776)
      }
    }
    add(
      x + (shop || type === 1 ? 0.068 : w * 0.342),
      y + 1.05,
      0.217,
      0.046,
      shop ? 0.676 : 0.274,
      0.073,
      0xc8b18a,
    )
    add(x, y + 0.035, 0.244, w + 0.252, 0.075, 0.52, 0x9e948a)
    add(x, y + height + 0.159, 0.291, w + 0.269, 0.127, 0.693, service ? metal : 0x746961)
  }
}

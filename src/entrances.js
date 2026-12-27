import survey from './entranceSurvey.json' with { type: 'json' }

// Key by the mapped ID and first point. A single ID can have several rings.
// Distances in the extract follow the original edge, before reversing it to
// face the pavement. Keep both world coordinates and facade-local offsets.
export function attachSurvey(profile, id, c, pts) {
  const record = survey[[id, c[0], c[1]]]
  if (!profile || !record || pts.length * 2 !== c.length) return
  const [entries, wall, roof] = record
  if (wall != null) profile.wallColor = wall
  if (roof != null) profile.roofColor = roof
  if (!entries.length) return
  const s = profile.sign
  profile.entrances = entries.map(([edge, cm, type]) => {
    const a = pts[edge],
      b = pts[(edge + 1) % pts.length],
      w = Math.hypot(b.x - a.x, b.z - a.z)
    const u = cm / 100,
      dx = (b.x - a.x) / w,
      dz = (b.z - a.z) / w
    return { edge, type, offset: s * (u - w / 2), x: a.x + dx * u, z: a.z + dz * u, nx: -dz * s, nz: dx * s }
  })
  // These are exterior details. Keep the existing walking targets aligned
  // with the collision openings of enterable buildings.
}

export function wallEntries(profile, edge, occupied) {
  if (!profile.entrances) return []
  return profile.entrances.filter((q) => q.edge === edge && !occupied(q.offset, 0.73))
}

// Each entry uses the existing wall and trim batches. Glazing, transom,
// handle, buzzer, sill and small overhang. No per-door materials or lights.
export function drawEntries(entries, f, add, grade, top) {
  for (let i = 0; i < entries.length; i++) {
    const { offset: x, type } = entries[i],
      y = grade(x)
    const before = entries[i - 1],
      after = entries[i + 1]
    const room = Math.min(
      f.width / 2 - Math.abs(x),
      before ? Math.abs(x - before.offset) / 2 : Infinity,
      after ? Math.abs(x - after.offset) / 2 : Infinity,
    )
    const height = Math.min(2.48, top - y - 0.27)
    if (room < 0.74 || height < 1.87) continue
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

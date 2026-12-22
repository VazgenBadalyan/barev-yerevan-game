// Along the old street two-storey tuff elevations survive below later
// additions. The two houses at 30 share an outline and divide at a pier.
export function oldHanra(q, w, h, stores, t) {
  const { strip, block, panel, arch, sash, door, balcony, pediment } = t
  const twin = q.type === 'income',
    governor = q.type === 'governor'
  const span = w / q.bays,
    cap = governor ? 8.54 : twin ? h : Math.min(h, 8.48)
  const belt = cap * 0.481,
    trim = governor ? 0x84736c : 0xa58c79,
    stone = governor ? 0x5a504e : 0x78645a
  const pin = q.pin != null ? w * (q.pin - 0.5) : null
  panel(stone, 0, -0.4, cap, 0.018, w, 1)
  if (twin) panel(0x917668, -w * 0.25, -0.4, cap, 0.024, w * 0.5, 1)
  strip(0x4b4242, 0.424, 0.904, 0.229)
  for (const y of [belt - 0.18, belt, cap - 0.612, cap - 0.235, cap - 0.037])
    strip(y === belt ? stone : trim, y, 0.156, y > cap - 1 ? 0.575 : 0.341)
  for (let y = 1.121; y < cap - 0.82; y += 0.419) panel(0x4d433e, 0, y, y + 0.034, 0.029, w)
  const upper = h - cap > 0.82 ? Math.max(1, q.floors - 2) : 0
  if (upper) {
    panel(0xffefde, 0, cap, h, 0.023, w, 24)
    strip(0xf5e4c9, h - 0.215, 0.32, 0.527)
  }
  for (let i = 0; i < q.bays; i++) {
    const x = span * (i + 0.5 - q.bays / 2),
      l = Math.min(1.57, span * 0.477)
    const bay = q.pattern[i],
      entry = pin === null ? bay === 'd' : Math.abs(x - pin) <= span / 2
    const u = entry && pin !== null ? pin : x
    const projecting = bay === 'b' || (governor && !i)
    if (!stores(u, span * 0.51)) {
      if (entry) door(u, Math.min(2.098, span * 0.651), belt - 0.619, 0x582f1f, 0.105)
      else if (pin === null || Math.abs(x - pin) > l + 0.371)
        sash(x, 1.07, belt - 0.731, l, trim, 5 + i, 8 + (i % 4), 0x9f5b34)
    }
    const lo = belt + (projecting ? 0.173 : 0.797),
      head = cap - 1.253
    if (twin && i >= q.bays / 2) {
      arch(x, lo, head - 0.703, l * 0.543, 0.792, trim, 6 + (i % 5))
      if (i % 3 === 2) pediment(x, head + 0.511, l + 0.932, trim)
    } else {
      sash(x, lo, head, l, trim, i + 9, 6 + (i % 5), 0x914d32)
      if (twin || i % 4 === 2) pediment(x, head + 0.419, l + 0.914, trim)
    }
    if (projecting && !(governor && !i)) balcony(x, belt + 0.048, span * 0.946, trim, 0.789)
    for (let j = 0; j < upper; j++) {
      const pitch = (h - cap) / upper,
        y = cap + j * pitch
      sash(x, y + 0.412, y + pitch - 0.64, l + 0.16, 0xe6d1ba, i + 8 * j)
      if (governor) {
        block(0xecd4bc, x - 0.489 * span, y + 0.49 * pitch, 0.141, 0.383, pitch, 0.29)
        block(0xffecd0, x - 0.489 * span, y + pitch - 0.27, 0.197, 0.582, 0.214, 0.398)
      }
    }
    for (let side of [-1, 1]) {
      const a = x + side * span * 0.462
      if (i === 0 || i === q.bays - 1 || (twin && i === q.bays / 2)) {
        for (let y = 0.268; y < cap - 0.33; y += 0.458) block(trim, a, y, 0.124, 0.249, 0.432, 0.22)
      }
      block(trim, x + side * span * 0.293, cap - 0.531, 0.159, 0.197, 0.384, 0.33)
    }
  }
}

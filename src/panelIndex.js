// A narrow strip of plain paint: a mullion, a bar, a seam.
export function narrow(p, a) {
  const dx = p[a + 3] - p[a],
    dz = p[a + 5] - p[a + 2],
    h = p[a + 7] - p[a + 1]
  return h > 0 && p[a + 1] === p[a + 4] && p[a + 7] === p[a + 10] && (h < 0.165 || dx * dx + dz * dz < 0.165 ** 2)
}
// Keep the four per-face vertices separate from their neighbours. A panel
// keeps its own UVs, tint and hard edges but reuses both diagonal vertices.
export function panelIndex(vertices, panels) {
  const indices = vertices < 65536 ? new Uint16Array(vertices * 1.5) : new Uint32Array(vertices * 1.5)
  // Append narrow strips of plain paint (mullions, bars, seams) at the
  // back of the same buffer. No extra draw or change to vertex storage.
  let end = indices.length,
    start = 0
  for (let i = 0; i < vertices; i += 4) {
    const small = panels && panels.ids[i] === 21 && narrow(panels.pos, i * 3)
    let j = small ? (end -= 6) : start
    if (!small) start += 6
    indices[j++] = i
    indices[j++] = i + 1
    indices[j++] = i + 2
    indices[j++] = i
    indices[j++] = i + 2
    indices[j++] = i + 3
  }
  if (panels) panels.coarseCount = start
  return indices
}

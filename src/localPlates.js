// The street builder describes each sign by a rectangle on the old sheet.
// Keep those coordinates until passage cuts have removed any blocked signs.
// Then only the labels on this block get space on the GPU, once per label.
export function localPlates(uv, header, signStart) {
  const used = new Map(), run = []
  let area = 0, widest = 0
  for (let p = 0; p < uv.length; p += 12) {
    // Bottom left and top right on the first triangle. A shop can use just
    // the centre strip of its original 512 px artwork.
    const y = uv[p + 5] - 1
    const kind = y < header ? 'street' : y < signStart ? 'number' : 'shop'
    const w = kind === 'street' ? 256 : kind === 'number' ? 64 : 512
    const h = kind === 'street' ? 32 : kind === 'number' ? 46 : 86
    const base = kind === 'street' ? 0 : kind === 'number' ? header : signStart
    const x = Math.floor((uv[p] + uv[p + 4]) / (2 * w)) * w
    const key = y * 2048 + x
    if (!used.has(key)) {
      const index = (y - base) / h * (2048 / w) + x / w
      used.set(key, { kind, index, x, y, w, h })
      widest = Math.max(widest, w)
      area += w * h
    }
    run.push(used.get(key))
  }
  const width = Math.min(4096, Math.max(widest, 2 ** Math.ceil(Math.log2(Math.sqrt(area)))))
  // Equal-height rows, no scaling or change of gutter around the type.
  const cells = [...used.values()].sort((a, b) => b.h - a.h)
  let u = 0, v = 0, line = 0
  for (const cell of cells) {
    if (line !== cell.h || u + cell.w > width) {
      v += line
      u = 0
      line = cell.h
    }
    cell.left = u
    cell.top = v
    u += cell.w
  }
  const height = v + line
  let i = 0
  for (const cell of run) {
    for (let j = 0; j < 6; j++, i += 2) {
      uv[i] = (cell.left + uv[i] - cell.x) / width
      uv[i + 1] = 1 - (cell.top + uv[i + 1] - cell.y) / height
    }
  }
  return { width, height, cells }
}

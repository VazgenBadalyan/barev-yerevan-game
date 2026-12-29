// The outside of a shape: the corners furthest in fourteen directions, and for something
// long the middle of its length as well. list: x, y, z of every corner of the shape.
export function outside(list) {
  const ways = []
  for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (Math.abs(x) + Math.abs(y) + Math.abs(z) === 3 || Math.abs(x) + Math.abs(y) + Math.abs(z) === 1) ways.push([x, y, z])
  const found = new Map()
  for (const [x, y, z] of ways) {
    let best = -Infinity,
      at = 0
    for (let i = 0; i < list.length; i += 3) {
      const far = list[i] * x + list[i + 1] * y + list[i + 2] * z
      if (far > best + 1e-6) {
        best = far
        at = i
      }
    }
    const p = [list[at], list[at + 1], list[at + 2]]
    // Two that are close to each other are one.
    if (![...found.values()].some((q) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < 0.05)) found.set(at, p)
  }
  return [...found.values()].flat()
}

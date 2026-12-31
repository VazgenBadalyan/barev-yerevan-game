// How high the outer city is beyond the streets that are loaded, see tools/rough-ground.mjs.
export const roughStep = 96

export function roughGround({ side, x: left, z: top, squares, rows }) {
  const width = rows[0]?.length ?? 0, posts = new Int16Array(rows.length * width)
  for (const [j, row] of rows.entries()) {
    let value = 0
    for (let i = 0; i < width; i++) posts[j * width + i] = value += row[i]
  }
  // Undefined where the survey of the centre knows it better.
  return (x, z, wheel) => {
    if (squares[Math.floor((z - top) / side)]?.[Math.floor((x - left) / side)] !== '1') return
    const a = (x - left) / roughStep, b = (z - top) / roughStep
    const i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, k = j * width + i
    const p = posts[k], q = posts[k + 1], r = posts[k + width], s = posts[k + width + 1]
    const upper = p + (q - p) * u, lower = r + (s - r) * u
    if (wheel) {
      wheel.gradeX = ((p - q) * (1 - v) + (r - s) * v) / (10 * roughStep)
      wheel.grade = (upper - lower) / (10 * roughStep)
    }
    return (upper + (lower - upper) * v) / 10
  }
}

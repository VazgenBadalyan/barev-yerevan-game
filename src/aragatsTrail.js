// Distances along the track to the southern peak, in metres from the car park.
export function trail({ line }) {
  const { hypot, sqrt } = Math
  const along = [0]
  for (let i = 1; i < line.length; i++) along.push(along[i - 1] + hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]))
  return {
    length: along.at(-1),
    // The place and the direction uphill after s metres.
    spot(s) {
      let lo = 0, hi = along.length - 1
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1
        if (along[m] <= s) lo = m
        else hi = m
      }
      const [ax, az] = line[lo], [bx, bz] = line[hi], d = along[hi] - along[lo] || 1, t = (s - along[lo]) / d
      return { x: ax + (bx - ax) * t, z: az + (bz - az) * t, u: (bx - ax) / d, w: (bz - az) / d }
    },
    nearest(p) {
      let best = 0, d = Infinity
      for (let i = 0; i < along.length; i++) {
        const q = (line[i][0] - p.x) ** 2 + (line[i][1] - p.z) ** 2
        if (q < d) [best, d] = [i, q]
      }
      return { s: along[best], d: sqrt(d) }
    },
  }
}

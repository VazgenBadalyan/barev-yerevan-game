// The short way round a bench or a flower bed: a small search over squares of 0.4 m, only
// for the next few metres. open(x, z, r): may paws be there? clear(x0, z0, x1, z1): is the
// straight line free? Gives the corners of the way, the goal last, or null.
const { hypot, floor } = Math
const size = 0.4, middle = 64, most = 900

export function wayRound({ open, clear }, a, b, room = 0.24) {
  if (hypot(b.x - a.x, b.z - a.z) > 16) return null
  if (clear(a.x, a.z, b.x, b.z, 0, room)) return [{ x: b.x, z: b.z }]
  const at = (k) => ({ x: a.x + (floor(k / 128) - middle) * size, z: a.z + ((k % 128) - middle) * size })
  const left = (k) => { const q = at(k); return hypot(q.x - b.x, q.z - b.z) }
  const start = middle * 128 + middle, cost = new Map([[start, 0]]), from = new Map(), done = new Set(), free = new Map(), list = [[left(start), start]]
  const may = (k) => {
    if (!free.has(k)) { const q = at(k); free.set(k, open(q.x, q.z, room)) }
    return free.get(k)
  }
  let end = -1
  while (list.length && done.size < most) {
    // A short list: looking through it costs nothing next to the questions about walls.
    let best = 0
    for (let i = 1; i < list.length; i++) if (list[i][0] < list[best][0]) best = i
    const [, k] = list.splice(best, 1)[0]
    if (done.has(k)) continue
    done.add(k)
    const far = left(k)
    if (far < 0.45 || (far < 2.4 && done.size % 3 === 0 && clear(at(k).x, at(k).z, b.x, b.z, 0, room))) { end = k; break }
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const n = k + i * 128 + j
      if (done.has(n) || !may(n) || (i && j && (!may(k + i * 128) || !may(k + j)))) continue
      const c = cost.get(k) + size * hypot(i, j)
      if (c > 26 || c >= (cost.get(n) ?? 1e9)) continue
      cost.set(n, c)
      from.set(n, k)
      list.push([c + left(n), n])
    }
  }
  if (end < 0) return null
  const cells = [{ x: b.x, z: b.z }]
  for (let k = end; k !== undefined && k !== start; k = from.get(k)) cells.unshift(at(k))
  // Only the corners.
  const out = []
  let here = a
  for (let i = 0; i < cells.length; ) {
    let j = cells.length - 1
    while (j > i && !clear(here.x, here.z, cells[j].x, cells[j].z, 0, room * 0.9)) j--
    out.push((here = cells[j]))
    i = j + 1
  }
  return out
}

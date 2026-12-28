// Runs inside the game (dev server, window.test) and finds for one dog the fountains it can
// walk to without ever stepping onto a carriageway, with the way there, and a good place for
// the player to arrive. quest.mjs next to it makes src/animalQuestPlan.json from the answers.
export function ways(d) {
  const w = test.animals.world, step = 0.6, reach = 150, r2 = (v) => +v.toFixed(2)
  const list = test.taps.map((q) => ({ q, d: Math.hypot(q.x - d.x, q.z - d.z) })).filter((q) => q.d < reach).sort((a, b) => a.d - b.d).slice(0, 5)
  let home = null
  for (let i = 0; i < 60 && !home; i++) {
    const r = i * 0.16, a = i * 2.4, x = d.x + Math.sin(a) * r, z = d.z + Math.cos(a) * r
    if (w.open(x, z, 0.3)) home = { x, z }
  }
  if (!home) return { home, res: [], near: list.length }
  const memo = new Map(), at = (i, j) => [home.x + (i - 1024) * step, home.z + (j - 1024) * step]
  const open = (i, j) => {
    const k = i * 4096 + j
    let v = memo.get(k)
    if (v === undefined) memo.set(k, (v = w.open(...at(i, j), 0.3)))
    return v
  }
  // Nearest first. goal(i, j): there; guess(i, j): how far it still is at least.
  function search(goal, guess, most) {
    const start = 1024 * 4096 + 1024, cost = new Map([[start, 0]]), prev = new Map(), shut = new Set(), heap = [[0, start]], began = performance.now()
    const swap = (a, b) => ([heap[a], heap[b]] = [heap[b], heap[a]])
    while (heap.length && performance.now() - began < 5000) {
      const [, k] = heap[0], last = heap.pop()
      if (heap.length) {
        heap[0] = last
        for (let i = 0; ; ) {
          let c = 2 * i + 1
          if (c >= heap.length) break
          if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++
          if (heap[i][0] <= heap[c][0]) break
          swap(i, c)
          i = c
        }
      }
      if (shut.has(k)) continue
      shut.add(k)
      const i = Math.floor(k / 4096), j = k % 4096
      if (goal(i, j, cost.get(k))) {
        const path = []
        for (let q = k; q !== undefined; q = prev.get(q)) path.unshift(at(Math.floor(q / 4096), q % 4096))
        return path
      }
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const I = i + a, J = j + b, K = I * 4096 + J, c = cost.get(k) + step * Math.hypot(a, b)
        if (shut.has(K) || c > most || c >= (cost.get(K) ?? 1e9) || !open(I, J) || (a && b && (!open(I, j) || !open(i, J)))) continue
        cost.set(K, c)
        prev.set(K, k)
        heap.push([c + guess(I, J), K])
        for (let n = heap.length - 1; n; ) {
          const p = (n - 1) >> 1
          if (heap[p][0] <= heap[n][0]) break
          swap(p, n)
          n = p
        }
      }
    }
    return null
  }
  const straight = (path) => {
    const short = [path[0]]
    for (let a = 0; a < path.length - 1; ) {
      let b = Math.min(path.length - 1, a + 40)
      while (b > a + 1 && !w.clear(...path[a], ...path[b], 0, 0.3)) b--
      short.push(path[b])
      a = b
    }
    return short
  }
  const far = (path) => path.reduce((s, q, i) => s + (i ? Math.hypot(q[0] - path[i - 1][0], q[1] - path[i - 1][1]) : 0), 0)
  const res = []
  for (const { q, d: away } of list) {
    const left = (i, j) => Math.hypot(at(i, j)[0] - q.x, at(i, j)[1] - q.z)
    const path = search((i, j) => left(i, j) < 1.9, left, 200)
    if (!path) { res.push({ id: q.id, away: r2(away), way: null }); continue }
    const way = straight(path)
    res.push({ id: q.id, street: q.street, away: r2(away), long: r2(far(way)), way: way.map((p) => p.map(r2)) })
  }
  // Somewhere on the pavement with some metres to walk, not on the way to the water, with room around.
  const first = res.filter((q) => q.way).sort((a, b) => a.long - b.long)[0]?.way ?? []
  let best = null, most = -1
  search((i, j, c) => {
    if (c < 17) return false
    const [x, z] = at(i, j)
    let roomy = 0
    for (let k = 0; k < 8; k++) if (w.open(x + Math.sin((k * Math.PI) / 4) * 1.4, z + Math.cos((k * Math.PI) / 4) * 1.4, 0.3)) roomy++
    const off = Math.min(9, ...first.map((q) => Math.hypot(q[0] - x, q[1] - z)))
    const score = roomy + off * 0.4 + Math.min(c, 26) * 0.12 + (w.clear(x, z, home.x, home.z, 1, 0.2) ? 2.5 : 0)
    if (score > most) (most = score), (best = [r2(x), r2(z), r2(c)])
    return c > 34
  }, () => 0, 36)
  // And the way from there to the dog.
  const come = best && search((i, j) => Math.hypot(at(i, j)[0] - best[0], at(i, j)[1] - best[1]) < 0.3, () => 0, 40)
  return { home: [r2(home.x), r2(home.z)], res, near: list.length, start: best, come: come && straight(come.reverse()).map((p) => p.map(r2)) }
}

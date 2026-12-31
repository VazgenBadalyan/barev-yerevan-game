// The survey supplies wall ownership, doorways and collisions immediately.
// Only a tile about to be drawn needs the author's drawing code. Keep one
// import per street, even when several pieces straddle a district boundary.
export function nearbyStreets(load, side, radius) {
  const modules = new Map(), pending = new Map(), failed = new Set()
  function request(name) {
    if (!pending.has(name)) {
      const task = Promise.resolve().then(() => load(name)).then(module => {
        modules.set(name, module)
        failed.delete(name)
      }, error => {
        // Show simple solids and walls. Retry on the next approach, never
        // in a tight per-frame loop while the network is unavailable.
        if (!failed.has(name)) console.warn('Could not load street ' + name, error)
        failed.add(name)
      }).finally(() => pending.delete(name))
      pending.set(name, task)
    }
    return pending.get(name)
  }
  function near(key, p) {
    const i = Math.round(key / 2000), j = key - i * 2000
    return Math.hypot((i + .5) * side - p.x, (j + .5) * side - p.z) <= radius
  }
  function prepare(rows, p) {
    const jobs = []
    for (const { name, pieces } of rows)
      if (!modules.has(name) && pieces.some(([key]) => near(key, p))) jobs.push(request(name))
    if (jobs.length) return Promise.all(jobs)
  }
  function ready(pieces) {
    let complete = true
    for (const {name} of pieces) if (!modules.has(name) && !failed.has(name)) {
      request(name)
      complete = false
    }
    return complete
  }
  return { prepare, ready, modules }
}

// Give each solid one owner even if several places share a tile. An
// entrance or statue can extend into the next tile beyond its wall.
export function fallbackSolids(row, side, index) {
  return row.solids.filter(({x,z,carsOnly,living}) => {
    if (carsOnly || living === 'car') return false
    let best = Infinity, owner
    for (let n = 0; n < row.pieces.length; n++) {
      const key = row.pieces[n][0], i = Math.round(key / 2000), j = key - i * 2000
      const d = Math.hypot((i + .5) * side - x, (j + .5) * side - z)
      if (d < best) { best = d; owner = n }
    }
    return owner === index
  })
}

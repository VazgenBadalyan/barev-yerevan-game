// One download square covers whole 144 m rendering tiles. Negative world
// coordinates use floor, including at a shared edge.
export const squareSide = 576
export const squareKey = (i, j) => i + '_' + j
export const squareAt = (x, z, side = squareSide) => squareKey(Math.floor(x / side), Math.floor(z / side))

export function squaresInBounds([left, top, right, bottom], side = squareSide) {
  const out = []
  for (let i = Math.floor(left / side); i <= Math.floor(right / side); ++i)
    for (let j = Math.floor(top / side); j <= Math.floor(bottom / side); ++j)
      out.push(squareKey(i, j))
  return out
}

export function squareCoverage(active, side = squareSide) {
  // Check thousands of candidate walls without building a string key for
  // every contact. Rows are sparse and may cross zero in either direction.
  const columns = new Map()
  for (const key of active) {
    const [i, j] = key.split('_').map(Number)
    if (!columns.has(i)) columns.set(i, new Set())
    columns.get(i).add(j)
  }
  const cell = x => Math.floor(x / side)
  const contains = (x, z) => columns.get(cell(x))?.has(cell(z)) ?? false
  const overlaps = (left, top, right, bottom) => {
    for (let i = cell(left); i <= cell(right); i++) {
      const column = columns.get(i)
      if (!column) continue
      for (let j = cell(top); j <= cell(bottom); j++)
        if (column.has(j)) return true
    }
    return false
  }
  return { contains, overlaps }
}

// Each record lives in one file. When it spans a boundary, its owner keeps it
// in a separate file so the adjacent square can read just the shared geometry.
// References never require fetching the entire next square or following a chain.
export function squareFiles(index, squares) {
  const files = new Set()
  for (const id of squares) {
    const entry = index.squares[id]
    if (!entry) continue
    if (entry.local) files.add(id)
    for (const other of entry.shared) files.add(other)
  }
  return [...files]
}

// A map jump can retire a whole district between two animation frames.
// Stop its unfinished walls and remove colliders before the new graph's
// first frame. A tile shared with the new street stays exactly as it was.
export function retireTiles(tiles, size, resident, dispose) {
  for (const [key, slot] of tiles) {
    if (resident((slot.i + .5) * size, (slot.j + .5) * size)) continue
    dispose(slot)
    tiles.delete(key)
  }
}

export function nearBounds([left,top,right,bottom],x,z,radius) {
  const u=Math.max(0,left-x,x-right), v=Math.max(0,top-z,z-bottom)
  return u*u+v*v<=radius*radius
}

// Restore original order for deterministic intersections, duplicate source IDs,
// and tied collision distances. A subset is numbered locally, including gardens.
export function joinSquares(index, pages, squares, omitted) {
  const active = new Set(squares)
  const byKind = {}
  for (const file of squareFiles(index, active)) {
    const page = pages.get(file)
    if (omitted?.has(file) && index.parcels?.[file]) continue
    if (!page) throw Error('Missing city file '+file)
    for (const [kind, rows] of Object.entries(page)) {
      if (kind === 'ground' || kind === 'land') continue
      const list = byKind[kind] ??= []
      for (const row of rows) {
        if (row[1] && !row[1].some(id => active.has(id))) continue
        list.push(row)
      }
    }
  }
  for (const rows of Object.values(byKind)) rows.sort((a,b) => a[0] - b[0])
  const items = key => (byKind[key] || []).map(row => row[2])
  const data = { ...index.common }
  for (const key of ['blocks','supplements','roads','parks','paths','shops','fixtures']) data[key] = items(key)
  const blocks = byKind.blocks || []
  data.profiles = blocks.map(row => row[3])
  data.details = blocks.map(row => row[4]).concat((byKind.supplements || []).map(row => row[3]))
  const roads = byKind.roads || []
  data.roadRows = roads.map(row => row[0])
  data.markings = roads.map(row => row[3])
  data.roadClass = roads.map(row => row[4]).join('')
  const parkIndex = new Map((byKind.parks || []).map(([id], i) => [id, i]))
  data.gardens = index.gardens.flatMap(([id, name, hy, park, points]) =>
    parkIndex.has(park) ? [[id, name, hy, parkIndex.get(park), points]] : [])
  const streetDetail = Object.fromEntries(['living','works','fronts','terraces','plates'].map(k => [k, items(k)]))
  return { data, streetDetail, boxes: items('boxes'), posts: items('posts'), surfaces: items('surfaces') }
}

// The source wall file uses column deltas over the whole map. Decode it just
// once at build time. Re-encode only the active set, in centimetres, for the
// existing narrow-phase car collision code.
export function wallColumns({ boxes, posts }) {
  function pack(rows, count) {
    const columns = Array.from({ length: count }, () => [])
    let prev = new Array(count).fill(0)
    for (const row of rows) {
      for (let i = 0; i < count; ++i)
        columns[i].push(i < 2 || i === count - 2 ? row[i] - prev[i] : row[i])
      prev = row
    }
    return columns
  }
  return { boxes: pack(boxes,7), posts: pack(posts,4) }
}

// carWalls.json uses deltas on X, Z and floor height. Individual square
// updates must be independent of every preceding row in the source.
export function wallRows(columns) {
  const floor = columns.length - 2, prior = new Array(columns.length).fill(0)
  return columns[0].map((_,i) => columns.map((col,j) =>
    j < 2 || j === floor ? (prior[j] += col[i]) : col[i]))
}
export function replaceWalls(original, replacement, key, side = squareSide) {
  const local = ([x,z]) => squareAt(x/100,z/100,side) === key
  const owners = {}
  for (const kind of ['boxes','posts']) {
    const nearby = wallRows(replacement[kind]).filter(local)
    const rows = wallRows(original[kind])
    // Keep other squares' collision tie order unchanged.
    let next = 0
    owners[kind] = rows.flatMap(row => !local(row) ? [row] : next < nearby.length ? [nearby[next++]] : [])
    owners[kind].push(...nearby.slice(next))
  }
  return wallColumns(owners)
}

// Some courtyards and outside steps survive the loss of their mesh, so
// returning along the same street keeps the same arrangement. Forget them
// before copying the collision sites to a region that no longer owns them.
export function tileDetails(side) {
  const live = new Map()
  function keep(i, j, release) {
    const key = i * 2000 + j
    let row = live.get(key)
    if (!row) {
      row = { i, j, releases: [] }
      live.set(key, row)
    }
    row.releases.push(release)
  }
  function retire(resident) {
    retireTiles(live, side, resident, row => {
      for (const release of row.releases) release()
    })
  }
  return { keep, retire }
}

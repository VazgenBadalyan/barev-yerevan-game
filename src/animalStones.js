import list from './animalStones.json' with { type: 'json' }

// Steps, flower beds and benches that people walk through, so the game calls the ground
// there free. A dog that lies down would be inside the stone. tools/animals/stones.js looks
// for them around the homes of the animals and writes the list: rows of cells of 25 cm,
// each [steps to the next row, steps along it, how many], from the row and place before.
const size = 0.25
const tiles = new Map()
const key = (i, j) => (i >> 5) * 65536 + (j >> 5)
{
  let i = 0, j = 0
  for (let n = 0; n < list.length; n += 3) {
    j += list[n]
    i += list[n + 1]
    for (let a = i; a < i + list[n + 2]; a++) {
      const k = key(a, j)
      let rows = tiles.get(k)
      if (!rows) tiles.set(k, (rows = new Int32Array(32)))
      rows[j & 31] |= 1 << (a & 31)
    }
  }
}
export const stones = {
  // The tool that makes the list looks at the city without it.
  off: false,
  at(x, z, r = 0) {
    if (stones.off) return false
    for (let j = Math.floor((z - r) / size), last = Math.floor((z + r) / size); j <= last; j++)
      for (let i = Math.floor((x - r) / size), end = Math.floor((x + r) / size); i <= end; i++) {
        const rows = tiles.get(key(i, j))
        if (rows && rows[j & 31] & (1 << (i & 31))) return true
      }
    return false
  },
}

// The ground far away. A street square brings its own heights, but the eye reaches
// further than the streets that are loaded: from Avan down to the lake, from Malatia up
// to the centre. This is the whole outer city with one post in 96 m, small enough to
// come along with the game. Part of tools/build-squares.mjs.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { elevation } from '../src/elevation.js'
import { roughStep as step } from '../src/roughGround.js'

export function roughGround({ index, files }, write = true) {
  const { side } = index, posts = side / step
  const own = [...files].filter(([, page]) => page.ground?.signed).map(([key]) => key.split('_').map(Number))
  if (!own.length) throw Error('No outer survey')
  const x = Math.min(...own.map(([i]) => i)), z = Math.min(...own.map(([, j]) => j))
  const across = Math.max(...own.map(([i]) => i)) - x + 1, down = Math.max(...own.map(([, j]) => j)) - z + 1
  const width = across * posts + 1, height = down * posts + 1
  // Where the old survey of the centre is the only one, it stays the only one.
  const squares = Array.from({ length: down }, () => Array(across).fill(0))
  const wanted = new Set()
  for (const [i, j] of own) {
    squares[j - z][i - x] = 1
    for (let v = 0; v <= posts; v++) for (let u = 0; u <= posts; u++) wanted.add(((j - z) * posts + v) * width + (i - x) * posts + u)
  }
  // Decimetres, each as the step from the post before it in the row.
  const rows = []
  for (let v = 0; v < height; v++) {
    const row = []
    let last = 0
    for (let u = 0; u < width; u++) {
      const value = wanted.has(v * width + u) ? Math.round(elevation((x * posts + u) * step, (z * posts + v) * step) * 10) : last
      row.push(value - last)
      last = value
    }
    rows.push(row)
  }
  const data = JSON.stringify({ side, x: x * side, z: z * side, squares: squares.map((row) => row.join('')), rows }) + '\n'
  const file = new URL('../src/roughGround.json', import.meta.url)
  if (write && (!existsSync(file) || readFileSync(file, 'utf8') !== data)) writeFileSync(file, data)
  return JSON.parse(data)
}

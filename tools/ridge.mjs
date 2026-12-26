// Finds the outline of Little and Great Ararat in public/textures/ararat.jpg and
// writes it to src/ridge.json: heights from 0 (foot of the photo) to 1, from the east
// end to the west end of the mountains.
// node tools/ridge.mjs
import sharp from 'sharp'
import { writeFileSync } from 'node:fs'
const from = 0.3, to = 1, steps = 280
// Where the outline runs roughly. The search stays close to it.
const rough = [
  [0, 0.57], [0.35, 0.565], [0.4, 0.57], [0.437, 0.594], [0.47, 0.613], [0.496, 0.633], [0.52, 0.614], [0.545, 0.597], [0.566, 0.597],
  [0.6, 0.609], [0.625, 0.62], [0.6625, 0.636], [0.7, 0.66], [0.715, 0.673], [0.728, 0.68], [0.759, 0.674], [0.781, 0.655],
  [0.8125, 0.636], [0.875, 0.629], [0.9125, 0.625], [0.956, 0.599], [1, 0.586],
]
const roughAt = (x) => {
  const i = Math.max(1, rough.findIndex((q) => q[0] >= x)), [a, b] = [rough[i - 1], rough[i]]
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])
}
const { data, info } = await sharp('public/textures/ararat.jpg').blur(1.2).raw().toBuffer({ resolveWithObject: true })
const { width: w, height: h, channels: n } = info
const at = (x, y) => { const i = (Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, x)) * n; return [data[i], data[i + 1], data[i + 2]] }
const raw = []
for (let k = 0; k <= steps; k++) {
  const x = from + ((to - from) * k) / steps, px = Math.round(x * (w - 1)), guess = Math.round((1 - roughAt(x)) * h)
  // Above the ridge the sky hardly changes from row to row. The first strong step is the ridge.
  let best = 0, row = guess
  for (let y = guess - 30; y < guess + 34; y++) {
    let step = 0
    for (let c = 0; c < 3; c++) step += Math.abs(at(px, y + 4)[c] - at(px, y - 4)[c])
    if (step > best * 1.25 + 4) { best = step; row = y } else if (best > 60 && y > row + 6) break
  }
  raw.push([1 - row / h, best])
}
// Haze and the shaded side of the snow hide the edge in three places: there the outline
// runs straight from one end to the other.
const place = (x) => Math.round(((x - from) / (to - from)) * steps)
// A lone column may catch a rock or a cloud: the middle one of five neighbours counts.
const heights = raw.map((_, k) => {
  const near = raw.slice(Math.max(0, k - 2), k + 3).map((q) => q[0]).sort((a, b) => a - b)
  return near[near.length >> 1]
})
heights[0] = roughAt(from)
heights[place(0.4)] = roughAt(0.4)
for (const [a, b] of [[from, 0.4], [0.4, 0.4425], [0.5, 0.52]].map((q) => q.map(place)))
  for (let k = a + 1; k < b; k++) heights[k] = heights[a] + ((heights[b] - heights[a]) * (k - a)) / (b - a)
heights.forEach((y, k) => (heights[k] = +y.toFixed(4)))
writeFileSync('src/ridge.json', JSON.stringify({ from, to, heights }) + '\n')
console.log(raw.filter((_, k) => k % 20 === 0).map((q, i) => (from + (to - from) * i * 20 / steps).toFixed(2) + ':' + q[0].toFixed(3) + '/' + Math.round(q[1])).join(' '))

// Cuts the clouds out of a photographed sky: public/textures/clouds.jpg. The colour of
// the sky itself comes from src/air.js, so the same clouds pass by day and at sunset.
// node tools/clouds.mjs <sky.jpg>: "Kloofendal 38d Partly Cloudy Pure Sky", Poly Haven, CC0.
// Red is how much cloud covers the sky, green how bright it is. The picture reaches from
// straight up to the horizon, the sun stands in the middle.
import sharp from 'sharp'

const W = 4096, H = 1024, sun = 0.6
const { data } = await sharp(process.argv[2]).resize(W, H * 2).extract({ left: 0, top: 0, width: W, height: H }).removeAlpha().raw().toBuffer({ resolveWithObject: true })
const white = new Float32Array(W * H), light = new Float32Array(W * H), base = [], top = []
for (let y = 0; y < H; y++) {
  const row = []
  for (let x = 0; x < W; x++) {
    const k = (y * W + ((x + Math.round((sun - 0.5) * W)) % W)) * 3
    row.push((white[y * W + x] = data[k] / Math.max(1, data[k + 2])))
    light[y * W + x] = 0.3 * data[k] + 0.59 * data[k + 1] + 0.11 * data[k + 2]
  }
  row.sort((a, b) => a - b)
  // The clear part of each height, a little paler towards the horizon.
  base.push(row[Math.floor(W * 0.16)] + 0.03)
  top.push(Math.max(row[Math.floor(W * 0.985)], 0.9))
}
const calm = (list, r) => list.map((_, i) => { let s = 0, n = 0; for (let j = Math.max(0, i - r); j <= Math.min(list.length - 1, i + r); j++) { s += list[j]; n++ } return s / n })
const low = calm(base, 60), high = calm(top, 60)
const out = Buffer.alloc(W * H * 3)
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const i = y * W + x, m = Math.max(0, Math.min(1, (white[i] - low[y]) / (high[y] - low[y])))
    out[i * 3] = 255 * m
    out[i * 3 + 1] = Math.max(0, Math.min(255, light[i]))
    out[i * 3 + 2] = out[i * 3 + 1]
  }
const { size } = await sharp(out, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 74, mozjpeg: true, chromaSubsampling: '4:4:4' }).toFile('public/textures/clouds.jpg')
console.log(size)

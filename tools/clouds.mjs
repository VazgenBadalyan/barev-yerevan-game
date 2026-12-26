// Cuts the clouds out of a photographed sky: public/textures/clouds.jpg. The colour of
// the sky itself comes from src/air.js, so the same clouds pass by day and at sunset.
// node tools/clouds.mjs <sky.jpg>: "Kloofendal 38d Partly Cloudy Pure Sky", Poly Haven, CC0.
// Red is how much cloud covers the sky, green how bright it is. The picture reaches from
// straight up to the horizon, the largest bank stands in the middle.
import sharp from 'sharp'

const W = 4096, H = 1024, sun = 0.6, N = W * H
const { data } = await sharp(process.argv[2]).resize(W, H * 2).extract({ left: 0, top: 0, width: W, height: H }).removeAlpha().raw().toBuffer({ resolveWithObject: true })
let white = new Float32Array(N), light = new Float32Array(N)
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const k = (y * W + ((x + Math.round((sun - 0.5) * W)) % W)) * 3
    white[y * W + x] = data[k] / Math.max(1, data[k + 2])
    light[y * W + x] = (0.3 * data[k] + 0.59 * data[k + 1] + 0.11 * data[k + 2]) / 255
  }
// Mean of a square around every point. The picture closes to a ring.
function mean(from, r) {
  const across = new Float32Array(N), out = new Float32Array(N), n = 2 * r + 1
  for (let y = 0; y < H; y++) {
    let s = 0
    for (let j = -r; j <= r; j++) s += from[y * W + ((j + W) % W)]
    for (let x = 0; x < W; x++) {
      across[y * W + x] = s / n
      s += from[y * W + ((x + r + 1) % W)] - from[y * W + ((x - r + W) % W)]
    }
  }
  const row = (y) => Math.max(0, Math.min(H - 1, y)) * W
  for (let x = 0; x < W; x++) {
    let s = 0
    for (let j = -r; j <= r; j++) s += across[row(j) + x]
    for (let y = 0; y < H; y++) {
      out[y * W + x] = s / n
      s += across[row(y + r + 1) + x] - across[row(y - r) + x]
    }
  }
  return out
}
const each = (f) => Float32Array.from({ length: N }, (_, i) => f(i))
// The photograph keeps its colours in coarse blocks, its brightness is sharp. A guided
// filter gives the colours the edges of the brightness.
{
  const r = 14, I = mean(light, r), P = mean(white, r), II = mean(each((i) => light[i] ** 2), r), IP = mean(each((i) => light[i] * white[i]), r)
  const a = each((i) => (IP[i] - I[i] * P[i]) / (II[i] - I[i] ** 2 + 0.0002)), b = each((i) => P[i] - a[i] * I[i])
  const A = mean(a, r), B = mean(b, r)
  white = each((i) => A[i] * light[i] + B[i])
}
// The sun itself is painted over with the cloud to its right.
for (const list of [white, light]) {
  const from = list.slice(), cx = 0.5 * W, cy = 0.575 * H, off = Math.round(-0.1 * W)
  for (let y = 0; y < H; y++)
    for (let x = Math.floor(cx - 420); x < cx + 420; x++) {
      const d = Math.hypot(x - cx, (y - cy) * 1.1), t = Math.max(0, Math.min(1, (290 - d) / 110)), k = t * t * (3 - 2 * t)
      if (k) list[y * W + x] += (from[y * W + x - off] - from[y * W + x]) * k
    }
}
const base = [], top = []
for (let y = 0; y < H; y++) {
  const row = Array.from(white.subarray(y * W, y * W + W)).sort((a, b) => a - b)
  // The clear part of each height, a little paler towards the horizon.
  base.push(row[Math.floor(W * 0.16)] + 0.03)
  top.push(Math.max(row[Math.floor(W * 0.985)], 0.9))
}
const calm = (list, r) => list.map((_, i) => { let s = 0, n = 0; for (let j = Math.max(0, i - r); j <= Math.min(list.length - 1, i + r); j++) { s += list[j]; n++ } return s / n })
const low = calm(base, 60), high = calm(top, 60)
const much = each((i) => Math.max(0, Math.min(1, (white[i] - low[Math.floor(i / W)]) / (high[Math.floor(i / W)] - low[Math.floor(i / W)]))))
// Thousands of small holes look like a stain. They close by half, the large shapes stay.
const wide = mean(mean(much, 22), 22)
const out = Buffer.alloc(N * 3)
for (let i = 0; i < N; i++) {
  out[i * 3] = 255 * (much[i] * 0.56 + wide[i] * 0.44)
  out[i * 3 + 1] = out[i * 3 + 2] = Math.max(0, Math.min(255, 255 * light[i]))
}
const { size } = await sharp(out, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 80, mozjpeg: true, chromaSubsampling: '4:4:4' }).toFile('public/textures/clouds.jpg')
console.log(size)

// Shows a relief as a picture before it goes into the game: node tools/reliefs/look.mjs friendship out.png [width] [x y w h]
import sharp from 'sharp'
import { develop } from './clay.mjs'
const [name, out, wide = 1100, ...cut] = process.argv.slice(2), m = await import(`./${name}.mjs`)
const t0 = Date.now(), clay = m[name](1), W = +wide, H = Math.round((W * clay.h) / clay.w), p = develop(clay, W, H, m.lights), data = Buffer.alloc(W * H * 3)
for (let i = 0; i < W * H; i++) {
  const s = p.s[i], n = [p.nx[i], p.ny[i], Math.sqrt(Math.max(0, 1 - p.nx[i] ** 2 - p.ny[i] ** 2))]
  // Shine: two lamps, seen from the front.
  let shine = 0
  for (const [x, y] of [[-0.42, 0.2], [0.42, 0.2]]) shine += Math.max(0, 1 - Math.hypot(n[0] - x, n[1] - y) * 9) ** 2
  const v = 205 * s ** 0.8 + 90 * shine * Math.min(1, s), k = Math.max(0, 0.75 - s)
  data[i * 3] = Math.min(255, v)
  data[i * 3 + 1] = Math.min(255, v * (1 - 0.1 * k) * 0.985)
  data[i * 3 + 2] = Math.min(255, v * (1 - 0.32 * k) * 0.94)
}
let q = sharp(data, { raw: { width: W, height: H, channels: 3 } })
if (cut.length) q = q.extract(Object.fromEntries(['left', 'top', 'width', 'height'].map((k, i) => [k, +cut[i]])))
await q.png().toFile(out)
console.log(out, W, H, Date.now() - t0, 'ms')

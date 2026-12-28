// Bakes public/textures/matter.jpg: six photographed surfaces, one below the other,
// for the walls and the asphalt of the whole city (src/matter.js).
// node tools/matter.mjs <folder with the photographs>
// Red is the light and dark of the photograph, half is its mean. Green and blue say
// which way the surface leans, right and up, so that the sun can model it.
// The colour is left out: the walls keep the paint of the survey.
// Photographs, all CC0: Poly Haven (rock_surface, granular_concrete, yellow_plaster,
// grey_plaster_02, rough_concrete, asphalt_02: public/textures/asphalt_02.jpg), ambientCG (Travertine009).
import sharp from 'sharp'

const from = process.argv[2] ?? '.',
  n = 1024
const linear = Float32Array.from({ length: 256 }, (_, i) => (i <= 10 ? i / 255 / 12.92 : ((i / 255 + 0.055) / 1.055) ** 2.4))
const wrap = (i) => ((i % n) + n) % n
async function light(file, zoom = 1) {
  const { data } = await sharp(`${from}/${file}`).resize(n, n).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const out = new Float32Array(n * n)
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const k = (wrap(y * zoom) * n + wrap(x * zoom)) * 3
      out[y * n + x] = 0.25 * linear[data[k]] + 0.6 * linear[data[k + 1]] + 0.15 * linear[data[k + 2]]
    }
  return level(out)
}
async function lean(file) {
  const { data } = await sharp(`${from}/${file}`).resize(n, n).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const u = new Float32Array(n * n),
    v = new Float32Array(n * n)
  for (let i = 0; i < n * n; i++) {
    u[i] = data[i * 3] / 127.5 - 1
    v[i] = data[i * 3 + 1] / 127.5 - 1
  }
  return { u: centre(u), v: centre(v) }
}
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length
const level = (a) => { const m = mean(a); return a.map((x) => x / m) }
const centre = (a) => { const m = mean(a); return a.map((x) => x - m) }
// Box blur three times over the edge, close to a soft lens.
function blur(a, r) {
  let q = a
  for (let pass = 0; pass < 3; pass++)
    for (const [step, line] of [[1, n], [n, 1]]) {
      const out = new Float32Array(n * n)
      for (let l = 0; l < n; l++) {
        const at = (i) => l * line + wrap(i) * step
        let sum = 0
        for (let i = -r; i <= r; i++) sum += q[at(i)]
        for (let i = 0; i < n; i++) {
          out[at(i)] = sum / (2 * r + 1)
          sum += q[at(i + r + 1)] - q[at(i - r)]
        }
      }
      q = out
    }
  return q
}
// Large stains would show how the picture repeats. "keep" is how much of them stays.
function even(a, r, keep) {
  const wide = blur(a, r)
  return level(a.map((x, i) => x / (wide[i] * (1 - keep) + keep)))
}
let seed = 71
const luck = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
// Bubbles of gas in the stone: many small ones, a few as large as a thumb, in swarms.
function pores(count, small, large, flat = 1) {
  const deep = new Float32Array(n * n),
    swarm = Array.from({ length: 34 }, () => [luck() * n, luck() * n, 30 + 120 * luck()])
  for (let k = 0; k < count; k++) {
    let x = luck() * n, y = luck() * n
    if (luck() < 0.6) {
      const [a, b, r] = swarm[Math.floor(luck() * swarm.length)]
      x = a + (luck() + luck() - 1) * r
      y = b + (luck() + luck() - 1) * r * flat
    }
    const size = small + (large - small) * luck() ** 7, turn = luck() * 3.1416, slim = (0.45 + 0.5 * luck()) * flat, depth = 0.55 + 0.45 * luck()
    const lying = flat < 1 ? (turn - 1.57) * 0.12 : turn, c = Math.cos(lying), s = Math.sin(lying), wobble = luck() * 6
    for (let j = -Math.ceil(size * 1.5); j <= size * 1.5; j++)
      for (let i = -Math.ceil(size * 1.5); i <= size * 1.5; i++) {
        const u = (i * c + j * s) / size, v = (j * c - i * s) / size / slim, way = Math.atan2(v, u)
        const r = Math.hypot(u, v) * (1 + 0.16 * Math.sin(way * 3 + wobble) + 0.09 * Math.sin(way * 7 + wobble * 2))
        if (r >= 1.25) continue
        const at = wrap(Math.round(y + j)) * n + wrap(Math.round(x + i))
        deep[at] = Math.max(deep[at], depth * Math.min(1, (1.25 - r) * 2.2))
      }
  }
  return deep
}
// The walls of a hollow lean inwards.
function slopes(deep, strength) {
  const u = new Float32Array(n * n), v = new Float32Array(n * n)
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const at = (i, j) => deep[wrap(y + j) * n + wrap(x + i)]
      u[y * n + x] = (at(1, 0) - at(-1, 0)) * strength
      v[y * n + x] = -(at(0, 1) - at(0, -1)) * strength
    }
  return { u, v }
}
const mix = (parts) => {
  const out = { l: new Float32Array(n * n).fill(1), u: new Float32Array(n * n), v: new Float32Array(n * n) }
  for (const { l, power = 1, lean: way, slope = 1 } of parts)
    for (let i = 0; i < n * n; i++) {
      if (l) out.l[i] *= Math.max(0.02, 1 + (l[i] - 1) * power)
      if (way) {
        out.u[i] += way.u[i] * slope
        out.v[i] += way.v[i] * slope
      }
    }
  out.l = level(out.l)
  return out
}
const dark = (deep, k) => deep.map((d) => 1 - k * d)

// The photographed road has long cracks, which would come back every few metres. They are
// covered with sound asphalt from elsewhere in the picture; the shader draws its own.
function heal(a) {
  const soft = blur(a, 3), wide = blur(a, 40), bad = new Float32Array(n * n)
  for (let i = 0; i < n * n; i++) bad[i] = soft[i] < 0.70 * wide[i] ? 1 : 0
  const near = blur(bad, 5).map((x) => Math.min(1, Math.max(0, x * 9 - 0.25)))
  const out = a.slice()
  const ways = [[211, 97], [-173, 260], [390, -140], [-330, -310], [120, 480], [500, 333]]
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = y * n + x
      if (!near[i]) continue
      const k = ways.map(([u, v]) => wrap(y + v) * n + wrap(x + u)).reduce((p, q) => (near[q] < near[p] ? q : p))
      out[i] = a[i] * (1 - near[i]) + ((a[k] * wide[i]) / wide[k]) * near[i]
    }
  return level(out)
}
const road = even(heal(await light('asphalt_02-diff.jpg')), 90, 0.25)
const holes = pores(6400, 1.3, 13), pits = pores(1500, 1.4, 11, 0.42)
const sand = await light('granular_concrete-diff.jpg'), sandLean = await lean('granular_concrete-nor_gl.jpg')
const layers = [
  // 0 tuff, 1.6 m wide: spots of ash, grains, pores
  mix([
    { l: even(await light('rock_surface-diff.jpg'), 90, 0.35), power: 1.0, lean: await lean('rock_surface-nor_gl.jpg'), slope: 1.1 },
    { l: sand, power: 0.75, lean: sandLean, slope: 0.7 },
    { l: dark(holes, 0.46), lean: slopes(holes, 0.55) },
  ]),
  // 1 travertine, 1.6 m: level layers with slits
  mix([
    { l: even(await light('Travertine009.jpg'), 120, 0.5), power: 1.7 },
    { l: sand, power: 0.35, lean: sandLean, slope: 0.35 },
    { l: dark(pits, 0.5), lean: slopes(pits, 0.5) },
  ]),
  // 2 plaster, 2 m
  mix([{ l: even(await light('yellow_plaster-diff.jpg'), 110, 0.35), power: 0.8, lean: await lean('yellow_plaster-nor_gl.jpg'), slope: 1.5 }]),
  // 3 concrete, 2 m
  mix([
    { l: even(await light('grey_plaster_02-diff.jpg'), 120, 0.45), power: 0.9, lean: await lean('grey_plaster_02-nor_gl.jpg'), slope: 1.1 },
  ]),
  // 4 hewn stone, 1.6 m
  mix([
    { l: even(await light('rough_concrete-diff.jpg'), 90, 0.4), power: 1.3, lean: await lean('rough_concrete-nor_gl.jpg'), slope: 1.3 },
    { l: sand, power: 0.5 },
  ]),
  // 5 asphalt, 5.2 m: even tar with pale stones. Those are up to four times as light as
  // the tar, so the picture holds 0.55 of the contrast and the shader gives it back.
  mix([{ l: road, power: 0.55, lean: slopes(blur(road, 1), -0.45) }]),
]
const data = Buffer.alloc(n * n * 3 * layers.length)
layers.forEach(({ l, u, v }, k) => {
  let dev = 0, tilt = 0
  for (let i = 0; i < n * n; i++) {
    const at = (k * n * n + i) * 3
    data[at] = Math.max(0, Math.min(255, 127.5 * l[i]))
    data[at + 1] = Math.max(0, Math.min(255, 127.5 + 127.5 * u[i]))
    data[at + 2] = Math.max(0, Math.min(255, 127.5 + 127.5 * v[i]))
    dev += (l[i] - 1) ** 2
    tilt += u[i] ** 2 + v[i] ** 2
  }
  console.log('layer', k, 'contrast', Math.sqrt(dev / n / n).toFixed(3), 'relief', Math.sqrt(tilt / n / n).toFixed(3))
})
const file = await sharp(data, { raw: { width: n, height: n * layers.length, channels: 3 } }).jpeg({ quality: 72, chromaSubsampling: '4:4:4', mozjpeg: true }).toFile('public/textures/matter.jpg')
console.log(file.size)

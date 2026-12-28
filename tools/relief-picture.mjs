// Keeps only the four carved bands of public/textures/republic.png. Its stone and
// windows are drawn by src/facadeMaterial.js now, and a flat colour in their place
// saves two thirds of the download. The bands stay where they were, because
// src/living/materials.js reads them too. node tools/relief-picture.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { crc32, deflateSync, inflateSync } from 'node:zlib'

const file = new URL('../public/textures/republic.png', import.meta.url)
const png = readFileSync(file)
let w, h
const parts = []
for (let at = 8; at < png.length; ) {
  const size = png.readUInt32BE(at),
    type = png.toString('latin1', at + 4, at + 8),
    body = png.subarray(at + 8, at + 8 + size)
  if (type === 'IHDR') {
    w = body.readUInt32BE(0)
    h = body.readUInt32BE(4)
    if (body[8] !== 8 || body[9] !== 2 || body[12]) throw new Error('Expected plain 8 bit RGB')
  }
  if (type === 'IDAT') parts.push(body)
  at += size + 12
}
const raw = inflateSync(Buffer.concat(parts)),
  row = w * 3,
  rgb = Buffer.alloc(row * h)
const paeth = (a, b, c) => {
  const p = a + b - c,
    x = Math.abs(p - a),
    y = Math.abs(p - b),
    z = Math.abs(p - c)
  return x <= y && x <= z ? a : y <= z ? b : c
}
for (let y = 0; y < h; y++) {
  const filter = raw[y * (row + 1)]
  for (let i = 0; i < row; i++) {
    const a = i < 3 ? 0 : rgb[y * row + i - 3],
      b = y ? rgb[(y - 1) * row + i] : 0,
      c = y && i > 2 ? rgb[(y - 1) * row + i - 3] : 0
    rgb[y * row + i] = raw[y * (row + 1) + 1 + i] + [0, a, b, (a + b) >> 1, paeth(a, b, c)][filter]
  }
}
const flat = [186, 153, 118]
const right = w >> 1,
  top = h >> 1
for (let y = 0; y < h; y++)
  for (let x = 0; x < w; x++) if (x >= right || y < top) for (let k = 0; k < 3; k++) rgb[y * row + x * 3 + k] = flat[k]

const out = Buffer.alloc((row + 1) * h)
for (let y = 0; y < h; y++) {
  let best = Infinity
  // The usual rule: the filter with the smallest differences packs best.
  for (const filter of [1, 2, 4]) {
    const line = Buffer.alloc(row + 1)
    line[0] = filter
    let sum = 0
    for (let i = 0; i < row; i++) {
      const a = i < 3 ? 0 : rgb[y * row + i - 3],
        b = y ? rgb[(y - 1) * row + i] : 0,
        c = y && i > 2 ? rgb[(y - 1) * row + i - 3] : 0
      line[i + 1] = rgb[y * row + i] - (filter === 1 ? a : filter === 2 ? b : paeth(a, b, c))
      sum += line[i + 1] < 128 ? line[i + 1] : 256 - line[i + 1]
    }
    if (sum < best) {
      best = sum
      line.copy(out, y * (row + 1))
    }
  }
}
const chunk = (type, body) => {
  const head = Buffer.alloc(4),
    named = Buffer.concat([Buffer.from(type, 'latin1'), body]),
    tail = Buffer.alloc(4)
  head.writeUInt32BE(body.length)
  tail.writeUInt32BE(crc32(named))
  return Buffer.concat([head, named, tail])
}
const ihdr = Buffer.alloc(13)
ihdr.writeUInt32BE(w, 0)
ihdr.writeUInt32BE(h, 4)
ihdr[8] = 8
ihdr[9] = 2
const result = Buffer.concat([
  png.subarray(0, 8),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(out, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
])
writeFileSync(file, result)
console.log(`${png.length} to ${result.length} bytes`)

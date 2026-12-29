// Coordinates are assigned in first-visit order. Send each new point
// relative to the previous point, and re-use a vertex at junctions.
// Keep adjusted positions and all the road attributes at JSON precision.
import { gzipSync } from 'node:zlib'

export function roadPacket({ names, count, ways, points, adjusted = [] }) {
  const headers = new Map(), codes = [], runs = [], positions = []
  function put(bytes, n) {
    if (!Number.isSafeInteger(n) || n < 0 || n > 0x7fffffff) throw Error('Bad road value')
    while (n >= 128) {
      bytes.push((n & 127) | 128)
      n >>>= 7
    }
    bytes.push(n)
  }
  let next = 0, x = 0, z = 0
  const signed = q => q < 0 ? -2 * q - 1 : 2 * q
  for (const [title, width, flags, cost, ids] of ways) {
    const key = JSON.stringify([title, width, flags, cost])
    if (!headers.has(key)) headers.set(key, headers.size)
    put(codes, headers.get(key))
    put(runs, ids.length)
    for (const i of ids) {
      if (i > next) throw Error('Unexpected junction order')
      put(runs, next - i)
      if (i === next) {
        next++
        put(positions, signed(points[2 * i] - x))
        put(positions, signed(points[2 * i + 1] - z))
      }
      x = points[i * 2]
      z = points[i * 2 + 1]
    }
  }
  if (next * 2 !== points.length) throw Error('Unused street nodes')
  const header = [1, names, count, adjusted, Array.from(headers.keys(), key => JSON.parse(key)),
    ways.length, next, codes.length, runs.length]
  return gzipSync(Buffer.concat([Buffer.from(JSON.stringify(header) + '\n'),
    Buffer.from(codes), Buffer.from(runs), Buffer.from(positions)]), { level: 9 })
}

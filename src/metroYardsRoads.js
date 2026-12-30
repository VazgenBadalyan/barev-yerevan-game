// Streets that pass over or under the open metro line, with the cars on them.
import { toned } from './metroYardsKit.js'
import { frame, paths } from './metroYardsLand.js'

const concrete = 0xb9b0a0
// The bridges of Garegin Nzhdeh Street: two roadways high over the metro and the railway.
export const overpass = { x0: -6500, x1: -6838, z: [6839.5, 6856], wide: 12.5, high: 8.1, ramp: 120 }
export function crossings(w, path, s0, s1) {
  const mid = (s0 + s1) / 2
  if (path.id === 0 && mid - 40 <= 7072 && mid + 40 > 7072) nzhdeh(w)
  if (path.id === 1 && mid - 40 <= 10232 && mid + 40 > 10232) old(w, frame(paths[1], 10232))
}
function nzhdeh(w) {
  const { x0, x1, z, wide, high, ramp } = overpass, top = (x) => (x > x0 ? high * Math.max(0, 1 - (x - x0) / ramp) : x < x1 ? high * Math.max(0, 1 - (x1 - x) / ramp) : high)
  for (const zz of z) {
    const h = wide / 2
    for (let x = x0 + ramp; x > x1 - ramp; x -= 13) {
      const a = x, b = Math.max(x1 - ramp, x - 13), ya = top(a), yb = top(b), span = a <= x0 && b >= x1
      w.quad('asphalt', [a, ya, zz + h - 1.6], [b, yb, zz + h - 1.6], [b, yb, zz - h + 1.6], [a, ya, zz - h + 1.6], { colour: 0xd0cecb, snow: 60 })
      for (const k of [-1, 1]) {
        const e = zz + k * h, f = zz + k * (h - 1.6)
        w.quad('cast', [a, ya + 0.16, f], [b, yb + 0.16, f], [b, yb + 0.16, e], [a, ya + 0.16, e], { colour: concrete, snow: 200 }).quad('plain', [a, ya, f], [b, yb, f], [b, yb + 0.16, f], [a, ya + 0.16, f], { colour: concrete })
        const low = span ? 1.25 : 0
        w.quad('cast', [a, span ? ya - low : 0, e], [b, span ? yb - low : 0, e], [b, yb + 0.3, e], [a, ya + 0.3, e], { colour: concrete, low: 0.75 })
        for (const y of [0.75, 1.15]) w.rod('plain', [a, ya + y, e], [b, yb + y, e], 0.035, { sides: 4, colour: 0x7f8a94 })
        for (let i = 0; i < 6; i++) { const t = i / 6, u = a + (b - a) * t, y = ya + (yb - ya) * t; w.rod('plain', [u, y + 0.2, e], [u, y + 1.15, e], 0.03, { sides: 4, colour: 0x7f8a94 }) }
      }
      if (span) w.quad('cast', [a, ya - 1.25, zz - h], [b, yb - 1.25, zz - h], [b, yb - 1.25, zz + h], [a, ya - 1.25, zz + h], { colour: toned(concrete, 0.8), ao: 0.45 })
    }
    // Pillars stand where no track is.
    for (const x of [-6512, -6536, -6560, -6583, -6606.5, -6638.6, -6662, -6686, -6712, -6738, -6764, -6790, -6816]) {
      for (const k of [-3.4, 3.4]) w.rod('cast', [x, -0.2, zz + k], [x, high - 2, zz + k], 0.55, { sides: 10, colour: concrete, low: 0.7 })
      w.box('cast', x, high - 2.1, zz, 1.3, 0.9, wide - 1, { colour: toned(concrete, 0.96), under: true })
    }
  }
  for (let i = 0, x = x0 - 8; x > x1; x -= 30, i++) for (const [zz, k] of [[z[0] - wide / 2 + 0.4, 1], [z[1] + wide / 2 - 0.4, -1]]) {
    w.rod('plain', [x, high, zz], [x, high + 8.6, zz], 0.1, { r1: 0.06, sides: 6, colour: 0x8b8f92 }).rod('plain', [x, high + 8.5, zz], [x, high + 9, zz + k * 1.7], 0.05, { sides: 4, colour: 0x8b8f92 })
    w.box('plain', x, high + 8.95, zz + k * 1.9, 0.26, 0.1, 0.7, { colour: 0xfff0d0, sort: 4 })
  }
}
// The bridge of a railway that is no longer in use, and the narrow road beside it.
function old(w, f) {
  const at = (u, v, y) => [f.x + f.cos * u + f.sin * v, y, f.z + f.sin * u - f.cos * v], under = f.y + 4.45
  for (const [v, wide, steel] of [[0, 3.6, true], [-9, 5.4, false]]) {
    const top = under + (steel ? 1.2 : 0.75), c = steel ? 0x7a5a4a : concrete
    for (const k of [-1, 1]) {
      const e = v + (k * wide) / 2
      w.quad(steel ? 'plain' : 'cast', at(-7, e, under), at(7, e, under), at(7, e, top + (steel ? 0.2 : 0.3)), at(-7, e, top + (steel ? 0.2 : 0.3)), { colour: c, low: 0.8 })
      if (steel) for (let u = -6.6; u <= 6.7; u += 1.1) w.quad('plain', at(u, e + k * 0.1, under), at(u + 0.1, e + k * 0.1, under), at(u + 0.1, e + k * 0.1, top + 0.2), at(u, e + k * 0.1, top + 0.2), { colour: toned(c, 0.75) })
      for (const y of [0.55, 1.05]) w.rod('plain', at(-7, e, top + y), at(7, e, top + y), 0.03, { sides: 4, colour: 0x6f7478 })
      for (let u = -7; u <= 7; u += 1.75) w.rod('plain', at(u, e, top), at(u, e, top + 1.05), 0.03, { sides: 4, colour: 0x6f7478 })
      // Banks and wing walls that carry it on both sides.
      w.quad('cast', at(k * 7, v - wide / 2 - 0.4, f.y - 0.4), at(k * 7, v + wide / 2 + 0.4, f.y - 0.4), at(k * 7, v + wide / 2 + 0.4, under + 0.1), at(k * 7, v - wide / 2 - 0.4, under + 0.1), { colour: concrete, low: 0.65 })
      for (const q of [-1, 1]) {
        const g = v + q * (wide / 2 + 0.3)
        w.quad('earth', at(k * 7, g, top), at(k * 46, g, 0.2), at(k * 46, g + q * 0.4, 0), at(k * 7, g + q * top * 1.5, 0), { colour: 0xa39a78, snow: 200 })
        w.quad('cast', at(k * 7, g, -0.2), at(k * 11, g + q * 0.1, -0.2), at(k * 11, g + q * 0.1, top * 0.8), at(k * 7, g, top + 0.1), { colour: concrete })
      }
      w.quad(steel ? 'ballast' : 'asphalt', at(k * 7, v - wide / 2 - 0.3, top), at(k * 46, v - wide / 2 - 0.3, 0.2), at(k * 46, v + wide / 2 + 0.3, 0.2), at(k * 7, v + wide / 2 + 0.3, top), { colour: 0xc9c4ba, snow: 170 })
    }
    w.quad('cast', at(-7, v - wide / 2, under), at(7, v - wide / 2, under), at(7, v + wide / 2, under), at(-7, v + wide / 2, under), { colour: 0x7d766c, ao: 0.45 })
    w.quad(steel ? 'wood' : 'asphalt', at(-7, v - wide / 2, top), at(7, v - wide / 2, top), at(7, v + wide / 2, top), at(-7, v + wide / 2, top), { colour: 0xc9c4ba, snow: 170 })
  }
}
// ------------------------------------------------------------------ cars
// Nothing grows below the bridge.
export const underPass = (x, z) => x < overpass.x0 + 40 && x > overpass.x1 - 40 && z > overpass.z[0] - 9 && z < overpass.z[1] + 9
// A car seen from a train: body, windows, wheels. Its nose looks to +x or -x.
const paints = [0xe6e6e2, 0xd4d6d6, 0x2a2c30, 0x8e9296, 0xe2e0da, 0x5a6470, 0x6e2f2c, 0xb9bcbe, 0x31404e, 0xdcdcd8]
export function car(w, x, y, z, way, n) {
  const c = paints[n % paints.length], kind = n % 4, long = kind === 3 ? 5.4 : 4.5, high = kind === 3 ? 2.1 : kind === 1 ? 1.68 : 1.46, waist = high * (kind === 3 ? 0.5 : 0.58), half = 0.9
  const at = (u, h, v) => [x + way * u, y + h, z + way * v], nose = long / 2, roof = [[-nose + (kind === 0 ? 0.75 : 0.25), waist], [-nose + (kind === 0 ? 1.35 : 0.5), high], [kind === 3 ? 1.5 : 0.55, high], [kind === 3 ? 2.0 : 1.35, waist]]
  const body = [[-nose, 0.32], [-nose, waist * 0.96], [roof[0][0], waist], [roof[3][0], waist], [nose - 0.12, waist * 0.8], [nose, waist * 0.55], [nose, 0.32]]
  for (const s of [-1, 1]) {
    const f = (p, d = 0) => at(p[0], p[1], s * (half - d))
    for (let i = 1; i + 1 < body.length; i++) w.tri('plain', f(body[0]), f(body[i]), f(body[i + 1]), { colour: c, sort: 3 })
    w.quad('glass', f(roof[0]), f(roof[3]), f(roof[2], 0.16), f(roof[1], 0.16), { colour: 0x6d747a, u0: 1.3, u1: 2.2, v0: 1.6, v1: 2.4 })
    for (const u of [-nose + 0.85, nose - 0.85]) w.rod('plain', at(u, 0.32, s * (half + 0.01)), at(u, 0.32, s * (half - 0.2)), 0.32, { sides: 8, colour: 0x1d1d1f }), w.rod('plain', at(u, 0.32, s * (half + 0.03)), at(u, 0.32, s * (half - 0.05)), 0.19, { sides: 8, colour: 0x9a9da0, cap: true })
  }
  for (let i = 1; i + 1 < body.length; i++) w.quad('plain', at(body[i][0], body[i][1], -half), at(body[i][0], body[i][1], half), at(body[i + 1][0], body[i + 1][1], half), at(body[i + 1][0], body[i + 1][1], -half), { colour: c, sort: 3 })
  const h = half - 0.16
  w.quad('plain', at(roof[1][0], high, -h), at(roof[1][0], high, h), at(roof[2][0], high, h), at(roof[2][0], high, -h), { colour: c, sort: 3 })
  for (const [p, q] of [[roof[0], roof[1]], [roof[3], roof[2]]]) w.quad('glass', at(p[0], p[1], -half), at(p[0], p[1], half), at(q[0], q[1], h), at(q[0], q[1], -h), { colour: 0x6d747a, u0: 1.3, u1: 2.2, v0: 1.6, v1: 2.4 })
  for (const s of [-0.66, 0.66]) w.box('plain', ...at(nose - 0.03, waist * 0.5, s), 0.1, 0.14, 0.3, { colour: 0xf6f0e0, sort: 4 }).box('plain', ...at(-nose + 0.03, waist * 0.62, s), 0.08, 0.12, 0.26, { colour: 0xa03028, sort: 4 })
}
// Rows of cars that drive for ever: on Kristapor Street below the first bridge, and on the
// bridges of Nzhdeh Street. All cars of a row have the same distance, so it can start again.
export function streams() {
  const row = (x0, x1, y, z, speed, every, first, high = y > 1) => ({
    x0, x1, y, z, speed, every,
    draw(w) { const way = Math.sign(x1 - x0), n = Math.floor(Math.abs(x1 - x0) / every); for (let i = 0; i < n; i++) car(w, way * i * every, 0, (i * 7 + first) % 3 === 0 && high ? 1.6 : -0.2, way, first) },
  })
  const { x0, x1, z, high } = overpass
  return [row(-6690, -6440, 0.06, 5421.8, 9, 31, 4), row(-6440, -6690, 0.06, 5416.2, 8, 37, 2), row(x0, x1, high + 0.02, z[0], 13, 42, 0), row(x1, x0, high + 0.02, z[1], 12, 48, 7)]
}

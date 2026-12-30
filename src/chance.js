const { floor } = Math
const mix = (a, b, t) => a + (b - a) * t

// Repeatable chance: the same stone lies in the same place on every visit.
export function chance(i, j, k = 0) {
  let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 2147483629)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
export function noise(x, z, k = 0) {
  const i = floor(x), j = floor(z)
  let u = x - i, v = z - j
  u *= u * (3 - 2 * u)
  v *= v * (3 - 2 * v)
  return mix(
    mix(chance(i, j, k), chance(i + 1, j, k), u),
    mix(chance(i, j + 1, k), chance(i + 1, j + 1, k), u), v) * 2 - 1
}

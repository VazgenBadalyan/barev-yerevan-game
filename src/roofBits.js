// Chimneys, vents, lift houses, water tanks and dishes on the roofs that were traced
// from the air. The survey gives their shape and colour, but what stands on them was
// too small to see, so these are guesses, the same ones on every visit.
const mix = (n) => {
  n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d)
  n = Math.imul(n ^ (n >>> 12), 0x297a2d39)
  return (n ^ (n >>> 15)) >>> 0
}
const stacks = [0x936757, 0xb3a596, 0x8b8d8d, 0xa5806c, 0x9d948a],
  lid = 0x55524d

// The faces with room for something, the largest first. at(k) gives a place on the face,
// k = 0 in its middle and 1 at its highest corner, and the slope there.
export function roofFaces([, , , coords, tris], origin, top) {
  const faces = []
  for (let k = 0; k < tris.length; k += 3) {
    const p = [0, 1, 2].map((i) => tris[k + i] * 3).map((i) => [origin.x + coords[i] / 100, top + 0.071 + coords[i + 1] / 100, origin.z + coords[i + 2] / 100])
    const side = [0, 1, 2].map((i) => Math.hypot(p[(i + 1) % 3][0] - p[(i + 2) % 3][0], p[(i + 1) % 3][2] - p[(i + 2) % 3][2])),
      sum = side[0] + side[1] + side[2]
    const [ux, uy, uz] = [0, 1, 2].map((i) => p[1][i] - p[0][i]),
      [vx, vy, vz] = [0, 1, 2].map((i) => p[2][i] - p[0][i]),
      flat = Math.abs(ux * vz - uz * vx)
    if (!(flat > 0.5) || !(sum > 0)) continue
    const middle = [0, 1, 2].map((i) => (p[0][i] * side[0] + p[1][i] * side[1] + p[2][i] * side[2]) / sum),
      crest = p.reduce((a, b) => (b[1] > a[1] ? b : a))
    faces.push({
      r: flat / sum,
      slope: Math.hypot(uy * vz - uz * vy, ux * vy - uy * vx) / flat,
      at: (t) => middle.map((v, i) => v + (crest[i] - v) * t),
    })
  }
  return faces.sort((a, b) => b.r - a.r)
}
export function roofBits(building, record, origin, top, add, f) {
  const [form, , degrees, , , , extras] = record
  if (extras.length || building.h < 3) return 0
  const faces = roofFaces(record, origin, top).filter((q) => q.r > 1.1)
  if (!faces.length) return 0
  const seed = mix(building.id | 0),
    turn = (-degrees * Math.PI) / 180,
    level = form === 'F' || form === 'X' || faces[0].slope < 0.05,
    floors = building.profile?.floors || Math.round(building.h / 3.2)
  let n = 0
  // One block that stands h above the roof and goes far enough into it.
  const block = ([x, y, z], slope, w, h, d, tone, up = 0) => {
    const sunk = up ? 0 : slope * Math.hypot(w, d) * 0.5 + 0.06
    add(x, y + up + (h - sunk) / 2, z, w, h + sunk, d, turn, tone)
    n++
  }
  const stack = (face, t, k) => {
    const w = floors > 3 ? 1.1 : 0.62,
      h = 0.95 + (k % 4) * 0.16,
      p = face.at(t)
    block(p, face.slope, w, h, 0.56, stacks[k % stacks.length])
    block(p, 0, w + 0.16, 0.11, 0.72, lid, h)
  }
  const [first, second = first, third = second] = faces
  if (level) {
    if (floors >= 6 && first.r > 2.4) {
      const p = first.at(0)
      block(p, 0, 3.5, 2.5, 2.9, 0xa79c8e)
      block(p, 0, 3.8, 0.16, 3.2, lid, 2.5)
    } else stack(first, 0.1, seed >>> 3)
    if (second !== first && seed % 3 === 0 && second.r > 1.6) {
      block(second.at(0), 0, 1.9, 0.3, 1.2, 0x6f6a63)
      block(second.at(0), 0, 1.7, 1.1, 1.3, 0xc6c6bb, 0.3)
    } else if (second !== first) stack(second, 0.1, seed >>> 5)
  } else {
    if (seed % 5) stack(first, 0.45, seed >>> 3)
    if (second !== first && (floors > 3 || seed % 3 === 0)) stack(second, 0.5, seed >>> 5)
    if (third !== second && floors > 3 && seed % 2) block(third.at(0.2), third.slope, 0.9, 0.8, 0.9, 0x8f8a83)
  }
  // A white dish on a short pole that looks to the south-west.
  if (f && (seed >>> 7) % 4 === 0) {
    const [x, y, z] = third.at(level ? 0.3 : 0.15),
      c = y + 0.85,
      [dx, dz] = [0.85, 0.53],
      ring = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i + 0.5) * (Math.PI / 4),
          u = Math.cos(a) * 0.45,
          v = Math.sin(a) * 0.45
        return [x + dx * u - 0.12 * v, c + v, z + dz * u + 0.2 * v]
      })
    add(x, y + 0.36, z, 0.05, 0.92, 0.05, 0, 0x6c6a66)
    for (const [i, j, k, l] of [[0, 1, 2, 3], [0, 3, 4, 7], [4, 5, 6, 7]]) {
      f.quad([ring[i], ring[j], ring[k], ring[l]], 21, 0xd9d7d0)
      f.quad([ring[l], ring[k], ring[j], ring[i]], 21, 0xbdbbb5)
    }
    n++
  }
  return n
}

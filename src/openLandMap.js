// What the land between the houses is used for, one small picture for the whole
// city: red gardens of family houses, green yards of the blocks of flats and public
// houses, blue works, garages and halls. 0 where nobody lives. Worked out from the
// outlines of the houses once at the start. Near tiles, the far ground and the plans
// for trees and plots all read it, so the land has the same use from any distance.
export const landFrame = { x: -11940, z: -3890, width: 890, height: 930, spacing: 12 }

const labour = new Set(['garage', 'garages', 'industrial', 'service', 'hangar', 'warehouse', 'substation', 'transportation', 'train_station', 'commercial'])
const family = new Set(['house', 'detached', 'semidetached_house', 'terrace', 'outbuilding'])
const public_ = new Set(['school', 'kindergarten', 'university', 'college', 'hospital', 'clinic', 'office', 'government', 'hotel', 'civic', 'public', 'dormitory', 'apartments', 'apartment', 'residential', 'healthcare'])
// 0 garden, 1 yard, 2 works.
export function useOf(b, area) {
  const use = b.profile?.use
  if (family.has(use)) return b.h < 11 ? 0 : 1
  if (labour.has(use)) return 2
  if (public_.has(use)) return use === 'residential' && b.h < 9.6 && area < 420 ? 0 : 1
  if (b.h >= 10.4 && area > 140) return 1
  if (area < 420) return b.h < 10.4 ? 0 : 1
  // Large and low, and nobody said what it is: a hall.
  return b.h < 9.6 ? 2 : 1
}
// How far the use of a house reaches, in metres from its walls.
const reach = [23, 40, 34]

export function landMap(blocks) {
  const { x: x0, z: z0, width, height, spacing } = landFrame
  const data = new Uint8Array(width * height * 4)
  for (const b of blocks) {
    if (b.curb || b.h < 2.2 || b.pts.length < 3) continue
    let x = 0,
      z = 0,
      s = 0
    const n = b.pts.length
    for (let k = 0; k < n; k++) {
      const p = b.pts[k],
        q = b.pts[(k + 1) % n]
      x += p.x
      z += p.z
      s += p.x * q.z - q.x * p.z
    }
    x /= n
    z /= n
    const area = Math.abs(s / 2),
      kind = useOf(b, area)
    let r = 0
    for (const p of b.pts) r = Math.max(r, Math.abs(p.x - x), Math.abs(p.z - z))
    r = Math.min(r, 60)
    // A shed says less about the land around it than a house.
    const most = area < 26 ? 90 : 255,
      far = r + reach[kind]
    const i0 = Math.max(0, Math.ceil((x - far - x0) / spacing - 0.5)),
      i1 = Math.min(width - 1, Math.floor((x + far - x0) / spacing - 0.5)),
      j0 = Math.max(0, Math.ceil((z - far - z0) / spacing - 0.5)),
      j1 = Math.min(height - 1, Math.floor((z + far - z0) / spacing - 0.5))
    for (let j = j0; j <= j1; j++) {
      const dz = Math.max(0, Math.abs(z0 + (j + 0.5) * spacing - z) - r * 0.8)
      for (let i = i0; i <= i1; i++) {
        const dx = Math.max(0, Math.abs(x0 + (i + 0.5) * spacing - x) - r * 0.8)
        const v = most * Math.min(1, 1.5 * (1 - Math.sqrt(dx * dx + dz * dz) / (reach[kind] + r * 0.2)))
        const at = (j * width + i) * 4 + kind
        if (v > data[at]) data[at] = v
      }
    }
  }
  for (let k = 3; k < data.length; k += 4) data[k] = 255
  return data
}

// Is a surface of the map open ground? Building sites and waste land are, and so is a
// whole quarter of Arabkir that somebody drew as one square for walking, with its houses
// in it. No real square of the city is half as large.
const quarters = new WeakMap()
export function openSurface(f) {
  if (f.kind !== 'walk') return f.kind === 'gravel'
  if (!quarters.has(f)) {
    let s = 0
    for (let k = 0; k < f.pts.length; k++) {
      const p = f.pts[k],
        q = f.pts[(k + 1) % f.pts.length]
      s += p.x * q.z - q.x * p.z
    }
    quarters.set(f, Math.abs(s) > 60000)
  }
  return quarters.get(f)
}

const maps = new WeakMap()
// The three uses at a place, 0 to 1. Between the dots as the graphics card does it.
export function landUse(net, x, z) {
  let data = net.cues?.land ?? maps.get(net.blocks)
  if (!data) maps.set(net.blocks, (data = landMap(net.blocks)))
  const { x: x0, z: z0, width, height, spacing } = landFrame
  const u = Math.max(0, Math.min(width - 1.001, (x - x0) / spacing - 0.5)),
    v = Math.max(0, Math.min(height - 1.001, (z - z0) / spacing - 0.5))
  const i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j,
    k = (j * width + i) * 4,
    w = width * 4
  const out = [0, 0, 0]
  for (let c = 0; c < 3; c++)
    out[c] = ((data[k + c] * (1 - a) + data[k + 4 + c] * a) * (1 - b) + (data[k + w + c] * (1 - a) + data[k + w + 4 + c] * a) * b) / 255
  return out
}
export const landPixels = (net) => net.cues?.land ?? (landUse(net, 0, 0), maps.get(net.blocks))

// The terrain upload is RGBA, but its alpha is constant. Compress the three
// independent planes separately in one file. The renderer and the CPU see
// the same four bytes per texel as on the unpartitioned map.
export function unpackLand(bytes) {
  const n = landFrame.width * landFrame.height
  if (bytes.length !== 3 * n) throw Error('Invalid land survey')
  const data = new Uint8Array(4 * n)
  for (let i = 0; i < n; i++) {
    data[4*i] = bytes[i]
    data[4*i+1] = bytes[n+i]
    data[4*i+2] = bytes[2*n+i]
    data[4*i+3] = 255
  }
  return data
}

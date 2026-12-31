// Only the cars already drawn near the walker can be picked. A loan remembers
// coordinates, never a mesh, street graph or yard that would pin a streamed tile.
import { nameOf } from './carTypes.js'

export function parkingSpaces() {
  const lots = new Set()
  const away = new Map()
  function sync(lot, x, z, vacant) {
    if (lot.contains && !lot.contains(x, z, 0)) return
    const i = lot.cars.findIndex(c => c.x === x && c.z === z)
    if (i !== -1) lot.change(i, vacant)
  }
  return {
    add(lot) {
      if (!lot.cars.length) return
      lots.add(lot)
      for (const { x, z } of away.values()) sync(lot, x, z, true)
    },
    remove(lot) {
      lots.delete(lot)
    },
    nearest(p, best, onMap) {
      let choice = null
      for (const lot of lots) {
        if (!lot.stands.size || (lot.contains && !lot.contains(p.x, p.z, best))) continue
        for (const [i, stand] of lot.stands) {
          const pos = stand.position
          const dx = p.x - pos.x, dz = p.z - pos.z
          if (Math.abs(dx) >= best || Math.abs(dz) >= best || Math.abs(pos.y - p.y) > 2.3) continue
          const d = Math.hypot(dx, dz)
          if (d >= best) continue
          const c = lot.cars[i]
          const s = Math.sin(c.yaw), a = Math.cos(c.yaw)
          if (Math.abs(dx * a - dz * s) > 2.05 || Math.abs(dx * s + dz * a) > 3.1 || !onMap(pos.x, pos.z)) continue
          best = d
          choice = { pos, name: c.look.cab ? 'taxi' : nameOf(stand.body), parked: c, stand }
        }
      }
      return choice
    },
    take({ x, z }) {
      const key = 'lot:' + x + ',' + z
      away.set(key, { x, z })
      for (const lot of lots) sync(lot, x, z, true)
      return key
    },
    release(key) {
      const place = away.get(key)
      if (!place) return
      away.delete(key)
      for (const lot of lots) sync(lot, place.x, place.z, false)
    },
  }
}

export const spaces = parkingSpaces()

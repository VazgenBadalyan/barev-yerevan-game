import { ringStops } from './ringPlan.js'
import { charentsStops } from './charentsPlan.js'
import { hanraStops } from './hanraPlan.js'
import { cafeView, hayatId } from './hayatPlan.js'
import { kondHomes, kondVisit } from './rustaveliHomes.js'
import { rustaveliStops } from './rustaveliPlan.js'
import { avenueViews } from './kingPapPlan.js'
import { westVisits } from './paronyanPlan.js'
import { mosStops } from './moskovyanWalk.js'
import { upperStops } from './nalbandyanPlan.js'
import { laneVisit } from './firstLaneVisits.js'
// Street and building numbers are OSM attributes. Only the chosen face or
// position on a face may be estimated, when a mapped entrance is unavailable.
// Normalise English street variants without changing
// the source profiles used for the parcel audit.
export function streetName(en, hy) {
  if (!en && hy === 'Հյուսիսային պողոտա') return 'Northern Avenue'
  if (en === 'Mantashyan Street lane' || en === 'Mantashyan street lane') return 'Mantashyan Street Lane'
  if (en === 'Sayat Nova avenu') return 'Sayat-Nova Avenue'
  // Preserve the numbered lane suffix after the street type.
  return en?.replace(/ street\b/i, ' Street').replace(/ avenue\b/i, ' Avenue')
}
export function houseProfile(data, index, pts) {
  const p = data.profiles?.[index]
  if (!p) return null
  const [use, floors, roof, material, street, number, front, pin, sign, measured, estimate = 0] = p
  const [en = '', hy = ''] = data.streetBook[street] || []
  const a = pts[front],
    b = pts[(front + 1) % pts.length]
  let door
  if (a && b) {
    const t = pin ? pin / 100 : 0.5
    const dx = b.x - a.x,
      dz = b.z - a.z,
      d = Math.hypot(dx, dz)
    door = { x: a.x + t * dx, z: a.z + t * dz, nx: (-sign * dz) / d, nz: (sign * dx) / d }
  }
  return {
    use: data.buildingUses[use],
    floors,
    roof: data.roofShapes[roof],
    material: data.wallTypes[material],
    en: streetName(en, hy),
    hy,
    number,
    front,
    door,
    pin,
    sign,
    measured,
    estimate,
  }
}

export function key(text) {
  return text
    .toLowerCase()
    .replace(/\bbagramyan\b/g, 'baghramyan')
    .replace(/^(\d+[\d/]*[a-zա-ֆ]?)\s+(.+)$/u, '$2 $1')
    .replace(/\b(street|avenue|avenu|st|ave|marshal|mesrop|aghasi)\b|փողոց|պողոտա|մարշալ|մեսրոպ|աղասի/gu, '')
    .replace(/[ .,\-]/g, '')
}

export function addressIndex(net) {
  const matches = new Map()
  for (const { profile: p, id } of net.blocks) {
    if (!p?.number || !(p.en || p.hy) || !p.door) continue
    // A sealed rear parcel stays in the building layer. Do not offer a
    // walking visit that would strand the player behind another house.
    if (kondHomes.has(id) && !kondHomes.get(id).approach) continue
    const entry = {
      name: (p.en || p.hy) + ' ' + p.number,
      hy: p.hy && p.hy + ' ' + p.number,
      door: p.gate ?? p.door,
      ...(p.curbVisit && { curbVisit: p.curbVisit }),
      id,
    }
    for (const name of [entry.name, entry.hy]) {
      if (!name) continue
      const k = key(name)
      if (!matches.has(k) || p.pin) matches.set(k, entry)
    }
  }
  // Both names still occur in the extract. Resolve duplicate numbers
  // consistently to the King Pap record in both languages.
  for (const entry of new Set(matches.values())) {
    const match = entry.name.match(/^(?:King Pap|Amiryan)(?: Street)? (.+)$/i)
    if (!match) continue
    const target = matches.get(key('King Pap ' + match[1])) || entry
    for (const street of ['Amiryan', 'King Pap', 'Ամիրյան', 'Պապ թագավորի']) {
      matches.set(key(street + ' ' + match[1]), target)
    }
  }
  function locate(entry) {
    if (entry.curbVisit) return { ...entry, ...entry.curbVisit, walk: [entry.curbVisit] }
    if (entry.id === hayatId) return { ...entry, ...cafeView, walk: [cafeView] }
    const streetStop =
      hanraStops.find((q) => q.id === entry.id) ||
      charentsStops.find((q) => q.id === entry.id) ||
      ringStops.find((q) => q.id === entry.id)
    if (streetStop) return { ...entry, ...streetStop }
    const court = kondVisit(entry.id)
    if (court) return { ...entry, ...court }
    const pap = avenueViews.find((s) => s.id === entry.id)
    if (pap) return { ...entry, ...pap }
    const stop = upperStops.find((s) => s.id === entry.id)
    if (stop) return { ...entry, ...stop }
    const rust = rustaveliStops.find((s) => s.id === entry.id)
    if (rust) return { ...entry, ...rust }
    const west = westVisits.find((q) => q.id === entry.id)
    if (west) return { ...entry, ...west }
    const street = mosStops.find((q) => q.id === entry.id)
    if (street) return { ...entry, ...street }
    const lane = laneVisit(entry.id)
    if (lane) return { ...entry, ...lane }
    const { door: d } = entry
    for (const m of [13, 10, 7, 5, 3, 1.4, 0.86]) {
      const x = d.x + d.nx * m,
        z = d.z + d.nz * m
      if (net.solid(x, z) || net.contact(x, z, 0.57)) continue
      if (
        m > 1.41 &&
        net.near(x, z).some((e) => {
          const s = Math.min(e.length, Math.max(0, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
          return Math.hypot(x - e.a.x - s * e.nx, z - e.a.z - s * e.nz) < e.street.w * 0.5 + 0.6
        })
      )
        continue
      let clear = true
      for (let j = 0.5; j < m; j += 0.5)
        if (net.solid(d.x + j * d.nx, d.z + j * d.nz)) {
          clear = false
          break
        }
      if (!clear) continue
      const look = { x, z, yaw: Math.atan2(-d.nx, d.nz), pitch: m > 6 ? 0.217 : 0.169, visit: true }
      return { ...entry, x, z, walk: [look] }
    }
    return { ...entry, x: d.x, z: d.z }
  }
  return { matches, locate }
}

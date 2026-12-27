import { writersId, writersStop, writersNote } from './writersCourt.js'
import { passageGuide } from './passageGuide.js'
import { yardGuide } from './yardGuide.js'
import { streetStudy } from './streetStudy.js'
import { aramGuide } from './aramWalk.js'
import named from './publicBuildings.json' with { type: 'json' }
import views from './historicStops.json' with { type: 'json' }
import { plotId } from './plotVisit.js'
// Only show fields actually present on this footprint. Height estimates,
// inferred wall colours and generated balcony layouts stay out of the text.
const uses = {
  apartments: 'Apartment building',
  residential: 'Residential building',
  office: 'Office building',
  hotel: 'Hotel',
  school: 'School',
  university: 'University building',
  hospital: 'Hospital',
  commercial: 'Commercial building',
  house: 'House',
  church: 'Church',
  retail: 'Retail building',
  theatre: 'Theatre',
  public: 'Public building',
}
const cell = (n) => Math.floor(n / 32)
const key = (x, z) => x * 10000 + z
const counters = {
  market: 'Grocery shop',
  pharmacy: 'Pharmacy',
  bank: 'Bank branch',
  atm: 'Cash machine',
  post: 'Post and parcel services',
  bike: 'Bicycle shop',
  florist: 'Flower shop',
}
// The map and inspection tools can still query raw addresses. In play,
// only stories and usable routes merit an icon on the street.
export function addressGuide(blocks, shops = [], storiesOnly = false) {
  const cells = new Map()
  let count = 0
  const places = new Map()
  for (const q of shops) {
    if (storiesOnly && !(q[9] === 'market' && (q[0] === 531768997 || q[0] === 1376599548))) continue
    if (!places.has(q[0])) places.set(q[0], [])
    places.get(q[0]).push(q)
  }
  for (const { id, pts, plotOrigin, profile: p, h, passageWalls } of blocks) {
    if (passageWalls)
      for (const { plan, owner } of passageWalls.values()) {
        const card = owner && passageGuide(plan)
        if (!card) continue
        const [, , , , u, v, nx, nz] = card.view,
          x = u - 6000 + nx * 0.69,
          z = v + 3000 + nz * 0.69,
          index = key(cell(x), cell(z))
        if (!cells.has(index)) cells.set(index, [])
        cells.get(index).push({
          x,
          z,
          nx,
          nz,
          h: Math.min(plan.peak - plan.grade + 0.374, 5.2),
          id,
          named: true,
          way: plan.way,
          name: card.name,
          hy: [p.hy, p.number].filter(Boolean).join(' ') || 'ԵՐԵՎԱՆ',
          story: card.text + ' Map data © OpenStreetMap contributors.',
        })
        count++
      }
    for (const [, u, v, nx, nz, , , , name, role, node, en, x0, z0] of places.get(id) || []) {
      if (Math.round((pts[0].x + 6000) * 10) !== x0 || Math.round((pts[0].z - 3000) * 10) !== z0) continue
      const x = -6000 + u / 10 + nx * 0.56,
        z = 3000 + v / 10 + nz * 0.56,
        index = key(cell(x), cell(z))
      if (!cells.has(index)) cells.set(index, [])
      const label = [p?.en || p?.hy, p?.number].filter(Boolean).join(' ')
      const facts = [counters[role], label]
      if (p?.floors > 1) facts.push(p.floors + ' floors')
      if (role === 'market' && id === 531768997) facts.push('Look for the two round towers on either side')
      if (role === 'market' && id === 1376599548) facts.push('On the corner by Silva Kaputikyan Street')
      cells.get(index).push({
        x,
        z,
        nx,
        nz,
        h: Math.min(h - 0.1, 3.47),
        node,
        name: role === 'atm' ? (en || name) + ' ATM' : en || name,
        hy:
          en && en.toLowerCase() !== name.toLowerCase()
            ? name
            : [p?.hy, p?.number].filter(Boolean).join(' ') || 'ԵՐԵՎԱՆ',
        // Names from Overture Maps carry a text as their record, those from OpenStreetMap a number.
        story:
          facts.filter(Boolean).join('  ·  ') +
          (typeof node === 'string' ? '. Name: Overture Maps Foundation. Map' : '. Map') +
          ' data © OpenStreetMap contributors.',
      })
    }
    const site = named[id]
    const ring = pts && plotId({ id, pts, plotOrigin }, -6000, 3000)
    const walk = ring && (streetStudy(ring) || aramGuide(id, ring) || (p && yardGuide(ring, pts, p.sign)))
    if (!p || (!p.door && !walk?.view)) continue
    if (!walk && !site && (!p.number || !(p.en || p.hy))) continue
    const address = [p.en || p.hy, p.number].filter(Boolean).join(' ')
    const title =
      walk?.view && walk.name?.includes(' · ') ? walk.name : site?.en || site?.local || address || walk?.name
    // The mapped floor count and gate describe the previous building. Give
    // the site a note on the centre of the fence without claiming a survey.
    const redevelopment = ring === '474442408,-11959,7198'
    if (storiesOnly && !redevelopment && !walk?.text && !site?.detail) continue
    const facts = []
    if (redevelopment) {
      facts.push(
        'Demolition of the former police building began in 2024. The construction stage shown here is an estimate.',
      )
    } else if (!storiesOnly) {
      if (uses[p.use]) facts.push(uses[p.use])
      if (p.floors > 0 && !(id === 174010346 && walk))
        facts.push(p.floors + (p.floors === 1 ? ' floor' : ' floors'))
      if (p.material) facts.push(p.material.replaceAll('_', ' ') + ' walls')
      if (p.roof && p.roof !== 'many') facts.push(p.roof.replaceAll('_', ' ') + ' roof')
      if (p.pin) facts.push('Mapped entrance')
    }
    if (!walk && !site && !facts.length) continue
    const archive = site?.record && views[ring]
    const view = walk?.view || archive
    const point = view
      ? { x: view[4] - 6000, z: view[5] + 3000, nx: view[6], nz: view[7] }
      : (walk?.point ?? (redevelopment ? p.door : p.gate) ?? p.door)
    const { x, z, nx, nz } = point,
      index = key(cell(x), cell(z))
    if (!Number.isFinite(nx + nz)) continue
    if (!cells.has(index)) cells.set(index, [])
    const entry = {
      x: x + nx,
      z: z + nz,
      nx,
      nz,
      // Keep Unibank's marker in view when looking up the tower.
      // Other markers belong on the exposed upper wall. Pushkin 25
      // sits behind the oriels and Buzand 87/1 behind two small shops.
      h:
        id === 223163848 && walk
          ? Math.min(h - 1, 13.4)
          : id === 603468226 && walk
            ? Math.min(h - 1, 12.6)
            : id === 533016567 && walk
              ? Math.min(h - 1, 25.1)
              : Math.min(4.7, h * 0.78),
      id,
      ring,
      stop: walk?.view ? { x: walk.view[0] - 6000, z: walk.view[1] + 3000 } : undefined,
      named: redevelopment || !!(site || walk),
      // Façade study notes are useful when intentionally visiting a stop.
      stopOnly: storiesOnly && !site?.detail && !redevelopment,
      name: id === writersId ? writersStop.name : title,
      hy:
        site?.local && site.local !== title
          ? site.local
          : walk?.hy || [p.hy, p.number].filter(Boolean).join(' ') || 'ԵՐԵՎԱՆ',
      story: [
        id === writersId ? writersNote : walk?.text,
        site?.detail && (id !== writersId || !storiesOnly) && 'In the archive photo, ' + site.detail[0].toLowerCase() + site.detail.slice(1),
        [!storiesOnly && address !== title && address, ...facts].filter(Boolean).join('  ·  '),
      ]
        .filter(Boolean)
        .map((s) => (s.endsWith('.') ? s : s + '.'))
        .concat('Map data © OpenStreetMap contributors.')
        .join(' '),
    }
    cells.get(index).push(entry)
    count++
    // At Sayat-Nova 25 the historic elevation and today's street
    // view face opposite ways. Keep the marker on each visible wall.
    if (archive && walk?.view && archive[6] * nx + archive[7] * nz < 0) {
      const [u, v, , , tx, tz, ax, az] = archive
      const x = tx - 6000 + ax,
        z = tz + 3000 + az
      const rear = key(cell(x), cell(z))
      if (!cells.has(rear)) cells.set(rear, [])
      cells.get(rear).push({ ...entry, x, z, nx: ax, nz: az, stop: { x: u - 6000, z: v + 3000 } })
      count++
    }
  }
  return {
    count,
    nearby(x, z, visit) {
      for (let u = cell(x) - 1; u <= cell(x) + 1; u++)
        for (let v = cell(z) - 1; v <= cell(z) + 1; v++) {
          const list = cells.get(key(u, v))
          if (!list) continue
          for (const q of list) {
            const dx = x - q.x,
              dz = z - q.z
            if (dx * q.nx + dz * q.nz <= 0) continue
            if (q.stopOnly && (!q.stop || (x-q.stop.x)**2 + (z-q.stop.z)**2 >= 1.62**2)) continue
            // Across a broad avenue the safe curb may be farther back
            // than the usual reading distance. Only extend at the stop.
            if (
              dx * dx + dz * dz < (q.named ? 31 * 31 : 24 * 24) ||
              (q.stop && (x - q.stop.x) ** 2 + (z - q.stop.z) ** 2 < 1.62 ** 2)
            )
              visit(q)
          }
        }
    },
  }
}

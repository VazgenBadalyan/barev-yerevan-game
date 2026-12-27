// Lists the walls around a point, for whoever writes a stretch.
// node src/living/near.mjs <x> <z> [radius] [least length of a wall]
import { readFileSync, readdirSync } from 'node:fs'
import { elevation } from '../elevation.js'
import { neighborhoodCars } from '../parkingPlan.js'
import { streetExtras, streetSigns } from '../shopPlan.js'
import { east, makeNetwork, south } from '../streets.js'
import { fixed, nameOf, wallEnds } from './plan.js'

const [x, z, radius = 40, least = 1.5] = process.argv.slice(2).map(Number)
if (!Number.isFinite(x + z)) {
  console.log('node src/living/near.mjs <x> <z> [radius] [least length of a wall]')
  process.exit(1)
}
const src = new URL('../', import.meta.url)
const net = makeNetwork(JSON.parse(readFileSync(new URL('../../public/map/kentron.json', import.meta.url))))
const code = readdirSync(src)
  .filter((f) => f.endsWith('.js'))
  .map((f) => [f, readFileSync(new URL(f, src), 'utf8')])
const taken = readdirSync(new URL('streets/', import.meta.url))
  .filter((f) => f.endsWith('.js') && f !== 'example.js')
  .map((f) => [f, readFileSync(new URL('streets/' + f, import.meta.url), 'utf8')])
const shops = streetSigns(net.data.shops).concat(streetExtras)
const cm = (v) => Math.round(v * 100) / 100
const toWall = (p, a, b) => {
  const l = Math.hypot(b.x - a.x, b.z - a.z),
    t = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.z - a.z) * (b.z - a.z)) / l ** 2))
  return Math.hypot(a.x + t * (b.x - a.x) - p.x, a.z + t * (b.z - a.z) - p.z)
}
const onRoad = (u, v) => net.near(u, v).some((e) => {
  const t = Math.max(0, Math.min(e.length, (u - e.a.x) * e.nx + (v - e.a.z) * e.nz))
  return Math.hypot(u - e.a.x - t * e.nx, v - e.a.z - t * e.nz) < e.street.w / 2
})
for (const b of net.blocks) {
  const rows = []
  for (let k = 0; k < b.pts.length; k++) {
    const { left, right } = wallEnds(b, k),
      l = Math.hypot(right.x - left.x, right.z - left.z)
    if (l < least || toWall({ x, z }, left, right) > radius) continue
    const dx = (right.x - left.x) / l,
      dz = (right.z - left.z) / l,
      middle = { x: (left.x + right.x) / 2, z: (left.z + right.z) / 2 }
    const out = (d) => [middle.x - dz * d, middle.z + dx * d]
    const along = (p) => cm((p.x - left.x) * dx + (p.z - left.z) * dz)
    const inside = net.solid(...out(0.6)) ? ', stands against another building' : ''
    let pavement = 0
    while (pavement < 25 && !onRoad(...out(pavement))) pavement += 0.25
    const row = [`  wall ${k}: ${cm(l)} m, look ${Math.round(((Math.atan2(dz, dx) * 180) / Math.PI + 360) % 360)}, left [${cm(left.x)}, ${cm(left.z)}] right [${cm(right.x)}, ${cm(right.z)}]` + inside + (inside || pavement >= 25 ? '' : `, road ${pavement} m from its middle`)]
    if (b.passageWalls?.has(k)) row.push('    inside of a drive, cannot be taken')
    const base = Math.max(...b.pts.map((p) => elevation(p.x, p.z)))
    for (const [s, e] of b.footway?.openings.get(k) ?? []) {
      const [from, to] = [s, e].map((t) => (left === b.pts[k] ? t : l - t)).sort((p, q) => p - q)
      row.push(`    a drive leads through from x ${cm(from)} to ${cm(to)}, ${cm(b.footway.ceiling - base)} m high. The kit keeps it open`)
    }
    for (const q of b.profile?.entrances ?? []) {
      const off = (q.x - left.x) * -dz + (q.z - left.z) * dx
      if (along(q) > -0.2 && along(q) < l + 0.2 && Math.abs(off) < 0.6) row.push(`    mapped entrance at x ${along(q)}`)
    }
    for (const [id, u, v, nx, nz, width, , , text] of shops) {
      const p = { x: east + u / 10, z: south + v / 10 }
      if (id === b.id && nz * dx - nx * dz > 0.9 && along(p) > -1 && along(p) < l + 1 && toWall(p, left, right) < 1.6) row.push(`    shop at x ${along(p)}, ${width} m wide: ${text}`)
    }
    rows.push(row.join('\n'))
  }
  if (!rows.length) continue
  const p = b.profile ?? {}
  const why = fixed(b),
    files = code.filter(([, text]) => new RegExp('\\b' + b.id + '\\b').test(text)).map(([f]) => f),
    owner = taken.filter(([, text]) => new RegExp('\\b' + b.id + '\\b').test(text)).map(([f]) => f)
  console.log(`\n${b.id}  '${nameOf(b)}'  ${p.en ?? ''} ${p.number ?? ''}  ${cm(b.h)} m high, ${p.floors || '?'} floors`)
  if (why) console.log('  CANNOT BE TAKEN: ' + why)
  if (owner.length) console.log('  ALREADY USED IN: ' + owner.join(', '))
  if (files.length) console.log('  also mentioned in src/: ' + files.join(', '))
  console.log(rows.join('\n'))
}
const parked = neighborhoodCars((type, u, v, yaw) => ({ x: u, z: v, yaw, type }), net).filter((c) => Math.hypot(c.x - x, c.z - z) < radius)
if (parked.length) console.log('\nCars already parked here: ' + parked.map((c) => `[${cm(c.x)}, ${cm(c.z)}]`).join(' '))

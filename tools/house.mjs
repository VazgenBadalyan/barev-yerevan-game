// Which house is it, who draws it, and from where to photograph it. Reads only.
//   node tools/house.mjs near <x> <z> [radius] [json]
//   node tools/house.mjs street "<part of the street name>" [from number] [to number] [json]
//   node tools/house.mjs id <OpenStreetMap id> [json]
// With "json" as the last word only a list of cameras for photo.mjs is printed:
//   node tools/photo.mjs <folder> "$(node tools/house.mjs street Komitas 20 40 json)"
import { readFileSync, readdirSync } from 'node:fs'
import { city } from '../src/houseFacts/node.mjs'
import { files } from '../src/houseFacts/index.js'
import { livingWalls, ownModel } from '../src/houseFacts/check.js'

const args = process.argv.slice(2),
  json = args.at(-1) === 'json' && !!args.pop(),
  [how, what, ...rest] = args
if (!['near', 'street', 'id'].includes(how) || !what) {
  console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 7).join('\n').replaceAll('// ', '').replaceAll('//', ''))
  process.exit(1)
}
const c = await city({ listen: true }),
  { streets, elevation, nameOf } = c
const living = await livingWalls()
const src = new URL('../src/', import.meta.url)
const code = readdirSync(src).filter((f) => f.endsWith('.js')).map((f) => [f, readFileSync(new URL(f, src), 'utf8')])
const hex = (v) => (v == null ? '?' : '0x' + v.toString(16).padStart(6, '0')),
  r1 = (v) => Math.round(v * 10) / 10,
  deg = (a) => (a * 180) / Math.PI

// ------------------------------------------------------------- who draws it

const asked = /entrances|charentsFronts|livedIn|abovyanCorners|lettersGarden|abovyanPark/
const draws = /(Wall|Front|Facade|Elevation|Upper|Side|Wings|Exterior|Corner|End|Doors)$/
function drawer(b, k) {
  const taken = living.get(nameOf(b)) ?? living.get(String(b.id))
  if (taken && (!taken.walls.length || taken.walls.includes(k))) return 'src/living/streets/' + taken.file
  const { calls, type } = c.draw(b, [k])
  const done = calls.filter(([file, name, answer]) => !asked.test(file) && (answer || draws.test(name)))
  if (done.some(([, name, answer]) => name === 'typeWall' && answer)) return `type ${type ?? 'hall'}`
  if (!done.length) return 'plain wall'
  const list = [...new Set(done.filter(([, name]) => name !== 'typeWall' && name !== 'typeOf').map(([file, name]) => `${file} ${name}()`))]
  return list.length ? 'by hand: ' + list.slice(-2).join(', ') : 'by hand: housefronts.js'
}

// ------------------------------------------------------------- street fronts

// Walls that look the same way are one front, even with steps in between.
function fronts(b) {
  const p = b.profile,
    out = []
  for (const [k, a] of b.pts.entries()) {
    const d = b.pts[(k + 1) % b.pts.length],
      w = Math.hypot(d.x - a.x, d.z - a.z)
    if (w < 1.2) continue
    const nx = (p.sign * (a.z - d.z)) / w,
      nz = (p.sign * (d.x - a.x)) / w,
      x = (a.x + d.x) / 2,
      z = (a.z + d.z) / 2
    const road = c.roadAhead(x, z, nx, nz)
    if ((!road && k !== p.front) || b.passageWalls?.has(k)) continue
    const part = { k, w, a, d, road, nx, nz }
    const same = out.find((f) => f.nx * nx + f.nz * nz > 0.94 && f.road === road && f.parts.some((q) => [q.a, q.d].some((u) => [a, d].some((v) => Math.hypot(u.x - v.x, u.z - v.z) < 4))))
    if (same) same.parts.push(part)
    else out.push({ nx, nz, road, parts: [part] })
  }
  for (const f of out) {
    const main = f.parts.reduce((m, q) => (q.w > m.w ? q : m))
    Object.assign(f, { k: main.k, nx: main.nx, nz: main.nz })
    // Along the wall to the right, seen from the street.
    f.rx = f.nz
    f.rz = -f.nx
    const at = f.parts.flatMap((q) => [q.a, q.d]).map((q) => (q.x - main.a.x) * f.rx + (q.z - main.a.z) * f.rz)
    f.from = Math.min(...at)
    f.to = Math.max(...at)
    f.w = f.to - f.from
    f.at = (t) => ({ x: main.a.x + f.rx * t, z: main.a.z + f.rz * t })
    f.home = f.parts.some((q) => q.k === p.front)
  }
  return out.filter((f) => f.w > 4 || f.home).sort((a, b) => b.home - a.home || b.w - a.w)
}

// ------------------------------------------------------------- the camera

const shape = 1.6, // pictures of photo.mjs are 1440 by 900
  widest = 80
function view(b, f, from, to, label) {
  const mid = (from + to) / 2,
    q = f.at(mid),
    foot = elevation(q.x + f.nx, q.z + f.nz),
    roof = Math.max(...b.pts.map((p) => elevation(p.x, p.z))) + b.h
  let best = null
  for (const d of [18, 16, 20, 14, 22, 12, 10, 8, 6])
    for (const aside of [0, 4, -4, 8, -8, 12, -12]) {
      const x = q.x + f.nx * d + f.rx * aside,
        z = q.z + f.nz * d + f.rz * aside
      const free = (px, pz) => !streets.solid(px, pz)
      let open = [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]].every(([u, v]) => free(x + u, z + v))
      // Nothing between the camera and the middle or the two ends of the front.
      for (const e of [mid, from + 0.8, to - 0.8]) {
        const w = f.at(e)
        for (let t = 0.05; t < 0.93 && open; t += 0.05)
          if (!free(x + (w.x + f.nx * 0.6 - x) * t, z + (w.z + f.nz * 0.6 - z) * t)) open = e !== mid && t > 0.75
      }
      const cost = Math.abs(d - 18) + Math.abs(aside) * 1.5 + (open ? 0 : 100)
      if (!best || cost < best.cost) best = { x, z, d, aside, cost, open }
    }
  const ground = elevation(best.x, best.z),
    high = b.h > 16 ? 3 : 1.7,
    eye = ground + high,
    far = Math.hypot(best.d, best.aside)
  // From the pavement at the wall to a little over the roof.
  const up = Math.atan2(roof + 1.2 - eye, far),
    down = Math.atan2(foot - 0.5 - eye, far),
    left = Math.atan2(mid - from + Math.abs(best.aside), best.d)
  const fov = Math.max(up - down, 2 * Math.atan(Math.tan(left) / shape)) * 1.06
  const name = `${(b.profile.number || 'x').replace(/[^A-Za-z0-9]+/g, '_')}-${b.id}-${label}`
  return {
    open: best.open,
    camera: [
      name, r1(best.x), high, r1(best.z),
      Math.round((deg(Math.atan2(q.x - best.x, -(q.z - best.z))) + 360) % 360),
      Math.round(deg((up + down) / 2)), Math.round(Math.max(30, Math.min(widest, deg(fov)))),
    ],
  }
}
function cameras(b, f) {
  // A front too long for one picture is taken in pieces.
  const n = Math.max(1, Math.ceil(f.w / 46))
  return [...Array(n)].map((_, i) => view(b, f, f.from + (f.w * i) / n, f.from + (f.w * (i + 1)) / n, f.k + (n > 1 ? 'abcdefghij'[i] : '')))
}

// ------------------------------------------------------------- the list

let houses = streets.blocks.filter((b) => b.profile?.door)
let guests = []
if (how === 'near') {
  const [z, radius = 60] = rest.map(Number),
    x = Number(what)
  const far = (b) => Math.min(...b.pts.map((p, i) => {
    const d = b.pts[(i + 1) % b.pts.length], l = (d.x - p.x) ** 2 + (d.z - p.z) ** 2 || 1
    const t = Math.max(0, Math.min(1, ((x - p.x) * (d.x - p.x) + (z - p.z) * (d.z - p.z)) / l))
    return Math.hypot(p.x + t * (d.x - p.x) - x, p.z + t * (d.z - p.z) - z)
  }))
  houses = houses.map((b) => [far(b), b]).filter(([d]) => d <= radius).sort((a, b) => a[0] - b[0]).map(([, b]) => b)
} else if (how === 'id') houses = houses.filter((b) => String(b.id) === what || nameOf(b) === what)
else {
  const [from = 0, to = Infinity] = rest.map(Number),
    part = new RegExp(what.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'),
    number = (b) => parseInt(b.profile.number, 10)
  const mine = (p) => part.test(p.en || '') || part.test(p.hy || '')
  const at = houses.filter((b) => mine(b.profile))
  const middle = (b) => [b.pts.reduce((s, p) => s + p.x, 0) / b.pts.length, b.pts.reduce((s, p) => s + p.z, 0) / b.pts.length]
  houses = at.filter((b) => (b.profile.number ? number(b) >= from && number(b) <= to : !rest.length))
    .sort((a, b) => (number(a) || 1e6) - (number(b) || 1e6) || a.profile.number.localeCompare(b.profile.number, 'en', { numeric: true }))
  // Houses that stand on this street with another address, or with none.
  const spots = houses.map(middle)
  guests = streets.blocks.filter((b) => b.profile?.door && !mine(b.profile) && b.h > 3).filter((b) => {
    const [x, z] = middle(b)
    return spots.some(([u, v]) => Math.hypot(u - x, v - z) < 90) && fronts(b).some((f) => f.w > 7 && f.road && (part.test(f.road.en || '') || part.test(f.road.hy || '')))
  })
}
const twice = new Map()
for (const b of streets.blocks) twice.set(b.id, (twice.get(b.id) ?? 0) + 1)
const shots = []
function tell(b) {
  const p = b.profile,
    style = c.character(b),
    own = ownModel(b),
    type = c.typeOf(b, style),
    faces = fronts(b)
  const lines = []
  for (const f of faces) {
    const views = cameras(b, f)
    shots.push(...views.map((v) => v.camera))
    if (json) continue
    const by = new Map()
    for (const q of f.parts) {
      const who = own ?? drawer(b, q.k)
      by.set(who, [...(by.get(who) ?? []), q])
    }
    lines.push(`  ${f.home ? 'FRONT' : 'side '} ${r1(f.w)} m, looks at ${f.road?.en || (f.road ? 'a road without a name' : 'no road')}`)
    for (const [who, parts] of by) lines.push(`    wall ${parts.map((q) => q.k + (parts.length < 6 ? ` (${r1(q.w)} m)` : '')).join(', ')}: ${who}`)
    for (const v of views) lines.push('    ' + JSON.stringify(v.camera) + (v.open ? '' : '   something stands in the way'))
  }
  if (json) return
  const name = twice.get(b.id) > 1 ? `'${nameOf(b)}'` : b.id
  const fact = Object.entries(files).filter(([, list]) => nameOf(b) in list || b.id in list).map(([f]) => f + '.js')
  const also = code.filter(([f, text]) => f !== 'housefronts.js' && new RegExp('\\b' + b.id + '\\b').test(text)).map(([f]) => f)
  console.log(
    `\n${name}  ${(p.en || p.hy || 'no address') + ' ' + p.number}  ${style.floors} floors, ${r1(b.h)} m, wall ${hex(style.tint)}` +
      `${p.material ? ', map says ' + p.material : ''}, ${p.use === 'yes' ? 'no use given' : p.use}, roof ${b.roofSurvey || b.earlierRoof ? 'seen from the air' : style.roof}, ` +
      (own ? 'OWN MODEL, facts have no effect: ' + own : type ? `${b.fact?.type ? 'given to' : 'by rule'} ${type}, design ${c.designOf(b, style)}` : 'no type'),
  )
  if (fact.length) console.log('  has a fact in ' + fact.join(', '))
  for (const line of lines) console.log(line)
  if (also.length) console.log('  also named in src/: ' + also.join(', '))
}
houses.forEach(tell)
if (json) console.log(JSON.stringify(shots))
else {
  if (guests.length) console.log(`\nAlso on this street, with another address or none (node house.mjs id <id>):`)
  for (const b of guests) console.log(`  ${twice.get(b.id) > 1 ? `'${nameOf(b)}'` : b.id}  ${b.profile.en ? b.profile.en + ' ' + b.profile.number : 'no address'}, ${c.character(b).floors} floors, ${r1(b.h)} m`)
  console.log(`\n${houses.length} houses. Walls are counted as on the map, "wall" is the number for shops: [{ edge }].`)
}

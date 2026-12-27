// Builds the game's own cars: node tools/cars/make.mjs [--out=folder] [car ...]
// Without --out they go to public/models, and src/localCars.json learns where their
// wheels, plates and lamps are.
import fs from 'node:fs'
import path from 'node:path'
import { save } from './solid.mjs'

const given = process.argv.find((a) => a.startsWith('--out='))?.slice(6), out = given ?? 'public/models', wanted = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const list = 'src/localCars.json', all = JSON.parse(fs.readFileSync(list)), round = (v) => Math.round(v * 1000) / 1000
for (const f of fs.readdirSync(import.meta.dirname).filter((f) => f.endsWith('.mjs') && !/^(solid|make|shared)\./.test(f))) {
  const key = f.slice(0, -4)
  if (wanted.length && !wanted.includes(key)) continue
  const { default: d } = await import('./' + f), file = (far) => path.join(out, 'local-car-' + key + far + '.glb'), near = save(file(''), d, true), far = save(file('-far'), d, false), corners = near.car.body.flatMap(([k, t]) => t.flat().map((v) => [k, v]))
  // How far out the body is where a plate goes, and the middle of the lamps.
  const reach = (y, way) => corners.reduce((m, [, v]) => (Math.abs(v[0]) < 0.25 && Math.abs(v[1] - y) < 0.055 ? Math.max(m, v[2] * way) : m), 0)
  const lamp = (kind, way) => { const l = corners.filter(([k, v]) => k === kind && v[0] > 0.35 && v[2] * way > 1.2 && v[1] > 0.5).map(([, v]) => v); return [l.reduce((s, v) => s + v[0], 0) / l.length, l.reduce((s, v) => s + v[1], 0) / l.length, way * Math.max(...l.map((v) => v[2] * way))] }
  all[key] = { name: d.name, roof: d.roof, mass: d.mass, half: d.half, stance: d.stance.map(round), plate: [reach(d.plates[0], -1), d.plates[0], reach(d.plates[1], 1), d.plates[1]].map(round), lamps: [...lamp('light_front', 1), ...lamp('lamp_red', -1)].map(round) }
  console.log(key, near.tris, near.bytes, 'far', far.tris, far.bytes, JSON.stringify(all[key]))
}
if (!given) fs.writeFileSync(list, JSON.stringify(all, null, 1) + '\n')

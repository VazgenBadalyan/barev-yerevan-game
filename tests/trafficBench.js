// The traffic of the city without a browser: the real drivers, buses and parked cars
// on the real map, only the renderer (engine.js) is replaced by a stub.
import { build } from 'esbuild'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
const root = fileURLToPath(new URL('../', import.meta.url))

function stub(phone) {
  const text = readFileSync(root + 'src/engine.js', 'utf8'),
    names = new Set(['PI', 'TAU'])
  for (const m of text.matchAll(/^export (?:async )?(?:const|let|function\*?|class) (\w+)/gm)) names.add(m[1])
  for (const m of text.matchAll(/^export (?:const |let )?\{([^}]+)\}/gm))
    for (const s of m[1].split(',')) if (s.trim()) names.add(s.split(/ as |:/).pop().trim())
  const real = {
    PI: 'Math.PI',
    TAU: 'Math.PI*2',
    phone: String(phone),
    scene: 'new T.Scene()',
    V: '(...a)=>new T.Vector3(...a)',
    damp: '(a,b,k,dt)=>b+(a-b)*Math.exp(-k*dt)',
    rnd: 'globalThis.trafficDice',
    paint: '()=>new T.Texture()',
  }
  return `import * as T from 'three'
const any = new Proxy(function(){}, { get:(t,k)=>k===Symbol.toPrimitive?()=>0:k==='then'?undefined:any, apply:()=>any, construct:()=>any, set:()=>true })
${[...names].map((n) => `export const ${n} = ${real[n] ?? 'any'}`).join('\n')}`
}
let seed = 4289
globalThis.trafficDice = (lo = 0, hi = 1) => {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return lo + ((hi - lo) * seed) / 4294967296
}

export async function roads({ phone = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'traffic-')),
    outfile = join(dir, 'roads.mjs')
  await build({
    stdin: {
      contents: `export * as S from './src/streets.js'
export * as traffic from './src/carTraffic.js'
export * as flow from './src/trafficFlow.js'
export * as rig from './src/carRig.js'
export * as buses from './src/carBuses.js'
export * as park from './src/carPark.js'
export * as types from './src/carTypes.js'
export * as mix from './src/carMix.js'
export * as shapes from './src/carShapes.js'
export * as fleet from './src/carFleet.js'
export { crossingPlan } from './src/carCrossings.js'
export { bodies } from './src/carBodies.js'
export { daylight } from './src/squareShow.js'
export { lamp } from './src/junctions.js'
export { about, offCorner } from './src/streetFurniture.js'
export * as heads from './src/signalHeads.js'
export { elevation } from './src/elevation.js'
export * as T from 'three'`,
      resolveDir: root,
      loader: 'js',
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile,
    logLevel: 'error',
    loader: { '.css': 'empty', '.jpg': 'empty', '.png': 'empty' },
    plugins: [
      {
        name: 'no-renderer',
        setup(b) {
          b.onResolve({ filter: /engine\.js$/ }, () => ({ path: 'engine', namespace: 'stub' }))
          b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: stub(phone), resolveDir: root }))
        },
      },
    ],
  })
  const pen = new Proxy({}, { get: () => () => ({ width: 10, addColorStop() {} }), set: () => true })
  globalThis.window ??= globalThis
  globalThis.document ??= {
    createElement: () => ({ getContext: () => pen, style: {} }),
    querySelector: () => null,
    addEventListener() {},
  }
  const map = readFileSync(root + 'public/map/kentron.json', 'utf8'),
    before = globalThis.fetch
  globalThis.fetch = async () => ({ json: async () => JSON.parse(map) })
  const m = await import(pathToFileURL(outfile))
  rmSync(dir, { recursive: true })
  // As in the game a moment after the start: all roofs are here, see loadRoofs.
  globalThis.location ??= { search: '', hash: '' }
  await m.S.loadStreets()
  m.S.streets.addRoofs(JSON.parse(readFileSync(root + 'public/map/roofs.json', 'utf8')))
  Object.assign(m.S.streets, { roofed: true, awaited: false })
  globalThis.fetch = before
  return { ...m, streets: m.S.streets }
}

// A player who stands at one place, and the cars around him. step(dt) as in the game.
export function crossing(m, { x, z, cars = 58, garage = [], start = 4289 }) {
  seed = start
  m.streets.signals.time = 0
  const fleet = []
  for (let i = 0; i < cars; i++) {
    const look = m.mix.pickCar(i, 'centre'),
      car = m.rig.cityCar(look.body, { model: 1, serial: i, look })
    car.pos.set(-9100 - i * 10, 0, 6900)
    fleet.push({ car, central: true, speed: 5.6 + 3.4 * m.types.chance(i, 67), long: car.long })
  }
  for (let k = 0; k < 2; k++) {
    const look = m.mix.cyberLook(2 + k),
      car = m.rig.cityCar(look.body, { model: 5, serial: 900 + k, look })
    car.pos.set(-9100 - k * 10, 0, 6880)
    fleet.push({ car, central: true, speed: 6.4, long: car.long, cyber: k })
  }
  for (const [k, entry] of m.buses.busFleet().entries()) {
    entry.car.pos.set(-9100 - k * 16, 0, 7000)
    fleet.push(entry)
  }
  const buses = fleet.filter((v) => v.bus),
    parked = m.park.parkedAlongKerbs(fleet),
    follow = m.traffic.localTraffic(fleet)
  const p = new m.T.Vector3(x, m.elevation(x, z), z)
  const world = { fleet, p, garage, parked, active: null, velocity: new m.T.Vector3(), drivers: fleet.filter((v) => v.central) }
  world.step = (dt) => {
    m.streets.signals.time += dt
    for (const v of buses) v.rise()
    for (const v of fleet) {
      if (!v.central) continue
      v.car.group.visible = Math.hypot(v.car.pos.x - p.x, v.car.pos.z - p.z) < 190
      if (v.car.hit) continue
      follow(v, dt, p, world.active, garage, world.velocity)
    }
    for (const v of buses) v.settle(!!v.edge, p, world.active)
    parked.update(dt, p, world.active, garage, world.velocity)
  }
  return world
}

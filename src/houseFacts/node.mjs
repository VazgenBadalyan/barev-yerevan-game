// The whole city in Node, without a browser: houses are drawn by the real code,
// only the renderer (engine.js) is a stub. For tools/house.mjs and the tests,
// the game never loads this file.
import { build } from 'esbuild'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
const root = fileURLToPath(new URL('../../', import.meta.url))

function stub() {
  const text = readFileSync(root + 'src/engine.js', 'utf8'),
    names = new Set(['PI', 'TAU'])
  for (const m of text.matchAll(/^export (?:async )?(?:const|let|function\*?|class) (\w+)/gm)) names.add(m[1])
  for (const m of text.matchAll(/^export (?:const |let )?\{([^}]+)\}/gm))
    for (const s of m[1].split(',')) if (s.trim()) names.add(s.split(/ as |:/).pop().trim())
  const real = {
    PI: 'Math.PI',
    TAU: 'Math.PI*2',
    std: '(c)=>new T.MeshStandardMaterial({color:c})',
    mesh: '(g,m,x=0,y=0,z=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);return q}',
  }
  return `import * as T from 'three'
const any = new Proxy(function(){}, { get:(t,k)=>k===Symbol.toPrimitive?()=>0:k==='then'?undefined:any, apply:()=>any, construct:()=>any, set:()=>true })
${[...names].map((n) => `export const ${n} = ${real[n] ?? 'any'}`).join('\n')}`
}
// housefronts.js calls some 60 other files, one for each district. In this copy
// every function it takes from them leaves its name when it is called, so that
// one can say who has drawn a wall.
function listened() {
  let n = 0,
    after = ''
  const text = readFileSync(root + 'src/housefronts.js', 'utf8').replace(/^import \{([^}]+)\} from '(\.\/[^']+)'$/gm, (line, names, file) => {
    if (/engine|streets|shopPlan|elevation|stonework|panelWriter|wallPlates|houseFacts|wallTints|stalinPlan|lowPlan/.test(file)) return line
    const list = names.split(',').map((s) => s.trim()).filter(Boolean)
    return `import { ${list.map((s) => `${s.split(' as ')[0]} as _${n}_${s.split(' as ').pop()}`).join(', ')} } from '${file}'` +
      ((after += list.map((s) => s.split(' as ').pop()).map((s) => `const ${s} = heard(${JSON.stringify(file.slice(2))}, '${s}', _${n}_${s})\n`).join('')), n++, '')
  })
  // Imports are read first wherever they stand, so the constants can wait.
  return `const heard = (file, name, f) => typeof f !== 'function' ? f : function (...a) { const r = f(...a); globalThis.heard?.push([file, name, r]); return r }\n${after}\n${text}`
}

export async function city({ facts, listen = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'houses-')),
    outfile = join(dir, 'city.mjs')
  await build({
    stdin: {
      contents: `export { homes, character } from './src/housefronts.js'
export * as S from './src/streets.js'
export { typeOf } from './src/types/index.js'
export { housePlan, roadAhead } from './src/types/stalinPlan.js'
export { sovietPlan } from './src/types/sovietPlan.js'
export { towerPlan } from './src/types/towerPlan.js'
export { lowPlan } from './src/types/lowPlan.js'
export { plotId } from './src/plotVisit.js'
export { elevation } from './src/elevation.js'
export { deal, quarryOf } from './src/oldTints.js'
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
          b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: stub(), resolveDir: root }))
          if (listen) b.onLoad({ filter: /src\/housefronts\.js$/ }, () => ({ contents: listened(), resolveDir: root + 'src' }))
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
  if (facts) {
    const { finishBuildings } = await import('../../tools/finish-buildings.mjs')
    const { source, entrances } = await import('../../tools/map-snapshot.mjs')
    const data = JSON.parse(readFileSync(source, 'utf8'))
    const doors = JSON.parse(readFileSync(entrances, 'utf8'))
    globalThis.fetch = async () => ({ json: async () => finishBuildings(data, facts, doors) })
  }
  // As in the game a moment after the start: all roofs are here, see loadRoofs.
  globalThis.location ??= { search: '', hash: '' }
  await m.S.loadStreets()
  m.S.streets.addRoofs(JSON.parse(readFileSync(root + 'public/map/roofs.json', 'utf8')))
  Object.assign(m.S.streets, { roofed: true, awaited: false })
  globalThis.fetch = before
  const { homes, character, typeOf, elevation, S, T } = m,
    { streets } = S
  // Draws walls of a house: panels, boxes, enamel plates [x, y, z, width] and,
  // with "listen", which functions of housefronts.js had a hand in it.
  function draw(b, walls = b.pts.keys(), { roof = false } = {}) {
    const group = new T.Group(),
      boxes = [],
      style = character(b),
      top = Math.max(...b.pts.map((p) => elevation(p.x, p.z))) + b.h
    const fronts = homes(group, boxes)
    const calls = (globalThis.heard = [])
    for (const k of walls) {
      const p = b.pts[k],
        q = b.pts[(k + 1) % b.pts.length]
      if (Math.hypot(p.x - q.x, p.z - q.z) >= 0.05) fronts.render(b, style, k, top)
    }
    if (roof) {
      const shape = b.pts.map((p) => new T.Vector2(p.x, p.z))
      fronts.roofline(b, style, top, T.ShapeUtils.triangulateShape(shape, []))
    }
    globalThis.heard = null
    fronts.finish()
    const panels = [],
      plates = []
    for (const { geometry: g } of group.children) {
      const { position: a, patchID: i, color: c } = g.attributes
      if (i)
        for (let n = 0; n < i.count; n += 4)
          panels.push({
            kind: Math.floor(i.getX(n)),
            tint: [c.getX(n), c.getY(n), c.getZ(n)],
            pts: [0, 1, 2, 3].map((j) => [a.getX(n + j), a.getY(n + j), a.getZ(n + j)]),
          })
      else
        for (let n = 0; n < a.count; n += 6) {
          const [l, r, t] = [0, 1, 2].map((j) => [a.getX(n + j), a.getY(n + j), a.getZ(n + j)])
          plates.push([...l.map((v, j) => (v + t[j]) / 2), Math.hypot(l[0] - r[0], l[2] - r[2])])
        }
    }
    return { panels, boxes, plates, calls, style, type: typeOf(b, style), top, ground: top - b.h, triangles: panels.length * 2 + boxes.length * 12 }
  }
  const plans = {
    stalin: (b, s) => m.housePlan(b, s).name,
    soviet: (b, s) => m.sovietPlan(b, s).name,
    tower: (b, s) => m.towerPlan(b, s).design,
    low: (b, s) => m.lowPlan(b, s).design,
  }
  return {
    T, S, elevation, streets, character, typeOf, draw,
    roadAhead: m.roadAhead, quarryOf: m.quarryOf, deal: m.deal,
    designOf: (b, style = character(b)) => plans[typeOf(b, style)]?.(b, style),
    nameOf: (b) => m.plotId(b, S.east, S.south),
  }
}

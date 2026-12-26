// The whole city without a browser: every house is drawn by the real code of
// housefronts.js, only the renderer (engine.js) is replaced by a stub.
import { build } from 'esbuild'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
const root = fileURLToPath(new URL('../', import.meta.url))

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
export async function city() {
  const dir = mkdtempSync(join(tmpdir(), 'types-')),
    outfile = join(dir, 'city.mjs')
  await build({
    stdin: {
      contents: `export { homes, character } from './src/housefronts.js'
export * as S from './src/streets.js'
export { typeOf } from './src/types/index.js'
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
          b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: stub(), resolveDir: root }))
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
  const map = readFileSync(root + 'public/map/kentron.json', 'utf8')
  const before = globalThis.fetch
  globalThis.fetch = async () => ({ json: async () => JSON.parse(map) })
  const m = await import(pathToFileURL(outfile))
  rmSync(dir, { recursive: true })
  // As in the game a moment after the start: all roofs are here, see loadRoofs.
  globalThis.location ??= { search: '', hash: '' }
  await m.S.loadStreets()
  m.S.streets.addRoofs(JSON.parse(readFileSync(root + 'public/map/roofs.json', 'utf8')))
  Object.assign(m.S.streets, { roofed: true, awaited: false })
  globalThis.fetch = before
  const { homes, character, typeOf, elevation, S, T } = m
  return {
    T,
    elevation,
    streets: S.streets,
    // [building, style, type] of every house that has a profile.
    houses: S.streets.blocks.flatMap((b) => {
      // Building sites have a drawing of their own, see missingHousesDraw.js.
      if (!b.profile?.door || b.profile.use === 'construction') return []
      const style = character(b)
      return [[b, style, typeOf(b, style)]]
    }),
    draw(b, style, walls = b.pts.keys()) {
      const group = new T.Group(),
        boxes = [],
        top = Math.max(...b.pts.map((p) => elevation(p.x, p.z))) + b.h
      const fronts = homes(group, boxes)
      for (const k of walls) {
        const p = b.pts[k],
          q = b.pts[(k + 1) % b.pts.length]
        if (Math.hypot(p.x - q.x, p.z - q.z) >= 0.05) fronts.render(b, style, k, top)
      }
      fronts.finish()
      const mesh = group.children.find((o) => o.geometry?.index),
        g = mesh?.geometry
      const panels = []
      if (g) {
        const { position: a, patchID: i, color: c } = g.attributes
        for (let n = 0; n < i.count; n += 4)
          panels.push({
            kind: Math.floor(i.getX(n)),
            tint: [c.getX(n), c.getY(n), c.getZ(n)],
            pts: [0, 1, 2, 3].map((j) => [a.getX(n + j), a.getY(n + j), a.getZ(n + j)]),
          })
      }
      return { panels, boxes, top, ground: top - b.h, triangles: panels.length * 2 + boxes.length * 12 }
    },
  }
}

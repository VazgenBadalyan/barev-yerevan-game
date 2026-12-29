// Looks straight down on every place where animals live and writes src/animalStones.json: what
// stands there although the game calls the ground free, see src/animalStones.js. Renew it after
// a change of the plan (plan.mjs) or of the walls, steps and flower beds of the city.
// With `npm run dev` open, run this in the browser console:
//   await (await import('/tools/animals/stones.js')).default()
// It takes about three minutes, moves the player around the city and downloads the new file.
// It is not part of the released game.
import * as T from 'three'
import plan from '/src/animalPlan.json'

const N = 32, tile = 8, step = tile / N
// Not what moves, and not what a dog can lie in: grass and leaves. But no dog lies in a
// flower bed or a hedge.
const beds = /petunia|flower|hedge|tulip|rose/i
const soft = /animals|contact|cloud|\brain|\bsky|^(cars|Traffic|Trees|Grass|Sky|Wide shadows|Snowfall|Far )|grass|leaves|foliage|crowd|people/i

// Heights, and whether we look at something from the inside.
const paint = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide, blending: T.NoBlending })
paint.onBeforeCompile = (s) => (s.fragmentShader = s.fragmentShader.replace(/}\s*$/, 'gl_FragColor.a = gl_FrontFacing ? 1.0 : 0.5; }'))
const camera = new T.OrthographicCamera(-tile / 2, tile / 2, tile / 2, -tile / 2, 0, 6), target = new T.WebGLRenderTarget(N, N), pixels = new Uint8Array(N * N * 4)
camera.up.set(0, 0, -1)

export const homes = [...plan.dogs, ...plan.cats, ...plan.birds.filter((q) => q.kind !== 'swift')].map((q) => ({ x: q.x, z: q.z, r: Math.min(26, (q.range ?? 12) + 3) }))
// The squares of 8 m around each home, each of them once.
const seen = new Set()
for (const q of homes) {
  q.tiles = []
  for (let a = Math.floor((q.x - q.r) / tile); a <= (q.x + q.r) / tile; a++)
    for (let b = Math.floor((q.z - q.r) / tile); b <= (q.z + q.r) / tile; b++) {
      if (Math.hypot(a * tile + 4 - q.x, b * tile + 4 - q.z) > q.r + 4 || seen.has(a + ',' + b)) continue
      seen.add(a + ',' + b)
      q.tiles.push([a, b])
    }
}

function below(a, b, world, scene, renderer) {
  const floor = [], out = []
  for (let n = 0; n < N * N; n++) floor.push(world.ground(a * tile + ((n % N) + 0.5) * step, b * tile + (((n / N) | 0) + 0.5) * step))
  const eye = Math.max(...floor) + 1
  if (!Number.isFinite(eye)) return out
  camera.position.set(a * tile + 4, eye, b * tile + 4)
  camera.lookAt(a * tile + 4, eye - 1, b * tile + 4)
  camera.updateMatrixWorld()
  renderer.setRenderTarget(target)
  renderer.clear()
  renderer.render(scene, camera)
  renderer.readRenderTargetPixels(target, 0, 0, N, N, pixels)
  for (let n = 0; n < N * N; n++) {
    const i = n % N, j = (n / N) | 0, p = ((N - 1 - j) * N + i) * 4
    const far = pixels[p] / 255 + pixels[p + 1] / 65280, high = eye - far * 6 - floor[n], inside = pixels[p + 3] < 200
    if (far > 0.99 || (inside ? high > 1.6 : high < 0.15 || high > 1.1)) continue
    if (world.open((a * N + i + 0.5) * step, (b * N + j + 0.5) * step, 0.12)) out.push([a * N + i, b * N + j])
  }
  return out
}

// All squares around one home. The player must stand there, or the city is not drawn.
export async function around(home) {
  const { scene } = await running('/src/engine.js'), { stones } = await running('/src/animalStones.js')
  const { renderer, animals, vehicles, cars, garage, people, player } = window.test, hidden = [], skip = new Set([player.group])
  for (const some of [vehicles, cars?.fleet, garage, people?.crowd]) for (const v of Array.isArray(some) ? some : []) skip.add(v.group || v.body?.group || v.car?.group)
  const hide = (o, all) => {
    const m = o.material, name = `${o.name} ${m?.name ?? ''}`, bed = beds.test(name)
    all ||= skip.has(o) || (!bed && soft.test(name))
    if (all || o.isSkinnedMesh || o.isPoints || o.isLine || o.isSprite || (!bed && m?.alphaTest > 0) || (m?.transparent && !m.depthWrite)) {
      hidden.push([o, o.layers.mask])
      o.layers.mask = 0
    }
    for (const c of o.children) hide(c, all)
  }
  hide(scene, false)
  const { overrideMaterial, background } = scene, shadows = renderer.shadowMap.autoUpdate, colour = renderer.getClearColor(new T.Color()), alpha = renderer.getClearAlpha()
  scene.overrideMaterial = paint
  scene.background = null
  renderer.shadowMap.autoUpdate = false
  renderer.setClearColor(0xffffff, 1)
  stones.off = true
  const cells = home.tiles.flatMap(([a, b]) => below(a, b, animals.world, scene, renderer))
  stones.off = false
  renderer.setRenderTarget(null)
  renderer.setClearColor(colour, alpha)
  Object.assign(scene, { overrideMaterial, background })
  renderer.shadowMap.autoUpdate = shadows
  for (const [o, mask] of hidden) o.layers.mask = mask
  return cells
}
// After an edit the dev server gives a file a new address, and another address would be another,
// empty city. Ask for the one the game itself uses.
const names = ['/src/main.js', '/src/game.js', '/src/animalCity.js', '/src/animalHerd.js']
let code = null
async function running(file) {
  code ??= (await Promise.all(names.map(async (n) => (await fetch(n)).text()))).join('\n')
  return import(/* @vite-ignore */ location.origin + (code.match(new RegExp(`"(${file}[^"]*)"`))?.[1] ?? file))
}

// Rows of cells. One or two cells alone are the corner of something that is solid already.
export function rows(cells) {
  const all = new Set(cells.map(([i, j]) => i + ',' + j)), done = new Set(), keep = []
  for (const first of cells) {
    if (done.has(first + '')) continue
    const group = [first]
    done.add(first + '')
    for (const [i, j] of group) for (let n = 0; n < 9; n++) {
      const next = [i + (n % 3) - 1, j + ((n / 3) | 0) - 1]
      if (all.has(next + '') && !done.has(next + '')) done.add(next + ''), group.push(next)
    }
    if (group.length > 2) keep.push(...group)
  }
  keep.sort((a, b) => a[1] - b[1] || a[0] - b[0])
  const out = []
  let i = 0, j = 0
  for (let n = 0; n < keep.length; ) {
    let many = 1
    while (n + many < keep.length && keep[n + many][1] === keep[n][1] && keep[n + many][0] === keep[n][0] + many) many++
    out.push(keep[n][1] - j, keep[n][0] - i, many)
    ;[i, j] = keep[n]
    n += many
  }
  return out
}

export default async function stones() {
  const { test } = window, cells = []
  for (const [n, home] of homes.entries()) {
    if (!home.tiles.length) continue
    test.warp(test.point(home.x, home.z))
    await new Promise((ok) => setTimeout(ok, 600))
    cells.push(...(await around(home)))
    if (n % 20 === 0) console.log(`${n} of ${homes.length}`)
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(rows(cells)) + '\n'], { type: 'application/json' }))
  link.download = 'animalStones.json'
  link.click()
  return `${cells.length} cells`
}

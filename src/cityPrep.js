import { hairOf } from './peopleHair.js'

// Every kind of surface needs its own small graphics program, and the browser
// makes it when the surface is first drawn. The game used to stand still for
// that on a first visit, for seconds at places like Swan Lake. Once the city is
// open, ask for the remaining programs a few at a time, nearest first. The
// browser makes them on the side while people play. Nothing extra is drawn.
const share = 1.2
const moved = 120

// The renderer only reads these two methods from the thing it prepares.
const group = (list) => ({ traverse: (use) => list.forEach(use), traverseVisible() {} })

const strengths = ['alphaTest', 'anisotropy', 'clearcoat', 'dispersion', 'iridescence', 'sheen', 'transmission']
const choices = ['side', 'blending', 'combine', 'normalMapType', 'depthPacking', 'glslVersion', 'precision']
const flags = [
  'transparent', 'alphaHash', 'alphaToCoverage', 'vertexColors', 'flatShading', 'fog', 'toneMapped',
  'premultipliedAlpha', 'dithering', 'sizeAttenuation', 'forceSinglePass',
]

// Two materials with the same answer share their programs. Asking twice is
// cheap. Missing a difference only means that one surface is prepared late.
export function surfaceKind(m) {
  const parts = [m.type, m.customProgramCacheKey(), JSON.stringify(m.defines) || '']
  if (m.isShaderMaterial) parts.push(m.vertexShader, m.fragmentShader)
  for (const key of strengths) parts.push(m[key] > 0 ? 1 : 0)
  for (const key of choices) parts.push(m[key] ?? '')
  for (const key of flags) parts.push(m[key] ? 1 : 0)
  for (const key of Object.keys(m)) if (m[key]?.isTexture) parts.push(key + m[key].channel + '/' + m[key].mapping)
  return parts.join('|')
}
export function shapeKind(q) {
  const { attributes, morphAttributes } = q.geometry
  return [
    q.isInstancedMesh && (q.instanceColor ? 'tinted' : 'many'),
    q.isInstancedMesh && !!q.morphTexture,
    !!q.isSkinnedMesh,
    q.isPoints ? 'points' + !!attributes.uv : q.isLine ? 'line' : q.isSprite ? 'sprite' : '',
    morphAttributes.position?.length || 0,
    !!morphAttributes.normal,
    !!attributes.tangent,
    attributes.color?.itemSize === 4,
  ].join()
}

export function cityPrep(renderer, scene, { now = () => performance.now(), cores = navigator.hardwareConcurrency } = {}) {
  if (!renderer.extensions.has('KHR_parallel_shader_compile')) return { step() {}, left: 0 }
  // Leave room for the game itself on computers with few cores.
  const atOnce = cores > 4 ? 4 : 2
  const names = new Map(),
    kinds = new WeakMap(),
    settled = new WeakSet(),
    asked = new Set()
  let stack = null,
    found = new Map(),
    queue = [],
    making = [],
    mirror = null,
    from = null
  const name = (text) => {
    let id = names.get(text)
    if (id === undefined) names.set(text, (id = names.size))
    return id
  }
  function look(q, x, z, hidden) {
    if (q.getRenderTarget && q.camera) mirror ??= q
    if (!q.material || !q.geometry || !(q.isMesh || q.isPoints || q.isLine || q.isSprite)) return
    // Most of the city is settled after the first walk through it.
    if (settled.has(q)) return
    const hair = hairOf(q)
    if (hair) look(hair, x, z, hidden)
    const shape = shapeKind(q)
    let waiting = false
    for (const m of [q.material].flat()) {
      let kind = kinds.get(m)
      if (kind === undefined) kinds.set(m, (kind = name(surfaceKind(m))))
      const key = kind + '/' + shape
      if (asked.has(key)) continue
      waiting = true
      const middle = q.geometry.boundingSphere?.center
      const e = q.matrixWorld.elements
      const dx = (hidden ? x : e[12]) + (middle?.x || 0) - from.x,
        dz = (hidden ? z : e[14]) + (middle?.z || 0) - from.z
      const away = dx * dx + dz * dz
      const known = found.get(key)
      if (!known || away < known.away) found.set(key, { key, away, object: q })
    }
    if (!waiting) settled.add(q)
  }
  // Walk through the whole city, a little in each picture.
  function search(until) {
    while (stack.length) {
      for (let i = 0; i < 60 && stack.length; i++) {
        const [q, x, z, hidden] = stack.pop()
        // Hidden places have not been positioned yet. Adding up the offsets is
        // close enough to decide what comes first.
        const off = hidden || !q.visible
        look(q, x + q.position.x, z + q.position.z, off)
        for (const child of q.children) stack.push([child, x + q.position.x, z + q.position.z, off])
      }
      if (now() >= until) return
    }
    stack = null
    queue = [...found.values()].sort((a, b) => b.away - a.away)
    found = new Map()
  }
  function ask(camera) {
    const list = []
    while (queue.length && list.length < 2) {
      const { key, object } = queue.pop()
      asked.add(key)
      if (object !== mirror) list.push(object)
    }
    if (!list.length) return
    const before = renderer.info.programs.length
    prepareViews(renderer, scene, camera, list, mirror)
    making.push(...renderer.info.programs.slice(before))
  }
  return {
    get left() {
      return queue.length + making.length + (stack ? 1 : 0)
    },
    // Called after a picture is drawn.
    step(camera, p) {
      making = making.filter((q) => !q.isReady())
      if (!from || (p.x - from.x) ** 2 + (p.z - from.z) ** 2 > moved * moved) {
        // Somewhere new: newly built blocks and other places come first now.
        from = { x: p.x, z: p.z }
        found = new Map()
        stack = [[scene, 0, 0, false]]
      }
      const until = now() + share
      if (stack) search(until)
      else while (queue.length && making.length < atOnce && now() < until) ask(camera)
    },
  }
}

// Every material of the city once for each way its shapes are put together. Asking for all
// things would take the renderer much longer and give the same programs.
export function oneOfEach(scene) {
  const known = new Map(), list = []
  scene.traverse((q) => {
    if (!q.material || !q.geometry) return
    const shape = shapeKind(q)
    for (const m of [q.material].flat()) {
      let seen = known.get(m)
      if (!seen) known.set(m, (seen = new Set()))
      if (seen.has(shape)) continue
      seen.add(shape)
      if (list.at(-1) !== q) list.push(q)
    }
  })
  return group(list)
}

// A moving actor may first appear simultaneously in the main picture and
// a mirror. Request the same variants as the incremental city preparation.
export function prepareViews(renderer, scene, camera, list, mirror) {
  // Reflections use linear colour, which takes programs of its own. The
  // ordinary ones come last, so materials stay set up for the main picture.
  if (mirror) {
    const target = renderer.getRenderTarget()
    try {
      renderer.setRenderTarget(mirror.getRenderTarget())
      renderer.compile(group(list), mirror.camera, scene)
    } finally {
      renderer.setRenderTarget(target)
    }
  }
  renderer.compile(group(list), camera, scene)
}

import * as T from 'three'
import { box, paint, scene, std } from './engine.js'
import { castNames, isStone, knead } from './sightcentreFigures.js'
import { evening } from './squareShow.js'
import { grain } from './basaltGrain.js'

// Bronze and stone people on the monuments of the centre. A coarse cast is set
// up at the start; the fine one is made when a visitor comes near and put away
// again in the distance.
const near = 62, far = 95
const waiting = new Map()
let worker = null, count = 0
function start() {
  if (worker !== null) return
  worker = false
  if (typeof Worker === 'undefined') return
  try {
    worker = new Worker(new URL('./sightcentreClayWorker.js', import.meta.url), { type: 'module' })
    worker.onmessage = ({ data: [id, ...arrays] }) => {
      waiting.get(id)?.done(...arrays)
      waiting.delete(id)
    }
    // Without a worker the same clay is kneaded here, one figure at a time.
    worker.onerror = () => {
      worker = false
      const rest = [...waiting.values()]
      waiting.clear()
      rest.forEach((w, i) => setTimeout(() => here(w), 60 * i))
    }
  } catch {
    worker = false
  }
}
function here({ name, fine, done }) {
  const { position, normal, light, index } = knead(name, fine)
  done(new Float32Array(position), new Float32Array(normal), new Float32Array(light.flatMap((v) => [v, v, v])), new Uint32Array(index))
}
function cast(name, fine, ready) {
  start()
  const job = {
    name,
    fine,
    done: (position, normal, color, index) => {
      if (!isStone(name)) weather(normal, color)
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.BufferAttribute(position, 3))
      g.setAttribute('normal', new T.BufferAttribute(normal, 3))
      g.setAttribute('color', new T.BufferAttribute(color, 3))
      g.setIndex(new T.BufferAttribute(index, 1))
      g.computeBoundingSphere()
      ready(g)
    },
  }
  if (!worker) return void setTimeout(() => here(job), 0)
  waiting.set(++count, job)
  worker.postMessage([count, name, fine])
}
// Old bronze is a dark grey green. Where rain and dust settle it grows a pale
// skin, the undersides stay almost black.
const weather = (normal, color) => {
  for (let i = 0; i < normal.length; i += 3) {
    const k = 0.72 + 0.62 * Math.max(0, normal[i + 1]) + 0.16 * Math.abs(normal[i])
    color[i] *= k * 0.98
    color[i + 1] *= k
    color[i + 2] *= k
  }
}
const metals = new Map()
// Spotlights in the ground light the monuments after dark, warm and from below.
export function lit(material, power) {
  material.customProgramCacheKey = () => 'monument ' + power
  material.onBeforeCompile = (s) => {
    s.uniforms.dusk = evening
    s.vertexShader = 'varying vec3 vOut;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      #ifdef USE_INSTANCING
       vOut=mat3(modelMatrix)*mat3(instanceMatrix)*objectNormal;
      #else
       vOut=mat3(modelMatrix)*objectNormal;
      #endif`)
    s.fragmentShader = 'uniform float dusk; varying vec3 vOut;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance+=dusk*${power.toFixed(2)}*diffuseColor.rgb*vec3(1.,.74,.45)*(.62-.5*normalize(vOut).y);`)
  }
  return material
}
function skin(name, tint) {
  const stone = isStone(name), key = tint || stone || 0x636a67
  if (!metals.has(key)) metals.set(key, lit(std(key, { vertexColors: true, roughness: stone ? 0.93 : 0.5, metalness: stone ? 0 : 0.36 }), stone ? 0.42 : 0.6))
  if (stone && !metals.get(key).grained) metals.get(key).grained = grain(metals.get(key))
  return metals.get(key)
}
const empty = new T.BufferGeometry()
empty.setAttribute('position', new T.BufferAttribute(new Float32Array(9), 3))
const at = new T.Vector3()
export function figure(name, x, y, z, { scale = 1, yaw = 0, parent = scene, tint, title = name, close = near } = {}) {
  if (!castNames.includes(name)) throw new Error('no figure ' + name)
  const m = new T.Mesh(empty, skin(name, tint))
  m.name = title
  m.position.set(x, y, z)
  m.rotation.y = yaw
  m.scale.setScalar(scale)
  m.castShadow = m.receiveShadow = true
  parent.add(m)
  let coarse = null, fine = null, asked = false
  cast(name, false, (g) => {
    coarse = g
    if (!fine || m.geometry === empty) m.geometry = g
  })
  m.onBeforeRender = (_, __, camera) => {
    const away = at.setFromMatrixPosition(m.matrixWorld).distanceTo(camera.position)
    if (away < close && !asked) {
      asked = true
      cast(name, true, (g) => { fine = g })
    }
    // The change itself waits for the next picture, this one is half drawn.
    const want = away < close && fine ? fine : away > (close * far) / near && coarse ? coarse : null
    if (want && m.geometry !== want) queueMicrotask(() => { m.geometry = want })
  }
  return m
}

// Granite of the plinths: fine grain and a few dry joints on every side.
const rocks = new Map()
export function granite(color, rows = 2, polished = false) {
  const key = [color, rows, polished].join()
  if (rocks.has(key)) return rocks.get(key)
  const map = paint(256, 256, (c, w, h) => {
    c.fillStyle = '#e4e2df'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 5200; i++) {
      const l = 170 + ((i * 7919) % 86)
      c.fillStyle = `rgba(${l},${l - 4},${l - 6},.34)`
      c.fillRect((i * 73.13) % w, (i * 41.77 + ((i * 13) % 7)) % h, 1.6, 1.6)
    }
    if (!rows) return
    c.fillStyle = 'rgba(70,58,54,.5)'
    for (let j = 1; j < rows; j++) c.fillRect(0, (j * h) / rows - 0.6, w, 1.2)
    for (let j = 0; j < rows; j++) for (let i = 1; i < 3; i++) c.fillRect((i * w) / 3 + (j % 2 ? 14 : -10), (j * h) / rows, 1.1, h / rows)
  })
  const m = lit(std(color, { map, roughness: polished ? 0.34 : 0.72, metalness: 0.02 }), 0.5)
  rocks.set(key, m)
  return m
}
// Slabs on top of one another: [material, height, width, depth], from below.
export function plinth(parts, x, y, z, yaw = 0) {
  for (const [m, h, w, d] of parts) {
    box(m, x, y + h / 2, z, w, h, d, null, 0, yaw)
    y += h
  }
  return y
}

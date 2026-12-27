// Snowballs, the winter side of the water gun. Same calls as waterFX: a ball flies
// along an arc, bursts into clumps and leaves a white mark on what stands still.
import * as T from 'three'
import { scene, std, warmUp } from './engine.js'
import { onSeason, winter } from './season.js'
import { waterFX } from './waterKit.js'

const { sin, cos, min, max } = Math
const most = 560
export const snowSkin = () => std(0xf6f9ff, { roughness: 0.94, emissive: 0x18202c })

// A ball is never quite round.
export function ball(r = 1, detail = 1) {
  const geo = new T.IcosahedronGeometry(r, detail),
    a = geo.attributes.position
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i) / r,
      y = a.getY(i) / r,
      z = a.getZ(i) / r
    const k = 1 + 0.07 * sin(5 * x + 3 * y) * cos(4 * z - 2 * x)
    a.setXYZ(i, x * r * k, y * r * k, z * r * k)
  }
  geo.computeVertexNormals()
  return geo
}

export function snowFX(root) {
  const lumps = new T.InstancedMesh(ball(), snowSkin(), most)
  lumps.count = 0
  lumps.visible = false
  lumps.frustumCulled = false
  lumps.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(lumps)
  if (root === scene) warmUp(lumps).catch(() => {})
  const one = new T.Object3D(),
    balls = [],
    bursts = [],
    marks = []
  function lump(x, y, z, r, turn = 0, flat = 1) {
    if (lumps.count >= most || r <= 0.001) return
    one.position.set(x, y, z)
    one.rotation.set(turn, turn * 1.7, 0)
    one.scale.set(r, r * flat, r)
    one.updateMatrix()
    lumps.setMatrixAt(lumps.count++, one.matrix)
  }
  function arc(from, to, size = 1, duration = 0.4, high = 0.4, delay = 0, onLand = null) {
    balls.push({ from: from.clone(), to: to.clone(), size, duration, high, age: -delay, onLand, spin: balls.length * 2.1 })
  }
  function burst(pos, size = 1) {
    bursts.push({ pos: pos.clone(), size, age: 0 })
  }
  function tick(dt) {
    if (!lumps.count && !balls.length && !bursts.length && !marks.length) return
    lumps.count = 0
    for (let j = balls.length - 1; j >= 0; j--) {
      const e = balls[j],
        { from, to, size, duration, high } = e
      e.age += dt
      if (e.age < 0) continue
      if (e.age >= duration) {
        balls.splice(j, 1)
        // `false`: it flew on into the distance. 'still': a wall, the ground, a tree.
        const landed = e.onLand?.()
        if (landed === false) continue
        burst(to, size)
        if (landed === 'still') {
          marks.push({ pos: to, size, age: 0, seed: marks.length + e.spin })
          if (marks.length > 14) marks.shift()
        }
        continue
      }
      // Some powder stays behind the ball.
      for (let k = 0; k < 9; k++) {
        const u = (e.age - k * 0.017) / duration
        if (u < 0) break
        const wide = k ? 0.012 * k : 0
        lump(
          from.x + (to.x - from.x) * u + wide * sin(k * 7 + e.spin),
          from.y + (to.y - from.y) * u + 4 * high * u * (1 - u) - wide * 0.8,
          from.z + (to.z - from.z) * u + wide * cos(k * 5 + e.spin),
          size * (k ? 0.017 * (1 - k / 11) : 0.079),
          e.age * 9 + k,
        )
      }
    }
    for (let j = bursts.length - 1; j >= 0; j--) {
      const { pos, size } = bursts[j],
        t = (bursts[j].age += dt),
        left = 1 - t / 0.72
      if (left <= 0) {
        bursts.splice(j, 1)
        continue
      }
      for (let k = 0; k < 40; k++) {
        const a = k * 2.39996,
          out = size * (1 - Math.exp(-t * 6)) * (0.09 + 0.34 * (0.5 + 0.5 * sin(k * 13)))
        const y = pos.y + size * (1 - Math.exp(-t * 5)) * 0.42 * sin(k * 6.7) - 2.3 * t * t
        // The first moment is one white cloud, then only crumbs fall.
        const r = k % 4 ? 0.021 + 0.013 * sin(k * 9) : 0.075 * max(0, 1 - t / 0.26)
        lump(pos.x + cos(a) * out, y, pos.z + sin(a) * out, size * r * min(1, left * 1.6), k + t * 5)
      }
    }
    for (let j = marks.length - 1; j >= 0; j--) {
      const m = marks[j]
      if ((m.age += dt) > 9) {
        marks.splice(j, 1)
        continue
      }
      const melt = min(1, (9 - m.age) / 2.5) * min(1, m.age * 12)
      for (let k = 0; k < 8; k++) {
        const a = k * 2.4 + m.seed,
          d = m.size * 0.034 * Math.sqrt(k)
        lump(m.pos.x + cos(a) * d, m.pos.y + sin(k * 4.1 + m.seed) * d, m.pos.z + sin(a) * d, m.size * melt * (0.052 - 0.0035 * k), a, 0.8)
      }
    }
    lumps.visible = lumps.count > 0
    lumps.instanceMatrix.needsUpdate = true
  }
  return {
    arc,
    burst,
    tick,
    reset() {
      balls.length = bursts.length = marks.length = lumps.count = 0
      lumps.visible = false
    },
  }
}

// Both for the streets. What is in the air when somebody changes the season lands.
export function thrownFX(root) {
  const water = waterFX(root)
  let snow = null
  const cold = () => (snow ??= snowFX(root))
  onSeason(() => winter.value && cold())
  return {
    arc: (...args) => water.arc(...args),
    snow: (...args) => cold().arc(...args),
    tick(dt) {
      water.tick(dt)
      snow?.tick(dt)
    },
    reset() {
      water.reset()
      snow?.reset()
    },
  }
}

// A throw by hand: slower than the jet and with a higher bow.
export function lob(distance) {
  const duration = max(0.09, min(1.05, distance / 17.5))
  return { duration, high: min(1.25, (9.81 * duration * duration) / 8) }
}

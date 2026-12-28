import * as T from 'three'
import { straighten } from './dents.js'

// How much a car has taken: 0 is new, at 1 the engine is dead. It is not shown
// anywhere. You notice it from the smoke, then a stutter, then nothing.
export const smokes = 0.55, stutters = 0.8
const gentle = 4 // m/s. Slower than this only bends metal.
// What one blow at this speed adds. Four or five hits at 50 km/h, or three at full speed.
export const blow = (speed) => Math.min(0.4, Math.max(0, speed - gentle) * 0.024)
export function harm(car, speed, most = 1) {
  const had = car.harm ?? 0
  car.harm = Math.max(had, Math.min(most, had + blow(speed)))
  return car.harm
}
// Back on the road it is as good as new.
export function mend(car) {
  car.harm = 0
  car.body?.crushed.fill(0)
  straighten(car)
}
export const dead = (car) => (car.harm ?? 0) >= 1
// What is left of the pedal. The brakes always work.
export function pedal(car, throttle, forward, time) {
  const braking = throttle * forward < 0 && Math.abs(forward) > 0.3
  if (braking || !car.harm) return throttle
  if (dead(car)) return 0
  return car.harm > stutters && time % 1.9 < 0.22 ? 0 : throttle
}

const most = 180
// Puffs from under the bonnet, all in one draw. Pale at first, dark at the end.
export function engineSmoke(scene) {
  const place = new Float32Array(most * 3), look = new Float32Array(most * 3)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(place, 3).setUsage(T.DynamicDrawUsage))
  g.setAttribute('look', new T.BufferAttribute(look, 3).setUsage(T.DynamicDrawUsage)) // size, shade, strength
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { tall: { value: 600 } },
    vertexShader: `attribute vec3 look; uniform float tall; varying vec2 v;
      void main() { v = look.yz; vec4 p = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * p; gl_PointSize = min(400.0, look.x * tall * projectionMatrix[1][1] / max(0.4, -p.z)); }`,
    fragmentShader: `varying vec2 v;
      void main() { float r = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, r) * v.y;
        if (a < 0.004) discard; gl_FragColor = vec4(vec3(v.x), a);
        #include <colorspace_fragment>
      }`,
  })
  const points = new T.Points(g, m)
  points.name = 'engine smoke'
  points.frustumCulled = false
  points.visible = false
  scene.add(points)
  const puffs = [], due = new WeakMap()
  return {
    points,
    get size() { return puffs.length },
    // bright: how light it is outside, from 0 to 1.
    from(car, dt, bright = 1) {
      if (!(car.harm > smokes)) return
      const bad = Math.min(1, (car.harm - smokes) / (1 - smokes))
      let left = (due.get(car) ?? 0) + dt * (3 + bad * 11)
      for (; left >= 1; left--) {
        if (puffs.length >= most) continue
        const a = car.group.rotation.y, nose = (car.long ? car.long / 2 : 2.24) - 0.75 - (car.body.crushed?.[0] ?? 0), side = (Math.random() - 0.5) * 0.8
        puffs.push({
          x: car.pos.x + Math.sin(a) * nose + Math.cos(a) * side, y: car.pos.y + 0.92, z: car.pos.z + Math.cos(a) * nose - Math.sin(a) * side,
          u: (Math.random() - 0.5) * 0.5 + 0.35, v: 1 + Math.random() * 0.7, w: (Math.random() - 0.5) * 0.5,
          age: 0, life: 1.6 + Math.random() * 1.2, size: 0.35 + bad * 0.25, strength: 0.2 + bad * 0.35,
          shade: (0.62 - 0.54 * bad) * (0.25 + 0.75 * bright),
        })
      }
      due.set(car, left)
    },
    tick(dt, height = 600) {
      for (let i = puffs.length - 1; i >= 0; i--) {
        const q = puffs[i]
        if ((q.age += dt) >= q.life) {
          puffs[i] = puffs.at(-1)
          puffs.pop()
          continue
        }
        q.x += q.u * dt
        q.y += q.v * dt
        q.z += q.w * dt
        q.v *= Math.exp(-0.35 * dt)
      }
      points.visible = puffs.length > 0
      if (!points.visible) return
      puffs.forEach((q, i) => {
        const k = q.age / q.life
        place.set([q.x, q.y, q.z], i * 3)
        look.set([q.size * (1 + k * 3.2), q.shade, q.strength * Math.min(1, k * 8) * (1 - k)], i * 3)
      })
      m.uniforms.tall.value = height
      g.setDrawRange(0, puffs.length)
      g.attributes.position.needsUpdate = g.attributes.look.needsUpdate = true
    },
  }
}

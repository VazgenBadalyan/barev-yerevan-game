import * as T from 'three'
import { handMeal } from './handMeal.js'
import { decor } from './dvinDecor.js'
import { danceFloor, headTable, goblet } from './dvinGuests.js'
import { pastry, cakePosition } from './dvinCake.js'

const smooth = T.MathUtils.smoothstep
function shower(parent) {
  const petals = new T.InstancedMesh(
    new T.PlaneGeometry(0.027, 0.049),
    new T.MeshBasicMaterial({ side: T.DoubleSide }),
    245,
  )
  parent.add(petals)
  const obj = new T.Object3D()
  for (let i = 0; i < petals.count; i++)
    petals.setColorAt(i, new T.Color([0xffd771, 0xe59e60, 0xffeee2, 0xe45b62][i % 4]))
  petals.frustumCulled = false
  return (t, s) => {
    petals.visible = s.complete || s.phase === 'kenats' || s.phase === 'cheer'
    if (!petals.visible) return
    const dance = s.phase === 'cheer'
    for (let i = 0; i < petals.count; i++) {
      const f = (i * 0.61803 + t * (0.26 + 0.014 * (i % 7))) % 1
      const x = 2.93 * Math.sin(i * 3.88) + 0.19 * Math.cos(11 * f + i)
      obj.position.set(x, 3.2 - 2.65 * f, (dance ? 3.75 : -1.61) + 0.65 * Math.sin(i * 1.78))
      obj.rotation.set(i + f * 14, i * 2 + f * 12, f * 7)
      obj.scale.setScalar(Math.min(1, 10 * (1 - f)))
      obj.updateMatrix()
      petals.setMatrixAt(i, obj.matrix)
    }
    petals.instanceMatrix.needsUpdate = true
  }
}

export function dvinHall(group, updates) {
  const lights = decor(group),
    crowd = danceFloor(group),
    guests = headTable(updates),
    cake = pastry(group),
    petals = shower(group)
  const glasses = [goblet(group), goblet(group)]
  const eye = new T.Vector3(),
    look = new T.Vector3(),
    focus = new T.Vector3()
  const waiting = { phase: 'walk' }
  let grill,
    strength = 0,
    last = ''
  return {
    open() {
      guests.open()
      strength = 0
      last = ''
    },
    leave() {
      guests.leave()
    },
    render(camera, t, dt, s, pulse = 0, walk) {
      const phase = s.phase,
        dance = ['enter', 'watch', 'dance', 'cheer'].includes(phase)
      const dessert = phase === 'cake' || phase === 'slice'
      const narrow = Math.max(0, 1.38 / camera.aspect - 1),
        sway = 0.036 * Math.sin(t * 0.66)
      const shot = walk
        ? walk.meal >= 0
          ? 'khorovats'
          : 'walk'
        : dance
          ? 'floor'
          : dessert
            ? 'dessert'
            : s.complete
              ? 'portrait'
              : 'couple'
      strength += (pulse - strength) * (1 - Math.exp(-12 * dt))
      // The story queues the toast as soon as the kochari ends. The player
      // can still be walking or eating, so keep the tables with their diners.
      const onFloor = !!walk || dance
      lights(strength, onFloor || dessert)
      guests.tick(walk ? waiting : s, t, dt)
      crowd(t, dt, s, strength, onFloor)
      cake(s)
      petals(t, s)
      if (grill) grill.root.visible = false
      if (walk) {
        const { x, z, yaw, meal, bob } = walk
        const y = meal >= 0 ? 1.26 : 1.56 + bob
        if (meal >= 0) {
          // Turn toward the guest across the table, clear of the centrepiece.
          eye.set(-3.63, y, z - 0.24)
          look.set(-4.56, y - 0.14, z - 0.61)
          camera.fov = 57
        } else {
          eye.set(x, y, z)
          look.set(x + Math.sin(yaw), y - 0.085, z - Math.cos(yaw))
          camera.fov = 67
        }
      } else if (dance) {
        const walk = phase === 'enter' ? smooth(s.age, 0, 3.71) : 1
        const start = phase === 'enter'
        const depth = start ? 10.69 - 1.39 * walk : 8.26
        eye.set((1 - walk) * 0.862 + sway, start ? 2.09 - 0.69 * walk : 1.28, depth + narrow * 1.33)
        look.set(0, start ? 0.99 : 0.506, 4.41)
        camera.fov = start ? 54 : 49
      } else if (dessert) {
        const [x, y, z] = cakePosition,
          h = s.tiers * 0.164
        eye.set(x - 0.367, y + 0.933 + h * 0.68, z + 1.147 + 0.46 * narrow)
        look.set(x, y + 0.34 * h - 0.04, z + 0.078)
        camera.fov = 43
      } else if (s.complete) {
        eye.set(0, 1.52, 2.27 + 2.25 * narrow)
        look.set(0, 1.224, -0.89)
        camera.fov = 41
      } else {
        const arc = phase === 'toast' ? ([0.42, 0.19, -0.19, -0.42][s.speaker] ?? 0) : 0
        eye.set(arc + sway, 1.51, 1.86 + 1.48 * narrow)
        look.set(-arc * 0.75, 1.184, -0.924)
        camera.fov = 43
      }
      if (walk || shot !== last || dt === 0) {
        camera.position.copy(eye)
        focus.copy(look)
      } else {
        camera.position.lerp(eye, 1 - Math.exp(-5 * dt))
        focus.lerp(look, 1 - Math.exp(-4 * dt))
      }
      last = shot
      camera.lookAt(focus)
      if (walk && walk.meal >= 0) {
        grill ??= handMeal(group, true)
        grill.render(camera, walk.meal)
      }
      glasses.forEach((cup, i) => {
        cup.visible = phase === 'clink' || (phase === 'kenats' && s.age < 0.81)
        if (!cup.visible) return
        const side = i ? 1 : -1
        const hit = phase === 'kenats' ? 1 - smooth(s.age, 0.08, 0.41) : 0
        const approach = phase === 'clink' ? smooth(s.age, 0, 0.56) : 1 - smooth(s.age, 0.18, 0.81)
        cup.position.set(
          camera.position.x + side * (0.097 - 0.038 * hit),
          1.038 + 0.211 * approach + 0.026 * hit,
          camera.position.z - 0.782,
        )
        cup.rotation.z = side * (0.083 + 0.055 * hit)
      })
    },
  }
}

// Local metres in Dvin. The buffet and the row of joined dancers leave
// a clear passage on the left of the dance floor to the bride and groom.
export const places = [
  { x: -2.91, z: 8.17, yaw: -Math.PI / 2, label: 'Eat khorovats' },
  { x: 0, z: 6.34, yaw: 0, label: 'Join the kochari' },
  { x: 0, z: 1.64, yaw: 0, label: 'Toast Ani and Narek' },
]
export function floorClear(x, z) {
  if (z < 0.85 || z > 10.38 || Math.abs(x) > 4.17) return false
  if (z > 3.16 && z < 5.14 && x > -3.42 && x < 3.64) return false
  if (Math.hypot(x - 2.52, z - 1.26) < 0.94) return false
  for (const s of [-1, 1]) {
    if (
      Math.hypot(x - s * 4.85, z) < 1.94 ||
      Math.hypot(x - s * 5.85, z - 4.04) < 1.94 ||
      Math.hypot(x - s * 5.14, z - 8.17) < 1.94
    )
      return false
  }
  return true
}
export function receptionWalk() {
  const keys = new Set()
  const view = { x: 0, z: 9.72, yaw: 0, bob: 0, meal: -1 }
  let guide = [],
    danced = false,
    ate = false,
    walk = true,
    pace = 0
  function available() {
    return [!ate, !danced, danced && ate]
  }
  function closest() {
    const d = places.map(({ x, z }, i) => (available()[i] ? Math.hypot(view.x - x, view.z - z) : 100))
    const min = Math.min(...d)
    return min < 1.72 ? d.indexOf(min) : -1
  }
  function approach(i) {
    if (!available()[i] || view.meal >= 0) return
    guide = []
    const target = places[i]
    // Leave room for the skewer table and the cake when a player calls
    // the guide from the far side of either one.
    if (i === 2 && view.x < -1.9 && view.z > 7.1)
      guide.push({ x: -2.6, z: 6.72 })
    if (i === 2 && view.x > 2.52 && view.z < 3.16) {
      if (view.z < 2.45) guide.push({ x: view.x, z: 2.55 })
      guide.push({ x: 1.41, z: 2.55 })
    }
    if (view.z > 4 !== target.z > 4) {
      const up = target.z < 4
      guide.push({ x: -3.69, z: up ? 5.74 : 2.64 }, { x: -3.69, z: up ? 2.64 : 5.74 })
    }
    guide.push(target)
  }
  return {
    view,
    available,
    closest,
    approach,
    get moving() {
      return walk
    },
    get eating() {
      return view.meal >= 0
    },
    get danced() {
      return danced
    },
    get ate() {
      return ate
    },
    finishedDance() {
      danced = true
      walk = true
      keys.clear()
      view.x = 0
      view.z = 6.34
      view.yaw = 0
    },
    enter(i) {
      if (!available()[i] || view.meal >= 0) return false
      if (closest() !== i) {
        approach(i)
        return false
      }
      guide = []
      keys.clear()
      if (i === 0) {
        view.meal = 0
        view.yaw = -Math.PI / 2
        view.x = -2.99
        view.z = 8.17
      } else walk = false
      return true
    },
    down(k) {
      if (/^(Key[WASDQ]|Arrow)/.test(k)) {
        guide = []
        keys.add(k)
      }
    },
    up(k) {
      keys.delete(k)
    },
    clear() {
      keys.clear()
      guide = []
    },
    turn(dx) {
      if (walk && view.meal < 0) {
        guide = []
        view.yaw += dx * 0.005
      }
    },
    tick(dt) {
      if (!walk) return
      if (view.meal >= 0) {
        view.meal += dt
        if (view.meal >= 7.8) {
          view.meal = -1
          ate = true
          view.yaw = 0
        }
        return
      }
      const held = (k) => Number(keys.has(k))
      view.yaw += (held('ArrowRight') - held('ArrowLeft')) * dt * 2
      let f = held('KeyW') - held('KeyS') + held('ArrowUp') - held('ArrowDown'),
        r = held('KeyD') - held('KeyA')
      let dx = f * Math.sin(view.yaw) + r * Math.cos(view.yaw),
        dz = -f * Math.cos(view.yaw) + r * Math.sin(view.yaw)
      if (guide.length) {
        const q = guide[0]
        dx = q.x - view.x
        dz = q.z - view.z
        view.yaw = Math.atan2(dx, -dz)
        if (Math.hypot(dx, dz) < 0.13) {
          if (q.yaw !== undefined) view.yaw = q.yaw
          guide.shift()
          dx = dz = 0
        }
      }
      const length = Math.hypot(dx, dz)
      if (length) {
        const v = (dt * 2.39) / length
        if (floorClear(view.x + v * dx, view.z)) view.x += v * dx
        if (floorClear(view.x, view.z + v * dz)) view.z += v * dz
        pace += dt * 10.3
      }
      view.bob = length ? 0.023 * Math.sin(pace) : 0
    },
  }
}

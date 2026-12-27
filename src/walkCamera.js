// A car crossing the sightline usually only needs a slightly higher view.
// Reserve the close-up for tall vehicles, ceilings and tight doorways.
export function walkCamera(carDeck, blocked) {
  let lift = 0, reach = 1, visible = true
  return {
    reset() {
      lift = 0
      reach = 1
      visible = true
    },
    step({ p, x, z, base, y, limit, cars, dt, canLift }) {
      const span = Math.hypot(x, z)
      const eye = base + 1.38
      let clear = 0, cushion = 0, close = limit
      for (const car of cars) {
        if (Math.abs(car.pos.x - p.x) > span + 3 || Math.abs(car.pos.z - p.z) > span + 3) continue
        for (let j = 0.16; j <= limit + 0.001; j += 0.06) {
          const height = eye + (y - 1.38) * j
          if (car.pos.y >= height) continue
          const top = carDeck(car, p.x + x * j, p.z + z * j, 0.19)
          if (top + 0.16 <= height) continue
          close = Math.min(close, Math.max(0.14, j - 0.085))
          // Moving the camera by one metre lifts the ray by j metres here.
          clear = Math.max(clear, (top + 0.04 - height) / j)
          cushion = Math.max(cushion, (top + 0.16 - height) / j)
        }
      }
      // Clear the roof immediately, but ease through the spare 12 cm of
      // clearance so passing a row of cars does not jerk the camera up.
      const raised = canLift && cushion <= 1.65
      const rate = cushion > lift ? 18 : 8
      lift = raised ? Math.max(clear, cushion + (lift - cushion) * Math.exp(-rate * dt)) : 0
      if (lift < 0.005 && !cushion) lift = 0
      if (lift) {
        for (let j = 0.16; j <= limit + 0.001; j += 0.06) {
          if (blocked(p.x + x * j, p.z + z * j, 0.105, eye + (y + lift - 1.38) * j)) {
            lift = 0
            break
          }
        }
      }
      const safe = lift > 0 ? limit : close
      reach = Math.min(safe, 1 - (1 - reach) * Math.exp(-9 * dt))
      if (safe === 1 && reach > 0.999) reach = 1
      // Collision samples are 0.06 apart. A single sample oscillating at the
      // boundary must not toggle the whole character on alternate frames.
      visible = reach > (visible ? 0.17 : 0.25)
      return { reach, lift, visible }
    },
  }
}

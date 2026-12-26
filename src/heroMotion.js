// Aram moves as people were recorded: standing, walking, jogging, running. The angles
// come from heroMotion.json (tools/motion.mjs). His speed chooses between the
// recordings, and one step covers as much ground as it did there, so the feet hold.
import data from './heroMotion.json'

const mix = (a, b, t) => a + (b - a) * t
const clamp = (x) => Math.max(0, Math.min(1, x))
const width = 3 + data.joints.length * 3
const steps = data.steps.map((s) => ({ ...s, speed: s.stride / s.time }))
const longest = steps.at(-1).stride * 1.08

export function heroMotion(bones) {
  const own = data.joints.map((name) => bones[name]),
    now = new Float64Array(width)
  let cycle = 0,
    speed = 0,
    time = 0
  // One recording at a moment between two of its pictures.
  function add(frames, at, share) {
    if (share <= 0) return
    const n = frames.length,
      f = (((at % 1) + 1) % 1) * n,
      i = Math.floor(f) % n,
      a = frames[i],
      b = frames[(i + 1) % n],
      t = f - Math.floor(f)
    for (let k = 0; k < width; k++) now[k] += mix(a[k], b[k], t) * share * 0.001
  }
  // The two recordings to either side of a speed, and how far between them it lies.
  function between(v) {
    let i = 0
    while (i < steps.length - 2 && v > steps[i + 1].speed) i++
    return [i, clamp((v - steps[i].speed) / (steps[i + 1].speed - steps[i].speed))]
  }
  return {
    get cycle() {
      return cycle
    },
    // How much of a run it is, 0 to 1.
    get run() {
      const [i, t] = between(speed)
      return i > 0 ? 1 : t
    },
    height: () => now[1],
    // scale: his size in the game. Backwards the step runs backwards.
    advance(dt, v, scale) {
      time += dt
      speed = Math.abs(v) / scale
      const [i, t] = between(speed),
        top = steps.at(-1)
      let stride = mix(steps[i].stride, steps[i + 1].stride, t)
      if (speed < steps[0].speed) stride *= 0.45 + 0.55 * (speed / steps[0].speed)
      if (speed > top.speed) stride = Math.min(longest, stride * (speed / top.speed))
      if (speed > 0.02) cycle = (((cycle + ((v < 0 ? -dt : dt) * speed) / stride) % 1) + 1) % 1
      return cycle
    },
    // weight: 0 stands, 1 goes. amount: how much of it replaces what the joints do now.
    pose(weight, amount) {
      now.fill(0)
      const [i, t] = between(speed)
      add(steps[i].frames, cycle, (1 - t) * weight)
      add(steps[i + 1].frames, cycle, t * weight)
      if (weight < 1) {
        // The recording ends where it stops. It goes back the way it came.
        const { frames, time: long } = data.stand,
          there = (time / long) % 2
        const at = (there < 1 ? there : 2 - there) * (frames.length - 1),
          k = Math.min(frames.length - 2, Math.floor(at))
        for (let q = 0; q < width; q++) now[q] += mix(frames[k][q], frames[k + 1][q], at - k) * (1 - weight) * 0.001
      }
      if (amount <= 0) return
      for (const [j, b] of own.entries()) {
        const r = b.rotation,
          k = 3 + j * 3
        r.set(mix(r.x, now[k], amount), mix(r.y, now[k + 1], amount), mix(r.z, now[k + 2], amount))
      }
    },
    sway: () => now[0],
    fore: () => now[2],
  }
}

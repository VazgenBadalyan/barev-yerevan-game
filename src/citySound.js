import { birdsong, busy, chirps, loud, passing, place, roar } from './citySoundPlan.js'

// The city around the player, from real recordings: a soft street far away, birds
// in the parks, water at the fountains and the nearest one or two cars that
// pass. It only listens to the game and never changes it.
const { max, min, hypot, abs } = Math
const file = (name) => { const path = `sounds/city-${name}.mp3`; return window.bundleFiles?.[path] || './' + path }
// Buses and trolleybuses.
const long = (car) => car.hidden || car.mass > 8000
export const beds = ['street', 'birds', 'water']
export const passes = ['pass1', 'pass2', 'pass3', 'pass4']
// Every bed carries a little of its own beginning after its end, so the loop has no
// seam whatever the decoder adds. Every pass is loudest `peak` seconds in.
export const seam = 0.5, peak = 4

export function citySound(ctx, out, { small = false, load = null } = {}) {
  const most = small ? 1 : 2, buffers = new Map()
  const get = load ?? (async (name) => ctx.decodeAudioData(await (await fetch(file(name))).arrayBuffer()))
  // Each recording comes when it is first about to be heard: birds in the first park,
  // water at the first fountain, cars with the first one that passes.
  const asked = new Set()
  function want(name) {
    if (asked.has(name)) return
    asked.add(name)
    get(name).then((b) => buffers.set(name, b)).catch(() => {})
  }
  const gain = (to, value = 0) => { const g = ctx.createGain(); g.gain.value = value; g.connect(to); return g }
  const steer = (param, value, time) => param.setTargetAtTime(value, ctx.currentTime, time)
  // Everything goes through `wall`, which closes in a car or a house.
  const whole = gain(out), wall = ctx.createBiquadFilter()
  wall.type = 'lowpass'
  wall.frequency.value = 16000
  wall.Q.value = 0.4
  wall.connect(whole)

  const playing = new Map()
  function bed(name, level, pan = 0) {
    let b = playing.get(name)
    if (!b) {
      const buffer = buffers.get(name)
      if (level < 0.004) return
      if (!buffer) return want(name)
      const s = ctx.createBufferSource(), side = ctx.createStereoPanner(), g = gain(side)
      s.buffer = buffer
      s.loop = true
      s.loopStart = seam / 2
      s.loopEnd = buffer.duration - seam / 2
      s.connect(g)
      side.connect(wall)
      s.start(0, seam / 2 + Math.random() * (buffer.duration - seam))
      playing.set(name, (b = { s, g, side, idle: 0 }))
    }
    steer(b.g.gain, level, 0.9)
    steer(b.side.pan, pan, 0.5)
    b.idle = level < 0.004 ? b.idle + 1 : 0
    if (b.idle > 40) b.s.stop(), b.side.disconnect(), playing.delete(name)
  }

  const motion = new WeakMap(), voices = new Map()
  let turn = Math.floor(Math.random() * 4), pause = 0
  function hear(car, when, level) {
    for (const name of small ? passes.slice(0, 2) : passes) want(name)
    const list = passes.filter((name) => buffers.has(name))
    if (!list.length) return
    const s = ctx.createBufferSource(), side = ctx.createStereoPanner(), g = gain(side)
    s.buffer = buffers.get(list[turn++ % list.length])
    s.playbackRate.value = long(car) ? 0.84 : 0.95 + Math.random() * 0.1
    s.connect(g)
    side.connect(wall)
    // It joins the recording where the car is now, so both are nearest together.
    s.start(0, max(0, peak - when * s.playbackRate.value))
    steer(g.gain, level, 0.35)
    const v = { s, g, side, level, stood: 0 }
    s.onended = () => { side.disconnect(); if (voices.get(car) === v) voices.delete(car) }
    voices.set(car, v)
  }
  function traffic(dt, view) {
    pause -= dt
    let next = null
    for (const { car } of view.cars) {
      const q = car.pos
      if (car === view.own?.car || abs(q.x - ears.x) > 70 || abs(q.z - ears.z) > 70) { motion.delete(car); continue }
      const m = motion.get(car)
      if (!m) { motion.set(car, { x: q.x, z: q.z, vx: 0, vz: 0 }); continue }
      const vx = (q.x - m.x) / dt, vz = (q.z - m.z) / dt, k = min(1, dt * 6)
      m.x = q.x
      m.z = q.z
      if (hypot(vx, vz) > 45) { m.vx = m.vz = 0; continue }
      m.vx += (vx - m.vx) * k
      m.vz += (vz - m.vz) * k
      if (voices.has(car)) continue
      const p = passing(ears, q, m.vx, m.vz)
      if (p && p.t > 0.8 && p.t < peak - 0.4 && p.d < 22 && (!next || p.d < next.d)) next = { car, ...p }
    }
    for (const [car, v] of voices) {
      const m = motion.get(car), at = place(ears, ahead, car.pos)
      steer(v.side.pan, at.pan, 0.12)
      // A car that stops at the lights, or that the player leaves, fades away.
      v.stood = !m || hypot(m.vx, m.vz) < 1.2 ? v.stood + dt : 0
      if (v.stood > 0.25 && !v.gone) (v.gone = true), steer(v.g.gain, 0, 0.45), v.s.stop(ctx.currentTime + 2.5)
    }
    if (next && !view.own && pause < 0 && voices.size < most) hear(next.car, next.t, 0.38 * loud(next.d, 9) * (long(next.car) ? 1.15 : 1)), (pause = 1.6)
  }

  const ears = { x: 0, y: 0, z: 0 }, ahead = { x: 0, z: 1 }
  let slow = 0, level = 1, shut = 0
  return {
    set level(v) { level = v },
    get level() { return level },
    update(dt, view) {
      Object.assign(ears, { x: view.p.x, y: view.p.y + 1.6, z: view.p.z })
      const l = hypot(view.ahead.x, view.ahead.z) || 1
      ahead.x = view.ahead.x / l
      ahead.z = view.ahead.z / l
      traffic(max(dt, 0.001), view)
      if ((slow -= dt) > 0) return
      slow = 0.15
      if (!buffers.has('street')) return want('street')
      const up = min(1, max(0, view.high) / 45)
      bed('street', busy(view.hour) * (0.16 + 0.26 * roar(view.roads) + 0.1 * up))
      let trees = 0
      for (const [x, z] of view.trees) trees += loud(place(ears, ahead, { x, y: ears.y, z }).d, 9)
      const park = place(ears, ahead, { ...view.green, y: ears.y })
      // A phone has little memory: there one hears the street and the cars.
      if (!small) bed('birds', birdsong(view.hour, view.winter) * chirps(view.green.share, trees), park.pan * min(1, park.d / 30))
      let sum = 0, lean = 0
      for (const q of view.waters) { const at = place(ears, ahead, q), g = (q.size ?? 0.4) * loud(at.d, q.kind === 'fountain' ? 9 : 2.4); sum += g; lean += g * at.pan }
      if (!small) bed('water', sum < 0.02 ? 0 : 0.6 * min(1, sum), sum ? (lean / sum) * 0.7 : 0)
      steer(wall.frequency, view.inside ? 480 : view.own ? 900 : 16000, 0.2)
      // It goes quiet by itself soon after the game stops asking for it: in the
      // metro, in the menu, on the mountain.
      const t = ctx.currentTime
      whole.gain.cancelScheduledValues(t)
      whole.gain.setTargetAtTime(level * (view.inside ? 0.3 : view.own ? 0.5 : 1) * (view.talking ? 0.5 : 1) * (view.music ? 0.6 : 1), t, 0.5)
      whole.gain.setTargetAtTime(0, t + 1.3, 0.25)
      shut = t + 1.3
    },
    get alive() { return ctx.currentTime < shut },
    get playing() { return { beds: [...playing.keys()], cars: voices.size } },
  }
}

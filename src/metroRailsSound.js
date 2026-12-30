// What one hears of a passing train: the hum of the motors, the rolling, the joints of the
// rails and the brakes. Made while a train is near, and given back when it is gone.
import { soundRoom } from './sound.js'
import { track } from './metroRailsPlan.js'

const { hypot, max, min } = Math
const far = 130 // metres

export function trainSound() {
  let on = null, clack = 0
  function make({ ctx, master, noise }) {
    const out = ctx.createGain(), low = ctx.createBiquadFilter(), band = ctx.createBiquadFilter(), roll = ctx.createBufferSource(), hum = ctx.createOscillator(), whine = ctx.createOscillator(), squeal = ctx.createOscillator()
    const gains = [0, 0, 0, 0].map(() => ctx.createGain())
    out.gain.value = 0
    roll.buffer = noise
    roll.loop = true
    low.type = 'lowpass'
    band.type = 'bandpass'
    band.frequency.value = 1500
    band.Q.value = 0.7
    hum.type = 'sawtooth'
    whine.type = 'triangle'
    squeal.type = 'sine'
    roll.connect(low).connect(gains[0]).connect(out)
    roll.connect(band).connect(gains[1]).connect(out)
    const soft = ctx.createBiquadFilter()
    soft.type = 'lowpass'
    soft.frequency.value = 420
    hum.connect(soft).connect(gains[2]).connect(out)
    whine.connect(gains[2])
    squeal.connect(gains[3]).connect(out)
    out.connect(master)
    for (const q of [roll, hum, whine, squeal]) q.start()
    return { ctx, out, low, band, hum, whine, squeal, gains, parts: [roll, hum, whine, squeal] }
  }
  function stop() {
    if (!on) return
    const { ctx, out, parts } = on, t = ctx.currentTime
    on = null
    out.gain.setTargetAtTime(0, t, 0.12)
    for (const q of parts) q.stop(t + 0.7)
    setTimeout(() => out.disconnect(), 900)
  }
  function update(trains, p, t) {
    let best = null, d = far
    for (const q of trains) {
      // The nearest point of the train, not its middle.
      const z = max(q.z - 24, min(q.z + 24, p.z)), r = hypot(track(z, q.dir > 0 ? -1 : 1) - p.x, z - p.z)
      if (r < d) [best, d] = [q, r]
    }
    const room = best && soundRoom()
    if (!room) return stop()
    on ??= make(room)
    const now = on.ctx.currentTime, set = (param, v, s = 0.09) => param.setTargetAtTime(v, now, s)
    const v = best.v, near = (1 - d / far) ** 2, speed = v / 15.5
    // Nobody asks any more when the game waits or one goes down into a station: then it fades by itself.
    on.out.gain.cancelScheduledValues(now)
    set(on.out.gain, near * 0.55)
    on.out.gain.setTargetAtTime(0, now + 0.5, 0.15)
    set(on.low.frequency, 90 + 420 * speed)
    set(on.gains[0].gain, 0.9 * min(1, speed * 1.6))
    set(on.gains[1].gain, 0.1 * speed * speed)
    const pull = best.phase === 'goes' && best.since < 20 ? 1 : 0.35
    set(on.hum.frequency, 46 + 9 * v)
    set(on.whine.frequency, 150 + 31 * v)
    set(on.gains[2].gain, v > 0.2 ? 0.055 * pull : 0.012)
    set(on.squeal.frequency, 1900 + 260 * v)
    set(on.gains[3].gain, best.phase === 'comes' && v > 0.3 && v < 4.5 ? 0.011 * (1 - v / 4.5) : 0)
    // Two axles, two axles: the joints of the rails, once for each bogie.
    clack += v * min(0.1, max(0, t - (update.last ?? t)))
    update.last = t
    if (clack > 12.5) {
      clack %= 12.5
      for (const wait of [0, 2.1 / max(4, v)]) knock(near * (0.3 + 0.7 * speed), wait)
    }
  }
  function knock(loud, wait) {
    const { ctx, out } = on, q = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + wait
    q.type = 'triangle'
    q.frequency.setValueAtTime(130, t)
    q.frequency.exponentialRampToValueAtTime(58, t + 0.09)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(0.22 * loud, t + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13)
    q.connect(g).connect(out)
    q.start(t)
    q.stop(t + 0.16)
  }
  return { update, stop }
}

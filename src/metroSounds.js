// What one hears in the metro, made from noise and tones: the air of the tunnel before a
// train comes, motors that sing higher with speed, rail joints under every axle, doors.
import { soundRoom } from './sound.js'

const { min, max, exp, random } = Math
// Metres from the first axle to each of the others that go over the same rail joint.
const axles = [0, 2.1, 12.6, 14.7]
const joint = 25

export function metroSounds() {
  let nodes = null, near = 0, wheel = 0, along = 0, faded = 1, over = false
  function build() {
    const room = soundRoom()
    if (!room || over) return null
    const { ctx, master, noise } = room, out = ctx.createGain()
    out.connect(master)
    const hiss = (type, hz, q = 0.3) => {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain()
      s.buffer = noise
      s.loop = true
      f.type = type
      f.frequency.value = hz
      f.Q.value = q
      g.gain.value = 0
      s.connect(f).connect(g).connect(out)
      s.start(0, random() * 2)
      return { s, f, g }
    }
    const sing = (type, detune) => {
      const s = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain()
      s.type = type
      s.frequency.value = 60
      s.detune.value = detune
      f.type = 'lowpass'
      f.frequency.value = 500
      g.gain.value = 0
      s.connect(f).connect(g).connect(out)
      s.start()
      return { s, f, g }
    }
    return { ctx, out, noise, hall: hiss('lowpass', 190), rumble: hiss('lowpass', 150), air: hiss('bandpass', 700, 0.5), rail: hiss('bandpass', 2300, 1.4), motor: sing('sawtooth', 0), gear: sing('triangle', 9) }
  }
  const ready = () => (nodes ??= build())
  const to = (param, value, slow = 0.09) => param.setTargetAtTime(value, nodes.ctx.currentTime, slow)
  // A short sound of air or metal.
  function puff(hz, long, gain, { delay = 0, q = 0.7, type = 'bandpass', end = hz } = {}) {
    if (!ready() || !soundRoom()) return
    const { ctx, out, noise } = nodes, t = ctx.currentTime + delay, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain()
    s.buffer = noise
    f.type = type
    f.Q.value = q
    f.frequency.setValueAtTime(hz, t)
    f.frequency.exponentialRampToValueAtTime(end, t + long)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(gain, t + min(0.05, long / 4))
    g.gain.exponentialRampToValueAtTime(0.0001, t + long)
    s.connect(f).connect(g).connect(out)
    s.start(t, random() * 2)
    s.stop(t + long + 0.05)
  }
  function note(hz, long, gain, delay = 0, type = 'sine', end = hz) {
    if (!ready() || !soundRoom()) return
    const { ctx, out } = nodes, t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(hz, t)
    o.frequency.exponentialRampToValueAtTime(end, t + long)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(gain, t + 0.012)
    g.gain.exponentialRampToValueAtTime(0.0001, t + long)
    o.connect(g).connect(out)
    o.start(t)
    o.stop(t + long + 0.05)
  }
  const thud = (gain, delay = 0) => note(78, 0.16, gain, delay, 'triangle', 41)
  // Wheels over the joints of the rails: ta-dam … ta-dam.
  function joints(metres, gain) {
    const before = along
    along += metres
    for (const a of axles) if (Math.floor((along + a) / joint) !== Math.floor((before + a) / joint)) {
      thud(0.16 * gain)
      puff(1400, 0.05, 0.05 * gain)
    }
  }
  // speed and force from 0 to 1. inside: you sit in the train.
  function roll(speed, force, inside, open = false) {
    if (!ready()) return
    const { hall, rumble, air, rail, motor, gear } = nodes
    to(hall.g.gain, inside ? 0.02 : 0.16)
    to(rumble.g.gain, force * (inside ? 0.5 : 0.75) * (0.12 + speed))
    to(rumble.f.frequency, 90 + 240 * speed)
    to(air.g.gain, force * speed * speed * (inside ? (open ? 0.1 : 0.2) : 0.16))
    to(air.f.frequency, 420 + 900 * speed)
    to(rail.g.gain, force * speed * (inside ? 0.022 : 0.05))
    to(motor.s.frequency, 46 + 330 * speed)
    to(motor.g.gain, force * (inside ? 0.05 : 0.035) * min(1, speed * 5) * (1.2 - speed * 0.6))
    to(motor.f.frequency, 260 + 900 * speed)
    to(gear.s.frequency, 92 + 930 * speed)
    to(gear.g.gain, force * 0.032 * min(1, speed * 4))
  }
  return {
    // The brakes let go and the train starts.
    start() {
      puff(3600, 0.7, 0.12, { type: 'highpass' })
      along = 0
    },
    run(dt, speed, kind) {
      const open = kind !== 'tunnel'
      faded += ((open ? 0.55 : 1) - faded) * (1 - exp(-dt * 2.5))
      roll(speed, faded, true, open)
      joints(speed * 19.5 * dt, faded * (0.4 + speed))
      if (speed < wheel - 0.0004 && speed < 0.3 && speed > 0.02 && random() < dt * 2) puff(2900, 0.5, 0.016 + 0.03 * speed, { q: 9 })
      wheel = speed
    },
    stop() {
      puff(2600, 0.5, 0.1, { type: 'highpass' })
      wheel = 0
    },
    // Wind comes out of the tunnel before the train does.
    coming: () => puff(240, 5, 0.3, { type: 'lowpass', end: 420 }),
    doors(open) {
      if (!open) {
        note(784, 0.34, 0.05)
        note(587, 0.42, 0.055, 0.2)
      }
      const late = open ? 0 : 1.15
      puff(1900, 0.75, 0.14, { delay: late })
      thud(0.2, late + (open ? 1.2 : 0.62))
      thud(0.13, late + (open ? 1.26 : 0.69))
    },
    leaves: () => puff(3400, 0.6, 0.06, { type: 'highpass' }),
    // A train that moves past the platform, metres away from you.
    pass(speed, metres) {
      near = max(near, speed <= 0 ? 0 : (0.15 + speed) / (1 + metres / 45))
      wheel = max(wheel, speed)
    },
    hall(dt) {
      roll(wheel, min(1, near * 1.3), false)
      if (near > 0.05) joints(wheel * 15 * dt, near)
      near = wheel = 0
    },
    ding: () => (note(880, 0.5, 0.05), note(1174, 0.6, 0.04, 0.12)),
    end() {
      over = true
      if (!nodes) return
      const { ctx, out, ...all } = nodes
      out.gain.setTargetAtTime(0, ctx.currentTime, 0.12)
      for (const q of Object.values(all)) q.s?.stop(ctx.currentTime + 0.8)
      nodes = null
    },
  }
}

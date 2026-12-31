// What one hears at the clay: the wheel that hums, water and slip under the fingers, a
// brush on dry white, a knob that catches, a kiln that ticks as it gets warm, and the
// clear ring of a finished vase. Everything quiet, everything made here.
import { soundRoom } from './sound.js'

const { max, min, random } = Math

export function vaseSounds() {
  let room = null, nodes = null
  function make() {
    const now = soundRoom()
    if (!now) return hush()
    if (nodes && room?.ctx === now.ctx) return nodes
    room = now
    const { ctx, master, noise } = now, out = ctx.createGain()
    out.gain.value = 0.9
    out.connect(master)
    // A steady noise through a filter, with its own loudness.
    const band = (type, frequency, q) => {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain()
      s.buffer = noise
      s.loop = true
      f.type = type
      f.frequency.value = frequency
      f.Q.value = q
      g.gain.value = 0
      s.connect(f).connect(g).connect(out)
      s.start(0, random() * 1.5)
      return { s, f, g }
    }
    const tone = (type, frequency) => {
      const s = ctx.createOscillator(), g = ctx.createGain()
      s.type = type
      s.frequency.value = frequency
      g.gain.value = 0
      s.connect(g).connect(out)
      s.start()
      return { s, g }
    }
    return (nodes = {
      out, hum: tone('triangle', 58), belt: band('lowpass', 210, 0.6), slip: band('bandpass', 900, 0.8), hair: band('bandpass', 3400, 0.7),
      kiln: tone('sine', 50), warm: band('lowpass', 120, 0.5),
    })
  }
  const to = (param, value, slow = 0.09) => room && param.setTargetAtTime(value, room.ctx.currentTime, slow)
  const steady = ['hum', 'belt', 'slip', 'hair', 'kiln', 'warm']
  // Without sound nothing may stay on, or it would still be there when the sound comes back.
  function hush() {
    if (nodes) for (const k of steady) to(nodes[k].g.gain, 0, 0.12)
    return null
  }
  // One short sound that ends by itself.
  function ping({ type = 'sine', from, till = from, long = 0.1, loud = 0.05, wait = 0, soft = 0.004 }) {
    if (!make()) return
    const { ctx } = room, s = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + wait
    s.type = type
    s.frequency.setValueAtTime(from, t)
    s.frequency.exponentialRampToValueAtTime(max(20, till), t + long)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(loud, t + soft)
    g.gain.exponentialRampToValueAtTime(0.0001, t + long)
    s.connect(g).connect(nodes.out)
    s.start(t)
    s.stop(t + long + 0.05)
  }
  function rush({ at = 700, till = at, q = 1, long = 0.2, loud = 0.08, wait = 0, type = 'bandpass' }) {
    if (!make()) return
    const { ctx, noise } = room, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + wait
    s.buffer = noise
    f.type = type
    f.Q.value = q
    f.frequency.setValueAtTime(at, t)
    f.frequency.exponentialRampToValueAtTime(till, t + long)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(loud, t + long * 0.25)
    g.gain.exponentialRampToValueAtTime(0.0001, t + long)
    s.connect(f).connect(g).connect(nodes.out)
    s.start(t, random())
    s.stop(t + long + 0.05)
  }
  let tickIn = 1
  return {
    // Every picture: how fast the wheel runs, how much the hands work the wet clay.
    wheel(speed, work = 0, uneven = 0) {
      if (!nodes && speed < 0.02 && work < 0.02) return
      if (!make()) return
      to(nodes.hum.g.gain, 0.02 * speed)
      to(nodes.hum.s.frequency, 34 + 30 * speed + uneven * 5)
      to(nodes.belt.g.gain, 0.05 * speed)
      to(nodes.slip.g.gain, 0.035 * work * min(1, speed + 0.3))
      to(nodes.slip.f.frequency, 620 + 700 * work)
    },
    brush(speed, dry = 0) {
      if (!nodes && speed < 0.02) return
      if (!make()) return
      to(nodes.hair.g.gain, speed * (0.006 + 0.016 * dry), 0.05)
      to(nodes.hair.f.frequency, 2600 + 1900 * dry)
    },
    kiln(heat, dt = 0.016) {
      if (!nodes && heat < 0.02) return
      if (!make()) return
      to(nodes.kiln.g.gain, 0.018 * heat, 0.4)
      to(nodes.warm.g.gain, 0.05 * heat, 0.4)
      // Steel that gets warm.
      if (heat > 0.05 && (tickIn -= dt) < 0) {
        tickIn = 0.25 + random() * 1.3
        ping({ type: 'triangle', from: 1900 + random() * 1700, till: 1500, long: 0.03, loud: 0.012 + 0.012 * random(), soft: 0.001 })
      }
    },
    press(k = 1) {
      rush({ at: 330, till: 130, q: 0.8, long: 0.24, loud: 0.16 * k, type: 'lowpass' })
      rush({ at: 1100, till: 500, q: 2, long: 0.13, loud: 0.022 * k, wait: 0.05 })
    },
    drip(n = 1) {
      for (let i = 0; i < n; i++) ping({ from: 520 + random() * 500, till: 1200 + random() * 500, long: 0.07, loud: 0.028, wait: i * 0.09 + random() * 0.05 })
    },
    click: () => ping({ type: 'square', from: 1500, till: 700, long: 0.018, loud: 0.018, soft: 0.001 }),
    dip() {
      ping({ from: 300, till: 620, long: 0.12, loud: 0.035 })
      ping({ from: 420, till: 900, long: 0.09, loud: 0.02, wait: 0.14 })
      rush({ at: 2400, till: 1300, long: 0.12, loud: 0.012, wait: 0.42 })
    },
    plunge() {
      rush({ at: 420, till: 170, long: 0.6, loud: 0.09, type: 'lowpass' })
      for (let i = 0; i < 4; i++) ping({ from: 170 + 60 * i, till: 320 + 70 * i, long: 0.13, loud: 0.035, wait: 0.12 + i * 0.11 })
    },
    lid() {
      ping({ type: 'triangle', from: 210, till: 120, long: 0.22, loud: 0.07 })
      rush({ at: 900, till: 300, long: 0.3, loud: 0.05, type: 'lowpass' })
    },
    set: () => ping({ type: 'triangle', from: 460, till: 380, long: 0.07, loud: 0.05, soft: 0.002 }),
    scrape: () => rush({ at: 2100, till: 1500, q: 1.6, long: 0.42, loud: 0.02 }),
    // A finger against glazed porcelain.
    ring() {
      for (const [k, loud, long] of [[1, 0.05, 1.9], [2.71, 0.022, 1.1], [5.1, 0.009, 0.5]]) ping({ from: 1240 * k, till: 1236 * k, long, loud, soft: 0.002 })
    },
    quiet: () => void hush(),
    free() {
      if (!nodes) return
      for (const k of steady) {
        try {
          nodes[k].s.stop()
        } catch {}
      }
      nodes.out.disconnect()
      nodes = room = null
    },
  }
}

// What one hears on the frozen lake, made from noise and tones: blades that sing on hard
// ice, the scrape of a stop, a knock when somebody lands, small cracks under the blade,
// and now and then the whole lake, which rings from far away: high tones run faster
// through the ice than low ones, so it goes "pyew".
import { soundRoom } from './sound.js'
import { skateMusic } from './skateMusic.js'

const { min, max, random, abs, PI, sin } = Math
const clamp = (x, a = 0, b = 1) => min(b, max(a, x))

export function skateSounds() {
  let nodes = null, over = false, music = null, tick = 4, call = 9, talk = 3, clock = 0
  function build() {
    const room = soundRoom()
    if (!room || over) return null
    const { ctx, master, noise } = room, out = ctx.createGain()
    out.connect(master)
    // A wide valley: a long soft echo.
    const hall = ctx.createConvolver(), long = 2.6, air = ctx.createBuffer(2, ctx.sampleRate * long, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const data = air.getChannelData(c)
      let soft = 0
      for (let i = 0; i < data.length; i++) {
        const t = i / data.length
        soft += (random() * 2 - 1 - soft) * (0.5 - 0.42 * t)
        data[i] = soft * (1 - t) ** 3.2
      }
    }
    hall.buffer = air
    const wet = ctx.createGain()
    wet.gain.value = 0.9
    hall.connect(wet).connect(out)
    const hiss = (type, hz, q) => {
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
    return { ctx, out, noise, hall, wind: hiss('lowpass', 420, 0.2), gust: hiss('bandpass', 620, 1.1), blade: hiss('bandpass', 3600, 0.7), sing: hiss('bandpass', 1150, 22), sing2: hiss('bandpass', 1730, 30), scrape: hiss('bandpass', 1500, 0.5), snow: hiss('lowpass', 900, 0.3), car: hiss('lowpass', 150, 0.6), all: [] }
  }
  const ready = () => (nodes ??= build())
  const audible = () => {
    if (over) return false
    if (soundRoom()) return !!ready()
    // Without sound nothing may stay on, or it would still be there when the sound comes back.
    if (nodes) for (const q of Object.values(nodes)) if (q?.s && q.g) to(q.g.gain, 0)
    return false
  }
  const to = (param, value, slow = 0.09) => param.setTargetAtTime(value, nodes.ctx.currentTime, slow)
  function puff(hz, long, loud, { delay = 0, q = 0.7, type = 'bandpass', end = hz, far = 0, soft = 0.004 } = {}) {
    if (!audible()) return
    const { ctx, out, noise, hall } = nodes, t = ctx.currentTime + delay, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain()
    s.buffer = noise
    f.type = type
    f.Q.value = q
    f.frequency.setValueAtTime(hz, t)
    f.frequency.exponentialRampToValueAtTime(end, t + long)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(loud, t + soft)
    g.gain.exponentialRampToValueAtTime(0.0001, t + long)
    s.connect(f).connect(g)
    if (far < 1) g.connect(out)
    if (far) g.connect(hall)
    s.start(t, random() * 2)
    s.stop(t + long + 0.05)
  }
  function note(hz, long, loud, { delay = 0, type = 'sine', end = hz, far = 0, swell = 0.01, bend = long } = {}) {
    if (!audible()) return
    const { ctx, out, hall } = nodes, t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(hz, t)
    o.frequency.exponentialRampToValueAtTime(end, t + bend)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(loud, t + swell)
    g.gain.exponentialRampToValueAtTime(0.0001, t + long)
    o.connect(g)
    if (far < 1) g.connect(out)
    if (far) g.connect(hall)
    o.start(t)
    o.stop(t + long + 0.05)
  }
  // One sound of a voice far away: a tone through a mouth. No words, nobody in particular.
  function syllable(hz, long, loud, delay, mouth) {
    const { ctx, hall, out } = nodes, t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain(), near = ctx.createGain()
    o.type = 'sawtooth'
    o.frequency.setValueAtTime(hz, t)
    o.frequency.linearRampToValueAtTime(hz * (0.86 + random() * 0.2), t + long)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(loud, t + long * 0.3)
    g.gain.exponentialRampToValueAtTime(0.0001, t + long)
    for (const [f, q, k] of [[mouth, 5, 1], [mouth * 2.3, 7, 0.4]]) {
      const b = ctx.createBiquadFilter(), level = ctx.createGain()
      b.type = 'bandpass'
      b.frequency.value = f
      b.Q.value = q
      level.gain.value = k
      o.connect(b).connect(level).connect(g)
    }
    near.gain.value = 0.35
    g.connect(hall)
    g.connect(near).connect(out)
    o.start(t)
    o.stop(t + long + 0.05)
  }
  const self = {
    // Others on the ice and in the camp: a few words, now and then a laugh. near: 0..1.
    voices(dt, near) {
      if ((talk -= dt) > 0) return
      talk = 2.5 + random() * 7
      if (near < 0.05 || !audible()) return
      const child = random() < 0.35, base = child ? 330 + random() * 90 : random() < 0.5 ? 125 + random() * 30 : 205 + random() * 45, loud = 0.8 * near * (0.6 + random() * 0.4)
      let at = 0
      if (random() < 0.3) {
        // Ha, ha, ha: every one a little lower.
        for (let i = 0; i < 4 + random() * 3; i++, at += 0.15) syllable(base * 1.5 * 0.95 ** i, 0.1, loud * (1 - i * 0.1), at, 760)
      } else {
        for (let i = 0; i < 3 + random() * 6; i++) {
          const long = 0.09 + random() * 0.13
          syllable(base * (0.92 + random() * 0.28), long, loud, at, 380 + random() * 420)
          at += long + (random() < 0.2 ? 0.16 : 0.03)
        }
      }
    },
    // speed in metres a second, lean 0..1, how much snow, whether a blade touches.
    glide(dt, { speed = 0, lean = 0, snow = 0, on = true, scrape = 0, wind = 1 }) {
      clock += dt
      if (!audible()) return
      const v = clamp(speed / 7), touch = on ? 1 : 0, ice = 1 - snow, n = nodes
      const breath = 0.5 + 0.5 * sin(clock * 0.31) * sin(clock * 0.113 + 1)
      to(n.wind.g.gain, wind * (0.07 + 0.06 * breath) + 0.09 * v * v, 0.3)
      to(n.gust.g.gain, wind * 0.022 * breath + 0.03 * v * v, 0.4)
      to(n.gust.f.frequency, 480 + 260 * breath + 300 * v, 0.5)
      to(n.blade.g.gain, touch * ice * 0.17 * v ** 0.8 * (0.7 + 0.6 * lean), 0.04)
      to(n.blade.f.frequency, 3000 + 1900 * v, 0.1)
      // The singing: two thin tones out of the noise, higher with speed.
      const swing = 1 + 0.06 * sin(clock * 2.3) + 0.03 * sin(clock * 5.1)
      to(n.sing.g.gain, touch * ice * 0.95 * v * v * (0.45 + 0.75 * lean), 0.06)
      to(n.sing.f.frequency, (820 + 620 * v) * swing, 0.08)
      to(n.sing2.g.gain, touch * ice * 0.6 * max(0, v - 0.35) * (0.3 + lean), 0.06)
      to(n.sing2.f.frequency, (1330 + 1010 * v) * swing, 0.08)
      to(n.scrape.g.gain, scrape * 0.36, 0.03)
      to(n.scrape.f.frequency, 1100 + 1500 * v, 0.05)
      to(n.snow.g.gain, touch * snow * 0.6 * v, 0.05)
      if (on && speed > 1.5 && (tick -= speed * dt) < 0) {
        // A blade goes over a small crack.
        tick = 2.5 + random() * 11
        const loud = 0.05 + random() * 0.08
        note(2100 + random() * 1700, 0.03, loud, { end: 900, type: 'triangle' })
        note(210 + random() * 90, 0.07, loud * 0.8, { end: 130 })
      }
    },
    // The lake itself, every quarter to half a minute.
    lake(dt) {
      if ((call -= dt) > 0) return
      call = 15 + random() * 20
      random() < 0.6 ? self.ring(0.5 + random() * 0.5) : self.boom(0.6 + random() * 0.4)
    },
    ring(power = 1) {
      const top = 2300 + random() * 1500, delay = random() * 0.2
      for (const [k, wait, loud] of [[1, 0, 1], [0.92, 0.17, 0.45], [0.86, 0.41, 0.24]]) {
        note(top * k, 0.34, 0.1 * loud * power, { delay: delay + wait, end: 190, far: 1, bend: 0.17 })
        note(top * k * 0.5, 0.5, 0.09 * loud * power, { delay: delay + wait + 0.03, end: 120, far: 1, bend: 0.3 })
      }
      note(118, 1.3, 0.05 * power, { delay: delay + 0.12, end: 64, far: 0.5, swell: 0.1 })
    },
    boom(power = 1) {
      note(96, 2.6, 0.16 * power, { end: 47, far: 0.5, swell: 0.16 })
      note(143, 1.9, 0.05 * power, { delay: 0.1, end: 70, far: 1, swell: 0.3 })
      puff(210, 0.9, 0.06 * power, { type: 'lowpass', end: 70, far: 0.5, soft: 0.06 })
    },
    push(power = 1) {
      // A soft "krrr": many tiny bites, close together.
      for (let i = 0; i < 6; i++) puff(1500 + i * 190, 0.05, 0.2 * power * (1 - i / 9), { delay: i * 0.027, q: 1.4 })
      puff(2600, 0.24, 0.1 * power, { end: 4200, delay: 0.03, soft: 0.05 })
    },
    turn: () => puff(2400, 0.16, 0.24, { end: 5200, q: 1.2, soft: 0.03 }),
    leap(power = 1) {
      puff(1900, 0.09, 0.4 * power, { end: 900 })
      puff(700, 0.5, 0.1, { delay: 0.05, end: 1500, soft: 0.15 })
    },
    land(power = 1) {
      note(168, 0.16, 0.3 * power, { end: 62, type: 'triangle' })
      note(420, 0.05, 0.1 * power, { end: 210 })
      puff(2100, 0.22, 0.13 * power, { end: 3600 })
      if (random() < 0.4) self.ring(0.3 * power)
    },
    fall() {
      note(120, 0.24, 0.34, { end: 45, type: 'triangle' })
      puff(500, 0.3, 0.2, { type: 'lowpass', end: 200 })
      puff(1400, 1.1, 0.07, { delay: 0.12, end: 700, soft: 0.1 })
    },
    // Mittens: many soft hands, not together.
    clap(people = 3, long = 2.4) {
      for (let k = 0; k < people; k++) {
        const beat = 0.2 + random() * 0.07
        for (let t = random() * 0.25; t < long - random() * 0.5; t += beat * (0.92 + random() * 0.16)) puff(720 + k * 130 + random() * 160, 0.055, (0.4 + random() * 0.2) * (1 - (t / long) ** 3 * 0.7), { delay: t, q: 1.1, far: 0.5 })
      }
    },
    whistle() {
      for (const [d, long] of [[0, 0.16], [0.24, 0.34]]) {
        note(2450, long, 0.045, { delay: d, end: 2330, far: 0.5, swell: 0.02 })
        note(2470, long, 0.03, { delay: d, end: 2360, far: 0.5, swell: 0.02, type: 'triangle' })
      }
    },
    // Laces that are pulled tight, and the knot.
    lace(k = 0) {
      for (let i = 0; i < 5; i++) puff(2300 + i * 420 + k * 60, 0.035, 0.32, { delay: i * 0.035, q: 2.6 })
      puff(900, 0.12, 0.3, { delay: 0.17, end: 500 })
    },
    snowStep: () => {
      puff(1150, 0.13, 0.4, { type: 'bandpass', end: 520, q: 0.6 })
      puff(2600, 0.09, 0.16, { delay: 0.04 })
    },
    star(i = 0) {
      note([784, 988, 1175][i], 0.9, 0.075, { type: 'triangle', far: 0.5 })
      note([1568, 1976, 2350][i], 0.7, 0.025, { far: 0.5 })
    },
    // Points: a small glass tone, higher the longer the combination is.
    point(factor = 1) {
      const hz = 587 * 2 ** ([0, 3, 5, 7, 10][min(4, factor - 1)] / 12)
      note(hz, 0.5, 0.12, { type: 'triangle', far: 0.4 })
      note(hz * 2, 0.35, 0.045, { delay: 0.05, far: 0.5 })
    },
    // The way there: an engine that is glad when the road ends, snow under the tyres.
    drive(speed, rough = 0) {
      if (!audible()) return
      to(nodes.car.g.gain, clamp(speed / 14) * 0.2 + (speed > 0.2 ? 0.05 : 0), 0.2)
      to(nodes.car.f.frequency, 95 + speed * 6, 0.2)
      to(nodes.snow.g.gain, rough * clamp(speed / 6) * 0.3, 0.1)
      to(nodes.wind.g.gain, 0.05 + clamp(speed / 22) * 0.12, 0.3)
    },
    music(t, seconds) {
      if (t === null) {
        music?.stop()
        music = null
        return
      }
      if (!audible()) return
      music ??= skateMusic(nodes, seconds)
      music.update(t)
    },
    get playing() {
      return !!music
    },
    dispose() {
      over = true
      music?.stop(0.2)
      if (!nodes) return
      for (const q of Object.values(nodes)) q?.s?.stop?.()
      nodes.out.disconnect()
      nodes = null
    },
  }
  return self
}

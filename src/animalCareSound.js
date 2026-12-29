// The quiet sounds of a friendly animal, made in code like all others: a dog that pants
// softly, a cat that purrs, dry food that falls on stone.
import { soundRoom } from './sound.js'

export function careSound() {
  let next = 0, purr = null, grain = 0
  function puff(room, out, loud, long, high) {
    const { ctx, master, noise } = room, t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain()
    s.buffer = noise
    f.type = 'bandpass'
    f.frequency.value = high
    f.Q.value = 0.9
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(loud, t + long * 0.35)
    g.gain.linearRampToValueAtTime(0, t + long)
    s.connect(f).connect(g).connect(master)
    s.start(t, Math.random() * 2, long + 0.05)
    void out
  }
  function stopPurr() {
    if (!purr) return
    const { g, nodes, ctx } = purr
    g.gain.setTargetAtTime(0, ctx.currentTime, 0.25)
    for (const n of nodes) n.stop(ctx.currentTime + 1.5)
    purr = null
  }
  return {
    // me: the animal under his hand, or nothing. touch: 0 to 1.
    breath(dt, me, touch) {
      const room = soundRoom()
      if (!room || !me) return stopPurr()
      if (me.facts.cat) {
        const { ctx, master, noise } = room
        if (!purr) {
          // About 26 beats a second, a little louder when it breathes out.
          const s = ctx.createBufferSource(), low = ctx.createBiquadFilter(), beat = ctx.createOscillator(), depth = ctx.createGain(), pulse = ctx.createGain(), g = ctx.createGain()
          s.buffer = noise
          s.loop = true
          low.type = 'lowpass'
          low.frequency.value = 210
          beat.frequency.value = 26
          depth.gain.value = 0.5
          pulse.gain.value = 0.5
          beat.connect(depth).connect(pulse.gain)
          g.gain.value = 0
          s.connect(low).connect(pulse).connect(g).connect(master)
          s.start()
          beat.start()
          purr = { g, beat, nodes: [s, beat], ctx }
        }
        const out = Math.sin(me.breath * 0.5) > 0
        purr.g.gain.setTargetAtTime((out ? 0.5 : 0.36) * (0.45 + 0.55 * touch), ctx.currentTime, 0.12)
        purr.beat.frequency.setTargetAtTime(out ? 27 : 24, ctx.currentTime, 0.1)
        return
      }
      stopPurr()
      if (me.pant < 0.3) return
      if ((next -= dt) > 0) return
      next = 0.21 + Math.random() * 0.03
      puff(room, null, 0.035 * me.pant, 0.15, next > 0.225 ? 1500 : 2100)
    },
    pour(dt) {
      if ((grain -= dt) > 0) return
      grain = 0.035 + Math.random() * 0.05
      const room = soundRoom()
      if (room) puff(room, null, 0.05, 0.03, 2600 + Math.random() * 1800)
    },
  }
}

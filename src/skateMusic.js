// The music of a programme: a slow waltz of our own, written for this game. No melody of
// anybody else is in it. A warm reed like a duduk sings, a second one holds the ground
// note under it as in Armenia, a plucked instrument walks through the chords, and a soft
// drum joins later. It lasts exactly as long as a programme.
//
// The tune is a list of notes. Nothing here makes a sound, so a test can count the beats.
export const bars = 56
// Half steps from the ground note, G. Lengths in beats, three to a bar.
const [g, a, bb, c, d, eb, f] = [0, 2, 3, 5, 7, 8, 10]
const first = [
  [d, 1.5], [eb, 0.5], [d, 1], [c, 0.5], [bb, 0.5], [c, 2], [bb, 1.5], [c, 0.5], [bb, 1], [a, 0.5], [g, 0.5], [a, 2],
  [c, 1], [eb, 1], [d, 1], [bb, 1.5], [a, 0.5], [g, 1], [eb - 12, 0.5], [f - 11, 0.5], [a, 1], [f - 11, 1], [g, 3],
]
const second = [
  [g + 12, 1.5], [f, 0.5], [eb, 1], [d, 2], [bb, 1], [c, 1], [d, 0.5], [eb, 0.5], [f, 1], [d, 3],
  [eb, 1.5], [d, 0.5], [c, 1], [d, 1], [bb, 1], [g, 1], [a - 1, 1.5], [bb, 0.5], [a - 1, 1], [g, 3],
]
const bright = [
  [f, 1], [g + 12, 0.5], [f, 0.5], [d, 1], [eb, 2], [d, 1], [d, 1], [eb, 0.5], [d, 0.5], [c, 1], [bb, 3],
  [g + 12, 1], [a + 11, 0.5], [g + 12, 0.5], [f, 1], [eb, 1.5], [f, 0.5], [g + 12, 1], [f, 1], [eb, 1], [d, 1], [c, 3],
]
const home = [
  [f, 1], [g + 12, 0.5], [f, 0.5], [d, 1], [eb, 2], [d, 1], [d, 1], [eb, 0.5], [d, 0.5], [c, 1], [bb, 3],
  [g + 12, 1.5], [a + 12, 0.5], [bb + 12, 1], [a + 12, 1], [g + 12, 1], [f, 1], [d, 1.5], [c, 0.5], [bb, 1], [c, 1], [bb, 1], [a, 1],
]
const last = [[c, 1], [eb, 1], [d, 1], [bb, 1.5], [a, 0.5], [g, 1], [a - 1, 1.5], [bb, 0.5], [a - 1, 1], [g, 3], [g, 6]]
// One chord for each bar: its lowest note, and whether it is a bright one.
const minor = (n) => [n, n + 3, n + 7], major = (n) => [n, n + 4, n + 7]
const [Gm, Cm, Eb, F, D, Bb, Ab] = [minor(0), minor(5), major(-4), major(-2), major(-5), major(3), major(1)]
const firstChords = [Gm, Cm, Eb, F, Cm, Gm, D, Gm], secondChords = [Eb, Bb, F, Bb, Cm, Gm, Ab, Gm]
const brightChords = [Bb, Cm, F, Bb, Eb, Eb, Bb, Cm], homeChords = [Bb, Cm, F, Bb, Eb, F, Bb, D]
const lastChords = [Cm, Gm, Ab, Gm, Gm, Gm]
export const chords = [Gm, Gm, Cm, Gm, Eb, F, Gm, D, ...firstChords, ...secondChords, ...brightChords, ...homeChords, ...firstChords, ...lastChords, Gm, Gm]

const parts = [[8, first], [16, second], [24, bright], [32, home], [40, first], [48, last]]
export const tune = parts.flatMap(([bar, notes]) => {
  let at = bar * 3
  return notes.map(([n, long]) => {
    const note = { at, n, long, end: false }
    at += long
    return note
  })
})
// Ends of phrases are held softly and get a breath after them.
for (const [i, q] of tune.entries()) q.end = q.long >= 2 || !tune[i + 1] || tune[i + 1].at > q.at + q.long + 0.01

// room: { ctx, out, noise, hall } from skateSounds.js. seconds: how long the whole lasts.
export function skateMusic(room, seconds) {
  const { ctx, out, hall, noise } = room, beat = seconds / (bars * 3), hz = (n) => 196 * 2 ** (n / 12)
  const mix = ctx.createGain(), far = ctx.createGain()
  mix.gain.value = 0.9
  far.gain.value = 0.5
  mix.connect(out)
  mix.connect(far).connect(hall)
  let nextNote = 0, nextEighth = 0, over = false, before = null
  // A reed: two waves through a throat, a slow swell, and a tremble that comes with time.
  function reed(when, n, long, loud, from, bright = 1) {
    const w = ctx.createOscillator(), v = ctx.createOscillator(), low = ctx.createBiquadFilter(), throat = ctx.createBiquadFilter(), g1 = ctx.createGain(), sway = ctx.createOscillator(), depth = ctx.createGain()
    w.type = 'sawtooth'
    v.type = 'triangle'
    low.type = 'lowpass'
    low.Q.value = 0.6
    throat.type = 'peaking'
    throat.frequency.value = 560
    throat.Q.value = 1.3
    throat.gain.value = 9
    for (const o of [w, v]) {
      o.frequency.setValueAtTime(hz(from ?? n - 0.7), when)
      o.frequency.exponentialRampToValueAtTime(hz(n), when + (from === undefined ? 0.12 : 0.075))
      depth.connect(o.detune)
      o.start(when)
      o.stop(when + long + 0.5)
    }
    low.frequency.setValueAtTime(420, when)
    low.frequency.linearRampToValueAtTime(1050 * bright, when + 0.16)
    low.frequency.linearRampToValueAtTime(620 * bright, when + long)
    sway.frequency.value = 5.1
    depth.gain.setValueAtTime(0, when)
    depth.gain.setValueAtTime(0, when + 0.22)
    depth.gain.linearRampToValueAtTime(long > 0.7 ? 17 : 5, when + 0.8)
    sway.connect(depth)
    sway.start(when)
    sway.stop(when + long + 0.5)
    g1.gain.setValueAtTime(0.0001, when)
    g1.gain.linearRampToValueAtTime(loud, when + (from === undefined ? 0.13 : 0.06))
    g1.gain.linearRampToValueAtTime(loud * 0.82, when + long * 0.7)
    g1.gain.exponentialRampToValueAtTime(0.0001, when + long + 0.12)
    const body = ctx.createGain()
    body.gain.value = 0.5
    w.connect(body).connect(low)
    v.connect(low)
    low.connect(throat).connect(g1).connect(mix)
    // Breath.
    if (from === undefined && noise) {
      const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), k = ctx.createGain()
      s.buffer = noise
      b.type = 'bandpass'
      b.frequency.value = 1500
      b.Q.value = 0.8
      k.gain.setValueAtTime(loud * 0.3, when)
      k.gain.exponentialRampToValueAtTime(0.0001, when + 0.2)
      s.connect(b).connect(k).connect(mix)
      s.start(when, Math.random() * 2)
      s.stop(when + 0.22)
    }
  }
  function pluck(when, n, loud, long = 1.5) {
    const o = ctx.createOscillator(), p = ctx.createOscillator(), k = ctx.createGain(), l = ctx.createBiquadFilter()
    o.type = 'triangle'
    p.type = 'sine'
    o.frequency.value = hz(n)
    p.frequency.value = hz(n) * 2.003
    l.type = 'lowpass'
    l.frequency.setValueAtTime(3800, when)
    l.frequency.exponentialRampToValueAtTime(700, when + 0.5)
    k.gain.setValueAtTime(0.0001, when)
    k.gain.linearRampToValueAtTime(loud, when + 0.005)
    k.gain.exponentialRampToValueAtTime(loud * 0.3, when + 0.22)
    k.gain.exponentialRampToValueAtTime(0.0001, when + long)
    o.connect(l)
    p.connect(l)
    l.connect(k).connect(mix)
    for (const q of [o, p]) {
      q.start(when)
      q.stop(when + long + 0.02)
    }
  }
  // Slow strings, one chord a bar.
  function pad(when, chord, long, loud) {
    const l = ctx.createBiquadFilter(), k = ctx.createGain()
    l.type = 'lowpass'
    l.frequency.value = 720
    k.gain.setValueAtTime(0.0001, when)
    k.gain.linearRampToValueAtTime(loud, when + long * 0.45)
    k.gain.linearRampToValueAtTime(0.0001, when + long * 1.35)
    l.connect(k).connect(mix)
    for (const n of chord) for (const off of [-5, 6]) {
      const o = ctx.createOscillator()
      o.type = 'sawtooth'
      o.frequency.value = hz(n)
      o.detune.value = off
      o.connect(l)
      o.start(when)
      o.stop(when + long * 1.4)
    }
  }
  function drum(when, loud, high = false) {
    const o = ctx.createOscillator(), k = ctx.createGain()
    o.type = 'sine'
    o.frequency.setValueAtTime(high ? 210 : 98, when)
    o.frequency.exponentialRampToValueAtTime(high ? 150 : 56, when + 0.12)
    k.gain.setValueAtTime(loud, when)
    k.gain.exponentialRampToValueAtTime(0.0001, when + (high ? 0.1 : 0.34))
    o.connect(k).connect(mix)
    o.start(when)
    o.stop(when + 0.4)
  }
  return {
    // t: how far the programme is. Everything that sounds in the next moment is written
    // down now. A pause of the game is a pause of the music.
    update(t) {
      if (over) return
      const ahead = t + 0.4, at = (beats) => ctx.currentTime + Math.max(0.005, beats * beat - t)
      while (nextEighth < bars * 6 && (nextEighth / 2) * beat < ahead) {
        const i = nextEighth++, b = Math.floor(i / 6), k = i % 6, chord = chords[b], when = at(i / 2)
        // What went by while the sound was off stays silent.
        if ((i / 2) * beat < t - 0.05) continue
        const full = b >= 24 && b < 40, end = b >= 53
        if (!end || k === 0) pluck(when, [chord[0] - 12, chord[0], chord[1], chord[2], chord[1] + 12, chord[2]][k] + (k > 1 ? 12 : 0) - (chord[0] > 4 ? 12 : 0), (k === 0 ? 0.1 : 0.05) * (b < 2 ? 0.8 : 1), end ? 3 : 1.5)
        if (k === 0) pad(when, chord.map((n) => (n > 4 ? n - 12 : n)), 3 * beat, b < 4 ? 0.012 : full ? 0.026 : 0.02)
        if (b >= 16 && b < 52) {
          if (k === 0) drum(when, 0.17)
          if (k === 3 || (full && k === 5)) drum(when, 0.045, true)
          if (k === 4) drum(when, 0.07)
        }
        // The held ground note under the song.
        if (k === 0 && b % 4 === 0 && b >= 8 && b < 54 && !(b >= 24 && b < 32)) reed(when, -12, 12 * beat - 0.15, 0.028, undefined, 0.7)
      }
      while (nextNote < tune.length && tune[nextNote].at * beat < ahead) {
        const q = tune[nextNote++], when = at(q.at)
        if (q.at * beat < t - 0.05) {
          before = q
          continue
        }
        reed(when, q.n, q.long * beat - (q.end ? 0.12 : 0), q.at >= 72 && q.at < 120 ? 0.1 : 0.088, before && !before.end ? before.n : undefined, q.at >= 72 && q.at < 120 ? 1.25 : 1)
        // The last time a higher voice goes along.
        if (q.at >= 120 && q.at < 144) pluck(when, q.n + 12, 0.045, 1.8)
        before = q
      }
    },
    stop(slow = 0.8) {
      if (over) return
      over = true
      mix.gain.setTargetAtTime(0, ctx.currentTime, slow / 3)
      setTimeout(() => {
        mix.disconnect()
        far.disconnect()
      }, slow * 1000 + 1500)
    },
  }
}

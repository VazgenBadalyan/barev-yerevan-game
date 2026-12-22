// Two dotted-quarter beats per measure in 6/8. Keep the downbeats on
// simulation time so pausing the game also pauses the player's hit window.
export const pulse = 0.742
const lead = 3,
  beats = 8,
  tolerance = 0.169
export function conduct() {
  let start = null,
    prior = -1,
    paid = false,
    marks = [],
    hits = 0,
    last = -1
  const count = (t) => (t - start) / pulse
  function reset() {
    start = null
  }
  return {
    get active() {
      return start !== null
    },
    get hits() {
      return hits
    },
    get marks() {
      return marks
    },
    get last() {
      return last
    },
    phase(t) {
      return count(t) - lead
    },
    reset,
    tap(t) {
      if (start === null) {
        start = t
        hits = 0
        prior = -1
        last = -1
        marks = new Array(beats).fill(0)
        return 'start'
      }
      const n = Math.round(count(t)) - lead
      if (n < 0 || n >= beats || marks[n]) return
      const dt = Math.abs(t - start - (n + lead) * pulse)
      if (dt > tolerance) {
        marks[n] = -1
        return 'miss'
      }
      marks[n] = 1
      hits++
      last = t
      return 'hit'
    },
    update(t, near, play) {
      if (start === null) return
      if (!near) return reset()
      const c = count(t),
        k = Math.floor(c)
      if (k !== prior && k < lead + beats) {
        prior = k
        play(k - lead)
      }
      for (let i = 0; i < beats; i++) if (!marks[i] && c > i + lead + tolerance / pulse) marks[i] = -1
      if (c >= lead + beats + 0.5) {
        reset()
        const reward = !paid && hits >= 6 ? 1200 : 0
        if (reward) paid = true
        const msg = hits === 8 ? 'Bravo!' : hits >= 6 ? 'Encore!' : 'Try for 6 beats'
        return { text: msg + '   ·   ' + hits + ' / 8' + (reward ? '   ·   +֏1,200' : ''), reward }
      }
    },
    hint(t) {
      if (start === null) return 'Conduct the mural'
      const f = count(t) - lead,
        n = Math.round(f),
        x = f - n
      const label =
        f < -0.5
          ? 'Get ready  ' + Math.ceil(-f)
          : f > beats - 0.5
            ? hits >= 6
              ? 'Bravo!'
              : 'Try again'
            : 'Tap on green'
      const notes = marks
        .map((m, i) => '<i class="' + (m > 0 ? 'hit' : m < 0 ? 'miss' : i === n ? 'now' : '') + '"></i>')
        .join('')
      const gauge =
        f < -0.5 || f > beats - 0.5
          ? ''
          : '<i class="throwGauge baton"><b style="left:' + Math.round(50 + x * 100) + '%"></b></i>'
      return label + ' <span class="downbeats">' + notes + '</span> ' + gauge
    },
  }
}

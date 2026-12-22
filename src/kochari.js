// Tamanyan Street, 96 pulses. The MP3's decoded length varies slightly by
// browser. Use the actual playhead to keep the line together across loops.
export const pulseSeconds = 60 / 95
export function pulseAt(seconds, duration) {
  return (seconds / duration) * 96
}

// A short, playable interpretation. The line rocks together, landing
// with a knee bend and a smaller second pulse on the following offbeat.
export function kochariStep(count) {
  const beat = count - Math.floor(count)
  const bar = ((count % 8) + 8) % 8
  const angle = Math.PI * beat
  const land = Math.max(0, Math.cos(angle * 2)) ** 2
  const rebound = Math.sin(angle) ** 4
  const spring = Math.sin(angle) ** 2
  const first = bar % 2 < 1
  const foot = bar < 4 ? 1 : -1
  const dip = first ? 0.91 * land + 0.23 * rebound : 0.74 * land + 0.61 * rebound
  return {
    dip,
    foot,
    lift: spring * (first ? 0.67 : 0.28),
    shift: 0.099 * Math.sin((Math.PI * bar) / 4) + 0.026 * foot * spring,
    forward: 0.049 * Math.sin((Math.PI * bar) / 2) + 0.018 * rebound,
    hop: first ? 0.027 * spring : 0.006 * spring,
  }
}

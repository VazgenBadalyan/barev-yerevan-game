// The city opens plain, so that people get in sooner: the sun throws no shadows
// yet and the water shows only the colour of the sky. Once both are prepared,
// see opening.js, they come up softly while people already walk around.
export const mirrored = { value: 0 }
export const shaded = { value: 0 }
const wanted = new Map()
// Lights that are still off when the city opens. The evening begins seconds later.
export const soon = []
export function bringUp(what, now = false) {
  if (now) what.value = 1
  // Zero means nobody draws it, so begin a little above.
  else if (!what.value) {
    what.value = 0.001
    wanted.set(what, true)
  }
}
export function comeUp(dt, seconds = 1.1) {
  for (const what of wanted.keys()) {
    what.value = Math.min(1, what.value + dt / seconds)
    if (what.value === 1) wanted.delete(what)
  }
}

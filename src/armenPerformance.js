import * as T from 'three'
const ease = T.MathUtils.smoothstep

// Keep one continuous meal through the approach, dialogue and stand-up.
// No modulo of the city clock. Once the food is gone it stays on the plate.
export function dinnerPerformance() {
  let phase = 0,
    voice = 0
  return (dt, sceneTime, inside, level) => {
    if (!inside) {
      phase = voice = 0
    } else if (sceneTime >= 0) phase = sceneTime
    else if (phase > 0) phase = Math.min(8.4, phase + dt)
    voice = T.MathUtils.damp(voice, level, level > voice ? 42 : 25, dt)
    const k = phase
    const beat = (a, b, c, d) => ease(k, a, b) - ease(k, c, d)
    const lift = beat(0.24, 1.55, 2.48, 3.96)
    const catchBroth = beat(1.19, 2.27, 2.65, 3.74)
    const recoil = beat(2.14, 2.37, 2.44, 2.85)
    const lookDown = 1 - ease(k, 0.65, 1.64) + beat(2.22, 2.59, 2.86, 3.28)
    const doubleTake = beat(2.87, 3.14, 3.28, 3.71)
    const gesture = beat(4.78, 5.49, 6.74, 7.61)
    const chew = beat(1.41, 1.62, 2.88, 3.19)
    const swallow = beat(2.75, 3.05, 3.09, 3.37)
    const rest = ease(k, 3.97, 4.89)
    const eaten = ease(k, 2.39, 2.99)
    const nod = beat(3.95, 4.22, 4.3, 4.54) + beat(5.11, 5.36, 5.4, 5.75) + beat(6.24, 6.48, 6.57, 6.94)
    const jaw = chew * (0.48 + 0.4 * Math.cos(14.8 * (k - 1.62))) + 0.1 * swallow
    return {
      k,
      lift,
      catchBroth,
      recoil,
      lookDown,
      doubleTake,
      gesture,
      chew,
      swallow,
      rest,
      eaten,
      nod,
      mouth: Math.max(jaw, voice),
    }
  }
}

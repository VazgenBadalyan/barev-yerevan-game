import { MathUtils } from 'three'

export function twilightWeight(sunHeight, darkness) {
  // Solar height is the sine of the elevation. Colour the sky while the sun
  // is low and hold a softer afterglow for the first part of civil twilight.
  const afterglow = MathUtils.smoothstep(sunHeight, -0.16, -0.02)
  const lowSun = 1 - MathUtils.smoothstep(sunHeight, 0.10, 0.36)
  return afterglow * lowSun * (1 - 0.7 * darkness)
}

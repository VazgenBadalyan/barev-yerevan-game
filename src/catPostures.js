// The postures of cats, as numbers for animalPose.js.
import { posture } from './animalPose.js'
import { postures as dogs } from './animalPostures.js'

export const postures = {
  ...dogs,
  // Upright, the tail laid round the paws.
  sit: posture({ y: -0.71, z: 0.4, pitch: -0.95, arch: 0.6, front: 0.05, neck: 0.4, head: 0.2, zF: 0.06, xF: -0.045, zH: 0.9, xH: 0.03, yH: 0.15, tipH: -1.163, outH: 0.12, tail: -0.02, curl: 0.02, tailYaw: -1.37, tailSway: -1.08 }),
  // A loaf: everything tucked away, head up.
  loaf: posture({ y: -0.6, pitch: -0.1, arch: 0.22, front: 0.02, neck: -0.05, head: 0.08, tipF: 2.5, zF: 0.013, yF: 0.23, xF: -0.057, zH: 0.395, xH: 0.03, yH: 0.15, tipH: -1.162, outH: 0.15, tail: -0.09, curl: 0.61, tailYaw: -0.83, tailSway: -1.2 }),
  // Like a sphinx, and the same with the chin on the paws.
  lie: posture({ y: -0.73, pitch: -0.18, arch: 0.12, front: 0.06, neck: 0.05, zF: 0.4, xF: 0.02, yF: 0.01, tipF: -0.55, zH: 0.36, xH: 0.13, yH: 0.03, tipH: -1.45, outH: 0.55, tail: -0.1, curl: 0.05 }),
  rest: posture({ y: -0.74, pitch: -0.04, arch: 0.06, front: 0.1, neck: 0.8, head: -0.78, zF: 0.46, xF: 0.035, yF: 0.01, tipF: -0.55, outF: 0.25, zH: 0.36, xH: 0.13, yH: 0.03, tipH: -1.45, outH: 0.55, tail: -0.1, curl: 0.05 }),
  // Low and ready to go.
  crouch: posture({ y: -0.36, neck: 0.2, head: 0.05, zF: 0.12, zH: 0.22, tipH: -0.5, tail: -0.1, ear: 0.2 }),
  drink: posture({ y: -0.4, z: -0.02, pitch: 0.1, arch: 0.05, front: 0.05, neck: 0.85, head: -0.15, zF: 0.02, xF: -0.02, zH: 0.207, xH: 0.03, yH: 0.032, tipH: -0.8, outH: 0.15, tail: -0.1, curl: 0.25, tailSway: -0.17, tailYaw: -0.15 }),
  // A ring, the face at the tail.
  curl: posture({ y: -0.629, pitch: 0.021, roll: 0.927, arch: 1.852, bend: 1.617, twist: 0.79, neck: 1.372, neckYaw: 0.544, neckRoll: 1.042, head: 0.415, headYaw: 0.762, headRoll: -1.336,
    xFL: 0.165, zFL: -1.247, xFR: 0.669, zFR: -1.138, yF: 0.03, tipF: -1.5, limpF: 1, xHL: 0.4, zHL: 0.34, xHR: 0.6, zHR: 0.42, yHL: 0.1, yHR: 0.05, tipH: -0.9, limpH: 0.6, outH: 0.1, tail: -0.66, curl: 0.27, tailYaw: -0.81, tailSway: -0.77 }),
}

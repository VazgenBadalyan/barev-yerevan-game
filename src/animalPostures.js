// The postures of dogs and cats, as numbers for animalPose.js. The game mixes them.
import { posture } from './animalPose.js'

export const postures = {
  stand: posture({}),
  // Alert: head up, ears forward.
  look: posture({ neck: -0.16, head: 0.1, tail: 0.5, curl: 0.12 }),
  // Upright on the rump, forelegs straight.
  sit: posture({ y: -0.75, z: 0.3, pitch: -0.98, arch: 0.1, front: 0.3, neck: 0.42, head: 0.18, zF: 0.02, zH: 0.66, xH: 0.08, yH: 0.02, tipH: -1.4, outH: 0.45, tail: 0.55, curl: -0.1 }),
  // On one hip, both hind legs to the same side, chest and head up, forearms on the ground.
  lie: posture({ y: -0.64, pitch: -0.1, roll: 0.85, twist: -0.85, bend: 0.15, arch: 0.12, front: 0.04, neck: -0.02, head: 0.02, xF: 0.05, yF: 0.02, zFL: 0.5, tipFL: -1, zFR: 0.42, tipFR: -0.85, xHL: 0.32, zHL: 0.3, xHR: 0.45, zHR: 0.52, yH: 0.05, tipH: -1.25, limpH: 0.55, tail: -0.1, curl: 0.05 }),
  // The same with the chin on the paws.
  rest: posture({ y: -0.66, pitch: -0.03, roll: 0.85, twist: -0.85, bend: 0.15, arch: 0.08, front: 0.06, neck: 0.75, head: -0.72, xF: 0.06, yF: 0.02, zF: 0.5, tipF: -0.9, xHL: 0.32, zHL: 0.3, xHR: 0.45, zHR: 0.52, yH: 0.05, tipH: -1.25, limpH: 0.55, tail: -0.1, curl: 0.05 }),
  // Flat on the right side in the sun, legs away from the body.
  side: posture({ y: -0.76, roll: 1.42, neck: 0.12, head: 0.1, x: -0.4,
    xFL: 0.42, yFL: 0.2, zFL: 0.1, xFR: 0.72, yFR: 0.04, zFR: 0.2, tipFL: 0.3, tipFR: 0.25, limpFL: 1, limpFR: 1,
    xHL: 0.42, yHL: 0.2, zHL: -0.02, xHR: 0.72, yHR: 0.04, zHR: 0.1, tipHL: 0.1, tipHR: 0.1, limpHL: 1, limpHR: 1, tail: 0.1 }),
  // Rolled up to the left, nose at the tail. The back leans over and curves flat along the
  // ground: that takes bend and arch together.
  curl: posture({ y: -0.693, pitch: -0.077, roll: 0.912, arch: 1.034, bend: 1.823, twist: -0.258, front: -0.101, neck: 1.201, neckYaw: 0.618, neckRoll: -0.122, head: -0.133, headYaw: 1.174, headRoll: -0.522,
    xFL: 0.267, zFL: -0.93, xFR: 0.744, zFR: -0.611, yF: 0.03, tipF: -1.5, limpF: 1,
    xHL: 0.4, zHL: 0.34, xHR: 0.6, zHR: 0.42, yHL: 0.1, yHR: 0.05, tipH: -0.9, limpH: 0.6, outH: 0.1, tail: -0.5, curl: 0.1, tailYaw: -0.81, tailSway: -0.77 }),
  // Nose at the ground.
  sniff: posture({ y: -0.05, pitch: 0.16, front: 0.24, neck: 1.2, head: -0.1, tail: 0.25 }),
  // Drinking from the ground or a low basin, forelegs a little apart.
  drink: posture({ y: -0.07, pitch: 0.2, front: 0.3, neck: 1.15, head: -0.15, xF: 0.06, zF: 0.08, tail: 0.1 }),
  // Front down, rump up: a stretch after sleep, or "play with me".
  bow: posture({ y: -0.03, pitch: 0.42, arch: 0.15, neck: -0.55, head: -0.1, zF: 0.36, yF: 0.03, tipF: -1.0, tail: 0.9, curl: 0.2 }),
}

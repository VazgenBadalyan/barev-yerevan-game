import { frame } from './sites.js'

// Axis parallel to the curb, facing the recorded entrance on edge 16.
// The 25 point mapped envelope remains the collision surface.
export const bankId = 31667080
export const bank = frame(-5850.408, 3978.44, (-137 * Math.PI) / 180)
export const lobby = { door: 17.54, landing: 18.869, rise: 0.149, run: 0.296, steps: 6, half: 3.24 }
const edge = lobby.landing + lobby.steps * lobby.run
export const bankWalls = [-1, 1].flatMap((side) => [
  {
    x: side * (lobby.half + 0.309),
    z: (lobby.landing + 16.73) / 2,
    y: 0,
    w: 0.309,
    d: (lobby.landing - 16.73) / 2,
    top: 5.11,
  },
  {
    x: side * (lobby.half + 0.155),
    z: (lobby.landing + edge) / 2,
    y: 0,
    w: 0.155,
    d: (edge - lobby.landing) / 2,
    top: 1.08,
  },
])

export function bankFloor(x, z) {
  if (Math.abs(x + 5837.35) > 5.1 || Math.abs(z - 3964.5) > 5.1) return
  const p = bank.local(x, z)
  if (Math.abs(p.x) > lobby.half + 0.32 || p.z < lobby.door - 0.62 || p.z >= edge) return
  return Math.min(lobby.steps, Math.ceil((edge - p.z) / lobby.run)) * lobby.rise
}

import { frame } from './sites.js'

// The academy faces south. Its stand-alone training pitch runs diagonally
// to the building and ends short of the stadium's curved service drive.
export const academyId = 1202409048
export const training = frame(-5138.1, 4296.25, -0.2815)
export const halfLength = 51,
  halfWidth = 32
export const trainingGoal = training.world(halfLength, 0)
// Re-use the 11 m shot simulation in its own pitch coordinates.
export const trainingKick = frame(trainingGoal.x, trainingGoal.z, training.angle, 52.5, 0)
const walls = []
const barrier = (x, z, w, d, top) => walls.push({ x, z, w: w / 2, d: d / 2, y: 0, top })
for (const s of [-1, 1]) {
  barrier(s * 52.74, 0, 0.07, 7.45, 2.53)
  for (const d of [-1, 1]) barrier(s * 51.847, d * 3.66, 1.83, 0.094, 2.53)
  barrier(s * 54.36, 0, 0.087, 68.2, 4.25)
}
// Gaps at the south service drive, the academy entrance and north-east corner.
barrier(-30.7, 34.29, 46.8, 0.096, 3.12)
barrier(26.3, 34.29, 55.6, 0.096, 3.12)
barrier(-26.14, -34.22, 55.92, 0.096, 3.12)
export const trainingWalls = walls
export function byPitch(x, z, margin = 0) {
  if (Math.abs(x + 5138) > 70 || Math.abs(z - 4296) > 59) return false
  const p = training.local(x, z)
  return Math.abs(p.x) < 54.52 + margin && Math.abs(p.z) < 34.37 + margin
}
const entry = { ...training.world(-4.3, 37.12), visit: true, yaw: training.angle + 0.372, pitch: 0.021 }
const atMark = {
  ...training.world(halfLength - 11.77, 0),
  visit: true,
  yaw: training.angle + Math.PI / 2,
  pitch: -0.061,
}
export const practice = {
  ...atMark,
  name: 'Academy penalty',
  hy: 'Խորեն Հովհաննիսյանի ֆուտբոլի ակադեմիա',
  aliases: ['Khoren Hovhannisyan', 'Football academy', 'Training pitch'],
  guide: 'Training ground · E to shoot',
  curb: entry,
  walk: [entry, training.world(-4.28, 31.65), atMark],
}

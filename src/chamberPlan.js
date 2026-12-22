// All dimensions in metres, shared by the tier mesh and the walking model.
// The flat front of the room is to the north (-Z) of the semicircular benches.
export const rows = Array.from({ length: 5 }, (_, i) => ({
  r: 4.64 + i * 1.58,
  y: 0.21 * (i + 1),
  seats: 5 + i * 2,
}))
export const daisZ = -2.08
export function floorAt(x, z) {
  const r = Math.hypot(x, z)
  if (z < 0) return 0
  for (let i = rows.length - 1; i >= 0; --i) if (r >= rows[i].r - 0.46) return rows[i].y
  return 0
}
export function inAisle(x, z) {
  const r = Math.hypot(x, z)
  if (z < 0.08 || r > 14.04 || (Math.abs(x) < 1.1 && z < 0.99)) return false
  if (r < 4 || r > 12.31) return true
  // The central gap and the two side aisles have the same clearances at every row.
  return Math.abs(x) < 0.87 || z < 0.91
}
export const atMic = (x, z) => Math.hypot(x, z - 0.92) < 1.63
export const questions = [
  [
    'Which street runs past Moscow Cinema?',
    ['Tumanyan', 'Abovyan', 'Saryan'],
    1,
    'Find the cinema on Charles Aznavour Square.',
  ],
  [
    'Which river flows below Kievyan Bridge?',
    ['Hrazdan', 'Arpa', 'Debed'],
    0,
    'Follow the gorge south toward the stadium.',
  ],
  [
    'What’s underneath Northern Avenue?',
    ['Opera House', 'Vernissage', 'Tashir Street'],
    2,
    'Look for the lifts along the avenue.',
  ],
]

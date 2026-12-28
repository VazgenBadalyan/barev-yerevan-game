import { taps } from './invitations.js'

// Where water can be heard: x, y, z and how strong. Taken from the jets themselves.
const jets = [
  // Republic Square, along the singing fountains.
  [-6147, 0, 3744, 0.5], [-6133, 0, 3749, 0.6], [-6117, 1, 3737, 0.9], [-6119, 0, 3765, 0.6], [-6107, 0, 3770, 0.5],
  // The Cascade, from the foot to the upper gardens.
  [-5958, 0, 2401, 0.35], [-5957, 8, 2389, 0.6], [-5951, 24, 2329, 0.7], [-5949, 41, 2263, 0.7], [-5945, 49, 2206, 0.45], [-5941, 62, 2138, 0.45],
  // Shahumyan Garden and its 2,750 fountains.
  [-6424, 0, 3953, 0.35], [-6398, 0, 3940, 0.35], [-6371, 0, 3926, 0.35], [-6347, 0, 3913, 0.35], [-6318, 0, 3898, 0.35], [-6292, 0, 3885, 0.35],
  // The metro court, the zodiac fountain and the other gardens.
  [-5913, -4, 3706, 0.9], [-5844, 1, 3375, 0.6], [-6586, 1, 4197, 0.7], [-6735, 0, 4123, 0.55], [-6694, 0, 4101, 0.2], [-6666, 0, 4086, 0.2], [-6634, 0, 4069, 0.2], [-6610, 0, 4056, 0.2],
  [-5277, 1, 2994, 0.4], [-5261, 1, 3013, 0.3], [-5666, 2, 2642, 0.5], [-5184, 1, 3580, 0.3], [-6468, 0, 6302, 0.25],
]
export const waters = [
  ...jets.map(([x, y, z, size]) => ({ kind: 'fountain', x, y, z, size })),
  { kind: 'spring', x: -5853, y: 1, z: 3358 },
  ...taps.filter((t) => Number.isFinite(t.x) && Number.isFinite(t.z)).map(({ x, z }) => ({ kind: 'spring', x, z })),
]

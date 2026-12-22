// Parabolic offset from the chord of a finite-speed stream.
export function jet(distance) {
  const duration = Math.max(0.075, Math.min(0.74, distance / 28))
  return { duration, high: (9.81 * duration * duration) / 8 }
}

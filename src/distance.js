// Farther than the caller's last threshold, only the comparison matters.
// Keep the original distance at the boundary for strict and inclusive tests.
export function distanceUpTo(a, b, limit) {
  const x = a.x - b.x
  if (Math.abs(x) > limit) return Infinity
  const z = a.z - b.z
  return Math.abs(z) > limit ? Infinity : Math.hypot(x, z)
}

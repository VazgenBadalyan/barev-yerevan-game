import { size } from './streets.js'

// The pavement grid is split along the NE–SW diagonal. Repair vertices
// follow the original grid and are confined to the carriageway.
export function surfaceHeight(ground, x, z) {
  const { geometry, position } = ground
  const n = geometry.parameters.widthSegments
  const u = ((x - position.x) / size + 0.5) * n
  const v = ((z - position.z) / size + 0.5) * n
  const i = Math.max(0, Math.min(n - 1, Math.floor(u)))
  const j = Math.max(0, Math.min(n - 1, Math.floor(v)))
  const a = j * (n + 1) + i, b = a + n + 1
  const grid = geometry.attributes.position
  const f = u - i, g = v - j
  return position.y + (f + g <= 1
    ? grid.getZ(a) * (1 - f - g) + grid.getZ(a + 1) * f + grid.getZ(b) * g
    : grid.getZ(b + 1) * (f + g - 1) + grid.getZ(a + 1) * (1 - g) + grid.getZ(b) * (1 - f))
}

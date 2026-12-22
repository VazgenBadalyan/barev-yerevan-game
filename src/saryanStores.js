import { band, iron, ledge, row, sides } from './amiryanStone.js'

// The aerial view establishes the gabled roof at 29/3. The height, pale
// stone, service doors and clerestories underneath it are estimates.
export const yardStoreId = 1042654427
const zinc = 0x999e9b,
  lead = 0x575857,
  stone = 0xa78574
function louvre(f, x, y, z, w) {
  band(f, x, y, z, w, 0.284, iron)
  for (let i = -2; i <= 2; i++) band(f, x, y + i * 0.051, z + 0.009, w - 0.05, 0.022, lead)
}
export function storeWall(b, k, f, w, h, g) {
  const end = k === 0 || k === 2
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.11, h, 0.032, w, stone, 0)
  f.panel(0, -0.057, 0.642, 0.053, w, 0x665951, 22)
  ledge(f, 0, 0.672, 0.122, w, 0.081, 0.088, 0x948472)
  ledge(f, 0, h - 0.228, 0.204, w, 0.228, 0.18, lead)
  ledge(f, 0, h - 0.069, 0.235, w, 0.103, 0.21, zinc)
  if (end) {
    const u = k === 2 ? -0.84 : 1.36
    ledge(f, u, 1.36, 0.149, 2.52, 2.754, 0.126, iron)
    for (const s of sides) {
      const x = u + s * 0.59
      band(f, x, 1.33, 0.179, 1.157, 2.587, k === 2 ? 0x496565 : 0x626964)
      louvre(f, x, 2.256, 0.201, 0.81)
      band(f, u + s * 0.096, 1.188, 0.205, 0.051, 0.284, zinc)
      for (const y of [0.37, 1.77]) band(f, u + s * 1.147, y, 0.213, 0.085, 0.211, iron)
    }
    ledge(f, u, 2.828, 0.635, 2.97, 0.108, 0.602, lead)
    ledge(f, u, 2.894, 0.639, 3, 0.045, 0.604, zinc)
    louvre(f, 0, 3.378, 0.086, 1.404)
  } else {
    row(4, w - 1.437, (x, i) => {
      ledge(f, x, 2.49, 0.087, 1.72, 0.91, 0.05, iron)
      f.panel(x, 2.102, 2.867, 0.104, 1.59, 0x7a8382, 8 + (i % 2))
      for (const s of sides) band(f, x + s * 0.267, 2.482, 0.126, 0.041, 0.777, zinc)
      ledge(f, x, 2.041, 0.222, 1.82, 0.072, 0.195, zinc)
    })
    for (const s of sides) {
      const x = s * (w / 2 - 0.346)
      ledge(f, x, (h - 0.14) / 2, 0.177, 0.122, h - 0.34, 0.121, zinc)
      for (const y of [0.494, 2.984]) band(f, x, y, 0.193, 0.171, 0.066, lead)
    }
  }
}

// The two-car garage at 33/5 has one pair of double doors facing
// the yard. Two different finishes help distinguish the two bays.
export function garageDoors(f, w, g) {
  row(2, w, (x, i) => {
    const d = g(x),
      half = w / 4 - 0.204
    ledge(f, x, d + 1.278, 0.122, w / 2 - 0.113, 2.581, 0.102, iron)
    for (const s of sides) {
      const u = x + (s * half) / 2
      band(f, u, d + 1.237, 0.157, half - 0.028, 2.446, i ? 0x546961 : 0x885443)
      row(9, half - 0.11, (t) => band(f, t, d + 1.243, 0.166, 0.023, 2.37, i ? 0x465853 : 0x734634), u)
      louvre(f, u, d + 2.104, 0.182, 0.596)
      for (const y of [0.313, 1.809]) ledge(f, x + s * (half - 0.08), d + y, 0.229, 0.27, 0.091, 0.091, lead)
      band(f, x + s * 0.073, d + 1.203, 0.208, 0.044, 0.196, zinc)
    }
    ledge(f, x, d + 1.065, 0.224, 0.412, 0.083, 0.068, iron)
    band(f, x + 0.046, d + 1.019, 0.239, 0.101, 0.106, 0xb3915a)
    ledge(f, x, d + 0.058, 0.241, half * 2, 0.082, 0.21, lead)
  })
}

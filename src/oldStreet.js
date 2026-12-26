// Lamp posts of the old town, instanced with the street furniture.

export function lanterns(boxes, x, z, angle) {
  const iron = 0x282926,
    gold = 0xba9457,
    glass = 0xffebbf
  const dx = Math.cos(angle),
    dz = -Math.sin(angle)
  const put = (u, y, w, h, d, colour, roll = 0) =>
    boxes.push([x + dx * u, y, z + dz * u, w, h, d, angle, colour, roll])
  for (const [y, w, h] of [
    [0.1, 0.51, 0.2],
    [0.26, 0.392, 0.12],
    [0.74, 0.281, 0.91],
    [1.178, 0.33, 0.109],
    [2.86, 0.135, 3.4],
    [3.61, 0.212, 0.091],
    [4.38, 0.231, 0.154],
    [4.76, 0.096, 0.75],
  ])
    put(0, y, w, h, w, iron)
  for (const y of [1.29, 3.663, 4.495]) put(0, y, 0.174, 0.057, 0.174, gold)
  for (const side of [-1, 1]) {
    put(side * 0.342, 4.004, 0.961, 0.072, 0.082, iron, side * 0.781)
    put(side * 0.392, 4.331, 0.913, 0.069, 0.079, iron)
  }
  for (const u of [-0.78, 0, 0.78]) {
    const base = u === 0 ? 4.966 : 4.44
    put(u, base - 0.058, 0.122, 0.239, 0.116, iron)
    put(u, base + 0.07, 0.351, 0.082, 0.346, iron)
    put(u, base + 0.376, 0.326, 0.555, 0.326, glass)
    for (const side of [-1, 1]) put(u + side * 0.168, base + 0.372, 0.031, 0.569, 0.345, iron)
    put(u, base + 0.668, 0.464, 0.069, 0.464, iron)
    put(u, base + 0.749, 0.297, 0.124, 0.297, iron)
    put(u, base + 0.894, 0.081, 0.227, 0.081, iron)
    put(u, base + 1, 0.101, 0.087, 0.101, gold)
  }
}

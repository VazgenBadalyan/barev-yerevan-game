// Abovyan 34A to the lane beside the Young Spectator Theatre. Only the walls
// listed in ABOVYAN.md count as photographed. Other elevations follow
// surveyed openings and storeys, with inferred finishes and bay spacing.
import { band, ledge, row, sides, iron, casement, linen } from './amiryanStone.js'
import { wall, topRail } from './assemblyFronts.js'
import { washing, pipe, rails } from './sayatCourts.js'
import { ac, dish } from './amiryanWest.js'
import { restaurantWall, shopStrip } from './bakeryFronts.js'
import { bakeryRow, restaurant } from './moskovyanLane.js'

const cream = 0xd8b791,
  oak = 0x805533,
  charcoal = 0x514944,
  stone = 0x906757,
  lead = 0x818783

// The back of the three arches at No. 11 has a very different street level.
// A short brick-red hood projects over the basement windows.
function theatreNeighbour(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xbc8770, 27.13)
  f.panel(0, -0.16, 3.287, 0.067, w, 0x926e60, 27.25)
  ledge(f, 0, 3.332, 0.196, w, 0.145, 0.197, cream)
  ledge(f, 0, h - 0.33, 0.435, w, 0.175, 0.441, stone)
  const n = k === 1 ? 9 : 6
  row(n, w - 1.015, (u, i) => {
    for (let j = 0; j < 3; j++) {
      const y = j * 3.133 + 4.201
      casement(f, u, y, 1.465, j === 2 ? 1.61 : 1.894, 0.153, i + j, i % 4 === 1 ? oak : linen)
    }
    if (k === 1 && i === 0) {
      ledge(f, u, 1.326, 0.233, 2.064, 2.657, 0.174, 0x2b5440)
      band(f, u, 1.31, 0.267, 0.043, 2.608, charcoal)
      return
    }
    const high = k === 1 && i > 4
    const lo = high ? 1.98 : 0.704
    casement(f, u, lo, 1.892, 2.728 - lo, 0.149, i, lead)
    rails(f, u, lo, 1.888, 2.714 - lo, 0.21, iron)
  })
  if (k === 1) {
    const x = 6.147
    f.panel(x, 0.021, 1.49, 0.125, 6.93, 0x53433a, 21)
    row(4, 6.563, (u, i) => casement(f, u, 0.157, 1.386, 1.091, 0.199, i, oak), x)
    f.quad(
      [
        [x - 3.54, 1.902, 0.125],
        [x - 3.54, 1.435, 1.03],
        [x + 3.54, 1.435, 1.03],
        [x + 3.54, 1.902, 0.125],
      ],
      21,
      0xa14b32,
    )
    for (let j = 0; j < 5; j++)
      ledge(f, x, 1.418 + j * 0.095, 1.034 - j * 0.181, 7.141, 0.056, 0.179, 0xc06b3f)
    pipe(f, -1.968, h - 0.318)
    ac(f, -5.369, 7.237)
  } else {
    pipe(f, 1.674, h - 0.337)
    ac(f, -3.062, 7.221)
    ac(f, 2.643, 10.324)
  }
}

// Six levels along 34A. Each of the four stairs has its own glazed strip.
// Keep the opening at the back in the same place as the mapped door.
function bakeryFlats(b, k, f, w, h, g, busy) {
  wall(f, w, h, g, 0xae8069, 27.11)
  f.panel(0, -0.287, 1.798, 0.063, w, 0x866554, 27.305)
  ledge(f, 0, 1.824, 0.134, w, 0.098, 0.138, stone)
  ledge(f, 0, h - 0.216, 0.519, w + 0.14, 0.168, 0.519, cream)
  const stairs = b.profile.entrances.filter((e) => e.edge === k)
  const pitch = (h - 0.32) / 6
  if (k === 0 || k === 2) {
    f.panel(w * 0.194, 1.936, h - 0.32, 0.081, w * 0.328, 0x9b6f5c, 27.27)
    for (let j = 0; j < 6; j++) {
      casement(f, -w * 0.244, 0.68 + j * pitch, 1.73, 1.469, 0.154, j, j % 2 ? linen : oak)
      if (j === 2 || j === 5) ac(f, -w * 0.154, 0.531 + j * pitch)
    }
    pipe(f, w * 0.341, h - 0.29)
    dish(f, -w * 0.319, 9.206, 0.441)
    // The narrow end panel of 34A has a run of ventilated service grilles.
    const core = w * 0.194
    for (const j of [1, 3, 5]) {
      const y = j * pitch + 1.066
      band(f, core, y, 0.14, 0.94, 0.48, charcoal)
      for (let l = -2; l <= 2; l++) band(f, core, y + l * 0.086, 0.158, 0.891, 0.031, lead)
    }
    return
  }
  for (const { offset: x } of stairs) {
    f.panel(x, 2.691, h - 0.265, 0.131, 2.243, 0x966245, 27.34)
    ledge(f, x, 2.623, 0.792, 2.611, 0.155, 0.801, lead)
    for (let j = 1; j < 6; j++) casement(f, x, j * pitch + 0.424, 1.29, 1.448, 0.17, j, lead)
    pipe(f, x - 1.069, h - 0.268)
  }
  const runs = [-w / 2, ...stairs.map((e) => e.offset).sort((a, b) => a - b), w / 2]
  for (let r = 1; r < runs.length; r++) {
    const start = runs[r - 1] + (r === 1 ? 0.413 : 1.29),
      end = runs[r] - (r === runs.length - 1 ? 0.413 : 1.28)
    const n = Math.max(1, Math.round((end - start) / 3.626)),
      cw = (end - start) / n
    row(
      n,
      end - start,
      (x, i) => {
        const bay = i + 3 * r
        for (let j = 0; j < 6; j++) {
          if (j === 0 && busy(x, cw * 0.418)) continue
          const y = j * pitch,
            seed = bay * 7 + j
          if (!j || bay % 3 === 0) {
            casement(f, x, y + 0.627, cw * 0.537, 1.51, 0.179, seed, seed % 4 ? linen : oak)
            if (!j && bay % 2) rails(f, x, y + 0.574, cw * 0.57, 1.626, 0.268, charcoal)
            if (j > 0 && seed % 5 === 2) ac(f, x + cw * 0.343, y + 0.412)
          } else {
            const d = k === 1 ? 0.844 : 0.726
            ledge(f, x, y, d, cw * 0.921, 0.149, d, cream)
            if (seed % 7 === 1 || seed % 11 === 2) {
              casement(f, x, y + 0.156, cw * 0.535, 2.05, 0.151, seed, oak)
              topRail(f, x, y + 0.066, d - 0.058, cw * 0.847, iron)
              if (j === 2 && bay % 2 === 0) washing(f, x, y + 1.994, cw * 0.836, d + 0.114)
            } else {
              const tint = [0x95644b, 0xb88e72, 0xc8b6a1, 0xae9281, 0xa47456][seed % 5]
              ledge(f, x, y + pitch * 0.492, d - 0.099, cw * 0.873, pitch - 0.084, d - 0.087, tint, 27.08)
              const rail = seed % 4 === 1 ? oak : linen
              casement(f, x, y + 0.69, cw * 0.783, 1.582, d - 0.061, seed, rail)
              for (const s of sides) band(f, x + s * cw * 0.227, y + 1.47, d, 0.039, 1.507, rail)
              if (seed % 13 === 1) ac(f, x - 0.567, y + 0.298, d + 0.344)
            }
          }
        }
      },
      (start + end) / 2,
    )
  }
}

// Nine is mapped at three and a half floors. Place the low lights in
// the exposed basement and respect the two doors facing the lane.
function nine(b, k, f, w, h, g, busy) {
  wall(f, w, h, g, 0xbe9571, 27.23)
  f.panel(0, -0.194, 1.458, 0.084, w, 0x89634d, 27.31)
  for (const t of [1.485, 4.78, 11.732]) ledge(f, 0, t, 0.204, w, 0.137, 0.204, cream)
  row(Math.max(1, Math.round(w / 3.364)), w - 0.7, (x, i) => {
    const door = busy(x, 1.017)
    if (!door) casement(f, x, 0.223, 1.401, 0.719, 0.145, i, lead)
    for (let j = 0; j < 3; j++) {
      if (door && j === 0) continue
      const y = 2.273 + j * 3.276
      if (k === 0 && j > 0 && (i === 2 || i === 6)) {
        casement(f, x, y - 0.591, 1.727, 2.47, 0.15, i, oak)
        ledge(f, x, y - 0.717, 0.82, 2.54, 0.181, 0.822, cream)
        topRail(f, x, y - 0.674, 0.781, 2.367)
      } else casement(f, x, y, 1.578, 1.992, 0.145, i + j, i % 3 ? linen : lead)
    }
  })
  if (k === 0) {
    for (const { offset: x } of b.profile.entrances) ledge(f, x, 2.751, 0.788, 2.287, 0.166, 0.79, stone)
    pipe(f, -w * 0.458, h - 0.103)
    ac(f, 2.384, 8.257)
  }
}
function five(b, k, f, w, h, g, busy) {
  wall(f, w, h, g, 0xc49378, 27.16)
  ledge(f, 0, 0.544, 0.159, w, 0.801, 0.173, stone, 27.11)
  if (k === 4) {
    f.panel(0, 0.23, h - 0.277, 0.094, 5.673, 0xb0806a, 27.21)
    for (const s of sides) ledge(f, s * 2.743, h * 0.468, 0.268, 0.538, h * 0.93, 0.277, cream)
    ledge(f, 0, 1.337, 0.189, 2.192, 2.67, 0.181, oak)
    for (const s of sides) casement(f, s * 0.49, 0.618, 0.821, 1.854, 0.231, 3, oak)
    ledge(f, 0, 2.888, 0.884, 4.148, 0.223, 0.883, cream)
    for (const s of sides) {
      const x = s * 1.634
      ledge(f, x, 2.647, 0.648, 0.228, 0.259, 0.627, stone)
      ledge(f, x, 2.428, 0.398, 0.191, 0.202, 0.358, cream)
      ledge(f, x, 1.86, 0.237, 0.174, 0.412, 0.187, charcoal)
      band(f, x, 1.872, 0.242, 0.141, 0.266, linen)
    }
    for (let j = 0; j < 2; j++) casement(f, 0, 3.615 + 3.208 * j, 2.339, 2.413, 0.162, 3, linen)
  }
  if (w < 3.644) return
  row(Math.round(w / 3.476), w - 1.087, (x, i) => {
    if (k === 4 && Math.abs(x) < 3.4) return
    for (let j = 0; j < 3; j++) {
      if (!j && busy(x, 0.927)) continue
      casement(f, x, 1.191 + j * 3.118, 1.656, 1.968, 0.141, i + j, i % 3 ? linen : oak)
      if (!j) rails(f, x, 1.131, 1.759, 2.076, 0.218, iron)
    }
  })
  ledge(f, 0, h - 0.439, 0.404, w, 0.23, 0.412, cream)
  if (k === 1 || k === 7) pipe(f, w * 0.438, h - 0.431)
}

export function eastLane({ id }, k) {
  if (id === bakeryRow) return shopStrip
  if (id === restaurant && k !== 2) return restaurantWall
  if (id === 49734487 && (k === 1 || k === 3)) return theatreNeighbour
  if (id === 32805746) return bakeryFlats
  if (id === 137377151 && k !== 4) return nine
  if (id === 133085781) return five
}

import { label, orb, cyl, solid } from './engine.js'
import { sculptor } from './mashtotsMonument.js'
import { figure, granite, plinth } from './sightcentreMonuments.js'

// Khachatur Abovyan on a tall shaft of pale tuff in the middle of the round garden.
function abovyan(f) {
  const [x, z] = f.point ? f.point(0, 0) : [0, 0], yaw = f.yaw || 0
  const tuff = 0xd2b397
  const top = plinth(
    [
      [granite(0x9c958b, 1), 0.28, 3.9, 3.86],
      [granite(tuff, 1), 0.3, 2.9, 2.74],
      [granite(tuff, 1), 0.34, 2.36, 2.12],
      [granite(tuff, 6), 3.96, 2.02, 1.8],
      [granite(tuff, 1), 0.14, 2.2, 1.98],
      [granite(tuff, 0), 0.2, 2.34, 2.12],
    ],
    x, 0, z, yaw,
  )
  f.sign(label('ԽԱՉԱՏՈՒՐ', '#0000', '#5d432f', 6), 0, 3.5, 0.915, 1.44, 0.24)
  f.sign(label('ԱԲՈՎՅԱՆ', '#0000', '#5d432f', 6), 0, 3.2, 0.915, 1.44, 0.24)
  solid(0, 0, 2.81, 2.66, 0, top)
  figure('abovyan', x, top, z, { scale: 2.72, yaw, title: 'ԽԱՉԱՏՈՒՐ ԱԲՈՎՅԱՆ' })
}
export function streetWriter(f, author) {
  if (author) return abovyan(f)
  const stone = 0x68695a,
    patina = 0x4a5044,
    light = 0x847b64
  const { loft, limb, face, finish } = sculptor(stone, patina, light)
  const y = author ? 5.241 : 1.99,
    rock = author ? 0xe2c5a2 : 0x655c52
  const name = author ? 'ԽԱՉԱՏՈՒՐ ԱԲՈՎՅԱՆ' : 'ԱՎԵՏԻՔ ԻՍԱՀԱԿՅԱՆ'
  f.box(rock, 0, -0.106, 0, 3.9, 0.78, 3.86)
  f.box(rock, 0, 0.398, 0, 2.812, 0.279, 2.651)
  f.box(rock, 0, y / 2, 0, 2.137, y, 1.894)
  f.panel(0, 0.546, y - 0.144, 0.956, 2.132, rock, 1)
  f.sign(label(name, '#0000', author ? '#795840' : '#e1cfb3', 9), 0, y - 0.519, 0.98, 1.966, 0.29)
  f.box(rock, 0, y - 0.123, 0, 2.335, 0.274, 2.114)
  f.box(patina, 0, y + 0.032, 0, 1.871, 0.084, 1.664)
  solid(0, 0, 2.81, 2.66, 0, y)
  // Both figures put their weight on the right leg. Abovyan cradles
  // a book in a long coat. Isahakyan stands with his hands behind his back.
  const k = author ? 1.46 : 1,
    pos = (x, h, z) => [k * x, y + h * k, k * z]
  const section = (rows, folds) =>
    loft(
      rows.map(([x, h, z, r, d]) => [...pos(x, h, z), r * k, d * k]),
      folds,
    )
  const arm = (p, q, w) => limb(stone, pos(...p), pos(...q), k * w)
  for (const s of [-1, 1]) {
    const x = 0.223 * s,
      dz = s > 0 ? 0.154 : -0.151
    orb(patina, ...pos(x, 0.136, dz + 0.102), 0.347 * k, 0.253 * k, 0.646 * k, null, 0, 0.18 * s)
    section(
      [
        [x, 0.21, dz, 0.153, 0.211],
        [x, 0.43, dz, 0.182, 0.176],
        [x, 0.819, dz * 0.791, 0.196, 0.201],
        [x, 0.982, dz * 0.84, 0.184, 0.205],
        [x, 1.493, 0, 0.224, 0.262],
        [x, 1.728, 0, 0.218, 0.247],
      ],
      0.049,
    )
    arm([s * 0.384, 2.676, 0], [s * 0.574, 2.098, author ? 0.132 : -0.169], 0.329)
    if (author) {
      arm([s * 0.58, 2.101, 0.121], [s * 0.115, 2.305 + s * 0.209, 0.401], 0.263)
      orb(light, ...pos(s * 0.144, 2.305 + s * 0.209, 0.429), k * 0.243, k * 0.218, k * 0.176)
    } else arm([s * 0.57, 2.143, -0.169], [s * 0.177, 1.923, -0.339], 0.261)
    arm([s * 0.342, 2.767, 0.147], [s * 0.036, 2.285, 0.298], 0.09)
    arm(
      [s * 0.046, 2.176, 0.309],
      [s * (author ? 0.371 : 0.205), author ? 0.518 : 1.427, author ? 0.286 : 0.267],
      0.062,
    )
  }
  section(
    [
      [0, author ? 0.497 : 1.382, -0.046, author ? 0.702 : 0.521, 0.374],
      [0, 1.585, -0.014, 0.479, 0.341],
      [0, 2.047, 0, 0.412, 0.296],
      [0, 2.426, 0, 0.478, 0.313],
      [0, 2.673, 0, 0.522, 0.288],
      [0, 2.788, 0, 0.412, 0.228],
      [0, 2.874, 0, 0.212, 0.201],
      [0, 2.996, 0, 0.176, 0.192],
    ],
    0.046,
  )
  for (let i = 0; i < 4; i++) orb(light, ...pos(0.06, 1.705 + i * 0.179, 0.318), 0.047 * k)
  face(...pos(0, 3.137, 0.05), 0.47 * k, author ? 0.21 : -0.178, author, -0.09)
  if (author) {
    f.box(patina, 0, y + 2.382 * k, 0.375 * k, 0.593 * k, 0.414 * k, 0.128 * k, 0.208)
    f.box(light, 0, y + 2.393 * k, 0.389 * k, 0.558 * k, 0.354 * k, 0.12 * k, 0.208)
  } else {
    cyl(patina, 0, y + 3.358, 0.027, 0.339, 0.045)
    cyl(stone, 0, y + 3.414, 0.026, 0.246, 0.144)
    for (const s of [-1, 1]) {
      const x = s * 4.791
      for (let j = 0; j < 5; j++) f.box(0x79462a, x, 0.45, -1.65 + 0.123 * j, 2.743, 0.076, 0.109)
      for (let j = 0; j < 3; j++) f.box(0x895533, x, 0.612 + j * 0.148, -1.668, 2.743, 0.113, 0.097)
      for (const a of [-1, 1]) f.box(patina, x + a * 1.074, 0.194, -1.382, 0.126, 0.517, 0.681)
      solid(x, -1.385, 2.754, 0.742, 0, 0.894)
    }
  }
  finish(name)
}

// Circular Park. The patinated bronze bust projects beyond the steeply
// cut pale stone. The open hand and folded papers overhang the front.
export function nansenBust(f) {
  const ivory = 0xe5d5c4,
    bronze = 0x476765,
    shade = 0x2e4747,
    lit = 0x698682
  const { loft, limb, face, finish } = sculptor(bronze, shade, lit)
  f.box(0x9c9485, 0, 0.032, 0, 2.394, 0.125, 1.106)
  const corners = [
    [-1.11, 0.088],
    [1.084, 0.088],
    [0.91, 2.72],
    [0.026, 2.29],
  ]
  const point = (i, z) => [corners[i][0], corners[i][1], z]
  for (const z of [-0.379, 0.379])
    f.quad(
      (z < 0 ? [3, 2, 1, 0] : [0, 1, 2, 3]).map((i) => point(i, z)),
      21,
      ivory,
    )
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    f.quad([point(i, -0.379), point(j, -0.379), point(j, 0.379), point(i, 0.379)], 21, ivory)
  }
  f.sign(label('ՖՐԻՏՅՈՖ', '#0000', '#604e44', 4), 0.321, 0.968, 0.402, 0.921, 0.245)
  f.sign(label('ՆԱՆՍԵՆ', '#0000', '#604e44', 4), 0.321, 0.724, 0.403, 0.912, 0.233)
  loft(
    [
      [0.397, 2.12, 0.127, 0.29, 0.272],
      [0.405, 2.351, 0.056, 0.489, 0.387],
      [0.421, 2.601, 0.026, 0.62, 0.394],
      [0.435, 2.796, 0.029, 0.581, 0.372],
      [0.429, 2.892, 0.011, 0.352, 0.262],
      [0.452, 3.105, 0.098, 0.164, 0.188],
    ],
    0.057,
  )
  face(0.423, 3.247, 0.203, 0.623, -0.214, false, 0.226)
  limb(shade, [0.076, 2.857, 0.227], [0.387, 2.415, 0.464], 0.116)
  limb(lit, [0.807, 2.811, 0.254], [0.521, 2.556, 0.471], 0.132)
  limb(bronze, [-0.039, 2.711, 0.128], [-0.389, 2.157, 0.41], 0.339, 0.377)
  limb(bronze, [-0.371, 2.17, 0.417], [-0.661, 1.844, 0.571], 0.263, 0.29)
  orb(lit, -0.705, 1.785, 0.611, 0.288, 0.318, 0.122, null, 0.147, 0.1, -0.642)
  for (let j = 0; j < 4; j++) {
    const x = -0.793 + j * 0.066
    limb(bronze, [x, 1.714, 0.627], [x - 0.142, 1.59 - Math.sin(j) * 0.042, 0.683], 0.051)
  }
  limb(lit, [-0.811, 1.821, 0.622], [-0.981, 1.782, 0.636], 0.073)
  limb(bronze, [0.913, 2.671, 0.064], [1.272, 2.321, 0.316], 0.31)
  limb(bronze, [1.265, 2.316, 0.323], [0.869, 2.297, 0.541], 0.232)
  orb(lit, 0.779, 2.29, 0.524, 0.281, 0.169, 0.126)
  f.box(shade, 0.449, 2.142, 0.506, 0.268, 0.44, 0.064, -0.26)
  f.box(lit, 0.452, 2.159, 0.552, 0.216, 0.373, 0.04, -0.264)
  finish('Ֆրիտյոֆ Նանսեն')
  for (let i = 0; i < 21; i++) {
    const a = (i * 2 * Math.PI) / 21
    orb(
      i % 2 ? 0x537631 : 0x718634,
      1.46 * Math.cos(a),
      0.186,
      0.871 * Math.sin(a),
      0.616,
      0.414 + 0.1 * Math.cos(6 * a),
      0.527,
    )
  }
}

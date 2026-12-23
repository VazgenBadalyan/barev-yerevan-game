import * as T from 'three'
import { resident } from './residents.js'
import { hill } from './sites.js'
import { PI, box, mat, orb, cyl, solid } from './engine.js'

// Roof spans follow the straight portions of the five mapped blocks.
// The triangular gables stop short of the return wings at Isahakyan.
export function roofRidges() {
  for (const [x, z, w, l, h, c, angle] of [
    [-59.8, 116.17, 15.55, 27.92, 13.81, 0x965347, PI / 2 + 0.082],
    [-52.55, 83.11, 14.69, 13.3, 13.81, 0xa45640, PI / 2 + 0.054],
    [56.15, 117.59, 15.51, 25.84, 17.12, 0x985849, PI / 2 - 0.056],
    [-36.7, 20, 15.9, 30.6, 20.77, 0x946458, 0.012],
    [-37.37, 62.64, 17.73, 53.9, 13.81, 0xa45640, -0.004],
    [-37.6, 136.6, 16.8, 61.2, 13.81, 0x884539, 0.026],
    [39.11, 36.76, 16.33, 97.7, 17.62, 0xa85951, -0.013],
    [36.07, 137.5, 13.58, 59.75, 17.12, 0x9e514b, 0.003],
  ]) {
    const slope = 0.148
    const at = (m, u, y, v, width, height, depth, roll = 0) => {
      box(
        m,
        x + u * Math.cos(angle) + v * Math.sin(angle),
        h + y,
        z + v * Math.cos(angle) - u * Math.sin(angle),
        width,
        height,
        depth,
        null,
        0,
        angle,
        roll,
      )
    }
    for (const k of [-1, 1]) {
      at(c, (k * w) / 4, (slope * w) / 4, 0, w * 0.518, 0.217, l, -k * slope)
      at(0x69554b, k * w * 0.509, 0.021, 0, 0.135, 0.319, l)
      for (let s = 0; s < 11; s++) {
        const q = w * (1 - s / 11)
        at(0xad826a, 0, (w * slope * (s + 0.45)) / 22, k * (l / 2 - 0.16), q, (w * slope) / 22 + 0.018, 0.255)
      }
      for (let j = 0; j < l - 2; j += 1.36)
        at(
          0x675650,
          (k * w) / 4,
          (slope * w) / 4 + 0.102,
          j - l * 0.5 + 1,
          w * 0.513,
          0.041,
          0.062,
          -k * slope,
        )
    }
    // Dormers break the long folded red roof on the fountain side.
    if (x === 39.11) {
      for (const j of [-34, -27, -24, -17, -8, -4, 7, 10]) {
        at(0x8b6558, -4.94, 0.778, j, 2.27, 0.846, 1.302)
        at(0x473d39, -6.092, 0.828, j, 0.088, 0.692, 1.084)
        for (const k of [-1, 1]) at(0x929693, -6.135, 0.82, j + 0.238 * k, 0.05, 0.56, 0.416)
        at(0xbf7260, -4.962, 1.25, j, 2.616, 0.141, 1.508)
      }
    }
    at(0x5c5149, 0, slope * w * 0.5 + 0.119, 0, 0.262, 0.136, l + 0.16)
    for (let j = 0; j < l - 3; j += 9.87) {
      const v = j - l * 0.5 + 3
      at(0x856957, 1.42, 1.166, v, 1.06, 2.332, 0.866)
      at(0xd1ae90, 1.42, 2.402, v, 1.193, 0.161, 0.965)
      at(0x5e564e, 1.42, 2.54, v, 0.672, 0.167, 0.527)
    }
  }
}
export function charlesDoor(f) {
  const trim = 0x4d2921
  for (const k of [-1, 1]) {
    f.box(trim, k * 0.874, 1.455, 0.416, 0.168, 2.851, 0.278)
    f.box(trim, k * 1.795, 3.144, 0.287, 1.043, 0.117, 0.224)
    f.box(0x724231, k * 0.504, 3.11, 0.66, 1.155, 0.175, 0.984, -k * 0.281)
    f.box(0x47271c, k * 0.529, 3.122, 1.18, 1.327, 0.119, 0.116, -k * 0.281)
    for (let i = 0; i < 5; i++) {
      f.box(0x2f211e, k * (0.162 + 0.136 * i), 1.469, 0.299, 0.029, 2.331, 0.062)
      for (let row = 0; row < 3; row++)
        f.box(
          0xc29763,
          k * (0.166 + 0.136 * i),
          0.715 + row * 0.67 + 0.114 * Math.cos(i * 1.55),
          0.344,
          0.059,
          0.065,
          0.046,
        )
    }
    const [x, z] = f.point(k * 1.315, 0.51)
    cyl(0x713b25, x, 0.338, z, 0.299, 0.669)
    cyl(trim, x, 0.631, z, 0.347, 0.154)
    for (let j = 0; j < 7; j++) {
      orb(j % 2 ? 0x3b562b : 0x4c621e, x, 0.751 + 0.133 * j, z, 0.656 - 0.071 * j, 0.451, 0.646 - 0.067 * j)
    }
    solid(x, z, 0.621, 0.621, 0, 1.432)
  }
  for (let j = -4; j <= 4; j++) {
    const [x, z] = f.point(j * 0.154, 0.76)
    orb(j % 3 ? 0xbe1c1a : 0xf3af5b, x, 2.869 + 0.124 * Math.cos(j * 2.6), z, 0.148, 0.185, 0.147)
  }
}

// Guests are registered by the furniture builder, so moving a table also
// moves its two sitters. Instantiate the small cast on the first approach.
export function cafeGuests(site = hill) {
  const seats = []
  function table(f, u, d) {
    for (const k of [-1, 1]) {
      const [x, z] = f.point(u + k * 0.705, d)
      const [a, b] = f.point(u, d)
      seats.push({ angle: Math.atan2(a - x, b - z), p: site ? site.world(x, z) : { x, z }, k })
    }
  }
  function update(p, t) {
    for (let i = 0; i < seats.length; i++) {
      const s = seats[i]
      const dist = Math.hypot(p.x - s.p.x, p.z - s.p.z)
      if (dist > 55 || dist < 0.64) {
        if (s.guest) s.guest.group.visible = false
        continue
      }
      if (!s.guest) {
        const model = [3, 2, 5, 4, 6, 7][i % 6]
        const guest = resident(model, () => new T.Object3D(), model, {
          serial: i,
          shirt: [0x809cba, 0xf6ce95, 0x762e35, 0x42645d, 0xf2dfbc, 0x476ca3][i % 6],
        }, true)
        s.guest = guest
        guest.group.position.set(s.p.x, 0.012, s.p.z)
        guest.group.rotation.y = s.angle - (site?.angle ?? 0)
        guest.root.position.y = 0.764
      }
      const { group, bones, expression } = s.guest
      group.visible = true
      const clock = t + i * 1.652,
        turn = Math.sin(t * 0.894 + Math.floor(i / 2) * 2.39) * s.k
      const talk = Math.max(0, turn)
      expression.x = Math.pow(Math.max(0, Math.cos(clock * 1.72)), 254)
      expression.y = talk * (0.36 + 0.36 * Math.cos(t * 18.11))
      bones.Spine.rotation.x = 0.102 + 0.044 * Math.cos(clock * 1.306)
      bones.Head.rotation.set(
        0.031 + Math.cos(t * 4.106) * 0.06 * (1 - talk),
        0.142 * Math.cos(clock),
        0.066 * turn,
      )
      for (const side of ['R', 'L']) {
        const k = side === 'R' ? -1 : 1
        bones['UpperLeg_' + side].rotation.set(-1.555, 0.007, k * 0.135)
        bones['LowerLeg_' + side].rotation.x = 1.652
        bones['UpperArm_' + side].rotation.set(-0.206 - talk * 0.267, 0, k * 0.054)
        bones['LowerArm_' + side].rotation.set(-1.01 - talk * (side === 'R' ? 0.871 : 0.284), 0, -k * 0.22)
      }
    }
  }
  return { table, update }
}

import { resident } from './residents.js'
import * as T from 'three'
import { box, cyl, flush, scene, shade, decal, label, std, PI } from './engine.js'
import { track, trackLength, whistles, consist, stops, fittings } from './railwayPlan.js'
import { carWall } from './carWalls.js'

const crimson = 0xc22f21,
  black = 0x24222a,
  grey = 0x424850,
  rim = 0x969694,
  ivory = 0xffeabe,
  blue = 0x2c556c,
  pair = [-1, 1]
function group(draw) {
  flush()
  const i = scene.children.length
  draw()
  flush()
  const g = new T.Group()
  g.add(...scene.children.slice(i))
  scene.add(g)
  return g
}

function permanentWay() {
  const signal = label('C', '#191a19', '#fff8d5', 1)
  const g = group(() => {
    for (let d = 0; d < trackLength; d += 0.66) {
      const { x, z, yaw } = track(d)
      box(
        Math.floor(d * 9) % 3 ? 0x4a3b31 : 0x58463d,
        x,
        0.063,
        z,
        1.454,
        0.099,
        0.208,
        null,
        0,
        -yaw,
        0,
        false,
      )
      for (const side of pair) {
        const p = track(d, 0.375 * side)
        box(black, p.x, 0.119, p.z, 0.166, 0.026, 0.217, null, 0, -yaw, 0, false)
      }
    }
    for (let d = 0; d < trackLength; d += 1.32) {
      const len = Math.min(1.32, trackLength - d)
      for (const side of pair) {
        const { x, z, yaw } = track(d + len / 2, 0.375 * side)
        box(0x685044, x, 0.161, z, 0.043, 0.101, len + 0.02, null, 0, -yaw, 0, false)
        box(0xb7b1a4, x, 0.215, z, 0.069, 0.03, len + 0.012, null, 0, -yaw, 0, false)
      }
    }
    for (let [i, q] of stops.entries()) {
      const { side, lights } = fittings[i]
      const sign = label(q.hy + '   •   ' + q.name.toUpperCase(), '#18423d', '#fff6d4', 7.28)
      // Short segments let the platform edging follow the curve.
      for (let j = -18; j < 17; j++) {
        let d = q.s + j + 0.5
        for (let [u, w, m, y] of [
          [3, 2.81, 0xae9e8b, 0.04],
          [1.659, 0.213, ivory, 0.059],
          [1.91, 0.077, 0xffce46, 0.062],
        ]) {
          const p = track(d, side * u)
          box(m, p.x, y, p.z, w, 0.047, 1.07, null, 0, -p.yaw, 0, false)
        }
      }
      for (let { j, lamp: p, bench } of lights) {
        cyl(black, p.x, 1.886, p.z, 0.061, 3.789)
        cyl(black, p.x, 0.31, p.z, 0.143, 0.62)
        cyl(0xbf945f, p.x, 0.59, p.z, 0.154, 0.087)
        cyl(black, p.x, 3.797, p.z, 0.179, 0.112)
        cyl(0xffedb1, p.x, 4.067, p.z, 0.128, 0.427)
        cyl(black, p.x, 4.31, p.z, 0.224, 0.09)
        cyl(black, p.x, 4.429, p.z, 0.084, 0.219)
        if (!bench) {
          for (let k of pair)
            decal(
              sign,
              p.x + Math.cos(p.yaw) * 0.11 * k,
              2.642,
              p.z + Math.sin(p.yaw) * 0.11 * k,
              4,
              0.55,
              (k * PI) / 2 - p.yaw,
            )
        } else {
          for (let n = 0; n < 4; n++) {
            const p = track(q.s + j + 1.505, side * (4.086 + 0.136 * n))
            box(0x9f5935, p.x, 0.481, p.z, 0.12, 0.063, 2.171, null, 0, -p.yaw)
            box(
              0x9f5935,
              bench.x + side * 0.252 * Math.cos(bench.yaw),
              0.644 + 0.115 * n,
              bench.z + side * 0.252 * Math.sin(bench.yaw),
              0.064,
              0.097,
              2.171,
              null,
              0,
              -bench.yaw,
            )
          }
          for (let s of pair) {
            const p = track(q.s + j + 1.505 + s * 0.826, side * 4.346)
            box(black, p.x, 0.233, p.z, 0.373, 0.466, 0.077, null, 0, -p.yaw)
          }
        }
      }
    }
    for (let d of whistles)
      for (let sign of pair) {
        const { x, z, yaw } = track(d, sign * 2.34)
        box(ivory, x, 1.19, z, 0.064, 2.38, 0.064)
        box(black, x, 0.316, z, 0.134, 0.632, 0.134)
        box(0xffba34, x, 2.13, z, 0.659, 0.659, 0.097, null, 0, -yaw)
        decal(
          signal,
          x - 0.054 * sign * Math.sin(yaw),
          2.13,
          z + 0.054 * sign * Math.cos(yaw),
          0.553,
          0.553,
          -yaw + (sign === 1 ? 0 : PI),
        )
      }
    for (let d of [0, trackLength]) {
      const { x, z, yaw } = track(d)
      box(crimson, x, 0.819, z, 1.966, 0.309, 0.266, null, 0, -yaw)
      for (let sign of pair) {
        const p = track(d, 0.48 * sign)
        box(black, p.x, 0.415, p.z, 0.162, 0.83, 0.194, null, 0, -yaw)
        box(ivory, p.x, 0.815, p.z, 0.234, 0.322, 0.271, null, 0, -yaw)
      }
    }
  })
  return g
}
function chassis(len) {
  const half = len * 0.5
  shade(0, 0.075, 0, 3.54, len + 1.84)
  box(black, 0, 0.702, 0, 2.04, 0.243, len)
  box(grey, 0, 0.499, 0, 1.12, 0.328, len * 0.363)
  for (let s of pair) {
    const centre = s * (half - 1.348)
    box(grey, 0, 0.536, centre, 1.476, 0.163, 1.898)
    for (let dz of pair) {
      const z = centre + dz * 0.628
      cyl(black, 0, 0.477, z, 0.242, 1.064, 0, 0, PI / 2)
      for (let k of pair) {
        cyl(rim, 0.504 * k, 0.477, z, 0.224, 0.036, 0, 0, PI / 2)
        cyl(grey, 0.53 * k, 0.477, z, 0.18, 0.032, 0, 0, PI / 2)
        box(black, 0.747 * k, 0.532, z, 0.153, 0.24, 0.235)
      }
    }
    box(black, 0, 0.659, s * half, 0.324, 0.173, 0.69)
  }
}
function carriage() {
  const wood = 0xa15a2f
  chassis(6.83)
  box(0x80634d, 0, 0.86, 0, 2.074, 0.102, 6.89)
  box(blue, 0, 2.988, 0, 2.284, 0.103, 7.119)
  box(0x51728b, 0, 3.06, 0, 1.531, 0.075, 7.128)
  for (let s of pair) {
    box(ivory, s * 1.026, 1.247, 0, 0.077, 0.73, 4.801)
    box(crimson, s * 1.077, 1.16, 0, 0.039, 0.507, 4.838)
    box(ivory, s * 1.08, 2.823, 0, 0.074, 0.21, 7.023)
    box(crimson, s * 1.107, 2.773, 0, 0.026, 0.068, 7.049)
    for (let i = -3; i <= 3; i++) box(crimson, 1.038 * s, 1.903, i * 1.12, 0.068, 2.034, 0.068)
    for (let i = -2; i <= 2; i++) box(blue, 0.901 * s, 2.949, 1.444 * i, 0.122, 0.136, 0.081)
    box(crimson, 0, 1.227, 3.344 * s, 2.044, 0.744, 0.089)
    box(ivory, 0, 1.592, 3.354 * s, 2.091, 0.118, 0.123)
    for (let k of pair) {
      box(black, 1.071 * k, 0.577, s * 2.869, 0.282, 0.087, 0.878)
      box(ivory, 1.153 * k, 0.62, s * 2.869, 0.132, 0.023, 0.875)
      box(ivory, 1.022 * k, 1.63, s * 2.869, 0.064, 0.063, 0.992)
    }
  }
  for (let n = 0; n < 6; n++) {
    const z = -2.07 + n * 0.828
    for (let k of pair) box(black, k * 0.688, 1.096, z, 0.069, 0.481, 0.289)
    for (let j = 0; j < 3; j++) {
      box(wood, 0, 1.329, z + j * 0.123, 1.867, 0.062, 0.111)
      box(wood, 0, 1.483 + j * 0.115, z - 0.076, 1.89, 0.108, 0.053)
    }
  }
}
function locomotive() {
  const glass = std(0x223343, { metalness: 0.38, roughness: 0.143 })
  const light = new T.MeshBasicMaterial({ color: 0xffefad, toneMapped: false })
  const plate = label('ТУ2 – 116', '#752821', '#fff4d2', 4.5)
  chassis(9.393)
  box(crimson, 0, 1.538, 0, 2.221, 1.518, 9.338)
  box(crimson, 0, 2.59, 0, 2.181, 0.895, 9.218)
  box(blue, 0, 3.108, 0, 2.278, 0.207, 9.373)
  box(0x456177, 0, 3.251, 0, 1.87, 0.141, 9.063)
  box(grey, 0, 3.342, 0, 1.39, 0.138, 4.338)
  for (let k of pair) {
    box(ivory, k * 1.125, 1.891, 0, 0.047, 0.179, 9.376)
    box(ivory, k * 1.12, 1.119, 0, 0.04, 0.057, 9.394)
    for (let n = -2; n <= 2; n++) {
      const z = n * 1.013
      box(0x892619, k * 1.096, 2.554, z, 0.051, 0.678, 0.831)
      for (let i = 0; i < 9; i++) box(black, k * 1.127, 2.281 + 0.07 * i, z, 0.036, 0.04, 0.736)
      box(0xb13a23, k * 1.124, 1.517, z, 0.038, 0.472, 0.795)
    }
    for (let end of pair) {
      const z = end * 3.981
      box(ivory, k * 1.103, 2.589, z, 0.046, 0.823, 1.16)
      box(glass, k * 1.135, 2.589, z, 0.028, 0.699, 1.044)
      box(grey, k * 1.146, 2.57, z - 0.147, 0.03, 0.795, 0.041)
      box(black, k * 1.116, 2.027, end * 3.002, 0.023, 1.876, 0.733)
      box(crimson, k * 1.132, 2.023, end * 3.002, 0.021, 1.832, 0.688)
      box(glass, k * 1.148, 2.551, end * 3.002, 0.026, 0.641, 0.498)
      for (let n = 0; n < 2; n++) box(grey, k * 1.063, 0.491 + n * 0.202, 3 * end, 0.293, 0.069, 0.717)
      box(rim, k * 1.178, 1.414, end * 2.636, 0.038, 1.22, 0.044)
    }
    // Windscreens and wipers, twin running lights and the cream chevron.
    for (let end of pair) {
      const z = end * 4.625
      box(ivory, k * 0.519, 2.58, z, 0.982, 0.82, 0.052)
      box(glass, k * 0.519, 2.58, z + end * 0.038, 0.873, 0.706, 0.04)
      box(black, k * 0.401, 2.471, z + end * 0.062, 0.025, 0.441, 0.024, null, 0, 0, 0.614)
      box(ivory, k * 0.56, 1.726, end * 4.686, 1.185, 0.18, 0.049, null, 0, 0, k * 0.312)
      box(ivory, k * 0.56, 1.442, end * 4.686, 1.179, 0.062, 0.047, null, 0, 0, k * 0.312)
      cyl(black, k * 0.858, 1.246, end * 4.699, 0.157, 0.14, PI / 2)
      cyl(light, k * 0.858, 1.246, end * 4.786, 0.104, 0.041, PI / 2)
      cyl(black, k * 0.713, 0.794, end * 4.746, 0.165, 0.242, PI / 2)
    }
    box(crimson, 0, 0.72, k * 4.684, 2.322, 0.372, 0.154)
    box(black, 0, 0.432, k * 4.677, 1.947, 0.228, 0.112)
    decal(plate, 0, 1.13, k * 4.73, 0.898, 0.209, k > 0 ? 0 : PI)
    cyl(blue, 0, 3.174, k * 4.578, 0.224, 0.349, PI / 2)
    cyl(light, 0, 3.174, k * 4.76, 0.162, 0.032, PI / 2)
  }
}
function riders(cars) {
  // Rows zero to five face the engine. Keep the centre aisle clear for the camera.
  const seats = [
    [0, 1, 1, 3, 11, 0xb58b58],
    [0, 3, -1, 2, 3, 0xffffff],
    [0, 4, 1, 4, 13, 0x819390],
    [1, 1, -1, 7, 7, 0xe7c3aa],
    [1, 4, -1, 6, 8, 0xaccad3],
    [1, 5, 1, 2, 6, 0x952934],
    [2, 0, 1, 4, 12, 0xd9d8d3],
    [2, 2, 1, 7, 2, 0xe99e4a],
    [2, 2, -1, 3, 14, 0x8997a5],
    [2, 5, -1, 2, 1, 0x8ac2bf],
  ]
  const passengers = seats.map(([car, row, side, model, tile, shirt], serial) => {
    const r = resident(0, () => new T.Object3D(), model, { tile, serial, shirt })
    cars[car][0].add(r.group)
    r.pos.set(0.574 * side, 0.912, -1.935 + 0.828 * row)
    return { r, side, serial }
  })
  let clock = 0
  return (dt) => {
    clock += dt
    for (const { r, side, serial } of passengers) {
      const time = clock + serial * 2.137
      r.move(dt, 0)
      const b = r.bones
      r.root.position.y = 0.607 / r.group.scale.y
      b.Chest.rotation.x = 0.048 + 0.018 * Math.sin(time * 1.74)
      b.Head.rotation.y += side * (0.127 + 0.403 * Math.sin(time * 0.76))
      for (let sign of pair) {
        const limb = sign < 0 ? 'R' : 'L'
        b['UpperLeg_' + limb].rotation.set(-1.51, -0.116 * sign, 0, 'YXZ')
        b['LowerLeg_' + limb].rotation.x = 1.48
        b['Foot_' + limb].rotation.x = -0.033
        b['UpperArm_' + limb].rotation.set(-0.233, -0.027 * sign, 0.099 * sign)
        b['LowerArm_' + limb].rotation.set(-1.077, -0.31 * sign, 0, 'YXZ')
      }
    }
  }
}
export const coachWall = (x, z, turn) => ({ x, z, w: 1.16, d: 4.75, c: Math.cos(turn), s: -Math.sin(turn), low: 0.4, top: 3 })
export function heritageTrain() {
  const way = permanentWay()
  const coach = group(carriage)
  const cars = [coach, coach.clone(), coach.clone(), group(locomotive)].map((g, i) => [g, consist[i][0]])
  scene.add(cars[1][0], cars[2][0])
  const animate = riders(cars)
  animate(0)
  // tools/car-walls.js leaves out what drives. It stops a car wherever it is.
  for (const [g] of cars) g.userData.moves = true
  let last
  function place(s) {
    for (let [g, d] of cars) {
      const { x, z, yaw } = track(s + d)
      g.position.set(x, 0, z)
      g.rotation.y = PI - yaw
    }
    if (s !== last) carWall.bring('train', cars.map(([{ position: { x, z }, rotation: { y } }]) => coachWall(x, z, y)))
    last = s
  }
  return {
    place,
    animate,
    show(value) {
      way.visible = value
      for (let [g] of cars) g.visible = value
    },
  }
}

import { dvinHall } from './dvinHall.js'
import * as T from 'three'
import { scene, renderer, std } from './engine.js'
import { diner } from './diners.js'

const tau = 2 * Math.PI
// Keep one set of diners and furniture, built on the first visit to Dvin.
let room
export function feastRoom(tiers) {
  if (!room) room = build()
  room.open(tiers)
  return room
}
function build() {
  const world = new T.Scene(),
    camera = new T.PerspectiveCamera(49, 1, 0.025, 180)
  world.environment = scene.environment
  world.environmentIntensity = 0.33
  const daylight = new T.HemisphereLight(0xfff1d9, 0xc8a190, 1.54)
  const sun = new T.DirectionalLight(0xffedd3, 2.04)
  sun.position.set(-3, 5, 3)
  world.add(daylight, sun)
  const groups = {}
  for (const name of ['base', 'home', 'wedding']) {
    groups[name] = new T.Group()
    world.add(groups[name])
  }
  const cube = new T.BoxGeometry(),
    round = new T.SphereGeometry(0.5, 14, 10),
    disk = new T.CylinderGeometry(0.5, 0.5, 1, 24)
  const batches = new Map(),
    mat = std(0xffffff, { roughness: 0.69 })
  const dummy = new T.Object3D()
  let mode = 'base'
  function part(geo, color, x, y, z, w, h, d, ry = 0, rz = 0, rx = 0) {
    const key = geo.id + mode
    if (!batches.has(key)) batches.set(key, { parent: groups[mode], geo, rows: [] })
    dummy.position.set(x, y, z)
    dummy.scale.set(w, h, d)
    dummy.rotation.set(rx, ry, rz)
    dummy.updateMatrix()
    batches.get(key).rows.push([dummy.matrix.clone(), new T.Color(color)])
  }
  const box = (...p) => part(cube, ...p),
    orb = (...p) => part(round, ...p)
  const plate = (x, z, d, y = 0.812) => {
    part(disk, 0x492923, x, y, z, d * 1.04, 0.014, d * 1.04)
    part(disk, 0xfff3d9, x, y + 0.012, z, d, 0.02, d)
    part(disk, 0x166d77, x, y + 0.022, z, d * 0.927, 0.004, d * 0.927)
    part(disk, 0xfff5df, x, y + 0.025, z, d * 0.86, 0.005, d * 0.86)
  }
  function berry(x, y, z, i) {
    orb([0xb93423, 0x742929, 0xce582b, 0xf3aa37][i % 4], x, y, z, 0.077, 0.073, 0.074)
    orb(0x415728, x, y + 0.038, z, 0.035, 0.01, 0.037)
  }
  function glass(x, z) {
    part(disk, 0xa98562, x, 0.825, z, 0.075, 0.008, 0.075)
    part(disk, 0xdfc7a1, x, 0.869, z, 0.015, 0.082, 0.015)
    orb(0x801d2a, x, 0.942, z, 0.082, 0.109, 0.082)
    part(disk, 0xa74537, x, 0.983, z, 0.069, 0.009, 0.069)
  }
  function bread(x, z) {
    for (let j = 0; j < 5; j++) {
      box(j % 2 ? 0xe8b573 : 0xf4ca88, x, 0.857 + j * 0.018, z, 0.29, 0.019, 0.18, 0.12 * j)
      for (let n = 0; n < 5; n++)
        orb(
          0x945532,
          x + 0.096 * Math.cos(n * 2.67),
          0.868 + j * 0.018,
          z + 0.057 * Math.sin(n * 2.67),
          0.021,
          0.005,
          0.035,
        )
    }
  }
  function flowers(x, y, z) {
    part(disk, 0xb48759, x, y + 0.112, z, 0.114, 0.22, 0.114)
    for (let i = 0; i < 17; i++) {
      const a = i * 2.4,
        r = 0.018 * Math.sqrt(i)
      const u = x + Math.cos(a) * r * 1.7,
        v = z + Math.sin(a) * r * 1.7
      orb(0x49552c, u, y + 0.241, v, 0.069, 0.16, 0.058, 0, Math.cos(a) * 0.42)
      orb(i % 4 ? 0xffefd0 : 0xc45c62, u, y + 0.348 - r, v, 0.081, 0.08, 0.085)
    }
  }
  box(0x775039, 0, -0.062, 1, 12, 0.12, 8)
  box(0x673725, 0, 0.733, 0, 3.88, 0.114, 1.55)
  box(0xfbf0d9, 0, 0.792, 0, 3.89, 0.028, 1.56)
  for (const s of [-1, 1]) {
    box(0xedd7be, s * 1.935, 0.568, 0, 0.029, 0.47, 1.56)
    box(0xe7d9c2, 0, 0.58, s * 0.773, 3.88, 0.44, 0.027)
  }
  for (let i = 0; i < 6; i++) {
    const x = i < 4 ? (i - 1.5) * 0.87 : i === 4 ? -2.04 : 2.04
    const z = i < 4 ? -1.047 : 0
    const dir = i < 4 ? 0 : i === 4 ? Math.PI / 2 : -Math.PI / 2
    const u = x + 0.47 * Math.sin(dir),
      v = z + 0.47 * Math.cos(dir)
    box(0x492a21, x, 0.462, z, 0.49, 0.085, 0.51)
    box(0x643227, x - Math.sin(dir) * 0.23, 0.84, z - Math.cos(dir) * 0.23, 0.51, 0.86, 0.065, dir)
    for (const s of [-1, 1])
      for (const t of [-1, 1]) box(0x392117, x + 0.204 * s, 0.22, z + 0.183 * t, 0.047, 0.48, 0.047)
    plate(u, v, 0.314)
    glass(u + 0.227 * Math.cos(dir), v + 0.178)
    for (const s of [-1, 1])
      box(
        0xb6a898,
        u + s * 0.196 * Math.cos(dir),
        0.821,
        v + s * 0.196 * Math.sin(dir),
        0.017,
        0.009,
        0.21,
        dir,
      )
    mode = 'home'
    if (i % 2)
      for (let j = 0; j < 6; j++)
        part(
          disk,
          0x565322,
          u + ((j % 3) - 1) * 0.055,
          0.856 + Math.floor(j / 3) * 0.044,
          v,
          0.049,
          0.139,
          0.049,
          0,
          0,
          Math.PI / 2,
        )
    else
      for (let j = 0; j < 7; j++)
        berry(u + Math.cos(j * 2.42) * 0.074, 0.858, v + Math.sin(j * 2.42) * 0.066, j)
    mode = 'base'
  }
  const updates = [],
    seats = []
  const guests = [
    [3, 12, 0x243449],
    [1, 5, 0xffeee0],
    [4, 14, 0x312531],
    [0, 2, 0x5b2c55],
    [5, 3, 0x96485b],
    [2, 8, 0x222136],
  ]
  for (const [i, model] of [4, 5, 3, 7, 2, 6].entries()) {
    const side = i > 3
    const position = new T.Vector3(side ? (i === 4 ? -2.04 : 2.04) : (i - 1.5) * 0.87, 0, side ? 0 : -1.047)
    const angle = side ? ((i === 4 ? 1 : -1) * Math.PI) / 2 : 0
    seats.push({ position, angle })
    const [, tile, shirt] = guests[i]
    updates.push(
      diner(
        position.x,
        position.z,
        angle,
        0,
        model,
        tile,
        i,
        ['grill', 'dolma', 'soup', 'salad'][i % 4],
        shirt,
        groups.base,
      ),
    )
  }
  // A hand-stitched runner, fruit dishes and stacks of lavash.
  {
    mode = 'wedding'
    const red = 0xa78550
    box(red, 0, 0.811, 0, 3.83, 0.009, 0.62)
    for (let i = -19; i <= 19; i++)
      for (const sign of [-1, 1]) {
        box(0xf3d1a0, i * 0.095, 0.818, 0.242 * sign, 0.058, 0.004, 0.058, Math.PI * 0.25)
        box(red, i * 0.095, 0.821, 0.242 * sign, 0.033, 0.003, 0.033, Math.PI * 0.25)
      }
  }
  mode = 'base'
  for (const s of [-1, 1]) {
    plate(s * 0.614, 0.033, 0.392)
    bread(s * 0.614, 0.033)
    plate(s * 1.085, 0.071, 0.343)
    for (let i = 0; i < 12; i++)
      berry(
        s * 1.085 + 0.104 * Math.cos(i * 2.4),
        0.872 + 0.044 * (i % 2),
        0.071 + 0.086 * Math.sin(i * 2.4),
        i,
      )
    plate(s * 0.798, 0.553, 0.383)
    for (let i = 0; i < 13; i++) {
      const a = i * 2.39
      orb(
        0x41632e,
        s * 0.798 + 0.097 * Math.cos(a),
        0.854,
        0.553 + 0.097 * Math.sin(a),
        0.102,
        0.056,
        0.046,
        a,
      )
      if (i % 3 === 0) berry(s * 0.798 + 0.08 * Math.cos(a), 0.887, 0.553 + 0.08 * Math.sin(a), i)
    }
  }
  mode = 'home'
  plate(0, 0.56, 0.416)
  for (let j = -1; j <= 1; j++)
    for (let i = -2; i <= 2; i++)
      box(
        i === 1 ? 0xa53818 : j === 1 ? 0x9f502d : 0x763819,
        i * 0.063,
        0.883,
        0.56 + j * 0.084,
        0.068,
        0.069,
        0.085,
        i * 0.41,
      )
  for (let i = 0; i < 3; i++) box(0xd7ab63, 0, 0.849, 0.56 + (i - 1) * 0.084, 0.444, 0.011, 0.011)
  mode = 'wedding'
  for (let i = -1; i <= 1; i++) flowers(i * 0.374, 0.812, 0)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      part(disk, 0xefe7d4, s * 1.42, 0.995, -0.15 + 0.12 * j, 0.04, 0.36, 0.04)
      orb(0xffca65, s * 1.42, 1.203, -0.15 + 0.12 * j, 0.024, 0.068, 0.023)
    }
  }
  for (const { parent, geo, rows } of batches.values()) {
    const mesh = new T.InstancedMesh(geo, mat, rows.length)
    rows.forEach(([matrix, color], i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, color)
    })
    parent.add(mesh)
  }
  let hall
  world.background = new T.Color(0xab8e73)
  daylight.intensity = 1.52
  return {
    open(tiers) {
      hall?.leave()
      guests.forEach(([seat, portrait, shirt], i) => {
        const { position, angle } = seats[seat]
        updates[i].seat(position, angle, portrait, shirt)
      })
      hall ??= dvinHall(groups.wedding, updates)
      hall.open(tiers)
    },
    render(t, dt, story, pulse, walk) {
      for (const update of updates) update(dt, t, -1, false)
      camera.aspect = innerWidth / innerHeight
      hall.render(camera, t, dt, story, pulse, walk)
      camera.updateProjectionMatrix()
      renderer.render(world, camera)
    },
  }
}

import { laneDetails } from './firstLane.js'
import * as T from 'three'
import { frame } from './sites.js'
import { streets } from './streets.js'
import { bench } from './cascade.js'
import { laundry } from './gardenCorners.js'
import { playCorner, border } from './isahakyanCourt.js'
import { mesh, std, PI, box, cyl, orb, mat, shade, label, decal, solid } from './engine.js'
import { elevation } from './elevation.js'
import {
  assemblyEdges,
  registerLobbies,
  westGates,
  assemblyWall,
  proshyanEdges,
  upperLane,
  gardenWalls,
  cornerShop,
  playground,
  gardenLane,
  vineLength,
  vineRun,
  vineRise,
  vineSteps,
  landing,
  gym,
  trees,
  quarter,
} from './hillsidePlan.js'
import { proshyanShops } from './proshyanGrill.js'
import { roomForTree } from './treeSites.js'

const iron = 0x313332,
  brown = 0x4b3830,
  pipe = 0xb5a68a
function level(site, x = 0, z = 0) {
  const p = site.world(x, z)
  return elevation(p.x, p.z) - elevation(site.origin.x, site.origin.z)
}
function gardenWall(site, runs, high) {
  for (const [start, end] of runs) {
    const n = Math.ceil((end - start) / 3.38),
      d = (end - start) / n
    for (let i = 0; i < n; i++) {
      const x = start + (i + 0.5) * d,
        y = level(site, x),
        height = high ? 2.52 : 1.98
      const tint =
        !high && x > -10 && x < 8
          ? 0xcac0aa
          : high
            ? [0xf4b3a0, 0xeab09c, 0xe8ac95][i % 3]
            : [0xd7997a, 0xc2917a, 0xe09777][i % 3]
      box(mat.wall, x, y + height * 0.5 - 0.211, 0, d + 0.012, height + 0.43, 0.494, tint)
      box(0x826655, x, y + 0.194, 0.018, d + 0.01, 0.57, 0.556)
      box(0xab8674, x, y + height - 0.092, 0, d + 0.031, 0.157, 0.613)
      box(0x6b5348, x, y + height + 0.01, 0, d + 0.056, 0.058, 0.691)
      solid(x, 0, d, 0.49, y - 0.29, height + 0.35)
      // Stagger tuff joints and extend the weathered basalt plinth downhill.
      for (let j = 1; j <= 4; j++) {
        const v = y + 0.273 + j * 0.438
        if (v > y + height - 0.12) continue
        box(0x926951, x, v, 0.251, d, 0.012, 0.019)
        for (let k = -1; k <= 1; k++)
          box(0x956f59, x + ((k + (j % 2 ? 0.25 : -0.25)) * d) / 3, v - 0.219, 0.251, 0.013, 0.437, 0.019)
      }
      if (i % 2 === 0) {
        box(mat.wall, x - d * 0.5, y + height * 0.5, 0, 0.528, height + 0.59, 0.619, 0xe9b59d)
        box(0xa67963, x - d * 0.5, y + height + 0.268, 0, 0.695, 0.149, 0.712)
      }
      if (!high) {
        for (let j = 0; j < 11; j++) box(iron, x + ((j - 5) * d) / 11, y + 2.32, 0, 0.038, 0.711, 0.047)
        for (const h of [2.38, 2.552]) box(iron, x, y + h, 0, d, 0.048, 0.063)
      }
    }
  }
}
function gardenGate(site, x, w, paint, number, high = false) {
  const y = level(site, x),
    h = high ? 3.97 : 2.62
  for (const s of [-1, 1]) {
    const u = x + (s * w) / 4,
      v = x + (s * w) / 2
    const side = level(site, u)
    box(paint, u, y + h * 0.5 - 0.11, 0, w / 2 - 0.012, h + 0.22, 0.181)
    for (let j = -6; j <= 6; j++) box(paint, u + j * w * 0.036, y + h * 0.5, 0.103, 0.043, h, 0.059)
    for (const l of [0.1, 0.44, h - 0.113]) box(paint, u, y + l, 0.147, w * 0.5, 0.081, 0.084)
    if (high) {
      cyl(mat.gold, u, y + 1.87, 0.202, 0.589, 0.088, PI / 2)
      cyl(0x7e542d, u, y + 1.87, 0.251, 0.484, 0.031, PI / 2)
      for (let i = 0; i < 8; i++)
        box(mat.gold, u, y + 1.87, 0.276, 0.849, 0.055, 0.027, undefined, 0, 0, (i * PI) / 8)
      cyl(mat.gold, u, y + 1.87, 0.303, 0.233, 0.054, PI / 2)
    } else if (number === '10') {
      const tint = 0xa9babb
      for (const t of [-1, 1]) {
        box(tint, u + t * 0.39, y + 1.317, 0.171, 0.054, 1.655, 0.064)
        box(tint, u + t * 0.218, y + 2.209, 0.171, 0.54, 0.051, 0.063, undefined, 0, 0, -t * 0.224)
        for (let j = 0; j < 4; j++)
          box(0x526e70, u + t * (0.093 + j * 0.089), y + 1.186, 0.144, 0.023, 1.327, 0.051)
      }
      for (let j = 0; j < 14; j++) {
        const a = ((j + 0.5) * PI) / 14
        box(
          tint,
          u + 0.394 * Math.cos(a),
          y + 0.507 - 0.294 * Math.sin(a),
          0.171,
          0.089,
          0.056,
          0.064,
          undefined,
          0,
          0,
          PI / 2 - a,
        )
      }
      box(iron, x + s * 0.077, y + 1.116, 0.203, 0.046, 0.231, 0.073)
    } else {
      const edge = Math.min(0.73, w * 0.275)
      for (const a of [-1, 1])
        box(paint, u, y + 1.53, 0.213, edge, edge, 0.093, undefined, 0, 0, (a * PI) / 4)
      for (const a of [-1, 1])
        box(0xdfbc91, u, y + 1.53, 0.271, 0.062, edge, 0.035, undefined, 0, 0, (a * PI) / 4)
      box(mat.bronze, x + s * 0.105, y + 1.17, 0.21, 0.064, 0.279, 0.089)
    }
    box(mat.wall, v, y + h * 0.5, 0, 0.74, h + 0.729, 0.741, 0xe5a58c)
    box(0x94705d, v, y + h + 0.344, 0, 0.96, 0.17, 0.912)
    solid(u, 0, w / 2 + 0.75, 0.409, side - 0.29, h + 0.59)
  }
  if (number) {
    decal(
      label('ԴԵՄԻՐՃՅԱՆ   ' + number, '#22354d', '#f9edda', 4.58),
      x + w / 2 + 0.645,
      y + 2.194,
      0.416,
      1.918,
      0.419,
    )
    box(0x555350, x + w / 2, y + 1.39, 0.471, 0.37, 0.49, 0.23)
    box(iron, x + w / 2, y + 1.48, 0.594, 0.289, 0.047, 0.046)
  }
}
function westWall() {
  gardenWall(assemblyWall, westGates, true)
  gardenGate(assemblyWall, -8, 10, 0x303331, '', true)
  gardenGate(assemblyWall, 67, 4, 0x28332f, '', true)
  for (let j = 0; j < 32; j++) {
    const x = j * 6.034 - 133
    if (Math.abs(x + 31) < 6 || Math.abs(x - 11) < 5) continue
    const y = level(assemblyWall, x, -1.7)
    orb(j % 2 ? 0x435527 : 0x51602d, x, y + 2.37, -1.7, 6.5, 1.714, 3.241)
    orb(0x597034, x + 0.72, y + 2.78, -1.356, 3.81, 1.52, 2.834)
  }
}
// Narrow paired leaves in pale render. The small house number sits
// beside the entrance and the painted board rests on the lintel.
function pinkGate() {
  const x = -2,
    y = level(upperLane, x),
    w = 2.14
  const pink = 0xbf387f,
    light = 0xf283be,
    shade = 0x93275e
  box(shade, x, y + 1.26, 0, w, 2.74, 0.19)
  solid(x, 0, w, 0.34, y - 0.21, 2.955)
  for (const s of [-1, 1]) {
    const u = x + s * w * 0.25
    box(pink, u, y + 1.234, 0.106, 1.046, 2.613, 0.074)
    box(0xb3a593, x + s * 1.187, y + 1.279, 0, 0.251, 2.774, 0.528)
    for (const h of [0.109, 0.993, 1.168, 2.303, 2.513]) box(light, u, y + h, 0.164, 1.038, 0.044, 0.06)
    for (let j = -5; j <= 5; j++) box(0xce458f, u + 0.092 * j, y + 1.729, 0.16, 0.026, 1.111, 0.024)
    for (const k of [-1, 1])
      for (const t of [-1, 1]) {
        box(
          light,
          u + t * 0.186,
          y + 1.745 + k * 0.117,
          0.195,
          0.472,
          0.049,
          0.043,
          undefined,
          0,
          0,
          -k * t * 0.546,
        )
        box(
          shade,
          u + t * 0.105,
          y + 1.745 + k * 0.068,
          0.213,
          0.276,
          0.056,
          0.047,
          undefined,
          0,
          0,
          -k * t * 0.546,
        )
        box(
          shade,
          u + t * 0.179,
          y + 2.404 + k * 0.036,
          0.177,
          0.309,
          0.04,
          0.047,
          undefined,
          0,
          0,
          -k * t * 0.34,
        )
      }
    cyl(light, u, y + 1.75, 0.23, 0.067, 0.046, PI / 2)
    for (let j = -2; j <= 2; j++)
      box(shade, u + j * 0.185, y + 1.073, 0.201, 0.036, 0.177, 0.05, undefined, 0, 0, -0.562)
    box(iron, x + s * 0.122, y + 1.394, 0.213, 0.052, 0.139, 0.061)
  }
  for (const s of [-1, 1]) {
    const u = x + s * 2.565,
      v = level(upperLane, u)
    box(0xbfb39d, u, v + 1.161, 0.309, 3.009, 3.118, 0.239)
    box(0xc6baa5, u, v + 2.698, 0.32, 3.032, 0.085, 0.303)
    solid(u, 0.25, 3, 0.11, v - 0.174, 2.901)
  }
  box(0x988175, x, y + 2.927, 0.195, 2.855, 1.172, 0.166)
  decal(label('ՄԱՆԿԱԿԱՆ ԿԵՆՏՐՈՆ', '#ae477d', '#fbe196', 3.26), x, y + 3.14, 0.293, 2.78, 0.681)
  for (let i = 0; i < 7; i++)
    cyl(
      [0xe7c767, 0xd78183, 0x82abc4, 0x8dbe74][i % 4],
      x - 0.799 + i * 0.266,
      y + 2.616,
      0.306,
      0.113,
      0.043,
      PI / 2,
    )
  decal(label('ԴԵՄԻՐՃՅԱՆ   8', '#f4eadb', '#542e42', 4.13), x + 1.966, y + 1.968, 0.446, 1.326, 0.3)
  box(0x776e68, x - 1.628, y + 2.06, 0.507, 0.439, 0.448, 0.16)
}
function upperGates() {
  gardenWall(upperLane, gardenWalls, false)
  for (const [x, w, tint, number] of [
    [-24, 2.7, 0x839c9e, '10'],
    [12, 6, 0x8e5234, '6'],
    [55, 6, 0x206464, ''],
  ]) {
    // Gates are at the roadside. The houses are set further back up the hill.
    gardenGate(upperLane, x, w, tint, number)
  }
  pinkGate()
  for (let i = -30; i < 88; i += 3) {
    const y = level(upperLane, i)
    if (i > -7 && i < 4) continue
    box(pipe, i, y + 2.994, 0.52, 3.089, 0.094, 0.095, undefined, 0, 0, 0.042)
    if (i % 9 === 0) cyl(pipe, i, y + 1.527, 0.52, 0.054, 3.001)
  }
}
// Fold the heart-shaped leaves to catch sun between the rafters.
function trellis() {
  const points = [],
    colors = [],
    indices = [],
    tint = new T.Color()
  const palette = [0x59742d, 0x365527, 0x75953e, 0x62792f, 0x48662f]
  for (let i = 0; i < 103; i++) {
    const x = 0.84 + 0.189 * i,
      y = level(gardenLane, x) + 2.69
    for (let j = 0; j < 19; j++) {
      const a = i * 2.31 + j * 2.419,
        r = 0.121 + 0.049 * Math.sin(i * 3 + j * 1.41)
      const z = (j - 9) * 0.165,
        side = Math.sin(a),
        ca = Math.cos(a)
      const X = x + 0.18 * side,
        Y = y + 0.117 * Math.sin(a + j * 3.4) + 0.076 * Math.cos(0.47 * i)
      const base = points.length / 3
      tint.setHex(palette[(i * 3 + j * 7) % 5])
      for (const [u, v, d] of [
        [0, 0, 0],
        [-0.7, -0.41, 0.13],
        [-1, 0.29, 0.34],
        [-0.64, 0.97, 0.18],
        [0, 1.76, -0.12],
        [0.64, 0.97, 0.13],
        [1, 0.29, 0.26],
        [0.7, -0.41, 0.12],
        [0, 0.73, -0.12],
      ]) {
        points.push(X + (side * u + ca * v) * r, Y + (d - 0.54 * v) * r, z + (ca * u - side * v) * r)
        colors.push(tint.r, tint.g, tint.b)
      }
      for (let k = 0; k < 8; k++) indices.push(base + k, base + ((k + 1) % 8), base + 8)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  mesh(g, std(0xffffff, { vertexColors: true, side: T.DoubleSide }))
}
function behindTwenty() {
  trellis()
  const base = elevation(gardenLane.origin.x, gardenLane.origin.z)
  // Use the very same interval ends as foot and tyre collision.
  for (const [j, start] of vineSteps.entries()) {
    const end = vineSteps[j + 1] ?? vineLength,
      mid = (start + end) / 2,
      y = landing(j) - base
    box(mat.floor, mid, y - 0.318, 0, end - start, 0.636, 2.57, 0x90877c)
    box(0xc2b5a8, start + 0.027, y - 0.022, 0, 0.066, 0.043, 2.559)
    box(0x605a52, start - 0.004, y - 0.081, 0, 0.012, 0.039, 2.558)
    for (let u = start + 0.887; u < end - 0.06; u += 0.891) box(0x534b45, u, y + 0.004, 0, 0.014, 0.01, 2.53)
    const width = vineRun,
      rz = Math.atan2(vineRise, width)
    box(
      0x34786c,
      start + width / 2,
      y + 0.914,
      1.14,
      Math.hypot(width, vineRise) + 0.009,
      0.072,
      0.078,
      undefined,
      0,
      0,
      rz,
    )
    if (end - start > width + 0.01)
      box(0x34786c, mid + width / 2, y + 0.914 + vineRise / 2, 1.14, end - start - width, 0.072, 0.078)
    for (let u = start; u < end - 0.17; u += 1.47)
      if (u > start || j === 0 || end - start > 1) cyl(0x316257, u, y + 0.451, 1.14, 0.039, 1.007)
  }
  const count = 13,
    d = vineLength / count
  for (let j = 0; j < count; j++) {
    const x = (j + 0.5) * d,
      y = level(gardenLane, x)
    for (const s of [-1, 1]) {
      const z = s * 1.41
      const wallHeight = s < 0 ? 2.74 : 2.07
      box(
        mat.wall,
        x,
        y + wallHeight * 0.5 - 0.21,
        z,
        d,
        wallHeight + 0.53,
        0.324,
        s > 0 ? 0xaf8374 : 0x99877a,
      )
      box(0x68574f, x, y + wallHeight + 0.068, z, d, 0.124, 0.394)
      for (let k = 0; k < 6; k++) {
        const h = y + 0.162 + k * 0.343,
          v = z - s * 0.168
        box(0x796356, x, h, v, d, 0.012, 0.013)
        for (const side of [-1, 1])
          box(0x86675a, x + (k % 2 ? 0.188 : -0.188) + side * 0.41, h + 0.169, v, 0.015, 0.341, 0.014)
      }
      if (s === 1) {
        for (let u = -3; u <= 3; u++) box(iron, x + (u * d) / 7, y + 2.427, z, 0.026, 0.681, 0.033)
        box(iron, x, y + 2.726, z, d, 0.046, 0.068)
      }
      solid(x, z, d, 0.324, y - 0.37, wallHeight + 0.56)
    }
  }
  box(0x1b534c, 0.2, 1.16, 1.41, 0.697, 2.71, 0.372)
  decal(label('20', '#18574e', '#f0ead7', 1.47), 0.198, 1.77, 1.613, 0.615, 0.404)
  decal(label('20', '#18574e', '#f0ead7', 1.47), -0.17, 1.77, 1.41, 0.36, 0.25, -PI / 2)
  for (let i = 0; i < 11; i++) {
    const x = i * 1.64 + 2.59,
      y = level(gardenLane, x) + 2.646
    box(brown, x, y, 0, 0.078, 0.086, 3.26)
    for (let j = -2; j <= 2; j++) {
      if ((i + j) % 4 === 0) continue
      const z = j * 0.604
      if ((j + i) % 3 === 0) {
        cyl(0x5d4824, x, y - 0.084, z, 0.011, 0.276)
        for (let k = 0; k < 21; k++) {
          const radius = 0.078 * (1 - k / 24)
          orb(
            k % 3 ? 0x442546 : 0x503562,
            x + radius * Math.cos(k * 2.41),
            y - 0.154 - k * 0.011,
            z + radius * Math.sin(k * 2.41),
            0.071,
            0.086,
            0.069,
          )
        }
      }
    }
  }
  for (const z of [-1, 1]) box(iron, 10.8, 3.04, z * 0.98, 18, 0.073, 0.068, undefined, 0, 0, 0.045)
}
function redCounter() {
  const x = -8.91,
    y = level(cornerShop, x, -0.62),
    red = 0x9a211d
  box(mat.wall, x, y + 1.412, -0.244, 11.824, 3.38, 1.237, 0xe6d6bc)
  box(0x674234, x, y + 3.18, 0.238, 12.05, 0.247, 1.987)
  box(red, x + 4.41, y + 1.314, 0.438, 2.828, 2.904, 0.154)
  for (let j = 0; j < 10; j++) box(red, x + 3.172 + j * 0.267, y + 1.324, 0.531, 0.041, 2.79, 0.054)
  for (let i = -2; i <= 2; i++) {
    const u = x - 1.34 + i * 1.552
    const entry = i === 2
    box(entry ? red : 0x7b5c4c, u, y + 1.34 + (entry ? 0 : 0.31), 0.466, 1.49, entry ? 2.751 : 1.729, 0.176)
    box(mat.glass, u, y + 1.35 + (entry ? 0 : 0.303), 0.57, 1.334, entry ? 2.39 : 1.55, 0.064)
    for (let j = 0; j < 4; j++) {
      const h = y + 0.965 + j * 0.358
      for (let k = 0; k < 6; k++)
        cyl(
          [0xa3442c, 0xd4bb78, 0x69934f][(j + i + 9) % 3],
          u - 0.489 + 0.192 * k,
          h + 0.103,
          0.617,
          0.067,
          0.188,
        )
      box(brown, u, h, 0.658, 1.378, 0.051, 0.117)
    }
  }
  const centre = x + 1.762
  decal(label('ԴԵՄԻՐՃՅԱՆ   22', '#972222', '#fff4dc', 5.21), centre, y + 2.62, 0.714, 1.418, 0.247)
  cyl(0x855227, centre, y + 2.967, 0.496, 0.219, 0.106, PI / 2)
  cyl(0xffd194, centre, y + 2.967, 0.56, 0.152, 0.052, PI / 2)
  for (const s of [-1, 1]) box(0x78302a, centre + s * 0.709, y + 1.246, 0.662, 0.089, 2.412, 0.105)
  box(red, x, y + 0.036, 0.747, 11.79, 0.197, 1.036)
  for (const d of [-2.42, -0.26, 1.897]) {
    const u = x - 3.164 + d
    box(0xbda992, u, y + 0.261, 0.847, 1.463, 0.311, 0.413)
    box(0x68513f, u, y + 0.417, 0.841, 1.326, 0.045, 0.346)
    for (let j = 0; j < 4; j++)
      orb([0x415c30, 0x6f803c][j % 2], u - 0.52 + j * 0.34, y + 0.46, 0.857, 0.32, 0.207, 0.248)
  }
  // Cast rosettes and radial bars on the cream pedestrian gate next to 22.
  const door = x - 6.75,
    v = level(cornerShop, door)
  box(0x352b27, door, v + 1.243, 0, 1.826, 2.771, 0.271)
  for (const s of [-1, 1]) {
    const a = door + s * 0.389
    box(0xe4d3b6, a, v + 0.481, 0.183, 0.758, 1.037, 0.066)
    for (const k of [-1, 1]) box(0xe8dbbc, a + k * 0.367, v + 1.059, 0.227, 0.046, 2.237, 0.091)
    for (let k = 0; k < 4; k++) box(0xe0cea5, a - 0.279 + 0.185 * k, v + 1.517, 0.193, 0.024, 1.065, 0.036)
    for (let j = 0; j < 9; j++)
      box(0xf4e8cc, a, v + 0.535, 0.233, 0.341, 0.054, 0.075, undefined, 0, 0, (j * PI) / 9)
    cyl(0xaa966d, a, v + 0.535, 0.283, 0.055, 0.048, PI / 2)
  }
  box(0xe4d3b6, door, v + 2.043, 0.201, 1.621, 0.063, 0.075)
  for (let i = 0; i < 14; i++) {
    const a = ((i + 0.5) * PI) / 14
    box(
      0xf0ddb8,
      door + 0.786 * Math.cos(a),
      v + 2.043 + 0.786 * Math.sin(a),
      0.202,
      0.192,
      0.043,
      0.066,
      undefined,
      0,
      0,
      a + PI / 2,
    )
    if (i % 2 === 0)
      box(
        0xdac399,
        door + 0.39 * Math.cos(a),
        v + 2.043 + 0.39 * Math.sin(a),
        0.202,
        0.78,
        0.028,
        0.052,
        undefined,
        0,
        0,
        a,
      )
  }
  solid(door, 0, 1.8, 0.36, v - 0.21, 2.975)
  solid(x, 0.144, 11.74, 1.84, y - 0.311, 3.627)
}
function roundLobby() {
  // A shallow fan of shop windows sits under the apartment slabs.
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.071,
      x = Math.sin(a) * 20.43,
      z = (Math.cos(a) - 1) * 20.43 + 1.37
    const y = level(gym, x, z)
    box(0x353537, x, y + 1.686, z, 1.477, 3.476, 0.146, undefined, 0, a)
    box(mat.glass, x, y + 1.684, z + 0.113, 1.34, 3.29, 0.081, undefined, 0, a)
    box(iron, x, y + 2.87, z + 0.168, 1.411, 0.094, 0.086, undefined, 0, a)
    box(mat.wall, x, 3.94, z + 0.41, 1.56, 0.92, 1.385, 0xe1b18a, 0, a)
    box(0xeedabd, x, 3.44, z + 0.437, 1.565, 0.164, 1.641, undefined, 0, a)
    solid(x, z, 1.44, 0.203, y - 0.27, 3.896)
  }
  // The former gym is closed. Retain the stone band over the glazing.
  for (const x of [-4.98, 4.98]) cyl(0xcc9969, x, 1.687, 0.982, 0.207, 3.49)
  for (const s of [-1, 1]) {
    const x = s * 1.79,
      y = level(gym, x, 2.14)
    cyl(0x817168, x, y + 0.32, 2.14, 0.31, 0.656)
    orb(0x435b25, x, y + 0.81, 2.14, 0.88)
    shade(x, y, 2.14, 1.61, 1.21)
    solid(x, 2.14, 0.67, 0.67, y, 1.22)
  }
}
// The long pale enclosure opposite the kitchens, dark garden gates
// opposite the hotel, and the awning in the unmapped gap above 11/5.
function proshyanBoundary({ site, kind, width: w }) {
  const light = kind === 'drive' || kind === 'white'
  if (kind === 'rust') return awningWing(site)
  const bays = Math.round(w / 4.65),
    span = w / bays
  for (let i = 0; i < bays; i++) {
    const x = span * (i + 0.5 - bays / 2),
      y = level(site, x)
    const gate =
      kind === 'drive'
        ? i === 3
        : kind === 'white'
          ? i === 1 && w > 20
          : kind === 'arch'
            ? i === 2
            : i === 1 || i === bays - 1
    const h = light ? 3.16 : kind === 'arch' ? 3.62 : 2.69
    const wall = light ? 0xe2d7bb : kind === 'arch' ? 0x8c8180 : 0x907160
    solid(x, 0, span, 0.375, y - 0.41, h + 0.47)
    box(mat.wall, x, y + h / 2 - 0.22, 0, span + 0.013, h + 0.44, 0.367, wall)
    box(light ? 0xb3a085 : 0x4e4540, x, y + 0.029, 0.036, span + 0.02, 0.489, 0.412)
    box(light ? 0x988269 : 0x4d433b, x, y + h, 0.03, span + 0.047, 0.096, 0.511)
    if (gate) {
      const w = kind === 'white' || kind === 'arch' ? 1.551 : span - 0.16
      const rise = kind === 'arch' ? 0.691 : 0
      const top = y + h - 0.136 - rise
      box(iron, x, (top + y) / 2 - 0.142, 0.211, w, top - y + 0.315, 0.116)
      if (rise) {
        for (let j = 0; j < 15; j++) {
          const a = ((j + 0.5) * Math.PI) / 15,
            u = x + Math.cos(a) * w * 0.5
          const v = top + Math.sin(a) * rise
          box(iron, u, (top + v) / 2, 0.223, 0.173, v - top + 0.097, 0.062)
          box(0xada198, u, v, 0.304, 0.146, 0.185, 0.142, undefined, 0, 0, a)
        }
      }
      for (const s of [-1, 1]) {
        box(iron, x + (s * w) / 2, (top + y) / 2, 0.258, 0.113, top - y + 0.388, 0.211)
        box(pipe, x + s * 0.097, y + 1.231, 0.318, 0.037, 0.37, 0.056)
      }
      for (const v of [0.241, 0.61, top - y - 0.213]) box(0x514747, x, y + v, 0.285, w, 0.061, 0.096)
      if (kind === 'drive')
        for (let j = -4; j <= 4; j++) {
          const a = (j * Math.PI) / 9
          box(
            0x635442,
            x + Math.cos(a) * w * 0.375,
            top + 0.072 + Math.sin(a) * 0.182,
            0.29,
            0.062,
            0.492,
            0.062,
            undefined,
            0,
            0,
            -a,
          )
        }
    } else if (light) {
      box(0x57453b, x, y + 1.644, 0.212, 1.291, 2.36, 0.124)
      box(0xd1c6ae, x, y + 1.644, 0.29, 1.088, 2.131, 0.062)
      for (let j = -2; j <= 2; j++)
        for (const s of [-1, 1])
          box(0x86715a, x, y + 1.644 + j * 0.363, 0.329, 0.038, 0.528, 0.035, undefined, 0, 0, s * 0.785)
      if (i % 2 === 0) {
        const u = x - 0.97,
          foot = level(site, u, 1.14)
        cyl(0xd8c9ac, u, foot + 0.251, 1.14, 0.394, 0.596)
        cyl(0x90816d, u, foot + 0.546, 1.14, 0.415, 0.071)
        orb(0x445422, u, foot + 1.081, 1.14, 1.025, 1.124, 1.025)
        solid(u, 1.14, 0.76, 0.76, foot - 0.165, 1.47)
      }
    } else {
      box(mat.wall, x - span / 2, y + h / 2, 0.089, 0.339, h + 0.383, 0.405, wall)
      for (let j = 0; j < 12; j++)
        box(iron, x + ((j - 5.5) * span) / 12, y + h + 0.256, 0, 0.036, 0.456, 0.037)
      box(iron, x, y + h + 0.449, 0, span, 0.05, 0.05)
    }
  }
}
function awningWing(site) {
  // Match the two heights seen between the garage and the rough stone flats.
  // Keep the service gap along the south side. The rear is inferred.
  const pink = 0xb47b70,
    metal = 0x85392f,
    awning = 0xaa4737
  for (const [x, w, h] of [
    [-3.256, 9.41, 12.31],
    [4.734, 6.57, 6.444],
  ]) {
    const y = level(site, x)
    box(mat.wall, x, (h - 2) / 2, -3.195, w, h + 2, 6.39, pink)
    solid(x, -3.195, w, 6.39, -2, h + 2)
    box(0x61524b, x, h, -3.162, w + 0.125, 0.183, 6.77)
    if (h < 10) {
      for (const u of [x - w * 0.478, x, x + w * 0.478]) {
        box(iron, u, h + 1.334, 0.103, 0.139, 2.719, 0.164)
        box(iron, u, h + 1.334, -5, 0.139, 2.719, 0.164)
      }
      box(iron, x, h + 2.696, -2.395, w, 0.138, 5.573)
      for (let i = 0; i < 7; i++) box(0x937360, x + (i - 3) * 0.924, h + 2.8, -2.357, 0.131, 0.172, 5.926)
    }
    for (let j = 0; j < (h > 10 ? 4 : 2); j++) {
      const v = j ? 1.622 + 3.011 * j : y + 1.316
      const bays = h > 10 ? 3 : 2,
        span = w / bays
      for (let i = 0; i < bays; i++) {
        const u = x + (i + 0.5 - bays / 2) * span
        const door = !j && i === 1 && h > 10,
          arch = j === 2
        box(brown, u, v, 0.057, 1.941, 2.028, 0.118)
        box(door ? 0x614330 : mat.glass, u, v, 0.131, 1.76, 1.86, 0.069)
        if (door) {
          box(0xe3bc82, u - 0.146, v, 0.224, 0.052, 0.51, 0.066)
          box(0x624a37, u, y + 0.071, 0.362, 2.07, 0.199, 0.869)
        } else {
          box(pipe, u, v + 0.426, 0.175, 1.77, 0.063, 0.06)
          for (const s of [-1, 1]) box(pipe, u + s * 0.294, v, 0.174, 0.043, 1.883, 0.041)
        }
        if (arch) {
          cyl(mat.glass, u, v + 0.815, 0.063, 0.906, 0.116, PI / 2)
          for (let n = 0; n < 12; n++) {
            const a = ((n + 0.5) * PI) / 12
            box(
              0xdaa990,
              u + 0.919 * Math.cos(a),
              v + 0.815 + 0.916 * Math.sin(a),
              0.109,
              0.157,
              0.256,
              0.174,
              undefined,
              0,
              0,
              a,
            )
          }
        }
        if (j === 1 || j === 2) {
          box(0xcfc7b8, u + 1.186, v + 0.607, 0.194, 0.669, 0.49, 0.434)
          cyl(0x665e56, u + 1.143, v + 0.607, 0.427, 0.17, 0.037, PI / 2)
        }
        if (j > 0) box(mat.glass, u, v, -6.429, 1.636, 1.872, 0.129)
      }
    }
    box(awning, x, 2.985, 0.747, w, 0.135, 1.671, undefined, 0.319)
    box(metal, x, 2.709, 1.53, w, 0.136, 0.119)
    for (let i = 0; i < Math.round(w / 0.357); i++)
      box(metal, x - w * 0.49 + 0.357 * i, 3.052, 0.747, 0.034, 0.025, 1.617, undefined, 0.319)
  }
  decal(label('ՊՌՈՇՅԱՆ', '#303453', '#f3dcc3', 4.6), -3.256, 2.78, 1.616, 2.36, 0.51)
}
export function hillside(build) {
  const sites = []
  function add(site, name, fn, range) {
    const o = build(site, name, fn)
    sites.push([o, range])
  }
  add(assemblyWall, 'Ազգային ժողով · Դեմիրճյան', westWall, 218)
  add(upperLane, 'Դեմիրճյան · դարպասներ', upperGates, 161)
  add(gardenLane, 'Դեմիրճյան 20', behindTwenty, 119)
  add(cornerShop, 'Դեմիրճյան 22', redCounter, 107)
  add(
    playground,
    'Դեմիրճյան 40 · բակ',
    () => {
      playCorner(0, 0)
      bench(4.346, level(playground, 4.346, 0), 0, 1)
      bench(-4.613, level(playground, -4.613, 0), 0, -1)
      border(-2.5, -2.364, 6)
    },
    122,
  )
  add(frame(-6660, 2709, 0), 'Լվացք', () => laundry(0, 0), 97)
  add(gym, 'Դեմիրճյան 1', roundLobby, 122)
  const fronts = streets.cues?.assembly
  const edges = fronts ? fronts.map(([x,z,angle,id,w]) => ({site:frame(x,z,angle),id,w})) : assemblyEdges(streets.blocks)
  for (const { site, id, w } of edges) {
    if (id === 542146079) {
      registerLobbies(streets, site, w)
      continue
    }
    add(
      site,
      'Դեմիրճյան · բակ',
      () => {
        const villa = id === 503513249,
          d = villa ? 1.69 : 0.715
        for (let j = 0; j < 20; j++) {
          const u = w * ((j + 0.5) / 20 - 0.5)
          if (villa && Math.abs(u) < 1.625) continue
          const v = d + Math.sin(j * 17.2) * 0.173,
            y = level(site, u, v)
          const size = 0.64 + 0.22 * Math.cos(j * 4.38)
          for (let i = 0; i < 3; i++) {
            const h = (villa ? 0.49 : 0.824) + size * i * 0.449
            orb([0x37502a, 0x4b5e2c, 0x586732][i], u + 0.11 * i, y + h, v, size * 1.48, size, size)
          }
        }
        solid(0, villa ? 1.146 : 0.519, w, villa ? 2.244 : 1.064, -1.74, 4.391)
      },
      112,
    )
  }
  for (const edge of proshyanEdges) add(edge.site, 'Պռոշյան · բակ', () => proshyanBoundary(edge), 184)
  const updateLane = laneDetails(build)
  const shops = proshyanShops(build)
  // Last, when all the walls beside the trees stand.
  add(
    gardenLane,
    'Ծառուղի',
    () => {
      for (const [u, v, , kind] of trees) {
        const p = quarter.world(u, v)
        // A tree without room is not planted. No painted foot and no trunk either.
        if (roomForTree(streets, p.x, p.z)) continue
        const
          { x, z } = gardenLane.local(p.x, p.z),
          y = level(gardenLane, x, z)
        cyl(0xc5c1b6, x, y + 0.417, z, kind === 2 ? 0.118 : 0.183, 0.932)
        solid(x, z, 0.43, 0.43, y - 0.34, 4.21)
      }
    },
    408,
  )
  return (p, t) => {
    for (const [o, r] of sites)
      o.visible = Math.abs(o.position.x - p.x) < r && Math.abs(o.position.z - p.z) < r
    updateLane(p)
    shops(p, t)
  }
}

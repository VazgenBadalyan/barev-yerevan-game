import { Stone, masonry } from './stonework.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { mesh, textures, std, paintNow, PI, box, cyl, orb, mat, shade, label, decal, rnd } from './engine.js'
import { alba, deck, pool, wings, frontDesk, courtyard, seats, tables, pond, duckSpots } from './albaPlan.js'

const bronze = 0x342a25,
  cream = 0xf3e3c9,
  wood = 0x784532,
  ivory = 0xffffef

// Repeat at a fixed physical size around the lip, risers and wet wall.
export function poolTiles() {
  const map = paintNow(512, 512, (c) => {
    c.fillStyle = '#aac7d4'
    c.fillRect(0, 0, 512, 512)
    const palette = ['#67add9', '#519bcd', '#317cbb', '#255c9d', '#a8cee4', '#418bbb', '#638bc5', '#2363a3']
    for (let x = 0; x < 32; x++)
      for (let y = 0; y < 32; y++) {
        c.fillStyle = palette[Math.floor(rnd(0, palette.length))]
        c.fillRect(16 * x, 16 * y, 15, 15)
      }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  const tiles = std(0xffffff, { map, roughness: 0.28 })
  tiles.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      '#include <uv_vertex>',
      `
    #include <uv_vertex>
    vec3 q=(instanceMatrix*vec4(position,1.)).xyz;
    vec3 n=abs(mat3(instanceMatrix)*normal);
    vMapUv=(n.y>max(n.x,n.z)?q.xz:n.x>n.z?q.zy:q.xy)/1.042;
   `,
    )
  }
  return tiles
}

function flagstones() {
  const map = paintNow(512, 512, (c) => {
    c.fillStyle = '#9b8a79'
    c.fillRect(0, 0, 512, 512)
    const at = Array.from({ length: 12 }, (_, i) =>
      Array.from({ length: 12 }, (_, j) => [i * 42.667 + rnd(-11, 11), j * 42.667 + rnd(-12, 12)]),
    )
    const point = (i, j) => [
      at[i % 12][j % 12][0] + (i >= 12 ? 512 : 0),
      at[i % 12][j % 12][1] + (j >= 12 ? 512 : 0),
    ]
    c.strokeStyle = '#9c9387'
    c.lineWidth = 1.6
    const stone = (...a) => {
      c.fillStyle = 'hsl(' + rnd(25, 45) + ' 22% ' + rnd(64, 87) + '%)'
      for (const dx of [-512, 0, 512])
        for (const dy of [-512, 0, 512]) {
          c.beginPath()
          for (const [x, y] of a) c.lineTo(x + dx, y + dy)
          c.closePath()
          c.fill()
          c.stroke()
        }
    }
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 12; j++) {
        const a = point(i, j),
          b = point(i + 1, j),
          d = point(i, j + 1),
          e = point(i + 1, j + 1)
        if (rnd() < 0.27) {
          stone(a, b, e)
          stone(a, e, d)
        } else if (rnd() < 0.3) {
          stone(a, b, d)
          stone(b, e, d)
        } else stone(a, b, e, d)
      }
    for (let i = 0; i < 48000; i++) {
      c.fillStyle = i % 2 ? '#48271817' : '#fffffc1a'
      c.fillRect(rnd(0, 512), rnd(0, 512), 1, 1)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(6, 2.5)
  return std(0xffffff, { map })
}

function planter(x, z, y = 0, r = 0.29, flowers = false) {
  cyl(wood, x, y + r * 0.69, z, r, 1.38 * r)
  cyl(0xbd6642, x, y + r * 1.24, z, r * 1.085, r * 0.29)
  cyl(bronze, x, y + r * 1.39, z, r * 0.93, 0.03)
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4,
      h = r * rnd(1, flowers ? 2 : 3.26)
    orb(
      mat.plain,
      x + r * 0.72 * Math.cos(a),
      y + 1.26 * r + h * 0.39,
      z + r * 0.72 * Math.sin(a),
      r * 0.61,
      h,
      r * 0.34,
      [0x425f27, 0x607b2c, 0x22432d, 0x7c9135][i % 4],
      0,
      -a,
      -rnd(0.21, 0.95),
      false,
    )
    if (flowers && i % 2)
      orb(
        mat.plain,
        x + r * Math.cos(a),
        y + 1.31 * r + h * 0.74,
        z + r * Math.sin(a),
        r * 0.49,
        r * 0.39,
        r * 0.52,
        i % 3 ? 0xd82a46 : 0xffcd63,
        0,
        0,
        0,
        false,
      )
  }
}
function lamp(x, y, z) {
  box(bronze, x, y, z, 0.26, 0.44, 0.26)
  for (const s of [-1, 1]) {
    box(mat.bulb, x, y, z + s * 0.133, 0.18, 0.34, 0.012)
    box(mat.bulb, x + s * 0.133, y, z, 0.012, 0.34, 0.18)
  }
  box(bronze, x, y + 0.26, z, 0.34, 0.082, 0.34)
  orb(bronze, x, y + 0.355, z, 0.09, 0.129, 0.09)
}

function windowBay(x, y, back, face) {
  const s = back ? -1 : 1,
    z = back ? -8.71 : 0.01
  const width = 1.61
  box(cream, x, y, z, width + 0.18, 2.14, 0.16)
  box(bronze, x, y, z + s * 0.104, width, 1.98, 0.11)
  for (const sign of [-1, 1]) {
    box(mat.glass, x + sign * 0.386, y, z + s * 0.157, 0.713, 1.87, 0.044)
    box(0xb8b2a0, x + sign * 0.656, y, z + s * 0.181, 0.105, 1.87, 0.013)
  }
  // Each room has its own glazing and curtains behind the window bars.
  const k = Math.round(Math.abs(x) * 11 + y * 3 + (x > 0 ? 3 : 0))
  face.panel(s * x, y - 0.936, y + 0.937, 0.199, width - 0.096, 0xb5c1c5, 6 + (k % 6), 0.77)
  box(cream, x, y, z + s * 0.206, 0.071, 1.98, 0.063)
  box(cream, x, y + 0.458, z + s * 0.19, width, 0.061, 0.067)
  if (y > 4 && k % 3 === 0) {
    box(wood, x, y - 0.446, z + s * 0.469, 1.21, 0.212, 0.243)
    for (let j = -2; j <= 2; j++) {
      orb(0x5c7932, x + j * 0.23, y - 0.264, z + s * 0.493, 0.314, 0.278, 0.306)
      orb(j % 2 ? 0xdc2647 : 0xf78463, x + j * 0.23 + 0.053, y - 0.182, z + s * 0.588, 0.132, 0.142, 0.12)
    }
  }
  box(cream, x, y - 1.105, z + s * 0.107, width + 0.34, 0.108, 0.451)
  if (y > 4 && Math.abs(x) < 7.5) {
    box(bronze, x, y - 0.47, z + s * 0.38, width + 0.19, 0.065, 0.073)
    for (let i = -7; i <= 7; i++) box(bronze, x + i * 0.119, y - 0.792, z + s * 0.38, 0.022, 0.59, 0.033)
    for (const t of [-1, 1]) box(bronze, x + t * 0.86, y - 0.47, z + s * 0.226, 0.058, 0.064, 0.32)
  }
}
function shell() {
  const stone = new Stone(masonry(), true, 0, (x, z) => ({ x, z }))
  for (const [x, z, w, d, h] of wings) box(mat.wall, x, (h - 0.74) / 2, z, w, h + 0.74, d, 0xd1895a)
  box(mat.wall, 0, 5.37, -4.35, 5.41, 3.86, 8.7, 0xd1895a)
  box(mat.wall, 0, 3.19, -4.35, 5.41, 0.51, 8.7, 0xe3bc92)
  box(0x795747, 0, 7.349, -4.35, 20.06, 0.134, 8.94)
  box(cream, 0, 7.176, -4.35, 20.21, 0.184, 9.07)
  box(0x605855, 0, 7.47, -4.35, 19.81, 0.118, 8.68)
  for (const s of [-1, 1]) {
    const z = s === 1 ? 0 : -8.7
    const face = stone.frame(0, z, s === 1 ? 0 : PI)
    for (const t of [-1, 1]) face.panel(6.3 * t, 0.467, 3.636, 0.012, 7.2, 0xeb9b64, 1, 0.8)
    face.panel(0, 3.7, 7.165, 0.012, 19.81, 0xf1a673, 1, 0.81)
    box(cream, 0, 3.645, z, 19.84, 0.193, 0.41)
    for (const t of [-1, 1]) {
      for (const x of [4.15, 6.37, 8.6]) for (const y of [1.99, 5.47]) windowBay(x * t, y, s < 0, face)
      windowBay(t * 1.22, 5.47, s < 0, face)
      box(mat.wall, t * 6.3, 0.056, z, 7.2, 0.98, 0.163, 0x927769)
      cyl(mat.dark, 9.62 * t, 3.56, z + 0.134 * s, 0.058, 7.2)
      box(mat.glass, t * 1.89, 1.47, z, 1.52, 2.88, 0.07)
      for (const x of [1.086, 2.62]) box(bronze, t * x, 1.49, z, 0.098, 2.98, 0.21)
      face.panel(s * t * 1.89, 0.17, 2.31, 0.047, 1.396, 0x9cacb6, 8, 0.53)
      box(mat.gold, t * 1.89, 0.28, z, 1.54, 0.044, 0.136)
      box(bronze, t * 1.89, 2.33, z, 1.54, 0.079, 0.14)
      lamp(2.93 * t, 2.54, z + 0.23 * s)
      planter(t * 1.97, s === 1 ? 0.5 : -9.14)
    }
    box(bronze, 0, 2.78, z, 5.4, 0.38, 0.19)
  }
  stone.finish('Alba · tuff and windows')
  box(0x172e34, 0, 3.185, 0.73, 5.94, 0.78, 1.59)
  for (const y of [2.832, 3.533]) box(mat.gold, 0, y, 1.54, 5.96, 0.041, 0.047)
  decal(label('A L B A    H O T E L', '#172e34', '#fff0c2', 8.8), 0, 3.195, 1.548, 3.87, 0.48)
  decal(label('Ա Լ Բ Ա', '#222321', '#ffebc9', 5.5), 0, 2.768, 0.105, 1.92, 0.34)
  decal(label('32', '#123953', '#ffffff', 1.3), 3, 1.86, 0.152, 0.48, 0.374)
  box(0x193637, 0, 3.18, -8.76, 5.67, 0.55, 0.198)
  decal(label('A L B A    •    Ե Ր Ե Վ Ա Ն', '#193637', '#ffedc0', 9), 0, 3.18, -8.875, 4.12, 0.48, PI)
}

function reception() {
  shade(0, 0.04, -4.12, 6.85, 10.3)
  box(mat.floor, 0, -0.291, -4.31, 5.56, 0.592, 9.42, 0xf5debd)
  box(cream, 0, 2.94, -4.35, 5.39, 0.055, 8.7)
  for (const s of [-1, 1]) {
    box(0xe8d4b9, 2.695 * s, 1.5, -4.35, 0.058, 3, 8.48)
    box(wood, 2.63 * s, 0.5, -4.35, 0.09, 1, 8.48)
    for (const y of [0.12, 1.02, 2.85]) box(bronze, 2.6 * s, y, -4.35, 0.1, 0.067, 8.48)
  }
  // Woven runner with stepped medallions
  box(0x8c2530, 0, 0.017, -4.35, 1.82, 0.023, 8.12)
  for (const s of [-1, 1])
    for (const i of [0.72, 0.8, 0.87])
      box(i === 0.8 ? 0x1b4346 : 0xf7c982, s * i, 0.032, -4.35, i === 0.8 ? 0.106 : 0.037, 0.008, 8.12)
  for (let j = -4; j < 5; j++) {
    for (let i = 0; i < 4; i++)
      box(
        [0xeabe78, 0x193d43, 0xdb7a4d, 0x782330][i],
        0,
        0.034 + 0.002 * i,
        -4.35 + j * 0.87,
        0.601 - 0.154 * i,
        0.01,
        0.601 - 0.154 * i,
        null,
        0,
        PI / 4,
      )
    for (const s of [-1, 1])
      box(0xefbd78, s * 0.546, 0.035, -4.35 + j * 0.87, 0.139, 0.008, 0.139, null, 0, PI / 4)
  }
  const [x, z, w, d, h] = frontDesk
  box(wood, x, 0.51, z, w, 1.02, d)
  for (let i = -11; i <= 11; i++) box(0xa76c42, x + w / 2, 0.53, z + i * 0.139, 0.077, 0.9, 0.045)
  box(0x342c2c, x, h - 0.06, z, w + 0.21, 0.12, d + 0.2)
  box(mat.gold, x, h - 0.122, z, w + 0.16, 0.039, d + 0.15)
  box(bronze, x, 1.362, -5.11, 0.105, 0.49, 0.82)
  box(0x272228, x, 1.138, -3.36, 0.25, 0.047, 0.25)
  orb(mat.gold, x, 1.185, -3.36, 0.201, 0.16, 0.201)
  cyl(mat.gold, x, 1.28, -3.36, 0.025, 0.061)
  planter(x, -5.78, h, 0.153, true)
  decal(
    label('ԸՆԴՈՒՆԱՐԱՆ   /   RECEPTION', '#1e3437', '#fff2c6', 7.3),
    -2.621,
    2.22,
    -4.35,
    2.97,
    0.411,
    PI / 2,
  )
  for (let i = -4; i <= 4; i++)
    for (let j = 0; j < 2; j++) {
      box(wood, -2.624, 1.479 + j * 0.265, -4.35 + i * 0.245, 0.131, 0.238, 0.229)
      box(mat.gold, -2.55, 1.499 + j * 0.265, -4.35 + i * 0.245, 0.046, 0.063, 0.096)
    }
  // Framed panorama above the settee.
  box(wood, 2.621, 1.961, -4.85, 0.085, 1.219, 3.364)
  box(cream, 2.565, 1.961, -4.85, 0.039, 1.125, 3.267)
  decal(std(0xf5eddb, { map: textures.ararat }), 2.529, 1.961, -4.85, 3.135, 0.981, -PI / 2)
  box(0x214345, 2.22, 0.29, -4.85, 0.92, 0.49, 2.78)
  box(0x1b3438, 2.521, 0.72, -4.85, 0.255, 0.61, 2.78)
  for (const s of [-1, 1]) {
    box(0xd5985b, 2.306, 0.77, -4.85 + s * 0.97, 0.219, 0.46, 0.526, null, 0, 0, 0.284)
    planter(2.11, -4.6 + 2.55 * s, 0, 0.373)
  }
  for (let i = -1; i <= 1; i++) {
    const z = -4.35 + i * 2.47
    cyl(bronze, 0, 2.783, z, 0.022, 0.309)
    cyl(0xc99d68, 0, 2.548, z, 0.324, 0.252)
    cyl(mat.bulb, 0, 2.441, z, 0.291, 0.063)
    box(wood, 0, 2.86, z - 1.05, 5.36, 0.133, 0.141)
  }
}
function cafeChair(x, z, yaw, deckChair = false) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const part = (m, u, y, v, w, h, d, a = 0) =>
    box(m, x + u * c + v * s, y, z + v * c - u * s, w, h, d, undefined, a, yaw)
  const steel = deckChair ? ivory : bronze,
    cloth = deckChair ? 0xed206f : 0x394142
  for (const sign of [-1, 1]) {
    const u = sign * (deckChair ? 0.311 : 0.232)
    for (const j of [-1, 1]) part(steel, u, 0.245, j * 0.181, 0.03, 0.54, 0.032, j * 0.212)
    part(steel, u, 0.53, 0, 0.038, 0.035, 0.633)
    part(steel, u, 0.664, -0.324, 0.038, 0.719, 0.037, -0.344)
    part(steel, u, 0.471, 0.26, 0.024, 0.209, 0.026)
  }
  part(cloth, 0, 0.379, 0, deckChair ? 0.619 : 0.459, 0.065, 0.567)
  part(cloth, 0, 0.739, -0.356, deckChair ? 0.61 : 0.451, 0.51, 0.054, -0.344)
  shade(x, 0.031, z, 0.985, 1.11, yaw)
}

function patio() {
  box(flagstones(), 0, -0.318, -12.77, 19.63, 0.681, 8.32)
  for (const [x, z, w, d, h] of courtyard) {
    box(mat.wall, x, h / 2 - 0.4, z, w, h + 0.8, d, 0xefd6b9)
    box(0xbda48d, x, h, z, w + 0.1, 0.128, d + 0.1)
    box(0x916e59, x, 0.153, z, w + 0.067, 0.303, d + 0.067)
  }
  for (let j = -2; j <= 2; j++) {
    box(0xe9cab1, j * 3.81, 2.047, -16.7, 0.191, 4.08, 0.239)
    if (j !== -1) lamp(j * 3.81 + 1.3, 2.67, -16.49)
  }
  for (const x of seats) cafeChair(x, -9.65, x < -6 ? PI - 0.471 : PI - 0.188, true)
  for (const z of tables) {
    cyl(0x92725c, 8.35, 0.802, z, 0.489, 0.072)
    cyl(bronze, 8.35, 0.415, z, 0.041, 0.75)
    cyl(bronze, 8.35, 0.069, z, 0.29, 0.09)
    shade(8.35, 0.031, z, 1.85, 1.95)
    cafeChair(8.35, z - 0.847, 0)
    cafeChair(8.35, z + 0.847, PI)
    planter(8.35, z, 0.839, 0.099, true)
  }
  for (const z of [-9.38, -16.19]) {
    cyl(ivory, 6.46, 1.42, z, 0.043, 2.82)
    box(wood, 6.48, 0.408, z, 0.705, 0.777, 1.104)
    for (let j = -1; j <= 1; j++) planter(6.47, z + j * 0.357, 0.772, 0.228, true)
  }
  box(0x194693, 8.007, 2.931, -12.8, 3.46, 0.071, 7.72, null, 0, 0, 0.156)
  box(0x123678, 6.298, 2.592, -12.8, 0.088, 0.268, 7.72)
  for (let i = -4; i <= 4; i++)
    box(0x3d64a5, 7.995, 2.964, -12.8 + i * 0.915, 3.46, 0.034, 0.044, null, 0, 0, 0.156)
  for (const x of [-8.03, -4.53, 0.32, 4.51]) {
    const z = -16.144
    planter(x, z, 0.029, 0.356)
    shade(x, 0.029, z, 1.6, 1.41)
    cyl(wood, x, 1.036, z, 0.081, 1.42)
    for (let j = 0; j < 31; j++) {
      const a = j * 0.531
      orb(
        mat.plain,
        x + Math.sin(a) * 0.174,
        1.012 + j * 0.057,
        z + 0.151 * Math.cos(a),
        0.58 - j * 0.012,
        0.372,
        0.53 - j * 0.007,
        [0x355920, 0x46622f, 0x435e21, 0x3a6929][j % 4],
        a * 0.13,
        0,
        0.12,
        true,
      )
    }
  }
  // Louvered compressor, service door and pipes below the rear windows.
  box(0x765b43, -6.17, 1.14, -16.712, 1.132, 2.293, 0.138)
  box(0xa28b71, -6.17, 1.112, -16.613, 1.012, 2.208, 0.086)
  box(mat.gold, -5.854, 1.141, -16.529, 0.167, 0.047, 0.061)
  box(cream, -7.625, 3.03, -8.963, 1.02, 0.764, 0.49)
  for (let j = 0; j < 10; j++) box(0x797a75, -7.625, 2.778 + j * 0.055, -9.213, 0.897, 0.02, 0.036)
  cyl(cream, -8.431, 1.565, -8.969, 0.044, 3.13)
}

function basin(clock) {
  const tile = poolTiles()
  const { x, z, w, d, lip } = pool
  for (const s of [-1, 1]) {
    box(tile, x, lip / 2, z + s * (d / 2 - 0.103), w, lip, 0.206)
    box(tile, x + s * (w / 2 - 0.103), lip / 2, z, 0.206, lip, d - 0.412)
  }
  box(tile, -3.506, 0.83, z, 0.291, 1.66, d)
  for (let i = -1; i <= 1; i++) planter(-3.506, z + i * 1.21, 1.66, 0.165, true)
  // A fine sheet comes off the slot under the planters.
  box(mat.dark, -3.351, 1.31, z, 0.08, 0.084, 1.17)
  const spill = std(0xc9f5ff, { transparent: true, opacity: 0.44, roughness: 0.24 })
  box(spill, -3.24, 0.96, z, 0.06, 0.769, 1.09, null, 0, 0, -0.267, false)
  for (let i = 0; i < 18; i++) {
    orb(
      mat.plain,
      rnd(-3.22, -2.98),
      0.638,
      z + rnd(-0.65, 0.65),
      0.161,
      0.045,
      0.124,
      0xcfebf5,
      0,
      0,
      0,
      false,
    )
  }
  for (const u of [-2.631, -2.078]) {
    const t = mesh(new T.TorusGeometry(0.249, 0.033, 8, 16, PI), mat.dark, u, 0.937, -14.935)
    t.rotation.y = PI / 2
    for (const s of [-1, 1])
      cyl(mat.dark, u, s === 1 ? 0.581 : 0.49, -14.935 + s * 0.249, 0.033, s === 1 ? 0.732 : 0.894)
  }
  for (let j = 0; j <= 2; j++) box(mat.dark, -2.355, 0.172 + j * 0.253, -14.676, 0.57, 0.056, 0.132)

  poolSurface(clock, tile, x, 0.614, z, 6.1, 3.24)
}
export function poolSurface(clock, tile, x, y, z, width, depth, waterfall = true) {
  // Tile refraction and specular wavelets are confined to one small plane.
  const water = new T.ShaderMaterial({
    uniforms: {
      clock,
      tiles: { value: tile.map },
      dimensions: { value: new T.Vector2(width, depth) },
      waterfall: { value: waterfall ? 1 : 0 },
    },
    vertexShader: `varying vec2 vUv;
    void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 vUv; uniform float clock,waterfall; uniform sampler2D tiles;uniform vec2 dimensions;
    void main(){
      vec2 uv=vUv*dimensions;
      float r=length(uv-vec2(.24,1.62));
      float a=sin(uv.x*9.+uv.y*14.+clock*2.4)+sin(uv.y*21.+clock+sin(uv.x*8.));
      float b=cos(uv.y*7.+uv.x*12.-clock*1.9)+sin(uv.x*11.+uv.y*8.+clock*1.3);
      vec2 p=uv+.012*vec2(a,b)+waterfall*.029*cos(31.*r-clock*6.)/(r+1.);
      float edge=min(min(uv.x,dimensions.x-uv.x),min(uv.y,dimensions.y-uv.y));
      vec3 deep=vec3(.003,.089,.188)+texture2D(tiles,p*1.1).rgb*.128;
      vec3 c=mix(deep,vec3(.02,.271,.392),smoothstep(-1.,3.,a+b)*.58);
      float glint=pow(max(0.,(a-b)*.26),11.);
      c+=vec3(.55,.71,.81)*(glint+.038*pow(abs(sin(12.*p.x+sin(p.y*21.)+clock)),6.));
      c*=.57+.43*smoothstep(.0,.231,edge);
      c+=waterfall*vec3(.37,.58,.63)*max(.0,.73-r)*(.63+.39*cos(r*26.-clock*5.));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  })
  mesh(new T.PlaneGeometry(width, depth), water, x, y, z, false).rotation.x = -PI / 2
}

function toy() {
  const parts = []
  function add(color, x, y, z, w, h, d) {
    const g = new T.SphereGeometry(1, 16, 10).scale(w / 2, h / 2, d / 2).translate(x, y, z)
    const c = new T.Color(color)
    const a = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < a.length; i += 3) c.toArray(a, i)
    g.setAttribute('color', new T.BufferAttribute(a, 3))
    parts.push(g)
  }
  add(0xffc311, 0, -0.075, 0, 0.417, 0.312, 0.506)
  add(0xffd52c, 0, 0.08, 0.119, 0.309, 0.303, 0.311)
  add(0xf57929, 0, 0.056, 0.282, 0.214, 0.081, 0.129)
  add(0xffc311, 0, -0.01, -0.217, 0.142, 0.154, 0.138)
  for (const s of [-1, 1]) {
    add(0x161216, 0.091 * s, 0.124, 0.241, 0.038, 0.047, 0.038)
    add(0xffdb38, 0.169 * s, -0.047, -0.045, 0.123, 0.156, 0.272)
  }
  const geo = mergeGeometries(parts)
  for (const g of parts) g.dispose()
  return geo
}

export function albaHotel(build) {
  const clock = { value: 0 }
  const hotel = build(alba, 'Ալբա · Proshyan 1st Lane 32', shell, deck)
  const garden = build(
    alba,
    'Alba · pool terrace',
    () => {
      reception()
      patio()
      basin(clock)
    },
    deck,
  )
  const geometry = toy(),
    rubber = std(0xffffff, { vertexColors: true, roughness: 0.38 })
  const ducks = duckSpots.map(({ u, v }) => mesh(geometry, rubber, u, 0.77, v, true, garden))
  return (p, t) => {
    const dist = Math.hypot(p.x - hotel.position.x, p.z - hotel.position.z)
    hotel.visible = dist < 266
    garden.visible = dist < 49
    if (!garden.visible) return
    clock.value = t
    ducks.forEach((o, i) => {
      const age = Math.min(13, t - pond.splashed[i]),
        kick = Math.exp(-age * 2.3)
      const floating = Math.min(1, Math.max(0, (12 - age) * 4)) * Math.min(1, age * 3)
      o.position.y = 0.77 + 0.018 * Math.sin(3.5 * t + i * 3) + kick * 0.267 * Math.sin(age * 7.57)
      o.rotation.set(
        0.111 * Math.sin(t * 3 + i) + kick * Math.sin(age * 12) * 1.74,
        0.75 - i * 0.62 + 0.32 * Math.sin(t + i) + kick * 6.283,
        2.86 * floating + 0.092 * Math.cos(t * 2 + i),
        'YXZ',
      )
    })
  }
}

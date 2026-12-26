import { fareDoors } from './metroDoors.js'
import { spray } from './spray.js'
import { frame } from './sites.js'
import { sculptor } from './mashtotsMonument.js'
import * as T from 'three'
import { box, mesh, std, orb, cyl, scene, label, solid, PI, TAU } from './engine.js'
import { Stone, masonry } from './stonework.js'
import { evening } from './squareShow.js'
import {
  courtSite,
  lower as floor,
  metroFlights,
  undergroundWalls,
  pointOnFlight,
  petalCentre,
  petalRadius,
  petalPoint,
} from './metroCourt.js'

const basalt = 0x544849,
  rose = 0xb77965,
  cream = 0xf3d9b0,
  dark = 0x442d2a,
  red = 0x965342,
  brass = 0xb89757
const sides = [-1, 1]
const radial = (r, a, y) => [r * Math.cos(a), y, r * Math.sin(a)]
function deck(f) {
  // Trace the notches where stairs cut into the slab. The lower face must
  // have the same opening as the tiled plaza on top.
  const shape = new T.Shape()
  for (const [i, [x, z]] of [
    [-26, -20],
    [-20.37, -20],
    [-20.37, -13.49],
    [-16.13, -13.49],
    [-16.13, -20],
    [26, -20],
    [26, 26],
    [-26, 26],
    [-26, 24.76],
    [-18.29, 24.76],
    [-18.29, 18.64],
    [-26, 18.64],
  ].entries()) {
    if (i === 0) shape.moveTo(x, -z)
    else shape.lineTo(x, -z)
  }
  shape.closePath()
  const cut = new T.Path()
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 28; j++) {
      const [x, z] = petalPoint(i, j / 28)
      if (i === 0 && j === 0) cut.moveTo(x, -z)
      else cut.lineTo(x, -z)
    }
  cut.closePath()
  shape.holes.push(cut)
  mesh(new T.ShapeGeometry(shape), std(0x774f42, { side: T.DoubleSide }), 0, -0.365, 0).rotation.x = -PI / 2

  // The courtyard is open to the sky. Each curved edge is built in sections
  // with its own soffit, fascia, capping and dark groove against the street.
  const point = (i, j, d, h) => {
    const [x, z] = petalPoint(i, j / 28, petalRadius + d)
    return [x, h, z]
  }
  for (let i = 0; i < 8; i++) {
    const [x, z] = petalPoint(i, 0)
    const g = new T.CylinderGeometry(1.016, 0.445, -floor - 0.32, 16)
    mesh(g, std(0xa97560, { flatShading: true }), x, (floor - 0.32) / 2, z)
    cyl(basalt, x, floor + 0.2, z, 0.597, 0.4)
    cyl(dark, x, -0.422, z, 1.08, 0.186)
    for (let j = 0; j < 28; j++) {
      const a = point(i, j, 0, 0),
        b = point(i, j + 1, 0, 0)
      const Q = (d, h, D, H, t, k = 1) =>
        f.quad([point(i, j, d, h), point(i, j + 1, d, h), point(i, j + 1, D, H), point(i, j, D, H)], k, t, [
          [0, 0],
          [0.16, 0],
          [0.16, 0.16],
          [0, 0.16],
        ])
      Q(0.045, -0.375, 0, 0.06, dark)
      Q(0, 0.06, 0, 0.593, rose, 0)
      Q(0, 0.593, -0.074, 0.682, cream)
      Q(-0.074, 0.682, 0.634, 0.791, 0xeacdaf)
      Q(0.634, 0.791, 0.671, -0.032, rose)
      Q(0.67, 0.104, 1.19, 0.038, red)
      Q(1.19, 0.038, 1.192, -0.025, basalt)
      const edge = f.b.edge([a[0], a[2]], [b[0], b[2]])
      if (!(j % 2)) edge.box(dark, 0, 0.302, 0.011, 0.023, 0.53, 0.026)
    }
  }
}
function stairs(f) {
  const heading = ['ՆԱԼԲԱՆԴՅԱՆ  ·  NALBANDYAN', 'ՆԱԼԲԱՆԴՅԱՆ  ·  NORTH', 'ԱՐԱՄ  ·  ARAM']
  for (const [index, q] of metroFlights.entries()) {
    const yaw = -Math.atan2(q.dz, q.dx),
      run = q.length / q.count,
      height = -floor / q.count
    for (let j = 0; j < q.count; j++) {
      const y = -(j + 1) * height,
        [x, z] = pointOnFlight(q, (j + 0.5) * run)
      box(
        [0xac7864, 0xa87562, 0xb17d69][j % 3],
        x,
        y - height / 2 - 0.021,
        z,
        run + 0.011,
        height + 0.042,
        q.half * 2,
        null,
        0,
        yaw,
      )
      const [u, v] = pointOnFlight(q, (j + 0.94) * run)
      box(
        j % 10 === 0 ? 0xead3a4 : 0xd1a391,
        u,
        y - 0.01,
        v,
        0.052,
        0.032,
        q.half * 2,
        null,
        0,
        yaw,
        0,
        false,
      )
    }
    for (const side of sides) {
      const [x, z] = pointOnFlight(q, q.length / 2, side * (q.half + 0.125))
      box(red, x, floor / 2 + 0.314, z, q.length + 0.05, -floor + 0.68, 0.31, null, 0, yaw)
      box(rose, x, 0.713, z, q.length + 0.12, 0.161, 0.452, null, 0, yaw)
      const [u, v] = pointOnFlight(q, q.length / 2, side * (q.half - 0.137))
      box(
        brass,
        u,
        floor / 2 + 0.873,
        v,
        Math.hypot(q.length, floor),
        0.066,
        0.071,
        null,
        0,
        yaw,
        Math.atan2(floor, q.length),
      )
      for (let j = 0; j <= 6; j++) {
        const [a, b] = pointOnFlight(q, (q.length * j) / 6, side * (q.half - 0.137))
        cyl(brass, a, (floor * j) / 6 + 0.349, b, 0.036, 1.057)
      }
    }
    // Paired illuminated entrance strips stay visible from the pavement,
    // even at night when the distant lintel is below the line of sight.
    for (const side of sides) {
      const [a,b] = pointOnFlight(q,1.36,side*(q.half+.12))
      const rail = f.shift(a,b,-piHalf(q))
      rail.box(dark,0,.992,0,.34,.39,2.36,0,false)
      rail.panel(0,.87,1.12,1.19,.24,0x8dffcf,31)
      for (const turn of [0,PI])
        rail.shift(0,0,turn+PI/2).sign(label('↓  ՄԵՏՐՈ   METRO','#08463c','#fff9cf',6),0,1,.18,2.29,.37)
    }
    const [x, z] = pointOnFlight(q, q.length)
    const portal = f.shift(x, z, -piHalf(q))
    const w = q.half * 2
    portal.box(rose, 0, 0.117, 0, w + 0.683, 1.196, 0.378)
    portal.box(cream, 0, 0.752, 0.01, w + 0.798, 0.128, 0.461)
    portal.box(dark, 0, -0.424, 0.025, w, 0.276, 0.446)
    portal.sign(label('↓   ՄԵՏՐՈ     METRO', '#153846', '#ffefc7', 7), 0, 0.171, 0.22, 3.595, 0.504)
    portal
      .shift(0, -0.235, PI)
      .sign(label('↑   ' + heading[index], '#233831', '#fde1a4', 8), 0, -0.862, 0.084, 3.662, 0.46)
    const [u, v] = pointOnFlight(q, 0.16, q.half + 0.45)
    box(0x363733, u, 1.86, v, 0.139, 3.78, 0.139)
    box(0x233530, u, 3.45, v, 0.261, 1.152, 1.217, null, 0, yaw)
    const sign = f.shift(u, v, -piHalf(q))
    for (const a of [0, PI])
      sign.shift(0, 0, a).sign(label('Մ', '#163b38', '#fff4ca', 1), 0, 3.45, 0.141, 1.12, 1.08)
  }
}
const piHalf = (q) => Math.atan2(q.dz, q.dx) - PI / 2
function concourse(f) {
  for (const wall of undergroundWalls.slice(0, 10)) {
    const w = wall.w * 2,
      d = wall.d * 2
    box(red, wall.x, floor / 2 - 0.12, wall.z, w, -floor - 0.219, d)
    const turn = w > d ? (wall.z > 0 ? PI : 0) : wall.x > 0 ? PI / 2 : -PI / 2
    const e = f.shift(wall.x, wall.z, turn)
    e.panel(0, floor, -0.242, 0.215, Math.max(w, d), 0xc78c76, 0)
  }
  box(0xa07767, 0, floor - 0.161, 0, 52.2, 0.32, 46.1)
  box(0x916653, 20.35, floor - 0.16, 30.17, 4.76, 0.32, 8.38)
  box(dark, 20.35, -0.245, 30.17, 4.81, 0.46, 8.41)
  for (let j = -25; j < 26; j++) box(0x835b50, j, floor + 0.002, 3, 0.017, 0.009, 46, null, 0, 0, 0, false)
  for (let j = -19; j <= 25; j++) box(0x805e53, 0, floor + 0.002, j, 52, 0.01, 0.018, null, 0, 0, 0, false)
  for (let j = 0; j < 84; j++) {
    const a = (j * TAU) / 84
    f.quad(
      [
        radial(11.46, a, floor + 0.014),
        radial(11.46, a + TAU / 84, floor + 0.014),
        radial(13.74, a + TAU / 84, floor + 0.016),
        radial(13.74, a, floor + 0.016),
      ],
      21,
      j % 2 ? 0xb98b77 : 0xc89c85,
    )
  }
  // Glass lobby at the mapped entrance. Brass surrounds and deep reveals.
  const doors = f.shift(3.75, 25.57, PI)
  doors.panel(0, floor, -0.576, 0.024, 19, 0x273031, 21)
  fareDoors(doors, floor, 2)
  for (let j = -5; j <= 5; j++) {
    const x = j * 1.575
    doors.panel(x, floor + 0.039, floor + 3.16, 0.085, 1.465, 0x83949b, 9, 0.55)
    for (const k of sides) {
      doors.box(brass, x + k * 0.731, floor + 1.593, 0.144, 0.058, 3.23, 0.092)
      doors.box(brass, x + k * 0.213, floor + 1.27, 0.164, 0.047, 0.684, 0.083)
    }
    doors.box(brass, x, floor + 2.62, 0.144, 1.55, 0.086, 0.094)
  }
  doors.box(0x262c2b, 0, -1.617, 0.19, 18.598, 1.42, 0.631)
  doors.sign(
    label('ՀԱՆՐԱՊԵՏՈՒԹՅԱՆ ՀՐԱՊԱՐԱԿ     •     REPUBLIC SQUARE', '#192d30', '#ffe1ac', 15),
    0,
    -1.632,
    0.519,
    15.989,
    1.046,
  )
  for (const e of [f.shift(25.57, 1, PI / 2), f.shift(-25.57, -0.64, -PI / 2), f.shift(3, -19.56)]) {
    const bulb = std(0xffdda6, { emissive: 0xffe6bb, emissiveIntensity: 1.31 })
    for (let j = -3; j <= 3; j++) {
      const x = j * 5.36
      e.panel(x, floor, -0.276, 0.089, 5.35, 0xbd7861, 0)
      e.box(0x794639, x, floor + 0.34, 0.146, 5.37, 0.681, 0.423)
      const u = x - 2.516
      e.box(rose, u, -3, 0.281, 0.421, 5.39, 0.629)
      for (let k = 0; k < 16; k++) {
        const a = (PI * k) / 16,
          b = (PI * (k + 1)) / 16
        const p = (v, r) => [x + r * Math.cos(v), floor + 2.716 + 0.814 * r * Math.sin(v), 0.623]
        e.quad([p(a, 2.27), p(b, 2.27), p(b, 2.73), p(a, 2.73)], 0, 0xe89e81)
      }
      e.box(0x30342e, x, -1.57, 0.45, 1.854, 0.15, 0.51)
      e.box(bulb, x, -1.65, 0.59, 1.733, 0.057, 0.37, 0, false)
      if (j % 2 !== 0) {
        e.box(0x53372d, x, floor + 0.401, 0.65, 3.46, 0.145, 0.774)
        for (let i = 0; i < 4; i++) e.box(0x935633, x, floor + 0.556 + i * 0.126, 0.366, 3.41, 0.105, 0.182)
        for (const k of sides) e.box(basalt, x + k * 1.322, floor + 0.241, 0.676, 0.186, 0.484, 0.558)
      }
    }
  }
}

// Five rings of eight scalloped basins, with radial fluting on each one.
function flower(f) {
  const water = std(0x36767a, { roughness: 0.189, metalness: 0.33, emissive: 0x113135 })
  cyl(basalt, 0, floor + 0.124, 0, 11.622, 0.24)
  cyl(water, 0, floor + 0.238, 0, 11.42, 0.026)
  for (let j = 0; j < 128; j++) {
    const a = (TAU * j) / 128,
      b = (TAU * (j + 1)) / 128
    const p = (a, r, h) => radial(r, a, floor + h)
    f.quad([p(a, 11.72, 0), p(b, 11.72, 0), p(b, 11.72, 0.329), p(a, 11.72, 0.329)], 1, 0x917568)
    f.quad([p(a, 11.715, 0.33), p(b, 11.715, 0.33), p(b, 11.32, 0.33), p(a, 11.32, 0.33)], 21, 0xddbda6)
  }
  for (let ring = 0; ring < 5; ring++) {
    const r = 7.976 - ring * 1.48,
      l = r * 0.407,
      y = floor + 0.49 + ring * 0.278
    cyl(0xb3a28d, 0, y - 0.15, 0, r, 0.25)
    cyl(water, 0, y - 0.025, 0, r, 0.037)
    for (let i = 0; i < 8; i++) {
      const a = ((i + (ring % 2) * 0.5) * PI) / 4
      const x = r * Math.cos(a),
        z = r * Math.sin(a)
      const p = (j, d, h) => [
        x + d * Math.cos(a + (j * PI) / 28 - PI / 2),
        h,
        z + d * Math.sin(a + (j * PI) / 28 - PI / 2),
      ]
      for (let j = 0; j < 28; j++) {
        const b = j + 1
        f.quad(
          [p(j, 0, y - 0.019), p(j, l - 0.03, y), p(b, l - 0.03, y), p(b, 0, y - 0.019)],
          21,
          j % 2 ? 0x729794 : 0x7da7a6,
        )
        f.quad(
          [p(j, l, y - 0.255), p(b, l, y - 0.255), p(b, l, y + 0.126), p(j, l, y + 0.126)],
          21,
          j % 2 ? 0xa68870 : 0x99795e,
        )
        f.quad(
          [
            p(j, l - 0.19, y + 0.124),
            p(b, l - 0.19, y + 0.124),
            p(b, l + 0.041, y + 0.124),
            p(j, l + 0.041, y + 0.124),
          ],
          21,
          0xdcc4a0,
        )
        f.quad(
          [p(j, l - 0.19, y), p(b, l - 0.19, y), p(b, l - 0.19, y + 0.126), p(j, l - 0.19, y + 0.126)],
          21,
          0x958776,
        )
        if (j % 2 === 0)
          f.quad(
            [
              p(j, 0.172, y + 0.01),
              p(j, l - 0.183, y + 0.039),
              p(j + 0.31, l - 0.183, y + 0.039),
              p(j + 0.31, 0.172, y + 0.01),
            ],
            21,
            0xc5b896,
          )
      }
    }
  }
}
function flow(clock) {
  spray(clock, (spout) => {
    for (let j = 0; j < 8; j++) {
      const a = (j * PI) / 4,
        c = Math.cos(a),
        s = Math.sin(a)
      for (let i = -3; i <= 3; i++) {
        const b = a + i * 0.081
        spout(
          c * 8.76 - i * s * 0.42,
          floor + 0.49,
          s * 8.76 + i * c * 0.42,
          -2.22 * Math.cos(b),
          4.31 - i * i * 0.127,
          -2.22 * Math.sin(b),
          105,
          0.18,
          a,
        )
      }
      for (let i = -2; i <= 2; i++) {
        const b = a + i * 0.151
        spout(
          c * 1.25 - i * s * 0.284,
          floor + 1.731,
          s * 1.25 + i * c * 0.284,
          1.13 * Math.cos(b),
          12.84 - i * i * 0.448,
          1.13 * Math.sin(b),
          257,
          0.531,
          a * 0.5,
        )
      }
    }
  })
}
export function fountainCourt(build) {
  const monument = build(frame(-5955.9, 3724.68, 1.93), 'Արամ Մանուկյան', aramMonument)
  const time = { value: 0 }
  const group = build(courtSite, 'Հանրապետության հրապարակ · Մետրո', () => {
    const b = new Stone(masonry(), true, 0, (x, z) => ({ x, z })),
      f = b.frame(0, 0)
    for (const [x, z, dir] of [
      [-26, -8, PI / 2],
      [-5, 28, PI],
      [10, 28, PI],
      [29, -5, PI / 2],
      [29, 8, PI / 2],
    ]) {
      const e = f.shift(x, z, dir)
      e.box(basalt, 0, 0.243, 0, 3.416, 0.486, 0.657)
      for (let j = 0; j < 5; j++) e.box(0x865439, 0, 0.511, (j - 2) * 0.151, 3.566, 0.081, 0.138)
      for (const d of sides) e.box(dark, d * 1.4, 0.241, 0, 0.127, 0.594, 0.811)
      const [u, v] = e.point(2.53, -0.31)
      cyl(0x382f29, u, 2.159, v, 0.072, 4.4)
      cyl(basalt, u, 0.34, v, 0.219, 0.705)
      cyl(0x382f29, u, 4.37, v, 0.324, 0.191)
      orb(0xffdfa2, u, 4.78, v, 0.389, 0.477, 0.389)
    }
    deck(f)
    stairs(f)
    concourse(f)
    flower(f)
    flow(time)
    b.finish('Byurakan tuff')
  })
  return (p, t) => {
    group.visible = Math.hypot(p.x - courtSite.origin.x, p.z - courtSite.origin.z) < 339
    monument.visible = group.visible
    time.value = t
  }
}

export function metroPaving(c) {
  c.save()
  c.translate(courtSite.origin.x, courtSite.origin.z)
  c.rotate(courtSite.angle)
  c.beginPath()
  // Up to Nalbandyan Street, not over it.
  c.moveTo(-44.3, -13.7)
  c.lineTo(-31.3, -33.7)
  c.lineTo(19, -36)
  c.lineTo(66, 14)
  c.lineTo(46, 58)
  c.lineTo(-42, 46)
  c.closePath()
  c.clip()
  c.fillStyle = '#927964'
  c.fillRect(-46, -39, 117, 101)
  for (let j = 0; j < 16; j++) {
    c.rotate(PI / 8)
    c.fillStyle = j % 2 ? '#735f54' : '#bba088'
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(42, -8.35)
    c.lineTo(42, 8.35)
    c.fill()
    c.fillStyle = '#d1bba8'
    c.fillRect(41, -8.3, 0.48, 16.6)
  }
  c.fillStyle = '#49362e38'
  for (let j = -42; j < 68; j += 1.5) {
    c.fillRect(j, -42, 0.066, 108)
    c.fillRect(-48, j, 118, 0.057)
  }
  c.fillStyle = '#efd9b8'
  for (const z of [18.51, 24.89]) c.fillRect(-45, z, 26, 0.31)
  c.restore()
}

// Angular stone plinth, cast coat and the flag folded around the pedestal.
function aramMonument() {
  const metal = 0x473830,
    shade = 0x312a26,
    highlight = 0x746150
  const { loft, limb, face, finish } = sculptor(metal, shade, highlight)
  box(basalt, 0, 0.067, 0, 4.5, 0.192, 3.81)
  for (const d of sides) {
    box(cream, d * 3.3, 0.438, 0, 5.58, 0.516, 2.23, null, 0, 0, -d * 0.113)
    box(0x8c4636, d * 3.3, 0.768, 0, 5.59, 0.133, 2.28, null, 0, 0, -d * 0.113)
  }
  const cloth = (a, y) => {
    const t = y / 4.71,
      r = (1 + 0.119 * Math.sin(7 * a + t * 4)) * (1.54 - t * 0.73)
    return [
      r * Math.cos(a) + 0.39 * t,
      y + 0.261 * t * Math.cos(a),
      0.728 * r * Math.sin(a) + 0.89 * (1 - t) ** 2,
    ]
  }
  for (const [tint, lo, hi] of [
    [0xe99732, 0.128, 2.07],
    [0x40517a, 2.07, 3.22],
    [0x842b2d, 3.22, 4.71],
  ]) {
    const positions = []
    for (let j = 0; j < 56; j++)
      for (let i = 0; i < 5; i++) {
        const a = (j * TAU) / 56,
          b = ((j + 1) * TAU) / 56,
          y = lo + ((hi - lo) * i) / 5,
          h = y + (hi - lo) / 5
        positions.push(
          ...cloth(a, y),
          ...cloth(a, h),
          ...cloth(b, y),
          ...cloth(b, y),
          ...cloth(a, h),
          ...cloth(b, h),
        )
      }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geo.computeVertexNormals()
    mesh(geo, std(tint, { side: T.DoubleSide, roughness: 0.73 }))
  }
  loft(
    [
      [0.4, 3.93, 0, 0.927, 0.561],
      [0.43, 4.81, 0, 0.653, 0.479],
      [0.28, 5.77, -0.045, 0.911, 0.48],
      [0.25, 5.985, -0.046, 0.928, 0.44],
      [0.24, 6.097, 0, 0.38, 0.281],
      [0.231, 6.37, 0.033, 0.24],
    ],
    0.061,
  )
  face(0.207, 6.573, 0.077, 0.494, -0.35, true, -0.081)
  for (const d of sides) {
    const elbow = [0.32 + d * 0.966, 4.89, 0.332]
    limb(metal, [0.245 + d * 0.754, 5.874, 0.021], elbow, 0.292)
    limb(highlight, elbow, [0.23 + d * 0.471, 5.12, 0.72], 0.217)
    orb(metal, 0.212 + 0.433 * d, 5.132, 0.691, 0.207, 0.16, 0.222)
    limb(shade, [0.24 + d * 0.334, 5.99, 0.398], [0.27, 5.33, 0.542], 0.095)
  }
  finish('Արամ Մանուկյան')
  solid(0, 0, 11.62, 2.39, 0, 0.97)
  solid(0.2, 0, 2, 2, 0.86, 6.31)
}

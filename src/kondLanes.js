import { paintedCorner } from './paintedCorner.js'
import * as T from 'three'
import { mesh, box, paint, std } from './engine.js'
import { streets, east, south } from './streets.js'
import { frame } from './sites.js'
import { elevation } from './elevation.js'
import { flights, simeonStair } from './kondSteps.js'

const iron = 0x513628
function stair(site, base, a) {
  const yaw = -Math.atan2(a.nz, a.nx)
  const at = (u, v) => site.local(a.x + u * a.nx - v * a.nz, a.z + u * a.nz + v * a.nx)
  const { run, half, treads } = a
  for (let i = 0; i < treads.length; i++) {
    const u = run * (i + 0.5),
      p = at(u, 0),
      y = treads[i] - base
    box(
      [0x9e8a76, 0xa09081, 0xa69683][i % 3],
      p.x,
      y - 0.286,
      p.z,
      run + 0.004,
      0.572,
      half * 2,
      null,
      0,
      yaw,
    )
    const lip = at(u - run * 0.49, 0)
    box(0xc7b8a1, lip.x, y - 0.029, lip.z, 0.054, 0.057, half * 2 + 0.043, null, 0, yaw)
  }
  // The open steps at Paronyan have a narrow stone curb instead of railings.
  if (a === simeonStair) {
    for (const s of [-1, 1]) {
      const p = at(a.length / 2, s * (half + 0.079))
      const rise = treads.at(-1) - treads[0]
      box(
        0x8b7865,
        p.x,
        (treads[0] + treads.at(-1)) / 2 - base - 0.057,
        p.z,
        Math.hypot(a.length, rise),
        0.415,
        0.16,
        null,
        0,
        yaw,
        Math.atan2(rise, a.length),
      )
    }
    return
  }
  const n = Math.ceil(a.length / 1.9)
  for (const side of [-1, 1]) {
    let prev
    for (let j = 0; j <= n; j++) {
      const u = (a.length * j) / n,
        v = side * (half - 0.067)
      const p = at(u, v)
      const y = elevation(a.x + u * a.nx, a.z + u * a.nz) - base
      box(iron, p.x, y + 0.427, p.z, 0.058, 1.334, 0.058, null, 0, yaw)
      if (prev)
        for (const dy of [0.54, 1.064])
          box(
            iron,
            (p.x + prev.x) / 2,
            (y + prev.y) / 2 + dy,
            (p.z + prev.z) / 2,
            Math.hypot(a.length / n, y - prev.y) + 0.035,
            0.066,
            0.066,
            null,
            0,
            yaw,
            Math.atan2(y - prev.y, a.length / n),
          )
      prev = { ...p, y }
    }
  }
}

// Original wall painting for a blank bay, in the spirit of Kond's painted
// lanes. Expose patches of masonry through the pigment.
function mural(site, base) {
  const map = paint(1536, 512, (c, w, h) => {
    c.scale(w / 900, h / 300)
    const path = (colour, d) => {
      c.fillStyle = colour
      c.fill(new Path2D(d))
    }
    path(
      '#166974',
      'M16 205 Q-4 100 122 50 L319 33 L510 19 L782 30 L862 76 L886 234 L759 285 L226 276 L40 256Z',
    )
    path('#e9ac41', 'M17 212 L171 82 L323 198 L448 120 L570 254 L255 275 L24 249Z')
    path('#eed5a3', 'M26 218 L133 138 L170 165 L240 90 L362 219 L163 195Z')
    for (const [x, y, r] of [
      [686, 166, 87],
      [242, 206, 51],
      [405, 155, 82],
    ]) {
      c.save()
      c.translate(x, y)
      c.scale(r / 90, r / 90)
      path(
        '#822938',
        'M-35 -81 L-26 -132 L0 -106 L24 -136 L33 -80 Q113 -53 87 44 Q51 103 -38 81 Q-115 58 -90 -35 Q-78 -63 -35 -81',
      )
      path('#ef4931', 'M-15 -74 Q66 -88 78 -17 Q91 74 2 81 Q-70 78 -80 11 Q-89 -53 -15 -74')
      for (let j = 0; j < 19; j++) {
        const a = 2.4 * j,
          d = 12 * Math.sqrt(j)
        c.fillStyle = j % 3 ? '#8a2638' : '#ecab3d'
        c.beginPath()
        c.ellipse(d * Math.cos(a), d * Math.sin(a), 7, 11, a, 0, Math.PI * 2)
        c.fill()
      }
      c.restore()
    }
    path('#f5d797', 'M286 257 Q392 221 449 176 Q509 49 590 80 L680 97 L592 119 Q543 248 385 226Z')
    path('#252a46', 'M327 44 Q444 125 504 132 Q395 169 327 44 M564 91 L575 99 L564 105 L557 96Z')
    path('#e09224', 'M371 118 Q449 159 524 140 Q392 238 371 118')
    path('#96a85a', 'M752 68 Q833 8 855 43 Q845 121 752 68 M604 251 Q724 263 809 184 Q814 274 604 251')
    c.font = 'bold 37px sans-serif'
    c.fillStyle = '#faf1c0'
    c.fillText('ԿՈՆԴ', 72, 106)
    c.globalCompositeOperation = 'destination-out'
    for (let i = 0; i < 16038; i++)
      c.fillRect(Math.random() * 900, Math.random() * 300, Math.random() * 3, Math.random() * 2)
  })
  const loc = frame(east - 1055.1, south + 285.1, 0.1686)
  const { x, z } = loc.world(0, 0.086),
    p = site.local(x, z)
  const art = mesh(
    new T.PlaneGeometry(8.44, 2.63),
    std(0xffffff, { map, alphaTest: 0.46 }),
    p.x,
    elevation(x, z) - base + 1.733,
    p.z,
    false,
  )
  art.rotation.y = -loc.angle
}
const colours = [0x743735, 0xe8ded1, 0x638198, 0xf1e8d8, 0xb54833, 0x3a434f, 0xd2ad92]
// Span the actual gap between the two walls. The service loop drops
// lower than the other cable between the same two attachment points.
function serviceWires(site, base, x, z, nx, nz, l, r) {
  const span = l + r,
    angle = -Math.atan2(nz, nx)
  const p = site.local(x, z)
  const floor = (s) => elevation(x + nx * s, z + nz * s) - base
  const low = floor(-l) + 5.014,
    high = floor(r) + 5.337
  for (const end of [-l, r]) {
    const u = end - Math.sign(end) * 0.12,
      top = end < 0 ? low : high
    box(
      0x66554a,
      p.x + u * nx,
      (top + floor(u) + 1.91) / 2,
      p.z + u * nz,
      0.099,
      top - floor(u) - 1.72,
      0.109,
      null,
      0,
      angle,
    )
    box(iron, p.x + u * nx, top, p.z + u * nz, 0.144, 0.119, 0.523, null, 0, angle)
  }
  for (const [offset, sag] of [
    [0.18, 0.469],
    [-0.18, 0.829],
  ]) {
    const y = (t) => low + (high - low) * t - sag * 4 * t * (1 - t)
    for (let j = 0; j < 8; j++) {
      const u = (span * (j + 0.5)) / 8 - l
      const a = y(j / 8),
        b = y((j + 1) / 8)
      box(
        iron,
        p.x + u * nx - nz * offset,
        (a + b) / 2,
        p.z + u * nz + nx * offset,
        Math.hypot(span / 8, b - a) + 0.018,
        0.028,
        0.028,
        null,
        0,
        angle,
        Math.atan2(b - a, span / 8),
        false,
      )
    }
  }
}
function lines(site, base) {
  const animated = [],
    used = []
  const fabrics = colours.map((c) => std(c, { side: T.DoubleSide }))
  const towels = []
  for (let i = 0; i < 4; i++) {
    const g = new T.PlaneGeometry(0.524 + i * 0.072, 0.734 + i * 0.121, 15, 5)
    g.translate(0, -(0.734 + i * 0.121) / 2, 0)
    const p = g.attributes.position
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k),
        y = p.getY(k)
      p.setZ(k, Math.sin(x * 29 + 1.82 * y) * (0.041 - 0.018 * y) + y * y * 0.073)
      p.setY(k, y + y * 0.017 * Math.sin(x * 18))
    }
    g.computeVertexNormals()
    towels.push(g)
  }
  for (const e of streets.edges) {
    const simeon = e.street.en === 'Simeon Yerevantsi Street'
    if (e.length < 4.75 || (!simeon && (!/^(Kond|Rustaveli)/.test(e.street.en) || e.street.w > 6))) continue
    const x = (e.a.x + e.b.x) / 2,
      z = (e.a.z + e.b.z) / 2
    if (used.some((p) => Math.hypot(p.x - x, p.z - z) < 13.5)) continue
    const nx = -e.nz,
      nz = e.nx
    const origin = { x, z, y: elevation(x, z) + 1.63 }
    const [l, r] = [-1, 1].map((k) => streets.rayDistance(origin, { x: nx * k, z: nz * k, y: 0 }, 9.5))
    if (Math.max(l, r) > 8.92 || l + r < 3.35) continue
    used.push({ x, z })
    if (simeon) {
      serviceWires(site, base, x, z, nx, nz, l, r)
      continue
    }
    const p = site.local(x, z),
      len = l + r,
      angle = -Math.atan2(nz, nx)
    const point = (t) => {
      const u = t * len - l
      return {
        x: p.x + nx * u,
        z: p.z + nz * u,
        y: elevation(x + nx * u, z + nz * u) - base + 4.19 + 0.46 * (2 * t - 1) ** 2,
      }
    }
    let a = point(0)
    for (let j = 1; j <= 10; j++) {
      const b = point(j / 10)
      for (const offset of [0, 1.082])
        box(
          iron,
          (a.x + b.x) / 2,
          (a.y + b.y) * 0.5 + offset,
          (a.z + b.z) / 2,
          Math.hypot(len / 10, b.y - a.y) + 0.011,
          0.016,
          0.016,
          null,
          0,
          angle,
          Math.atan2(b.y - a.y, len / 10),
          false,
        )
      a = b
    }
    for (const end of [0, 1]) {
      const q = point(end)
      box(iron, q.x, q.y - 0.2, q.z, 0.072, 2.67, 0.072)
    }
    const n = Math.min(7, Math.floor((len - 1.18) / 0.841))
    for (let k = 0; k < n; k++) {
      const i = k + used.length * 3
      const q = point(0.5 + (0.86 / len) * (k + 0.5 - n / 2))
      const item = mesh(towels[i % 4], fabrics[i % 7], q.x, q.y, q.z)
      item.rotation.order = 'YXZ'
      item.rotation.y = angle
      animated.push(item)
      for (const s of [-1, 1])
        box(0xbf905c, q.x + nx * 0.202 * s, q.y, q.z + nz * 0.202 * s, 0.023, 0.088, 0.039, null, 0, angle)
    }
  }
  return animated
}
export function kondLanes(build) {
  const site = frame(east - 1040, south + 320, 0),
    base = elevation(site.origin.x, site.origin.z)
  let cloth
  const group = build(site, 'Կոնդ', () => {
    for (const a of flights) stair(site, base, a)
    stair(site, base, simeonStair)
    mural(site, base)
    paintedCorner(site, base)
    cloth = lines(site, base)
  })
  return (p, t) => {
    group.visible = Math.hypot(p.x - site.origin.x, p.z - site.origin.z) < 443
    if (!group.visible) return
    for (let j = 0; j < cloth.length; j++)
      cloth[j].rotation.x = 0.16 + 0.17 * Math.sin(1.72 * t + j * 0.73) + 0.082 * Math.sin(2.6 * t + j * 0.46)
  }
}

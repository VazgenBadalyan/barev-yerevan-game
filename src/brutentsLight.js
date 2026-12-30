// The light of the workshop. A white room lives from the light that goes from wall to wall,
// so that is worked out once, when the room is built: what comes in through each pane, what
// the walls, the orange corner and the sunny floor throw back, and separately the lamps of
// the evening. Both stay in the shapes. The sun itself is a real light with real shadows,
// because it moves.
import * as T from 'three'
import { phone } from './engine.js'

const { PI, abs, max, min, floor, ceil, sqrt, hypot } = Math

// box: [x0, x1, y0, y1, z0, z1] of the room. panes: [{ x, y, w, h, light: [r, g, b] }] in the
// wall at z0. lamps: [{ x, y, z, light: [r, g, b] }]. blocks: [x0, x1, y0, y1, z0, z1], what
// keeps light away. paint(side, x, y, z): the colour of a wall. sun: { to: Vector3, light }
// for the light that the sunny floor throws back.
export function roomLight({ box, panes, lamps, blocks, paint, sun }) {
  const [x0, x1, y0, y1, z0, z1] = box, B = blocks.length, wall = new Float32Array(B * 6)
  blocks.forEach((b, i) => wall.set(b, i * 6))
  // Is something between two points?
  function hidden(ax, ay, az, bx, by, bz) {
    const dx = bx - ax, dy = by - ay, dz = bz - az
    for (let i = 0; i < wall.length; i += 6) {
      let lo = 0.015, hi = 0.985
      if (abs(dz) > 1e-6) {
        const a = (wall[i + 4] - az) / dz, b = (wall[i + 5] - az) / dz
        lo = max(lo, a < b ? a : b)
        hi = min(hi, a < b ? b : a)
        if (lo >= hi) continue
      } else if (az <= wall[i + 4] || az >= wall[i + 5]) continue
      if (abs(dx) > 1e-6) {
        const a = (wall[i] - ax) / dx, b = (wall[i + 1] - ax) / dx
        lo = max(lo, a < b ? a : b)
        hi = min(hi, a < b ? b : a)
        if (lo >= hi) continue
      } else if (ax <= wall[i] || ax >= wall[i + 1]) continue
      if (abs(dy) > 1e-6) {
        const a = (wall[i + 2] - ay) / dy, b = (wall[i + 3] - ay) / dy
        lo = max(lo, a < b ? a : b)
        hi = min(hi, a < b ? b : a)
        if (lo >= hi) continue
      } else if (ay <= wall[i + 2] || ay >= wall[i + 3]) continue
      return true
    }
    return false
  }
  // What comes straight from the panes to a point that looks along n.
  function straight(x, y, z, nx, ny, nz, out, seen) {
    let r = 0, g = 0, b = 0
    for (let i = 0; i < panes.length; i++) {
      if (seen && !seen[i]) continue
      const p = panes[i], dx = p.x - x, dy = p.y - y, dz = z0 - z, d2 = dx * dx + dy * dy + dz * dz, d = sqrt(d2)
      // The light wraps a little round an edge, because a pane is wide.
      const face = ((dx * nx + dy * ny + dz * nz) / d + 0.12) / 1.12, from = -dz / d
      if (face <= 0 || from <= 0) continue
      // Up there is the sky, down there are only roofs.
      const area = p.w * p.h, e = (face * from * area * max(0.4, min(1, 0.72 + (1.6 * dy) / d))) / (PI * d2 + area)
      if (!seen && hidden(x + nx * 0.03, y + ny * 0.03, z + nz * 0.03, p.x, p.y, z0)) continue
      r += e * p.light[0]
      g += e * p.light[1]
      b += e * p.light[2]
    }
    out[0] = r
    out[1] = g
    out[2] = b
  }
  function lamped(x, y, z, nx, ny, nz, out, seen) {
    let r = 0, g = 0, b = 0
    for (let i = 0; i < lamps.length; i++) {
      if (seen && !seen[i]) continue
      const p = lamps[i], dx = p.x - x, dy = p.y - y, dz = p.z - z, d2 = dx * dx + dy * dy + dz * dz, d = sqrt(d2)
      let face = ((dx * nx + dy * ny + dz * nz) / d + 0.15) / 1.15
      if (face <= 0) continue
      // A shade over the bulb: most of it goes down.
      if (p.down) face *= max(0.05, min(1, (dy / d) * 1.6))
      if (!seen && hidden(x + nx * 0.03, y + ny * 0.03, z + nz * 0.03, p.x, p.y, p.z)) continue
      const e = face / (d2 + 0.12)
      r += e * p.light[0]
      g += e * p.light[1]
      b += e * p.light[2]
    }
    out[0] = r
    out[1] = g
    out[2] = b
  }

  // The walls in pieces of about a metre, and what each throws back in the end.
  const step = phone ? 1.3 : 0.9, P = []
  const spread = (a, b) => {
    const n = max(1, ceil((b - a) / step)), s = (b - a) / n
    return Array.from({ length: n }, (_, i) => [a + (i + 0.5) * s, s])
  }
  const sides = [
    ['floor', spread(x0, x1), spread(z0, z1), (u, v) => [u, y0, v], [0, 1, 0]],
    ['top', spread(x0, x1), spread(z0, z1), (u, v) => [u, y1, v], [0, -1, 0]],
    ['left', spread(z0, z1), spread(y0, y1), (u, v) => [x0, v, u], [1, 0, 0]],
    ['right', spread(z0, z1), spread(y0, y1), (u, v) => [x1, v, u], [-1, 0, 0]],
    ['back', spread(x0, x1), spread(y0, y1), (u, v) => [u, v, z1], [0, 0, -1]],
    ['front', spread(x0, x1), spread(y0, y1), (u, v) => [u, v, z0], [0, 0, 1]],
  ]
  for (const [side, us, vs, at, n] of sides) for (const [u, du] of us) for (const [v, dv] of vs) P.push({ side, at: at(u, v), n, area: du * dv, du, dv })
  const N = P.length, day = new Float32Array(N * 3), eve = new Float32Array(N * 3), own = new Float32Array(N * 3), out = [0, 0, 0]
  P.forEach(({ side, at: [x, y, z], n, du, dv }, i) => {
    own.set(paint(side, x, y, z), i * 3)
    if (side !== 'front') straight(x, y, z, ...n, out)
    else out.fill(0)
    day.set(out, i * 3)
    lamped(x, y, z, ...n, out)
    eve.set(out, i * 3)
    // Where the sun falls: a few points of each piece look back at the windows.
    if (!sun || side === 'front') return
    const face = sun.to.x * n[0] + sun.to.y * n[1] + sun.to.z * n[2]
    if (face <= 0) return
    let hit = 0
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      const flat = n[1] !== 0, px = x + (n[0] ? 0 : a * du * 0.33), pz = z + (n[0] ? a * du * 0.33 : flat ? b * dv * 0.33 : 0), py = y + (flat ? 0 : b * dv * 0.33)
      const t = (z0 - pz) / sun.to.z, wx = px + sun.to.x * t, wy = py + sun.to.y * t
      if (t > 0 && panes.some((p) => p.clear && abs(p.x - wx) < p.w / 2 && abs(p.y - wy) < p.h / 2) && !hidden(px + n[0] * 0.03, py + n[1] * 0.03, pz + n[2] * 0.03, wx, wy, z0)) hit++
    }
    for (let c = 0; c < 3; c++) day[i * 3 + c] += (sun.light[c] * face * hit) / 9
  })
  // From wall to wall, five times. A tenth is lost in the things that stand about.
  const share = new Float32Array(N * N)
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const a = P[i], b = P[j], dx = b.at[0] - a.at[0], dy = b.at[1] - a.at[1], dz = b.at[2] - a.at[2], d2 = dx * dx + dy * dy + dz * dz
    if (a.n === b.n) continue
    const ca = dx * a.n[0] + dy * a.n[1] + dz * a.n[2], cb = -(dx * b.n[0] + dy * b.n[1] + dz * b.n[2])
    if (ca > 0 && cb > 0) share[i * N + j] = (ca * cb * b.area) / (d2 * (PI * d2 + b.area))
  }
  function settle(first) {
    let now = Float32Array.from(first)
    for (let round = 0; round < 5; round++) {
      const next = Float32Array.from(first)
      for (let i = 0; i < N; i++) {
        let r = 0, g = 0, b = 0
        for (let j = 0, k = i * N; j < N; j++) {
          const f = share[k + j]
          if (!f) continue
          r += f * now[j * 3] * own[j * 3]
          g += f * now[j * 3 + 1] * own[j * 3 + 1]
          b += f * now[j * 3 + 2] * own[j * 3 + 2]
        }
        next[i * 3] += r * 0.9
        next[i * 3 + 1] += g * 0.9
        next[i * 3 + 2] += b * 0.9
      }
      now = next
    }
    return now.map((v, i) => v * own[i])
  }
  const thrown = [settle(day), settle(eve)]
  // What arrives anywhere in the room from its walls, from six directions, on a coarse grid.
  const nx = phone ? 6 : 8, ny = phone ? 4 : 6, nz = phone ? 8 : 12, cells = nx * ny * nz, grid = [new Float32Array(cells * 18), new Float32Array(cells * 18)]
  const gx = (x1 - x0 - 0.3) / (nx - 1), gy = (y1 - y0 - 0.2) / (ny - 1), gz = (z1 - z0 - 0.3) / (nz - 1)
  for (let i = 0, at = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++, at += 18) {
    const x = x0 + 0.15 + i * gx, y = y0 + 0.1 + j * gy, z = z0 + 0.15 + k * gz
    for (let q = 0; q < N; q++) {
      const p = P[q], dx = p.at[0] - x, dy = p.at[1] - y, dz = p.at[2] - z, d2 = dx * dx + dy * dy + dz * dz, d = sqrt(d2)
      const c = -(dx * p.n[0] + dy * p.n[1] + dz * p.n[2]) / d
      if (c <= 0) continue
      const w = (c * p.area) / (PI * d2 + p.area), way = [dx / d, dy / d, dz / d]
      for (let a = 0; a < 3; a++) {
        const f = abs(way[a]) * w, to = at + (way[a] > 0 ? a : a + 3) * 3
        for (let s = 0; s < 2; s++) for (let l = 0; l < 3; l++) grid[s][to + l] += f * thrown[s][q * 3 + l]
      }
    }
  }
  function around(which, x, y, z, ax, ay, az, out) {
    const g = grid[which], fx = max(0, min(nx - 1.001, (x - x0 - 0.15) / gx)), fy = max(0, min(ny - 1.001, (y - y0 - 0.1) / gy)), fz = max(0, min(nz - 1.001, (z - z0 - 0.15) / gz))
    const i = floor(fx), j = floor(fy), k = floor(fz), tx = fx - i, ty = fy - j, tz = fz - k
    const wx = ax * ax, wy = ay * ay, wz = az * az, ox = ax > 0 ? 0 : 9, oy = ay > 0 ? 3 : 12, oz = az > 0 ? 6 : 15
    out[0] = out[1] = out[2] = 0
    for (let c = 0; c < 8; c++) {
      const a = c & 1, b = (c >> 1) & 1, d = c >> 2, w = (a ? tx : 1 - tx) * (b ? ty : 1 - ty) * (d ? tz : 1 - tz)
      if (!w) continue
      const at = (((i + a) * ny + j + b) * nz + k + d) * 18
      for (let l = 0; l < 3; l++) out[l] += w * (wx * g[at + ox + l] + wy * g[at + oy + l] + wz * g[at + oz + l])
    }
  }
  // How open a place is: nooks between things are darker.
  const rays = phone ? [] : [[0, 1, 0], [0.8, 0.6, 0], [-0.8, 0.6, 0], [0, 0.6, 0.8], [0, 0.6, -0.8], [0.66, 0.3, 0.66], [-0.66, 0.3, 0.66], [0.66, 0.3, -0.66], [-0.66, 0.3, -0.66]]
  function open(x, y, z, ax, ay, az) {
    if (!rays.length) return 1
    // Two directions along the surface.
    const steep = abs(ay) > 0.9, l = steep ? hypot(ay, az) : hypot(ax, az), tx = steep ? 0 : az / l, ty = steep ? az / l : 0, tz = steep ? -ay / l : -ax / l
    const sx = ay * tz - az * ty, sy = az * tx - ax * tz, sz = ax * ty - ay * tx
    let free = 0
    for (const [a, b, c] of rays) {
      const dx = tx * a + ax * b + sx * c, dy = ty * a + ay * b + sy * c, dz = tz * a + az * b + sz * c
      const ox = x + ax * 0.02, oy = y + ay * 0.02, oz = z + az * 0.02
      if (!hidden(ox, oy, oz, ox + dx * 0.9, oy + dy * 0.9, oz + dz * 0.9)) free++
      else if (!hidden(ox, oy, oz, ox + dx * 0.25, oy + dy * 0.25, oz + dz * 0.25)) free += 0.4
    }
    return 0.28 + (0.72 * free) / rays.length
  }

  const a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0], d = [0, 0, 0]
  const self = {
    hidden, around,
    // Writes the light into every corner of a group that heap() made.
    bake(group) {
      for (const o of group.children) {
        const { position: p, normal: n, glow } = o.geometry.attributes, count = p.count, lamp = new Float32Array(count * 3), P = p.array, M = n.array, G = glow.array
        // Corners of neighbouring faces ask for the same light. The answer is kept.
        const known = new Map()
        for (let i = 0; i < count * 3; i += 3) {
          const x = P[i], y = P[i + 1], z = P[i + 2], l = hypot(M[i], M[i + 1], M[i + 2]) || 1, ax = M[i] / l, ay = M[i + 1] / l, az = M[i + 2] / l
          const key = ((((Math.round(x * 40) + 512) * 1024 + Math.round(y * 40) + 256) * 1024 + Math.round(z * 40) + 512) * 9 + Math.round(ax * 1.4) + 1) * 81 + (Math.round(ay * 4) + 4) * 9 + Math.round(az * 4) + 4
          const before = known.get(key)
          if (before !== undefined) {
            for (let k = 0; k < 3; k++) {
              G[i + k] = G[before + k]
              lamp[i + k] = lamp[before + k]
            }
            continue
          }
          known.set(key, i)
          const free = open(x, y, z, ax, ay, az)
          straight(x, y, z, ax, ay, az, a)
          around(0, x, y, z, ax, ay, az, b)
          lamped(x, y, z, ax, ay, az, c)
          around(1, x, y, z, ax, ay, az, d)
          for (let k = 0; k < 3; k++) {
            G[i + k] = a[k] + b[k] * free
            lamp[i + k] = c[k] + d[k] * free
          }
        }
        o.geometry.setAttribute('lampGlow', new T.BufferAttribute(lamp, 3))
      }
      return group
    },
    // The same for one small thing, asked once for its middle: which panes and lamps it sees.
    // Then light(x, y, z, nx, ny, nz, day, eve) is quick for each of its corners.
    around3(x, y, z) {
      const panesSeen = panes.map((p) => !hidden(x, y, z, p.x, p.y, z0)), lampsSeen = lamps.map((p) => !hidden(x, y, z, p.x, p.y, p.z))
      // Half a shadow is likelier than a whole one for something round.
      return (ax, ay, az, day, eve) => {
        straight(x, y, z, ax, ay, az, a, panesSeen)
        around(0, x, y, z, ax, ay, az, b)
        lamped(x, y, z, ax, ay, az, c, lampsSeen)
        around(1, x, y, z, ax, ay, az, d)
        for (let k = 0; k < 3; k++) {
          day[k] = a[k] + b[k]
          eve[k] = c[k] + d[k]
        }
      }
    },
  }
  return self
}

// Surfaces that carry this light. One set of numbers for all of them:
//   day, lamp  colours that the two lights are multiplied with (they change with the hour)
//   shine      how bright the room is that glaze and steel mirror
export function litSurfaces({ box, eye }) {
  const all = [], common = {
    dayLight: { value: new T.Color(1, 1, 1) },
    lampLight: { value: new T.Color(0, 0, 0) },
    shine: { value: 1 },
    roomLow: { value: new T.Vector3(box[0], box[2], box[4]) },
    roomHigh: { value: new T.Vector3(box[1], box[3], box[5]) },
    roomEye: { value: eye },
    // How wide the picture of the sun is in its shadow map, for each metre behind the window.
    sunWide: { value: 0 },
    time: { value: 0 },
  }
  const chunk = T.ShaderChunk
  // The sun is no point: the farther behind the window, the softer the edge of its shadow.
  const sunlight = `
uniform vec3 dayLight, lampLight, roomLow, roomHigh, roomEye;
uniform float shine, sunWide;
varying vec3 vDay, vLamp, vRoom;
vec3 inRoom(vec3 r) {
  vec3 a = (roomHigh - vRoom) / r, b = (roomLow - vRoom) / r, m = max(a, b);
  return vRoom + r * min(min(m.x, m.y), m.z) - roomEye;
}
`
  const direct = `
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
IncidentLight directLight;
#if NUM_DIR_LIGHTS > 0
{
  getDirectionalLightInfo( directionalLights[ 0 ], directLight );
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  if (receiveShadow) {
    DirectionalLightShadow q = directionalLightShadows[ 0 ];
    ${phone
      ? 'directLight.color *= getShadow( directionalShadowMap[ 0 ], q.shadowMapSize, q.shadowIntensity, q.shadowBias, q.shadowRadius, vDirectionalShadowCoord[ 0 ] );'
      : `vec3 at = vDirectionalShadowCoord[ 0 ].xyz / vDirectionalShadowCoord[ 0 ].w;
    float wide = max(1.4 / q.shadowMapSize.x, sunWide * (vRoom.z - roomLow.z)), lit = 0.;
    float turn = 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
    if (at.z < 1. && dot(directLight.color, vec3(1.)) > 0.) {
      for (int i = 0; i < 16; i++) {
        float r = sqrt((float(i) + .5) / 16.), w = float(i) * 2.39996 + turn;
        lit += texture2DCompare( directionalShadowMap[ 0 ], at.xy + vec2(cos(w), sin(w)) * r * wide, at.z + q.shadowBias );
      }
      lit /= 16.;
    }
    directLight.color *= lit;`}
  }
  #endif
  RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
}
#endif
vec3 iblIrradiance = vec3( 0.0 );
// At the edge of a shape these numbers can run a little below nothing.
vec3 here = max( vDay * dayLight + vLamp * lampLight, vec3( 0. ) );
// An eye that stands in the room opens for its darker end: the light is even, but never flat.
here *= 1.32 * pow( max( here.r, max( here.g, here.b ) ) + .004, -.46 );
vec3 irradiance = here * PI;
vec3 radiance = vec3( 0.0 );
vec3 clearcoatRadiance = vec3( 0.0 );
`
  function surface(options = {}) {
    const { mirror = 1, vertex = '', extra = '', name = 'room', uniforms = {}, ...more } = options
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, envMapIntensity: mirror, ...more })
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, common, uniforms)
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec3 glow, lampGlow;\nuniform float time;\nvarying vec3 vDay, vLamp, vRoom;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvDay = glow; vLamp = lampGlow;\n${vertex}\nvRoom = (modelMatrix * vec4(transformed, 1.)).xyz;`)
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\n' + sunlight)
        .replace('#include <envmap_physical_pars_fragment>', chunk.envmap_physical_pars_fragment.replace('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );', 'reflectVec = inRoom( inverseTransformDirection( reflectVec, viewMatrix ) );'))
        .replace('#include <lights_fragment_begin>', direct + extra)
        // The light of the walls is in the shapes already. Only the mirror picture is left,
        // and dark corners do not shine.
        .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\niblIrradiance = vec3( 0.0 );\nradiance *= shine * min( 1., .1 + .6 * dot( here, vec3( .5 ) ) );')
    }
    m.customProgramCacheKey = () => name
    all.push(m)
    return m
  }
  return { surface, all, common }
}

// What a blade leaves behind: a thin white line on the ice that stays, a scraped place where
// somebody stopped, and the dust that flies up. One mesh for all lines, one for all dust.
import * as T from 'three'

const { min, max, hypot, random, PI, sin, cos, abs } = Math

const vertexShader = `
attribute vec4 way;   // to the side (x, z), half the width, how white
varying float vWhite; varying vec2 vAt; varying float vAcross; varying float vWide;
uniform float pixel;
#include <fog_pars_vertex>
void main(){
  vec4 seen = modelViewMatrix * vec4(position, 1.);
  // Far away a line is never thinner than a pixel, only paler. So it does not flicker.
  float thin = max(way.z, -seen.z * pixel * .62);
  vWhite = way.w * way.z / thin;
  vWide = thin;
  vec3 p = position + vec3(way.x, 0., way.y) * thin;
  vAcross = uv.x; vAt = p.xz;
  vec4 mvPosition = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`
const fragmentShader = `
varying float vWhite; varying vec2 vAt; varying float vAcross; varying float vWide;
uniform vec3 tint; uniform float strength; uniform float glow;
#include <fog_pars_fragment>
float hash(vec2 p){ return fract(sin(dot(floor(p), vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  float edge = 1. - abs(vAcross);
  float a = vWhite * strength;
  // A wide line is scraped ice: many fine scratches beside each other.
  float broad = smoothstep(.02, .06, vWide);
  float grain = .55 + .45 * hash(vAt * 90.) ;
  a *= mix(smoothstep(0., .45, edge), smoothstep(0., .3, edge) * grain * .75, broad);
  if (glow > 0.) a = strength * vWhite * smoothstep(0., .9, edge);
  if (a < .004) discard;
  gl_FragColor = vec4(tint, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`
const above = 0.003

function ribbonMaterial(tint, strength, glow = 0) {
  return new T.ShaderMaterial({
    vertexShader, fragmentShader, transparent: true, depthWrite: false, fog: true, side: T.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), tint: { value: new T.Color(tint) }, strength: { value: strength }, pixel: { value: 0.0016 }, glow: { value: glow } },
  })
}
function ribbon(count) {
  const g = new T.BufferGeometry()
  const position = new T.BufferAttribute(new Float32Array(count * 12), 3).setUsage(T.DynamicDrawUsage), way = new T.BufferAttribute(new Float32Array(count * 16), 4).setUsage(T.DynamicDrawUsage)
  const uv = new Float32Array(count * 8), index = new Uint32Array(count * 6)
  for (let i = 0; i < count; i++) {
    uv.set([-1, 0, 1, 0, -1, 1, 1, 1], i * 8)
    index.set([0, 1, 2, 1, 3, 2].map((k) => k + i * 4), i * 6)
  }
  g.setAttribute('position', position)
  g.setAttribute('way', way)
  g.setAttribute('uv', new T.BufferAttribute(uv, 2))
  g.setIndex(new T.BufferAttribute(index, 1))
  g.setDrawRange(0, 0)
  const piece = (i, a, b, white) => {
    const dx = b.x - a.x, dz = b.z - a.z, l = hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l
    // The ends of two pieces share their direction, so the line has no gaps in a curve.
    const ax = a.nx ?? nx, az = a.nz ?? nz
    position.array.set([a.x, above, a.z, a.x, above, a.z, b.x, above, b.z, b.x, above, b.z], i * 12)
    way.array.set([-ax, -az, a.w, a.k * white, ax, az, a.w, a.k * white, -nx, -nz, b.w, b.k * white, nx, nz, b.w, b.k * white], i * 16)
    b.nx = nx
    b.nz = nz
  }
  return { g, position, way, piece }
}

export function iceTracks(scene, { phone = false, count = phone ? 3500 : 9000 } = {}) {
  const { g, position, way, piece } = ribbon(count), material = ribbonMaterial(0xf4f9fb, 0.62)
  const mesh = new T.Mesh(g, material)
  mesh.frustumCulled = false
  mesh.renderOrder = 4
  mesh.name = 'Blade tracks'
  scene.add(mesh)
  let head = 0, full = false, low = Infinity, high = -1
  const lines = new Map()
  const rings = []
  return {
    mesh,
    // One blade of somebody: who, where it is now, how wide it marks the ice and how
    // white. Called every picture; a new piece begins every few centimetres.
    mark(who, x, z, on, wide = 0.0055, white = 1) {
      const last = lines.get(who)
      if (!on) return last && lines.delete(who)
      const now = { x, z, w: wide, k: white }
      if (!last) return lines.set(who, now)
      const d = hypot(x - last.x, z - last.z)
      if (d > 3) return lines.set(who, now)
      if (d < (wide > 0.03 ? 0.04 : 0.09)) return
      piece(head, last, now, 1)
      low = min(low, head)
      high = max(high, head)
      head++
      if (head >= count) {
        head = 0
        full = true
      }
      lines.set(who, now)
    },
    // A figure that was recognised shines for a moment.
    shine(points) {
      if (points.length < 4) return
      const r = ribbon(points.length - 1), m = ribbonMaterial(0xffd98a, 0.0001, 1)
      const p = points.map(([x, z]) => ({ x, z, w: 0.05, k: 1 }))
      for (let i = 1; i < p.length; i++) r.piece(i - 1, p[i - 1], p[i], 1)
      r.g.setDrawRange(0, (p.length - 1) * 6)
      const q = new T.Mesh(r.g, m)
      q.frustumCulled = false
      q.renderOrder = 5
      scene.add(q)
      rings.push({ mesh: q, t: 0 })
    },
    update(dt, camera, height) {
      material.uniforms.pixel.value = (2 * Math.tan((camera.fov * PI) / 360)) / max(200, height)
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i]
        r.t += dt
        r.mesh.material.uniforms.pixel.value = material.uniforms.pixel.value
        r.mesh.material.uniforms.strength.value = 0.85 * min(1, r.t * 3) * max(0, 1 - r.t / 3.4)
        if (r.t < 3.4) continue
        r.mesh.removeFromParent()
        r.mesh.geometry.dispose()
        r.mesh.material.dispose()
        rings.splice(i, 1)
      }
      if (high < 0) return
      position.clearUpdateRanges()
      way.clearUpdateRanges()
      position.addUpdateRange(low * 12, (high - low + 1) * 12)
      way.addUpdateRange(low * 16, (high - low + 1) * 16)
      position.needsUpdate = way.needsUpdate = true
      g.setDrawRange(0, (full ? count : head) * 6)
      low = Infinity
      high = -1
    },
    clear() {
      head = 0
      full = false
      lines.clear()
      g.setDrawRange(0, 0)
    },
  }
}

// Ice dust: small soft specks that fly, fall and are gone.
export function iceSpray(scene, { phone = false, count = phone ? 220 : 640 } = {}) {
  const g = new T.BufferGeometry(), at = new T.BufferAttribute(new Float32Array(count * 3), 3).setUsage(T.DynamicDrawUsage), look = new T.BufferAttribute(new Float32Array(count * 2), 2).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position', at)
  g.setAttribute('look', look)
  const material = new T.ShaderMaterial({
    transparent: true, depthWrite: false, fog: true,
    uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), size: { value: 600 } },
    vertexShader: `attribute vec2 look; varying float vA; uniform float size;
#include <fog_pars_vertex>
void main(){ vA = look.y; vec4 mvPosition = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mvPosition;
  // A little nearer for the depth only, or the ice cuts every speck in half.
  vec4 front = projectionMatrix * (mvPosition + vec4(0., 0., .3, 0.)); gl_Position.z = front.z / front.w * gl_Position.w;
  gl_PointSize = min(90., look.x * size / -mvPosition.z);
#include <fog_vertex>
}`,
    fragmentShader: `varying float vA;
#include <fog_pars_fragment>
void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = vA * (1. - smoothstep(.15, 1., d)); if (a < .01) discard; gl_FragColor = vec4(.95, .98, 1., a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`,
  })
  const mesh = new T.Points(g, material)
  mesh.frustumCulled = false
  mesh.renderOrder = 6
  mesh.name = 'Ice dust'
  scene.add(mesh)
  const bits = Array.from({ length: count }, () => ({ t: 1, life: 0 }))
  let next = 0, alive = 0
  const throwOne = (x, y, z, vx, vy, vz, size, life, a) => {
    const q = bits[next]
    next = (next + 1) % count
    Object.assign(q, { x, y, z, vx, vy, vz, size, life, a, t: 0 })
    alive = max(alive, life)
  }
  return {
    mesh,
    // n specks from a blade: along (dx, dz), v metres a second, spread like a fan.
    puff(x, z, dx, dz, n, { v = 2, up = 1, wide = 0.5, size = 0.03, life = 0.7, a = 0.8, long = 0.12 } = {}) {
      for (let i = 0; i < n; i++) {
        const k = 0.35 + random() * 0.8, off = (random() - 0.5) * 2 * wide, s = (random() - 0.5) * 2 * long
        throwOne(x - dz * s, 0.01 + random() * 0.03, z + dx * s, (dx * k - dz * off) * v, up * (0.35 + random()), (dz * k + dx * off) * v, size * (0.5 + random()), life * (0.5 + random() * 0.8), a * (0.4 + random() * 0.6))
      }
    },
    update(dt, height) {
      mesh.visible = alive > 0
      if (alive <= 0) return
      alive -= dt
      material.uniforms.size.value = height * 0.95
      for (let i = 0; i < count; i++) {
        const q = bits[i]
        if (q.t >= q.life) {
          look.setXY(i, 0, 0)
          continue
        }
        q.t += dt
        const drag = Math.exp(-dt * 2.6)
        q.vx *= drag
        q.vz *= drag
        q.vy = q.vy * drag - 5.2 * dt
        q.x += q.vx * dt
        q.z += q.vz * dt
        q.y += q.vy * dt
        if (q.y < 0.008) {
          q.y = 0.008
          q.vy = 0
          q.vx *= 0.8
          q.vz *= 0.8
        }
        const u = min(1, q.t / q.life)
        at.setXYZ(i, q.x, q.y, q.z)
        look.setXY(i, q.size * (0.7 + 1.5 * u), q.a * (1 - u) ** 1.3)
      }
      at.needsUpdate = look.needsUpdate = true
    },
  }
}

import * as T from 'three'

const smooth = T.MathUtils.smoothstep
export const sipWindows = [[0.57, 0.87], [0.48, 0.72], [0.65, 0.84]]
export function sipResult(i, sip) {
  const [lo, hi] = sipWindows[i]
  return sip < lo ? 'early' : sip > hi ? 'late' : 'clean'
}

// The food close-up uses plate units. A short, forceful burst turns into
// a thinning stream, then separate beads. Once emitted, drops keep their
// own origin even when the player jerks the dumpling out of the way.
const gravity = 26, floor = 0.045
export function jetDrop(i, origin, side, size, early) {
  const s = i / 77
  const scatter = i % 4 === 1 ? 1 : 0
  const speed = early ? 2.14 : 2.65
  const vy = (early ? -0.89 : 0.27) + scatter * Math.sin(i * 21.4)
  const duration = (vy + Math.sqrt(vy * vy + 2 * gravity * Math.max(0, origin.y - floor))) / gravity
  const radius = size * (early ? 0.116 : 0.084) * (1 - 0.76 * s) * (scatter ? 0.54 : 1)
  return {
    x: origin.x, y: origin.y, z: origin.z,
    vx: side * size * (speed * (1 - 0.52 * s) + 0.35 * Math.cos(8 * s) + scatter * 1.93 * Math.sin(i * 5)),
    vy, vz: -1.56 + 0.49 * Math.sin(6 * s) + scatter * Math.cos(i * 9) * 1.2,
    radius, duration, birth: s * (early ? 0.61 : 0.43),
  }
}

export function liquidPosition(o, d, seconds) {
  const t = Math.min(seconds - d.birth, d.duration)
  o.set(d.x + d.vx * t, Math.max(floor, d.y + d.vy * t - 0.5 * gravity * t * t), d.z + d.vz * t)
  return seconds >= d.birth + d.duration
}

export function brothSpill(scene) {
  // Fresnel rim and two broad kitchen-window reflections. The plate's
  // pattern should still show through the thin parts of the stock.
  const liquid = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: `varying vec3 localNormal;
      void main() {
        localNormal = normalize(normalMatrix * mat3(instanceMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.);
      }`,
    fragmentShader: `varying vec3 localNormal;
      void main() {
        vec3 n=normalize(localNormal);
        float edge=pow(1.-max(0.,n.z),2.);
        float gleam=smoothstep(.948,.997,dot(n,normalize(vec3(-.35,.63,1.)))) +
          .78*smoothstep(.913,.99,dot(n,normalize(vec3(.7,-.14,.8))));
        vec3 stock=mix(vec3(.63,.19,.009),vec3(1.,.54,.062),n.y*.5+.5);
        gl_FragColor=vec4(mix(stock,vec3(1.,.95,.72),clamp(gleam+.32*edge,0.,1.)),
          .53+.21*edge+.32*gleam);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const drops = new T.InstancedMesh(new T.SphereGeometry(1, 12, 9), liquid, 155)
  drops.frustumCulled = false
  drops.count = 0
  drops.renderOrder = 3
  scene.add(drops)
  const bit = new T.Object3D(), start = new T.Vector3(), src = new T.Vector3(), hit = new T.Vector3()
  const beads = [], stains = []
  let landed = false, last = 0
  function put(x, y, z, w, h, depth, angle = 0) {
    bit.position.set(x,y,z)
    bit.scale.set(w,h,depth)
    bit.rotation.z = angle
    bit.updateMatrix()
    drops.setMatrixAt(drops.count++, bit.matrix)
  }
  function draw(origin, index, seconds, kind, size) {
    drops.count = 0
    const spilling = kind && kind !== 'clean'
    if (!spilling) {
      beads.length = 0
      landed = false
      last = 0
    } else {
      const early = kind === 'early'
      const side = (index === 1 ? -1 : 1) * (early ? 1 : -1)
      if (!beads.length) start.copy(origin)
      const count = Math.min(78, Math.floor(77 * seconds / (early ? 0.61 : 0.43)) + 1)
      for (let i = beads.length; i < count; i++) {
        const birth = i / 77 * (early ? 0.61 : 0.43)
        const u = Math.max(0, Math.min(1, (birth - last) / (seconds - last || 1)))
        src.lerpVectors(start, origin, u)
        beads.push(jetDrop(i, src, side, size, early))
      }
      start.copy(origin)
      last = seconds
    }
    let plop = false
    for (let i = 0; i < beads.length; i++) {
      const d = beads[i]
      if (!liquidPosition(hit, d, seconds)) {
        const v = d.vy - gravity * (seconds - d.birth)
        const w = d.radius * (1 + 0.13 * Math.cos(i * 3.2))
        put(hit.x, hit.y, hit.z, w, w * 1.18 + Math.abs(v) * 0.0048, w, Math.atan2(d.vx, -v))
        continue
      }
      const t = seconds - d.birth - d.duration
      if (!landed) {
        landed = plop = true
        stains.push({x: hit.x, z: hit.z, age: 0, size: size * (kind === 'early' ? 1 : 0.79)})
      }
      // Tiny secondary arc after hitting the plate.
      if (i % 3 === 0) {
        const y = (2.92 + Math.sin(i)) * t - gravity * 0.5 * t * t
        const r = d.radius * 0.71
        if (y > 0) put(hit.x + Math.cos(i * 5) * t * 2.48, floor + y,
          hit.z + Math.sin(i * 5) * t * 2.48, r, r * 1.32, r, i)
      }
      if (i % 5 === 1) {
        const r = d.radius * (1 + smooth(t, 0, 0.19))
        put(hit.x, floor, hit.z, r, 0.016, r * 0.87)
      }
    }
    for (const s of stains) {
      if (s === stains.at(-1) && landed) s.age = Math.max(0, seconds - beads[0].duration)
      else s.age = 1
      const spread = s.size * (0.16 + 0.58 * smooth(s.age, 0, 0.5))
      put(s.x, floor, s.z, spread, 0.044, spread * 0.67)
      for (let i = 0; i < 7; i++) {
        const a = i * 2.399
        const r = (i % 2 === 0 ? 0.19 : 0.35) * spread
        put(s.x + Math.cos(a) * spread * 0.85, floor, s.z + Math.sin(a) * spread * 0.61,
          r * 1.18, 0.026, r)
      }
    }
    drops.visible = drops.count > 0
    if (drops.visible) drops.instanceMatrix.needsUpdate = true
    return plop
  }
  return { draw, drops }
}

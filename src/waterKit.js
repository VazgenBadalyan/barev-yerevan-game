import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { flat, PI } from './engine.js'
export function model(build) {
  const parts = []
  build((geo, colour, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const g = geo.index ? geo.toNonIndexed() : geo
    g.deleteAttribute('uv')
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z)
    const tint = new T.Color(colour),
      rgb = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < rgb.length; i += 3) tint.toArray(rgb, i)
    g.setAttribute('color', new T.BufferAttribute(rgb, 3))
    parts.push(g)
  })
  return mergeGeometries(parts)
}
// Use one shared, vertex-coloured mesh per prop. The handles pivot with the
// bucket but its weight hangs below the wrist even on a moving character.
export function pail(color) {
  return model((add) => {
    add(new T.CylinderGeometry(0.171, 0.126, 0.259, 18), color, 0, -0.261)
    add(new T.CylinderGeometry(0.162, 0.162, 0.012, 18), 0x48d9f9, 0, -0.128)
    add(new T.TorusGeometry(0.17, 0.014, 7, 18), 0xfff6db, 0, -0.135, 0, PI / 2)
    add(new T.TorusGeometry(0.149, 0.009, 6, 16), 0xffdba8, 0, -0.288, 0, PI / 2)
    add(new T.TorusGeometry(0.177, 0.012, 6, 16, PI), 0x384358, 0, -0.161)
    add(new T.BoxGeometry(0.131, 0.034, 0.04), color, 0, 0.012)
  })
}
export function blaster() {
  return model((add) => {
    const yellow = 0xffc000,
      blue = 0x00bbd7
    add(new T.BoxGeometry(0.175, 0.16, 0.39), blue, 0, 0, 0.015)
    for (const k of [-1, 1]) {
      add(new T.BoxGeometry(0.064, 0.185, 0.067), 0x19547c, k * 0.111, -0.043, 0, -0.33)
      add(new T.BoxGeometry(0.116, 0.048, 0.093), yellow, k * 0.106, 0.041, 0)
    }
    add(new T.CapsuleGeometry(0.078, 0.203, 5, 12), yellow, 0, 0.097, -0.056, PI / 2)
    // Twin bands around the reservoir, screw cap and moulded grip.
    for (const z of [-0.132, 0.028]) add(new T.TorusGeometry(0.079, 0.008, 5, 14), 0xf49b16, 0, 0.097, z)
    add(new T.CylinderGeometry(0.044, 0.049, 0.023, 14), 0x136da6, 0, 0.182, -0.079)
    for (let j = -2; j <= 2; j++)
      add(new T.BoxGeometry(0.154, 0.012, 0.022), 0x087ead, 0, -0.018 + 0.022 * j, -0.195)
    for (let j = -2; j <= 2; j++)
      add(new T.BoxGeometry(0.182, 0.036, 0.011), 0xffffff, 0, 0.028, -0.131 + 0.022 * j, 0.31)
    add(new T.CylinderGeometry(0.054, 0.073, 0.164, 12), 0x135281, 0, 0, 0.27, PI / 2)
    add(new T.CylinderGeometry(0.074, 0.074, 0.063, 14), 0xff7622, 0, 0, 0.34, PI / 2)
    add(new T.CylinderGeometry(0.028, 0.028, 0.025, 12), 0xfdfce5, 0, 0, 0.379, PI / 2)
  })
}
export function waterFX(root) {
  // An edge reflection and a narrow highlight keep the stream readable
  // against both sunlit pavement and a dark coat, in one instanced draw.
  const water = flat(0xffffff, { transparent: true, opacity: 0.73, depthWrite: false, toneMapped: false })
  water.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 dropNormal;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      mat3 basis=mat3(instanceMatrix);
      vec3 localN=position/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
      dropNormal=normalMatrix*(basis*localN);
    `,
      )
    shader.fragmentShader =
      'varying vec3 dropNormal;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 n=normalize(dropNormal);
      float edge=pow(1.-clamp(abs(n.z),0.,1.),1.45);
      float sparkle=pow(max(0.,dot(n,vec3(-.38,.61,.695))),14.);
      outgoingLight=mix(outgoingLight,vec3(.94,.995,1.),min(1.,.85*edge+sparkle));
      diffuseColor.a*=min(1.3,.6+.54*edge+sparkle);
      #include <opaque_fragment>
    `,
      )
  }
  const drops = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), water, 1180)
  drops.count = 0
  drops.visible = false
  drops.frustumCulled = false
  drops.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(drops)
  const bead = new T.Object3D(),
    white = new T.Color(0xe3fcff),
    aqua = new T.Color(0x86e2fa),
    blue = new T.Color(0x38bbef)
  const up = new T.Vector3(0, 1, 0),
    tangent = new T.Vector3()
  function dot(x, y, z, r, k, s = 1, dx = 0, dy = 1, dz = 0) {
    if (drops.count >= 1180) return
    bead.position.set(x, y, z)
    bead.quaternion.setFromUnitVectors(up, tangent.set(dx, dy, dz).normalize())
    bead.scale.set(r, r * s, r)
    bead.updateMatrix()
    drops.setMatrixAt(drops.count, bead.matrix)
    drops.setColorAt(drops.count++, k % 3 === 0 ? white : k % 3 === 1 ? aqua : blue)
  }
  const arcs = [],
    bursts = []
  function arc(from, to, size = 1, duration = 0.3, high = 0.55, delay = 0, onLand = null, source = null) {
    arcs.push({
      from: from.clone(),
      to: to.clone(),
      size,
      duration,
      high,
      age: -delay,
      onLand,
      source,
      origin: source?.clone(),
    })
  }
  function burst(pos, size = 1) {
    bursts.push({ pos, size, age: 0 })
  }
  function tick(dt) {
    if (!drops.count && !arcs.length && !bursts.length) return
    drops.count = 0
    for (let j = arcs.length - 1; j >= 0; j--) {
      const e = arcs[j],
        { from, to, size, duration, high } = e
      e.age += dt
      if (e.age < 0) continue
      // Keep the near end attached to the moving hand or car. Let the
      // far end finish at the surface picked when the stream began.
      if (e.source) {
        if (e.source.distanceToSquared(e.origin) > 144) {
          arcs.splice(j, 1)
          continue
        }
        from.x += e.source.x - e.origin.x
        from.y += e.source.y - e.origin.y
        from.z += e.source.z - e.origin.z
        e.origin.copy(e.source)
      }
      if (e.age >= duration && !e.arrived) {
        if (e.onLand?.() !== false) burst(to, size)
        e.arrived = true
      }
      if (e.age > duration + 0.224) {
        arcs.splice(j, 1)
        continue
      }
      // Each segment spans the distance travelled between samples.
      // A few droplets peel away from the core as the pressure drops.
      const n = size > 1.3 ? 104 : 80
      const dx = to.x - from.x,
        dy = to.y - from.y,
        dz = to.z - from.z
      for (let k = 0; k < n; k++) {
        const u = (e.age - (0.219 * k) / n) / duration
        if (u < 0 || u > 1) continue
        const vy = dy + 4 * high * (1 - 2 * u)
        const spray = k % 4 === 0 || size > 1.3
        const width = size * (spray ? 0.012 + u * u * 0.178 : 0.004 + 0.02 * u * u)
        const radius =
          size * (spray ? 0.011 + 0.016 * Math.cos(k * 0.75) ** 2 : 0.022 + 0.005 * Math.cos(k * 0.73))
        const length = (Math.hypot(dx, vy, dz) * 0.219) / n / duration
        const stretch = spray ? 1.46 : Math.min(7, Math.max(1, (length * 1.25) / radius))
        dot(
          from.x + dx * u + width * Math.sin(11 * k),
          from.y + dy * u + u * (1 - u) * 4 * high + width * Math.cos(k * 16),
          from.z + dz * u + width * Math.sin(7 * k),
          radius,
          k,
          stretch,
          dx,
          vy,
          dz,
        )
      }
    }
    for (let j = bursts.length - 1; j >= 0; j--) {
      const b = bursts[j],
        { pos, size } = b
      const t = (b.age += dt)
      if (t >= 0.66) {
        bursts.splice(j, 1)
        continue
      }
      for (let k = 0; k < 66; k++) {
        const r = size * t * (1.22 + 2.3 * (0.5 + 0.5 * Math.cos(k * 13)))
        const y = pos.y + size * t * (1.82 + 2.82 * Math.sin(k * 6.7)) - 7.2 * t * t
        if (y < pos.y - 1.5) continue
        const vx = Math.sin(k * 2.4),
          vz = Math.cos(k * 2.4)
        dot(
          pos.x + vx * r,
          y,
          pos.z + vz * r,
          (1 - t / 0.66) * size * (0.015 + 0.027 * Math.sin(k * 9) ** 2),
          k,
          1.87,
          vx * 2.4,
          size * (1.82 + 2.82 * Math.sin(k * 6.7)) - 14.4 * t,
          vz * 2.4,
        )
      }
    }
    drops.visible = drops.count > 0
    drops.instanceMatrix.needsUpdate = true
    if (drops.instanceColor) drops.instanceColor.needsUpdate = true
  }
  return {
    arc,
    burst,
    tick,
    reset() {
      arcs.length = bursts.length = drops.count = 0
      drops.visible = false
    },
  }
}

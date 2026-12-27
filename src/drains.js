import * as T from 'three'
import { drainSites, long, random, wide } from './drainPlan.js'
import { elevation } from './elevation.js'
import { paint } from './engine.js'
import { evening } from './squareShow.js'
import { bindLamps, lightFieldGLSL } from './streetLighting.js'
import { size } from './streets.js'

// Iron grates in the gutter, long side along the curb. One draw call for the ones
// near the player.
const rim = 0.17
const reach = 55, most = 96
function paintGrate(c, w, h) {
  // Pixels per metre, with the stain around the frame.
  const k = w / (long + rim * 2)
  c.clearRect(0, 0, w, h)
  // Water leaves fine dirt around it.
  for (let i = 0; i < 900; i++) {
    const a = random(i) * 7, r = Math.pow(random(i + 0.5), 0.6)
    c.fillStyle = i % 3 ? '#2b26201c' : '#5a4c3a18'
    c.beginPath()
    c.arc(w / 2 + Math.cos(a) * r * w * 0.46, h / 2 + Math.sin(a) * r * h * 0.44, 3 + 7 * random(i + 0.2), 0, 7)
    c.fill()
  }
  c.translate(rim * k, rim * k)
  const l = long * k, d = wide * k
  c.fillStyle = '#19191a'
  c.fillRect(-3, -3, l + 6, d + 6)
  c.fillStyle = '#5d5a55'
  c.fillRect(0, 0, l, d)
  c.fillStyle = '#3f3e3c'
  c.fillRect(4, 4, l - 5, d - 5)
  const n = 11, bar = (l - 28) / n
  for (const y of [13, d / 2 + 4]) for (let i = 0; i < n; i++) {
    const x = 14 + i * bar, long_ = d / 2 - 17
    c.fillStyle = '#050505'
    c.fillRect(x, y, bar * 0.56, long_)
    // Light catches one edge of each bar.
    c.fillStyle = '#8b867d'
    c.fillRect(x + bar * 0.56, y, 2, long_)
    c.fillStyle = '#26221b'
    c.fillRect(x, y + long_ - 5, bar * 0.56, 5)
  }
  for (let i = 0; i < 500; i++) {
    c.fillStyle = i % 2 ? '#8a51302c' : '#00000030'
    c.fillRect(random(i + 0.3) * l, random(i + 0.7) * d, 3, 2)
  }
}

export function drains(scene, streets) {
  const roads = new WeakMap()
  const x = new T.Vector3(), y = new T.Vector3(), z = new T.Vector3(), m = new T.Matrix4()
  let mesh, lastX = Infinity, lastZ = Infinity
  function build() {
    const geometry = new T.PlaneGeometry(long + rim * 2, wide + rim * 2).rotateX(-Math.PI / 2)
    const material = new T.MeshStandardMaterial({
      map: paint(384, Math.round(384 * (wide + rim * 2) / (long + rim * 2)), paintGrate),
      roughness: 0.8, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
    })
    material.onBeforeCompile = (s) => {
      s.uniforms.dusk = evening
      bindLamps(s)
      s.vertexShader = 'varying vec2 streetUV;\n' + s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n streetUV=(modelMatrix*instanceMatrix*vec4(position,1.)).xz;')
      s.fragmentShader = 'uniform float dusk; varying vec2 streetUV;\n' + lightFieldGLSL + s.fragmentShader.replace('#include <map_fragment>', `
        #include <map_fragment>
        if(dusk>0.)totalEmissiveRadiance+=dusk*diffuseColor.rgb*vec3(.92,.65,.36)*.67*streetLight(streetUV);
      `)
    }
    mesh = new T.InstancedMesh(geometry, material, most)
    mesh.name = 'drains'
    mesh.receiveShadow = true
    mesh.frustumCulled = false
    scene.add(mesh)
  }
  return (p) => {
    if (!p) {
      if (mesh) mesh.visible = false
      lastX = Infinity
      return
    }
    if (Math.hypot(p.x - lastX, p.z - lastZ) < 9) return
    if (!mesh) build()
    lastX = p.x
    lastZ = p.z
    const near = new Map()
    for (let i = Math.floor((p.x - reach) / size); i <= Math.floor((p.x + reach) / size); i++)
      for (let j = Math.floor((p.z - reach) / size); j <= Math.floor((p.z + reach) / size); j++)
        for (const street of streets.features(i, j)) {
          if (street.type !== 'road' || near.has(street)) continue
          if (!roads.has(street)) roads.set(street, drainSites(streets, street))
          near.set(street, roads.get(street).filter((q) => Math.hypot(q.x - p.x, q.z - p.z) < reach))
        }
    let n = 0
    for (const q of [...near.values()].flat().slice(0, most)) {
      // Lies in the slope of the road, in both directions.
      const { nx, nz } = q, e = 0.4
      x.set(nx * e * 2, elevation(q.x + nx * e, q.z + nz * e) - elevation(q.x - nx * e, q.z - nz * e), nz * e * 2).normalize()
      z.set(-nz * e * 2, elevation(q.x - nz * e, q.z + nx * e) - elevation(q.x + nz * e, q.z - nx * e), nx * e * 2).normalize()
      y.crossVectors(z, x).normalize()
      z.crossVectors(x, y)
      m.makeBasis(x, y, z).setPosition(q.x, elevation(q.x, q.z) + 0.012, q.z)
      mesh.setMatrixAt(n++, m)
    }
    mesh.count = n
    mesh.visible = n > 0
    mesh.instanceMatrix.needsUpdate = true
  }
}

// How the things of the lake are put together: many small shapes that end as one mesh, and
// one material for all of them.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const { min } = Math

// Shapes that end as one mesh. finish: how rough and how metallic a corner is, and how much
// it shines by itself (glow, for all shapes that follow).
export function pile() {
  const p = [], n = [], c = [], f = [], i = [], tint = new T.Color(), v = new T.Vector3(), m3 = new T.Matrix3()
  const own = {
    glow: 0,
    add(g, colour, rough = 0.8, metal = 0, m = null, shade = null) {
      const { position, normal } = g.attributes, base = p.length / 3
      tint.set(colour)
      if (m) m3.getNormalMatrix(m)
      for (let k = 0; k < position.count; k++) {
        v.fromBufferAttribute(position, k)
        if (m) v.applyMatrix4(m)
        const s = shade ? shade(v.x, v.y, v.z) : 1
        p.push(v.x, v.y, v.z)
        c.push(tint.r * s, tint.g * s, tint.b * s)
        v.fromBufferAttribute(normal, k)
        if (m) v.applyMatrix3(m3).normalize()
        n.push(v.x, v.y, v.z)
        f.push(rough, metal, own.glow)
      }
      const index = g.index?.array ?? Array.from({ length: position.count }, (_, k) => k)
      for (const k of index) i.push(base + k)
      return this
    },
    // Every corner with a colour of its own.
    toned(g, tones, rough, metal) {
      const { position, normal } = g.attributes, base = p.length / 3
      for (const k of position.array) p.push(k)
      for (const k of normal.array) n.push(k)
      for (const k of tones) c.push(k)
      for (let k = 0; k < position.count; k++) f.push(rough, metal, own.glow)
      for (const k of g.index.array) i.push(base + k)
      return this
    },
    box(w, h, d, x, y, z, colour, { r = 0.02, rough = 0.8, metal = 0, rx = 0, ry = 0, rz = 0, shade } = {}) {
      const g = r ? new RoundedBoxGeometry(w, h, d, r < 0.03 ? 1 : 2, min(r, w / 2.01, h / 2.01, d / 2.01)) : new T.BoxGeometry(w, h, d)
      return this.add(g, colour, rough, metal, place(x, y, z, rx, ry, rz), shade)
    },
    rod(a, b, r, colour, { rough = 0.6, metal = 0, sides = 10 } = {}) {
      const from = new T.Vector3(...a), to = new T.Vector3(...b), l = from.distanceTo(to)
      const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), to.clone().sub(from).normalize())
      return this.add(new T.CylinderGeometry(r, r, l, sides), colour, rough, metal, new T.Matrix4().compose(from.lerp(to, 0.5), q, new T.Vector3(1, 1, 1)))
    },
    // The finished shapes of another pile.
    take(g) {
      const { position, normal, color, finish } = g.attributes, base = p.length / 3
      for (const [to, from] of [[p, position], [n, normal], [c, color], [f, finish]]) for (const k of from.array) to.push(k)
      for (const k of g.index.array) i.push(base + k)
      g.dispose()
      return own
    },
    done() {
      const g = new T.BufferGeometry()
      for (const [k, list, size] of [['position', p, 3], ['normal', n, 3], ['color', c, 3], ['finish', f, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(list, size))
      g.setIndex(i)
      return g
    },
  }
  return own
}
export const place = (x, y, z, rx = 0, ry = 0, rz = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(1, 1, 1))

// One material for lacquer, plastic, cloth and steel: every corner says how it shines.
export function surface() {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 })
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 finish;varying vec3 vFinish;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFinish=finish;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vFinish;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vFinish.x;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vFinish.y;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vFinish.z;')
  }
  m.customProgramCacheKey = () => 'sevan-things'
  return m
}

// For simple shapes that only throw a shadow in place of something finer.
export const shadowOnly = () => new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })
// In the pictures themselves such a shape has nothing to draw, so it costs no call there.
export function shadowMesh(o) {
  const { drawRange } = o.geometry
  drawRange.count = -1
  o.castShadow = true
  o.onBeforeShadow = () => { drawRange.count = Infinity }
  o.onAfterShadow = () => { drawRange.count = -1 }
  return o
}

// The clothes of the player are fine work, which a small shadow does not show. While he is
// here a few round shapes on the same joints throw it. Returns what puts all back.
export function plainShadow(player) {
  const bones = player.named ?? player.bones, unseen = shadowOnly(), added = [], quiet = []
  if (!bones?.Chest || !bones.LowerArm_L) return () => {}
  player.group.traverse((o) => {
    // The body itself, with legs and head, and what is on the head keep their own.
    if (!o.isMesh || !o.castShadow || o === player.figure || !/jacket|sleeves| hand$/i.test(o.name)) return
    o.castShadow = false
    quiet.push(o)
  })
  if (!quiet.length) return () => unseen.dispose()
  const round = (bone, r, long, x, y, z, deep = 1) => {
    const o = shadowMesh(new T.Mesh(new T.CapsuleGeometry(r, long, 3, 8), unseen))
    o.position.set(x, y, z)
    o.scale.z = deep
    bone.add(o)
    added.push(o)
  }
  round(bones.Chest, 0.17, 0.12, 0, 0.02, 0.01, 0.75)
  round(bones.Spine, 0.17, 0.14, 0, 0.02, 0.02, 0.75)
  for (const s of ['L', 'R']) {
    const upper = -bones['LowerArm_' + s].position.y, lower = -(bones['Hand_' + s]?.position.y ?? -0.25)
    round(bones['UpperArm_' + s], 0.062, upper, 0, -upper / 2, 0)
    round(bones['LowerArm_' + s], 0.05, lower + 0.06, 0, -lower / 2 - 0.03, 0)
  }
  return () => {
    for (const o of quiet) o.castShadow = true
    for (const o of added) {
      o.removeFromParent()
      o.geometry.dispose()
    }
    unseen.dispose()
  }
}

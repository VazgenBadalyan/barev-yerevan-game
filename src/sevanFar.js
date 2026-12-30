// People on the lake as one sees them from afar. Beyond some thirty metres everybody is one
// of many copies of a simple figure, drawn in one go, also upside down in the ice. So the
// whole inlet has people on it, and it costs less than one of them close by.
//
//   farPeople({ scene, layer, phone }) → { add(person, look, how), update(dt, eye), dispose }
// how: 'glide' for whoever may skate, 'wide' with open arms, 'lies', 'sits', 'stand'.
import * as T from 'three'
import { airy } from './sevanLand.js'

const { PI, cos, hypot, min, exp } = Math
// Which colour a corner takes, and which limb it moves with.
const COAT = 0, BOTTOM = 1, HAT = 2, SKIN = 3, DARK = 4, BODY = 0, LEG = 1, ARM = 2

function figure() {
  const p = [], n = [], part = [], limb = [], index = []
  // side: 1 left, -1 right, 0 in the middle.
  const put = (g, colour, moves = BODY, side = 0) => {
    const base = p.length / 3
    p.push(...g.attributes.position.array)
    n.push(...g.attributes.normal.array)
    for (let i = 0; i < g.attributes.position.count; i++) {
      part.push(colour)
      limb.push(moves, side)
    }
    for (const i of g.index.array) index.push(base + i)
    g.dispose()
  }
  const tube = (r1, r0, h, sides, x, y, z, deep = 1) => new T.CylinderGeometry(r1, r0, h, sides, 1).scale(1, 1, deep).translate(x, y, z)
  put(tube(0.2, 0.215, 0.36, 9, 0, 1.31, 0, 0.66), COAT)
  put(tube(0.215, 0.205, 0.32, 9, 0, 0.98, 0, 0.7), COAT)
  put(tube(0.075, 0.2, 0.08, 9, 0, 1.53, 0, 0.7), COAT)
  put(new T.SphereGeometry(0.105, 8, 6).scale(0.92, 1.16, 1).translate(0, 1.665, 0.01), SKIN)
  put(new T.SphereGeometry(0.12, 9, 4, 0, PI * 2, 0, PI * 0.5).scale(0.95, 1.1, 1.02).translate(0, 1.68, -0.005), HAT)
  for (const s of [1, -1]) {
    put(tube(0.105, 0.075, 0.44, 6, s * 0.095, 0.7, 0), BOTTOM, LEG, s)
    put(tube(0.074, 0.056, 0.4, 6, s * 0.095, 0.29, -0.01), BOTTOM, LEG, s)
    put(new T.BoxGeometry(0.09, 0.15, 0.2).translate(s * 0.095, 0.065, 0.02), DARK, LEG, s)
    put(new T.BoxGeometry(0.012, 0.06, 0.28).translate(s * 0.095, -0.045, 0.03), DARK, LEG, s)
    put(tube(0.07, 0.05, 0.56, 6, s * 0.235, 1.2, 0), COAT, ARM, s)
    put(new T.BoxGeometry(0.05, 0.11, 0.07).translate(s * 0.235, 0.88, 0), SKIN, ARM, s)
  }
  const g = new T.InstancedBufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
  g.setAttribute('part', new T.Float32BufferAttribute(part, 1))
  g.setAttribute('limb', new T.Float32BufferAttribute(limb, 2))
  g.setIndex(index)
  return g
}

export function farPeople({ scene, layer, phone, most = 40 }) {
  const list = [], shape = figure(), limit = phone ? 16 : 30
  const own = (size) => new T.InstancedBufferAttribute(new Float32Array(most * size), size).setUsage(T.DynamicDrawUsage)
  const [coat, bottom, hat, move] = [own(3), own(3), own(3), own(4)]
  for (const [k, a] of Object.entries({ coat, bottom, hat, move })) shape.setAttribute(k, a)
  const material = airy(new T.MeshLambertMaterial(), (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float part; attribute vec2 limb; attribute vec3 coat,bottom,hat; attribute vec4 move; varying vec3 vTone;
        // move: how far the limbs swing (as an angle), arms out to the side, leaning.
        vec3 bent(vec3 q,vec3 from){
          if(limb.x>1.5){ float a=limb.y*move.y, c=cos(a), s=sin(a); q-=from; q=vec3(c*q.x-s*q.y,s*q.x+c*q.y,q.z); q+=from; }
          if(limb.x>.5){ float a=limb.y*move.x*(limb.x>1.5?-.8:1.), c=cos(a), s=sin(a); q-=from; q=vec3(q.x,c*q.y-s*q.z,s*q.y+c*q.z); q+=from; }
          return q; }`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=bent(normal,vec3(0.));')
      .replace('#include <begin_vertex>', `
        vec3 transformed=bent(position,limb.x>1.5?vec3(limb.y*.225,1.45,0.):vec3(limb.y*.095,.9,0.));
        float up=max(0.,transformed.y); transformed.z+=move.z*up*up*.35; transformed.x+=move.w*up;
        vTone=part<.5?coat:part<1.5?bottom:part<2.5?hat:part<3.5?vec3(.50,.32,.24):vec3(.018,.019,.022);`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTone;').replace('#include <color_fragment>', 'diffuseColor.rgb=vTone;')
  }, 'far people')
  // InstancedMesh only for its matrices: the shape brings the rest of each copy.
  const mesh = new T.InstancedMesh(shape, material, most)
  mesh.name = 'far people'
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.layers.enable(layer)
  mesh.count = 0
  scene.add(mesh)
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ'), at = new T.Vector3(), one = new T.Vector3()
  return {
    mesh, list, limit,
    add(person, look, how = 'stand') {
      const c = (hex) => new T.Color(hex)
      list.push({ person, how, coat: c(look.coat), bottom: c(look.bottom), hat: c(look.hat ?? look.top ?? 0x33241a), far: false, x: person.body.pos.x, z: person.body.pos.z, speed: 0, phase: person.serial * 1.7 })
    },
    // After the crowd: whoever is far away is hidden there and stands here.
    update(dt, eye) {
      let n = 0
      for (const f of list) {
        const { group, pos } = f.person.body, d = hypot(pos.x - eye.x, pos.z - eye.z), step = hypot(pos.x - f.x, pos.z - f.z)
        f.x = pos.x
        f.z = pos.z
        if (dt > 0) f.speed += (min(9, step / dt) - f.speed) * (1 - exp(-dt * 5))
        f.far = f.person.hidden ? false : d > limit - (f.far ? 1.5 : 0)
        if (!f.far) continue
        group.visible = false
        if (n >= most) continue
        const glides = f.how === 'glide' && f.speed > 0.4, k = min(1, f.speed / 3.2), lies = f.how === 'lies'
        f.phase += dt * (glides ? 2.2 + 1.6 * k : 0.6)
        const swing = cos(f.phase)
        e.set(lies ? PI / 2 : 0, group.rotation.y, 0)
        at.copy(pos)
        if (lies) at.y = 0.14
        if (f.how === 'sits') at.y -= 0.42
        one.setScalar(group.scale.x)
        mesh.setMatrixAt(n, m.compose(at, q.setFromEuler(e), one))
        f.coat.toArray(coat.array, n * 3)
        f.bottom.toArray(bottom.array, n * 3)
        f.hat.toArray(hat.array, n * 3)
        move.setXYZW(n, glides ? swing * 0.42 * k : 0.04 * swing, f.how === 'wide' ? 1.35 : glides ? 0.28 + 0.12 * k : 0.12, lies ? 0 : glides ? 0.3 * k : 0.05, glides ? swing * 0.05 * k : 0)
        n++
      }
      mesh.count = n
      for (const a of [mesh.instanceMatrix, coat, bottom, hat, move]) a.needsUpdate = true
    },
    dispose() {
      mesh.dispose()
    },
  }
}

// What the hero wears at the clay: the jacket stays on the hook, under it are a white
// T-shirt and bare arms, and over it a long linen apron. The hands are the same hands as
// always, with a few more ways to hold themselves: round a wall of clay, flat on a lump,
// two fingers and a thumb at a brush.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { digit } from './armenArms.js'
import { panel, section, skinTexture, woven } from './armenShirt.js'
import { bareNeck } from './bareNeck.js'

const { sin, cos, sqrt, PI, max, min, abs } = Math
const { smoothstep: fade, clamp } = T.MathUtils
const V = (...a) => new T.Vector3(...a)

// ---- Hands ----
// Every shape has the same rings, so that one goes over into the other. z towards the
// fingertips, the palm looks to −y, the thumb is on the side of +x.
const palmCut = [
  // Round at the wrist, so that no edge shows however far it bends.
  [-0.024, 0, 0, 0, 0.9], [-0.021, 0.013, 0.012, 0, 0.9], [-0.012, 0.0235, 0.0195, 0, 0.91], [0.001, 0.0295, 0.0228, 0, 0.92], [0.016, 0.033, 0.024, 0, 0.95], [0.038, 0.041, 0.025, -0.002, 1],
  [0.056, 0.044, 0.021, -0.001, 0.98], [0.071, 0.045, 0.018, 0.001, 0.95], [0.083, 0.044, 0.016, 0.002, 0.98], [0.092, 0.038, 0.011, 0.003, 0.91], [0.097, 0.02, 0.007, 0.003, 0.83], [0.099, 0, 0, 0.003, 0.73],
]
// bend: how far each finger is bent at its three joints, in all; index finger first.
export const shapes = {
  rest: { bend: [[0.15, 0.47, 0.76], [0.22, 0.54, 0.83], [0.29, 0.61, 0.9], [0.36, 0.68, 0.97]], open: 0.003, thumb: [[0.048, -0.017, 0.058], [0.055, -0.025, 0.082], [0.056, -0.035, 0.098]] },
  // Along the outside of a pot: the fingers close together, the thumb up and away.
  cup: { bend: [[0.2, 0.52, 0.8], [0.24, 0.56, 0.84], [0.28, 0.6, 0.88], [0.32, 0.66, 0.94]], open: 0.0005, thumb: [[0.054, -0.016, 0.05], [0.074, -0.024, 0.066], [0.086, -0.034, 0.078]] },
  // Flat on the lump.
  flat: { bend: [[0.06, 0.16, 0.26], [0.05, 0.14, 0.24], [0.06, 0.17, 0.28], [0.08, 0.22, 0.34]], open: 0.007, thumb: [[0.052, -0.012, 0.054], [0.07, -0.014, 0.072], [0.08, -0.016, 0.086]] },
  // The brush lies between the thumb and two fingers; the others are folded under.
  pen: { bend: [[0.72, 1.2, 1.6], [0.8, 1.32, 1.66], [0.98, 1.95, 2.5], [1.08, 2.1, 2.7]], open: 0.0005, thumb: [[0.046, -0.03, 0.062], [0.038, -0.05, 0.09], [0.0272, -0.0635, 0.1062]] },
  // Round something thin, such as a knob or the edge of a lid.
  hold: { bend: [[0.8, 1.5, 1.95], [0.8, 1.55, 2.0], [0.82, 1.6, 2.1], [0.86, 1.7, 2.2]], open: 0.001, thumb: [[0.046, -0.032, 0.058], [0.04, -0.05, 0.076], [0.028, -0.062, 0.088]] },
}
const names = Object.keys(shapes)
function handShape({ bend, open, thumb }) {
  const hand = new T.Group(), skin = new T.MeshBasicMaterial({ color: 0xce9376 }), nails = new T.MeshBasicMaterial({ color: 0xe7b297 })
  panel(hand, skin, 25, 24, (t, u) => {
    const a = u * 2 * PI, c = cos(a), [z, w, r, y, shade] = section(palmCut, t), x = w * sin(a)
    const tendon = cos(292 * x + z * 7) * max(0, c) * fade(z, 0, 0.054), ball = max(0, -c) * fade(x, -0.011, 0.03) * sin(PI * fade(z, 0.004, 0.086))
    return [x, y + c * r * (1 + 0.37 * sin(a) ** 2) - 0.009 * ball + 0.0014 * tendon, z + 0.0032 * sin(a) * fade(z, 0.024, 0.078), shade + 0.043 * tendon - 0.088 * ball]
  }, { closed: true })
  digit(hand, { skin, nails }, [[0.013, -0.006, 0.015], [0.031, -0.012, 0.038], ...thumb], 0.0148, true, 20, 12)
  for (let i = 0; i < 4; i++) {
    const x = 0.0305 - 0.0205 * i, start = [0.088, 0.09, 0.087, 0.08][i], length = [0.079, 0.085, 0.078, 0.064][i], spread = (1.32 - i) * open
    const line = [[x * 0.89, 0.001, 0.064], [x, 0.004, start]]
    let z = start, y = 0.004
    for (const [j, l] of [0.44, 0.31, 0.25].entries()) {
      z += l * length * cos(bend[i][j])
      y -= l * length * sin(bend[i][j])
      line.push([x + [0.36, 0.73, 1][j] * spread, y, z])
    }
    digit(hand, { skin, nails }, line, [0.0118, 0.0121, 0.0112, 0.0102][i], false, 20, 12)
  }
  const g = mergeGeometries(hand.children.map(({ geometry, material }) => {
    const c = geometry.attributes.color
    for (let i = 0; i < c.count; i++) {
      const shade = c.getX(i), { r, g: green, b } = material.color
      c.setXYZ(i, r * shade, green * shade, b * shade)
    }
    return geometry
  }))
  skin.dispose()
  nails.dispose()
  return g
}

// ---- Arms and shirt ----
// l runs from the shoulder (0) over the elbow (0.286) to the wrist (0.539).
// [l, half width to the side, half depth, shade]
const armCut = [
  [0.1, 0.05, 0.054, 0.7], [0.15, 0.05, 0.053, 0.88], [0.2, 0.047, 0.05, 0.95], [0.24, 0.044, 0.046, 0.97], [0.262, 0.0425, 0.0445, 0.97], [0.286, 0.0425, 0.044, 0.95], [0.306, 0.0435, 0.044, 0.97],
  [0.33, 0.046, 0.0455, 1], [0.355, 0.0465, 0.046, 1], [0.39, 0.044, 0.0445, 0.99], [0.43, 0.0375, 0.0405, 0.97], [0.47, 0.0305, 0.036, 0.96], [0.5, 0.0262, 0.0335, 0.95], [0.525, 0.0244, 0.0318, 0.94], [0.539, 0.0236, 0.0305, 0.93], [0.55, 0.02, 0.026, 0.92], [0.558, 0.012, 0.016, 0.91], [0.561, 0, 0, 0.9],
]
const sleeveCut = [
  [-0.068, 0, 0, 0.92], [-0.06, 0.03, 0.045, 0.94], [-0.044, 0.048, 0.064, 0.96], [-0.02, 0.059, 0.076, 0.98], [0.012, 0.064, 0.079, 1], [0.05, 0.0655, 0.078, 1], [0.09, 0.066, 0.076, 0.99], [0.13, 0.0665, 0.075, 0.98], [0.158, 0.067, 0.0745, 1], [0.163, 0.0665, 0.074, 0.84], [0.166, 0.0675, 0.075, 0.98],
  [0.182, 0.0675, 0.075, 0.97], [0.185, 0.065, 0.0725, 0.8], [0.18, 0.06, 0.067, 0.55], [0.13, 0.055, 0.061, 0.4],
]
// [height, half width, half depth, middle, shade] in the hero's rest pose
const shirtCut = [
  [-0.07, 0.19, 0.134, -0.031, 0.5], [-0.078, 0.206, 0.15, -0.031, 0.72], [-0.072, 0.21, 0.155, -0.031, 0.96], [-0.05, 0.209, 0.154, -0.03, 0.97], [0.0, 0.2, 0.149, -0.028, 1], [0.05, 0.186, 0.142, -0.024, 0.98], [0.1, 0.181, 0.137, -0.024, 0.97], [0.16, 0.176, 0.13, -0.026, 0.98],
  [0.23, 0.175, 0.126, -0.029, 1], [0.3, 0.181, 0.128, -0.032, 0.99], [0.37, 0.192, 0.13, -0.036, 1], [0.44, 0.203, 0.129, -0.041, 1], [0.5, 0.21, 0.123, -0.045, 1], [0.545, 0.21, 0.113, -0.046, 1], [0.573, 0.2, 0.104, -0.047, 1], [0.6, 0.174, 0.097, -0.046, 0.99], [0.626, 0.122, 0.086, -0.042, 0.98],
  [0.64, 0.09, 0.077, -0.037, 0.93], [0.645, 0.084, 0.074, -0.036, 0.84], [0.652, 0.082, 0.073, -0.035, 0.98], [0.659, 0.079, 0.07, -0.035, 0.9], [0.655, 0.072, 0.062, -0.035, 0.65], [0.635, 0.06, 0.05, -0.034, 0.45],
]
const linen = 0x968a70
// The folds of the shirt: a is the direction, 0 in front.
const folds = (h, a) => {
  const flank = fade(abs(sin(a)), 0.3, 0.9), low = 1 - fade(h, 0.02, 0.2)
  return (0.0035 * sin(52 * h + 5 * sin(a * 3)) * flank + 0.0028 * sin(9 * a - 14 * h) + 0.003 * sin(5 * a + 31 * h) * low + 0.0018 * sin(17 * a + 9 * h)) * (1 - fade(h, 0.6, 0.64)) * fade(h, -0.075, -0.05)
}

// player: the hero. Everything is made once and only shown while he works here.
export function workClothes(player) {
  const { bones, named } = player, root = bones[0].parent
  const own = ['Yerevan varsity jacket', 'Varsity sleeves', 'Left hand', 'Right hand'].map((name) => player.obj.getObjectByName(name)).filter(Boolean)
  const body = root.children.find((o) => o.isSkinnedMesh), bind = body.bindMatrix
  // Two more joints in each lower arm: skin turns little by little, not all at the wrist.
  const twists = [], fore = []
  for (const s of ['L', 'R']) {
    const lower = named['LowerArm_' + s], hand = named['Hand_' + s]
    for (const share of [0.45, 0.8]) {
      const b = new T.Bone()
      b.position.copy(hand.position).multiplyScalar(share)
      lower.add(b)
      twists.push(b)
      fore.push({ b, hand, share, axis: hand.position.clone().normalize() })
    }
  }
  // The skeleton in its rest pose, for the new skins.
  const kept = bones.map((b) => b.quaternion.clone()), hips = bones[0].position.clone(), { x: rx, y: ry, z: rz } = root.rotation, rootAt = root.position.clone()
  for (const b of bones) b.quaternion.identity()
  bones[0].position.set(0, -0.067, -0.038)
  root.rotation.set(0, 0, 0)
  root.updateWorldMatrix(true, true)
  const rootBack = root.matrixWorld.clone().invert(), all = [...bones, ...twists]
  const skeleton = new T.Skeleton(all, all.map((b) => new T.Matrix4().multiplyMatrices(rootBack, b.matrixWorld).invert()))
  bones.forEach((b, i) => b.quaternion.copy(kept[i]))
  bones[0].position.copy(hips)
  root.rotation.set(rx, ry, rz)
  root.position.copy(rootAt)
  root.updateWorldMatrix(true, true)
  const wear = new T.Group()
  wear.name = 'Work clothes'
  root.add(wear)
  function dress(geometry, material, name) {
    const mesh = new T.SkinnedMesh(geometry, material)
    mesh.name = name
    mesh.frustumCulled = false
    mesh.castShadow = mesh.receiveShadow = true
    wear.add(mesh)
    mesh.bind(skeleton, bind)
    return mesh
  }
  const weigh = (g, of) => {
    const ids = [], weights = [], p = g.attributes.position, uv = g.attributes.uv
    for (let i = 0; i < p.count; i++) {
      const list = of(p.getX(i), p.getY(i), p.getZ(i), uv.getX(i), uv.getY(i)).filter((q) => q[1] > 0.0005).slice(0, 4)
      const sum = list.reduce((a, q) => a + q[1], 0)
      for (let k = 0; k < 4; k++) {
        ids.push(list[k]?.[0] ?? 0)
        weights.push((list[k]?.[1] ?? 0) / sum)
      }
    }
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(ids, 4))
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
    return g
  }
  const trunk = (y) => {
    const a = fade(y, 0.018, 0.21), b = fade(y, 0.21, 0.46)
    return [[0, 1 - a], [1, a - b], [2, b]]
  }
  // One arm or sleeve, bent at the elbow over the extra joint there.
  function tube(side, cut, rows, relief, twist) {
    const b = side > 0 ? 4 : 7, shoulder = V(side * 0.205, 0.534, -0.034), arm = V(side * 0.057, -0.286, -0.02), down = V(side * 0.023, -0.253, 0.041), first = side > 0 ? 18 : 20
    const g = panel(new T.Group(), null, rows, 26, (t, u) => {
      const [l, r, d, shade] = section(cut, t), a = 2 * PI * u, k = relief(l, a)
      // The wrist is flat, and turned as the palm is.
      const q = -side * 0.5 * fade(l, 0.42, 0.53), x0 = cos(a) * (r + k), z0 = sin(a) * (d + k), x = x0 * cos(q) + z0 * sin(q), z = z0 * cos(q) - x0 * sin(q)
      const h = l + 0.26 * side * x * (1 - fade(l, 0.1, 0.3)) - 0.09 * z * fade(l, 0.28, 0.51)
      const at = shoulder.clone().addScaledVector(arm, clamp(l / 0.286, 0, 1)).addScaledVector(down, max(0, (l - 0.286) / 0.253))
      return [at.x + x, shoulder.y - h, at.z + z, shade * (1 - 0.2 * max(0, -side * cos(a)) * (1 - fade(l, 0.06, 0.39))) + k * 9, u, l]
    }, { closed: true, inside: true }).geometry
    return weigh(g, (x, y, z, u, l) => {
      const up = 1 - fade(l, 0.222, 0.286), low = fade(l, 0.286, 0.356), hand = twist ? fade(l, 0.51, 0.55) : 0
      const t1 = twist ? fade(l, 0.36, 0.42) : 0, t2 = twist ? fade(l, 0.45, 0.5) : 0
      return [[b, up], [side > 0 ? 16 : 17, 1 - up - low], [b + 1, low * (1 - t1)], [first, low * t1 * (1 - t2)], [first + 1, low * t2 * (1 - hand)], [b + 2, low * hand]].sort((p, q) => q[1] - p[1])
    })
  }
  const skinMap = skinTexture()
  // Slip on the hands: they get grey and wet, and dry again.
  const slip = { value: 0 }, wet = { value: 0 }
  const skin = new T.MeshStandardMaterial({ map: skinMap, vertexColors: true, roughness: 0.7 })
  skin.onBeforeCompile = (s) => {
    s.uniforms.slip = slip
    s.uniforms.wetHands = wet
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float reach;varying float vReach;varying vec3 vSkinAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvReach=reach;vSkinAt=position;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
varying float vReach;varying vec3 vSkinAt;uniform float slip,wetHands;float slipHere;
float drop3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  #define H(o) fract(sin(dot(i+o,vec3(12.98,78.23,37.71)))*43758.5453)
  return mix(mix(mix(H(vec3(0,0,0)),H(vec3(1,0,0)),f.x),mix(H(vec3(0,1,0)),H(vec3(1,1,0)),f.x),f.y),mix(mix(H(vec3(0,0,1)),H(vec3(1,0,1)),f.x),mix(H(vec3(0,1,1)),H(vec3(1,1,1)),f.x),f.y),f.z);}`)
      // The fine hairs belong on the arm. On the hand, which is seen from near, they are much softer.
      .replace('#include <map_fragment>', 'diffuseColor*=mix(texture2D(map,vMapUv),texture2D(map,vMapUv,4.),vReach>.49?.86:.55);')
      .replace('#include <color_fragment>', `#include <color_fragment>
{
  // All over the hand, thinner at the wrist, and a few small drops above it.
  float cloud=drop3(vSkinAt*70.)*.6+drop3(vSkinAt*190.)*.4;
  slipHere=slip*smoothstep(.40,.60,vReach+.10*(cloud-.5))*(.66+.34*smoothstep(.25,.6,cloud));
  float splash=slip*smoothstep(.93,.945,drop3(vSkinAt*vec3(150.,120.,150.)+4.))*step(.34,vReach);
  slipHere=max(slipHere,splash*.6);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.205,.195,.183)*mix(1.55,1.,wetHands)*(.85+.3*cloud),slipHere*.93);
}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,mix(.92,.26,wetHands),slipHere);')
  }
  skin.customProgramCacheKey = () => 'craft-skin-4'
  const color = new T.Color(0xce9376)
  const arms = mergeGeometries([1, -1].map((side) => {
    const g = tube(side, armCut, armCut.length * 2, (l, a) => 0.0009 * sin(3 * a + l * 30) * fade(l, 0.3, 0.42) + 0.0011 * max(0, sin(a * 2 + 1)) * fade(l, 0.44, 0.52), true)
    const c = g.attributes.color, reach = new Float32Array(c.count), uv = g.attributes.uv
    for (let i = 0; i < c.count; i++) {
      const v = c.getX(i), l = uv.getY(i)
      c.setXYZ(i, color.r * v, color.g * v, color.b * v)
      reach[i] = clamp((l - 0.3) / 0.44, 0, 0.55)
      uv.setXY(i, uv.getX(i) * 1.5, l * 5)
    }
    g.setAttribute('reach', new T.BufferAttribute(reach, 1))
    return g
  }))
  dress(arms, skin, 'Bare arms')
  // ---- The hands ----
  const made = names.map((name) => handShape(shapes[name])), base = made[0]
  for (const a of ['position', 'normal']) base.morphAttributes[a] = made.slice(1).map((g) => g.attributes[a])
  const reach = new Float32Array(base.attributes.position.count)
  for (let i = 0; i < reach.length; i++) reach[i] = clamp(0.55 + base.attributes.position.getZ(i) * 3.2, 0.5, 1)
  base.setAttribute('reach', new T.BufferAttribute(reach, 1))
  const hands = {}
  for (const s of [1, -1]) {
    const mesh = new T.Mesh(base, skin), z = V(-s * 0.079, -1, 0.189).normalize(), x = z.clone().cross(V(-s * 0.87, 0, -0.49)).normalize(), y = z.clone().cross(x)
    mesh.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z))
    mesh.scale.x = -s
    mesh.castShadow = mesh.receiveShadow = true
    mesh.name = s > 0 ? 'Working left hand' : 'Working right hand'
    mesh.frustumCulled = false
    bones[s > 0 ? 6 : 9].add(mesh)
    hands[s > 0 ? 'L' : 'R'] = mesh
  }
  // ---- T-shirt and apron ----
  const cotton = new T.MeshStandardMaterial({ map: woven(), color: 0xe9e4da, vertexColors: true, roughness: 0.94, side: T.DoubleSide })
  const chest = panel(new T.Group(), null, 60, 64, (t, u) => {
    const [h, w, d, zc, shade] = section(shirtCut, t), a = 2 * PI * u, c = cos(a), s = sin(a), fold = folds(h, a)
    const dip = 0.05 * fade(h, 0.55, 0.64) * max(c, 0) ** 2
    return [(w + fold) * s, h - dip, zc + (d + fold) * c * (1 + 0.2 * s * s), shade * (1 - 0.26 * fade(abs(s), 0.6, 1) * fade(h, 0.16, 0.44) * (1 - fade(h, 0.51, 0.62))) + fold * 11, u * 30, h * 27]
  }, { closed: true, inside: true }).geometry
  weigh(chest, (x, y) => trunk(y))
  const sleeves = [1, -1].map((side) => {
    const g = tube(side, sleeveCut, sleeveCut.length * 2, (l, a) => (0.0017 * sin(l * 74 + 3 * sin(a + 0.7)) + 0.0022 * sin(5 * a - 14 * l)) * fade(l, -0.06, 0.02) * (1 - fade(l, 0.15, 0.163)), false)
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 10, uv.getY(i) * 24)
    return g
  })
  dress(mergeGeometries([chest, ...sleeves]), cotton, 'T-shirt')
  const weave = linenMap(), cloth = new T.MeshStandardMaterial({ map: weave, color: linen, vertexColors: true, roughness: 0.97, side: T.DoubleSide })
  dress(apron(weigh, trunk, chest), cloth, 'Linen apron')

  // The colour is that of the arms, a little redder as the face is.
  const neck = bareNeck(body, skeleton), throat = new T.MeshStandardMaterial({ color: 0xcf9478, vertexColors: true, transparent: true, roughness: 0.66 })
  dress(neck.skin, throat, 'Bare neck')

  const turn = new T.Quaternion(), look = V()
  const self = {
    wear, hands, skin, own, slip, wet,
    // shape of one hand: name and how much of it, e.g. hold('R', { pen: 1 })
    hold(side, mix) {
      const list = hands[side].morphTargetInfluences
      names.slice(1).forEach((name, i) => (list[i] = mix[name] ?? 0))
    },
    // After the bones have moved.
    fit() {
      if (!wear.visible) return
      player.fitSleeves()
      for (const { b, hand, share, axis } of fore) {
        // Only the part of the hand's turn that goes round the lower arm.
        const q = hand.quaternion, d = look.set(q.x, q.y, q.z).dot(axis)
        turn.set(axis.x * d, axis.y * d, axis.z * d, q.w).normalize()
        b.quaternion.identity().slerp(turn, share)
      }
    },
    on(yes) {
      wear.visible = hands.L.visible = hands.R.visible = yes
      for (const o of own) o.visible = !yes
      neck.show(yes)
    },
    free() {
      self.on(false)
      wear.removeFromParent()
      for (const b of twists) b.removeFromParent()
      for (const o of [...wear.children, hands.L]) o.geometry.dispose()
      for (const s of ['L', 'R']) hands[s].removeFromParent()
      for (const g of made.slice(1)) g.dispose()
      for (const m of [skin, cotton, cloth, throat]) {
        m.map?.dispose()
        m.dispose()
      }
      skeleton.dispose()
    },
  }
  self.on(false)
  return self
}

// A pinafore: a bib on the chest, a skirt that goes far round the hips and down over the
// knees, two broad straps that cross on the back.
function apron(weigh, trunk, chest) {
  const parts = []
  // How wide the shirt is at this height, and a little more.
  const round = (h) => {
    let best = shirtCut[3]
    for (let i = 3; i < 18; i++) if (h >= shirtCut[i][0]) best = [i]
    const i = best[0]
    if (!(i >= 3) || h < shirtCut[3][0]) return [0.209, 0.154, -0.03]
    const a = shirtCut[i], b = shirtCut[min(17, i + 1)], t = b === a ? 0 : clamp((h - a[0]) / (b[0] - a[0] || 1), 0, 1)
    return [1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * t)
  }
  const top = 0.455, foot = -0.47
  // Front and sides in one piece.
  parts.push(panel(new T.Group(), null, 52, 48, (t, u) => {
    const h = top + (foot - top) * t, q = u * 2 - 1
    // Half as wide as a hand at the top, and from the waist on nearly round the body.
    const bib = 0.59 - 0.09 * fade(h, 0.3, 0.42), wideAt = bib + (2.12 - bib) * fade(-h, -0.24, -0.1), a = q * wideAt
    const [w, d, zc] = round(max(h, -0.05)), low = fade(-h, 0.05, 0.4), flare = 1.045 + 0.09 * low
    const pleat = (0.004 + 0.01 * low) * sin(a * 7 + 1.2 * sin(h * 9)) * fade(-h, -0.2, 0.05) + 0.0035 * sin(34 * h + 4 * a) * fade(-h, -0.3, -0.12) * (1 - fade(-h, -0.05, 0.1))
    const hem = abs(q) > 0.965 || t > 0.985 || t < 0.02 ? 0.88 : 1
    // Below the hips two round legs stand side by side: the corners have to be fuller.
    const full = 1 - 0.24 * fade(-h, -0.12, 0.06), sa = Math.sign(sin(a)) * abs(sin(a)) ** full, ca = Math.sign(cos(a)) * abs(cos(a)) ** full
    return [(w * flare + 0.011 + pleat) * sa, h, zc + (d * flare + 0.012 + pleat) * ca * (1 + 0.2 * sin(a) ** 2), hem * (0.97 + pleat * 11), a * 1.6, h * 9]
  }, {}).geometry)
  // The band round the waist, tied at the back.
  parts.push(panel(new T.Group(), null, 4, 56, (t, u) => {
    const h = 0.162 - 0.026 * t, a = 2 * PI * u, [w, d, zc] = round(h), e = 0.0145 + 0.0025 * sin(t * PI)
    return [(w * 1.045 + e) * sin(a), h + 0.012 * cos(a), zc + (d * 1.045 + e) * cos(a) * (1 + 0.2 * sin(a) ** 2), t === 0 || t === 1 ? 0.8 : 1, a * 1.6, h * 9]
  }, {}).geometry)
  // Lays a point on the cloth of the shirt: the corners of the shirt near it say where that is.
  const { position: at, normal } = chest.attributes, near = V(), out = V(), off = V()
  const lay = (p, lift) => {
    for (let k = 0; k < 3; k++) {
      let all = 0, above = 0
      out.set(0, 0, 0)
      // Without the hem below and the inner side of the neckband.
      for (let i = 65 * 9; i < 65 * 50; i++) {
        off.copy(p).sub(near.fromBufferAttribute(at, i))
        const d = off.lengthSq()
        if (d > 0.0025) continue
        const w = 1 / (d + 0.00004) ** 2
        near.fromBufferAttribute(normal, i)
        out.addScaledVector(near, w)
        above += off.dot(near) * w
        all += w
      }
      if (all) p.addScaledVector(out.normalize(), lift - above / all)
    }
  }
  // Straps over the shoulders, crossed behind.
  for (const s of [1, -1]) {
    // On the surface of the shirt, in front (1) and behind (-1).
    const lies = (x, h, side) => {
      const [w, d, zc] = round(h), q = min(0.95, abs(x) / w), c = sqrt(1 - q * q)
      return [x, h - (side > 0 ? 0.05 * fade(h, 0.55, 0.64) * c * c : 0), zc + side * d * c * (1 + 0.2 * q * q)]
    }
    const path = new T.CatmullRomCurve3([lies(0.078, 0.44, 1), lies(0.09, 0.52, 1), lies(0.105, 0.585, 1), [0.115, 0.636, -0.04], lies(0.108, 0.59, -1), lies(0.077, 0.52, -1), lies(0.032, 0.44, -1), lies(-0.008, 0.36, -1), lies(-0.05, 0.28, -1), lies(-0.09, 0.2, -1), lies(-0.112, 0.155, -1)].map(([x, y, z]) => V(x * s, y, z)))
    parts.push(panel(new T.Group(), null, 40, 4, (t, u) => {
      const p = path.getPoint(t), d = path.getTangent(t), out = V(p.x * 0.7, (p.y - 0.42) * 1.6 * fade(p.y, 0.5, 0.6), p.z + 0.04).normalize(), side = d.clone().cross(out).normalize()
      p.addScaledVector(side, (u - 0.5) * 0.034 * s)
      // Both edges lie on the cloth, wherever it curves away.
      lay(p, 0.006)
      return [...p.toArray(), u === 0 || u === 1 ? 0.84 : 1, u * 0.5, t * 5]
    }, {}).geometry)
  }
  for (const g of parts) weigh(g, (x, y) => {
    if (y > -0.02) return trunk(y)
    // Over the thighs it follows both legs, and lies loose between them.
    const legs = fade(-y, 0.02, 0.2) * 0.94, left = fade(x, -0.075, 0.075), knee = fade(-y, 0.36, 0.52) * 0.8
    return [[0, 1 - legs], [10, legs * left * (1 - knee)], [13, legs * (1 - left) * (1 - knee)], [11, legs * left * knee], [14, legs * (1 - left) * knee]].sort((a, b) => b[1] - a[1])
  })
  return mergeGeometries(parts)
}
function linenMap() {
  const n = 128, c = document.createElement('canvas')
  c.width = c.height = n
  const g = c.getContext('2d'), image = g.createImageData(n, n)
  let seed = 9
  const roll = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const warp = Array.from({ length: n }, () => 0.86 + 0.14 * roll()), weft = Array.from({ length: n }, () => 0.86 + 0.14 * roll())
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const over = ((x >> 1) + (y >> 1)) & 1, v = (over ? warp[x >> 1] : weft[y >> 1]) * (0.95 + 0.05 * roll()) * 255
    image.data.set([v, v * 0.995, v * 0.98, 255], (y * n + x) * 4)
  }
  g.putImageData(image, 0, 0)
  const map = new T.CanvasTexture(c)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  map.repeat.set(3, 3)
  return map
}

import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { panel, section, woven, skinTexture } from './armenShirt.js'
import { digit } from './armenArms.js'
import { knitGLSL } from './knit.js'

const { sin, cos, PI } = Math
const { smoothstep: smooth } = T.MathUtils
const V = (...args) => new T.Vector3(...args)

// Each finger starts inside the palm. Keep the same rings on all three
// shapes so the knuckles and nails interpolate together. Local Z extends
// towards the fingertips and -Y faces out of the palm.
function handShape(pose) {
  const hand = new T.Group()
  const skin = new T.MeshBasicMaterial({ color: 0xce9376 })
  const nails = new T.MeshBasicMaterial({ color: 0xe7b297 })
  const profile = [
    [-0.036, 0.019, 0.017, 0, 0.58],
    [-0.016, 0.031, 0.024, 0, 0.64],
    [0.001, 0.033, 0.024, 0, 0.77],
    [0.016, 0.034, 0.024, 0, 0.94],
    [0.038, 0.041, 0.025, -0.002, 1],
    [0.056, 0.044, 0.021, -0.001, 0.98],
    [0.071, 0.045, 0.018, 0.001, 0.95],
    [0.083, 0.044, 0.016, 0.002, 0.98],
    [0.092, 0.038, 0.011, 0.003, 0.91],
    [0.097, 0.02, 0.007, 0.003, 0.83],
    [0.099, 0, 0, 0.003, 0.73],
  ]
  panel(
    hand,
    skin,
    25,
    24,
    (t, u) => {
      const a = u * 2 * PI,
        c = cos(a)
      const [z, w, r, y, shade] = section(profile, t)
      const x = w * sin(a),
        tendon = cos(292 * x + z * 7) * Math.max(0, c) * smooth(z, 0, 0.054)
      const thumb = Math.max(0, -c) * smooth(x, -0.011, 0.03) * sin(PI * smooth(z, 0.004, 0.086))
      return [
        x,
        y + c * r * (1 + 0.37 * sin(a) ** 2) - 0.009 * thumb + 0.0014 * tendon,
        z + 0.0032 * sin(a) * smooth(z, 0.024, 0.078),
        shade + 0.043 * tendon - 0.088 * thumb,
      ]
    },
    { closed: true },
  )
  const open = pose === 'open',
    grip = pose === 'grip'
  digit(
    hand,
    { skin, nails },
    [
      [0.013, -0.006, 0.015],
      [0.031, -0.012, 0.038],
      grip ? [0.041, -0.037, 0.056] : [open ? 0.052 : 0.048, -0.017, 0.058],
      grip ? [0.034, -0.054, 0.067] : [open ? 0.069 : 0.055, open ? -0.012 : -0.025, 0.082],
      grip ? [0.021, -0.065, 0.079] : [open ? 0.076 : 0.056, open ? -0.011 : -0.035, 0.098],
    ],
    0.0148,
    true,
    20,
    12,
  )
  for (let i = 0; i < 4; i++) {
    const x = 0.0305 - 0.0205 * i
    const start = [0.088, 0.09, 0.087, 0.08][i],
      length = [0.079, 0.085, 0.078, 0.064][i]
    const spread = (1.32 - i) * (open ? 0.012 : grip ? 0.001 : 0.003)
    const line = [
      [x * 0.89, 0.001, 0.064],
      [x, 0.004, start],
    ]
    let z = start,
      y = 0.004
    for (const [j, l] of [0.44, 0.31, 0.25].entries()) {
      const angle = grip
        ? [0.97, 2.27, 3.35][j]
        : open
          ? [0.013, 0.066, 0.14][j]
          : [0.15, 0.47, 0.76][j] + 0.072 * i
      z += l * length * cos(angle)
      y -= l * length * sin(angle)
      line.push([x + [0.36, 0.73, 1][j] * spread, y, z])
    }
    digit(hand, { skin, nails }, line, [0.0118, 0.0121, 0.0112, 0.0102][i], false, 20, 12)
  }
  const parts = hand.children.map(({ geometry: g, material }) => {
    const c = g.attributes.color
    for (let i = 0; i < c.count; i++) {
      const shade = c.getX(i)
      const { r, g, b } = material.color
      c.setXYZ(i, r * shade, g * shade, b * shade)
    }
    return g
  })
  const g = mergeGeometries(parts)
  skin.dispose()
  nails.dispose()
  return g
}

export const handSkin = (map) => new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.72 })
export function hands(bones) {
  const neutral = handShape('relaxed'),
    open = handShape('open'),
    grip = handShape('grip')
  for (const attr of ['position', 'normal'])
    neutral.morphAttributes[attr] = [open.attributes[attr], grip.attributes[attr]]
  const material = handSkin(skinTexture())
  const pair = []
  for (const s of [-1, 1]) {
    const wrist = bones[s < 0 ? 9 : 6]
    const mesh = new T.Mesh(neutral, material)
    const z = V(-s * 0.079, -1, 0.189).normalize()
    const x = z
      .clone()
      .cross(V(-s * 0.87, 0, -0.49))
      .normalize()
    const y = z.clone().cross(x)
    mesh.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z))
    mesh.scale.x = -s
    mesh.castShadow = mesh.receiveShadow = true
    mesh.name = s < 0 ? 'Right hand' : 'Left hand'
    wrist.add(mesh)
    pair.push(mesh)
  }
  return (greeting, grasp) => {
    pair[0].morphTargetInfluences[0] = greeting * (1 - grasp)
    for (const mesh of pair) mesh.morphTargetInfluences[1] = grasp
  }
}

// Measurements along the arm from the shoulder joint to the striped
// elastic cuff. The extra elbow joint takes half the lower arm rotation
// so a raised elbow retains volume through the bend.
const pattern = [
  [-0.073, 0.002, 0.003, 0.76],
  [-0.066, 0.039, 0.054, 0.87],
  [-0.049, 0.063, 0.079, 0.92],
  [-0.025, 0.075, 0.095, 0.94],
  [0, 0.079, 0.096, 1],
  [0.038, 0.079, 0.093, 1],
  [0.092, 0.078, 0.089, 0.99],
  [0.145, 0.076, 0.083, 0.97],
  [0.183, 0.073, 0.078, 0.99],
  [0.214, 0.071, 0.073, 0.94],
  [0.246, 0.07, 0.071, 0.96],
  [0.26, 0.067, 0.069, 0.93],
  [0.272, 0.07, 0.07, 0.94],
  [0.286, 0.069, 0.068, 0.97],
  [0.298, 0.068, 0.068, 0.93],
  [0.32, 0.07, 0.069, 1],
  [0.353, 0.071, 0.068, 1],
  [0.39, 0.068, 0.067, 0.98],
  [0.435, 0.064, 0.065, 1],
  [0.466, 0.063, 0.063, 0.98],
  [0.48, 0.066, 0.064, 1],
  [0.491, 0.06, 0.06, 0.87],
  [0.495, 0.051, 0.052, 0.68],
  [0.498, 0.048, 0.048, 0.86],
  [0.505, 0.047, 0.049, 0.91],
  [0.514, 0.046, 0.048, 0.98],
  [0.527, 0.046, 0.047, 0.99],
  [0.538, 0.045, 0.045, 0.89],
  [0.54, 0.041, 0.042, 0.73],
  [0.54, 0.018, 0.018, 0.57],
  [0.536, 0, 0, 0.5],
]
export function sleeveCloth(map) {
  const cloth = new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.88 })
  cloth.customProgramCacheKey = () => 'varsity-sleeves-1'
  cloth.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader
      .replace('void main() {', knitGLSL + 'void main() {')
      .replace('#include <color_fragment>', `
   #include <color_fragment>
   float relief=0.,close=closeCloth(),along=vMapUv.y/22.,round=vMapUv.x/10.;
   if(along>.4975){
     float rib=cos(round*6.28318*62.);
     diffuseColor.rgb*=1.-(.07+.12*close)*rib;
     relief-=.0007*rib;
   }else{
     // Soft leather creases across the arm, most at the elbow and above the cuff.
     float bend=.35+.65*max(smoothstep(.1,.28,along)*(1.-smoothstep(.3,.4,along)),smoothstep(.4,.48,along));
     vec2 p=vec2(round*7.+.35*woolly(vec2(round*9.,along*17.)),along*46.);
     float crease=1.-abs(2.*woolly(p)-1.),fine=1.-abs(2.*woolly(p*vec2(2.3,3.1)+7.)-1.);
     relief-=bend*(.0021*pow(crease,5.)+.0009*pow(fine,5.));
     diffuseColor.rgb*=1.-bend*(.10*pow(crease,6.)+.06*pow(fine,6.));
     // Seam at the back of the arm.
     float seam=abs(round-.7)*.44;
     float line=1.-smoothstep(.0005,.0022,seam);
     diffuseColor.rgb*=1.-.3*line;relief-=.0012*line;
     relief+=close*.00022*woolly(vec2(round*300.,along*690.));
   }
`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=raised(normal,relief);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif(along<.4975)roughnessFactor=.68;')
  }
  return cloth
}
export function jacketSleeves(root, body, bones) {
  const pieces = []
  for (const side of [1, -1]) {
    const b = side > 0 ? 4 : 7
    const shoulder = bones[b].position.clone().add(V(0, 0.377, -0.032))
    const arm = bones[b + 1].position,
      fore = bones[b + 2].position
    const sleeve = panel(
      new T.Group(),
      body.material,
      pattern.length * 2,
      24,
      (t, u) => {
        const [l, r, d, shade] = section(pattern, t)
        const a = 2 * PI * u
        const cuff = smooth(l, 0.488, 0.498)
        const bunch =
          0.43 +
          0.57 * Math.max(smooth(l, 0.096, 0.28) * (1 - smooth(l, 0.29, 0.38)), smooth(l, 0.394, 0.494))
        const fold = sin(l * 114 + 3.3 * sin(a + 0.7) + 1.8 * cos(a * 2 + l * 7))
        const ridge =
          0.002 * sin(7 * a - 9 * l) +
          0.0013 * cos(12 * a + l * 5) +
          bunch * (0.0046 * fold + 0.0026 * cos(l * 172 + 3 * sin(a * 2 + l * 4)))
        const depth = (1 - cuff) * ridge * smooth(l, -0.075, 0.01)
        const x = cos(a) * (r + depth),
          z = sin(a) * (d + depth)
        const h = l + 0.26 * side * x * (1 - smooth(l, 0.18, 0.4)) - 0.09 * z * smooth(l, 0.28, 0.51)
        const center = shoulder
          .clone()
          .addScaledVector(arm, Math.min(1, Math.max(0, l / 0.286)))
          .addScaledVector(fore, Math.max(0, (l - 0.286) / 0.253))
        const ao = 1 - 0.24 * Math.max(0, -side * cos(a)) * (1 - smooth(l, 0.06, 0.39))
        return [center.x + x, shoulder.y - h, center.z + z, (shade + depth * 12) * ao, u * 10, l * 22]
      },
      { closed: true, inside: true },
    )
    const g = sleeve.geometry,
      c = g.attributes.color
    const ids = [],
      weights = []
    const cream = new T.Color(0xf0e5d8),
      red = new T.Color(0xb13142)
    for (let i = 0; i < c.count; i++) {
      const l = g.attributes.uv.getY(i) / 22
      const upper = 1 - smooth(l, 0.222, 0.286),
        lower = smooth(l, 0.286, 0.356)
      ids.push(b, side > 0 ? 16 : 17, b + 1, 0)
      weights.push(upper, 1 - upper - lower, lower, 0)
      const tint = (l > 0.505 && l < 0.512) || (l > 0.519 && l < 0.526) ? red : cream
      const shade = c.getX(i)
      c.setXYZ(i, shade * tint.r, shade * tint.g, shade * tint.b)
    }
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(ids, 4))
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
    pieces.push(g)
  }
  const cloth = sleeveCloth(woven())
  const pair = new T.SkinnedMesh(mergeGeometries(pieces), cloth)
  pair.name = 'Varsity sleeves'
  pair.frustumCulled = false
  pair.castShadow = pair.receiveShadow = true
  root.add(pair)
  pair.bind(body.skeleton, body.bindMatrix)
  return () => {
    for (const i of [0, 1]) bones[16 + i].quaternion.identity().slerp(bones[5 + 3 * i].quaternion, 0.5)
  }
}

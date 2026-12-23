import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { mesh, arrival, std, shade, PI } from './engine.js'
import { pianoSite } from './babajanyanPlan.js'

// The casting is a single stationary, meshopt-compressed sculpture. The
// vertex channels are cavity, polish and casting texture from piano_bronze.py.
const grain = `
varying vec3 castingPos;
float castHash(vec3 p){
  p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33);
  return fract((p.x+p.y)*p.z);
}
float castNoise(vec3 p){
 vec3 a=floor(p),v=fract(p);v=v*v*(3.-2.*v);
 vec3 s=vec3(1,0,0);
 return mix(mix(mix(castHash(a),castHash(a+s.xyy),v.x),mix(castHash(a+s.yxy),castHash(a+s.xxy),v.x),v.y),
 mix(mix(castHash(a+s.yyx),castHash(a+s.xyx),v.x),mix(castHash(a+s.yxx),castHash(a+1.),v.x),v.y),v.z);
}`
function surface(color, metal, rough, bronze = false) {
  const m = std(color, { metalness: metal, roughness: rough, vertexColors: bronze })
  m.customProgramCacheKey = () => (bronze ? 'swan-bronze' : 'swan-granite')
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 castingPos;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
     #include <begin_vertex>
     castingPos=mat3(modelMatrix)*position;
   `,
      )
    s.fragmentShader =
      grain +
      '\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          bronze
            ? `
   float cavity=vColor.r, shine=smoothstep(.07,1.,vColor.g);
   float broad=castNoise(castingPos*9.43),grain=castNoise(castingPos*121.);
   float lines=castNoise(castingPos*vec3(106.,11.,120.));
   float stain=smoothstep(.44,.83,.58*broad+.27*lines+.15*grain+.22*(1.-cavity));
   vec3 aged=mix(vec3(.238,.209,.176),vec3(.127,.183,.162),stain);
   diffuseColor.rgb=mix(aged,vec3(.46,.372,.246),shine*shine)*(.23+1.15*cavity*cavity)
       *(.63+.38*grain+.22*lines+.13*vColor.b);
   `
            : `
   float chip=castNoise(castingPos*136.);
   float quartz=castHash(floor(castingPos*212.));
   float closeup=1.-smoothstep(.004,.022,length(fwidth(castingPos)));
   diffuseColor.rgb*=mix(1.,.46+.72*chip+.44*quartz,closeup);
   diffuseColor.rgb+=vec3(.12,.105,.095)*smoothstep(.73,.92,chip)*closeup;
   `,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `
   #include <roughnessmap_fragment>
   ` +
            (bronze
              ? 'roughnessFactor=clamp(.479+.135*stain+.095*(grain-.5)-shine*.24,.22,.65);'
              : 'roughnessFactor+=.119*(chip-.5);'),
        )
        .replace(
          '#include <normal_fragment_maps>',
          `
   #include <normal_fragment_maps>
   ` +
            (bronze
              ? `
   vec3 pat=vec3(castNoise(castingPos.zxy*93.),castNoise(castingPos.yzx*137.),grain)-.5;
   normal=normalize(normal+pat*(.129-.071*shine));
   `
              : ''),
        )
  }
  return m
}

// Incised, narrow Armenian capitals around the curved end. Each stroke
// has two facets and a dark valley to catch the side light from the lake.
function lettering(edge, side, add, light, dark) {
  const strokes = {
    Ա: [
      [
        [0, 1],
        [0, 0.19],
        [0.24, 0.07],
        [0.49, 0.16],
        [0.49, 0.99],
      ],
      [
        [0.5, 0.15],
        [0.7, 0.07],
        [0.99, 0.16],
        [0.99, 1],
      ],
    ],
    Ռ: [
      [
        [0, 0.07],
        [0, 0.88],
        [0.31, 1],
        [0.75, 0.94],
        [0.9, 0.76],
        [0.79, 0.54],
        [0.55, 0.47],
      ],
      [
        [0.41, 0.59],
        [0.69, 0.28],
        [1, 0.06],
      ],
    ],
    Ն: [
      [
        [0, 1],
        [0, 0.59],
        [0.82, 0.59],
      ],
      [
        [0.07, 0.12],
        [0.45, 0.057],
        [0.88, 0.16],
        [0.88, 1],
      ],
    ],
    Ո: [
      [
        [0, 0.05],
        [0, 0.85],
        [0.21, 0.99],
        [0.69, 0.99],
        [0.92, 0.86],
        [0.92, 0.05],
      ],
    ],
    Բ: [
      [
        [0.02, 0.06],
        [0.02, 0.91],
        [0.28, 1],
        [0.76, 0.95],
        [0.93, 0.76],
        [0.77, 0.56],
        [0.02, 0.56],
      ],
      [
        [0.02, 0.43],
        [0.94, 0.43],
      ],
    ],
    Ջ: [
      [
        [0, 0.15],
        [0.77, 0.2],
        [0.92, 0.73],
        [0.73, 0.97],
        [0.24, 0.96],
        [0.06, 0.7],
        [0.14, 0.48],
        [0.73, 0.53],
      ],
      [
        [0.52, 0.31],
        [0.97, 0.04],
      ],
    ],
    Յ: [
      [
        [0.05, 0.98],
        [0.78, 0.98],
        [0.92, 0.86],
        [0.21, 0.54],
        [0.72, 0.57],
        [0.9, 0.4],
        [0.78, 0.16],
        [0.44, 0.07],
        [0, 0.16],
      ],
    ],
  }
  const path = (u, y, h) => {
    const t = Math.min(1, Math.max(0, u)) * 0.84
    const curve = t < 0.405 ? edge : side
    const s = t < 0.405 ? 0.57 - (t / 0.405) * 0.57 : 1 - (t - 0.405) * 1.41
    const p = curve.getPointAt(s),
      d = curve.getTangentAt(s)
    return [p.x - d.y * h, 1.033 + y * 0.246, -p.y - d.x * h]
  }
  const txt = 'ԱՌՆՈ ԲԱԲԱՋԱՆՅԱՆ'
  let a = [],
    b = []
  for (let [j, ch] of [...txt].entries()) {
    for (const stroke of strokes[ch] || []) {
      for (let i = 1; i < stroke.length; i++) {
        const [x, y] = stroke[i - 1],
          [u, v] = stroke[i]
        const dx = (u - x) * 0.56,
          dv = v - y,
          n = Math.hypot(dx, dv)
        const pos = (x, y, s) =>
          path(
            (j + 0.24 + x * 0.66 + (s * 0.11 * dv) / n) / txt.length,
            y - (s * 0.059 * dx) / n,
            s ? 0.024 : 0.039,
          )
        for (let s of [-1, 1]) {
          const p = pos(x, y, 0),
            q = pos(u, v, 0),
            l = pos(x, y, s),
            r = pos(u, v, s)
          ;(s === 1 ? a : b).push(...l, ...p, ...q, ...l, ...q, ...r)
        }
      }
    }
  }
  for (const [arr, m] of [
    [a, light],
    [b, dark],
  ]) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(arr, 3))
    g.computeVertexNormals()
    m.side = T.DoubleSide
    add(g, m)
  }
}
export function pianoMemorial() {
  const group = new T.Group()
  group.name = 'Առնո Բաբաջանյան · Swan Lake'
  group.position.set(pianoSite.origin.x, 0, pianoSite.origin.z)
  group.rotation.y = -pianoSite.angle
  arrival('babajanyan', ({ scene }) => {
    const figure = scene.clone()
    figure.traverse((o) => {
      if (!o.isMesh) return
      o.material = surface(0xffffff, 0.584, 0.41, true)
      o.castShadow = o.receiveShadow = true
    })
    group.add(figure)
  })
  const slab = surface(0x896558, 0.061, 0.299),
    granite = surface(0x957866, 0.085, 0.43),
    polished = surface(0x674f47, 0.084, 0.328)
  const base = surface(0x61514b, 0.018, 0.639),
    metal = surface(0x3b3b36, 0.449, 0.365)
  const pieces = new Map()
  const add = (g, m) => {
    if (!pieces.has(m)) pieces.set(m, [])
    g.deleteAttribute('uv')
    pieces.get(m).push(g.index ? g.toNonIndexed() : g)
  }
  const box = (m, x, y, z, w, h, d, rz = 0, ry = 0) =>
    add(new T.BoxGeometry(w, h, d).rotateZ(rz).rotateY(ry).translate(x, y, z), m)
  function shape(plan, low, h, r, m, warp) {
    const g = new T.ExtrudeGeometry(plan, {
      depth: h - 2 * r,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: r,
      bevelThickness: r,
      curveSegments: 32,
    })
    g.rotateX(-PI / 2).translate(0, low + r, 0)
    if (warp) {
      const p = g.attributes.position
      for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + warp(p.getX(i), p.getZ(i)))
      g.computeVertexNormals()
    }
    add(g, m)
  }
  const plinth = new T.Shape()
  plinth.moveTo(-2.57, -1.36)
  plinth.bezierCurveTo(-2.31, -1.68, -1.85, -1.19, -1.24, -1.24)
  plinth.bezierCurveTo(-0.48, -1.29, 1.41, -1.57, 1.53, -0.42)
  plinth.bezierCurveTo(1.86, 1.01, 0.14, 1.39, -1.4, 1.211)
  plinth.lineTo(-2.57, -1.36)
  const rise = (x, z) => 0.024 + 0.2 * Math.min(1, Math.max(0, 1 - (x + 0.862) * 0.132 - (z + 0.184) * 0.39))
  shape(plinth, -0.258, 0.35, 0.016, base, rise)
  shape(plinth, 0.069, 0.142, 0.014, slab, rise)
  const tail = new T.Shape()
  tail.moveTo(-0.58, 0.76)
  tail.bezierCurveTo(0.53, 0.909, 0.947, 0.042, 1.76, 0.123)
  tail.bezierCurveTo(3.04, 0.259, 3.093, -1.258, 2.054, -1.327)
  tail.bezierCurveTo(1.568, -1.351, 1.13, -1.232, 0.6, -1.199)
  tail.lineTo(-0.701, -0.977)
  tail.lineTo(-0.58, 0.76)
  // A narrow granite soundboard runs to the keys. The front face drops
  // into the deep, round rim over the single metal pedestal.
  shape(tail, 0.877, 0.179, 0.014, granite)
  const rim = new T.Shape()
  rim.moveTo(1.304, 0.064)
  rim.lineTo(1.76, 0.123)
  rim.bezierCurveTo(3.04, 0.259, 3.093, -1.258, 2.054, -1.327)
  rim.bezierCurveTo(1.568, -1.351, 1.13, -1.232, 0.6, -1.199)
  rim.lineTo(0.6, -1.046)
  rim.bezierCurveTo(1.12, -1.06, 1.651, -1.211, 2.02, -1.185)
  rim.bezierCurveTo(2.857, -1.135, 2.85, 0.103, 1.731, -0.013)
  rim.lineTo(1.302, -0.07)
  rim.closePath()
  shape(rim, 0.893, 0.467, 0.016, polished)
  lettering(rim.curves[2], rim.curves[1], add, std(0xdfcbb2, { roughness: 0.613 }), std(0x432f29))
  // Rough-faced facets either side of the folded score.
  box(granite, 0.387, 1.101, -0.063, 1.428, 0.119, 1.163, -0.125, 0.134)
  box(polished, -0.262, 1.112, 0.12, 0.548, 0.083, 1.568, 0.263, 0.141)
  box(granite, -0.537, 1.01, 0.11, 0.268, 0.114, 1.59, 0.147, 0.141)
  box(metal, -0.638, 0.914, 0.111, 0.183, 0.079, 1.563, 0.069, 0.141)
  for (let j = 0; j < 23; j++) {
    const z = (j - 11) * 0.067
    box(polished, -0.617 + 0.137 * z, 1.022, 0.146 + z, 0.206, 0.068, 0.064, 0.073, 0.138)
  }
  box(metal, 2.11, 0.032, 0.638, 0.551, 0.081, 0.559)
  const turned = [
    [0.124, 0.062],
    [0.128, 0.113],
    [0.098, 0.172],
    [0.097, 0.586],
    [0.123, 0.611],
    [0.126, 0.642],
    [0.109, 0.664],
    [0.146, 0.685],
    [0.149, 0.721],
    [0.132, 0.742],
    [0.171, 0.771],
    [0.175, 0.841],
    [0.231, 0.883],
    [0.233, 0.907],
  ]
  add(
    new T.LatheGeometry(
      turned.map((q) => new T.Vector2(...q)),
      40,
    ).translate(2.11, 0, 0.638),
    metal,
  )
  for (const [m, parts] of pieces) mesh(mergeGeometries(parts), m, 0, 0, 0, true, group)
  for (const [x, z, w, d] of [
    [-0.48, 0.041, 5.7, 4.6],
    [2.11, 0.638, 1.29, 1.19],
  ]) {
    const p = pianoSite.world(x, z)
    shade(p.x, 0.01, p.z, w, d, -pianoSite.angle)
  }
  return group
}

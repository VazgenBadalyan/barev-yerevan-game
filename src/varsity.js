import * as T from 'three'
import { panel, section, woven } from './armenShirt.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const { cos, sin, PI, abs } = Math
const { smoothstep: fade } = T.MathUtils
// Height, width radius, depth radius, centre and shade in the hero's rest pose.
const cut = [
  [-0.034, 0.144, 0.106, -0.029, 0.47],
  [-0.029, 0.191, 0.143, -0.029, 0.69],
  [-0.023, 0.195, 0.151, -0.027, 0.98],
  [0.008, 0.197, 0.152, -0.026, 0.98],
  [0.025, 0.199, 0.156, -0.025, 0.88],
  [0.029, 0.202, 0.157, -0.026, 0.76],
  [0.036, 0.21, 0.162, -0.025, 0.96],
  [0.061, 0.214, 0.162, -0.022, 1],
  [0.094, 0.21, 0.158, -0.022, 0.98],
  [0.142, 0.203, 0.151, -0.024, 0.99],
  [0.195, 0.199, 0.146, -0.028, 1],
  [0.246, 0.197, 0.143, -0.031, 1],
  [0.304, 0.199, 0.144, -0.033, 0.96],
  [0.374, 0.208, 0.143, -0.037, 0.98],
  [0.439, 0.218, 0.142, -0.041, 1],
  [0.498, 0.225, 0.136, -0.045, 1],
  [0.544, 0.225, 0.125, -0.046, 1],
  [0.571, 0.216, 0.116, -0.047, 1],
  [0.599, 0.192, 0.108, -0.046, 1],
  [0.626, 0.139, 0.093, -0.041, 0.98],
  [0.638, 0.107, 0.089, -0.036, 0.92],
  [0.64, 0.102, 0.089, -0.035, 0.81],
  [0.646, 0.099, 0.088, -0.033, 0.98],
  [0.679, 0.093, 0.085, -0.033, 1],
  [0.685, 0.09, 0.082, -0.033, 0.86],
  [0.681, 0.077, 0.07, -0.033, 0.67],
  [0.662, 0.062, 0.05, -0.033, 0.47],
]
function shell(t, u) {
  const [h, w, d, zc, shade] = section(cut, t)
  const a = 2 * PI * u,
    c = cos(a),
    s = sin(a)
  const bottom = 1 - fade(h, 0.023, 0.042),
    top = fade(h, 0.59, 0.67)
  const collar = fade(h, 0.525, 0.649) * Math.max(c, 0) ** 2
  const y = h - 0.056 * collar + 0.0026 * sin(4 * a + 0.3) * bottom
  const flank = fade(abs(s), 0.28, 0.86)
  const fold =
    (0.0029 * sin(13 * a - 8 * h) +
      0.0021 * sin(19 * a + 13 * h) +
      0.0017 * sin(28 * a + 4 * h) +
      (0.0042 * sin(68 * h + sin(4 * a) * 3 + a) + 0.0014 * cos(121 * h - 12 * a)) *
        (1.27 - fade(h, 0.07, 0.32)) *
        flank +
      0.0027 * flank * sin(52 * h + 5 * sin(a * 3)) * fade(h, 0.28, 0.44)) *
    (1 - top) *
    (1 - bottom)
  const width = 0.064 - 0.042 * fade(h, 0.02, 0.473) + 0.014 * fade(h, 0.53, 0.658)
  const opening = abs(s * w) - width
  const x = (w + fold) * s
  const lapel = c > 0 ? 0.014 * fade(opening, -0.009, 0.002) * (1 - fade(opening, 0.013, 0.041)) : 0
  const z = zc + (d + fold) * c * (1 + 0.23 * s * s) + lapel
  const ao = 1 - 0.3 * fade(abs(s), 0.61, 1) * fade(y, 0.16, 0.44) * (1 - fade(y, 0.51, 0.64))
  return [x, y, z, shade * ao * (1 + fold * 13), u * 30, y * 27]
}

export function varsity(root, body, badge) {
  const m = new T.MeshStandardMaterial({
    map: woven(),
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.91,
  })
  const parts = [panel(new T.Group(), m, 70, 88, shell, { closed: true, inside: true }).geometry]
  // A pair of pearly snap fasteners on each row, perfectly attached to the placket.
  for (const sign of [-1, 1])
    for (let j = 0; j < 7; j++) {
      const h = 0.017 + j * 0.084
      const x = sign * (0.077 - 0.042 * fade(h, 0.02, 0.473))
      let t = 0
      for (let i = 0; i < 14; i++) t += (shell(t, 0)[1] < h ? 1 : -1) * 0.5 ** (i + 1)
      const u = Math.asin(abs(x) / section(cut, t)[1]) / (2 * PI)
      const z = shell(t, sign * u)[2]
      const g = new T.SphereGeometry(0.0071, 10, 6).scale(1, 1, 0.59).translate(x, h, z + 0.0015)
      const tone = new Float32Array(g.attributes.position.count * 3).fill(1)
      g.setAttribute('color', new T.BufferAttribute(tone, 3))
      parts.push(g)
    }
  const g = mergeGeometries(parts)
  const ids = [],
    weights = [],
    p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i),
      wa = fade(y, 0.018, 0.21),
      wb = fade(y, 0.21, 0.46)
    ids.push(0, 1, 2, 0)
    weights.push(1 - wa, wa - wb, wb, 0)
  }
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(ids, 4))
  g.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
  const fasteners = new Float32Array(p.count)
  fasteners.fill(1, parts[0].attributes.position.count)
  g.setAttribute('fastener', new T.BufferAttribute(fasteners, 1))
  m.customProgramCacheKey = () => 'varsity-knit-1'
  m.onBeforeCompile = (s) => {
    s.uniforms.badge = { value: badge }
    s.vertexShader =
      'attribute float fastener; varying vec4 pattern;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\npattern=vec4(position,fastener);',
      )
    s.fragmentShader =
      'uniform sampler2D badge; varying vec4 pattern;\n' +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
   #include <map_fragment>
   float x=abs(pattern.x),y=pattern.y,z=pattern.z;
   vec3 wool=vec3(.392,.012,.032), ivory=vec3(.939,.827,.678);
   vec3 fabric=wool;
   float edge=x-(.064-.042*smoothstep(.02,.473,y)+.014*smoothstep(.53,.658,y));
   float fold=y+.056*pow(max(0.,(z+.033)/.093),2.)*smoothstep(.474,.59,y);
   if(z>-.025 && edge<0.) {
     fabric=vec3(.857,.818,.772)*(.72+.24*smoothstep(.0,.029,-edge));
     if(fold>.64)fabric=vec3(.68,.63,.548);
   } else {
     if(z>.02 && edge<.029) {
       fabric*=.84;
       if(abs(edge-.004)<.001||abs(edge-.025)<.001)fabric*=1.28;
     }
     float welt=x-(.11+.345*(.218-y));
     if(z>.015&&y>.087&&y<.237&&abs(welt)<.014) {
       fabric=mix(vec3(.136,.005,.012),ivory*.85,smoothstep(.001,.004,abs(welt)));
       if(abs(welt)>.012)fabric=wool*.58;
     }
     if(y<.025 || fold>.642){
       float dist=y<.025?abs(y-.002):abs(fold-.661);
       float stitch=1.-smoothstep(.003,.0045,abs(dist-.008));
       fabric=mix(wool*.81,ivory,stitch);
       fabric*=1.-.093*cos(atan(pattern.x,z+.032)*192.);
     }
     if(z<-.094 && y>.166 && y<.51){
       vec2 p=vec2(.5-pattern.x*3.32,.5+(y-.342)*4.);
       if(abs(p.x-.5)<.5&&abs(p.y-.5)<.5){
         vec4 ink=texture2D(badge,p);fabric=mix(fabric,ink.rgb,ink.a*.96);
       }
     }
     if(pattern.x>.051 && pattern.x<.155 && z>.018 && y>.378 && y<.466){
       vec2 p=vec2(.5+(pattern.x-.103)*9.65,.5+(y-.422)*11.9);
       vec4 ink=texture2D(badge,p);fabric=mix(fabric,ink.rgb,ink.a);
     }
   }
   if(z>.02 && edge<0.)fabric*=1.0+.075*cos(125.*x+5.*y);
   diffuseColor.rgb*=mix(fabric,ivory,pattern.w);
   `,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.3,pattern.w);',
        )
  }
  const jacket = new T.SkinnedMesh(g, m)
  jacket.name = 'Yerevan varsity jacket'
  jacket.castShadow = jacket.receiveShadow = true
  jacket.frustumCulled = false
  root.add(jacket)
  jacket.bind(body.skeleton, body.bindMatrix)
  return jacket
}

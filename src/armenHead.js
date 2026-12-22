import * as T from 'three'
import { mesh, textures, TAU } from './engine.js'

// The silhouette and facial features are in pixels of the original 914 x 1024 portrait.
// Each horizontal section records row, left and right boundaries, and front, side
// and rear depths in millimetres relative to the head joint.
const sections = [
  [6, 411, 491, -3, -5, -9],
  [12, 379, 525, 25, -3, -30],
  [24, 324, 571, 55, -2, -52],
  [43, 297, 586, 79, 1, -73],
  [64, 273, 619, 94, 3, -88],
  [89, 234, 633, 111, 6, -104],
  [126, 215, 669, 122, 8, -114],
  [158, 190, 677, 126, 8, -119],
  [188, 177, 701, 122, 6, -121],
  [212, 187, 705, 115, 3, -123],
  [239, 185, 701, 110, 1, -124],
  [269, 178, 690, 109, 0, -125],
  [309, 184, 685, 108, -1, -124],
  [333, 188, 680, 107, -2, -123],
  [356, 191, 679, 103, -4, -122],
  [377, 194, 671, 101, -4, -121],
  [401, 210, 660, 102, -5, -119],
  [424, 221, 651, 105, -5, -116],
  [454, 227, 645, 106, -5, -111],
  [487, 231, 639, 105, -6, -106],
  [524, 234, 635, 106, -6, -99],
  [553, 238, 631, 105, -4, -92],
  [581, 242, 627, 104, 0, -85],
  [608, 252, 620, 103, 4, -73],
  [635, 267, 606, 104, 11, -62],
  [654, 281, 588, 104, 20, -49],
  [672, 298, 566, 103, 30, -32],
  [691, 317, 541, 101, 41, -12],
  [710, 340, 519, 98, 51, 11],
  [725, 362, 497, 93, 59, 29],
  [739, 388, 473, 85, 65, 45],
  [748, 408, 449, 76, 67, 58],
  [751, 424, 434, 69, 66, 63],
]
const mm = 0.000367
const rise = (y) => 0.294 - y * mm
const smooth = T.MathUtils.smoothstep
const bell = (x, y) => Math.exp(-(x * x + y * y))
const mix = T.MathUtils.lerp
function section(profile, y) {
  let i = 1
  while (i < profile.length - 1 && profile[i][0] < y) i++
  const p = profile[i - 1],
    q = profile[i],
    left = profile[Math.max(0, i - 2)],
    right = profile[Math.min(profile.length - 1, i + 1)]
  const d = q[0] - p[0],
    t = (y - p[0]) / d
  return p.map((a, j) => {
    const b = q[j],
      u = ((b - left[j]) * d) / (q[0] - left[0]),
      v = ((right[j] - a) * d) / (right[0] - p[0])
    return mix(a, b, t * t * (3 - 2 * t)) + t * (1 - t) * (u * (1 - t) - v * t)
  })
}

// Depth relief for the eye sockets, bridge, alae, cheeks, lips and chin.
// Keep the projected positions of the features measured from the portrait.
function facialDepth(x, y) {
  const dx = x - 422,
    abs = Math.abs(dx)
  const eye = abs - 95
  const line = y - 374 + dx * 0.024
  const mouth = y - 551 + 0.00148 * dx * dx
  return (
    -8 * bell(eye / 63, line / 38) +
    5 * bell(eye / 79, (line + 39) / 26) +
    4.8 * bell((abs - 121) / 75, (y - 442) / 57) +
    15 * bell(dx / 36, (y - 422) / 76) +
    20 * bell(dx / 40, (y - 462) / 31) +
    8.1 * bell((abs - 38) / 22, (y - 474) / 17) -
    2.9 * bell((abs - 23) / 11, (y - 486) / 7) +
    4.6 * bell(dx / 81, (y - 519) / 40) +
    4.3 * bell(dx / 64, (mouth + 7) / 11) +
    5.1 * bell(dx / 62, (mouth - 19) / 14) -
    4.2 * bell((abs - 104) / 25, mouth / 29) +
    3.3 * bell(dx / 73, (y - 649) / 52)
  )
}
function waves(a, y) {
  return (
    0.45 * Math.sin(32 * a + 0.073 * y) +
    0.26 * Math.cos(46 * a - 0.094 * y) +
    0.19 * Math.sin(24 * a + 0.129 * y) +
    0.1 * Math.cos(88 * a + 0.243 * y)
  )
}
function headPoint(row, a) {
  const [y, l, r, front, side, back] = row,
    c = Math.cos(a),
    s = Math.sin(a)
  const u = mix(l, r, 0.5 + 0.5 * s)
  const hair = 1 - smooth(y, 171 + 44 * Math.abs(s), 241 + 135 * Math.abs(s))
  const curl = hair * waves(a, y)
  const x = (u - 435) * mm * (1.037 + 0.073 * smooth(y, 432, 665)) + s * curl * 0.0034
  let z = side + (c > 0 ? (front - side) * Math.pow(c, 0.716) : (back - side) * Math.pow(-c, 0.91))
  z += facialDepth(u, y) * smooth(c, 0, 0.52) + 4 * curl * c
  // Continue the haircut round the back, and the dark beard under the jaw.
  const rear = smooth(-c, -0.19, 0.16)
  const scalp = 1 - smooth(y, 456 + 70 * -c, 502 + 70 * -c)
  const beard = smooth(y, 520, 603)
  const patch = [
    387 + 111 * Math.sin(2 * a) + 0.07 * (y - 153),
    94 + 0.026 * y + 33 * Math.sin(5 * a + 0.019 * y),
  ]
  const under = [384 + 111 * (s + 0.22), 682 + 24 * Math.cos(a * 3)]
  return {
    p: [x, rise(y), z * 0.001],
    uv: [u, y],
    reverse: rear,
    backUV: scalp > 0.5 ? patch : under,
    scalp,
    beard,
  }
}

function makeSurface(m, head, rows, cols, at) {
  const verts = [],
    coords = [],
    sample = [],
    ix = []
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j <= cols; j++) {
      const { p, uv, reverse = 0, backUV = [0, 0], scalp = 0, beard = 0 } = at(i, j)
      verts.push(...p)
      coords.push(...uv)
      sample.push(backUV[0], backUV[1], reverse, scalp > 0 ? scalp : -beard)
      if (i && j) {
        const n = i * (cols + 1) + j
        ix.push(n - cols - 2, n - 1, n, n - cols - 2, n, n - cols - 1)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setIndex(ix)
  g.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(coords, 2))
  g.setAttribute('reverse', new T.Float32BufferAttribute(sample, 4))
  g.computeVertexNormals()
  const node = mesh(g, m, 0, 0, 0, true, head)
  return node
}

const earL = [
  [372, 188, 203],
  [384, 183, 220],
  [426, 203, 232],
  [451, 201, 237],
  [491, 212, 239],
  [526, 219, 244],
  [541, 229, 237],
]
const earR = [
  [361, 671, 686],
  [375, 648, 695],
  [410, 642, 688],
  [441, 636, 684],
  [478, 628, 676],
  [518, 625, 666],
  [531, 633, 655],
]

// The eyelids close over the eyes and the lower lip follows the jaw. The rest
// coordinates used for the texture stay attached to the moving surface.
function portraitSurface(expression, acting) {
  return new T.ShaderMaterial({
    defines: textures.armen ? {} : { GUEST_ATLAS: 1 },
    uniforms: {
      face: { value: textures.armen ?? textures.yerevantsis },
      motion: { value: expression },
      acting: { value: acting },
    },
    side: T.DoubleSide,
    vertexShader: `
    attribute vec4 reverse;
    varying vec4 underside;
    varying vec2 pixels;
    varying vec3 n;
    uniform vec2 motion;
    uniform vec2 acting;
    float gaussian(vec2 p){return exp(-dot(p,p));}
    void main(){
      vec3 v=position;
      float dx=uv.x-422.;
      float lips=uv.y-563.+.00155*dx*dx;
      float widening=(1.-smoothstep(47.,108.,abs(dx)))*smoothstep(-3.,3.,lips);
      float jaw=smoothstep(486.,645.,uv.y)*(1.-smoothstep(119.,217.,abs(dx)));
      float front=1.-smoothstep(.04,.61,reverse.z);
      // Relax the corners while eating and glance down at the plate.
      float corners=gaussian(vec2((abs(dx)-80.)/45.,lips/41.));
      v.y-=.009*acting.x*corners*front;
      v.z+=.004*acting.x*front*gaussian(vec2(dx/65.,lips/36.));
      v.y+=.0065*acting.y*gaussian(vec2((abs(dx)-95.)/74.,(uv.y-335.)/23.))*front;
      v.y-=motion.y*front*(.0045*jaw+.0044*widening*(1.-smoothstep(0.,55.,lips)));
      v.z+=motion.y*front*.0011*jaw;
      float h=uv.y-374.+dx*.024;
      float lid=gaussian(vec2((abs(dx)-95.)/40.,(h+4.)/18.));
      v.y-=.0035*motion.x*lid;
      pixels=uv;
      underside=reverse;
      n=normalize(normalMatrix*normal);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
    }
  `,
    fragmentShader: `
    uniform sampler2D face;
    uniform vec2 motion;
    uniform vec2 acting;
    varying vec2 pixels;
    varying vec4 underside;
    varying vec3 n;
    #ifdef GUEST_ATLAS
    // Fictional portrait 8 has its eyes at 116/280 and lips at 199/280.
    // Match them to the animated eyelids and jaw of the seated rig.
    vec3 photo(vec2 px){
      float u=clamp(.51+(px.x-422.)*.00152,.135,.865);
      float v=px.y<374.?mix(.028,.414,px.y/374.):.414+(px.y-374.)*.00153;
      vec3 skin=texture2D(face,vec2(u,2.-clamp(v,.019,.947))*.25).rgb;
      return mix(skin,vec3(.58,.308,.167),smoothstep(701.,759.,px.y));
    }
    #else
    vec3 photo(vec2 px){return texture2D(face,vec2(px.x/914.,1.-px.y/1024.)).rgb;}
    #endif
    void main(){
      vec3 base=photo(pixels);
      // White studio backdrop sometimes shows through the outer curls.
      float crown=1.-smoothstep(106.,164.,pixels.y);
      float edgeHair=smoothstep(190.,243.,abs(pixels.x-435.))*(1.-smoothstep(290.,345.,pixels.y));
      base=mix(base,photo(vec2(432.+64.*sin(pixels.x*.013),74.+.39*pixels.y)),
         max(crown,edgeHair)*smoothstep(.089,.31,base.b));
      float dx=pixels.x-422.;
      float ey= pixels.y-374.+dx*.024;
      float ex=(abs(dx)-95.)/52.;
      float lid=1.-smoothstep(.83,1.06,length(vec2(ex,ey/14.)));
      float iris=(1.-smoothstep(13.,21.,length(vec2(ex*52.,ey))))*lid;
      base=mix(base,photo(pixels-vec2(.7,4.)*acting.x),iris);
      float line=ey-6.+6.*ex*ex;
      vec3 blink=photo(vec2(pixels.x,pixels.y-24.))*(.38+.62*smoothstep(.45,2.6,abs(line)));
      base=mix(base,blink,lid*motion.x);
      float lips=pixels.y-563.+.00155*dx*dx;
      float closeMouth=(1.-smoothstep(3.,10.,abs(lips+5.)))*(1.-smoothstep(45.,89.,abs(dx)));
      base=mix(base,photo(pixels+vec2(0.,14.))*vec3(.75,.55,.52),acting.x*closeMouth*.95);
      float opening=1.-smoothstep(.7+2.*motion.y,3.7+4.*motion.y,abs(lips));
      base*=1.-.91*motion.y*opening*(1.-smoothstep(54.,99.,abs(dx)));
      vec3 rear=photo(underside.xy);
      vec3 neck=vec3(.4,.174,.09);
      rear=mix(neck,rear,clamp(abs(underside.w)*1.7,0.,1.));
      base=mix(base,rear,underside.z);
      vec3 norm=normalize(n);
      float key=max(0.,dot(norm,normalize(vec3(.34,.65,.6))));
      float fill=.47+.53*max(norm.z,0.);
      float edge=pow(1.-max(norm.z,0.),3.);
      float chin=smoothstep(681.,749.,pixels.y);
      vec3 lit=base*(vec3(.668,.584,.524)*(.78+.22*fill)+vec3(.26,.258,.242)*key);
      lit*=1.-.33*chin;
      lit+=vec3(.012,.009,.007)*key*edge;
      gl_FragColor=vec4(lit,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `,
  })
}

export function armenHead(head, expression) {
  const acting = new T.Vector2()
  const m = portraitSurface(expression, acting)
  const rows = 251,
    cols = 182
  const rings = Array.from({ length: rows + 1 }, (_, i) => section(sections, mix(6, 751, i / rows)))
  const skull = makeSurface(m, head, rows, cols, (i, j) => headPoint(rings[i], TAU * (j / cols - 0.5)))
  skull.name = 'Armen · head'
  for (const ear of [earL, earR]) {
    makeSurface(m, head, 44, 32, (i, j) => {
      const [y, l, r] = section(ear, mix(ear[0][0], ear.at(-1)[0], i / 44))
      const a = TAU * (j / 32 - 0.5),
        x = mix(l, r, 0.5 + 0.5 * Math.sin(a))
      return {
        p: [
          (x - 435) * mm * 1.076,
          rise(y),
          0.001 * (5 + 0.26 * (r - l) * Math.cos(a) - 0.23 * (Math.abs(x - 435) - 213)),
        ],
        uv: [x, y],
      }
    })
  }
  return acting
}

import * as T from 'three'
import rings from './portraitRings.json' with { type: 'json' }
import { hairdo } from './portraitHair.js'
import { lines, tones } from './portraitData.js'

// The mesh, the eye pivots, and the grooming curves share a coordinate
// system in millimetres relative to the nose. Shared by nearby pedestrians and dialogue.
const shapes = new Map()
const { exp, abs, max, min, sqrt } = Math
const smooth = (a, b, t) => T.MathUtils.smoothstep(t, a, b)
function raw(data, Type) {
  const str = atob(data),
    bytes = new Uint8Array(str.length)
  for (let i = 0; i < str.length; i++) bytes[i] = str.charCodeAt(i)
  return new Type(bytes.buffer)
}
export function faceMesh(style) {
  if (shapes.has(style)) return shapes.get(style)
  const geo = new T.BufferGeometry()
  const quads = raw(rings.rings, Uint16Array),
    idx = []
  for (let i = 0; i < quads.length; i += 4) {
    const a = quads[i],
      b = quads[i + 1],
      c = quads[i + 2],
      d = quads[i + 3]
    idx.push(a, b, c, a, c, d)
  }
  const pos = Float32Array.from(raw(rings.xyz, Int16Array), (x) => x * 0.01)
  const controls = new Float32Array(pos.length)
  for (let i = 0; i < pos.length; i += 3) {
    const x = pos[i],
      y = pos[i + 1],
      z = pos[i + 2],
      a = abs(x)
    const near = smooth(-66, -38, z),
      dx = (a - 30.25) / 13.6
    const bell = (u, v, w, h) => exp(-(((a - u) / w) ** 2 + ((y - v) / h) ** 2)) * near
    const lower = 1 - smooth(-33.01, -32.21, y + 0.55 * smooth(11, 22, a) - 0.88 * bell(8, -32, 5, 6))
    controls[i] =
      near * (1 - smooth(17, 28, a)) * (1 - smooth(-32, -20, y)) * (lower - smooth(-46, -40, y) * 0.05)
    const eyelid = near * (1 - smooth(0.86, 1.31, abs(dx))) * (1 - smooth(5, 13, abs(y - 30.3)))
    const eyeLower = 25.68 + 1.1 * dx + 4.04 * dx * dx
    controls[i + 1] = eyelid * (y > 30.2 + dx ? min(0, eyeLower - y) : max(0, eyeLower - y) * 0.4)
    pos[i + 1] += controls[i + 1] * 0.088 + bell(22, -32, 13, 9) * 2.09 + bell(20, 43, 13, 14) * 1.75
    controls[i + 2] = near * exp(-(((a - 21) / 16) ** 2 + ((y + 32) / 13) ** 2))
    pos[i + 1] += bell(0, -67, 36, 22) * (style === 0 ? 5 : 3.2)
    pos[i] *= 1 + bell(28, -33, 27, 27) * (style === 0 ? -0.015 : 0.067)
    pos[i + 2] += bell(0, -3, 16, 19) * (style === 0 ? -3 : -1.3)
    const neck = smooth(79, 108, -y)
    if (neck) {
      pos[i] = x * (1 - neck) + Math.sign(x) * min(a * 0.82, 41) * neck
      const back = -178 + 10 * smooth(72, 119, -y)
      const nz = -126 + (z + 126) * (1 - 0.39 * neck)
      pos[i + 2] = nz + neck * max(0, back - nz)
    }
    pos[i + 2] += bell(0, 12, 11, 22) * (style === 0 ? 1.48 : 0.45)
    pos[i] *= 1 + (style === 0 ? -0.042 : 0.015) * bell(29, -32, 49, 34)
  }
  geo.setIndex(idx)
  geo.setAttribute('position', new T.BufferAttribute(pos, 3))
  geo.setAttribute('muscles', new T.BufferAttribute(controls, 3))
  geo.computeVertexNormals()
  // Smooth the very narrow lip and eyelid rims to avoid a bright outline
  // from the sky light at the low resolution of the street camera.
  const normals = geo.attributes.normal
  const nrm = new T.Vector3()
  for (let i = 0; i < normals.count; i++) {
    const x = pos[i * 3],
      y = pos[i * 3 + 1],
      z = pos[i * 3 + 2]
    const a = abs(x)
    const facing = smooth(-52, -32, z)
    const lids = (1 - smooth(6, 12, abs(y - 30))) * (1 - smooth(12, 19, abs(a - 30)))
    const lips = (1 - smooth(2, 9, abs(y + 32))) * (1 - smooth(18, 27, a))
    nrm
      .fromBufferAttribute(normals, i)
      .lerp(new T.Vector3(0.006 * x, 0, 1), facing * (lids * 0.75 + lips * 0.55))
      .normalize()
    normals.setXYZ(i, nrm.x, nrm.y, nrm.z)
  }
  shapes.set(style, geo)
  return geo
}

export const portraitVertex = `
  #include <begin_vertex>
  neutral=position;
  float a=abs(position.x);
  float f=muscles.x, eyelid=muscles.y;
  float grin=muscles.z*pose.w;
  transformed.x+=sign(position.x)*grin*3.6;
  transformed.y+=grin*5.3;
  transformed.y-=pose.y*(f*3.7+2.2*(1.-smoothstep(-62.,-39.,position.y))*smoothstep(-105.,-32.,position.z));
  transformed.z-=pose.y*f*1.35;
  transformed.y+=pose.x*eyelid*.91;
  transformed.z+=pose.x*abs(eyelid)*.126;
  float brow=exp(-pow(abs((position.y-46.)/7.),2.)-pow(abs((a-31.)/16.),2.))*smoothstep(-56.,-24.,position.z);
  transformed.y+=brow*(.72*pose.y+1.56*pose.w);
`
const pigment = `
  float x=neutral.x, y=neutral.y, z=neutral.z, u=abs(x);
  float jaw=1.-smoothstep(-75.,-25.,y);
  float ys=y-1.55*smoothstep(35.,46.,y)+3.3*smoothstep(11.,41.,u)*smoothstep(32.,45.,y);
  float px=.5+x*(.00473-.00037*smoothstep(40.,71.,u));
  float py;
  if(ys>30.5) py=marks.x-(ys-30.5)*1.345;
  else if(ys>-10.) py=mix(marks.x,marks.y,(30.5-ys)/40.5);
  else if(ys>-32.3) py=mix(marks.y,marks.z,(-10.-ys)/22.3);
  else py=mix(marks.z,marks.w,(-32.3-ys)/40.);
  vec2 portraitUv=(tile+vec2(clamp(px,.2,.8),1.-clamp(py/275.,.135,.965)))*.25;
  vec3 albedo=texture2D(atlas,portraitUv).rgb;
  float crease=pow(abs(u-30.)/16.,2.)+pow(abs(y-30.5)/7.,2.);
  float eyelid=1.-smoothstep(.45,1.39,crease);
  float coverage=(1.-smoothstep(31.-jaw*10.,71.-jaw*21.,u))*(1.-smoothstep(46.,100.,y))*smoothstep(-75.,-58.,y)*smoothstep(-63.,-38.,z);
  float eyearea=exp(-pow(abs(u-30.)/18.,2.)-pow(abs(y-30.)/9.,2.));
  float mid=1.-smoothstep(10.,38.,u);
  vec3 tint=skin*(1.+vec3(.065,-.023,-.009)*exp(-pow(abs(y-10.)/18.,2.)));
  albedo=mix(albedo,tint*vec3(.84,.73,.68),eyelid);
  vec3 tone=mix(tint,albedo,coverage*.964);
  float arch=exp(-pow(abs((y-48.)/8.),2.))*(1.-smoothstep(13.,26.,abs(u-32.)))*smoothstep(-70.,-34.,z);
  tone*=1.-.44*arch*(1.-smoothstep(.04,.19,albedo.g));
  float ear=smoothstep(65.,78.,u)*smoothstep(-155.,-128.,z)*(1.-smoothstep(-87.,-70.,z));
  tone*=mix(vec3(1.),vec3(1.13,.77,.73),ear);
  float cavity=(1.-smoothstep(-30.,-18.,z))*(1.-smoothstep(17.,23.,u))*(1.-smoothstep(2.5,8.,abs(y+32.4)));
  float nostril=(1.-smoothstep(1.5,4.3,length(vec2((u-9.)*.8,y+8.8))))*smoothstep(-24.,-13.,z);
  tone*=1.-.37*nostril;
  float lip=1.-smoothstep(.84,1.07,length(vec2(u/22.7,(y+33.4)/9.25)));
  tone=mix(tone,tone*vec3(1.,.64,.68),lip*.38);
  tone*=1.-.81*cavity;
  tone*=1.-.24*eyearea;
  float ux=(u-30.25)/13.75;
  float curve=sqrt(max(0.,1.-ux*ux));
  float ridge=30.2+4.61*curve+1.1*ux;
  float liner=(1.-smoothstep(1.12,2.83,abs(y-ridge)))*(1.-smoothstep(12.,15.,abs(u-30.25)))*smoothstep(-45.,-35.,z);
  tone*=1.-.92*liner;
  float rim=abs(y-30.55-ux);
  float lash=(1.-smoothstep(.2,1.5,abs(rim-4.12*curve)))*(1.-smoothstep(11.8,14.6,abs(u-30.25)))*smoothstep(-50.,-33.,z);
  tone*=1.-.53*lash;
  tone*=1.-.12*smoothstep(-38.,-32.,z)*(1.-smoothstep(-31.,-26.,z))*(1.-smoothstep(4.,7.,rim))*(1.-smoothstep(9.,15.,abs(u-30.25)));
  tone*=1.-.16*smoothstep(74.,109.,y);
  tone*=1.-.27*smoothstep(38.,74.,u);
  float shade=(1.-smoothstep(-125.,-57.,y))*smoothstep(-182.,-89.,z);
  tone*=1.-.27*shade;
  float scalp=smoothstep(73.,97.,y+.21*u)+smoothstep(88.,109.,-z);
  tone*=1.-.97*smoothstep(158.,174.,-z)*smoothstep(-34.,-13.,y);
  tone*=1.-.97*min(1.,scalp)*smoothstep(25.,54.,y);
  float pore=fract(sin(dot(floor(neutral.xy*1.83+neutral.z*.87),vec2(16.388,44.7)))*8145.89);
  tone*=.963+.074*pore;
  diffuseColor.rgb=tone;
`
function complexion(id, expression, atlas) {
  const m = new T.MeshStandardMaterial({ roughness: 0.708 })
  m.customProgramCacheKey = () => 'fitted-profile-1'
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {
      pose: { value: expression },
      marks: { value: new T.Vector4(...lines[id]) },
      tile: { value: new T.Vector2(id % 4, 3 - Math.floor(id / 4)) },
      skin: { value: new T.Color(tones[id]) },
      atlas: { value: atlas },
    })
    s.vertexShader =
      'attribute vec3 muscles; uniform vec4 pose; varying vec3 neutral;\n' +
      s.vertexShader.replace('#include <begin_vertex>', portraitVertex)
    s.fragmentShader =
      'varying vec3 neutral;uniform vec4 pose;uniform vec3 skin;uniform vec4 marks;uniform vec2 tile;uniform sampler2D atlas;\n' +
      s.fragmentShader
        .replace('#include <map_fragment>', pigment)
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\n roughnessFactor-=.21*lip+.068*mid;',
        )
  }
  return m
}
function lashes(rig, pose) {
  const pts = [],
    indices = [],
    motion = []
  for (const side of [-1, 1]) {
    const curve = new T.CatmullRomCurve3(
      [
        [16, 29.6, -31.4],
        [20, 31.9, -29.3],
        [25, 33.5, -28.5],
        [30.4, 34.4, -28.7],
        [35.1, 34.1, -29.5],
        [39.4, 32.8, -31.3],
        [43.8, 31.1, -33.9],
        [46.6, 31.7, -35],
      ].map((p) => new T.Vector3(...p)),
    )
    function at(t, w, h, l) {
      const i = pts.length / 3
      const p = curve.getPoint(t)
      const wt = Math.sin(Math.PI * t) ** 0.65
      pts.push(side * (p.x + w), p.y + h, p.z + l)
      motion.push(-wt * 7.3 - l * 0.75, wt * 0.6 - h * 0.2)
      return i
    }
    for (let i = 0; i <= 44; i++) {
      const t = i / 44
      const w = at(t, 0, 0, 0)
      at(t, 0, (0.2 + 1.17 * t) * Math.sin(Math.PI * t) ** 0.35, 0.41)
      if (i) indices.push(w - 2, w - 1, w, w, w - 1, w + 1)
    }
    for (let i = 0; i < 44; i++) {
      const t = 0.16 + i * 0.0187
      const len = (2.1 + 2.2 * t) * (0.74 + 0.25 * Math.cos(i * 24))
      const a = at(t, 0, 0.16, 0)
      at(t, 0.36, 0.5, 0)
      at(t, len * (t - 0.37), len * 0.6 + 0.43, len * 0.85)
      indices.push(a, a + 1, a + 2)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  g.setAttribute('drop', new T.Float32BufferAttribute(motion, 2))
  g.setIndex(indices)
  const m = new T.MeshBasicMaterial({ color: 0x271716, side: T.DoubleSide })
  m.onBeforeCompile = (s) => {
    s.uniforms.pose = { value: pose }
    s.vertexShader =
      'attribute vec2 drop;uniform vec4 pose;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\ntransformed.yz+=drop*pose.x;',
      )
  }
  rig.add(new T.Mesh(g, m))
}

export function eyes(group, expression, id, segments = 36) {
  const material = new T.MeshStandardMaterial({ roughness: 0.44 })
  material.customProgramCacheKey = () => 'portrait-eyes-1'
  material.onBeforeCompile = (s) => {
    s.uniforms.pose = { value: expression }
    s.uniforms.irisTone = { value: new T.Color([1, 5, 6].includes(id) ? 0x604636 : 0x543d2f) }
    s.vertexShader =
      'varying vec3 sphere;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nsphere=position;')
    s.fragmentShader =
      'varying vec3 sphere;uniform vec4 pose;uniform vec3 irisTone;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
     vec2 p=sphere.xy*vec2(15.9,14.7)-vec2(pose.z*1.57-.06,.51+.34*pose.y);
     float r=length(p)*.96;
     float f=atan(p.y,p.x);
     float strands=.9+.13*sin(f*73.+r)+.1*sin(f*117.-r);
     vec3 c=vec3(.262,.254,.239)*(1.-.63*smoothstep(4.,15.,abs(p.x)));
     vec3 iris=irisTone*strands*mix(1.28,.39,smoothstep(-4.,3.,p.y));
     iris*=1.-.78*smoothstep(4.8,5.99,r);
     iris=mix(vec3(.006,.003,.003),iris,smoothstep(2.44,3.02,r));
     c=mix(iris,c,smoothstep(5.3,6.42,r));
     diffuseColor.rgb=c*(1.-.69*smoothstep(.4,4.2,p.y));
     diffuseColor.rgb+=vec3(.51,.49,.43)*(1.-smoothstep(.58,1.06,length(p-vec2(-1.91,1.27))));
     diffuseColor.rgb+=vec3(.19,.19,.2)*(1.-smoothstep(.16,.47,length(p-vec2(2.2,-1.55))));
    `,
      )
  }
  for (const sign of [-1, 1]) {
    let o = new T.Mesh(new T.SphereGeometry(1, segments, (segments * 2) / 3), material)
    o.position.set(sign * 30.25, 30.12, -43.67)
    o.scale.set(15.9, 14.7, 13.8)
    group.add(o)
  }
}
const cuts = new WeakMap()
function shoulderCut(src) {
  if (cuts.has(src)) return cuts.get(src)
  const geo = src.clone(),
    p = geo.attributes.position,
    indices = geo.index.array,
    faces = []
  const cutoff = 0.653
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i],
      b = indices[i + 1],
      c = indices[i + 2]
    if (Math.min(p.getY(a), p.getY(b), p.getY(c)) < cutoff) faces.push(a, b, c)
  }
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    if (y > 0.532) {
      const t = smooth(0.555, 0.656, y)
      const z0 = -0.035 + (z + 0.035) * (1 - t * 0.78)
      p.setXYZ(i, x * (1 - t * 0.86), Math.min(y, 0.653) - 0.008 * t, z0)
    }
  }
  // The scan includes the ends of the old hair in the shoulder surface.
  // Average the bonded triangles before fitting the new collar.
  const average = new Float32Array(p.count * 3),
    count = new Uint16Array(p.count)
  const ids = new Map(),
    links = new Uint32Array(p.count)
  for (let i = 0; i < p.count; i++) {
    const key = [p.getX(i), p.getY(i), p.getZ(i)].map((x) => Math.round(x * 100000)).join(',')
    if (!ids.has(key)) ids.set(key, i)
    links[i] = ids.get(key)
  }
  for (let pass = 0; pass < 4; pass++) {
    average.fill(0)
    count.fill(0)
    for (let i = 0; i < faces.length; i++) {
      const a = links[faces[i]],
        b = links[faces[i % 3 === 2 ? i - 2 : i + 1]]
      if (p.getY(a) < 0.34) continue
      count[a]++
      average[a * 3] += p.getX(b)
      average[a * 3 + 1] += p.getY(b)
      average[a * 3 + 2] += p.getZ(b)
    }
    for (let i = 0; i < p.count; i++) {
      const u = links[i]
      if (!count[u]) continue
      const amount = 0.57 * smooth(0.37, 0.45, p.getY(i)) * (1 - smooth(0.145, 0.194, abs(p.getX(i))))
      for (let j = 0; j < 3; j++)
        p.array[i * 3 + j] += amount * (average[u * 3 + j] / count[u] - p.array[i * 3 + j])
    }
  }
  // Fit the front of the knit to the chest, flattening the last two
  // embossed locks on the scan. Preserve the shoulder and sleeve boundary.
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i),
      x = abs(p.getX(i)),
      z = p.getZ(i)
    const blend =
      smooth(0.425, 0.534, y) *
      (1 - smooth(0.624, 0.668, y)) *
      (1 - smooth(0.107, 0.159, x)) *
      smooth(-0.016, 0.034, z)
    const depth =
      0.145 - 0.065 * smooth(0.413, 0.561, y) - 0.056 * smooth(0.542, 0.655, y) - 0.024 * (x / 0.136) ** 2
    p.setZ(i, z + (depth - z) * blend)
  }
  geo.setIndex(faces)
  geo.computeVertexNormals()
  const normals = geo.attributes.normal
  average.fill(0)
  for (let i = 0; i < p.count; i++)
    for (let j = 0; j < 3; j++) average[3 * links[i] + j] += normals.array[i * 3 + j]
  for (let i = 0; i < p.count; i++)
    for (let j = 0; j < 3; j++) normals.array[3 * i + j] = average[3 * links[i] + j]
  geo.normalizeNormals()
  // Use the knit surface for shading across the old hair seams.
  const nrm = new T.Vector3(),
    smoothNormal = new T.Vector3()
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i),
      x = p.getX(i),
      z = p.getZ(i)
    const edge = smooth(0.392, 0.461, y) * (1 - smooth(0.127, 0.178, abs(x))) * smooth(-0.048, 0.003, z)
    if (!edge) continue
    smoothNormal.set(2.7 * x, 0.48 + 1.06 * smooth(0.525, 0.635, y), 1).normalize()
    nrm.fromBufferAttribute(normals, i).lerp(smoothNormal, edge).normalize()
    normals.setXYZ(i, nrm.x, nrm.y, nrm.z)
  }
  cuts.set(src, geo)
  return geo
}
// A single shared street silhouette for the updo. Every four subdivided
// quads start with the four corners of the original, coarser face.
let street
function streetHead() {
  if (street) return street.clone()
  const face = faceMesh(5).attributes.position
  const quads = raw(rings.rings, Uint16Array)
  const indices = []
  let count = 0
  for (let i = 0; i < quads.length; i += 16) {
    const a = quads[i],
      b = quads[i + 4],
      c = quads[i + 8],
      d = quads[i + 12]
    count = max(count, a + 1, b + 1, c + 1, d + 1)
    indices.push(a, b, c, a, c, d)
  }
  const positions = Array.from(face.array.slice(0, count * 3)),
    colors = []
  const skin = new T.Color(tones[5]),
    hair = new T.Color(0x2c1915)
  for (let i = 0; i < count; i++) {
    const x = abs(face.getX(i)),
      y = face.getY(i),
      z = face.getZ(i)
    const dark =
      y > 82 - x * x * 0.006 || (z < -135 && y > -16) || (y > 41 && y < 49 && x > 15 && x < 46 && z > -46)
    colors.push(...(dark ? hair : skin).toArray())
  }
  function oval(x, y, z, w, h, d, color) {
    const g = new T.SphereGeometry(1, 14, 10).scale(w, h, d).translate(x, y, z)
    const offset = positions.length / 3
    for (const i of g.index.array) indices.push(i + offset)
    positions.push(...g.attributes.position.array)
    for (let i = 0; i < g.attributes.position.count; i++) colors.push(...color.toArray())
  }
  oval(0, 65, -118, 85, 83, 95, hair)
  oval(0, 48, -211, 58, 55, 35, hair)
  oval(0, -32, -18, 21, 3, 7, new T.Color(0x913f37))
  for (const s of [-1, 1]) oval(s * 30, 30, -40, 12, 4, 12, new T.Color(0x745249))
  oval(0, -111, -126, 42, 51, 44, skin)
  oval(0, -140, -135, 60, 30, 60, new T.Color(0x66272e))
  const geo = new T.BufferGeometry()
  geo.setIndex(indices)
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  street = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 }))
  street.name = 'Portrait • street'
  return street.clone()
}
export function talkingHead(body, bone, n, nose, id, expression, atlas) {
  const original = body.geometry
  let rig,
    streetMesh,
    shirt,
    active = 0
  return (on, streetVisible = false) => {
    const mode = on ? 2 : streetVisible && n === 5 ? 1 : 0
    if (mode === active) return
    active = mode
    body.material.userData.studio.value = mode ? 1 : 0
    body.geometry = mode ? shoulderCut(original) : original
    if (mode === 1 && !streetMesh) {
      streetMesh = streetHead()
      streetMesh.scale.set(0.00105, 0.00101, 0.00102)
      streetMesh.position.set(0, nose[0] - 0.632, nose[1] + 0.01)
      bone.add(streetMesh)
    }
    if (streetMesh) streetMesh.visible = mode === 1
    if (on && !rig) {
      rig = new T.Group()
      rig.name = 'Portrait • articulated'
      rig.scale.set(0.00105, 0.00101, 0.00102)
      rig.position.set(0, nose[0] - 0.632, nose[1] + 0.01)
      const skin = new T.Mesh(faceMesh(n), complexion(id, expression, atlas))
      rig.add(skin)
      eyes(rig, expression, id)
      lashes(rig, expression)
      rig.add(hairdo(n, expression))
      const gold = new T.MeshStandardMaterial({ color: 0xf5c673, roughness: 0.32, metalness: 0.49 })
      for (const s of [-1, 1]) {
        const ring = new T.Mesh(new T.TorusGeometry(6.7, 1.38, 9, 24), gold)
        ring.position.set(74.5 * s, -20.65, -112.4)
        ring.rotation.y = 0.61 * s
        rig.add(ring)
      }
      const tooth = new T.Mesh(
        new T.SphereGeometry(1, 26, 12),
        new T.MeshStandardMaterial({ color: 0x8a766b }),
      )
      tooth.scale.set(12, 2.3, 3.4)
      tooth.position.set(0, -32.4, -26.9)
      rig.add(tooth)
      bone.add(rig)
      shirt = new T.Group()
      bone.parent.add(shirt)
      shirt.position.set(0, 0.287, 0.005)
      shirt.scale.setScalar(0.001)
      const collar = new T.Mesh(
        new T.LatheGeometry(
          [
            [69, -42],
            [64, -27],
            [60, -9],
            [59, 3],
            [59, 5],
            [58, 6],
            [55, 6],
            [48, 4],
            [42, 2],
            [30, 1],
            [0, 0],
          ].map((p) => new T.Vector2(...p)),
          64,
        ),
        new T.MeshStandardMaterial({ color: n === 0 ? 0xe2d5c0 : 0x66272e, side: T.DoubleSide }),
      )
      collar.scale.z = 0.96
      shirt.add(collar)
      if (n === 5) {
        const half = [
          [0, -137, 135],
          [16, -130, 130],
          [42, -103, 118],
          [62, -73, 104],
          [74, -40, 76],
          [63, -30, 20],
          [54, -30, -10],
        ]
        const chain = half
          .slice(1)
          .reverse()
          .map(([x, y, z]) => [-x, y, z])
          .concat(half)
        const curve = new T.CatmullRomCurve3(chain.map((p) => new T.Vector3(...p)))
        const pendant = new T.Mesh(new T.TorusGeometry(6.2, 1.85, 8, 30), gold)
        pendant.position.set(0, -143, 139)
        shirt.add(new T.Mesh(new T.TubeGeometry(curve, 36, 1.44, 6, false), gold), pendant)
      }
    }
    if (rig) rig.visible = shirt.visible = on
  }
}

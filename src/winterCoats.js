import * as T from 'three'
import { winter } from './season.js'

// The ten street scans share the same skeleton but have different arm poses.
// Cuff centre (x,z), elbow centre (x,z), shoulder half-width and hip half-width,
// in millimetres in the bind pose. Hands already in pockets stay tucked in.
const patterns = [
  [237, 9, 228, -55, 194, 218],
  [186, 119, 284, -27, 224, 233],
  [322, -5, 271, -46, 196, 221],
  [325, 1, 292, -56, 226, 232],
  [304, 9, 281, -43, 222, 242],
  [281, 14, 238, -43, 186, 222],
  [317, -31, 280, -73, 217, 229],
  [259, 15, 235, -16, 187, 225],
  [184, 112, 259, -23, 214, 218],
  [262, 21, 231, -34, 180, 237],
]
const cache = new WeakMap()
const tau = Math.PI * 2
const { smoothstep, lerp } = T.MathUtils
const pocketed = (n, side) => n === 1 || n === 8 || (n === 0 && side === 1)
const down = (n) => n === 2 || n === 3 || n === 5 || n === 6 || n === 8

function garment(n) {
  const [cuff, cuffZ, elbow, elbowZ, shoulder, hip] = patterns[n]
  const padded = down(n),
    slim = [0, 2, 5, 7, 9].includes(n)
  const long = n === 9
  const hem = padded ? -91 : -152
  const pos = [],
    index = [],
    uv = [],
    ids = [],
    weights = []
  // UVs in a separate range identify the sewn panels in the existing body
  // shader. No additional texture, material group or skeleton for a coat.
  function vertex(x, y, z, panel, shade, side) {
    pos.push(x * 0.001, y * 0.001, z * 0.001)
    uv.push(-panel, shade)
    if (!side && y < -24) {
      // The front and back hems lift on the same stride as the thighs.
      const sideMix = smoothstep(x, -74, 74)
      const leg = smoothstep(-y, 24, 189) * 0.78
      ids.push(0, 8, 11, 0)
      weights.push(1 - leg, leg * sideMix, leg * (1 - sideMix), 0)
      return
    }
    const hipBlend = smoothstep(y, -24, 147),
      chest = smoothstep(y, 147, 340)
    const arm = side && !pocketed(n, side) ? 1 - smoothstep(y, 442, 580) : 0
    const lower = 1 - smoothstep(y, 185, 304)
    const upperID = side === 1 ? 4 : 6
    ids.push(y < 147 ? 0 : 1, y < 147 ? 1 : 2, upperID, upperID + 1)
    const blend = y < 147 ? hipBlend : chest
    weights.push((1 - arm) * (1 - blend), (1 - arm) * blend, arm * (1 - lower), arm * lower)
  }

  function surface(panel, count, rows, side = 0) {
    for (let i = 0; i < rows.length; i++) {
      const [y, x, z, w, d, shade = 1, tilt = 0] = rows[i]
      const start = pos.length / 3
      for (let j = 0; j < count; j++) {
        const a = (j * tau) / count,
          u = Math.sin(a),
          v = Math.cos(a)
        const ripple = 1 + 0.015 * Math.cos(5 * a + y * 0.035) + 0.009 * Math.sin(9 * a - y * 0.013)
        const curve = side ? 0 : panel === 4 ? -9 * v + 7 * u : -4 * v
        vertex(x + u * w * ripple, y + curve + tilt * u, z + v * d * ripple, panel, shade, side)
        if (i) {
          const p = start + j,
            q = start + ((j + 1) % count)
          index.push(p - count, q - count, p, p, q - count, q)
        }
      }
    }
  }

  // Rounded quilt channels or the continuous skirt of a wool overcoat.
  const waist = hip - (slim ? 39 : 19)
  function chest(y) {
    let w = lerp(hip, waist, smoothstep(y, hem, 165))
    w += smoothstep(y, 165, 402) * (shoulder + 11 - waist)
    if (long) w += smoothstep(-y, 10, 156) * 12
    const depth = lerp(180, 151, smoothstep(y, -66, 162)) + smoothstep(y, 165, 380) * (slim ? 30 : 21)
    return [w, depth, -18 + smoothstep(y, 200, 390) * 13]
  }
  const rows = []
  function row(y, expand, shade = 1) {
    const [w, d, z] = chest(y)
    rows.push([y, 0, z, w + expand, d + expand, shade])
  }
  row(hem + 20, -52, 0.36)
  row(hem, -10, 0.54)
  row(hem + 4, 0, 0.88)
  if (padded) {
    for (let k = 0; k < 6; k++) {
      const y = hem + k * 96
      row(y + 10, 5, 0.82)
      row(y + 41, 13, 1.08)
      row(y + 77, 11, 1)
      row(y + 94, 0, 0.67)
      row(y + 96, 0, 0.56)
    }
  } else {
    row(hem + 23, 2)
    for (const y of [-101, 0, 94, 180, 275, 383, 460]) row(y, 0)
  }
  rows.push(
    [505, 0, -16, shoulder + 25, 154, 1.05],
    [546, 0, -24, shoulder + 28, 133, 1],
    [572, 0, -26, shoulder + 13, 118],
    [595, 0, -28, shoulder - 22, 111],
    [621, 0, -28, 113, 93, 0.8],
    [640, 0, -26, 65, 61, 0.5],
  )
  surface(padded ? 2 : 3, 32, rows)

  for (const side of [-1, 1]) {
    const pocket = pocketed(n, side)
    const x = pocket ? 131 : cuff,
      z = pocket ? 85 : cuffZ
    const bottom = pocket ? 39 : n === 7 ? -19 : 2
    const width = slim ? 72 : 79
    const sleeve = []
    function band(y, r, light = 1) {
      const t = pocket ? Math.min(1, (y - bottom) / 191) ** 0.77 : smoothstep(y, bottom, 230)
      const u = Math.max(0, (y - 230) / 279)
      sleeve.push([
        y,
        side * lerp(lerp(x, elbow, t), shoulder - 1, u),
        lerp(lerp(z, elbowZ, t), -29, u),
        r,
        r * 1.11,
        light,
        -side * (pocket && y < 180 ? 20 : 4),
      ])
    }
    band(bottom + 10, 25, 0.31)
    band(bottom, 51, 0.51)
    band(bottom + 8, 60, 0.87)
    band(bottom + 37, 61, 0.87)
    band(bottom + 40, width - 3, 0.59)
    if (padded) {
      for (let k = 0; k < 5; k++) {
        const y = bottom + 40 + (k * (450 - bottom)) / 5
        band(y + 7, width + k * 2, 0.81)
        band(y + 42, width + 8 + k * 2, 1.07)
        band(y + 76, width + 5 + k * 2, 0.97)
        band(y + 89, width - 3 + k * 2, 0.6)
      }
    } else {
      for (const y of [86, 142, 210, 227, 238, 286, 366, 441, 488]) band(y, width + (y === 227 ? -4 : y / 64))
    }
    sleeve.push(
      [521, side * shoulder, -27, width + 6, 91, 1],
      [554, side * (shoulder - 6), -26, width - 3, 78],
      [580, side * (shoulder - 19), -24, width - 20, 57],
      [593, side * (shoulder - 42), -24, 18, 28, 0.94],
      [590, side * (shoulder - 55), -24, 2, 3, 0.63],
    )
    surface(padded ? 5 : 6, 14, sleeve, side)
    // For the scans whose fingers are welded to a skirt or trousers,
    // leather gloves replace that junction and move with the forearm.
    if (!pocket && [0, 7, 9].includes(n)) {
      const glove = (y, dx, dz, r, d) => [bottom + y, side * (x + dx), z + dz, r, d, 1]
      surface(
        7,
        12,
        [
          glove(-150, -12, 6, 2, 2),
          glove(-139, -6, 8, 19, 34),
          glove(-105, 8, 7, 25, 47),
          glove(-61, 9, 4, 28, 54),
          glove(-19, 2, 3, 31, 43),
          glove(10, 0, 0, 34, 45),
          glove(25, 0, 0, 26, 32),
        ],
        side,
      )
      surface(
        7,
        8,
        [
          glove(-95, -17, 57, 2, 2),
          glove(-78, -14, 54, 14, 18),
          glove(-47, -8, 39, 19, 25),
          glove(-24, 1, 17, 10, 9),
        ],
        side,
      )
    }
  }

  // Loose scarf end falls over one lapel or across the quilting.
  if (n === 0 || n === 3 || n === 4 || n === 8) {
    const sign = n === 0 || n === 3 ? -1 : 1
    const tail = []
    for (const [y, x, shade] of [
      [167, 67, 0.52],
      [172, 67, 0.95],
      [183, 66, 0.77],
      [207, 66, 1],
      [255, 64, 1],
      [320, 54, 0.87],
      [386, 50, 1],
      [460, 40, 1],
      [513, 38, 0.84],
      [540, 46, 0.6],
      [562, 52, 0.74],
      [594, 58, 0.64],
    ]) {
      const [w, d, z] = chest(y)
      const front = (d + z) * Math.sqrt(1 - (x / w) ** 2)
      const dz = y < 455 ? (padded ? 29 : 12) : y < 535 ? 5 : -28
      tail.push([y, x * sign, front + dz, 53, 13, shade, -8 * sign])
    }
    surface(4, 14, tail)
  }

  // Knit scarf with turned over folds. The centre stays below the chin.
  surface(4, 28, [
    [516, 0, -9, 98, 82, 0.38],
    [528, 0, -12, 143, 137, 0.61],
    [546, 0, -12, 156, 151, 1],
    [567, 0, -10, 156, 150, 0.97],
    [582, 0, -11, 142, 141, 0.53],
    [585, 0, -13, 154, 150, 0.73],
    [611, 0, -19, 151, 147, 1.08],
    [627, 0, -18, 128, 125, 0.68],
    [630, 0, -20, 136, 130, 0.79],
    [657, 0, -22, 136, 127, 1.09],
    [672, 0, -23, 112, 108, 0.96],
    [643, 0, -26, 55, 56, 0.39],
  ])
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(ids, 4))
  g.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

// Keep the original face, hair, hands and trousers. Compact only the retained
// vertices plus the winter cut so a bundled-up pedestrian still takes one draw.
export function winterGeometry(original, n) {
  if (cache.has(original)) return cache.get(original)
  const { position: v, skinWeight: w } = original.attributes
  const panel = garment(n),
    triangles = original.index.array
  const remap = new Int32Array(v.count).fill(-1)
  const from = [],
    to = []
  const keep = new Uint8Array(v.count)
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      y = v.getY(i)
    const arm = w.getZ(i) + w.getW(i)
    const welded = n === 0 || n === 7
    const wrist = !welded && arm > 0.4
    const lower = down(n) ? -0.039 : -0.074
    const pants = y < lower && (!welded || y < -0.174 || Math.abs(x) < 0.211)
    keep[i] = y > 0.662 || (y > 0.629 && Math.abs(x) < 0.097) || pants || (wrist && y < 0.035)
  }
  for (let i = 0; i < triangles.length; i += 3) {
    if (!keep[triangles[i]] && !keep[triangles[i + 1]] && !keep[triangles[i + 2]]) continue
    for (let j = i; j < i + 3; j++) {
      const src = triangles[j]
      if (remap[src] === -1) {
        remap[src] = from.length
        from.push(src)
      }
      to.push(remap[src])
    }
  }
  const g = new T.BufferGeometry()
  for (const [key, extra] of Object.entries(panel.attributes)) {
    const attr = original.attributes[key],
      stride = extra.itemSize
    const a = new extra.array.constructor((from.length + extra.count) * stride)
    // Some phone models use normalized integer UVs and normals.
    for (let i = 0; i < from.length; i++)
      for (let c = 0; c < stride; c++) a[i * stride + c] = attr.getComponent(from[i], c)
    a.set(extra.array, from.length * stride)
    g.setAttribute(key, new T.BufferAttribute(a, stride))
  }
  const { position, uv } = g.attributes
  for (let i = 0; i < from.length; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i)
    const arm = w.getZ(from[i]) + w.getW(from[i])
    if (y > 0.45 && y < 0.711) {
      const collar = 0.65 + 0.35 * smoothstep(y, 0.659, 0.711)
      position.setXYZ(i, x * collar, y, z * collar)
    }
    if (n === 9) {
      // Keep the brim in proportion to the felt crown and use the scan's
      // skirt as a pleated extension of the overcoat so it strides naturally.
      if (y > 0.764 + 0.38 * z || (y > 0.64 && Math.hypot(x, z + 0.022) > 0.169)) {
        const f = 1 - 0.34 * smoothstep(Math.hypot(x, z + 0.022), 0.111, 0.24)
        position.setXYZ(i, x * f, y, z * f)
      } else if (y < 0.1) {
        const tuck = smoothstep(y, -0.23, -0.127)
        position.setXYZ(i, x * (0.84 - 0.125 * tuck), y, z * (0.73 - 0.16 * tuck))
        uv.setXY(i, -9, 0.89)
      }
    }
    if (n !== 9 && y < 0 && (arm < 0.4 || n === 0 || n === 7)) {
      const taper = smoothstep(y, -0.24, -0.07)
      position.setXYZ(i, x * (1 - 0.2 * taper), y, z * (1 - 0.15 * taper))
    }
  }
  for (const i of panel.index.array) to.push(i + from.length)
  g.setIndex(to)
  g.computeBoundingSphere()
  cache.set(original, g)
  return g
}

// Portraits can switch the underlying face mesh. Refresh the wardrobe before
// rendering, including for stationary café guests that never call move().
export class StreetBody extends T.SkinnedMesh {
  updateMatrixWorld(force) {
    if (this.style !== undefined && this.geometry.attributes.skinIndex && (this.geometry !== this.dressed || this.season !== winter.value)) {
      if (this.geometry !== this.dressed) this.base = this.geometry
      this.season = winter.value
      this.dressed = this.geometry = this.season ? winterGeometry(this.base, this.style) : this.base
    }
    super.updateMatrixWorld(force)
  }
}

// Paired wool and scarf colours, in sRGB.
const colours = [
  [0x31465e, 0xe6cfa7],
  [0xb58257, 0x722d39],
  [0x873646, 0xe1c8a7],
  [0x39404a, 0x9b4836],
  [0x34605a, 0xd4b57b],
  [0xc3ab94, 0x334454],
  [0xb36a36, 0x393844],
  [0x506a82, 0xc79469],
  [0x4b3836, 0xc4aa91],
  [0x765466, 0xe3d2c2],
  [0x252f3e, 0x7a8985],
]
export function winterDyes(n, id, cut) {
  const [coat, scarf] = colours[(n * 7 + id + 3 * (cut + 1)) % colours.length]
  return { coat: { value: new T.Color(coat) }, scarf: { value: new T.Color(scarf) } }
}

// Signed UVs identify a tailored panel. Work in the original bind space to
// keep the stitching on the fabric as the bones turn.
export const coatGLSL = `
  float panel=-tailoring.x;
  float x=abs(rest.x),y=rest.y;
  // Preserve mission colours (including Lilit's orange at the fountains).
  vec3 yarn=outfit<0. ? mix(coat,dye,.79) : coat;
  float shade=tailoring.y;
  if(panel==4.){
    yarn=scarf;
    float stripe=sin(141.*(y+.28*rest.x))*.5+.5;
    shade*=.85+.15*smoothstep(.05,.34,stripe);
    if(mod(style+tile.x,3.)<.5){
      shade*=.63+.37*smoothstep(.12,.21,abs(fract(14.*(rest.x-.26*y))-.5));
      shade*=.67+.33*smoothstep(.11,.2,abs(fract(18.*(y+.28*rest.x))-.5));
    }
  }else if(panel>=9.){
    yarn=y<-.765 ? vec3(.028,.021,.019) : y<-.46 ? vec3(.039,.036,.045):scarf;
    shade*=.84+.16*smoothstep(.0,.027,abs(y+.435));
  }else if(panel>=7.){
    yarn=y<-.77 ? vec3(.027,.021,.019) : vec3(.037,.035,.042);
    shade=1.;
  }else if(panel>=5.){
    shade*=.62+.38*smoothstep(.034,.049,y);
  }else if(rest.z>.02){
    float welt=abs(x-.122-(y-.064)*.39);
    if(y>.004 && y<.163) shade*=.42+.58*smoothstep(.002,.009,welt);
    if(panel==2.){
      shade*=.42+.58*smoothstep(.005,.01,x);
      if(x<.0025 || (x<.006&&abs(y-.49)<.013))yarn=vec3(.47,.42,.34);
    }else{
      float neck=.57-y;
      if(neck>0. && neck<.31){
        float edge=(.31-neck)*.44;
        float lapel=x-edge;
        if(lapel<0.) shade*=.38+.18*smoothstep(.15,.29,neck);
        else if(lapel<(.31-neck)*.38-(abs(neck-.11)<.012?.026:0.))
          shade*=.53+.67*smoothstep(.0,.01,lapel);
      }
      if(y<.29){
        shade*=.62+.38*smoothstep(.0,.005,abs(rest.x-.036));
        float dist=length(vec2(x-.061,mod(y+.03,.101)-.0505));
        if(y>-.06 && dist<.012) yarn=dist<.008?vec3(.21,.148,.091):vec3(.025);
      }
    }
  }
  if(panel==3. && rest.z<-.02) shade*=.76+.24*smoothstep(.0,.004,x);
  if(panel<4.){
    float fold=sin(67.*y+sin(rest.x*32.)+rest.z*25.);
    shade*=.92+.08*fold*smoothstep(.05,.17,x);
    shade*=.72+.28*smoothstep(.054,.16,abs(rest.z));
  }
  if(vViewPosition.z<5.){
    vec2 threads=rest.xy+rest.z*vec2(.61,.27);
    shade*=.92+.16*seed21(floor(threads*390.));
  }
  diffuseColor.rgb=yarn*shade;
`

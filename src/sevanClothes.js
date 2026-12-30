// Winter clothes for people who belong to a place of their own. outingPeople.js dresses
// for a warm hall; at the lake everybody needs a coat, whatever season Yerevan has.
//   inCoat(body)                 the winter coat of peopleCoats.js, in the colour of the shirt
//   inHoodie(body, colour, …)    a hooded pullover with a front pocket and prints
//   knittedHat(body, colour)     a hat that fits that head
import * as T from 'three'
import { arrival, faces } from './engine.js'
import { figure, hairLast, thin, winterBody } from './peopleBody.js'
import { coat } from './peopleCoats.js'

const { PI, sin, cos, abs, max, min, sign, hypot } = Math
const { smoothstep, lerp } = T.MathUtils
const whenHere = (body, use) => {
  const { figure: f } = body
  if (f.geometry.attributes.position.count) use(f.geometry)
  // A figure that is still on its way tells when it is here.
  else arrival(faces[f.style], () => use(f.geometry))
}

export function inCoat(body) {
  whenHere(body, (base) => {
    body.figure.geometry = winterBody(base, body.figure.style)
  })
}
// Colours of the parts: hair, top, bottom, shoes, scarf, bag, shirt.
const parts = { bottom: 2, shoes: 3 }
export function dye(body, colours) {
  const list = body.figure.material.userData.dyes?.value
  if (list) for (const [k, i] of Object.entries(parts)) if (colours[k] !== undefined) list[i].set(colours[k])
}

// ---- the hooded pullover

const sewn = new WeakMap(), PLAIN = 7, RIB = 9
function hoodieBody(base, n) {
  if (sewn.has(base)) return sewn.get(base)
  const dressed = winterBody(base, n), v = dressed.attributes
  // The woollen cut lies smooth. It is made as long as a pullover and gets a waistband.
  const top = coat(0, base.attributes, figure(n)), q = top.attributes, p = q.position, uv = q.uv
  top.computeVertexNormals()
  for (let i = 0; i < p.count; i++) {
    const panel = -uv.getX(i), light = uv.getY(i)
    if (abs(panel - 4) < 0.5) continue
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i), kind = PLAIN
    if (panel < 4) {
      if (y < 0.13) y = lerp(-0.125, 0.13, (y + 0.36) / 0.49)
      const band = 1 - smoothstep(y, -0.075, -0.06), full = smoothstep(y, -0.07, -0.02) * (1 - smoothstep(y, 0.1, 0.3))
      // Loose cloth hangs a little over the waistband, with a few soft folds.
      const a = Math.atan2(x, z), fold = 0.006 * sin(3 * a + y * 16) * full + 0.0035 * sin(7 * a - y * 34) * full
      const k = 1 - 0.075 * band + 0.05 * full + fold / 0.16
      x *= k
      z = -0.012 + (z + 0.012) * k
      if (band > 0.5) kind = RIB
    } else {
      const out = light > 0.5 ? 0.006 : 0
      x += q.normal.getX(i) * out
      y += q.normal.getY(i) * out
      z += q.normal.getZ(i) * out
    }
    p.setXYZ(i, x, y, z)
    uv.setXY(i, -kind, light < 0.45 ? light : lerp(light, 1, 0.5))
  }
  const extra = { position: [...p.array], uv: [...uv.array], skinIndex: [...q.skinIndex.array], skinWeight: [...q.skinWeight.array] }, index = [...top.index.array]
  // The hood: a thick edge round the neck that opens in front, and a sack on the back.
  const loft = (rows, count) => rows.forEach((at, i) => {
    const start = extra.position.length / 3
    for (let j = 0; j < count; j++) {
      const [x, y, z, light = 1] = at((j / count) * PI * 2)
      extra.position.push(x, y, z)
      extra.uv.push(-PLAIN, light)
      extra.skinIndex.push(1, 2, 0, 0)
      extra.skinWeight.push(0.12, 0.88, 0, 0)
      if (i) { const a = start + j, b = start + ((j + 1) % count); index.push(a - count, b - count, a, a, b - count, b) }
    }
  })
  const roll = 9
  loft(Array.from({ length: roll + 1 }, (_, i) => (a) => {
    const t = (i / roll) * PI * 2, back = (1 - cos(a)) / 2, thick = 0.017 + 0.016 * back
    const r = 0.093 + 0.018 * back - cos(t) * thick, y = 0.556 + 0.034 * back - 0.03 * (1 - back) ** 3 + sin(t) * thick * 1.15
    return [sin(a) * r * 1.04, y, -0.012 + cos(a) * r, 0.72 + 0.28 * sin(t)]
  }), 26)
  const sack = [[0.415, 0.03, 0.006, 0.6], [0.425, 0.085, 0.024, 0.8], [0.455, 0.118, 0.04, 0.95], [0.5, 0.128, 0.05, 1], [0.545, 0.122, 0.054, 1], [0.583, 0.106, 0.045, 1], [0.603, 0.082, 0.026, 0.7], [0.588, 0.05, 0.01, 0.35]]
  loft(sack.map(([y, w, d, light]) => (a) => [sin(a) * w, y + 0.014 * abs(sin(a)), -0.122 + cos(a) * d + 0.055 * sin(a) ** 2, light]), 18)

  // What stays of the body, and the pullover behind it, in one shape.
  const [start, length] = dressed.userData.levels[0], map = new Map(), kept = []
  for (let i = start; i < start + length; i += 3) {
    const t = [0, 1, 2].map((c) => dressed.index.array[i + c])
    if (t.some((c) => v.uv.getX(c) < -1.5)) continue
    for (const c of t) { if (!map.has(c)) map.set(c, map.size); kept.push(map.get(c)) }
  }
  const g = new T.BufferGeometry(), from = [...map.keys()], more = extra.position.length / 3
  const cloth = new T.BufferGeometry()
  cloth.setAttribute('position', new T.Float32BufferAttribute(extra.position, 3))
  cloth.setIndex(index)
  cloth.computeVertexNormals()
  extra.normal = cloth.attributes.normal.array
  for (const [key, size] of [['position', 3], ['normal', 3], ['uv', 2], ['skinIndex', 4], ['skinWeight', 4], ['_zone', 4], ['_face', 4]]) {
    const a = new Float32Array((from.length + more) * size)
    from.forEach((i, k) => { for (let c = 0; c < size; c++) a[k * size + c] = v[key].getComponent(i, c) })
    if (extra[key]) a.set(extra[key], from.length * size)
    g.setAttribute(key, new T.BufferAttribute(a, size))
  }
  for (const i of index) kept.push(i + from.length)
  // Near and far, as peopleBody.js draws it: the hair always last.
  const steps = [], all = []
  for (const list of [kept, thin(g.attributes, kept, 0.03), thin(g.attributes, kept, 0.05)]) {
    const [firm, hair] = hairLast(g.attributes._zone, list)
    steps.push([all.length, firm.length + hair.length, firm.length])
    for (const i of firm) all.push(i)
    for (const i of hair) all.push(i)
  }
  g.setIndex(new T.BufferAttribute(g.attributes.position.count > 65535 ? new Uint32Array(all) : new Uint16Array(all), 1))
  g.userData = { n, levels: steps, of: g.index }
  sewn.set(base, g)
  return g
}
// prints: a picture of 2 to 1. Its left half lies on the left chest (16 cm wide), its right
// half between the shoulder blades (32 cm wide).
export function inHoodie(body, { colour = 0x137579, prints = null, scarf = 0x17191c } = {}) {
  const { figure: f } = body, { material } = f, before = material.onBeforeCompile, key = material.customProgramCacheKey?.() ?? ''
  whenHere(body, (base) => {
    f.outside = false
    f.geometry = hoodieBody(base, f.style)
  })
  const yarn = new T.Color(colour), neck = new T.Color(scarf)
  material.customProgramCacheKey = () => key + ' hoodie'
  material.onBeforeCompile = function (s, renderer) {
    before.call(this, s, renderer)
    Object.assign(s.uniforms, { hoodieYarn: { value: yarn }, hoodieScarf: { value: neck }, hoodiePrints: { value: prints } })
    s.fragmentShader = 'uniform vec3 hoodieYarn,hoodieScarf;uniform sampler2D hoodiePrints;\n' + s.fragmentShader.replace('vec3 before = diffuseColor.rgb;', `
      if(tailoring.x<-3.5 && tailoring.x>-4.5) diffuseColor.rgb*=hoodieScarf/max(vec3(.004),scarf);
      if(tailoring.x<-6.5 && tailoring.x>-9.5){
        float light=tailoring.y,px=rest.x,py=rest.y,ax=abs(px);
        vec3 knit=hoodieYarn;
        // Ribs at the waist and the wrists.
        if(tailoring.x<-8.5) light*=.72+.28*smoothstep(.15,.6,abs(fract(atan(px,rest.z+.012)*17.)-.5)*2.);
        else {
          if(rest.z>0. && ax<.2){
            // The pocket: a flat bag, open at its slanting sides.
            float wide=mix(.155,.098,smoothstep(.0,.115,py)),d=max(ax-wide,max(py-.115,-.062-py));
            light*=1.-.34*(1.-smoothstep(.0,.0045,abs(d)));
            if(ax>wide-.02 && py>.005) light*=1.-.3*smoothstep(-.012,0.,d)*step(d,0.);
            // Cords of the hood.
            float cord=abs(ax-.034-.12*(.5-py)*.3);
            if(py>.36 && py<.53 && cord<.0042) { knit=mix(knit,vec3(.55,.72,.7),.75); light*=1.05-.3*smoothstep(.0015,.0042,cord); }
          }
        }
        // The prints, on the chest and between the shoulders.
        vec2 q=rest.z>0. ? vec2((px-.02)/.16*.5,(py-.312)/.16) : vec2(.5+(.16-px)/.32*.5,(py-.17)/.32);
        float inkFine=max(length(dFdx(rest.xy)),length(dFdy(rest.xy)))/(rest.z>0. ? .16 : .32)*float(textureSize(hoodiePrints,0).y);
        bool on=rest.z>0. ? (q.x>.004&&q.x<.496) : (rest.z<-.02&&q.x>.504&&q.x<.996&&ax<.16);
        if(on && q.y>0. && q.y<1. && tailoring.x>-8.5) knit=mix(knit,vec3(.86,.88,.87),textureLod(hoodiePrints,q,log2(max(1.,inkFine))).a);
        diffuseColor.rgb=knit*light;
      }
      vec3 before = diffuseColor.rgb;`)
  }
  material.needsUpdate = true
}

// ---- hats

const wool = new Map()
// From the eyes to the rim of a hat, which hangs a little lower in front.
const brow = 0.043
export function knittedHat(body, colour, { roll = true, bobble = false, low = 0 } = {}) {
  let hat = null
  whenHere(body, () => {
    const p = body.figure.geometry.attributes.position, zone = body.figure.geometry.attributes._zone
    // How high, wide and deep that head is, with its hair.
    const head = []
    let up = 0, wide = 0, front = 0, back = 0
    for (let k = 0; k < p.count; k++) {
      const y = p.getY(k) - 0.632, kind = zone.getX(k)
      if (y < 0.13 || kind > 8.5) continue
      up = max(up, y)
      head.push([p.getX(k), y, p.getZ(k) + 0.01])
      if (y > 0.15) { wide = max(wide, abs(p.getX(k))); front = max(front, p.getZ(k) + 0.01); back = max(back, -p.getZ(k) - 0.01) }
    }
    back = min(back, 0.128)
    // Down to the brows and never over the eyes, whatever the hair adds on top.
    const rim = figure(body.figure.style).eye[1] - 0.632 + brow - low, w = wide + 0.007, d = (front + back) / 2 + 0.006, zm = (front - back) / 2, high = up - rim + 0.016
    const N = 40, rows = roll
      ? [[0.97, 0.004], [1.03, 0], [1.065, 0.008], [1.065, 0.036], [1.03, 0.046], [1.0, 0.043], [1.0, 0.06], [0.95, 0.52, 1], [0.84, 0.74, 1], [0.64, 0.9, 1], [0.36, 0.98, 1], [0.04, 1, 1]]
      : [[0.97, 0.004], [1.025, 0], [1.035, 0.02], [1.02, 0.3, 1], [0.96, 0.52, 1], [0.84, 0.74, 1], [0.64, 0.9, 1], [0.36, 0.98, 1], [0.04, 1, 1]]
    const pos = [], col = [], idx = [], c = new T.Color(colour), over = [0, rim + 0.02, zm]
    // Thick hair pushes the wool out.
    const rays = head.map((q) => q.map((v, n) => v - over[n])).filter((q) => q[1] > -0.01).map((q) => [q, hypot(...q)])
    const push = (q) => {
      const d = q.map((v, n) => v - over[n]), l = hypot(...d) || 1
      let far = 0
      for (const [h, long] of rays) if (long > far && h[0] * d[0] + h[1] * d[1] + h[2] * d[2] > 0.99 * long * l) far = long
      const k = max(1, (far + 0.006) / l)
      return q.map((_, n) => over[n] + d[n] * k)
    }
    rows.forEach(([r, y, part], i) => {
      for (let j = 0; j < N; j++) {
        const a = (j / N) * PI * 2, rib = j % 2 ? 1 : 0.982, s = sin(a), k = cos(a)
        // A head is squarer than a ball.
        const e = (x) => sign(x) * abs(x) ** 0.92
        const h = part ? y * high : y, tip = 0.016 * k
        const at = [e(s) * w * r * rib, rim + h - tip * (1 - h / high), zm + e(k) * d * r * rib]
        pos.push(...(part || y > 0.04 ? push(at) : at))
        const shade = (j % 2 ? 1 : 0.72) * (roll && i === 5 ? 0.55 : 1)
        col.push(c.r * shade, c.g * shade, c.b * shade)
        if (i) { const x = i * N + j, q = i * N + ((j + 1) % N); idx.push(x - N, q - N, x, x, q - N, q) }
      }
    })
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    if (!wool.size) wool.set('m', new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: T.DoubleSide }))
    hat = new T.Mesh(g, wool.get('m'))
    if (bobble) {
      const ball = new T.Mesh(new T.IcosahedronGeometry(0.036, 2), new T.MeshStandardMaterial({ color: new T.Color(colour).lerp(new T.Color(0xffffff), 0.35), roughness: 1 }))
      ball.position.set(0, up + 0.034, zm)
      hat.add(ball)
    }
    hat.name = 'hat'
    body.bones.Head.add(hat)
    body.root.updateMatrixWorld(true)
    hat.traverse((o) => (o.layers.mask = body.figure.layers.mask))
  })
  return hat
}

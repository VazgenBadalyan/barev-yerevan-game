import * as T from 'three'

// Winter coats cut to the measure of the ten figures: what the summer figure
// is wide and deep at each height, plus some room. A uv below zero says which
// piece it is, as in winterCoats.js: 2 quilted trunk, 3 wool trunk, 4 scarf,
// 5 quilted sleeve, 6 wool sleeve, 8 knitted cuff. The second number is light.
const { smoothstep, lerp } = T.MathUtils
const wool = (hem, more) => ({ wool: true, hem, ...more }), quilt = (hem, more) => ({ hem, ...more })
const cuts = [
  wool(-0.36), wool(-0.27, { tail: -1 }), quilt(-0.08, { hood: true }), quilt(-0.1, { hood: true, tail: -1 }), wool(-0.3, { tail: 1 }),
  wool(-0.33, { tail: 1 }), quilt(-0.1, {}), quilt(-0.3, {}), quilt(-0.12, { hood: true }), wool(-0.32),
]
// Aram keeps his jacket on and only takes a scarf.
cuts.hero = { bare: true, tail: 1, loose: 1.12 }
export const hemOf = (n) => cuts[n].hem
export const keepsAll = (n) => !!cuts[n].bare
export const quilted = (n) => !cuts[n].wool && !cuts[n].bare

// Half width, front and back of the clothed trunk at a height.
function measure({ position: p, _zone: zone, skinIndex, skinWeight }) {
  const step = 0.02, rows = new Map()
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), kind = zone.getX(i)
    if (y < -0.5 || y > 0.5 || (kind > 2 && kind !== 9) || (kind === 0 && y < 0.2)) continue
    let arm = 0
    for (let c = 0; c < 4; c++) { const b = skinIndex.getComponent(i, c); if ((b > 3 && b < 8) || (b > 13 && b < 20)) arm += skinWeight.getComponent(i, c) }
    if (arm > 0.35) continue
    for (const k of [-1, 0, 1]) {
      const key = Math.round(y / step) + k, r = rows.get(key) ?? [0, -1, 1]
      rows.set(key, [Math.max(r[0], Math.abs(p.getX(i))), Math.max(r[1], p.getZ(i)), Math.min(r[2], p.getZ(i))])
    }
  }
  // Cloth spans small hollows, and from the hips down it hangs.
  const lo = -25, hi = 25, list = []
  for (let k = lo; k <= hi; k++) list.push(rows.get(k) ?? null)
  for (let k = 1; k < list.length; k++) list[k] ??= list[k - 1]
  for (let k = list.length - 2; k >= 0; k--) list[k] ??= list[k + 1]
  const widest = (i, a, b) => [a, b].reduce((r, k) => { const o = list[Math.max(0, Math.min(list.length - 1, k))]; return [Math.max(r[0], o[0]), Math.max(r[1], o[1]), Math.min(r[2], o[2])] }, list[i])
  let even = list.map((_, i) => widest(i, i - 1, i + 1))
  for (let i = -lo; i > 0; i--) even[i - 1] = even[i - 1].map((v, c) => (c < 2 ? Math.max(v, even[i][c]) : Math.min(v, even[i][c])))
  for (let n = 0; n < 6; n++) even = even.map((r, i) => r.map((v, c) => (v * 2 + (even[i - 1] ?? r)[c] + (even[i + 1] ?? r)[c]) / 4))
  return (y) => {
    const k = Math.max(0, Math.min(list.length - 1.001, y / step - lo)), i = Math.floor(k)
    return even[i].map((v, c) => lerp(v, even[i + 1][c], k - i))
  }
}

export function coat(n, body, { joints, female }) {
  const cut = cuts[n], size = measure(body), shoulder = joints.UpperArm_L
  const pos = [], uv = [], ids = [], weights = [], index = []
  const legs = (y) => smoothstep(-y, 0.02, 0.2) * 0.78
  function trunkBones(x, y) {
    if (y < -0.02) { const l = legs(y), left = smoothstep(x, -0.08, 0.08); return [0, 1 - l, 8, l * left, 11, l * (1 - left), 0, 0] }
    const low = y < 0.147, t = low ? smoothstep(y, -0.02, 0.147) : smoothstep(y, 0.147, 0.34)
    const arm = 0.45 * smoothstep(Math.abs(x), shoulder[0] - 0.05, shoulder[0] + 0.03) * smoothstep(y, 0.36, 0.46)
    return low ? [0, 1 - t, 1, t, 0, 0, 0, 0] : [1, (1 - t) * (1 - arm), 2, t * (1 - arm), x > 0 ? 4 : 6, arm, 0, 0]
  }
  // rows of rings: place(j / count) gives a point. Neighbours are joined.
  function loft(panel, count, rows, bones) {
    rows.forEach(({ place, light = 1, bone }, i) => {
      const start = pos.length / 3
      for (let j = 0; j < count; j++) {
        const [x, y, z, shade = 1] = place((j / count) * Math.PI * 2), b = (bone ?? bones)(x, y)
        pos.push(x, y, z); uv.push(-panel, light * shade)
        ids.push(b[0], b[2], b[4], b[6]); weights.push(b[1], b[3], b[5], b[7])
        if (i) { const p = start + j, q = start + ((j + 1) % count); index.push(p - count, q - count, p, p, q - count, q) }
      }
    })
  }
  const round = (v, k) => Math.sign(v) * Math.abs(v) ** k

  // The trunk. Between hem and arm pit it follows the body, above it slopes to the neck.
  const room = cut.wool ? 0.014 : 0.017, reach = shoulder[0] + (female ? 0.002 : -0.008), pit = 0.4
  const top = { y: 0.57, w: 0.085 }
  const [, front, back] = size(pit)
  function outline(y) {
    if (y > pit) {
      const t = Math.min(1, Math.max(0, (y - 0.505) / (top.y - 0.505))), full = lerp(size(pit)[0] + room, reach, smoothstep(y, pit, 0.47))
      return [lerp(full, top.w, t ** 1.02), lerp(front + room, 0.062, smoothstep(y, 0.42, top.y)), lerp(back - room, -0.088, smoothstep(y, 0.46, top.y))]
    }
    // The waist of a coat is less narrow than the one below it.
    const [w, f, b] = size(y), chest = size(0.36), ease = 1 - smoothstep(Math.abs(y - 0.13), 0.02, 0.24), loose = cut.wool ? 0.35 : 0.6
    const flare = smoothstep(-y, 0.06, 0.4) * 0.02
    return [lerp(w, Math.max(w, chest[0] * 0.97), ease * loose) + room + flare, lerp(f, Math.max(f, chest[1] * 0.94), ease * loose) + room + flare, lerp(b, Math.min(b, chest[2] * 0.94), ease * loose) - room - flare]
  }
  const ring = (y, out = 0, light = 1) => ({
    light,
    place: (a) => {
      const [w, f, b] = outline(y), s = Math.sin(a), c = Math.cos(a), mid = (f + b) / 2, deep = (f - b) / 2
      const crease = cut.wool ? 0.0035 * Math.sin(5 * a + y * 30) * smoothstep(-y, -0.05, 0.25) : 0.0018 * Math.sin(11 * a + y * 90)
      const e = out + crease
      return [round(s, 0.86) * (w + e), y - 0.006 * c * (1 - smoothstep(y, 0.4, 0.55)), mid + round(c, 0.86) * (deep + e)]
    },
  })
  if (!cut.bare) {
    const rows = [ring(cut.hem + 0.03, -0.03, 0.3), ring(cut.hem + 0.002, -0.008, 0.5), ring(cut.hem, 0, 0.85)]
    if (cut.wool) for (let y = cut.hem + 0.03; y < 0.5; y += 0.052) rows.push(ring(y))
    else {
      const many = Math.round((0.5 - cut.hem) / 0.062), high = (0.5 - cut.hem) / many
      for (let k = 0; k < many; k++) { const y = cut.hem + k * high; rows.push(ring(y + 0.012, 0.004, 0.9), ring(y + high * 0.55, 0.0085, 1.05), ring(y + high * 0.96, 0, 0.66)) }
    }
    rows.push(ring(0.515, 0.002), ring(0.532), ring(0.548), ring(0.56), ring(top.y, 0, 0.9))
    // The collar stands round the neck.
    const collar = (y, w, light) => ({ light, place: (a) => [Math.sin(a) * w, y - 0.012 * Math.cos(a), -0.014 + Math.cos(a) * w * 1.04] })
    rows.push(collar(0.582, 0.08, 0.7), collar(0.6, 0.082, 1), collar(0.622, 0.081, 1), collar(0.626, 0.076, 0.9), collar(0.6, 0.066, 0.4))
    loft(cut.wool ? 3 : 2, 28, rows, trunkBones)

    // Sleeves run from inside the shoulder over the elbow to the wrist.
    const thick = female ? 0.9 : 0.95, cap = female ? 0.066 : 0.058, slim = female ? 0 : 0.01 // the shoulders of men are broad already
    for (const side of [-1, 1]) {
      const at = (k) => new T.Vector3(joints[k][0], joints[k][1], joints[k][2]), S = at('UpperArm_L'), E = at('LowerArm_L'), H = at('Hand_L')
      H.lerp(E, 0.06)
      const line = new T.CatmullRomCurve3([new T.Vector3(S.x - 0.085, S.y + 0.004, S.z), new T.Vector3(S.x - 0.03 - slim, S.y - 0.006, S.z), new T.Vector3(S.x + 0.006 - slim, S.y - 0.055, S.z), S.clone().lerp(E, 0.55), E, E.clone().lerp(H, 0.5), H], false, 'centripetal')
      const upper = side > 0 ? 4 : 6, long = line.getLength(), sleeve = []
      const width = (t) => thick * (t < 0.1 ? lerp(0.04, cap, Math.sin((t / 0.1) * 1.57)) : t < 0.62 ? lerp(cap, 0.056, (t - 0.1) / 0.52) : lerp(0.056, 0.044, (t - 0.62) / 0.38))
      const add = (t, out, light) => {
        const c = line.getPointAt(t), d = line.getTangentAt(t), u = new T.Vector3(0, 0, 1).addScaledVector(d, -d.z).normalize(), v = new T.Vector3().crossVectors(d, u), r = width(t) + out
        const arm = smoothstep(t, 0.03, 0.2), y = c.y, low = 1 - smoothstep(y, E.y - 0.05, E.y + 0.05)
        sleeve.push({
          light, bone: () => [2, 1 - arm, upper, arm * (1 - low), upper + 1, arm * low, 0, 0],
          place: (a) => {
            const crease = cut.wool ? 0.004 * Math.sin(2 * a + t * 40) * Math.exp(-(((y - E.y) / 0.08) ** 2)) : 0
            const p = c.clone().addScaledVector(u, Math.cos(a) * (r + crease) * 1.06).addScaledVector(v, Math.sin(a) * (r + crease))
            return [p.x * side, p.y, p.z]
          },
        })
      }
      if (cut.wool) for (const t of [0, 0.04, 0.09, 0.15, 0.23, 0.33, 0.43, 0.5, 0.56, 0.62, 0.7, 0.8, 0.9]) add(t, 0, 1)
      else {
        add(0, 0, 0.9); add(0.05, 0, 1)
        const many = Math.round((long * 0.87) / 0.062)
        for (let k = 0; k < many; k++) { const t = 0.09 + (k / many) * 0.86, h = 0.86 / many; add(t + h * 0.18, 0.003, 0.9); add(t + h * 0.55, 0.0075, 1.05); add(t + h * 0.95, 0, 0.66) }
      }
      add(0.965, 0, 1); add(0.995, 0, 0.9); add(1, -0.006, 0.6); add(0.93, -0.014, 0.3)
      // Mirrored rings would turn inside out.
      if (side < 0) for (const s of sleeve) { const { place } = s; s.place = (a) => place(-a) }
      loft(cut.wool ? 6 : 5, 12, sleeve)
    }
  }

  const neck = () => [2, 0.75, 3, 0.25, 0, 0, 0, 0], chest = () => [1, 0.12, 2, 0.88, 0, 0, 0, 0]
  if (cut.hood) {
    // A hood lies on the back.
    const pile = [[0.478, 0.03, 0.01, 0.5], [0.484, 0.085, 0.03, 0.8], [0.51, 0.115, 0.048, 1], [0.545, 0.118, 0.055, 1.05], [0.578, 0.102, 0.046, 1], [0.596, 0.08, 0.026, 0.75], [0.588, 0.05, 0.01, 0.4]]
    loft(2, 16, pile.map(([y, w, d, light]) => ({ light, place: (a) => [Math.sin(a) * w, y + 0.012 * Math.abs(Math.sin(a)), -0.112 - 0.012 + Math.cos(a) * d + 0.05 * Math.sin(a) ** 2] })), chest)
  }
  // The scarf: two turns of knitted wool, never twice the same thickness round the neck.
  const turns = [[0.548, 0.08, 0.35], [0.552, 0.101, 0.7], [0.567, 0.111, 1], [0.584, 0.105, 0.95], [0.594, 0.093, 0.5], [0.599, 0.1, 0.78], [0.614, 0.106, 1.05], [0.629, 0.098, 0.95], [0.636, 0.084, 0.7], [0.622, 0.066, 0.3]]
  loft(4, 24, turns.map(([y, w, light], i) => ({
    light,
    place: (a) => {
      const lump = (cut.loose ?? 1) * (1 + 0.035 * Math.sin(3 * a + (i > 4 ? 2 : 0)) + 0.02 * Math.sin(7 * a + i))
      return [Math.sin(a) * w * lump, y - 0.016 * Math.cos(a) + 0.004 * Math.sin(2 * a + i), -0.016 + Math.cos(a) * w * lump]
    },
  })), neck)
  if (cut.tail) {
    const s = cut.tail, hang = []
    for (const [y, x, light] of [[0.232, 0.05, 0.6], [0.238, 0.05, 0.95], [0.29, 0.05, 1], [0.35, 0.047, 0.94], [0.42, 0.043, 1], [0.49, 0.036, 1], [0.54, 0.03, 0.85], [0.57, 0.026, 0.6]]) {
      const [w, f, b] = outline(y), z = (f + b) / 2 + ((f - b) / 2) * Math.sqrt(1 - (x / w) ** 2) + (y > 0.5 ? lerp(0.013, 0.034, smoothstep(y, 0.5, 0.56)) : 0.013) - (cut.bare ? 0.014 : 0)
      hang.push({ light, place: (a) => [s * x + Math.sin(a) * 0.043, y + 0.006 * Math.sin(a), z + Math.cos(a) * 0.01] })
    }
    loft(4, 12, hang, (x, y) => trunkBones(0, y))
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(ids, 4))
  g.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

// Seams, zip, lapels and buttons, painted in the pose the cloth was cut in.
export const coatGLSL = `
  float panel=-tailoring.x;
  float x=abs(rest.x),y=rest.y;
  // Preserve mission colours (including Lilit's orange at the fountains).
  vec3 yarn=outfit<0. ? mix(coat,dye,.79) : coat;
  float shade=tailoring.y;
  bool woollen=abs(panel-3.)<.5 || abs(panel-6.)<.5;
  if(abs(panel-4.)<.5){
    yarn=scarf;
    float rib=sin(330.*(rest.x+.3*rest.y)+260.*rest.z)*.5+.5;
    shade*=.82+.18*smoothstep(.05,.5,rib);
    if(mod(style+tile.x,3.)<.5){
      shade*=.63+.37*smoothstep(.12,.21,abs(fract(14.*(rest.x-.26*y))-.5));
      shade*=.67+.33*smoothstep(.11,.2,abs(fract(18.*(y+.28*rest.x))-.5));
    }
  }else if(rest.z>.0 && (abs(panel-2.)<.5 || abs(panel-3.)<.5)){
    float welt=abs(x-.098-(y-.05)*.32);
    if(y>-.01 && y<.13) shade*=.45+.55*smoothstep(.0015,.006,welt);
    if(panel<2.5){
      shade*=.5+.5*smoothstep(.004,.009,x);
      if(x<.0028) yarn=vec3(.32,.31,.3)*(.6+.4*step(.5,fract(y*160.)));
    }else{
      float neck=.565-y;
      if(neck>0. && neck<.27){
        float edge=(.27-neck)*.3;
        float lapel=x-edge;
        // Inside the opening one sees the sweater.
        if(lapel<0.) { yarn=mix(vec3(.045,.045,.055),yarn,.25); shade*=.5+.3*smoothstep(.1,.27,neck); }
        else if(lapel<(.27-neck)*.34-(abs(neck-.11)<.009?.02:0.))
          shade*=.5+.62*smoothstep(.0,.007,lapel);
        else if(lapel<(.27-neck)*.34+.006) shade*=.62;
      }
      if(neck>=.27){
        shade*=.62+.38*smoothstep(.0,.004,abs(rest.x-.034));
        float dist=length(vec2(x-.05,mod(y+.03,.105)-.0525));
        if(y>-.08 && dist<.0105) yarn=dist<.0085?vec3(.09,.07,.055):vec3(.02);
      }
    }
  }
  if(abs(panel-3.)<.5 && rest.z<-.02 && y<.05) shade*=.7+.3*smoothstep(.0,.003,x);
  // A little darker where the sleeve lies against the trunk.
  if(panel>1.5 && panel<3.5) shade*=1.-.22*smoothstep(.13,.2,x)*smoothstep(.02,.2,y)*(1.-smoothstep(.42,.5,y));
  if(vViewPosition.z<6.){
    vec2 threads=rest.xy+rest.z*vec2(.61,.27);
    shade*=woollen ? .93+.14*seed21(floor(threads*420.)) : .97+.06*seed21(floor(threads*vec2(210.,60.)));
  }
  diffuseColor.rgb=yarn*shade;
`

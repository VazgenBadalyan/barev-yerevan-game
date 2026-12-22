import * as T from 'three'
const { sin, cos, PI, sqrt, max } = Math
const v = (...args) => new T.Vector3(...args)
const cache = new Map()
// Paired guide curves grow outwards from the part, around the temples
// and behind the shoulders. Sides have different lengths and curl.
function build(style) {
  const xyz = [],
    uv = [],
    indices = [],
    fields = []
  let seed = 1748 + style * 3
  const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  for (const side of [-1, 1]) {
    const full = (style === 5) === side > 0
    const crown = (t, d, j) => {
      const b = Math.max(0, t - 0.53) * 2.16
      const depth = -25 - 190 * t
      const sz = -104 + cos(t * 2.57 + 0.67) * 110
      const x = Math.sqrt(max(0, 1 - ((sz + 104) / 113) ** 2))
      const drop = style === 0 ? 24 : -11
      const curl = side * Math.sin(t * 9 + 0.6) + j * 0.4
      const gap = full ? 0 : 5
      const span = (81 * x + 12 + d) * (1 - 1.09 * b * b)
      const shift = (full ? 3 : -1) + j + 3 * sin(t * 29 + j)
      const top = 42 + sqrt(max(0.04, 1 - ((depth + 106) / 112) ** 2)) * 98
      const sweep = full ? 5 : -5
      const loose = full ? 4 : -2
      const len = drop + 20 * sin(t * 16 + side) + j * 8 + 29 * Math.sin(t * 8 + 4 * j)
      const dest = sz + 34 * cos(t * PI) - gap * 5 - 6 * t
      return new T.CatmullRomCurve3(
        [
          v(-9 + side * -1.5 + 4 * t, top - 15 + d * 0.87, depth + 6),
          v(-9 + side * (24 * x + 7), top + 2 + d + sweep, depth + 14 + shift),
          v(side * (span * 0.79), top - 21 + d + sweep, sz + 10 + shift),
          v(side * (span + 5 + curl * 2), 62 + shift, sz + shift),
          v(side * (span + 9 + loose + curl), 5, sz - 24 + shift - 3 * gap),
          v(side * (span + 8 + curl * 2), -42, (sz + dest) * 0.5 - 18 + shift),
          v(side * (span - 3 + curl * 4), -93 - len * 0.11, dest - 8 + shift),
          v(side * (span + 2 + curl * 4), -135 - len * 0.38, dest + 8 + shift),
          v(side * (span + 13 + curl * 4), -168 - len * 0.79, dest + 26 + shift),
          v(side * (span + 15 + curl * 7), -211 - len, dest + 38 + shift),
          v(side * (span + 7 + curl * 6), -237 - len, dest + 29 + shift),
        ],
        false,
        'catmullrom',
        0.44,
      )
    }
    const sample = (t, d, j) => crown(t, d, j).getPoints(32)
    const weft = (a, b, type, clump) => {
      const start = xyz.length / 3,
        hue = 0.52 + r() * 0.76
      for (let i = 0; i < a.length; i++) {
        const u = i / (a.length - 1)
        let width = type === 0 ? 1 : 1 - 0.94 * Math.pow(u, 4)
        for (let k = 0; k < 3; k++) {
          const p = a[i].clone().lerp(b[i], 0.5 + (k * 0.5 - 0.5) * width)
          if (k === 1 && type !== 0) {
            p.x += side * 1.4 * sin(PI * u)
            p.y += 0.9 * cos(PI * u)
          }
          xyz.push(p.x, p.y, p.z)
          uv.push(k * 0.5, u)
          fields.push(type, hue, clump)
          if (i > 0 && k > 0) {
            const z = start + i * 3 + k
            indices.push(z - 4, z - 1, z, z - 4, z, z - 3)
          }
        }
      }
    }
    if (style === 5) {
      // A loose knot. Guides start around the hairline and sweep behind
      // the ear. Layer narrow side locks over the continuous underlayer.
      const comb = (u, k, j) => {
        const a = u * PI
        const x = sin(a) * side
        const f = cos(a)
        const root = 86 - x * x * 40 + 1.46 * sin(a * 6) * side + 1.38 * sin(14 * a) + Math.min(0, f) * 93
        const depth = -103 + (f > 0 ? 81 : 79) * f
        const spread = 76 + 3 * f
        const lift = 10 * max(0, f)
        const arch = Math.max(f, 0)
        return new T.CatmullRomCurve3([
          v(x * spread, root - 2, depth),
          v(x * (spread + 6 + k), root + 9 + k, depth - 5 + j),
          v(x * (81 + k), root + 17 + 20 * arch + k + lift, depth - 24 + j),
          v(x * (83 + k), root * 0.83 + 19 + 44 * arch + k * 0.43 + lift, -151 + 42 * f + j),
          v(x * (73 + k), root * 0.61 + 21 + 58 * arch + k * 0.6 + lift, -174 + 17 * f + j),
          v(x * (58 + k), root * 0.37 + 22 + 56 * arch + k * 0.71, -201 + 10 * f + j),
          v(x * 34, 43 + f * 42 + k * 0.81, -210 + j),
          v(x * 16, 52 + f * 26, -207 + j),
        ]).getPoints(24)
      }
      let left = comb(-0.01, 0, 0)
      for (let i = 1; i <= 35; i++) {
        const right = comb(i / 35, 0, 0)
        weft(left, right, 0, i)
        left = right
      }
      for (let i = 0; i < 55; i++) {
        const u = r() * 0.96,
          j = (r() - 0.5) * 6,
          k = r() * 4.7
        weft(comb(u, k, j), comb(u + 0.016 + r() * 0.066, k, j), i > 34 ? 2 : 1, i + 30)
      }
      for (let i = 0; i < 33; i++) {
        const u = (i / 33) * PI * 2,
          tilt = 0.55 * Math.sin(u * 5)
        function bun(q, d) {
          return Array.from({ length: 28 }, (_, k) => {
            const a = (k / 27) * PI * 2,
              theta = q + a * 0.23
            const radius = 33 + d + (20 + 3 * sin(4 * q)) * cos(a)
            return v(
              radius * cos(theta) + side * 2,
              52 + radius * sin(theta) + 7 * cos(theta * 4),
              -224 + 22 * sin(a) + tilt * 5,
            )
          })
        }
        weft(bun(u, 0), bun(u + 0.28, 0), 0, i + 42)
        weft(bun(u, 3), bun(u + 0.16, 5), 1, i + 44)
      }
      for (let i = 0; i < 15; i++) {
        const offset = r() * 8,
          x = r() * 8 - 4
        const curl = (u) =>
          new T.CatmullRomCurve3([
            v(side * 34, 84, -34),
            v(side * 61, 81, -43 - u),
            v(side * (73 + x), 48, -55 - u),
            v(side * (71 + x), 22, -66 - u),
            v(side * (76 + x), -2, -66 - u),
            v(side * (79 + x), -32, -57 - u),
            v(side * (75 + x), -50 - x * 3, -65 - u),
            v(side * (69 + x), -59 - x * 6, -82 - u),
          ]).getPoints(22)
        weft(curl(offset), curl(offset + 1.85), i > 6 ? 2 : 1, i + 100)
      }
      continue
    }

    let a = sample(0.008, -1, 0)
    for (let i = 1; i <= 21; i++) {
      const b = sample(i / 21, -1, 0)
      weft(a, b, 0, i)
      a = b
    }
    for (let i = 0; i < 83; i++) {
      const wispy = i > 61
      const t = (i % 31) / 31 + r() * 0.026 - 0.012,
        w = wispy ? 0.005 + r() * 0.021 : 0.036 + r() * 0.07
      const d = 1 + r() * (wispy ? 12 : 7)
      const j = (r() - 0.5) * (wispy ? 14 : 7)
      weft(sample(t, d, j), sample(Math.min(1.03, t + w), d, j), wispy ? 2 : 1, 22 + i)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('lock', new T.Float32BufferAttribute(fields, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
function strands(n, pose) {
  const m = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.71 })
  m.customProgramCacheKey = () => 'weft-1'
  m.onBeforeCompile = (s) => {
    s.uniforms.mood = { value: pose }
    s.uniforms.hairBase = { value: new T.Color(n === 5 ? 0x321d17 : 0x261a17) }
    s.vertexShader =
      'attribute vec3 lock;varying vec3 fiber;varying vec2 coord;uniform vec4 mood;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
    #include <begin_vertex>
    fiber=lock;
    coord=uv;
    transformed.z+=smoothstep(.42,1.,uv.y)*(mood.w*2.8+mood.y*.71)*sin(position.x*.045);
    `,
      )
    s.fragmentShader =
      'varying vec3 fiber; varying vec2 coord; uniform vec3 hairBase;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
     float t=coord.y, a=coord.x;
     float sweep=a+sin(t*21.+fiber.z)*.047+sin(t*33.)*.024;
     float q=sweep*(fiber.x>1.5?9.:34.);
     float k=fract(sin(floor(q)+fiber.z*72.54)*5437.52);
     float h=1.-abs(a*2.-1.);
     float strand=smoothstep(.06,.23,fract(q))*(1.-smoothstep(.73,.98,fract(q)));
     if(fiber.x>.5 && (h<.062+.18*k || t>.776+.238*k || (fiber.x>1.5 && (strand<.45||k<.48))))discard;
     float value=.37+strand*.17+.44*k+.12*cos(sweep*18.);
     float light=.8+.33*sin(t*26.+fiber.z*.1+q*.025)+.19*cos(53.*t+q*.18);
     diffuseColor.rgb=hairBase*value*light*fiber.y*(fiber.x<.5?.56:1.)*(.6+.4*smoothstep(.005,.17,t));
    `,
      )
  }
  return m
}
export function hairdo(style, pose) {
  if (!cache.has(style)) cache.set(style, build(style))
  const mesh = new T.Mesh(cache.get(style), strands(style, pose))
  mesh.name = 'Part and waves'
  return mesh
}

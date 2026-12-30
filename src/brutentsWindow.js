// The wall of windows: black frames, one sash that stands open, linen curtains that move a
// little, and what lies outside: low roofs, blocks of flats, bare hills. The building stands
// askew to the compass, its bright side looks south-east (its outline is in OpenStreetMap;
// which side the studio has is a guess, but the morning sun in the pictures fits). Ararat
// is then far to the right, and one sees it from the left end of the room, close to the glass.
import * as T from 'three'
import { phone } from './engine.js'
import { dice } from './outingKit.js'

const { PI, sin, cos, max, abs, sqrt } = Math
const TAU = PI * 2

export const opening = { x0: -2.3, x1: 3.3, y0: 1.28, y1: 4.2, z: -5.8, deep: 0.36 }
const { x0, x1, y0, y1, z, deep } = opening
// Three bays with a strong post between them, three rows each.
const post = 0.13, bay = (x1 - x0 - 2 * post) / 3, rows = [y0, 2.24, 3.23, y1]
export const bays = [0, 1, 2].map((i) => [x0 + i * (bay + post), x0 + i * (bay + post) + bay])
// Where the curtains hang: left and right edge at the top and at the bottom.
const linen = [
  [-1.72, -0.72, -1.86, -1.12],
  [-0.46, 0.62, -0.5, 0.2],
  [1.28, 2.14, 1.42, 2.18],
]
const lineAt = (c, y) => {
  const t = (y1 - y) / (y1 - y0), k = t * t
  return [c[0] + (c[2] - c[0]) * k, c[1] + (c[3] - c[1]) * k]
}
const covered = (x, y) => linen.some((c) => {
  const [a, b] = lineAt(c, y)
  return x > a && x < b
})
// The light that each piece of window sends into the room.
export function panes(sky) {
  const list = []
  for (const [a, b] of bays) for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) {
    const w = (b - a) / 2, h = rows[j + 1] - rows[j], x = a + (i + 0.5) * w, y = rows[j] + h / 2, shut = [-0.3, 0, 0.3].filter((q) => covered(x + q * w, y)).length / 3
    list.push({ x, y, w: w * 0.93, h: h * 0.93, light: sky.map((v, k) => v * (1 - shut * [0.42, 0.45, 0.52][k])), clear: shut < 0.5 })
  }
  return list
}

// k: a heap, m: the paint of the frames.
export function frames(k, m) {
  const c = 0x272c33, y = (y0 + y1) / 2, h = y1 - y0, at = z - 0.1
  const bar = (x, y, w, h, d = 0.075) => k.box(m, x, y, at, w, h, d, { colour: c })
  for (const [i, [a, b]] of bays.entries()) {
    const mid = (a + b) / 2, w = b - a
    if (i) bar(a - post / 2, y, post, h, 0.12)
    for (const x of [a + 0.03, b - 0.03]) bar(x, y, 0.06, h)
    bar(mid, y0 + 0.035, w, 0.07)
    bar(mid, y1 - 0.03, w, 0.06)
    for (const q of rows.slice(1, 3)) bar(mid, q, w, 0.07)
    // Below, half of a bay is a sash of its own.
    bar(mid, (rows[0] + rows[1]) / 2, 0.075, rows[1] - rows[0])
  }
  // The open sash, turned into the room.
  const [a, b] = bays[1], w = (b - a) / 2 - 0.05, top = rows[1] - 0.05, foot = rows[0] + 0.08, tall = top - foot
  k.into(b - 0.04, foot, at + 0.06, 1.2)
  for (const x of [-0.03, -w + 0.03]) k.box(m, x, tall / 2, 0, 0.06, tall, 0.06, { colour: c })
  for (const q of [0.03, tall - 0.03]) k.box(m, -w / 2, q, 0, w - 0.12, 0.06, 0.06, { colour: c })
  k.box(m, -w + 0.03, tall / 2, 0.045, 0.022, 0.13, 0.03, { colour: 0x15171a })
  k.out()
  // The rail of the curtains.
  k.rod(m, x0 + 0.1, y1 - 0.02, z + 0.1, x1 - 0.1, y1 - 0.02, z + 0.1, 0.008, { colour: 0xd8d6d0 })
}

// Linen with folds. What shines through it is darker before a frame than before the sky.
export function curtains(make, light, sky) {
  const breeze = { value: 1 }, sunBehind = { value: new T.Color(0, 0, 0) }
  const m = make({
    name: 'linen', roughness: 1, side: T.DoubleSide, mirror: 0, uniforms: { breeze, sunBehind },
    vertex: `float low = smoothstep(${y1.toFixed(2)}, ${y0.toFixed(2)}, position.y);
      transformed.z += breeze * low * (.022 * sin(time * .7 + position.x * 1.9) + .012 * sin(time * 1.31 + position.x * 4.3 + position.y));
      transformed.x += breeze * low * .012 * sin(time * .53 + position.x);`,
    extra: 'irradiance += vDay * sunBehind;',
  })
  const before = m.onBeforeCompile
  m.onBeforeCompile = (s) => {
    before(s)
    s.vertexShader = s.vertexShader.replace('uniform float time;', 'uniform float time, breeze;')
    s.fragmentShader = s.fragmentShader.replace('uniform vec3 dayLight,', 'uniform vec3 sunBehind, dayLight,')
  }
  const p = [], uv = [], c = [], idx = [], across = phone ? 36 : 64, down = phone ? 8 : 14
  const top = y1 - 0.03, foot = y0 - 0.12
  linen.forEach((q, n) => {
    const base = p.length / 3, folds = 5.5 + n
    for (let j = 0; j <= down; j++) for (let i = 0; i <= across; i++) {
      const u = i / across, v = j / down, y = top + (foot - top) * v, [a, b] = lineAt(q, max(y0, y))
      // Tight at the rail, wider and slower below.
      const wave = u * TAU * folds + 1.7 * sin(u * 7 + n) + 0.8 * sin(u * 17 + n * 2) + v * (0.9 * sin(u * 11 + n * 3) + 0.5 * sin(v * 3 + u * 5)), deepness = 0.02 + 0.03 * v
      p.push(a + (b - a) * (u + 0.012 * sin(wave * 2)), y, z + 0.1 + 0.062 * v * v + deepness * sin(wave) + 0.012 * sin(wave * 0.5 + v * 4))
      uv.push(u, 1 - v)
      const shade = 0.8 + 0.2 * (0.5 + 0.5 * sin(wave)) ** 0.7 - 0.05 * sin(u * 23 + v * 2)
      c.push(0.86 * shade, 0.84 * shade, 0.79 * shade)
    }
    for (let j = 0; j < down; j++) for (let i = 0; i < across; i++) {
      const a = base + j * (across + 1) + i, b = a + across + 1
      idx.push(a, b, a + 1, a + 1, b, b + 1)
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  const count = p.length / 3, day = new Float32Array(count * 3), eve = new Float32Array(count * 3), N = g.attributes.normal.array, d = [0, 0, 0], e = [0, 0, 0]
  const glass = (x, y) => y > y0 && y < y1 - 0.04 && bays.some(([a, b]) => x > a + 0.05 && x < b - 0.05) && !rows.slice(1, 3).some((r) => abs(y - r) < 0.04) && !(y < rows[1] && bays.some(([a, b]) => abs(x - (a + b) / 2) < 0.04))
  for (let i = 0; i < count; i++) {
    const x = p[i * 3], y = p[i * 3 + 1]
    let see = 0
    for (const [a, b] of [[0, 0], [-0.03, 0.02], [0.03, -0.02], [0.02, 0.035], [-0.02, -0.035]]) see += glass(x + a, y + b) / 5
    light.around(0, x, y, z + 0.2, 0, 0, 1, d)
    light.around(1, x, y, z + 0.2, 0, 0, 1, e)
    const through = (0.1 + 0.28 * see) * (0.55 + 0.45 * abs(N[i * 3 + 2]))
    for (let k = 0; k < 3; k++) {
      day[i * 3 + k] = d[k] * 0.8 + sky[k] * through * [1, 0.96, 0.88][k]
      eve[i * 3 + k] = e[k]
    }
  }
  g.setAttribute('glow', new T.BufferAttribute(day, 3))
  g.setAttribute('lampGlow', new T.BufferAttribute(eve, 3))
  const mesh = new T.Mesh(g, m)
  mesh.castShadow = true
  mesh.name = 'linen'
  return { mesh, breeze, sunBehind }
}

// Clay dust hangs in the air. One sees it only where the sun comes in.
export function dust({ sunAt, sunGlow, time }) {
  const n = phone ? 90 : 260, p = new Float32Array(n * 3), r = dice(77)
  for (let i = 0; i < n; i++) p.set([x0 - 0.8 + r() * (x1 - x0 + 1.4), 0.15 + r() * 2.6, z + 0.4 + r() * 4.6], i * 3)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(p, 3))
  const m = new T.ShaderMaterial({
    uniforms: { sunAt, sunGlow, time }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false,
    vertexShader: `
      uniform vec3 sunAt; uniform float time; varying float lit;
      void main(){
        float k=fract(sin(dot(position.xz,vec2(12.9898,78.233)))*43758.5453)*6.2832;
        vec3 p=position+vec3(.12*sin(time*.09+k),.16*sin(time*.06+k*3.),.12*cos(time*.07+k*2.));
        // Back along the ray to the glass: does it come through a pane?
        float t=(${z.toFixed(3)}-p.z)/min(sunAt.z,-.02);
        vec2 at=p.xy+sunAt.xy*t, a=smoothstep(vec2(${x0.toFixed(3)},${y0.toFixed(3)}),vec2(${(x0 + 0.08).toFixed(3)},${(y0 + 0.08).toFixed(3)}),at), b=1.-smoothstep(vec2(${(x1 - 0.08).toFixed(3)},${(y1 - 0.08).toFixed(3)}),vec2(${x1.toFixed(3)},${y1.toFixed(3)}),at);
        lit=a.x*a.y*b.x*b.y*(.35+.65*pow(.5+.5*sin(time*.8+k*9.),2.));
        vec4 eye=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(${phone ? '3.6' : '4.4'}/-eye.z,1.,4.)*${phone ? '1.4' : '1.'};
      }`,
    fragmentShader: `
      uniform vec3 sunGlow; varying float lit;
      void main(){
        float d=length(gl_PointCoord-.5);
        gl_FragColor=vec4(sunGlow*lit*.5*smoothstep(.5,.1,d),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const o = new T.Points(g, m)
  o.frustumCulled = false
  o.renderOrder = 3
  o.name = 'dust'
  return o
}

// ------------------------------------------------------------------ outside
const facing = 133 // where the windows look, degrees from north
const side = 180, below = 24, above = 22 // how much of the world the picture holds
function country() {
  const W = phone ? 2048 : 4096, H = phone ? 512 : 1024, c = document.createElement('canvas'), l = document.createElement('canvas'), r = dice(19)
  c.width = W
  c.height = H
  l.width = W / 2
  l.height = H / 2
  const g = c.getContext('2d'), lamp = l.getContext('2d')
  g.scale(W / 4096, H / 1024)
  lamp.scale(W / 8192, H / 2048)
  lamp.fillStyle = '#000'
  lamp.fillRect(0, 0, 4096, 1024)
  const X = (az) => ((az - facing + side / 2) / side) * 4096, Y = (el) => ((above - el) / (above + below)) * 1024, px = 4096 / side
  const ridge = (colour, from, to, high, seed, rough = 1) => {
    g.fillStyle = colour
    g.beginPath()
    g.moveTo(X(from), Y(-3))
    for (let a = from; a <= to; a += 0.25) {
      const t = (a - from) / (to - from), k = sin(t * PI) ** 0.5
      g.lineTo(X(a), Y(k * (high + rough * (0.34 * sin(a * 0.21 + seed) + 0.2 * sin(a * 0.53 + seed * 2) + 0.09 * sin(a * 1.7 + seed) + 0.03 * sin(a * 5.3)))))
    }
    g.lineTo(X(to), Y(-3))
    g.fill()
  }
  // Ararat, fifty kilometres off, hardly more than a change in the haze.
  const mountain = (points, colour) => {
    g.fillStyle = colour
    g.beginPath()
    for (const [a, e] of points) g.lineTo(X(a), Y(e))
    g.fill()
  }
  mountain([[178, 0], [181, 1.2], [183.6, 2.7], [185, 3.15], [186.2, 2.8], [188.4, 1.5], [190, 1.1], [192, 2.2], [194, 3.9], [195.6, 4.7], [197, 4.75], [198.4, 4.4], [200.6, 3.3], [204, 2], [209, 1], [215, 0.3], [216, 0]], '#c3cdd8')
  mountain([[191.6, 2], [194, 3.9], [195.6, 4.7], [197, 4.75], [198.4, 4.4], [200.2, 3.5], [199, 3.1], [198, 3.4], [197, 2.7], [196, 3.2], [195, 2.6], [194, 2.8], [193, 2]], '#eceff2')
  ridge('#c2c4c6', 40, 160, 2.5, 1.3)
  ridge('#b9b5ae', 60, 185, 1.75, 4.1)
  ridge('#ada698', 30, 128, 1.15, 2.2, 0.8)
  ridge('#a89e8c', 100, 205, 0.75, 7, 0.6)
  g.fillStyle = '#a79f90'
  g.fillRect(0, Y(0.25), 4096, 1024)
  // The city on the slope and on the plain: rows of blocks, trees between them.
  const walls = ['#e4d6c2', '#d6bfa5', '#e3c9b3', '#cdb8a6', '#e9e1d5', '#c9ad90', '#dccfc1', '#d4aa8e']
  for (let row = 0; row < 15; row++) {
    const e = 0.55 - (row / 14) ** 1.6 * 13.5, near = row / 14, s = 0.16 + near * near * 3.3
    for (let i = 0; i < 420 / (1 + near * 5); i++) {
      const x = r() * 4096
      if (r() < 0.5) {
        // A crown: a dark heart, then leaves in lighter dabs towards the light.
        const w = s * px * (0.3 + r() * 0.4), tone = r() * 22, cy = Y(e) - w * 0.45, dabs = near > 0.25 ? (phone ? 9 : 20) : 3
        for (let k = 0; k <= dabs; k++) {
          const up = k / dabs, a = r() * TAU, q = k ? sqrt(r()) * w * 0.72 : 0, size = k ? w * (0.2 + r() * 0.16) : w * 0.7
          g.fillStyle = `rgb(${62 + tone + up * 46},${74 + tone + up * 46},${50 + tone * 0.6 + up * 28})`
          g.beginPath()
          g.arc(x + cos(a) * q - up * w * 0.1, cy + sin(a) * q * 0.85 - up * w * 0.16, size, 0, TAU)
          g.fill()
        }
        continue
      }
      const w = s * px * (0.8 + r() * 1.9), h = s * px * (0.45 + r() * (near < 0.5 ? 1.1 : 0.5)), y = Y(e) - h, mist = 1 - near
      g.fillStyle = walls[(r() * walls.length) | 0]
      g.fillRect(x, y, w, h + 3)
      g.fillStyle = `rgba(70,60,54,${0.1 + near * 0.16})`
      g.fillRect(x + w * 0.62, y, w * 0.38, h + 3)
      const step = max(2.2, s * px * 0.13)
      g.fillStyle = `rgba(74,76,84,${0.24 + near * 0.3})`
      for (let q = y + step * 0.7; q < y + h - step * 0.3; q += step * 1.7) for (let u = x + step * 0.6; u < x + w - step; u += step * 1.6) {
        g.fillRect(u, q, step * 0.72, step * 0.85)
        if (r() < 0.17) {
          lamp.fillStyle = `rgba(${255},${190 + r() * 50},${120 + r() * 90},${0.5 + r() * 0.5})`
          lamp.fillRect(u, q, max(3, step * 0.8), max(3, step * 0.9))
        }
      }
      g.fillStyle = `rgba(235,238,240,${mist * 0.26})`
      g.fillRect(x - 1, y - 1, w + 2, h + 4)
    }
    for (let i = 0; i < 26; i++) {
      lamp.fillStyle = `rgba(255,${176 + r() * 40},${96 + r() * 60},.9)`
      lamp.fillRect(r() * 4096, Y(e) - r() * s * px * 0.4, 3 + near * 3, 3 + near * 3)
    }
    // Haze lies between the rows.
    g.fillStyle = `rgba(224,227,230,${0.07 * (1 - near)})`
    g.fillRect(0, Y(3), 4096, 1024)
  }
  const map = (q, colour) => {
    const t = new T.CanvasTexture(q)
    if (colour) t.colorSpace = T.SRGBColorSpace
    t.anisotropy = phone ? 2 : 4
    return t
  }
  // Above the hills the picture is empty, there the sky comes in.
  return [map(c, true), map(l, true)]
}

export function outside() {
  const [land, lights] = country(), uniforms = {
    land: { value: land }, lights: { value: lights }, zenith: { value: new T.Color() }, horizon: { value: new T.Color() }, ground: { value: new T.Color() },
    night: { value: 0 }, time: { value: 0 }, sunAt: { value: new T.Vector3() }, sunGlow: { value: new T.Color() },
  }
  const m = new T.ShaderMaterial({
    uniforms, side: T.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 way;void main(){way=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `
      uniform sampler2D land, lights; uniform vec3 zenith, horizon, ground, sunAt, sunGlow; uniform float night, time; varying vec3 way;
      float roll(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
      float cloud(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(roll(i),roll(i+vec2(1.,0.)),f.x),mix(roll(i+vec2(0.,1.)),roll(i+1.),f.x),f.y); }
      void main(){
        vec3 d=normalize(way);
        float az=atan(d.x,-d.z), el=asin(d.y);
        vec3 sky=mix(horizon,zenith,pow(smoothstep(-.02,1.1,el),.62));
        sky+=sunGlow*(exp(-distance(d,sunAt)*2.6)*.7+exp(-distance(d,sunAt)*9.));
        // Thin high clouds, they hardly move.
        vec2 p=d.xz/max(.08,d.y+.12)*1.1+vec2(time*.004,0.);
        float c=cloud(p)*.5+cloud(p*2.1+4.)*.27+cloud(p*4.3)*.15+cloud(p*8.7)*.08;
        sky=mix(sky,(horizon*1.12+sunGlow*.12),smoothstep(.42,.78,c)*.75*smoothstep(-.01,.14,el));
        if(night>.3&&el>.05){ vec2 q=vec2(az,el)*90.; vec2 i=floor(q); float s=roll(i); if(s>.985) sky+=vec3(.55,.6,.7)*(night-.3)*smoothstep(.3,.0,length(fract(q)-.5))*(.5+.5*sin(time*2.+s*900.)); }
        vec2 at=vec2(az/${PI.toFixed(6)}+.5,(el*${(180 / PI).toFixed(4)}+${below.toFixed(1)})/${(above + below).toFixed(1)});
        vec4 l=at.y<1.&&at.y>0.?texture2D(land,at):vec4(0.);
        vec3 near=l.rgb/max(l.a,.01)*ground+texture2D(lights,at).rgb*night*.9;
        gl_FragColor=vec4(mix(sky,near,at.y<=0.?1.:l.a),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const dome = new T.Mesh(new T.SphereGeometry(400, 32, 24, 0, TAU, 0, PI * 0.72), m)
  dome.position.set(0, 1.6, 0)
  dome.renderOrder = -1
  dome.frustumCulled = false
  dome.name = 'outside'
  // The nearest roofs are real, so that they move against the hills when one walks along the glass.
  const p = [], c = [], n = [], r = dice(41), tint = new T.Color(), side1 = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0]]
  function house(x, y, zz, w, h, d, colour, turn, roof = colour, seen = side1) {
    const co = cos(turn), si = sin(turn)
    for (const [nx, ny, nz] of seen) {
      tint.set(ny ? roof : colour).multiplyScalar(ny ? 1 : nx * co + nz * si < 0 ? 0.62 : 0.88)
      const u = nx ? [0, 0, 1] : [1, 0, 0], v = ny ? [0, 0, 1] : [0, 1, 0], q = []
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const lx = ((nx + u[0] * a + v[0] * b) * w) / 2, ly = ((ny + u[1] * a + v[1] * b) * h) / 2, lz = ((nz + u[2] * a + v[2] * b) * d) / 2
        q.push([x + lx * co + lz * si, y + h / 2 + ly, zz - lx * si + lz * co])
      }
      const order = nz > 0 || nx < 0 || ny > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]
      for (const i of ny > 0 ? [0, 2, 1, 0, 3, 2] : order) {
        p.push(...q[i])
        n.push(nx, ny, nz)
        c.push(tint.r, tint.g, tint.b)
      }
    }
  }
  const low = -11.5
  for (const [x, zz, w, h, d, colour, turn, roof] of [
    [-34, -48, 44, 7, 15, '#c9beb0', 0.04, '#9c9a98'], [22, -62, 60, 5.5, 18, '#bcb6ae', 0.02, '#8c8f94'], [70, -44, 30, 8, 16, '#d2c3ae', 1.5, '#a09a92'],
    [-84, -78, 26, 11, 14, '#c8b39d', 0.1, '#9a938c'], [-20, -98, 70, 8.5, 16, '#cbbfae', -0.03, '#a5a09a'], [66, -104, 44, 12, 15, '#c9ab95', 0.06, '#99938c'],
    [126, -86, 40, 9, 16, '#cfc5b6', 0.4, '#9b9995'], [8, -140, 34, 15, 14, '#d3c4b2', 0, '#a19a92'], [-70, -150, 60, 13, 15, '#c6b7a7', 0.05, '#a29c95'], [96, -158, 52, 16, 14, '#cdb9a6', -0.05, '#a29c95'],
  ]) {
    house(x, low, zz, w, h, d, colour, turn, roof)
    // Parapet, a hut on the roof, chimneys, tanks.
    house(x + w * 0.2, low + h, zz, 3.4, 2.2, 3, '#b9afa4', turn, '#8d8a87')
    for (let i = 0; i < 4; i++) house(x + (r() - 0.5) * w * 0.8, low + h, zz + (r() - 0.5) * d * 0.6, 0.6 + r(), 0.8 + r() * 0.8, 0.7 + r() * 0.8, ['#8e8b88', '#b4ada4', '#7d6a5c'][i % 3], turn)
    // Rows of windows as dark bands.
    for (let f = 1.4; f < h - 1.6; f += 3) for (let i = -w / 2 + 1.6; i < w / 2 - 1; i += 3) {
      const a = i * cos(turn) + (d / 2 + 0.06) * sin(turn), b = -i * sin(turn) + (d / 2 + 0.06) * cos(turn)
      house(x + a, low + f, zz + b, 1.5, 1.4, 0.06, '#5d646c', turn, undefined, side1.slice(0, 1))
    }
  }
  // Poplars: narrow, uneven, lighter towards the sun.
  for (let i = 0; i < 40; i++) {
    const x = -90 + r() * 210, zz = -34 - r() * 95, h = 7 + r() * 8, w = 0.75 + r() * 0.7, sides = 7, rings = 6, green = ['#5f6f45', '#6f7c4c', '#56663f'][i % 3], at = []
    for (let j = 0; j <= rings; j++) for (let k = 0; k < sides; k++) {
      const t = j / rings, a = (k / sides) * TAU, q = w * sin(PI * (0.08 + 0.92 * t) ** 0.7) * (0.72 + 0.5 * r())
      at.push([x + cos(a) * q, low + h * (t + 0.03 * (r() - 0.5)), zz + sin(a) * q])
    }
    for (let j = 0; j < rings; j++) for (let k = 0; k < sides; k++) {
      const u = j * sides + k, v = j * sides + ((k + 1) % sides)
      tint.set(green).multiplyScalar(0.7 + 0.35 * r() + 0.25 * cos((k / sides) * TAU))
      for (const q of [u, u + sides, v, v, u + sides, v + sides]) {
        p.push(...at[q])
        n.push(0, 1, 0)
        c.push(tint.r, tint.g, tint.b)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
  // Air between here and there, in the colour of the horizon.
  const near = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
  near.onBeforeCompile = (s) => {
    s.uniforms.ground = uniforms.ground
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float farAway;').replace('#include <project_vertex>', '#include <project_vertex>\nfarAway=-mvPosition.z;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float farAway;uniform vec3 ground;').replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,vec3(.72,.755,.79),1.-exp(-farAway*.0031))*ground;\n#include <opaque_fragment>')
  }
  near.customProgramCacheKey = () => 'brutents-roofs'
  const roofs = new T.Mesh(g, near)
  roofs.name = 'roofs'
  return { group: [dome, roofs], uniforms }
}

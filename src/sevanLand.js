// The land around the inlet as pictures: snow with grass coming through, the road and its
// poles, reeds, shrubs, pines, the houses of Tsovazard, and the markers on the ice.
import * as T from 'three'
import { chance, noise } from './chance.js'
import { resample } from './sevanGround.js'
import { markers, smooth, spots } from './sevanPlan.js'
import { painted } from './outingKit.js'

const { PI, floor, min, max, abs, hypot, sin, cos, atan2 } = Math
const inPolygon = (ring, x, z) => {
  let wet = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[j], [bx, bz] = ring[i]
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) wet = !wet
  }
  return wet
}
const pairs = (flat) => Array.from({ length: flat.length / 2 }, (_, i) => [flat[i * 2], flat[i * 2 + 1]])

// Cold air between you and what is far, warmer towards the sun. Every surface here uses it.
export const airGLSL = `
  vec3 throughAir(vec3 c,vec3 place){
    vec3 d=place-cameraPosition; float far=length(d);
    float sunny=pow(max(dot(normalize(vec3(d.x,0.,d.z)),vec3(.5592,0.,.829)),0.),3.);
    return mix(c,mix(vec3(.60,.71,.82),vec3(1.,.86,.70),sunny*.8),min(1.-exp(-max(0.,far-60.)/9000.),.8));
  }`
// Lets a material of Three.js see this air.
export function airy(material, more = () => {}, key = '') {
  material.fog = false
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSpot;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 q=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          q=instanceMatrix*q;
        #endif
        vSpot=(modelMatrix*q).xyz; }`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSpot;' + airGLSL)
      .replace('#include <opaque_fragment>', 'outgoingLight=throughAir(outgoingLight,vSpot);\n#include <opaque_fragment>')
    more(shader)
  }
  material.customProgramCacheKey = () => 'sevan' + key
  return material
}

function snowMaterial(grain) {
  return airy(new T.MeshLambertMaterial(), (shader) => {
    shader.uniforms.grain = { value: grain }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 land; varying vec4 vLand; varying vec3 vUp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLand=land; vUp=normal;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D grain; varying vec4 vLand; varying vec3 vUp; vec3 dent; float glint;
        vec2 spun(vec2 p,float a){ float c=cos(a),s=sin(a); return vec2(c*p.x-s*p.y,s*p.x+c*p.y); }`)
      .replace('#include <color_fragment>', `
        vec2 p=vSpot.xz; float away_=length(vSpot-cameraPosition), steep=1.-normalize(vUp).y;
        vec4 vast=texture2D(grain,spun(p,.4)/211.), wide=texture2D(grain,spun(p,1.3)/47.), mid=texture2D(grain,spun(p,2.2)/11.3);
        vec4 small=mix(texture2D(grain,spun(p,.7)/2.9),vec4(.5),smoothstep(60.,220.,away_)), tiny=mix(texture2D(grain,spun(p,2.9)/.61),vec4(.5),smoothstep(9.,45.,away_));
        // Dry grass, pressed flat by last month's snow, and brown earth between it.
        vec3 straw=mix(vec3(.27,.175,.085),vec3(.52,.37,.19),small.g*.7+tiny.r*.5);
        vec3 earth=mix(vec3(.115,.08,.06),vec3(.24,.175,.13),small.r);
        vec3 ground=mix(earth,straw,smoothstep(.36,.62,mid.g*.6+small.r*.4));
        ground*=.55+.9*tiny.g;
        // The snow ends in ragged edges, and thins out before it does.
        float far_=smoothstep(200.,900.,away_);
        float cover=1.-vLand.z*1.25+(wide.r-.5)*.5+(mid.r-.5)*.62+(small.g-.5)*.5+(tiny.r-.5)*.22;
        cover-=smoothstep(.10,.34,steep)*.55;
        cover+=(vast.g-.5)*1.3*far_;
        float white=smoothstep(.40,.56,cover);
        float along=.5+.5*sin(dot(p,vec2(.37,.93))*2.6+wide.g*14.+mid.r*7.);
        vec3 snow=mix(vec3(.80,.845,.90),vec3(.92,.94,.965),.35*along+.65*mid.r);
        // Under trodden snow it is greyer.
        float feet=vLand.w*(1.-.0*mid.r);
        snow=mix(snow,vec3(.70,.735,.775)*(.82+.3*small.g),feet*smoothstep(.35,.7,small.r*.6+mid.g*.55));
        // The track: two pressed ruts, a crown with grass and dirt between them.
        float d=abs(vLand.y), lane=1.-smoothstep(1.15,1.95,d+(small.r-.5)*.9);
        float rut=1.-smoothstep(.13,.34,abs(d-.76)+(small.g-.5)*.12);
        vec3 pressed=mix(vec3(.60,.63,.67),vec3(.34,.28,.225),smoothstep(.45,.62,mid.g*.6+small.r*.45));
        snow=mix(snow,vec3(.74,.775,.82)*(.8+.35*small.g),lane*.7);
        snow=mix(snow,pressed,rut*lane);
        ground=mix(ground,snow,max(white,lane*.8));
        diffuseColor.rgb=ground;
        float relief=mix(1.5,.62,white);
        vec2 push=(small.ba-.5)*relief*(.8+feet*1.8)+(tiny.ba-.5)*relief*.55+(mid.ba-.5)*relief*.8;
        push+=vec2(.37,.93)*cos(dot(p,vec2(.37,.93))*2.6+wide.g*14.+mid.r*7.)*.055*white*(1.-smoothstep(40.,160.,away_));
        dent=vec3(-push.x,0.,-push.y);`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(normal+(viewMatrix*vec4(dent,0.)).xyz);')
  }, 'snow')
}

// Squares that get finer towards the camp, the shore and the way in.
// upsideDown: a rough copy that only the mirror of the ice sees.
function landMesh(ground, scene, material, phone, layer, upsideDown = false) {
  const cuts = upsideDown ? 4 : 8, coarse = upsideDown ? (phone ? 9 : 7) : phone ? 3.6 : 1.9, groups = new Map()
  const lanes = ground.lanes.slice(0, 2)
  const wanted = (x, z, r) => {
    const d = ground.offshore(x, z), inlet = x > -210 && x < 330 && z > -260 && z < 470
    const camp = hypot(x - spots.camp.x, z - spots.camp.z) - r
    // The trodden snow lies on it like a skin, so here it stays fine.
    if (camp < 22 && !upsideDown) return 1.1 / coarse
    const shore = abs(d) - r
    if (inlet && shore < 6) return 2.4
    if (inlet && shore < 50) return 5
    const way = ground.wayAt(x, z)
    if (way && way.d < r + 5 && lanes.includes(way.way)) return 3
    if (shore < 20 && abs(x) < 800 && abs(z) < 800) return 8
    const far = max(abs(x), abs(z)) - r
    return far < 500 ? 14 : far < 1100 ? 28 : far < 1900 ? 52 : 104
  }
  const leaf = (x, z, size) => {
    const step = size / cuts, w = cuts + 3
    const key = max(abs(x + size / 2), abs(z + size / 2)) < 420 ? (x + size / 2 < -40 ? (z + size / 2 < -60 ? 'north' : z + size / 2 < 70 ? 'near' : 'south') : x + size / 2 < 200 ? 'mid' : 'east') : upsideDown ? 'far' : floor((x + size / 2) / 1400) + ',' + floor((z + size / 2) / 1400)
    if (!groups.has(key)) groups.set(key, { p: [], n: [], l: [], i: [] })
    const q = groups.get(key), base = q.p.length / 3, e = min(step, 2.5) * 0.5
    for (let j = 0; j < w; j++)
      for (let i = 0; i < w; i++) {
        const rim = !i || !j || i === w - 1 || j === w - 1, px = x + (max(1, min(w - 2, i)) - 1) * step, pz = z + (max(1, min(w - 2, j)) - 1) * step
        const y = ground.height(px, pz), nx = (ground.height(px - e, pz) - ground.height(px + e, pz)) / (2 * e), nz = (ground.height(px, pz - e) - ground.height(px, pz + e)) / (2 * e), l = hypot(nx, 1, nz)
        const way = ground.wayAt(px, pz), camp = hypot((px - spots.camp.x) * 0.62, pz - spots.camp.z - 1)
        q.p.push(px, y - (rim ? step * 0.7 : 0), pz)
        q.n.push((nx / l) * 32767, 32767 / l, (nz / l) * 32767)
        q.l.push(ground.offshore(px, pz), way && !way.way.paved ? way.d * way.side : 12, ground.bare(px, pz), 1 - smooth(6, 15, camp + 2 * noise(px / 3, pz / 3, 41)))
      }
    for (let j = 0; j < w - 1; j++)
      for (let i = 0; i < w - 1; i++) {
        const a = base + j * w + i
        q.i.push(a, a + w, a + 1, a + 1, a + w, a + w + 1)
      }
  }
  const divide = (x, z, size) => {
    const cx = x + size / 2, cz = z + size / 2, r = size * 0.71, out = ground.offshore(cx, cz)
    // Under the lake nobody looks.
    if (out > r + 3 && out < 65) return
    if (out >= 65 && size <= 100) return
    if (size / cuts > wanted(cx, cz, r) * coarse && size / cuts > 1) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) divide(x + (a * size) / 2, z + (b * size) / 2, size / 2)
    else leaf(x, z, size)
  }
  for (let i = -4; i < 4; i++) for (let j = -4; j < 4; j++) divide(i * 768, j * 768, 768)
  for (const [key, { p, n, l, i }] of groups) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    g.setAttribute('normal', new T.Int16BufferAttribute(n, 3, true))
    g.setAttribute('land', new T.Float32BufferAttribute(l, 4))
    g.setIndex(p.length / 3 > 65535 ? new T.Uint32BufferAttribute(i, 1) : new T.Uint16BufferAttribute(i, 1))
    const m = new T.Mesh(g, material), close = ['north', 'near', 'south', 'mid', 'east'].includes(key)
    m.receiveShadow = close && !upsideDown
    if (upsideDown) m.layers.set(layer)
    m.name = (upsideDown ? 'mirrored land ' : 'land ') + key
    scene.add(m)
  }
}

// Many copies of one shape. list: [x, y, z, size, turn, r, g, b, stretch]
export function many(scene, geometry, material, list, { shadow = false, name = '' } = {}) {
  const m = new T.InstancedMesh(geometry, material, list.length), at = new T.Object3D(), tint = new T.Color()
  list.forEach(([x, y, z, s, turn, r = 1, g = 1, b = 1, tall = 1, tip = 0], i) => {
    at.position.set(x, y, z)
    at.rotation.set(tip, turn, 0)
    at.scale.set(s, s * tall, s)
    at.updateMatrix()
    m.setMatrixAt(i, at.matrix)
    m.setColorAt(i, tint.setRGB(r, g, b))
  })
  m.name = name
  m.castShadow = shadow
  m.receiveShadow = true
  m.computeBoundingSphere()
  scene.add(m)
  return m
}
export function shape(position, normal, colour, index, uv) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  if (colour) g.setAttribute('color', new T.Float32BufferAttribute(colour, 3))
  if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  if (index) g.setIndex(index)
  return g
}
// Blades that rise from one root and bend outwards. Both sides are lit from above.
// plain: one triangle for a blade in place of three.
function tuft(count, spread, tall, wide, bend, k, plain = false) {
  const p = [], n = [], c = []
  for (let i = 0; i < count; i++) {
    const a = chance(i, 1, k) * PI * 2, r = chance(i, 2, k) ** 0.7 * spread, h = tall * (0.55 + 0.45 * chance(i, 3, k)), b = a + (chance(i, 4, k) - 0.5) * 2, out = bend * h * (0.3 + chance(i, 5, k))
    const x = cos(a) * r, z = sin(a) * r, sx = -sin(b) * wide, sz = cos(b) * wide, mx = x + cos(b) * out * 0.35, mz = z + sin(b) * out * 0.35, light = 0.65 + 0.5 * chance(i, 6, k)
    const low = light * 0.6
    if (plain) {
      p.push(x - sx, 0, z - sz, x + sx, 0, z + sz, x + cos(b) * out * 0.8, h, z + sin(b) * out * 0.8)
      for (const q of [low, low, light * 1.1]) {
        n.push(cos(b) * 0.35, 0.9, sin(b) * 0.35)
        c.push(q, q, q)
      }
      continue
    }
    p.push(x - sx, 0, z - sz, x + sx, 0, z + sz, mx + sx * 0.8, h * 0.6, mz + sz * 0.8, x - sx, 0, z - sz, mx + sx * 0.8, h * 0.6, mz + sz * 0.8, mx - sx * 0.8, h * 0.6, mz - sz * 0.8, mx - sx * 0.8, h * 0.6, mz - sz * 0.8, mx + sx * 0.8, h * 0.6, mz + sz * 0.8, x + cos(b) * out, h, z + sin(b) * out)
    for (const q of [low, low, light, low, light, light, light, light, light * 1.15]) {
      n.push(cos(b) * 0.35, 0.9, sin(b) * 0.35)
      c.push(q, q, q)
    }
  }
  return shape(p, n, c)
}
// A bare shrub: branches that fork, three-sided and thin.
function shrub(k) {
  const p = [], n = [], c = [], a = new T.Vector3(), b = new T.Vector3(), u = new T.Vector3(), v = new T.Vector3()
  const stick = (from, way, long, thick, level) => {
    a.copy(from)
    b.copy(from).addScaledVector(way, long)
    u.set(way.z, 0.1, -way.x).normalize()
    v.crossVectors(way, u)
    const end = b.clone(), w = way.clone()
    for (let i = 0; i < 3; i++) {
      const s = (i * PI * 2) / 3, t = ((i + 1) * PI * 2) / 3
      const corner = (q, angle, r) => [q.x + (u.x * cos(angle) + v.x * sin(angle)) * r, q.y + (u.y * cos(angle) + v.y * sin(angle)) * r, q.z + (u.z * cos(angle) + v.z * sin(angle)) * r]
      p.push(...corner(a, s, thick), ...corner(a, t, thick), ...corner(b, s, thick * 0.45))
      const m = (s + t) / 2, light = 0.75 + level * 0.18
      for (let q = 0; q < 3; q++) {
        n.push(u.x * cos(m) + v.x * sin(m), 0.4 + u.y * cos(m) + v.y * sin(m), u.z * cos(m) + v.z * sin(m))
        c.push(light, light * (0.86 - level * 0.05), light * (0.8 - level * 0.07))
      }
    }
    if (level > 2) return
    const forks = level ? 3 : 4
    for (let i = 0; i < forks; i++) {
      const f = p.length + i * 7, side = new T.Vector3(chance(f, 1, k) - 0.5, chance(f, 2, k) * 0.55 - 0.05, chance(f, 3, k) - 0.5).multiplyScalar(1.7)
      const root = from.clone().lerp(end, 0.45 + 0.55 * (i / (forks - 1)))
      stick(root, w.clone().add(side).normalize(), long * (0.5 + 0.25 * chance(f, 4, k)), thick * 0.55, level + 1)
    }
  }
  for (let i = 0; i < 6; i++) {
    const s = (i / 6) * PI * 2 + chance(i, 9, k)
    stick(new T.Vector3(cos(s) * 0.09, -0.05, sin(s) * 0.09), new T.Vector3(cos(s) * (0.3 + chance(i, 8, k) * 0.7), 1, sin(s) * (0.3 + chance(i, 7, k) * 0.7)).normalize(), 0.5 + chance(i, 6, k) * 0.25, 0.013, 0)
  }
  return shape(p, n, c)
}
// Two or three upright pictures that cross, lit as if they were round.
function crossed(count, w, h, [u0, v0, u1, v1]) {
  const p = [], n = [], uv = [], index = []
  for (let i = 0; i < count; i++) {
    const a = (i / count) * PI, x = cos(a) * w * 0.5, z = sin(a) * w * 0.5, base = p.length / 3
    p.push(-x, 0, -z, x, 0, z, x, h, z, -x, h, -z)
    n.push(-cos(a), 0.3, -sin(a), cos(a), 0.3, sin(a), cos(a) * 0.6, 0.8, sin(a) * 0.6, -cos(a) * 0.6, 0.8, -sin(a) * 0.6)
    uv.push(u0, v0, u1, v0, u1, v1, u0, v1)
    index.push(base, base + 1, base + 2, base, base + 2, base + 3)
  }
  return shape(p, n, null, index, uv)
}
// A bush without leaves: a dozen stems that fork again and again, until their ends are a haze.
function bushPicture() {
  const map = painted(1024, 560, (g, W, H) => {
    let n = 0
    const r = () => chance(n++, 7, 93), forks = []
    g.lineCap = 'round'
    const grow = (x, y, turn, long, wide, level) => {
      const bend = (r() - 0.5) * 0.7, mx = x + cos(turn) * long * 0.5, my = y - sin(turn) * long * 0.5, ex = mx + cos(turn + bend) * long * 0.5, ey = my - sin(turn + bend) * long * 0.5
      forks.push([level + r() * 0.8, x, y, mx, my, ex, ey, wide])
      if (level > 4) return
      const many = level < 1 ? 4 : level < 4 ? 3 : 2
      for (let i = 0; i < many; i++) {
        const t = 0.35 + (0.65 * (i + r())) / many
        grow(x + (ex - x) * t, y + (ey - y) * t, turn + bend + (r() - 0.5) * 1.5 + (PI / 2 - turn) * 0.1, long * (0.52 + r() * 0.24), wide * 0.62, level + 1)
      }
    }
    for (let i = 0; i < 13; i++) {
      const u = (i + r()) / 13
      grow(W * (0.2 + 0.6 * u), H + 4, PI / 2 - (u - 0.5) * 1.7 + (r() - 0.5) * 0.4, H * (0.40 + 0.1 * r()) * (1 - 0.55 * (2 * u - 1) ** 2), 6.5, 0)
    }
    // The thin ends lie behind, the stems in front.
    forks.sort((a, b) => b[0] - a[0])
    for (const [level, x, y, mx, my, ex, ey, wide] of forks) {
      const l = 0.72 + r() * 0.5 - 0.22 * (y / H), grey = r() < 0.35
      g.strokeStyle = level > 3 ? (grey ? `rgba(${176 * l},${146 * l},${134 * l},.9)` : `rgba(${178 * l},${122 * l},${100 * l},.9)`) : `rgb(${132 * l},${106 * l},${95 * l})`
      g.lineWidth = max(1.25, wide)
      g.beginPath()
      g.moveTo(x, y)
      g.quadraticCurveTo(mx, my, ex, ey)
      g.stroke()
    }
  }, { repeat: false })
  map.anisotropy = 4
  return map
}
// Left half: a pine with a round top and snow on its boughs. Right half: a stand of reeds.
function plantPicture() {
  const map = painted(1024, 512, (g) => {
    const r = (i, k) => chance(i, k, 91)
    g.clearRect(0, 0, 1024, 512)
    g.fillStyle = '#4a3527'
    g.fillRect(246, 300, 20, 212)
    for (let i = 0; i < 2600; i++) {
      const t = r(i, 1), y = 30 + t * 400, wide = 215 * Math.sqrt(max(0, sin(PI * min(1, 0.1 + t * 0.86)))) * (0.75 + 0.25 * sin(t * 26 + 1)), x = 256 + (r(i, 2) + r(i, 3) - 1) * wide, light = 1 - t * 0.55 + (r(i, 4) - 0.5) * 0.5
      const snowy = r(i, 5) < 0.10 && light > 0.75
      g.fillStyle = snowy ? `rgba(225,232,238,${0.5 + r(i, 6) * 0.4})` : `rgb(${38 + light * 34},${44 + light * 42},${30 + light * 22})`
      g.save()
      g.translate(x, y)
      g.rotate((r(i, 7) - 0.5) * 1.6 + (x - 256) * 0.002)
      g.beginPath()
      g.ellipse(0, 0, 10 + r(i, 8) * 16, 3 + r(i, 9) * 5, 0, 0, 7)
      g.fill()
      g.restore()
    }
    for (let i = 0; i < 620; i++) {
      const x = 530 + r(i, 11) * 476, edge = min(1, (x - 516) / 90, (1020 - x) / 90), h = (230 + r(i, 12) * 250) * (0.55 + 0.45 * edge), lean = (r(i, 13) - 0.42) * 46, l = 0.7 + r(i, 14) * 0.5
      g.strokeStyle = `rgb(${196 * l},${146 * l},${84 * l})`
      g.lineWidth = 1.6 + r(i, 15) * 2.4
      g.beginPath()
      g.moveTo(x, 512)
      g.quadraticCurveTo(x + lean * 0.2, 512 - h * 0.6, x + lean, 512 - h)
      g.stroke()
      if (r(i, 16) < 0.5) {
        g.fillStyle = `rgb(${150 * l},${106 * l},${66 * l})`
        g.beginPath()
        g.ellipse(x + lean, 512 - h, 4, 15, lean * 0.006, 0, 7)
        g.fill()
      }
    }
  }, { repeat: false })
  map.anisotropy = 4
  return map
}

export function sevanLand({ scene, ground, grain, phone, layer }) {
  const { map, wayAt, offshore } = ground, less = phone ? 0.3 : 1
  const snow = snowMaterial(grain)
  landMesh(ground, scene, snow, phone, layer)
  landMesh(ground, scene, snow, phone, layer, true)
  const plain = airy(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), (s) => {
    // Thin things are lit the same from both sides.
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;')
  }, 'blade')
  const solid = airy(new T.MeshLambertMaterial({ vertexColors: true }), undefined, 'solid')

  // Grass that sticks out of the snow, most of it along the bank.
  const grass = [], wantGrass = 6500 * less
  for (let i = 0; grass.length < wantGrass && i < 90000 * less; i++) {
    const x = -215 + chance(i, 1, 51) * 520, z = -260 + chance(i, 2, 51) * 730, d = -offshore(x, z)
    if (d < 0.25 || d > 60 || d * 0.012 > chance(i, 3, 51)) continue
    const thin = ground.bare(x, z)
    if (thin + chance(i, 4, 51) * 0.35 < 0.42) continue
    const way = wayAt(x, z)
    if (way && way.d < way.way.half + 0.2) continue
    if (hypot((x - spots.camp.x) * 0.55, z - spots.camp.z) < 8.5) continue
    const l = 0.75 + chance(i, 5, 51) * 0.5
    grass.push([x, ground.height(x, z) - 0.05, z, 0.75 + chance(i, 6, 51) * 0.95, chance(i, 7, 51) * 6.3, 0.60 * l, 0.42 * l, 0.205 * l])
  }
  // Fine blades where one walks by, a few broad ones farther on.
  const nearby = ([x, , z]) => hypot(x - spots.camp.x, z - spots.camp.z) < (phone ? 35 : 60)
  many(scene, tuft(phone ? 6 : 10, 0.17, 0.34, 0.0075, 0.75, 1), plain, grass.filter(nearby), { name: 'grass' })
  // In three parts, so that what lies behind you costs nothing.
  const broad = tuft(5, 0.2, 0.34, 0.021, 0.8, 4, true), far = grass.filter((q) => !nearby(q))
  for (const [from, to] of [[-1e3, -60], [-60, 120], [120, 1e3]]) {
    const part = far.filter(([, , z]) => z >= from && z < to)
    if (part.length) many(scene, broad, plain, part, { name: 'far grass' })
  }
  // Bare shrubs in dense hedges, reddish, on the bank and up the slope. Each is three painted
  // pictures; those nearest to the camp also have real twigs.
  const bushes = []
  for (let i = 0; bushes.length < 430 * (phone ? 0.6 : 1) && i < 12000; i++) {
    const x = -215 + chance(i, 1, 52) * 500, z = -250 + chance(i, 2, 52) * 700, d = -offshore(x, z)
    if (d < 1.2 || d > 45 || noise(x / 30, z / 30, 53) < 0.12 + d * 0.006) continue
    const way = wayAt(x, z)
    if ((way && way.d < 4) || hypot((x - spots.camp.x) * 0.6, z - spots.camp.z) < 14) continue
    const l = 0.8 + chance(i, 3, 52) * 0.4
    bushes.push([x, ground.height(x, z) - 0.08, z, 0.75 + chance(i, 4, 52) * 0.75, chance(i, 5, 52) * 6.3, l, l, l * 1.02, 0.85 + chance(i, 6, 52) * 0.3])
  }
  const twigs = airy(new T.MeshLambertMaterial({ map: bushPicture(), alphaTest: 0.22, alphaToCoverage: true, side: T.DoubleSide }), (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;')
  }, 'plant')
  many(scene, crossed(3, 3.1, 1.75, [0.005, 0.005, 0.995, 0.995]), twigs, bushes, { name: 'shrubs', shadow: !phone })
  const real = [...bushes].sort((a, b) => hypot(a[0] - spots.camp.x, a[2] - spots.camp.z) - hypot(b[0] - spots.camp.x, b[2] - spots.camp.z)).slice(0, phone ? 0 : 8), branches = real.length && many(scene, shrub(3), plain, real.map(([x, y, z, s_, t, l]) => [x, y, z, s_ * 1.35, t, 0.3 * l, 0.165 * l, 0.115 * l]), { name: 'twigs' })
  // Dark stones frozen into the edge.
  const rocks = [], stone = (fine) => {
    const rock = new T.IcosahedronGeometry(1, fine), v = new T.Vector3(), spot = rock.attributes.position
    for (let i = 0; i < spot.count; i++) {
      v.fromBufferAttribute(spot, i)
      v.multiplyScalar(1 + 0.3 * noise(v.x * 1.7 + 9, v.y * 1.9 + v.z * 1.3, 5))
      spot.setXYZ(i, v.x, v.y * 0.62, v.z)
    }
    rock.computeVertexNormals()
    rock.setAttribute('color', new T.Float32BufferAttribute(Array.from({ length: spot.count }, (_, i) => (spot.getY(i) > 0.34 ? [3.6, 4.1, 4.8] : [1, 1, 1])).flat(), 3))
    return rock
  }
  for (let i = 0; rocks.length < 150 * less && i < 20000; i++) {
    const x = -215 + chance(i, 1, 54) * 520, z = -250 + chance(i, 2, 54) * 710, d = -offshore(x, z)
    if (d < -1.6 || d > 5 || noise(x / 21, z / 21, 55) < 0.05 || hypot(x - spots.camp.x, z - spots.camp.z) < 22) continue
    const l = 0.7 + chance(i, 3, 54) * 0.6, s = 0.12 + chance(i, 4, 54) ** 3 * 0.55
    rocks.push([x, max(-0.02, ground.height(x, z)) + s * 0.08, z, s, chance(i, 5, 54) * 6, 0.17 * l, 0.145 * l, 0.13 * l])
  }
  many(scene, stone(1), solid, rocks.filter((q) => q[3] > 0.22), { name: 'stones' })
  many(scene, stone(0), solid, rocks.filter((q) => q[3] <= 0.22), { name: 'small stones' })

  // Reeds: single blades where one skates past, painted stands on the far island.
  const { reeds } = spots, stalks = []
  for (let i = 0; i < 520 * (phone ? 0.45 : 1); i++) {
    const a = chance(i, 1, 56) * PI * 2, r = chance(i, 2, 56) ** 0.55 * (reeds.r - 0.5) * (1 + 0.16 * sin(a * 3 + 1)), l = 0.8 + chance(i, 3, 56) * 0.4
    stalks.push([reeds.x + cos(a) * r, -0.03, reeds.z + sin(a) * r, 0.85 + chance(i, 4, 56) * 0.4, chance(i, 5, 56) * 6.3, 0.72 * l, 0.485 * l, 0.225 * l])
  }
  const fine = tuft(11, 0.2, 2.25, 0.011, 0.22, 2), simple = tuft(phone ? 6 : 9, 0.2, 2.25, 0.015, 0.22, 2, true), clump = many(scene, phone ? simple : fine, plain, stalks, { name: 'reeds', shadow: !phone })
  clump.layers.enable(layer)
  const picture = plantPicture()
  const plant = airy(new T.MeshLambertMaterial({ map: picture, alphaTest: 0.42, alphaToCoverage: true, side: T.DoubleSide }), (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;')
  }, 'plant')
  const stand = [], island = pairs(map.islands.find((q) => q[0] === 428))
  for (let i = 0; stand.length < 2300 * (phone ? 0.5 : 1) && i < 30000; i++) {
    const x = 355 + chance(i, 1, 57) * 335, z = -96 + chance(i, 2, 57) * 395
    if (!inPolygon(island, x, z) || noise(x / 26, z / 26, 58) < -0.32) continue
    const l = 0.85 + chance(i, 3, 57) * 0.35
    stand.push([x, ground.height(x, z) - 0.1, z, 0.85 + chance(i, 4, 57) * 0.5, chance(i, 5, 57) * 6.3, l * 1.06, l, l * 0.94])
  }
  // Two more small clumps in the water between the ice and the island.
  for (const [cx, cz, r] of [[352, 118, 9], [347, 214, 6], [322, -118, 7]])
    for (let i = 0; i < 26; i++) {
      const a = chance(i, cx, 59) * PI * 2, q = chance(i, cz, 59) ** 0.5 * r
      stand.push([cx + cos(a) * q, -0.1, cz + sin(a) * q, 0.8 + chance(i, 7, 59) * 0.4, chance(i, 8, 59) * 6.3, 1.1, 1, 0.9])
    }
  many(scene, crossed(2, 4.2, 2.5, [0.52, 0.01, 0.995, 0.97]), plant, stand, { name: 'island' }).layers[phone ? 'disable' : 'enable'](layer)
  // Pines of the reserve.
  const pines = [], total = phone ? 600 : 1900
  for (const ring of map.woods.map(pairs)) {
    const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]), x0 = min(...xs), z0 = min(...zs), w = max(...xs) - x0, h = max(...zs) - z0
    const near = hypot(x0 + w / 2 - 370, z0 + h / 2 + 600) < 120, step = near ? (phone ? 5.6 : 4) : phone ? 13 : 7.5
    for (let i = 0; i < w / step; i++)
      for (let j = 0; j < h / step; j++) {
        const k = i * 977 + j, x = x0 + (i + chance(k, 1, x0)) * step, z = z0 + (j + chance(k, 2, x0)) * step
        if (pines.length >= total || !inPolygon(ring, x, z)) continue
        const l = 0.8 + chance(k, 3, 60) * 0.45, way = wayAt(x, z)
        if (way && way.d < way.way.half + 5) continue
        pines.push([x, ground.height(x, z) - 0.15, z, 0.78 + chance(k, 4, 60) * 0.5, chance(k, 5, 60) * 6.3, l * 1.05, l, l * 0.92])
      }
  }
  many(scene, crossed(2, 5.2, 7, [0.01, 0.01, 0.49, 0.98]), plant, pines, { name: 'pines' })

  roadAndPoles(scene, ground, solid, phone)
  village(scene, ground, solid, phone)
  safeLine(scene, solid, layer)
  // Bushes, larger stones and the reeds in the ice are in the way. Sorted into squares of 8 m.
  const squares = new Map(), put = (x, z, r, top) => {
    const key = floor(x / 8) + ',' + floor(z / 8)
    if (!squares.has(key)) squares.set(key, [])
    squares.get(key).push([x, z, r, top])
  }
  for (const [x, y, z, s] of bushes) if (offshore(x, z) > -14) put(x, z, 0.62 * s, y + 1.5)
  for (const [x, y, z, s] of rocks) if (s > 0.24) put(x, z, s * 0.85, y + s)
  return {
    solid(x, z, y, r, visit) {
      const i = floor(x / 8), j = floor(z / 8), touch = (cx, cz, wide) => {
        const dx = x - cx, dz = z - cz, d = hypot(dx, dz), gap = wide + r
        if (d < gap) visit(dx / (d || 1), dz / (d || 1), gap - d)
      }
      for (let a = i - 1; a < i + 2; a++) for (let b = j - 1; b < j + 2; b++)
        for (const [cx, cz, wide, top] of squares.get(a + ',' + b) ?? []) if (y < top) touch(cx, cz, wide)
      touch(reeds.x, reeds.z, reeds.r + 0.3)
    },
    // Only one of the two shapes is in the scene when it is given back.
    dispose() {
      fine.dispose()
      simple.dispose()
    },
    update(eye) {
      if (!phone) clump.geometry = hypot(eye.x - reeds.x, eye.z - reeds.z) < 38 ? fine : simple
      if (branches) branches.visible = hypot(eye.x - spots.camp.x, eye.z - spots.camp.z) < 70
    },
  }
}

function roadAndPoles(scene, ground, solid, phone) {
  const asphalt = painted(256, 512, (g) => {
    g.fillStyle = '#4d4f52'
    g.fillRect(0, 0, 256, 512)
    for (let i = 0; i < 5000; i++) {
      const l = chance(i, 1, 61) * 255
      g.fillStyle = `rgba(${l},${l},${l},.09)`
      g.fillRect(chance(i, 2, 61) * 256, chance(i, 3, 61) * 512, 2, 3)
    }
    // Wheels keep two bands on each side dark and wet.
    for (const x of [62, 100, 156, 194]) {
      const w = g.createLinearGradient(x - 16, 0, x + 16, 0)
      w.addColorStop(0, 'rgba(38,41,46,0)')
      w.addColorStop(0.5, 'rgba(38,41,46,.6)')
      w.addColorStop(1, 'rgba(38,41,46,0)')
      g.fillStyle = w
      g.fillRect(x - 16, 0, 32, 512)
    }
    g.fillStyle = 'rgba(232,234,236,.85)'
    g.fillRect(126.5, 30, 3.6, 220)
    g.fillRect(34, 0, 3.4, 512)
    g.fillRect(219, 0, 3.4, 512)
    // Old snow that the plough left at the rims.
    for (let i = 0; i < 900; i++) {
      const s = i % 2 ? 1 : 0, x = s ? 256 - chance(i, 4, 61) ** 2 * 34 : chance(i, 4, 61) ** 2 * 34
      g.fillStyle = `rgba(222,228,235,${0.35 + chance(i, 5, 61) * 0.5})`
      g.beginPath()
      g.ellipse(x, chance(i, 6, 61) * 512, 4 + chance(i, 7, 61) * 7, 6 + chance(i, 8, 61) * 16, 0, 0, 7)
      g.fill()
    }
  })
  const road = airy(new T.MeshLambertMaterial({ map: asphalt, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), undefined, 'road')
  const p = [], n = [], uv = [], index = [], poles = [], wires = []
  for (const way of ground.lanes.filter((q) => q.paved)) {
    const { line, level } = way
    line.forEach(([x, z], i) => {
      const a = line[max(0, i - 1)], b = line[min(line.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, sx = -(b[1] - a[1]) / l, sz = (b[0] - a[0]) / l, base = p.length / 3
      for (const s of [-1, 1]) {
        p.push(x + sx * s * 4.6, level[i] + 0.05, z + sz * s * 4.6)
        n.push(0, 1, 0)
        uv.push(s < 0 ? 0 : 1, (i * 5) / 12)
      }
      if (i + 1 < line.length) index.push(base, base + 1, base + 2, base + 1, base + 3, base + 2)
    })
    if (way !== ground.lanes[0]) continue
    // Concrete poles on the lake side, with three wires.
    const row = resample(line, 42, 0)
    let before = null
    row.forEach(([x, z], i) => {
      const q = row[min(row.length - 1, i + 1)], o = row[max(0, i - 1)], l = hypot(q[0] - o[0], q[1] - o[1]) || 1, px = x + (-(q[1] - o[1]) / l) * -10.5, pz = z + ((q[0] - o[0]) / l) * -10.5
      const y = ground.height(px, pz), turn = atan2(q[0] - o[0], q[1] - o[1])
      poles.push([px, y - 0.3, pz, 1, turn, 0.5, 0.5, 0.49, 1, (chance(i, 1, 62) - 0.5) * 0.03])
      const tops = [-0.75, 0, 0.75].map((s) => [px + cos(turn) * s, y + 8.3 + (s ? 0 : 0.45), pz - sin(turn) * s])
      if (before) tops.forEach((t, k) => {
        for (let c = 0; c < 5; c++) for (const e of [c, c + 1]) {
          const f = e / 5
          wires.push(...[0, 1, 2].map((d) => before[k][d] + (t[d] - before[k][d]) * f - (d === 1 ? 4 * f * (1 - f) * 0.7 : 0)))
        }
      })
      before = tops
    })
  }
  const ribbon = new T.Mesh(shape(p, n, null, index, uv), road)
  ribbon.name = 'road'
  scene.add(ribbon)
  const post = merge([[new T.CylinderGeometry(0.1, 0.17, 9, phone ? 4 : 7).translate(0, 4.5, 0)], [new T.BoxGeometry(1.7, 0.1, 0.1).translate(0, 8.35, 0)], ...(phone ? [] : [-0.75, 0.75]).map((x) => [new T.CylinderGeometry(0.03, 0.05, 0.22, 5).translate(x, 8.5, 0)])])
  many(scene, post, solid, poles, { name: 'poles' })
  const lines = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(wires, 3)), new T.LineBasicMaterial({ color: 0x3a3d42, transparent: true, opacity: 0.28 }))
  if (!phone) scene.add(lines)
  else lines.geometry.dispose()
  // The lattice masts of the line a kilometre to the west.
  const lattice = []
  const beam = (x0, y0, z0, x1, y1, z1, r) => {
    const a = new T.Vector3(x0, y0, z0), b = new T.Vector3(x1, y1, z1)
    lattice.push([new T.CylinderGeometry(r, r, a.distanceTo(b), 3, 1, true).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize())).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)])
  }
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) beam(x * 2, 0, z * 2, x * 0.35, 21, z * 0.35, 0.07)
  for (let k = 0; k < 6; k++) {
    const y = k * 3.5, w = 2 - (1.65 * y) / 21, w1 = 2 - (1.65 * (y + 3.5)) / 21
    for (const s of [-1, 1]) {
      beam(-w, y, s * w, w1, y + 3.5, s * w1, 0.04)
      beam(s * w, y, -w, s * w1, y + 3.5, w1, 0.04)
    }
  }
  for (const y of [15, 18, 21]) beam(-3.2, y, 0, 3.2, y, 0, 0.06)
  const masts = pairs(ground.map.masts).map(([x, z]) => [x, ground.height(x, z), z, 1, 0.6, 0.42, 0.44, 0.46])
  many(scene, merge(lattice), solid, masts, { name: 'masts' })
}
// Shapes with one colour each as one shape. list: [geometry, r, g, b]
export function merge(list) {
  const p = [], n = [], c = [], index = []
  for (const [g, r = 1, green = 1, b = 1] of list) {
    const base = p.length / 3, { position, normal } = g.attributes
    p.push(...position.array)
    n.push(...normal.array)
    for (let i = 0; i < position.count; i++) c.push(r, green, b)
    if (g.index) for (const i of g.index.array) index.push(base + i)
    else for (let i = 0; i < position.count; i++) index.push(base + i)
    g.dispose()
  }
  return shape(p, n, c, index)
}

// Tsovazard and Norashen: low houses with snow on their roofs, seen from half a kilometre.
function village(scene, ground, material, phone) {
  const p = [], n = [], c = [], index = [], { houses } = ground.map
  const face = (a, b, d, e, colour) => {
    const base = p.length / 3, u = new T.Vector3(...b).sub(new T.Vector3(...a)), v = new T.Vector3(...d).sub(new T.Vector3(...a)), q = u.cross(v).normalize()
    for (const k of e ? [a, b, d, e] : [a, b, d]) {
      p.push(...k)
      n.push(q.x, q.y, q.z)
      c.push(...colour)
    }
    index.push(base, base + 1, base + 2)
    if (e) index.push(base, base + 2, base + 3)
  }
  houses.forEach(([x, z, w, d, turn], i) => {
    if (w < 4 || d < 3 || (phone && hypot(x, z) > 1500 && w < 14)) return
    const big = w > 26, h = big ? 5.5 : 2.9 + chance(i, 1, 63) * 1.6, rise = min(w, d) * (big ? 0.24 : 0.3), y = ground.height(x, z) - 0.4, a = turn / 100, co = cos(a), si = sin(a), l = 0.85 + chance(i, 2, 63) * 0.3
    const at = (u, v, t) => [x + u * co + v * si, y + t, z - u * si + v * co]
    const [long, wide] = w > d ? [w / 2, d / 2] : [w / 2, d / 2]
    const wall = [[0.50, 0.42, 0.37], [0.56, 0.53, 0.49], [0.45, 0.34, 0.29], [0.62, 0.59, 0.52]][i % 4].map((q) => q * l), roof = big || chance(i, 3, 63) < 0.22 ? [0.30, 0.38, 0.46] : [0.84, 0.88, 0.93]
    const A = at(-long, -wide, 0), B = at(long, -wide, 0), C = at(long, wide, 0), D = at(-long, wide, 0), up = (q) => [q[0], q[1] + h + 0.4, q[2]]
    const [a1, b1, c1, d1] = [A, B, C, D].map(up)
    face(B, A, a1, b1, wall)
    face(C, B, b1, c1, wall)
    face(D, C, c1, d1, wall)
    face(A, D, d1, a1, wall)
    const o = 0.35, r0 = at(-long - o, 0, h + 0.4 + rise), r1 = at(long + o, 0, h + 0.4 + rise)
    const e0 = at(-long - o, -wide - o, h + 0.25), e1 = at(long + o, -wide - o, h + 0.25), e2 = at(long + o, wide + o, h + 0.25), e3 = at(-long - o, wide + o, h + 0.25)
    face(e1, e0, r0, r1, roof)
    face(e3, e2, r1, r0, roof)
    face(d1, a1, at(-long, 0, h + 0.4 + rise), null, wall)
    face(b1, c1, at(long, 0, h + 0.4 + rise), null, wall)
  })
  const m = new T.Mesh(shape(p, n, c, index), material)
  m.name = 'village'
  scene.add(m)
}

// The tested ice ends here: small orange cones, and now and then a thin red pole.
function safeLine(scene, solid, layer) {
  const line = resample(markers, 13, 2), cones = [], sticks = []
  line.forEach(([x, z], i) => {
    if (i % 5 === 2) sticks.push([x, 0, z, 1, i, 0.62, 0.035, 0.03, 1, (chance(i, 1, 64) - 0.5) * 0.14])
    else cones.push([x, 0, z, 1, i, 1, 0.24, 0.03])
  })
  const cone = merge([[new T.CylinderGeometry(0.03, 0.13, 0.34, 10).translate(0, 0.2, 0)], [new T.BoxGeometry(0.32, 0.03, 0.32).translate(0, 0.015, 0)]])
  many(scene, cone, solid, cones, { name: 'cones' }).layers.enable(layer)
  many(scene, merge([[new T.CylinderGeometry(0.014, 0.017, 1.75, 6).translate(0, 0.86, 0)], [new T.CylinderGeometry(0.06, 0.1, 0.06, 7).translate(0, 0.02, 0), 1.4, 20, 24]]), solid, sticks, { name: 'sticks' }).layers.enable(layer)
}

import * as T from 'three'
import { memory } from './westHill.js'
import { mesh, paint, tree, vegetation, PI, TAU, scene, std } from './engine.js'
import { floorY as base, gon, memorialStone, onWall, towns, wall } from './sighthillsMemorialPlan.js'
import { stoneMesh } from './sighthillsStone.js'
import { joined, painted } from './sighthillsParts.js'

const flower = new T.Group()
let placed = false
export const canLay = (p) => !placed && Math.hypot(p.x - memory.origin.x, p.z - memory.origin.z) < 4.15
export function layFlower(p) {
  if (!canLay(p)) return
  const a = Math.atan2(p.z - memory.origin.z, p.x - memory.origin.x)
  flower.visible = true
  placed = true
  flower.rotation.y = -a
}
const time = { value: 0 }
export function memorialTime(t) {
  time.value = t
}
// Several independently twisting tongues, rooted inside the bronze cup, in one
// draw call. Each carries its seed, height and width.
export function fire(y = base + 0.3, z = 0) {
  const pos = [],
    tongue = [],
    index = [],
    across = 10,
    up = 11
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 7,
      last = i === 7,
      x = last ? 0 : 0.2 * Math.cos(a),
      z = last ? 0 : 0.2 * Math.sin(a),
      first = pos.length / 3
    for (let k = 0; k <= up; k++)
      for (let j = 0; j <= across; j++) {
        const h = k / up,
          r = 0.266 + (0.02 - 0.266) * h,
          b = (j * TAU) / across
        pos.push(r * Math.sin(b), 1.027 * h, r * Math.cos(b))
        tongue.push(a, last ? 1.27 : 0.65 + 0.38 * Math.sin(3.7 * i), last ? 1 : 0.62, x, z)
        if (j && k) {
          const p = first + k * (across + 1) + j
          index.push(p - across - 2, p - across - 1, p, p - across - 2, p, p - 1)
        }
      }
  }
  const g = new T.BufferGeometry(),
    pack = new T.InterleavedBuffer(new Float32Array(tongue), 5)
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('tongue', new T.InterleavedBufferAttribute(pack, 3, 0))
  g.setAttribute('place', new T.InterleavedBufferAttribute(pack, 2, 3))
  g.setIndex(index)
  g.boundingSphere = new T.Sphere(new T.Vector3(0, 0.6, 0), 1.6)
  const m = new T.ShaderMaterial({
    uniforms: { time },
    vertexShader: `attribute vec3 tongue; attribute vec2 place; varying float h; uniform float time;
    void main(){
      float seed=tongue.x;
      vec3 p=position;h=p.y;
      float a=time*7.+seed*3.618-6.*h;
      p.xz*=tongue.z*(.88+.16*sin(a*2.5));
      p.x+=.178*h*sin(a)+h*h*.12*sin(3.*time);
      p.z+=.135*h*cos(a*.83);
      p.y*=tongue.y*(.87+.13*sin(time*9.+seed*8.)+.11*cos(a));
      p.xz+=place;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
    fragmentShader: `varying float h;
     void main(){gl_FragColor=vec4(1.,.21+.734*pow(1.-h,2.),.049+.36*pow(1.-h,6.),.96-.68*h);}`,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
  })
  mesh(g, m, 0, y, z, false).name = 'Eternal flame'
}

// A scene light here changed the entire city's shaders whenever the
// memorial tile entered view, even from the far bank. Apply the flame
// to the receiving surfaces in its 4 m radius using the same attenuation.
let lit
function firelit() {
  if (lit) return lit
  lit = std(0xffffff, { vertexColors: true, roughness: 0.78 })
  lit.customProgramCacheKey = () => 'firelit'
  lit.onBeforeCompile = (shader) => {
    shader.uniforms.flamePosition = {
      value: new T.Vector3(memory.origin.x, base + 1, memory.origin.z),
    }
    shader.uniforms.flameRadiance = { value: new T.Color(0xff8335).multiplyScalar(5) }
    const marker = '#include <lights_fragment_begin>'
    shader.fragmentShader =
      'uniform vec3 flamePosition, flameRadiance;\n' +
      shader.fragmentShader.replace(
        marker,
        marker +
          `
      {
        vec3 flameDelta = (viewMatrix * vec4(flamePosition, 1.)).xyz - geometryPosition;
        directLight.direction = normalize(flameDelta);
        directLight.color = flameRadiance * getDistanceAttenuation(length(flameDelta), 4., 2.);
        directLight.visible = true;
        RE_Direct(directLight, geometryPosition, geometryNormal, geometryViewDir,
                  geometryClearcoatNormal, material, reflectedLight);
      }`,
      )
  }
  return lit
}
// Seen from the air the fire burns in the middle of a wide ribbed bronze bowl.
// Its rim is a stone ring, and people lean their flowers against it.
export const bowl = [1.78, 1.52]
function basin() {
  const v = (r, y) => new T.Vector2(r, y),
    [outer, rim] = bowl
  const parts = [
    painted(new T.LatheGeometry([v(outer + 0.1, 0), v(outer + 0.1, 0.08), v(outer, 0.1), v(outer, 0.52), v(rim, 0.54), v(rim, 0.5)], 48), 0x77726c),
    painted(new T.LatheGeometry([v(rim, 0.5), v(0.42, 0.26), v(0.4, 0.31), v(0.3, 0.31), v(0.27, 0.2), v(0, 0.2)], 48), 0x40352a),
  ]
  // Ribs run down to the fire.
  for (let i = 0; i < 40; i++) {
    const rib = new T.BoxGeometry(1.1, 0.035, 0.035)
    rib.rotateZ(0.215).translate(0.97, 0.405, 0).rotateY((i * TAU) / 40)
    parts.push(painted(rib, 0x5c4b38))
  }
  const g = joined(parts)
  mesh(g, firelit(), 0, base, 0, true).name = 'Bowl of the flame'
}
// Carnations, roses and tulips: a head of ten faces and a stem. All in one mesh.
function bloom(parts, x, y, z, turn, lean, tint, size) {
  const head = new T.IcosahedronGeometry(size, 0)
  head.scale(1, 0.72, 1)
  const stem = new T.BoxGeometry(0.42, 0.011, 0.011, 1, 1, 1)
  stem.translate(0.22, 0, 0)
  const leaf = new T.BoxGeometry(0.16, 0.004, 0.034)
  leaf.rotateY(0.5).translate(0.24, 0.004, 0.03)
  for (const [g, t] of [[head, tint], [stem, 0x3f5226], [leaf, 0x4b612c]])
    parts.push(painted(g.rotateZ(lean).rotateY(turn).translate(x, y, z), t))
}
function petals() {
  let seed = 207
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const parts = [],
    tints = [0xb01f28, 0xf4efe6, 0xc42a30, 0xf7e9d6, 0x8f1220, 0xe6b8b4, 0xe7c04a]
  for (let j = 0; j < 330; j++) {
    const a = j * 2.39996,
      out = rand(),
      r = bowl[0] + 0.08 + 0.42 * out,
      y = 0.5 - 0.42 * out + 0.07 * rand()
    // Heads lie on the rim, stems point outwards and down.
    bloom(parts, r * Math.cos(a), y, r * Math.sin(a), -a + (rand() - 0.5) * 0.9, -0.55 - 0.3 * rand(), tints[Math.floor(rand() * 5 + (j % 3 ? 0 : 2)) % 7], 0.045 + 0.02 * rand())
  }
  mesh(joined(parts), firelit(), 0, base, 0, true).name = 'Flowers'
  flower.visible = false
  const one = []
  bloom(one, 1.98, 0.6, 0, 0, -0.5, 0xfaf5e6, 0.07)
  mesh(joined(one), firelit(), 0, base, 0, true, flower)
  scene.add(flower)
}
// Names of towns cut into the top row of the wall, a cross or a round flower
// between them. Eight lengths of the wall share one picture.
function names() {
  const rows = 8,
    metres = 12.5,
    w = 2048,
    h = 64,
    k = w / metres
  const map = paint(w, h * rows, (g) => {
    g.clearRect(0, 0, w, h * rows)
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = '500 44px "Noto Sans Armenian", sans-serif'
    // Cut letters: shadow on the upper left edge, light on the lower right one.
    const cut = (draw) => {
      for (const [dx, dy, tint] of [[1.6, 1.8, 'rgba(214,218,218,.55)'], [-0.8, -0.9, 'rgba(18,20,22,.55)'], [0, 0, 'rgba(52,55,57,.95)']]) {
        g.save()
        g.translate(dx, dy)
        g.fillStyle = g.strokeStyle = tint
        draw()
        g.restore()
      }
    }
    let at = 0
    for (let row = 0; row < rows; row++)
      for (let x = 0.55; x < metres - 0.6; ) {
        const word = towns[at++ % towns.length],
          y = h * (row + 0.5),
          wide = 0.27 * word.length + 0.1
        if (x + wide > metres - 0.5) break
        cut(() => {
          g.save()
          g.translate((x + wide / 2) * k, y)
          g.scale((wide * k) / Math.max(1, g.measureText(word).width), 1)
          g.fillText(word, 0, 2)
          g.restore()
        })
        const m = (x + wide + 0.42) * k
        cut(() => {
          g.lineWidth = 4.2
          g.beginPath()
          if (at % 2) {
            // A cross with widening arms.
            for (let i = 0; i < 4; i++) {
              const a = (i * PI) / 2
              g.moveTo(m, y)
              g.lineTo(m + 15 * Math.cos(a - 0.3), y + 15 * Math.sin(a - 0.3))
              g.lineTo(m + 15 * Math.cos(a + 0.3), y + 15 * Math.sin(a + 0.3))
            }
            g.fill()
          } else {
            // Six petals in a ring.
            for (let i = 0; i < 6; i++) {
              g.moveTo(m, y)
              g.lineTo(m + 12 * Math.cos((i * PI) / 3), y + 12 * Math.sin((i * PI) / 3))
            }
            g.stroke()
          }
        })
        x += wide + 0.86
      }
  })
  const g = new T.BufferGeometry(),
    pos = [],
    uv = [],
    out = wall.thick / 2 + 0.015
  for (let i = 0; i < rows; i++) {
    const [a, b] = [i, i + 1].map((n) => onWall(-50 + n * metres, out)),
      lo = wall.high - 0.62,
      hi = lo + (metres * h) / w,
      v = 1 - (i + 1) / rows,
      t = 1 - i / rows
    for (const [p, y, u, q] of [[a, lo, 0, v], [b, lo, 1, v], [b, hi, 1, t], [a, lo, 0, v], [b, hi, 1, t], [a, hi, 0, t]]) {
      pos.push(p[0], y, p[1])
      uv.push(u, q)
    }
  }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  const m = std(0xffffff, { map, transparent: true, roughness: 0.95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 })
  const o = mesh(g, m, 0, 0, 0, false)
  o.name = 'Names of the towns'
  o.userData.range = 130
}
// Trees stand behind the wall and along the south walk, the plaza is open.
function planting() {
  for (const [x, z, h, kind] of [
    ...[-126, -112, -99, -84, -70, -52].map((x, i) => [x, -25.5 - (i % 3), 11.5 + (i % 2) * 2.4, 2]),
    [-119, 22.6, 6.4, 9], [-108, 23.4, 7.8, 9], [-97, 23.2, 6.9, 9], [-86, 24.6, 7.4, 9], [-76, 24.4, 6.2, 9],
    [-140, 23.6, 8.4, 9], [-131, -24.4, 7.2, 3],
    [31, 14, 7.5, 6], [33, -14, 6.8, 9],
  ]) {
    const p = memory.world(x, z)
    tree(x, -0.05, z, h, kind, x * 1.7, false)
    vegetation.at(-1).userData.site = p
  }
}
export function remembrance() {
  stoneMesh(memorialStone(), 'Memorial stone')
  names()
  basin()
  fire()
  petals()
  planting()
}
// The institute is set into the slope with a circular open-air court. Its
// walls are the same grey stone as the memorial.
export function institute(f, outline) {
  outline(2.62, 0x8d8b87, (e, w) => {
    e.panel(0, -1.2, 2.3, 0.03, w, 0x85847f, 34)
    e.panel(0, 2.26, 2.616, 0.055, w, 0x9d9a94, 37)
    for (let j = 0; j < Math.floor(w / 2.37); j++)
      e.box(0x5f5e5b, 2.37 * j - w / 2 + 0.17, 1.12, 0.068, 0.031, 2.25, 0.092)
  })
  f.box(0x70735a, -1, 2.862, -6.3, 85, 0.27, 9.76)
  f.box(0x6d6b68, 0, 1.03, 21.816, 11, 2.19, 1.47)
  for (let j = -3; j <= 3; j++) {
    f.panel(j * 1.437, 0, 2.142, 22.581, 1.366, 0x2d3033, 51)
    f.box(0x2f2e2e, j * 1.437 + 0.698, 1.172, 22.63, 0.07, 2.355, 0.107)
  }
  f.box(0xa9a6a1, 0, 2.497, 21.239, 13.63, 0.375, 4.3)
  for (let k = 0; k < 32; k++) {
    const a = ((k + 0.5) * PI) / 32,
      r = 19.9
    const e = f.shift(-1.75 + r * Math.cos(a), 1.89 + r * Math.sin(a), a - PI / 2)
    e.box(0xa9a6a1, 0, 3.02, -0.378, 1.984, 0.69, 1.382)
  }
}

// Draws the pavements' things: one batch for all solid shapes, one for the
// glass of the bus shelters and one for the wires. Nothing here belongs to a
// tile, the lists are filled anew when the player has walked a few metres.
import * as T from 'three'
import { paint } from './engine.js'
import { evening } from './squareShow.js'
import { winter } from './season.js'
import { allShapes, shelterGlass, cells, sheet } from './streetFurnitureShapes.js'
import { drawn, poseOf, touched } from './breaking.js'

// How far each thing is drawn, in metres. Lamps change to a plain shape first.
const lamps = new Set(['avenue', 'double', 'trolley', 'single', 'classic', 'crown', 'globe', 'disc', 'wood', 'concrete'])
export const plainFrom = 82
const reach = {
  avenue: 330, double: 330, trolley: 330, crown: 330, single: 280, classic: 230, wood: 260, concrete: 260, globe: 170, disc: 190,
  shelter: 170, board0: 300, board1: 300, board2: 300, board3: 300, press: 170, flowerKiosk: 170, coffee: 120, parasol: 120, container: 100, bed: 95,
  poster0: 115, poster1: 115, poster2: 115, poster3: 115, posterOld0: 115, posterOld1: 115,
  crossingSign: 95, mainSign: 95, nostopSign: 90, parkingSign: 90, speedSign: 100, stopPole: 100, signal: 130, barrier: 210,
}
export const reachOf = (kind) => reach[kind] ?? 72
export const isLamp = (kind) => lamps.has(kind)
const most = 1500,
  wireReach = 175,
  mostWires = 14000

export function streetFurniture(scene) {
  const shapes = allShapes()
  let corners = 0,
    index = 0
  for (const g of shapes.values()) {
    corners += g.attributes.position.count
    index += g.index.count
  }
  const batch = new T.BatchedMesh(most, corners, index, solidMaterial())
  const ids = new Map()
  for (const [name, g] of shapes) ids.set(name, batch.addGeometry(g))
  for (let k = 0; k < most; k++) batch.setVisibleAt(batch.addInstance(0), false)
  // The order does not matter for solid things, and sorting costs time.
  batch.sortObjects = false
  batch.frustumCulled = false
  batch.castShadow = batch.receiveShadow = true
  batch.name = 'street furniture'
  const panes = new T.InstancedMesh(
    shelterGlass(),
    new T.MeshStandardMaterial({ color: 0xa9c0c2, transparent: true, opacity: 0.24, depthWrite: false, roughness: 0.12, metalness: 0.1, side: T.DoubleSide }),
    24,
  )
  panes.frustumCulled = false
  panes.count = 0
  panes.name = 'shelter glass'
  const wires = wireLines()
  scene.add(batch, panes, wires)

  const m = new T.Matrix4(),
    p = new T.Vector3(),
    q = new T.Quaternion(),
    e = new T.Euler(0, 0, 0, 'YXZ'),
    one = new T.Vector3(1, 1, 1),
    color = new T.Color()
  let used = 0,
    last = { x: Infinity, z: Infinity, mark: 0, smooth: null, broken: 0 }
  // Light that has gone out: a negative colour tells the material, see solidMaterial().
  // For a moment after the hit it flickers.
  function shade(t, n) {
    color.setHex(t.tint ?? 0xffffff)
    if (t.down && lamps.has(t.kind) && (t.down.time > 0.5 || Math.random() < 0.55)) color.multiplyScalar(-1)
    batch.setColorAt(n, color)
  }
  function moved() {
    for (const t of touched) {
      if (t.at === undefined || t.at < 0) continue
      if (t.down || t.bent) poseOf(t, m.elements)
      else m.compose(p.set(t.x, t.y, t.z), q.setFromEuler(e.set(0, t.angle, t.roll ?? 0)), one)
      batch.setMatrixAt(t.at, m)
      if (lamps.has(t.kind)) shade(t, t.at)
    }
  }
  function fill(eye, tiles, smooth) {
    const near = smooth ? 0.62 : 1,
      plain = plainFrom * near
    let n = 0,
      glass = 0,
      w = 0
    const { position, bold } = wires.geometry.attributes
    const put = (t) => {
      // Where to find it again when a car knocks it over, see moved().
      t.at = -1
      const d = Math.hypot(t.x - eye.x, t.z - eye.z)
      if (n === most || d > reachOf(t.kind) * near || t.down?.gone) return
      if (t.down || t.bent) poseOf(t, m.elements)
      else {
        p.set(t.x, t.y, t.z)
        m.compose(p, q.setFromEuler(e.set(0, t.angle, t.roll ?? 0)), one)
      }
      batch.setGeometryIdAt(n, ids.get(lamps.has(t.kind) && d > plain ? t.kind + ' far' : t.kind))
      batch.setMatrixAt(n, m)
      shade(t, n)
      if (n >= used) batch.setVisibleAt(n, true)
      t.at = n++
      if (t.kind === 'shelter' && glass < 24) panes.setMatrixAt(glass++, m)
    }
    for (const slot of tiles.values()) {
      for (const t of slot.things ?? []) if (t.split) t.split.forEach(put)
        else put(t)
      const list = slot.wires
      if (!list?.length) continue
      for (let k = 0; k < list.length && w < mostWires; k += 7) {
        if (Math.abs(list[k] - eye.x) > wireReach || Math.abs(list[k + 2] - eye.z) > wireReach) continue
        position.array.set(list.subarray(k, k + 6), w * 3)
        bold.array[w] = bold.array[w + 1] = list[k + 6]
        w += 2
      }
    }
    for (let k = n; k < used; k++) batch.setVisibleAt(k, false)
    used = n
    batch.visible = n > 0
    panes.count = glass
    panes.visible = glass > 0
    panes.instanceMatrix.needsUpdate = true
    wires.visible = w > 0
    wires.geometry.setDrawRange(0, w)
    for (const a of [position, bold]) {
      a.clearUpdateRanges()
      a.addUpdateRange(0, w * a.itemSize)
      a.needsUpdate = true
    }
  }
  // Call every frame. All of it is drawn anew only after six metres, when a tile came or
  // went, or when a car has taken a row of posts apart. What just falls is only moved.
  return (eye, tiles, smooth = false) => {
    let mark = tiles.size
    for (const key of tiles.keys()) mark = (mark * 31 + key) | 0
    if (mark === last.mark && smooth === last.smooth && drawn.mark === last.broken && Math.hypot(eye.x - last.x, eye.z - last.z) < 6) return touched.size ? moved() : undefined
    last = { x: eye.x, z: eye.z, mark, smooth, broken: drawn.mark }
    fill(eye, tiles, smooth)
  }
}

export function solidMaterial(map = picture()) {
  const material = new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.6, metalness: 0.12 })
  // Lamps and posters shine in the evening, snow lies on what looks up.
  material.onBeforeCompile = (s) => {
    s.uniforms.dusk = evening
    s.uniforms.winter = winter
    s.vertexShader =
      'attribute float glow; varying float vGlow; varying float vTop;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vGlow=vColor.r+vColor.g+vColor.b<0. ? 0. : glow; vColor=abs(vColor); vTop=normal.y;')
    s.fragmentShader =
      'uniform float dusk; uniform float winter; varying float vGlow; varying float vTop;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
           diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.79,.88),winter*.92*smoothstep(.62,.9,vTop)*(1.-vGlow));`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
           totalEmissiveRadiance+=diffuseColor.rgb*vGlow*(.1+2.3*dusk);`,
        )
  }
  material.customProgramCacheKey = () => 'street furniture'
  return material
}

// Real wires are thinner than a pixel after a few metres. A line of one pixel
// that gets paler with the distance looks the same and does not flicker.
function wireLines() {
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(mostWires * 3), 3).setUsage(T.DynamicDrawUsage))
  geometry.setAttribute('bold', new T.BufferAttribute(new Float32Array(mostWires), 1).setUsage(T.DynamicDrawUsage))
  geometry.setDrawRange(0, 0)
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { dusk: evening },
    vertexShader: `
      attribute float bold;
      varying float alpha;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        float d=length(p.xyz);
        alpha=min(.82,bold*17./max(d,1.))*(1.-smoothstep(95.,${(wireReach - 8).toFixed(1)},d));
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `
      uniform float dusk;
      varying float alpha;
      void main(){ gl_FragColor=vec4(mix(vec3(.022,.022,.024),vec3(.004,.004,.006),dusk),alpha); }`,
  })
  const lines = new T.LineSegments(geometry, material)
  lines.frustumCulled = false
  lines.name = 'street wires'
  return lines
}

// ---------------------------------------------------------------- pictures

const armenian = '"Noto Sans Armenian", "Inter Variable", sans-serif'
function text(c, words, x, y, h, color, w, weight = 700) {
  c.fillStyle = color
  c.font = `${weight} ${h}px ${armenian}`
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(words, x, y, w)
}
function ararat(c, w, h, sky, near) {
  const g = c.createLinearGradient(0, 0, 0, h)
  sky.forEach((tone, k) => g.addColorStop(k / (sky.length - 1), tone))
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  // Great Ararat with its flat snow cap, and Little Ararat to the left.
  const line = h * 0.7,
    peak = [w * 0.64, h * 0.34],
    small = [w * 0.24, h * 0.5]
  c.fillStyle = '#5c6f92'
  c.beginPath()
  c.moveTo(0, line)
  c.lineTo(small[0], small[1])
  c.lineTo(w * 0.4, line - h * 0.06)
  c.lineTo(peak[0] - w * 0.07, peak[1] + h * 0.015)
  c.quadraticCurveTo(peak[0], peak[1] - h * 0.03, peak[0] + w * 0.07, peak[1] + h * 0.02)
  c.lineTo(w, line - h * 0.03)
  c.lineTo(w, h)
  c.lineTo(0, h)
  c.fill()
  c.fillStyle = '#f7f3ee'
  c.beginPath()
  c.moveTo(peak[0] - w * 0.16, peak[1] + h * 0.14)
  c.lineTo(peak[0] - w * 0.07, peak[1] + h * 0.015)
  c.quadraticCurveTo(peak[0], peak[1] - h * 0.03, peak[0] + w * 0.07, peak[1] + h * 0.02)
  c.lineTo(peak[0] + w * 0.17, peak[1] + h * 0.13)
  for (let k = 0; k < 6; k++) c.lineTo(peak[0] + w * (0.13 - k * 0.055), peak[1] + h * (k % 2 ? 0.19 : 0.11))
  c.fill()
  c.fillStyle = near
  c.beginPath()
  c.moveTo(0, h * 0.74)
  for (let k = 0; k <= 12; k++) c.lineTo((w * k) / 12, h * (0.72 + 0.022 * Math.sin(k * 2.1)))
  c.lineTo(w, h)
  c.lineTo(0, h)
  c.fill()
}
function fruit(c, x, y, r, tone, light) {
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r)
  g.addColorStop(0, light)
  g.addColorStop(1, tone)
  c.fillStyle = g
  c.beginPath()
  c.arc(x, y, r, 0, 7)
  c.fill()
}
const pictures = {
  white(c, w, h) {
    c.fillStyle = '#fff'
    c.fillRect(0, 0, w, h)
  },
  poster0(c, w, h) {
    ararat(c, w, h, ['#e9a77a', '#f3cfa6', '#f8e6cb'], '#7d5a4b')
    text(c, 'ԵՐԵՎԱՆ', w / 2, h * 0.13, 25, '#5a2c2a', w * 0.86)
  },
  poster1(c, w, h) {
    c.fillStyle = '#efe4cf'
    c.fillRect(0, 0, w, h)
    for (const [x, y, r] of [[0.36, 0.46, 0.27], [0.67, 0.62, 0.23]]) {
      fruit(c, x * w, y * h, r * w, '#8d1826', '#d4504b')
      c.fillStyle = '#8d1826'
      c.beginPath()
      for (let k = -2; k <= 2; k++) c.lineTo(x * w + k * 6, y * h - r * w - (k % 2 ? 3 : 14))
      c.lineTo(x * w + 7, y * h - r * w + 8)
      c.lineTo(x * w - 7, y * h - r * w + 8)
      c.fill()
    }
    text(c, 'ՆՈՒՌ', w / 2, h * 0.88, 26, '#7a1d25', w * 0.8)
  },
  poster2(c, w, h) {
    c.fillStyle = '#4f87ab'
    c.fillRect(0, 0, w, h)
    for (let k = 0; k < 9; k++) {
      c.fillStyle = k % 2 ? '#e8dfcd' : '#d2c6ae'
      c.fillRect(w * (0.44 - k * 0.055), h * (0.24 + k * 0.075), w * (0.12 + k * 0.11), h * 0.08)
    }
    for (let k = 0; k < 11; k++) {
      c.fillStyle = k % 3 ? '#cf3f3a' : '#f0c14b'
      c.beginPath()
      c.ellipse(w * (0.05 + k * 0.09), h * (0.93 - 0.02 * (k % 2)), 6, 10, 0, 0, 7)
      c.fill()
    }
  },
  poster3(c, w, h) {
    c.fillStyle = '#1f6f6b'
    c.fillRect(0, 0, w, h)
    for (const [x, y, r] of [[0.33, 0.36, 0.2], [0.66, 0.42, 0.22], [0.45, 0.64, 0.22]]) {
      fruit(c, x * w, y * h, r * w, '#dc7a22', '#ffc45e')
      c.strokeStyle = '#b75d17'
      c.lineWidth = 2
      c.beginPath()
      c.arc(x * w + r * w * 0.9, y * h, r * w, 2.5, 3.8)
      c.stroke()
    }
    text(c, 'ԾԻՐԱՆ', w / 2, h * 0.89, 25, '#ffe2ad', w * 0.8)
  },
  board0(c, w, h) {
    ararat(c, w, h, ['#6fa5cc', '#b9d5e4', '#f2ead9'], '#7e8c58')
    text(c, 'ԵՐԵՎԱՆ', w * 0.24, h * 0.2, 38, '#ffffff', w * 0.42)
  },
  board1(c, w, h) {
    const tones = ['#d99a86', '#e6b59b', '#c9806c', '#e9c4a4', '#b86f60', '#dba58f']
    for (let j = 0; j < 6; j++)
      for (let k = -1; k < 8; k++) {
        c.fillStyle = tones[(j * 5 + k * 3 + 9) % 6]
        c.fillRect(k * 64 + (j % 2) * 32, j * 37, 63, 36)
      }
    c.fillStyle = '#4b2a28'
    c.fillRect(0, h * 0.36, w, h * 0.3)
    text(c, 'ՎԱՐԴԱԳՈՒՅՆ ՔԱՂԱՔ', w / 2, h * 0.515, 34, '#fbe9d8', w * 0.9)
  },
  // A carpet: borders, stepped medallions, small stars between them.
  board2(c, w, h) {
    c.fillStyle = '#7c1f26'
    c.fillRect(0, 0, w, h)
    for (const [d, tone] of [[8, '#20304f'], [18, '#d9b782'], [22, '#7c1f26']]) {
      c.fillStyle = tone
      c.fillRect(d, d, w - 2 * d, h - 2 * d)
    }
    for (let k = 0; k < 24; k++) {
      c.fillStyle = k % 2 ? '#d9b782' : '#a8433a'
      for (const y of [10, h - 16]) c.fillRect(12 + (k * (w - 24)) / 24, y, 8, 6)
    }
    for (const [k, x] of [0.19, 0.5, 0.81].entries())
      for (const [r, tone] of [[50, '#d9b782'], [44, k === 1 ? '#20304f' : '#38533f'], [30, '#d9b782'], [25, '#a8433a'], [11, '#f0dfba']]) {
        c.fillStyle = tone
        for (let j = 0; j < 6; j++) {
          const half = r * (1 - j / 6)
          c.fillRect(x * w - half, h * 0.42 - (r * (j + 1)) / 6, half * 2, (r * (j + 1)) / 3)
        }
      }
    for (const x of [0.345, 0.655])
      for (const y of [0.24, 0.6]) {
        c.fillStyle = '#e8cf9d'
        c.fillRect(x * w - 7, y * h - 2, 14, 4)
        c.fillRect(x * w - 2, y * h - 7, 4, 14)
      }
    c.fillStyle = '#20304f'
    c.fillRect(24, h * 0.72, w - 48, h * 0.16)
    text(c, 'ԵՐԵՎԱՆ', w / 2, h * 0.805, 25, '#f0dfba', w * 0.76)
  },
  board3(c, w, h) {
    const g = c.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, '#f6e7c3')
    g.addColorStop(1, '#eec987')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#6b4a2e'
    c.lineWidth = 5
    c.beginPath()
    c.moveTo(w, h * 0.1)
    c.quadraticCurveTo(w * 0.78, h * 0.12, w * 0.5, h * 0.3)
    c.stroke()
    for (const [x, y, a] of [[0.56, 0.2, 0.5], [0.66, 0.12, -0.4], [0.79, 0.27, 0.7], [0.9, 0.2, 0.2], [0.97, 0.34, 0.9]]) {
      c.fillStyle = a > 0.4 ? '#5d7f3a' : '#7b9a45'
      c.beginPath()
      c.ellipse(x * w, y * h, 21, 11, a, 0, 7)
      c.fill()
    }
    for (const [x, y, r] of [[0.61, 0.47, 0.085], [0.77, 0.55, 0.095], [0.92, 0.5, 0.08]]) fruit(c, x * w, y * h, r * w, '#dc7a22', '#ffc45e')
    text(c, 'ԾԻՐԱՆ', w * 0.27, h * 0.52, 50, '#a8481c', w * 0.44)
  },
  coffee(c, w, h) {
    c.fillStyle = '#a92a28'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#5b2a1d'
    c.fillRect(14, 46, w - 28, 116)
    c.fillStyle = '#f3ede2'
    c.beginPath()
    c.moveTo(42, 78)
    c.lineTo(86, 78)
    c.lineTo(80, 136)
    c.lineTo(48, 136)
    c.fill()
    c.strokeStyle = '#d8c7ae'
    c.lineWidth = 4
    for (const x of [54, 64, 74]) {
      c.beginPath()
      c.moveTo(x, 70)
      c.quadraticCurveTo(x + 6, 62, x, 54)
      c.stroke()
    }
    text(c, 'ՍՈՒՐՃ', w / 2, 24, 24, '#fff4e0', w * 0.86)
    c.fillStyle = '#22201f'
    c.fillRect(34, 178, 60, 44)
    c.fillStyle = '#8fd0c2'
    c.fillRect(100, 180, 16, 10)
  },
  // The print on the machine: a white cup on brown, beans below it.
  cup(c, w, h) {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#6e3526')
    g.addColorStop(1, '#3a1c15')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#f1e9dc'
    c.beginPath()
    c.moveTo(38, 62)
    c.lineTo(90, 62)
    c.quadraticCurveTo(88, 104, 64, 104)
    c.quadraticCurveTo(40, 104, 38, 62)
    c.fill()
    c.fillRect(34, 109, 60, 5)
    c.strokeStyle = '#f1e9dc'
    c.lineWidth = 5
    c.beginPath()
    c.arc(91, 76, 10, -1.3, 1.6)
    c.stroke()
    c.lineWidth = 3
    for (const x of [54, 66, 78]) {
      c.beginPath()
      c.moveTo(x, 54)
      c.bezierCurveTo(x - 7, 45, x + 7, 38, x, 28)
      c.stroke()
    }
    for (let k = 0; k < 26; k++) {
      const x = 8 + ((k * 47) % 112),
        y = 132 + ((k * 29) % 42)
      c.save()
      c.translate(x, y)
      c.rotate(k * 1.9)
      c.fillStyle = k % 3 ? '#8d5434' : '#a5673f'
      c.beginPath()
      c.ellipse(0, 0, 8, 5, 0, 0, 7)
      c.fill()
      c.fillStyle = '#4a2417'
      c.fillRect(-7, -0.8, 14, 1.6)
      c.restore()
    }
  },
  // Paper notes that somebody glued on and tore off again. Nothing to read.
  notes(c, w, h) {
    c.fillStyle = '#dcddd9'
    c.fillRect(0, 0, w, h)
    for (const [x, y, a, b, tilt, tone] of [[6, 8, 40, 54, -0.05, '#f1efe6'], [50, 4, 38, 46, 0.06, '#ece3b8'], [12, 66, 46, 56, 0.04, '#e9ebec'], [58, 58, 32, 40, -0.08, '#f4f2ea']]) {
      c.save()
      c.translate(x, y)
      c.rotate(tilt)
      c.fillStyle = tone
      c.fillRect(0, 0, a, b)
      c.fillStyle = '#7e8288'
      for (let k = 0; k < b / 7 - 2; k++) c.fillRect(4, 6 + k * 7, (a - 8) * (0.55 + 0.4 * ((k * 0.37) % 1)), 2)
      c.restore()
    }
    c.fillStyle = '#dcddd9'
    c.beginPath()
    for (const [x, y] of [[96, 88], [70, 92], [62, 128], [96, 128]]) c.lineTo(x, y)
    c.fill()
  },
  stop(c, w, h) {
    c.fillStyle = '#1f4fa3'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#fff'
    c.fillRect(13, 22, w - 26, h - 52)
    c.fillStyle = '#16181b'
    c.fillRect(26, 36, w - 52, 56)
    c.fillStyle = '#fff'
    c.fillRect(31, 45, w - 62, 22)
    for (const x of [31, w - 39]) c.fillRect(x, 76, 8, 6)
    c.fillStyle = '#16181b'
    for (const x of [30, w - 40]) c.fillRect(x, 92, 10, 9)
  },
  halt(c, w, h) {
    c.fillStyle = '#294b7c'
    c.fillRect(0, 0, w, h)
    text(c, 'ԿԱՆԳԱՌ', w / 2, h * 0.53, 33, '#f6f4ec', w * 0.9)
  },
  timetable(c, w, h) {
    c.fillStyle = '#f3f2ec'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#1f4fa3'
    c.fillRect(0, 0, w, 20)
    c.fillStyle = '#7b8086'
    for (let k = 0; k < 11; k++) c.fillRect(9, 30 + k * 8.6, 22 + ((k * 37) % 50), 3)
  },
  hazard(c, w, h) {
    c.fillStyle = '#d9dad6'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#f2c51f'
    c.strokeStyle = '#17181a'
    c.lineWidth = 5
    c.beginPath()
    c.moveTo(w / 2, 7)
    c.lineTo(w - 6, h - 8)
    c.lineTo(6, h - 8)
    c.closePath()
    c.fill()
    c.stroke()
    c.beginPath()
    c.moveTo(35, 24)
    c.lineTo(28, 38)
    c.lineTo(35, 38)
    c.lineTo(29, 50)
    c.stroke()
  },
  crossing(c, w, h) {
    c.fillStyle = '#1a55b0'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#fff'
    c.beginPath()
    c.moveTo(w / 2, 14)
    c.lineTo(w - 12, h - 18)
    c.lineTo(12, h - 18)
    c.fill()
    c.strokeStyle = c.fillStyle = '#121315'
    c.lineCap = 'round'
    c.beginPath()
    c.arc(65, 43, 6, 0, 7)
    c.fill()
    const limb = (width, ...p) => {
      c.lineWidth = width
      c.beginPath()
      p.forEach(([x, y]) => c.lineTo(x, y))
      c.stroke()
    }
    limb(9, [64, 55], [61, 74])
    limb(5, [64, 56], [76, 68])
    limb(5, [63, 56], [52, 69])
    limb(6, [61, 75], [72, 88], [75, 101])
    limb(6, [61, 75], [55, 89], [45, 100])
    for (const x of [28, 88]) c.fillRect(x, 102, 12, 5)
  },
  nostop(c, w, h) {
    c.fillStyle = '#c8202a'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#1a4fae'
    c.beginPath()
    c.arc(w / 2, h / 2, w * 0.39, 0, 7)
    c.fill()
    c.strokeStyle = '#c8202a'
    c.lineWidth = 13
    for (const s of [-1, 1]) {
      c.beginPath()
      c.moveTo(w * 0.22, h * (0.5 - 0.28 * s))
      c.lineTo(w * 0.78, h * (0.5 + 0.28 * s))
      c.stroke()
    }
  },
  parking(c, w, h) {
    c.fillStyle = '#1a55b0'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#fff'
    c.lineWidth = 4
    c.strokeRect(6, 6, w - 12, h - 12)
    text(c, 'P', w / 2, h * 0.54, 100, '#fff', w)
  },
  speed(c, w, h) {
    c.fillStyle = '#c8202a'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#fbfaf6'
    c.beginPath()
    c.arc(w / 2, h / 2, w * 0.38, 0, 7)
    c.fill()
    text(c, '40', w / 2, h * 0.54, 62, '#141517', w)
  },
  main(c, w, h) {
    c.fillStyle = '#f5f4ee'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#26272a'
    c.lineWidth = 3
    c.strokeRect(5, 5, w - 10, h - 10)
    c.fillStyle = '#f0b41e'
    c.fillRect(25, 25, w - 50, h - 50)
  },
  arrows(c, w, h) {
    c.fillStyle = '#f3f3ef'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#17181a'
    c.fillRect(w / 2 - 4, 24, 8, h - 48)
    for (const [tip, back] of [[8, 32], [h - 8, h - 32]]) {
      c.beginPath()
      c.moveTo(w / 2, tip)
      c.lineTo(w / 2 + 15, back)
      c.lineTo(w / 2 - 15, back)
      c.fill()
    }
  },
  press(c, w, h) {
    c.fillStyle = '#3a332c'
    c.fillRect(0, 0, w, h)
    const tones = ['#c94b3b', '#e9dcc0', '#3f7ba6', '#e2b04a', '#6f9a5c', '#d9d4ca', '#8c4f79', '#38525e']
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 13; k++) {
        const x = 5 + k * 19.2,
          y = 6 + j * 31
        c.fillStyle = tones[(k * 5 + j * 3) % 8]
        c.fillRect(x, y, 16, 24)
        c.fillStyle = tones[(k * 3 + j * 5 + 1) % 8]
        c.fillRect(x + 2, y + 8, 12, 10)
        c.fillStyle = '#fff9'
        c.fillRect(x + 2, y + 3, 11, 3)
      }
    c.fillStyle = '#8a7a66'
    for (let j = 1; j < 5; j++) c.fillRect(0, j * 31, w, 3)
  },
  flowers(c, w, h) {
    c.fillStyle = '#2b3a2a'
    c.fillRect(0, 0, w, h)
    const tones = ['#e14b52', '#f3d9e0', '#f1b73e', '#e77fa2', '#fbf4e6', '#b7355f']
    for (let k = 0; k < 9; k++) {
      const x = 16 + k * 28
      c.fillStyle = '#4c7440'
      c.fillRect(x - 11, 56, 23, 34)
      c.fillStyle = k % 2 ? '#8f969a' : '#5b6e78'
      c.fillRect(x - 9, 84, 19, 36)
      for (let j = 0; j < 16; j++) {
        c.fillStyle = tones[(k * 2 + (j % 5 ? 0 : 1)) % 6]
        c.beginPath()
        c.arc(x + ((j * 13) % 25) - 12, 28 + ((j * 7) % 32), 5, 0, 7)
        c.fill()
      }
    }
  },
}
function picture() {
  return paint(sheet, sheet, (c) => {
    c.fillStyle = '#8d8f90'
    c.fillRect(0, 0, sheet, sheet)
    for (const [name, [x, y, w, h]] of Object.entries(cells)) {
      c.save()
      c.translate(x, y)
      c.beginPath()
      c.rect(0, 0, w, h)
      c.clip()
      pictures[name](c, w, h)
      c.restore()
    }
  })
}

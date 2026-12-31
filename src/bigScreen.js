// The big screen on Republic Square. Names that people put there take turns, eight seconds
// each: the next one comes in a sweep of gold dust. A slab of dark stone holds it.
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { carWall } from './carWalls.js'
import { atScreen, beforeScreen, screenPlace as at, screenWalls } from './screenSpot.js'
import { paint, prepare, tall as high, wide as across } from './bigScreenPaint.js'
import { screenCard } from './bigScreenCard.js'
import { screenTurns, usual } from './screenTurns.js'
import { readName, tidyName, wordsOf } from './bigScreenWishes.js'

export { prepare }
const face = '"Screen Armenian","Noto Sans Armenian","Inter Variable",sans-serif'

function canvasTexture(canvas, anisotropy = 8) {
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = anisotropy
  return map
}
// Both pictures, the wave of gold between them, and a glint that runs over the letters.
const picture = (shared) => {
  const m = new T.MeshBasicMaterial({ toneMapped: false, fog: false })
  m.onBeforeCompile = (q) => {
    Object.assign(q.uniforms, shared)
    q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 at;').replace('#include <begin_vertex>', '#include <begin_vertex>\nat = uv;')
    q.fragmentShader = q.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec2 at;
uniform sampler2D before, after;
uniform float go, age, light;
float grain(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }`,
      )
      .replace(
        '#include <map_fragment>',
        `float edge = go * 1.5 - 0.25, lean = at.x + (at.y - 0.5) * 0.16;
float far = lean - edge;
vec3 seen = mix(texture2D(after, at).rgb, texture2D(before, at).rgb, smoothstep(-0.05, 0.05, far));
if (go < 1.0) {
  // Grains of gold fly ahead of the wave and stay a moment behind it.
  vec2 fine = at * vec2(230.0, 115.0), cell = floor(fine);
  float speck = grain(cell), dot = smoothstep(0.5, 0.12, length(fract(fine) - 0.5)), blink = 0.5 + 0.5 * sin(age * 9.0 + speck * 40.0);
  float dust = step(0.72 + 0.27 * smoothstep(0.0, 0.2, abs(far + 0.04)), speck) * smoothstep(0.24, 0.0, abs(far + 0.04)) * blink * dot;
  seen += vec3(1.0, 0.72, 0.32) * (dust * 1.7 + 0.42 * exp(-far * far * 700.0));
}
float shine = fract(age * 0.115) * 2.6 - 0.8, warm = smoothstep(0.12, 0.42, seen.r - seen.b) * smoothstep(0.34, 0.6, at.y + 0.12) * smoothstep(0.36, 0.7, seen.r);
seen += vec3(1.0, 0.9, 0.66) * warm * 0.85 * exp(-pow((at.x + at.y * 0.22 - shine) * 13.0, 2.0));
// Lit from behind, a little darker towards the rim.
vec2 rim = min(at, 1.0 - at);
seen *= light * (0.86 + 0.14 * smoothstep(0.0, 0.09, min(rim.x * 2.0, rim.y)));
diffuseColor.rgb = seen;`,
      )
  }
  return m
}
// What polished paving gives back of it: upside down, soft, and gone after a few metres.
const mirror = (shared) =>
  new T.ShaderMaterial({
    uniforms: shared,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 at; uniform sampler2D before, after; uniform float go, glow;
void main() {
  vec2 p = vec2(at.x, 1.0 - at.y);
  vec3 seen = mix(texture2D(after, p, 3.6).rgb, texture2D(before, p, 3.6).rgb, smoothstep(-0.1, 0.1, p.x - go * 1.5 + 0.25));
  float side = smoothstep(0.0, 0.07, min(at.x, 1.0 - at.x));
  gl_FragColor = vec4(seen * glow * side * pow(at.y, 1.7), 1.0);
  #include <colorspace_fragment>
}`,
  })

function stonework() {
  const { wide, tall, foot, rim, deep } = at,
    w = wide + 2 * rim,
    full = foot + tall + 2 * rim
  const box = (W, H, D, x, y, z) => new T.BoxGeometry(W, H, D).translate(x, y, z)
  const dark = mergeGeometries([
    box(w + 1.1, 0.12, deep + 1.5, 0, 0.06, 0),
    box(w + 0.6, 0.12, deep + 0.84, 0, 0.17, 0),
    box(w, foot, deep, 0, foot / 2, 0),
    box(rim, tall + rim, deep, -(wide + rim) / 2, foot + (tall + rim) / 2, 0),
    box(rim, tall + rim, deep, (wide + rim) / 2, foot + (tall + rim) / 2, 0),
    box(w, rim, deep, 0, full - rim / 2, 0),
    // The body behind the glass, so nobody looks through it.
    box(wide, tall + rim, deep - 0.12, 0, foot + (tall + rim) / 2, 0),
  ])
  // One thin line of gold around the picture, and one along the step.
  const line = 0.06,
    lines = []
  for (const s of [-1, 1]) {
    const z = s * (deep / 2 + 0.004)
    lines.push(
      box(wide + 2 * line, line, 0.02, 0, foot + rim - line / 2, z),
      box(wide + 2 * line, line, 0.02, 0, foot + rim + tall + line / 2, z),
      box(line, tall, 0.02, -(wide + line) / 2, foot + rim + tall / 2, z),
      box(line, tall, 0.02, (wide + line) / 2, foot + rim + tall / 2, z),
    )
  }
  return { dark, gold: mergeGeometries(lines), full }
}
// Barev, Yerevan in gold letters at its foot.
function letters() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 96
  const k = canvas.getContext('2d')
  const g = k.createLinearGradient(0, 20, 0, 80)
  for (const [y, c] of [[0, '#ffeec2'], [0.5, '#d9a85a'], [1, '#f4d391']]) g.addColorStop(y, c)
  k.fillStyle = g
  k.font = `500 52px ${face}`
  k.textAlign = 'center'
  k.textBaseline = 'middle'
  k.letterSpacing = '15px'
  k.fillText('ԲԱՐԵՎ, ԵՐԵՎԱՆ', 519, 50)
  for (const s of [-1, 1]) k.fillRect(512 + s * 420 - 60, 48, 120, 2)
  return canvasTexture(canvas)
}
function softLight() {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 64
  const k = canvas.getContext('2d')
  k.filter = 'none'
  const image = k.createImageData(128, 64)
  for (let y = 0; y < 64; y++)
    for (let x = 0; x < 128; x++) {
      const u = Math.max(0, Math.abs(x - 63.5) - 40) / 23.5,
        v = Math.max(0, Math.abs(y - 31.5) - 16) / 15.5
      const a = Math.max(0, 1 - Math.hypot(u, v))
      image.data.set([255, 205, 140, 255 * a * a * (3 - 2 * a)], (y * 128 + x) * 4)
    }
  k.putImageData(image, 0, 0)
  return canvasTexture(canvas, 1)
}

const dustCount = 150
function goldDust() {
  const g = new T.BufferGeometry(),
    place = new Float32Array(dustCount * 3)
  g.setAttribute('position', new T.BufferAttribute(place, 3).setUsage(T.DynamicDrawUsage))
  const dot = document.createElement('canvas')
  dot.width = dot.height = 32
  const k = dot.getContext('2d'),
    c = k.createRadialGradient(16, 16, 0, 16, 16, 16)
  for (const [r, v] of [[0, '#fffbe8'], [0.25, '#ffd98a'], [1, '#ffb84a00']]) c.addColorStop(r, v)
  k.fillStyle = c
  k.fillRect(0, 0, 32, 32)
  const m = new T.PointsMaterial({ map: canvasTexture(dot, 1), size: 0.3, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: false })
  const points = new T.Points(g, m)
  points.frustumCulled = false
  points.visible = false
  let age = 9
  const seeds = Array.from({ length: dustCount }, () => ({ x: Math.random() - 0.5, up: Math.random(), out: Math.random(), side: Math.random() - 0.5, late: Math.random() }))
  return {
    points,
    throw() {
      age = 0
      points.visible = true
    },
    update(dt) {
      if (!points.visible) return
      age += dt
      const { wide, tall, foot, deep } = at
      seeds.forEach((q, i) => {
        const t = Math.max(0, age - q.late * 0.9)
        place[i * 3] = q.x * wide * 1.04 + q.side * t * 2.2
        place[i * 3 + 1] = t ? foot + tall + 0.3 + (1.2 + 3 * q.up) * t - 1.55 * t * t : -5
        place[i * 3 + 2] = deep / 2 + 0.1 + (0.4 + q.out * 1.9) * t
      })
      g.attributes.position.needsUpdate = true
      m.opacity = Math.min(1, Math.max(0, (3.8 - age) / 1.2))
      if (age > 3.8) points.visible = false
    },
  }
}

async function makeScreen({ scene, evening }) {
  await prepare()
  const canvases = [0, 1].map(() => document.createElement('canvas'))
  canvases.forEach((q) => Object.assign(q, { width: across, height: high }))
  const maps = canvases.map((q) => canvasTexture(q))
  const shared = { before: { value: maps[0] }, after: { value: maps[1] }, go: { value: 1 }, age: { value: 0 }, light: { value: 1 }, glow: { value: 0 } }
  const { dark, gold, full } = stonework()
  const { wide, tall, foot, rim, deep } = at
  const group = new T.Group()
  group.name = 'big screen'
  group.position.set(at.x, 0, at.z)
  group.rotation.y = at.turn
  const stone = new T.Mesh(dark, new T.MeshStandardMaterial({ color: 0x2a2c33, roughness: 0.3, metalness: 0.4, envMapIntensity: 1.6 }))
  stone.castShadow = stone.receiveShadow = true
  const metal = new T.Mesh(gold, new T.MeshStandardMaterial({ color: 0xe0ac58, roughness: 0.28, metalness: 0.95, emissive: 0xc98a35, emissiveIntensity: 0.25 }))
  const y = foot + rim + tall / 2
  const faces = [0, Math.PI].map((r) => new T.PlaneGeometry(wide, tall).translate(0, y, deep / 2 + 0.002).rotateY(r))
  const glass = new T.Mesh(mergeGeometries(faces), picture(shared))
  const sign = new T.Mesh(
    mergeGeometries([0, Math.PI].map((r) => new T.PlaneGeometry(8, 0.75).translate(0, 0.72, deep / 2 + 0.006).rotateY(r))),
    new T.MeshBasicMaterial({ map: letters(), transparent: true, depthWrite: false, toneMapped: false }),
  )
  const halo = new T.Mesh(
    new T.PlaneGeometry(wide * 1.6, full * 2).translate(0, y, 0),
    new T.MeshBasicMaterial({ map: softLight(), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, side: T.DoubleSide }),
  )
  // Light has no edge: seen from the side the glow is gone.
  const aside = new T.Vector3(Math.sin(at.turn), 0, Math.cos(at.turn)),
    towards = new T.Vector3()
  halo.userData.strong = 0
  halo.onBeforeRender = (_, __, camera) => {
    towards.setFromMatrixPosition(camera.matrixWorld).sub(group.position).setY(0).normalize()
    halo.material.opacity = halo.userData.strong * Math.pow(Math.abs(towards.dot(aside)), 1.8)
  }
  const ground = new T.Mesh(new T.PlaneGeometry(wide, 8.5).rotateX(-Math.PI / 2).translate(0, 0.045, deep / 2 + 0.75 + 4.25), mirror(shared))
  ground.renderOrder = 2
  const dust = goldDust()
  group.add(stone, metal, glass, sign, halo, ground, dust.points)
  scene.add(group)
  carWall?.bring('big screen', screenWalls)

  let pace = 1
  // over: how many seconds the wave of gold takes, or 0 for at once.
  function show(words, over = 1.7) {
    // The one that is seen stays where it is, the new one is painted on the other sheet.
    const [old, fresh] = shared.after.value === maps[1] ? [maps[1], maps[0]] : [maps[0], maps[1]]
    paint(fresh.image, words)
    fresh.needsUpdate = true
    shared.before.value = old
    shared.after.value = fresh
    shared.go.value = over ? 0 : 1
    pace = over
  }
  return {
    group,
    show,
    celebrate: () => dust.throw(),
    update(dt) {
      shared.age.value += dt
      if (shared.go.value < 1) shared.go.value = Math.min(1, shared.go.value + dt / pace)
      dust.update(dt)
      const night = evening.value
      shared.light.value = 1.12 - 0.14 * night
      shared.glow.value = 0.5 * night
      halo.visible = ground.visible = night > 0.02
      halo.userData.strong = 0.2 * night
      metal.material.emissiveIntensity = 0.12 + 0.75 * night
      sign.material.opacity = 0.92
    },
  }
}

const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt))
const second = (n) => new Promise((done) => setTimeout(done, n * 1000))

// tools: { scene, evening, city, me, game, hud, halt, face, free, chime, toast, linked, first }
export async function openScreen({ scene, evening, city, me, game, hud, halt, face, free, where, cars, chime, toast, linked, first }) {
  const glass = await makeScreen({ scene, evening })
  const turns = screenTurns({ lang: game() })
  let left = 0,
    news = 0,
    card = null,
    rising = 0,
    waits = null,
    aside = [],
    // One in front of it, minus one behind it. The picture is on both.
    side = 1
  const eye = { set: false, side: 0, away: 20, y: 5, low: 0, fov: 55, drift: 0 }
  const refresh = () => city.screen().then(turns.set, () => {})
  // At the start the city greets everybody, and the names take over when they are here.
  if (city.on) {
    const names = refresh()
    if (!first) await names
  }
  // Somebody opened a link to one name. When it is gone, the others are still there.
  const guest = linked && city.on ? await city.onScreen(linked).catch(() => null) : null
  if (guest) turns.invite(guest)
  else glass.show(turns.next(), 0)
  if (first) left = 5

  // An empty field still shows where the name will be.
  const words = (q) => {
    const typed = tidyName(q.name)
    return typed ? wordsOf({ ...q, name: readName(typed) || typed }) : { ...wordsOf({ ...q, name: '' }), name: '…' }
  }
  const dark = (q) => ({ sky: wordsOf({ ...q, name: '' }).sky, top: '', name: '' })
  async function look(id) {
    // An unusual name waits for a yes. The one who wrote it hears when it has one.
    if (!waits || waits.id !== id) return
    try {
      const q = await city.onScreen(id)
      if (waits?.id !== id) return
      waits = null
      turns.invite(q)
      left = 0
      chime(true)
      if (!card?.approved(id)) toast('It is up. Everyone can see it now.', 5)
    } catch {
      if (waits && waits.tries++ < 60) setTimeout(() => look(id), 20000)
    }
  }
  function open(guest = null) {
    if (card) return
    halt()
    face(at.turn)
    hud.hidden = true
    eye.set = false
    rising = 0
    let went = false
    // The cars parked between the camera and the screen are not drawn meanwhile.
    side = !guest && beforeScreen(where()).z < 0 ? -1 : 1
    aside = cars().filter((v) => {
      const q = beforeScreen(v.pos)
      return v.stand?.wanted && Math.abs(q.x) < 12 && q.z * side > 6 && q.z * side < 32
    })
    for (const v of aside) v.stand.show(false)
    card = screenCard({
      game: game(),
      first: usual(),
      guest,
      draft: (q, wave) => {
        rising = 0
        glass.show(words(q), wave ? 0.7 : 0)
      },
      put: (q) => city.putUp({ ...q, me: me() }),
      link: (id) => new URL('/m/' + id, city.home).href,
      // The screen goes dark for a breath, the camera steps back, and the name comes.
      async rise(q) {
        went = true
        rising = 1
        glass.show(dark(q), 0.8)
        await second(1.25)
        glass.show(wordsOf(q), 2)
        await second(0.75)
        chime(true)
        glass.celebrate()
        turns.invite(q)
        turns.next()
        if (!q.up) {
          waits = { id: q.id, tries: 0 }
          setTimeout(() => look(q.id), 20000)
        }
        await second(2.4)
        rising = 0
      },
      closed() {
        card.stop()
        card = null
        rising = 0
        for (const v of aside) v.stand.show(true)
        aside = []
        // Nobody left a name, so the empty line does not stay.
        left = went || guest ? 8 : 0.3
        hud.hidden = false
        free()
        halt()
      },
    })
  }
  // The name comes up before the eyes of the one it is for.
  async function greet() {
    glass.show(dark(guest), 0)
    open(guest)
    card.sheet.classList.add('away')
    rising = 1
    await second(1.4)
    glass.show(wordsOf(guest), 2)
    turns.next()
    await second(0.75)
    chime(true)
    glass.celebrate()
    await second(2.6)
    rising = 0
    card?.sheet.classList.remove('away')
  }
  if (guest) greet()
  return {
    ready: true,
    glass,
    turns,
    open,
    get active() {
      return !!card
    },
    press(k) {
      if (k === 'Escape') card?.close()
    },
    // The whole picture above the sheet, and one slow step back when the name goes up.
    view(camera, dt) {
      const upright = camera.aspect < 1,
        low = rising ? (upright ? 0.34 : 0.1) : card.covers(),
        free = 1 - low
      const fov = upright ? 72 : 46,
        half = Math.tan((fov * Math.PI) / 360)
      const room = rising && !upright ? 1.16 : 1.05
      const away = Math.max(((at.wide / 2 + 0.6) * room) / (half * camera.aspect), ((at.tall / 2 + 1.1) * room) / (half * free))
      eye.drift += dt
      const middle = at.foot + at.rim + at.tall / 2 - 0.3
      const goal = { side: Math.sin(eye.drift * 0.21) * 0.35 + (rising && !upright ? 1.6 : 0), away, y: middle, low, fov }
      // Comes in from a little further away.
      if (!eye.set) Object.assign(eye, goal, { set: true, away: away * 1.2, side: goal.side - 1.4, y: middle - 1.2 })
      const k = rising ? 1.6 : 3.4
      for (const n of Object.keys(goal)) eye[n] = damp(eye[n], goal[n], k, dt)
      const spot = atScreen(eye.side * side, (eye.away + at.deep / 2) * side)
      camera.position.set(spot.x, eye.y, spot.z)
      camera.rotation.set(0, Math.atan2(at.x - spot.x, at.z - spot.z) + Math.PI, 0, 'YXZ')
      camera.fov = eye.fov
      // The picture moves up in the window instead of tilting the camera, so it stays straight.
      // Three takes the shape of the window from the first two numbers.
      const shape = camera.aspect
      camera.setViewOffset(shape, 1, 0, eye.low / 2, shape, 1)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
    },
    update(dt, far) {
      glass.group.visible = far < 420
      if (far > 260) return
      glass.update(dt)
      news += dt
      if (news > 45 && city.on) {
        news = 0
        refresh()
      }
      if (card) return
      left -= dt
      if (left > 0) return
      left = 8
      glass.show(turns.next())
    },
  }
}

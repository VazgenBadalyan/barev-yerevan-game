import { winter } from './season.js'
import { phoneDownloads } from './phoneDownloads.js'
import { dress, fetchAhead, lateArrivals, placeholder, soles } from './lateArrivals.js'
import { firstNames } from './firstFiles.js'
import { dropped, missing, steady } from './steady.js'
import { phoneScenery } from './phoneScenery.js'
import { streetFixtures } from './streaming.js'
import { market } from './vernissagePlan.js'
import { whichDevice, paintSize, watchPhoneStart } from './phoneGraphics.js'
import { prepare } from './prepare.js'
import { atOnce, inTurn } from './extras.js'
import { halved, lighten } from './lighter.js'
import { tally } from './counting.js'
import { pixelRatio } from './frameBudget.js'
import { finishing } from './finish.js'
import { bringMatterBack, layMatter } from './matter.js'
import { openingView } from './opening.js'
import { comeUp, shaded } from './finer.js'
import { modelPictures, sharperPictures } from './sharperPictures.js'
import { Shelf } from './shelf.js'
import { pictureInside, unpacked } from './unpacked.js'
import { terraceGlow } from './terraces.js'
import { daylight, evening } from './squareShow.js'
import { centre } from './republicPlan.js'
import { lampsAround } from './streetLighting.js'
import * as T from 'three'
import { air, hangClouds, openAir, wideShadows } from './air.js'
import './quickGeometry.js'
import { pavingReliefGLSL } from './pavingRelief.js'
import { StillPlaces } from './stillPlaces.js'
import { placeRest } from './placeRest.js'
import { OutOfSight, worthAsking } from './outOfSight.js'
import { safari, tidyUp } from './tidyUp.js'
import { drawSingly, drawTrial } from './drawTrial.js'
import { firstCorner } from './firstCorner.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

// The city scene stays at the world origin. Avoid walking every bone in
// hidden characters and every prop in distant venues each frame. A visible
// root still updates its whole hierarchy, including bones and light targets.
class CityScene extends T.Scene {
  updateMatrixWorld(force) {
    if (force) return super.updateMatrixWorld(true)
    this.updateWorldMatrix(false, false)
    still.show()
    for (const run of before) run()
    still.place(this.children)
  }
}
const before = []
// For what has to know the shown city as it is, right before it is drawn.
export const beforePicture = (run) => before.push(run)
export const scene = new CityScene()
export const camera = new T.PerspectiveCamera(54, innerWidth / innerHeight, 0.065, 3400)
const still = new StillPlaces(camera.position)
export const unseen = new OutOfSight(scene, camera)
export const { phone, tablet } = whichDevice(screen, matchMedia('(pointer: coarse)').matches, navigator)
// Phones only ask about people. On computers every big thing is asked about.
if (!phone) still.met = (part) => worthAsking(part) && unseen.watch(part)
export const phoneStart = window.phoneStart ?? (phone ? watchPhoneStart(window) : null)
const recovery = phoneStart?.recovery
const shadowSize = phone ? 1024 : 3072
export const renderer = new T.WebGLRenderer({
  canvas: document.querySelector('#game'),
  // Computers smooth the edges in finish.js.
  antialias: false,
  powerPreference: 'high-performance',
})
// Which corner speaks for a triangle, see firstCorner.js.
firstCorner(renderer.getContext())
renderer.domElement.addEventListener('webglcontextrestored', () => firstCorner(renderer.getContext()))
// Safari keeps the text of every graphics program for as long as the program is used,
// 12 MB for the city. Once a program is made nobody reads it again.
if (phone) {
  const chip = renderer.getContext(),
    forget = chip.deleteShader
  chip.deleteShader = function (part) {
    if (part) chip.shaderSource(part, '')
    return forget.call(chip, part)
  }
}
// Which half of the trial this iPhone is in, see drawTrial.js.
export const half = phone && safari ? drawTrial() : null
// Also for a phone that gives up before the city is open, see counting.js.
window.cityHalf = half
if (half === 'single') drawSingly(renderer.getContext())
// Reading the shader logs makes the page wait. Contributors still see them.
renderer.debug.checkShaderErrors = import.meta.env.DEV
renderer.shadowMap.enabled = !recovery
renderer.shadowMap.type = T.PCFSoftShadowMap
// After the settings that every program depends on, or its first ones are made twice.
export const opening = openingView(renderer, scene, undefined, phone ? tidyUp : null)
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.02
export const clamp = T.MathUtils.clamp,
  mix = T.MathUtils.lerp,
  damp = T.MathUtils.damp,
  PI = Math.PI,
  TAU = PI * 2
export const V = (...args) => new T.Vector3(...args)
let seed = 4289
export function withSeed(value, build) {
  const previous = seed
  seed = value
  try {
    return build()
  } finally {
    seed = previous
  }
}
export function rnd(lo = 0, hi = 1) {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return lo + ((hi - lo) * seed) / 4294967296
}
export const pick = (arr) => arr[Math.floor(rnd(0, arr.length))]
export let smoothGraphics = phone
export function resize(budget) {
  const smooth = budget?.mode === 'Smooth'
  smoothGraphics = phone || smooth || (budget?.mode === 'Auto' && budget.scale <= 0.76)
  const ratio = pixelRatio(
    innerWidth, innerHeight, devicePixelRatio, smooth || recovery,
    budget?.scale ?? 1, phone && !tablet && budget?.mode !== 'Sharp',
  )
  renderer.setDrawingBufferSize(innerWidth, innerHeight, ratio)
  if (budget) {
    // Auto can resize the canvas repeatedly. Its shadows keep their dots until the
    // player chooses other graphics.
    const side = phone ? shadowSize : smooth ? 1536 : shadowSize
    if (sun.shadow.mapSize.x !== side) {
      sun.shadow.map?.dispose()
      sun.shadow.map = null
      sun.shadow.mapSize.set(side, side)
      renderer.shadowMap.needsUpdate = true
    }
  }
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
}
resize()
// Painted pictures, see shelf.js. It has to know when the renderer is asking.
export const shelf = new Shelf()
// Retire rebuildable graphics for distant landmarks on both layouts. Keep
// the same delay for quick turns and the one-place-per-frame disposal limit.
export const resting = placeRest({ picture: (texture) => shelf.rest(texture) })
beforePicture(() => resting.look())
let pictures = 0
export const finish = phone || recovery || new URLSearchParams(location.search).get('finish') === '0' ? null : finishing(renderer, evening)
if (finish) opening.needs(finish.prepare, finish.trust)
opening.needs((view) => unseen.prepare(renderer, view), () => unseen.trust())
for (const name of ['render', 'compile', 'initTexture']) {
  const plain = renderer[name]
  const draw = (...q) => plain.apply(renderer, q)
  renderer[name] = function (...q) {
    shelf.busy++
    try {
      if (name === 'render' && finish?.wanted(q[1])) return finish.render(draw, q[0], q[1], !smoothGraphics)
      return plain.apply(this, q)
    } finally {
      shelf.busy--
      if (name === 'render' && ++pictures % 60 === 0) {
        forget()
        if (pictures % 600 === 0) shelf.tidy()
      }
    }
  }
}
// The graphics card keeps each small program itself. The text it was made from, 40 to
// 100 KB for each of some 600 programs, is only good for error messages.
const plainPrograms = new WeakSet()
function forget() {
  if (renderer.debug.checkShaderErrors) return
  const gl = renderer.getContext()
  let room = 40
  for (const q of renderer.info.programs) {
    if (plainPrograms.has(q) || !q.isReady()) continue
    plainPrograms.add(q)
    for (const shader of [q.vertexShader, q.fragmentShader]) gl.shaderSource(shader, '')
    if (!--room) return
  }
}
function sheetFor(w, h, draw) {
  const canvas = document.createElement('canvas')
  const [width, height] = paintSize(w, h, phone, recovery, renderer.capabilities.maxTextureSize)
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('City canvas unavailable')
  context.scale(width / w, height / h)
  // What it copies is only borrowed.
  shelf.painting++
  try {
    draw(context, w, h)
  } finally {
    shelf.painting--
  }
  return canvas
}
function painted(canvas, again, ms) {
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = phone ? 2 : 8
  return shelf.add(tex, canvas, again, ms)
}
// For pictures that use the city's own chance, that are painted over during the
// game, or whose drawing reads something that changes afterwards.
export function paintNow(w, h, draw) {
  // The same strokes and spots when it has to be painted once more.
  const chance = seed,
    start = performance.now(),
    canvas = sheetFor(w, h, draw)
  return painted(canvas, () => withSeed(chance, () => sheetFor(w, h, draw)), performance.now() - start)
}
// Everything else is painted when it is first shown, see shelf.js.
export function paint(w, h, draw) {
  const chance = seed
  return painted(null, () => {
    try {
      return withSeed(chance, () => sheetFor(w, h, draw))
    } catch (error) {
      // One sign without words is better than a city that stops.
      console.warn(error)
      const blank = document.createElement('canvas')
      blank.width = blank.height = 1
      return blank
    }
  })
}
function stoneTexture() {
  return paintNow(1024, 1024, (c, w, h) => {
    c.fillStyle = '#a2917e'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 4; j++) {
        let x = j * 256,
          y = i * 128,
          n = rnd(214, 235)
        c.fillStyle = 'rgb(' + n + ',' + (n - 11) + ',' + (n - 30) + ')'
        c.fillRect(x + 1, y + 1, 255, 127)
        c.fillStyle = '#fff9'
        c.fillRect(x, y + 1, 256, 1.5)
        for (let k = 0; k < 170; k++) {
          c.fillStyle = pick(['#60361111', '#896b5810', '#ffffff28', '#75512b10'])
          c.fillRect(x + rnd(0, 228), y + rnd(1, 127), rnd(1, 28), rnd(0.2, 2.2))
        }
      }
    for (let i = 0; i < 44000; i++) {
      c.fillStyle = pick(['#33200044', '#69412026', '#fff8', '#fff4'])
      c.fillRect(rnd(0, w), rnd(0, h), rnd(0.4, 2.8), rnd(0.4, 1.8))
    }
  })
}
export const textures = {}
export const models = {}
export const mat = {}
export const sun = new T.DirectionalLight(0xffffff, 4.05)
const hemi = new T.HemisphereLight(0xffffff, 0xffffff, 1)
sun.castShadow = !recovery
sun.shadow.mapSize.set(shadowSize, shadowSize)
Object.assign(sun.shadow.camera, { left: -47, right: 47, top: 47, bottom: -47, near: 1, far: 260 })
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.bias = -0.00012
sun.shadow.normalBias = 0.033
// The first picture goes without the shadows of the sun, see finer.js. Rooms
// have lamps of their own, which are not in a hurry.
sun.shadow.intensity = 0
sun.shadow.autoUpdate = false
export const finer = (dt) => comeUp(dt)
scene.add(sun, sun.target, hemi)
// On a phone a car is a few centimetres long. The mirrored sky takes a quarter there.
const weather = openAir(renderer, scene, { fine: phone ? 128 : 256 })
weather.set({ morning: 0, noon: 0, evening: 0, winter: 0 })
// Shadows of the houses beyond the sharp ones. A phone does without them.
export const wide = phone || recovery ? null : wideShadows(renderer, scene, sun)
const preparePhoneScenery = phone ? phoneScenery(scene, sun, camera, undefined, () => shaded.value) : null
scene.onBeforeRender = (activeRenderer, world, view, target) => {
  if (world !== scene) return
  preparePhoneScenery?.(activeRenderer, world, view)
  still.hide(activeRenderer, view)
  unseen.begin(activeRenderer, view, target, (thing) => still.leave(thing))
}
scene.onAfterRender = (_renderer, world) => {
  if (world === scene) unseen.end()
}
scene.fog = new T.FogExp2(0xb4c8da, 0.0006)
// Colours of the light, linear. The sun is warm, what the sky sends is blue,
// and what comes back from the ground is the colour of dust and tuff.
const linear = (r, g, b) => new T.Color().setRGB(r, g, b)
const lights = {
  afternoon: linear(1, 0.86, 0.66),
  morning: linear(1, 0.85, 0.65),
  noon: linear(1, 0.94, 0.82),
  golden: linear(1, 0.53, 0.22),
  low: linear(1, 0.56, 0.25),
  moon: linear(0.42, 0.58, 1),
  sky: linear(0.84, 0.855, 0.9),
  duskSky: linear(0.56, 0.58, 0.82),
  nightSky: linear(0.44, 0.47, 0.62),
  ground: linear(0.82, 0.68, 0.53),
  goldenSky: linear(0.8, 0.8, 0.92),
  goldenGround: linear(1, 0.68, 0.44),
  nightGround: linear(0.44, 0.4, 0.4),
}
export function sunlight(x, y, z) {
  const a = Math.round(x / 5) * 5,
    b = Math.round(z / 5) * 5
  const square = Math.hypot(centre.x - x, centre.z - z) < 193
  const radius = square ? 137 : 47
  if (sun.shadow.camera.right !== radius) {
    Object.assign(sun.shadow.camera, {
      left: -radius,
      right: radius,
      top: radius,
      bottom: -radius,
      far: radius * 2 + 220,
    })
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.normalBias = square ? 0.065 : 0.033
  }
  const k = square ? 1.96 : 1
  sun.target.position.set(a, y, b)
  const blend = evening.value,
    { morning, noon, minutes } = daylight
  const day = weather.set({ morning, noon, minutes, evening: blend, winter: winter.value })
  sun.position.set(a + air.sun.x * 126 * k, y + air.sun.y * 126 * k, b + air.sun.z * 126 * k)
  sun.intensity = (4.05 - 0.35 * noon) * day.sun * (1 + 0.3 * day.golden) * (1 - 0.2 * winter.value) + 0.55 * day.moon
  sun.color.copy(lights.afternoon).lerp(lights.morning, morning).lerp(lights.noon, noon).lerp(lights.golden, day.golden).lerp(lights.low, day.low)
  if (day.moon) sun.color.copy(lights.moon)
  hemi.intensity = 1.47 + 0.24 * day.golden - 0.45 * day.low - 0.07 * blend + winter.value * 0.18
  hemi.color.copy(lights.sky).lerp(lights.goldenSky, day.golden).lerp(lights.duskSky, day.low).lerp(lights.nightSky, day.moon)
  hemi.groundColor.copy(lights.ground).lerp(lights.goldenGround, day.golden).lerp(lights.nightGround, blend)
  scene.environmentIntensity = 0.45 + 0.07 * day.golden
  if (blend > 0 && y >= -0.15) {
    const glow = blend * terraceGlow(x, z)
    hemi.color.lerp(indoorWhite, 0.83 * glow)
    hemi.groundColor.lerp(warmPaving, 0.42 * glow)
    hemi.intensity += 0.88 * glow
    scene.environmentIntensity += 0.16 * glow
  }
  // Lamps only light the ground. What it throws back reaches people, cars, crowns
  // and walls. Slowly, or the street would blink when a tile arrives.
  lamplight += ((blend > 0 ? lampsAround(x, z) : 0) - lamplight) * 0.03
  if (blend > 0) {
    hemi.color.lerp(lampWhite, 0.55 * blend * lamplight)
    hemi.groundColor.lerp(lampWhite, 0.55 * blend * lamplight)
    hemi.intensity += 0.42 * blend * lamplight
  }
  // Soft reflected light beneath the market awnings and court floodlights.
  // The falloff avoids a shader switch or a new light per stall.
  if (blend > 0 && x > -6000 && x < -5430 && z > 3700 && z < 4300) {
    const u = market.local(x, z)
    const edge = Math.min(72 - Math.abs(u.x), u.z + 43, 386 - u.z)
    const yard = 68 - Math.hypot(u.x - 88, u.z - 97)
    const warmth = blend * clamp(Math.max(edge, yard) / 45, 0, 1)
    hemi.color.lerp(indoorWhite, 0.65 * warmth)
    hemi.groundColor.lerp(warmPaving, 0.32 * warmth)
    hemi.intensity += 0.59 * warmth
    scene.environmentIntensity += 0.11 * warmth
  }
  scene.fog.color.setRGB(air.haze.x, air.haze.y, air.haze.z, T.SRGBColorSpace)
  if (y < -0.66 && z > 3093 && z < 3523 && x > -6060 && x < -5996) {
    const k = Math.min(1, (-y - 0.66) * 0.53)
    hemi.intensity += k * (2.09 - hemi.intensity)
    hemi.color.lerp(indoorWhite, k)
    hemi.groundColor.lerp(indoorWhite, 0.65 * k)
    sun.intensity += k * (0.62 - sun.intensity)
  }
  mat.bulb.color.setRGB(1 + blend * 3, 0.87 + blend * 1.45, 0.56 + blend * 0.47)
  weather.tick(performance.now() / 1000)
  if (phone) return
  // Until the shadows are prepared nobody draws them, afterwards they come up softly.
  sun.shadow.intensity = shaded.value
  sun.shadow.autoUpdate = shaded.value > 0
  if (shaded.value) wide?.update(sun.target.position)
}
const indoorWhite = new T.Color(0xfff2e8),
  warmPaving = new T.Color(0xeac5a1),
  lampWhite = linear(1, 0.76, 0.5)
let lamplight = 0
export const faces = [23, 40, 30, 12, 15, 43, 41, 20, 21, 34].map((n) => 'local-' + n)
// The red car of the story, close by and from further away. carFleet.js draws
// all other cars, foliage.js draws the trees.
export const autos = ['electric-gt', 'electric-gt2']
// Nothing here is in the first view on Republic Square. A phone gets it after
// the city has opened, in the order people come across it. A computer opens with
// all of it but the detailed cars of Yerevan, which are only drawn from close by.
const lean = phone && !!window.phoneTextures && !window.bundleFiles
const late = lean
  ? [faces[2], autos[0], ...faces.filter((_, i) => i !== 2), 'wildflower-patch', 'babajanyan', 'reindeer', 'roe-deer']
  : []
const expected = new Map(late.map((name) => [name, []]))
// Nothing of this is on Mount Aragats.
const cityOnly = ['wildflower-patch', 'babajanyan', 'reindeer', 'roe-deer']
// Hands over a model: right away, or as soon as it is here.
export function arrival(name, use) {
  if (expected.has(name)) expected.get(name).push(use)
  else use(models[name])
}
// What has been unpacked and sent to the graphics card, see unpacked.js.
const photographs = unpacked({ show: (t) => renderer.initTexture(t) })
renderer.domElement.addEventListener('webglcontextrestored', () => {
  // A phone opens the page anew instead, see lostPicture.js.
  if (phone) return
  photographs.bringBack()
  bringMatterBack()
})
// The pictures of a model that travel inside its file, except those the graphics card
// reads as they are. bytes: the file itself, if its packed pictures should stay at hand.
function inFile({ parser }, address, bytes = null) {
  const { images = [], textures = [] } = parser.json,
    packed = new Map()
  for (const [texture, at] of parser.associations) {
    if (!texture?.isTexture || texture.isCompressedTexture || at.textures === undefined) continue
    const { extensions = {}, source } = textures[at.textures],
      n = extensions.EXT_texture_webp?.source ?? source
    if (images[n]?.bufferView === undefined) continue
    if (bytes && !packed.has(n)) packed.set(n, pictureInside(bytes, n))
    photographs.known(texture, async () => {
      const url = URL.createObjectURL(packed.get(n) ?? pictureInside(await (await fetch(address)).arrayBuffer(), n))
      try {
        const next = new T.Texture(await new T.ImageBitmapLoader().loadAsync(url))
        next.flipY = false
        return next
      } finally {
        URL.revokeObjectURL(url)
      }
    })
  }
}
const figure = (name) => models[name].scene.getObjectByProperty('isMesh', true)
function arrived(name, { scene, animations }) {
  const empty = soles[name] && figure(name)
  models[name] = { scene, animations }
  if (empty) {
    dress(empty, figure(name))
    const clothes = Object.values(empty.material).filter((q) => q?.isTexture)
    for (const picture of clothes) photographs.adopt(picture)
    // Whoever is in sight has been drawn by then. The clothes of the others can wait.
    if (phone) setTimeout(() => photographs.fold(clothes), 1200)
  }
  const waiting = expected.get(name)
  expected.delete(name)
  for (const use of waiting) use(models[name])
}
// Makes the graphics programs for something new on the side, so that a phone
// does not stand still when it is first drawn.
// Without graphics there is nothing to prepare, see lostPicture.js.
export const warmUp = async (thing) => {
  await opening.whole()
  return warmNow(thing)
}
// The same for something people are already waiting for: it does not stand in line behind
// what the opening still has to do.
export const warmNow = async (thing) => renderer.getContext().isContextLost() || prepare(renderer, thing, camera, scene)
let bringLate = async () => 0
// Whose turn it is among the things a phone gets after the opening.
export const extras = lean ? inTurn({ most: phoneStart?.most, begin: phoneStart?.begin }) : atOnce
// Called once people are in the city.
export const welcomeLate = () => bringLate()
export const std = (color, extra = {}) => new T.MeshStandardMaterial({ color, ...extra })
export const flat = (color, extra = {}) => new T.MeshBasicMaterial({ color, ...extra })
// Pictures that opened the city small: which textures show them, and how to
// read the sharp one.
const small = []
// The same picture laid out differently. It has to follow its original.
export function twin(texture) {
  const copy = texture.clone()
  small.find((q) => q.textures.includes(texture))?.textures.push(copy)
  return copy
}
let sharpMatter
// A phone on Mount Aragats has let go of the city, see cityGone.js.
let cityHere = true
export function cityOver() {
  cityHere = false
  extras.stop()
}
// Called once people are in the city.
export async function sharpen() {
  if (sharpMatter) {
    const url = sharpMatter
    sharpMatter = null
    await layMatter(async () => createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: 'none' })).catch(() => {})
  }
  if (!small.length) return 0
  const order = ['aram', 'concrete_pavement_02', 'concrete_pavement_02_n', ...faces, ...autos]
  const rank = ({ name }) => order.indexOf(name) + 1 || order.length + 1
  const basis = new KTX2Loader().setTranscoderPath('./basis/').detectSupport(renderer).setWorkerLimit(1)
  try {
    return await sharperPictures(
      small.splice(0).sort((a, b) => rank(a) - rank(b)),
      {
        read: (q) => (q.url.endsWith('.ktx2') ? basis.loadAsync(q.url) : q.read(q.url)),
        // The card has the picture after this, and all textures of a job share it.
        before(q) {
          for (const t of q.textures) if (!t.isCompressedTexture) photographs.known(t, () => q.read(q.url))
        },
        show: (t) => renderer.initTexture(t),
        wanted: () => cityHere,
        // A phone unpacks one at a time and lets it go before the next.
        ...(phone && { several: 1, apart: 300 }),
      },
    )
  } finally {
    basis.dispose()
  }
}
// The careful shapes of the cars, 3 MB that nobody waits for. Phones never show them.
export async function closeCars() {
  const path = 'models/fleet-near.glb'
  if (phone) return null
  return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(window.bundleFiles?.[path] || './' + path)
}
// The dogs, cats and birds. They come when everything else is there. Phones never show
// the careful shapes.
export async function animalBodies() {
  const open = (path) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(window.bundleFiles?.[path] || './' + path)
  return Promise.all([open('models/animals.glb'), phone ? null : open('models/animals-near.glb').catch(() => null)])
}
// Resolves when the city can be built. On a phone some files are still on their
// way then. The city may be drawn once "rest" is done.
export async function load(progress) {
  const manager = new T.LoadingManager()
  // A computer starts with the same small pictures, wherever a sharper one follows.
  const later = phone || window.bundleFiles ? null : window.sharperPictures
  const smaller = phone
    ? window.phoneTextures
    : later && Object.fromEntries(Object.keys(later).map((path) => [path, window.phoneTextures[path]]))
  if (window.bundleFiles || window.webTextures)
    manager.setURLModifier((path) => {
      const key = path.replace(/^\.\//, '')
      return window.bundleFiles?.[key] || smaller?.[key] || window.webTextures?.[key] || path
    })
  const basis = new KTX2Loader(manager).setTranscoderPath('./basis/').detectSupport(renderer)
  if (phone) basis.setWorkerLimit(1)
  // The unpacker for pictures is two files of its own, asked for only once.
  const unpacker = basis.init.bind(basis)
  let ready
  basis.init = () =>
    (ready ??= steady(() => {
      basis.transcoderPending = null
      return unpacker()
    }))
  const loader = new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(basis)
  const tex = new T.TextureLoader(manager)
  // The browser unpacks these pictures beside the game, already turned the way
  // the graphics card wants them. Signs copy parts of the other two, so those
  // stay ordinary pictures. Older Safari and Firefox do not turn them.
  const version = (name) => Number(navigator.userAgent.match(name)?.[1] ?? Infinity)
  const aside =
    typeof createImageBitmap === 'function' && version(/Version\/(\d+)[\d.]* .*Safari/) >= 17 && version(/Firefox\/(\d+)/) >= 98
      ? new T.ImageBitmapLoader(manager).setOptions({
          imageOrientation: 'flipY',
          premultiplyAlpha: 'none',
          colorSpaceConversion: 'none',
        })
      : null
  const copied = ['dining', 'ararat']
  async function picture(name, path, ordinary = copied.includes(name)) {
    if (!aside || ordinary) return tex.loadAsync(path)
    const t = new T.Texture(await aside.loadAsync(path))
    t.flipY = false
    t.needsUpdate = true
    return t
  }
  // The file is here, but the browser could not unpack it: a phone does that when
  // it is short of memory for a moment. One wall without its picture is better
  // than no city, so in the end the picture is left out.
  async function unpacked(which, url) {
    for (const [ms, ordinary] of [[400, undefined], [1200, true]]) {
      try {
        return await picture(which, url, ordinary)
      } catch {
        await new Promise((ok) => setTimeout(ok, ms))
      }
    }
    try {
      return await picture(which, url)
    } catch (error) {
      console.warn(error)
      tally('picture missing', { picture: which })
      const plain = document.createElement('canvas')
      plain.width = plain.height = 4
      const c = plain.getContext('2d')
      if (c) c.fillStyle = which.endsWith('_n') ? '#8080ff' : '#a59a8d'
      c?.fillRect(0, 0, 4, 4)
      return new T.CanvasTexture(plain)
    }
  }
  // Pictures inside models are stored the way the graphics card wants them.
  const upright = aside && new T.ImageBitmapLoader(manager)
  const inside = async (path) => {
    const t = upright ? new T.Texture(await upright.loadAsync(path)) : await tex.loadAsync(path)
    t.flipY = false
    return t
  }
  const files = [
    'tuff',
    'republic',
    'dining',
    'aram-face',
    ...(import.meta.env.HOST_PORTRAIT ? ['armen'] : []),
    'ararat',
    'concrete_pavement_02',
    'concrete_pavement_02_n',
    'pavement_04',
    'pavement_04_n',
    'leafy_grass',
    'grass_ground',
    'asphalt_02',
    'insides',
    'clouds',
  ]
  const glbs = [
    'aram',
    'fleet',
    ...autos,
    ...faces,
    'reindeer',
    'roe-deer',
    'wildflower-patch',
    'babajanyan',
  ].filter((name) => !expected.has(name))
  const early = new Set(firstNames)
  const settings = (t, name) => {
    if (!name.endsWith('_n')) t.colorSpace = T.SRGBColorSpace
    t.anisotropy = phone ? 2 : 8
    t.wrapS = t.wrapT = T.RepeatWrapping
    return t
  }
  // The walls and pavements already get their texture. Its picture follows.
  if (lean)
    for (const name of files)
      if (!early.has(name)) {
        const t = (textures[name] = settings(new T.Texture(), name))
        t.flipY = !aside
      }
  let n = 0
  const step = () => progress(++n / (glbs.length + files.length + 1))
  const jobs = glbs.map((name) => {
    const path = './models/' + name + '.glb'
    return {
      path, name, model: true,
      async load(bytes) {
        // The parser holds the input buffers. Keep only the scene and clips.
        const gltf = bytes ? await loader.parseAsync(bytes, './models/') : await loader.loadAsync(path)
        const { scene, animations } = gltf
        if (recovery) await lighten(scene)
        models[name] = { scene, animations }
        inFile(gltf, manager.resolveURL(path))
        const urls = later?.[path.slice(2)]
        if (urls) small.push(...modelPictures(gltf, urls).map((q) => ({ ...q, name, read: inside })))
        step()
      },
    }
  })
  for (const name of files) {
    const png = ['tuff', 'republic', 'dining', 'armen', 'aram-face'].includes(name)
    const path = './textures/' + name + (png ? '.png' : '.jpg')
    jobs.push({
      path, name,
      async load(blob) {
        const url = blob ? URL.createObjectURL(blob) : path
        try {
          let t = await (blob ? unpacked(name, url) : picture(name, url))
          // Every phone opens with pictures of half the size. The whole ones follow
          // as the last extra, for phones that can hold them.
          const whole = t.image
          if ((recovery || lean) && name !== 'sky') t.image = await halved(whole)
          const cut = t.image !== whole
          if (textures[name]) {
            textures[name].image = t.image
            // The second try of unpacked() gives a picture that is not turned yet.
            textures[name].flipY = t.flipY
            t = textures[name]
            t.needsUpdate = true
          } else textures[name] = settings(t, name)
          photographs.known(textures[name], () => picture(name, path))
          if (name === 'clouds') {
            // Data, not colours. It goes round the horizon and ends at the top.
            t.colorSpace = T.NoColorSpace
            t.wrapT = T.ClampToEdgeWrapping
            t.generateMipmaps = false
            t.minFilter = T.LinearFilter
            hangClouds(t)
          }
          if (lean && cut && !recovery) small.push({ url: path, name, read: (path) => picture(name, path, false), textures: [t] })
          const full = later?.[path.slice(2)]
          if (full) small.push({ url: full, name, read: (path) => picture(name, path, false), textures: [t] })
          step()
        } finally {
          if (blob) URL.revokeObjectURL(url)
        }
      },
    })
  }
  // The grain of stone and asphalt goes to the card in its own way, see matter.js.
  const surface = './textures/matter.jpg'
  const grain = (blob) => async () => createImageBitmap(blob ?? (await (await fetch(manager.resolveURL(surface))).blob()), { colorSpaceConversion: 'none' })
  jobs.push({
    path: surface, name: 'matter',
    async load(blob) {
      await layMatter(grain(blob), phone ? 2 : 8)
      if (later?.[surface.slice(2)]) sharpMatter = later[surface.slice(2)]
      step()
    },
  })
  async function download() {
    const unpacking = basis.init()
    unpacking.catch(() => {})
    try {
      if (smaller && !recovery && !window.bundleFiles) {
        await phoneDownloads(jobs, (path) => manager.resolveURL(path), (url, options) => {
          // What the page asked for ahead. If that was lost, ask anew.
          const ahead = window.firstFiles?.[url]
          if (ahead) delete window.firstFiles[url]
          return ahead ?? fetch(url, options)
        })
      } else {
        // Offline bundles and interrupted launches use the original low-memory path.
        async function run() {
          while (jobs.length) {
            const job = jobs.shift()
            await steady(() => job.load(), { worth: dropped })
          }
        }
        await Promise.all(Array.from({ length: phone ? 4 : jobs.length }, run))
      }
      // Models open without their pictures when the unpacker is lost. That
      // would be a grey city, so it counts as a city that did not arrive.
      await unpacking
    } finally {
      jobs.length = 0
      window.firstFiles = null
      if (!lean) basis.dispose()
    }
  }
  let rest
  const others = late.map((name) => {
    const path = './models/' + name + '.glb'
    return {
      async fetch() {
        const response = await fetch(manager.resolveURL(path))
        if (!response.ok) throw missing(path, response.status)
        return response.arrayBuffer()
      },
      async show(bytes) {
        if (!cityHere && cityOnly.includes(name)) return
        const gltf = await loader.parseAsync(bytes, './models/')
        inFile(gltf, manager.resolveURL(path), phone && bytes)
        if (recovery) await lighten(gltf.scene)
        arrived(name, gltf)
      },
    }
  })
  if (lean) {
    jobs.sort((a, b) => early.has(b.name) - early.has(a.name))
    let left = jobs.filter((q) => early.has(q.name)).length
    const buildable = new Promise((ok) => {
      for (const job of jobs.slice(0, left)) {
        const one = job.load
        job.load = async (bytes) => {
          await one(bytes)
          if (!--left) ok()
        }
      }
    })
    rest = download()
    await Promise.race([buildable, rest])
    for (const name of late) if (soles[name]) models[name] = { scene: new T.Group().add(placeholder(name, figure('aram'))), animations: [] }
    // The line is free while the city is being built. After an interrupted
    // launch memory comes first, so then they wait until it has opened.
    if (!recovery) rest.then(() => fetchAhead(others), () => {})
    bringLate = () => lateArrivals(others).finally(() => basis.dispose())
  } else await download()
  // The cinema draws the panorama on a sign, long after it was exchanged.
  textures.panorama = textures.ararat.image
  // Rooms with windows are lit by the sky of a clear afternoon.
  textures.sky = weather.daylight
  textures.stone = stoneTexture()
  textures.stone.wrapS = textures.stone.wrapT = T.RepeatWrapping
  const paving = textures.concrete_pavement_02
  const ground = std(0xffffff, {
    map: paving,
    normalMap: textures.concrete_pavement_02_n,
    normalScale: new T.Vector2(0.52, 0.52),
  })
  ground.color.setRGB(1.34, 1.36, 1.42)
  Object.assign(mat, {
    wall: std(0xfff8f0, { map: textures.stone }),
    floor: ground,
    brick: std(0xffffff, { map: textures.pavement_04, normalMap: textures.pavement_04_n }),
    flowerBed: std(0xffffff),
    grass: std(0x93ac6d, { map: textures.leafy_grass }),
    slope: std(0xc8c79d, { map: textures.grass_ground }),
    road: std(0x9da3ac, { map: textures.asphalt_02 }),
    plain: std(0xffffff),
    dark: std(0x26282a, { roughness: 0.63, metalness: 0.38 }),
    gold: std(0xc99445, { metalness: 0.73, roughness: 0.28 }),
    bronze: std(0x49382f, { roughness: 0.32, metalness: 0.64 }),
    glass: std(0x394856, { roughness: 0.17, metalness: 0.5 }),
    bulb: flat(0xfff0c6),
    water: std(0x3c8285, { roughness: 0.18, metalness: 0.26 }),
  })
  mat.flowerBed.onBeforeCompile = (s) => {
    s.uniforms.winter = winter
    s.fragmentShader = 'uniform float winter;\n' + s.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.72,.83),winter*.94);`,
    )
  }
  for (const [m, u] of [
    [mat.floor, 4.2],
    [mat.wall, 5],
    [mat.brick, 4],
    [mat.grass, 3],
    [mat.slope, 18],
    [mat.road, 9],
  ]) {
    m.onBeforeCompile = (s) => {
      if (m === mat.floor) {
        s.fragmentShader = s.fragmentShader.replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
           float pavingWeight=1.-smoothstep(8.,20.,length(vViewPosition));
           ${pavingReliefGLSL}`,
        )
      }
      if (m === mat.grass || m === mat.slope) {
        s.uniforms.winter = winter
        s.fragmentShader = 'uniform float winter;\n' + s.fragmentShader.replace(
          '#include <color_fragment>',
          `#include <color_fragment>
           vec3 white=vec3(.67,.76,.89)*clamp(.53+diffuseColor.g*1.4,.51,1.19);
           diffuseColor.rgb=mix(diffuseColor.rgb,white,winter*.93);`,
        )
      }
      s.vertexShader = s.vertexShader.replace(
        '#include <uv_vertex>',
        `
   #include <uv_vertex>
   #ifdef USE_INSTANCING
    vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
    vec3 n=abs(mat3(instanceMatrix)*normal);
    vMapUv=(n.y>max(n.x,n.z)?p.xz:n.x>n.z?p.zy:p.xy)/${u.toFixed(1)};
    #ifdef USE_NORMALMAP
     vNormalMapUv=vMapUv;
    #endif
   #endif`,
      )
    }
    m.customProgramCacheKey = () => String(u)
  }
  const shade = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    // Dark and close under the feet, so that nobody floats in the shade of a house.
    g.addColorStop(0, '#1b1512e0')
    g.addColorStop(0.3, '#1c1613a8')
    g.addColorStop(0.62, '#1c161340')
    g.addColorStop(1, '#1c161300')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  mat.shade = flat(0xffffff, {
    map: shade,
    transparent: true,
    opacity: 0.63,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  })
  return { rest }
}
const bloom = new T.IcosahedronGeometry(0.5, 0),
  cube = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(0.5, 10, 6),
  pole = new T.CylinderGeometry(0.5, 0.5, 1, 12),
  coneG = new T.CylinderGeometry(0, 0.5, 1, 12)
const plane = new T.PlaneGeometry(1, 1)
const tmp = new T.Object3D(),
  color = new T.Color(),
  batches = new Map()
// Keep transforms for movable street furniture without splitting the draw batches. In the
// city madeThings.js makes things out of these that a car can knock over.
let parts
export const loose = []
export function beginProp() {
  parts = []
}
// turn: around the vertical, when its boxes are turned like that.
export function endProp(x, z, w, d, y, height, kind, turn = 0) {
  return keep(solid(x, z, w, d, y, height), height, kind, turn)
}
// The same for what had no wall of its own: people walk past it as before.
export function endThing(x, z, w, d, y, height, kind, turn = 0) {
  return keep({ x, z, w: w / 2, d: d / 2, y, top: y + height }, height, kind, turn)
}
function keep(object, high, kind, turn) {
  if (turn) object.angle = -turn
  Object.assign(object, { kind, high, parts })
  loose.push(object)
  parts = null
  return object
}
function submit(g, m, x, y, z, w, h, d, rx, ry, rz, tint, shadow = true) {
  if (typeof m === 'string' || typeof m === 'number') {
    tint = m
    m = mat.plain
  }
  tmp.position.set(x, y, z)
  tmp.scale.set(w, h, d)
  tmp.rotation.set(rx, ry, rz, 'YXZ')
  tmp.updateMatrix()
  const id = [g.id, m.id, shadow, Math.floor((x + 36) / 72), Math.floor((z + 22) / 86)].join('/')
  if (!batches.has(id)) batches.set(id, { g, m, shadow, list: [] })
  batches.get(id).list.push([tmp.matrix.clone(), color.set(tint ?? 0xffffff).clone(), parts])
}
export function box(m, x, y, z, w, h, d, tint, rx = 0, ry = 0, rz = 0, shadow = true) {
  submit(cube, m, x, y, z, w, h, d, rx, ry, rz, tint, shadow)
}
export function orb(m, x, y, z, w, h = w, d = w, tint, rx = 0, ry = 0, rz = 0, shadow = true) {
  submit(!shadow ? bloom : sphere, m, x, y, z, w, h, d, rx, ry, rz, tint, shadow)
}
export function cyl(m, x, y, z, r, h, rx = 0, ry = 0, rz = 0, tint, shadow = true) {
  submit(pole, m, x, y, z, 2 * r, h, 2 * r, rx, ry, rz, tint, shadow)
}
export function cone(m, x, y, z, r, h, rx = 0, ry = 0, rz = 0) {
  submit(coneG, m, x, y, z, 2 * r, h, 2 * r, rx, ry, rz)
}
// Any other shape that stands there more than once, in its own size.
export function shape(g, m, x, y, z, rx = 0, ry = 0, rz = 0, shadow = true) {
  submit(g, m, x, y, z, 1, 1, 1, rx, ry, rz, undefined, shadow)
}
export function shade(x, y, z, w, d, angle = 0) {
  submit(plane, mat.shade, x, y + 0.018, z, w, d, 1, -PI / 2, angle, 0, 0xffffff, false)
}
export function decal(m, x, y, z, w, h, ry = 0, rx = 0) {
  submit(plane, m, x, y, z, w, h, 1, rx, ry, 0, 0xffffff, false)
}
let staticParts = [], lateFixtures
export function indexStreetFixtures() {
  const update = streetFixtures(scene, staticParts)
  staticParts = null
  return (eye, density) => {
    update(eye, density)
    lateFixtures?.(eye, density)
  }
}
// The deferred centre spans multiple frames. Collect only its batches,
// never the vehicles or scenery submitted between those frames.
export function centreFixtures(advance) {
  const parts = []
  return steps => {
    flush()
    const before = staticParts
    staticParts = parts
    try {
      const step = advance(steps)
      flush()
      if (step.done) lateFixtures = streetFixtures(scene, parts)
      return step
    } finally {
      staticParts = before
    }
  }
}
export function flush() {
  for (const { g, m, list, shadow } of batches.values()) {
    const mesh = new T.InstancedMesh(g, m, list.length)
    list.forEach(([matrix, tint, prop], i) => {
      if (prop) prop.push({ mesh, i, matrix, flat: m === mat.shade, glow: m === mat.bulb })
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, tint)
    })
    mesh.castShadow = shadow
    mesh.receiveShadow = true
    if (staticParts && !list.some((row) => row[2])) {
      // A distant shop sign need not keep a whole cluster of small props
      // active at panorama distances. Full façades retain the skyline range.
      const longest = list.reduce((n, [transform]) => Math.max(n, transform.getMaxScaleOnAxis()), 0)
      mesh.userData.range = longest < 1.4 ? 246 : longest < 4.8 ? 420 : longest < 8 ? 640 : Infinity
      staticParts.push(mesh)
    }
    scene.add(mesh)
  }
  batches.clear()
}
export function mesh(g, m, x = 0, y = 0, z = 0, shadows = true, parent = scene) {
  const obj = new T.Mesh(g, m)
  obj.position.set(x, y, z)
  obj.receiveShadow = true
  obj.castShadow = shadows
  parent.add(obj)
  return obj
}
export const vegetation = []
// Single trees at the sights. streetTrees.js draws them together with those of
// the streets. What comes back only marks the place, and may be moved or stretched.
export const planted = []
export function tree(x, y, z, h, type = 1, angle = rnd(0, TAU), withCollider = true) {
  const inst = new T.Object3D()
  inst.position.set(x, y, z)
  inst.rotation.y = angle
  planted.push({ inst, h, type })
  scene.add(inst)
  vegetation.push(inst)
  if (y < 2) shade(x, y, z, 4, 4)
  if (withCollider && x > -110 && x < 302 && z >= 0 && z < 173 && h > 4) solid(x, z, 0.57, 0.57, y, 4)
  return inst
}
export const obstacles = []
export function solid(x, z, w, d, y = 0, height = 2) {
  const object = { x, z, w: w / 2, d: d / 2, y, top: y + height }
  obstacles.push(object)
  return object
}
// Labels are static. Share matching bitmaps, but allow each sign to
// animate its own material. A one-letter plaque needs fewer texels than
// a bilingual shop fascia, especially at a nearly square aspect ratio.
const signMaps = new Map()
export function label(text, bg = '#402825', fg = '#fff0d8', ratio = 6, cache = signMaps) {
  const width = Math.min(
    768,
    Math.max(224, Math.ceil(Math.max(ratio * 82, String(text).length * 30) / 32) * 32),
  )
  const height = Math.round(width / ratio)
  const key = JSON.stringify([text, bg, fg, width, height])
  let map = cache?.get(key)
  if (!map) {
    map = paint(width, height, (c, w, h) => {
      c.fillStyle = bg
      c.fillRect(0, 0, w, h)
      c.fillStyle = fg
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = '700 ' + Math.round(h * 0.58) + 'px "Noto Sans Armenian", "Inter Variable", sans-serif'
      c.fillText(text, w * 0.5, h * 0.52, w * 0.93)
    })
    cache?.set(key, map)
  }
  return std(0xffffff, { map, transparent: true, alphaTest: 0.35 })
}

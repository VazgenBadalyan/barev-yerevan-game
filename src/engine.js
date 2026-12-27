import { winter } from './season.js'
import { pavingReliefGLSL } from './pavingRelief.js'
import { frost } from './snowfall.js'
import { rigTree, treeWind, windShade } from './wind.js'
import { phoneDownloads } from './phoneDownloads.js'
import { dress, fetchAhead, lateArrivals, placeholder, soles } from './lateArrivals.js'
import { firstNames } from './firstFiles.js'
import { dropped, missing, steady } from './steady.js'
import { phoneScenery } from './phoneScenery.js'
import { streetFixtures } from './streaming.js'
import { market } from './vernissagePlan.js'
import { whichDevice, paintSize, watchPhoneStart } from './phoneGraphics.js'
import { prepare } from './prepare.js'
import { letPicturesGo, picturesOf } from './letGo.js'
import { atOnce, inTurn } from './extras.js'
import { paintLater } from './paintLater.js'
import { halved, lighten } from './lighter.js'
import { tally } from './counting.js'
import { pixelRatio } from './frameBudget.js'
import { CitySunShadows } from './citySunShadows.js'
import { CityBounceLight } from './cityBounceLight.js'
import { lightEveryMaterial } from './cityMaterials.js'
import { twilightWeight } from './cityTwilight.js'
import { openingView } from './opening.js'
import { comeUp, shaded } from './finer.js'
import { modelPictures, sharperPictures } from './sharperPictures.js'
import { terraceGlow } from './terraces.js'
import { daylight, evening } from './squareShow.js'
import * as T from 'three'
import { Sky } from 'three/addons/objects/Sky.js'
import './quickGeometry.js'
import { StillPlaces } from './stillPlaces.js'
import { OutOfSight, worthAsking } from './outOfSight.js'
import { firstLocal, localNames } from './yerevanMix.js'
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
export const camera = new T.PerspectiveCamera(54, innerWidth / innerHeight, 0.065, 1700)
const still = new StillPlaces(camera.position)
export const unseen = new OutOfSight(scene, camera)
export const { phone, tablet } = whichDevice(screen, matchMedia('(pointer: coarse)').matches, navigator)
// Phones only ask about people. On computers every big thing is asked about.
if (!phone) still.met = (part) => worthAsking(part) && unseen.watch(part)
export const phoneStart = window.phoneStart ?? (phone ? watchPhoneStart(window) : null)
const recovery = phoneStart?.recovery
const phoneShadowSize = 1024
export const renderer = new T.WebGLRenderer({
  canvas: document.querySelector('#game'),
  antialias: !phone,
  powerPreference: 'high-performance',
})
// Reading the shader logs makes the page wait. Contributors still see them.
renderer.debug.checkShaderErrors = import.meta.env.DEV
export const opening = openingView(renderer, scene)
// The light of the sky takes two programs of its own. Ask for them now, so that
// they are made while the files travel. The renderer finds them by their text.
const skyLight = new T.PMREMGenerator(renderer)
if (renderer.extensions.has('KHR_parallel_shader_compile') && skyLight._setSize) {
  skyLight._setSize(phone ? 384 : 1024)
  skyLight._allocateTargets()
  skyLight._compileMaterial(skyLight._blurMaterial)
  skyLight.compileEquirectangularShader()
}
renderer.shadowMap.enabled = !recovery
renderer.shadowMap.type = T.PCFSoftShadowMap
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
  // Auto can resize the canvas repeatedly. Keep its shadow sampling grid
  // stable until the player explicitly changes the graphics preset.
  if (budget) cascades?.setMapSizes(smooth)
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
}
resize()
function sheetFor(w, h, draw) {
  const canvas = document.createElement('canvas')
  const [width, height] = paintSize(w, h, phone, recovery, renderer.capabilities.maxTextureSize)
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('City canvas unavailable')
  context.scale(width / w, height / h)
  draw(context, w, h)
  return canvas
}
function painted(canvas) {
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = phone ? 2 : 8
  return tex
}
// For pictures that use the city's own chance, that are painted over during the
// game, or whose drawing reads something that changes afterwards.
export const paintNow = (w, h, draw) => painted(sheetFor(w, h, draw))
// Everything else is painted when it is first shown, see paintLater.js.
export function paint(w, h, draw) {
  const tex = painted(null)
  paintLater(tex.source, () => {
    try {
      return sheetFor(w, h, draw)
    } catch (error) {
      // One sign without words is better than a city that stops.
      console.warn(error)
      const blank = document.createElement('canvas')
      blank.width = blank.height = 1
      return blank
    }
  })
  return tex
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
export const textures = {},
  models = {},
  mat = {}
const sun = new T.DirectionalLight(0xffdfa5, 3.8)
const hemi = new T.HemisphereLight(0xc5dfff, 0xecc6b5, 1.55)
const bounce = new CityBounceLight()
const cascades = !phone && !recovery ? new CitySunShadows(camera, scene) : null
lightEveryMaterial((shader) => {
  cascades?.shade(shader)
  bounce.shadeReflections(shader)
}, 'city-light')
if (cascades) {
  for (const light of cascades.lights) {
    light.intensity = 0
    light.shadow.intensity = 0
    light.shadow.autoUpdate = false
    light.shadow.normalBias = 0.033
  }
}
export const skyDome = new Sky()
skyDome.scale.setScalar(100000)
skyDome.material.uniforms.turbidity.value = 3.4
skyDome.material.uniforms.rayleigh.value = 2.1
skyDome.material.uniforms.mieCoefficient.value = 0.006
skyDome.material.uniforms.mieDirectionalG.value = 0.82
skyDome.material.uniforms.cityExposure = { value: 1.18 }
skyDome.material.uniforms.citySkyAlpha = { value: 0.42 }
skyDome.material.uniforms.citySunGlow = { value: 0 }
skyDome.material.uniforms.cityTwilight = { value: 0 }
skyDome.material.uniforms.cityClearDay = { value: 0 }
skyDome.material.fragmentShader = skyDome.material.fragmentShader
  .replace('uniform float mieDirectionalG;', `uniform float mieDirectionalG;
    uniform float cityExposure;
    uniform float citySkyAlpha;
    uniform float citySunGlow;
    uniform float cityTwilight;
    uniform float cityClearDay;`)
  .replace('gl_FragColor = vec4( retColor, 1.0 );', `
    float glow = citySunGlow * smoothstep( 0.88, 0.998, cosTheta );
    float horizon = 1.0 - smoothstep( 0.025, 0.62, direction.y );
    vec2 sunHorizon = normalize( vSunDirection.xz );
    float azimuth = dot( direction.xz, sunHorizon ) / max( 0.01, length( direction.xz ) );
    float sunward = smoothstep( -0.55, 0.9, azimuth );
    float twilight = cityTwilight * horizon * mix( 0.56, 1.0, sunward );
    vec3 twilightColor = mix( vec3( 0.64, 0.30, 0.29 ), vec3( 0.96, 0.28, 0.08 ), sunward );
    float skyHeight = smoothstep( 0.0, 0.64, direction.y );
    vec3 clearSky = mix( vec3( 0.52, 0.66, 0.83 ), vec3( 0.17, 0.38, 0.72 ), skyHeight );
    vec3 dayColor = mix( retColor, clearSky, cityClearDay * 0.67 * ( 1.0 - sundisk ) );
    vec3 skyColor = mix( dayColor, twilightColor, twilight * ( 1.0 - sundisk ) );
    float skyAlpha = min( 0.98, citySkyAlpha + 0.10 * twilight );
    gl_FragColor = vec4( skyColor * cityExposure + glow * vec3( 0.36, 0.15, 0.046 ), skyAlpha );`)
Object.assign(skyDome.material, { transparent: true, depthWrite: false })
skyDome.receiveShadow = false
skyDome.material.needsUpdate = true
sun.castShadow = !cascades && !recovery
// The cascades bring their own two lights. This one would only cost time.
sun.visible = !cascades
sun.shadow.mapSize.set(phoneShadowSize, phoneShadowSize)
Object.assign(sun.shadow.camera, { left: -64, right: 64, top: 64, bottom: -64, near: 1, far: 285 })
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.bias = -0.00012
sun.shadow.normalBias = 0.033
// The first picture goes without the shadows of the sun, see finer.js. Rooms
// have lamps of their own, which are not in a hurry.
sun.shadow.intensity = 0
sun.shadow.autoUpdate = false
export function finer(dt) {
  comeUp(dt)
}
scene.add(skyDome, sun, sun.target, hemi)
const preparePhoneScenery = phone ? phoneScenery(scene, sun, camera, undefined, () => shaded.value) : null
scene.onBeforeRender = (activeRenderer, world, view, target) => {
  if (world !== scene) return
  bounce.begin()
  // Reflection and warmup passes reuse the primary view's maps.
  if (!cascades) preparePhoneScenery?.(activeRenderer, world, view)
  else if (activeRenderer.shadowMap.autoUpdate) cascades.prepare(view, performance.now(), shaded.value)
  still.hide(activeRenderer, view)
  unseen.begin(activeRenderer, view, target, (thing) => still.leave(thing))
}
scene.onAfterRender = (_renderer, world) => {
  if (world !== scene) return
  bounce.end()
  unseen.end()
}
scene.fog = new T.FogExp2(0xdccfca, 0.00297)
export function sunlight(x, y, z) {
  const { morning, noon } = daylight
  // Yerevan's sun travels east to west across the southern sky. Its position
  // follows the game's clock; the seasonal toggle shifts the winter sun lower.
  const latitude = (40.18 * PI) / 180
  const declination = (winter.value ? -23.44 : 23.44) * PI / 180
  const hourAngle = ((daylight.minutes / 60 - 12.33) * PI) / 12
  const east = -Math.cos(declination) * Math.sin(hourAngle)
  const south = Math.sin(latitude) * Math.cos(declination) * Math.cos(hourAngle) - Math.cos(latitude) * Math.sin(declination)
  const solarAltitude = Math.sin(latitude) * Math.sin(declination) + Math.cos(latitude) * Math.cos(declination) * Math.cos(hourAngle)
  const skySun = skyDome.material.uniforms.sunPosition.value
  skySun.set(east, solarAltitude, south).normalize().multiplyScalar(450000)
  const altitude = Math.max(0.12, solarAltitude)
  const horizontalScale = Math.sqrt((1 - altitude * altitude) / (east * east + south * south))
  sunDirection.set(east * horizontalScale, altitude, south * horizontalScale)
  if (!cascades) {
    sun.target.position.set(x, y, z)
    sun.position.copy(sun.target.position).addScaledVector(sunDirection, 120)
  }
  const blend = evening.value
  const hour = daylight.minutes / 60
  const ramp = (from, to, value) => {
    const t = clamp((value - from) / (to - from), 0, 1)
    return t * t * (3 - 2 * t)
  }
  const dawn = ramp(5.1, 7.2, hour) * (1 - ramp(8.1, 10.2, hour))
  const dusk = ramp(15.9, 18.1, hour) * (1 - ramp(19.3, 20.8, hour))
  const golden = Math.max(dawn, dusk)
  const clearDay = (0.52 + 0.48 * noon) * (1 - golden) * (1 - blend) * (1 - 0.78 * winter.value)
  skyDome.material.uniforms.cityClearDay.value = clearDay
  skyDome.material.uniforms.cityTwilight.value = twilightWeight(solarAltitude, blend)
  skyDome.material.uniforms.citySunGlow.value = (0.12 * noon + 0.88 * golden) * (1 - blend)
  skyDome.material.uniforms.turbidity.value = 3.4 + 1.4 * golden + 0.7 * winter.value
  sun.intensity = 4.05 - 0.72 * golden - 3.42 * blend - winter.value * (1 - blend) * 0.86 + 0.16 * clearDay
  sun.color.setHex(0xfff7ed).lerp(morningSun, morning * 0.45).lerp(noonSun, clearDay * 0.62).lerp(goldenSun, golden).lerp(nightSun, blend)
  bounce.update(hemi, golden, blend, winter.value, clearDay)
  scene.environmentIntensity = 0.4 - 0.1 * blend - 0.055 * golden
  if (blend > 0 && y >= -0.15) {
    const glow = blend * terraceGlow(x, z)
    hemi.color.lerp(indoorWhite, 0.83 * glow)
    hemi.groundColor.lerp(warmPaving, 0.42 * glow)
    hemi.intensity += 0.88 * glow
    scene.environmentIntensity += 0.16 * glow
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
  scene.backgroundIntensity = winter.value
    ? 0.84 * (1 - blend) ** 2 + 0.067 - 0.12 * golden
    : 1.18 * (1 - blend) + 0.054 * blend - 0.16 * golden
  skyDome.material.uniforms.cityExposure.value = scene.backgroundIntensity
  skyDome.material.uniforms.citySkyAlpha.value = Math.min(0.98, 0.15 + 0.22 * clearDay + 0.45 * golden + 0.55 * blend)
  scene.fog.color.setHex(winter.value ? 0xd7e2f2 : 0xdccfca).lerp(clearDayFog, clearDay * 0.68).lerp(goldenFog, golden).lerp(winter.value ? snowyFog : nightFog, blend)
  if (y < -0.66 && z > 3093 && z < 3523 && x > -6060 && x < -5996) {
    const k = Math.min(1, (-y - 0.66) * 0.53)
    hemi.intensity += k * (2.09 - hemi.intensity)
    hemi.color.lerp(indoorWhite, k)
    hemi.groundColor.lerp(indoorWhite, 0.65 * k)
    sun.intensity += k * (0.62 - sun.intensity)
  }
  mat.bulb.color.setRGB(1 + blend * 3, 0.87 + blend * 1.45, 0.56 + blend * 0.47)
  if (cascades) {
    cascades.lightDirection.copy(sunDirection).negate()
    for (const light of cascades.lights) {
      light.color.copy(sun.color)
      light.intensity = sun.intensity
    }
  }
}
const sunDirection = new T.Vector3()
const snowyFog = new T.Color(0x445574),
  morningSun = new T.Color(0xffd7a1),
  noonSun = new T.Color(0xffecd2),
  clearDayFog = new T.Color(0xc5d5e3),
  goldenSun = new T.Color(0xffa45e),
  goldenFog = new T.Color(0xc98d72)
const indoorWhite = new T.Color(0xfff2e8)
const warmPaving = new T.Color(0xeac5a1)
const nightFog = new T.Color(0x273752),
  nightSun = new T.Color(0x92b3f0)
export const faces = [23, 40, 30, 12, 15, 43, 41, 20, 21, 34].map((n) => 'local-' + n)
export const autos = [
  'electric-gt',
  'family-sedan2',
  'hatchback1',
  'electric-gt2',
  'suv2',
  'suv',
  'electric-gt1',
  ...localNames.map((name) => 'local-car-' + name + '-far'),
]
// The close view uses full panels and windows even for a parked traffic car.
export const closeAutos = [autos[0], 'family-sedan1', autos[2], autos[6], autos[5], autos[5], autos[6], ...localNames.map((name) => 'local-car-' + name)]
export const trees = ['plane-tree0', 'plane-tree2', 'lombardy-poplar2', 'norway-spruce2', 'sugar-maple2']
// Nothing here is in the first view on Republic Square. A phone gets it after
// the city has opened, in the order people come across it. A computer opens with
// all of it but the detailed cars of Yerevan, which are only drawn from close by.
const lean = phone && !!window.phoneTextures && !window.bundleFiles
const late = lean
  ? [faces[2], autos[0], ...faces.filter((_, i) => i !== 2), 'family-sedan1', 'suv', 'electric-gt1', ...closeAutos.slice(firstLocal), 'wildflower-patch', 'babajanyan', 'reindeer', 'roe-deer']
  : closeAutos.slice(firstLocal)
const expected = new Map(late.map((name) => [name, []]))
// Nothing of this is on Mount Aragats. The taxi there is a family-sedan1.
const cityOnly = ['suv', 'electric-gt1', ...closeAutos.slice(firstLocal), 'wildflower-patch', 'babajanyan', 'reindeer', 'roe-deer']
// Hands over a model: right away, or as soon as it is here.
export function arrival(name, use) {
  if (expected.has(name)) expected.get(name).push(use)
  else use(models[name])
}
const figure = (name) => models[name].scene.getObjectByProperty('isMesh', true)
function arrived(name, { scene, animations }) {
  const empty = soles[name] && figure(name)
  models[name] = { scene, animations }
  if (empty) dress(empty, figure(name))
  const waiting = expected.get(name)
  expected.delete(name)
  for (const use of waiting) use(models[name])
}
// Makes the graphics programs for something new on the side, so that a phone
// does not stand still when it is first drawn.
// Without graphics there is nothing to prepare, see lostPicture.js.
export const warmUp = async (thing) => renderer.getContext().isContextLost() || prepare(renderer, thing, camera, scene)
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
// A phone on Mount Aragats has let go of the city, see cityGone.js.
let cityHere = true
export function cityOver() {
  cityHere = false
  extras.stop()
}
// Called once people are in the city.
export async function sharpen() {
  if (!small.length) return 0
  const order = ['aram', 'concrete_pavement_02', 'concrete_pavement_02_n', ...faces, ...closeAutos, ...trees]
  const rank = ({ name }) => order.indexOf(name) + 1 || order.length + 1
  const basis = new KTX2Loader().setTranscoderPath('./basis/').detectSupport(renderer).setWorkerLimit(1)
  try {
    return await sharperPictures(
      small.splice(0).sort((a, b) => rank(a) - rank(b)),
      {
        read: (q) => (q.url.endsWith('.ktx2') ? basis.loadAsync(q.url) : q.read(q.url)),
        show: (t) => renderer.initTexture(t),
        wanted: () => cityHere,
        // A phone unpacks one at a time and lets it go before the next.
        ...(phone && { several: 1, apart: 300, before: (q) => shared.includes(q.name) || letPicturesGo(q.textures) }),
      },
    )
  } finally {
    basis.dispose()
  }
}
// Somebody else still copies these, or makes something new from them.
const shared = ['sky', 'concrete_pavement_02']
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
  // the graphics card wants them. Signs copy parts of the other three, so those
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
  const copied = ['shops', 'dining', 'ararat']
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
    'sky',
    'yerevantsis',
    'tuff',
    'republic',
    'shops',
    'dining',
    ...(import.meta.env.HOST_PORTRAIT ? ['armen'] : []),
    'ararat',
    'concrete_pavement_02',
    'concrete_pavement_02_n',
    'pavement_04',
    'pavement_04_n',
    'leafy_grass',
    'leafy_grass_n',
    'grass_ground',
    'grass_ground_n',
    'asphalt_02',
  ]
  const glbs = [
    'aram',
    ...trees,
    ...new Set([...autos, ...closeAutos]),
    ...faces,
    'reindeer',
    'roe-deer',
    'wildflower-patch',
    'babajanyan',
    // A phone shows the plainer of the two planes for both.
  ].filter((name) => !expected.has(name) && !(lean && name === trees[0]))
  const early = new Set(firstNames)
  const settings = (t, name) => {
    if (!name.endsWith('_n')) t.colorSpace = T.SRGBColorSpace
    if (name !== 'sky') {
      t.anisotropy = phone ? 2 : 8
      t.wrapS = t.wrapT = T.RepeatWrapping
    }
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
  const step = () => progress(++n / (glbs.length + files.length))
  const jobs = glbs.map((name) => {
    const path = './models/' + name + '.glb'
    return {
      path, name, model: true,
      async load(bytes) {
        // The parser holds the input buffers. Keep only the scene and clips.
        const gltf = bytes ? await loader.parseAsync(bytes, './models/') : await loader.loadAsync(path)
        const { scene, animations } = gltf
        if (recovery) await lighten(scene)
        if (lean) letPicturesGo(picturesOf(scene))
        models[name] = { scene, animations }
        const urls = later?.[path.slice(2)]
        if (urls) small.push(...modelPictures(gltf, urls).map((q) => ({ ...q, name, read: inside })))
        step()
      },
    }
  })
  for (const name of files) {
    const png = ['yerevantsis', 'tuff', 'republic', 'shops', 'dining', 'armen'].includes(name)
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
          if (lean && cut && !recovery) small.push({ url: path, name, read: (path) => picture(name, path, false), textures: [t] })
          if (lean && !shared.includes(name)) letPicturesGo([t])
          const full = later?.[path.slice(2)]
          if (full) small.push({ url: full, name, read: (path) => picture(name, path, false), textures: [t] })
          step()
        } finally {
          if (blob) URL.revokeObjectURL(url)
        }
      },
    })
  }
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
        if (recovery) await lighten(gltf.scene)
        arrived(name, gltf)
        if (lean) letPicturesGo(picturesOf(gltf.scene))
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
    models[trees[0]] = models[trees[1]]
    for (const name of late) if (soles[name]) models[name] = { scene: new T.Group().add(placeholder(name, figure('aram'))), animations: [] }
    // The line is free while the city is being built. After an interrupted
    // launch memory comes first, so then they wait until it has opened.
    if (!recovery) rest.then(() => fetchAhead(others), () => {})
    bringLate = () => lateArrivals(others).finally(() => basis.dispose())
  } else {
    await download()
    bringLate = () => lateArrivals(others)
  }
  // Tevy's two plane meshes share UV layouts. Keep the full bark and leaf
  // maps when the branches simplify. Lean mode aliases both to the small tree.
  const planeMaterials = new Map()
  models[trees[0]].scene.traverse((o) => {
    if (o.isMesh) planeMaterials.set(o.name.split('_')[0], o.material)
  })
  models[trees[1]].scene.traverse((o) => {
    if (o.isMesh) o.material = planeMaterials.get(o.name.split('_')[0]) ?? o.material
  })
  for (const tree of trees) rigTree(models[tree].scene)
  const leaves = new Set()
  for (const tree of trees) models[tree].scene.traverse((o) => {
    if (o.isMesh) leaves.add(o.material)
  })
  for (const material of leaves) {
    if (material.alphaTest) {
      material.side = T.DoubleSide
      material.alphaTest = 0.4
      material.color.setRGB(1.26, 1.19, 1.06)
    }
    if (material.map) material.map.anisotropy = phone ? 2 : 4
    frost(material)
    treeWind(material)
  }
  // The cinema draws the panorama on a sign, long after it was exchanged.
  textures.panorama = textures.ararat.image
  const sky = textures.sky
  sky.mapping = T.EquirectangularReflectionMapping
  scene.environment = sky
  scene.environmentIntensity = 0.38
  scene.background = sky
  scene.backgroundIntensity = 1.18
  scene.backgroundRotation.y = 1.2
  scene.environmentRotation.y = 1.2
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
    grass: std(0x93ac6d, {
      map: textures.leafy_grass,
      normalMap: textures.leafy_grass_n,
      normalScale: new T.Vector2(1.1, 1.1),
    }),
    slope: std(0xc8c79d, {
      map: textures.grass_ground,
      normalMap: textures.grass_ground_n,
      normalScale: new T.Vector2(0.8, 0.8),
    }),
    road: std(0x9da3ac, { map: textures.asphalt_02 }),
    plain: std(0xffffff),
    dark: std(0x26282a, { roughness: 0.63, metalness: 0.38 }),
    gold: std(0xc99445, { metalness: 0.73, roughness: 0.28 }),
    bronze: std(0x49382f, { roughness: 0.32, metalness: 0.64 }),
    glass: std(0x394856, { roughness: 0.17, metalness: 0.5 }),
    bulb: flat(0xfff0c6),
    water: std(0x25b7c2, { roughness: 0.18, metalness: 0.26 }),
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
    g.addColorStop(0, '#210f05c0')
    g.addColorStop(0.48, '#21121974')
    g.addColorStop(1, '#1c120f00')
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
// Keep transforms for movable street furniture without splitting the draw batches.
let parts
export function beginProp() {
  parts = []
}
export function endProp(x, z, w, d, y, height, kind) {
  const object = solid(x, z, w, d, y, height)
  object.kind = kind
  object.parts = parts
  parts = null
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
export function shade(x, y, z, w, d, angle = 0) {
  submit(plane, mat.shade, x, y + 0.018, z, w, d, 1, -PI / 2, angle, 0, 0xffffff, false)
}
export function decal(m, x, y, z, w, h, ry = 0, rx = 0) {
  submit(plane, m, x, y, z, w, h, 1, rx, ry, 0, 0xffffff, false)
}
let staticParts = []
export function indexStreetFixtures() {
  const update = streetFixtures(scene, staticParts)
  staticParts = null
  return update
}
export function flush() {
  for (const { g, m, list, shadow } of batches.values()) {
    const mesh = new T.InstancedMesh(g, m, list.length)
    list.forEach(([matrix, tint, prop], i) => {
      if (prop) prop.push({ mesh, i, matrix })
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
// A plane tree that stands by itself is drawn in full only from close by. Its
// shadow follows, and that is most of its cost: every shadow map draws the tree again.
const planeNear = 16
function plant(model, h) {
  if (!model.userData.ht) {
    model.userData.ht = new T.Box3().setFromObject(model).getSize(V()).y
  }
  const inst = model.clone()
  inst.scale.setScalar(h / model.userData.ht)
  return inst
}
export function tree(x, y, z, h, type = 1, angle = rnd(0, TAU), withCollider = true) {
  const model = models[trees[type]].scene, small = models[trees[1]].scene
  let inst = plant(model, h)
  if (type === 0 && model !== small) {
    const near = inst
    // tools/car-walls.js knows by this name that a hidden trunk still stops a car.
    near.traverse((o) => { if (o.isMesh) o.name += '_lod0' })
    inst = new T.LOD().addLevel(near, 0).addLevel(plant(small, h), planeNear, 0.08)
    // The bed of soil below it asks how tall it is.
    inst.userData.ht = h
  }
  inst.position.set(x, y, z)
  inst.rotation.y = angle
  inst.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true
      o.receiveShadow = true
      if (!phone) o.customDepthMaterial = windShade(o.material)
      if (o.name.includes('autumn')) o.visible = false
    }
  })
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
export function label(text, bg = '#402825', fg = '#fff0d8', ratio = 6) {
  const width = Math.min(
    768,
    Math.max(224, Math.ceil(Math.max(ratio * 82, String(text).length * 30) / 32) * 32),
  )
  const height = Math.round(width / ratio)
  const key = JSON.stringify([text, bg, fg, width, height])
  let map = signMaps.get(key)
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
    signMaps.set(key, map)
  }
  return std(0xffffff, { map, transparent: true, alphaTest: 0.35 })
}

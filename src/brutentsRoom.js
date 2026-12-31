// The workshop of Brutents Ceramics: one big white room, 7.4 by 11.6 metres and 4.4 high,
// with a wall of black window frames. Drawn after a television report of April 2026.
//
// The room lies along z. The windows are at the end with the smaller z, the door and the
// kilns in their orange corner at the other end.
import * as T from 'three'
import { phone, renderer } from './engine.js'
import { heap } from './outingKit.js'
import { litSurfaces, roomLight } from './brutentsLight.js'
import { curtains, dust, frames, opening, outside, panes } from './brutentsWindow.js'
import { furniture, gathered } from './brutentsFurniture.js'
import { forgetPieces, pieces } from './brutentsPieces.js'
import { prepare } from './prepare.js'
import { fillRoom } from './brutentsThings.js'
import { kilnAt, wheelAt } from './brutentsKiln.js'
import { pine, plaster, scars, sheet, terrazzo } from './brutentsPictures.js'
import { picturesOf, workshopPeople } from './brutentsPeople.js'
import { letterMap } from './vaseLetters.js'

const { PI, sin, cos, min, max, abs } = Math

// Where work is done. x, y, z: where the piece stands (y is the surface under it).
// yaw: the way somebody looks who works there; their middle is 0.52–0.6 m behind it.
// seat: they sit, that high.
export const spots = {
  // The near end of the long table. You stand and look over it at the windows.
  table: { x: -1.95, y: 0.84, z: -0.3, yaw: 0 },
  // y is the top of the wheel head. The windows are on your right, the shelves with the
  // blue vases behind you, and 1.3 m in front of the wheel are free.
  wheel: { x: 0.15, y: 0.62, z: -3.95, yaw: -PI / 2, seat: 0.45 },
  // The other table. Behind the piece are the shelves again, the light comes from the left.
  writing: { x: 1.95, y: 0.74, z: -1.6, yaw: PI / 2, seat: 0.45 },
  // y is the surface of the glaze in the white bucket.
  glaze: { x: 3.1, y: 0.7, z: 0.95, yaw: PI / 2, radius: 0.19, depth: 0.32 },
  // A free place on the shelves near the windows, where a piece dries.
  shelf: { x: 3.52, y: 1.2, z: -3.5, yaw: PI / 2 },
  // The window end of the long table: light from the right, orange bags on the wall behind.
  reveal: { x: -1.75, y: 0.84, z: -2.7, yaw: -PI / 2 },
  // The middle of the kiln. You stand before it with the windows behind you.
  kiln: { x: -2.55, y: 0.5, z: 3.75, yaw: PI },
  // The box with the dial on the orange wall.
  dial: { x: -3.62, y: 1.38, z: 3.2, yaw: -PI / 2 },
  // Only for walking.
  hook: { x: 3.3, y: 0, z: 4.75, yaw: PI / 2 },
  door: { x: 1.9, y: 0, z: 5.6, yaw: PI },
}
export const start = { x: 1.9, y: 0, z: 4.2, yaw: 0 }

export const size = { x0: -3.7, x1: 3.7, y0: 0, y1: 4.4, z0: -5.8, z1: 5.8 }
const { x0, x1, y1, z0, z1 } = size
const doorway = { x0: 1.4, x1: 2.4, y1: 2.25 }
// The orange paint: round the corner of the kilns, up to a line a little over reach.
const orange = { z: 1.02, x: -0.1, y: 3.02, colour: 0xe79d6a }
// The light of the sky as the windows send it in, and of the lamps in the evening.
const sky = [3.15, 3.5, 4.1]

// Gives { spots, start, group, wheel, kiln, day, own, crowd, mane, env, sky, sun, update, solid, greet }.
//   wheel   { head: Group (its origin is the middle of the top), turn(turns a second) }
//   kiln    { group, stand: { x, z, yaw }, inside: { x, y, z } (where the foot of a piece stands),
//             handle, knob: Object3D, lid(0…1), heat(0…1), dial(degrees) }
//   day     (0…1) over 24 hours: 0 midnight, 0.4 the bright morning, 0.5 noon
//   own     puts the player's vases (a list of Object3D) on their shelf by the door
//   env     what a glaze sees of the room: material.envMap = env
//   sky, sun  the lights for everything that moves; the sun comes through the windows
//             and throws shadows (castShadow on your meshes is enough)
export async function brutentsRoom({ stage, scene, plan, step }) {
  const group = new T.Group()
  scene.add(group)
  scene.background = new T.Color(0xdfe6ec)
  const eye = new T.Vector3(0.2, 1.75, -0.6)
  const { surface, common, all } = litSurfaces({ box: Object.values(size), eye })
  await step(0.1)

  // ---------------------------------------------------------------- surfaces
  const stone = terrazzo()
  await step(0.13)
  const lime = plaster()
  await step(0.16)
  const board = pine(), cards = sheet(), worn = scars()
  await step(0.2)
  const written = new T.CanvasTexture(letterMap('krunk', 3, { width: phone ? 1024 : 2048 }))
  written.colorSpace = T.SRGBColorSpace
  written.wrapS = written.wrapT = T.RepeatWrapping
  written.anisotropy = phone ? 2 : 8
  await step(0.24)
  const on = {
    paint: surface({ map: lime, roughness: 0.93, mirror: 0.5 }),
    floor: surface({ map: stone, roughness: 0.42, mirror: 0.8, color: new T.Color(1.2, 1.24, 1.3) }),
    pine: surface({ map: board, roughness: 0.66, mirror: 0.7 }),
    matte: surface({ roughness: 0.92, mirror: 0.5, side: T.DoubleSide, name: 'room both' }),
    gloss: surface({ roughness: 0.24, mirror: 1, side: T.DoubleSide, name: 'room both' }),
    steel: surface({ roughness: 0.34, metalness: 0.85, mirror: 1 }),
    letters: glazed(surface, written),
    sheet: surface({ map: cards, roughness: 0.62, mirror: 0.6 }),
    scars: surface({ map: worn, roughness: 1, mirror: 0, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -4 }),
    shade: surface({ roughness: 0.6, side: T.DoubleSide, emissive: 0xffcf94, emissiveIntensity: 0, name: 'room both' }),
    lamp: surface({ roughness: 0.4, emissive: 0xffe2b4, emissiveIntensity: 0, name: 'room' }),
  }

  // ---------------------------------------------------------------- walls
  const k = heap({ seed: 5 }), blocks = []
  walls(k, on, plan, blocks)
  frames(k, on.gloss)
  const make = furniture({ k, on, plan, blocks })
  const shelves = place(make, k, on, plan, blocks)
  await step(0.3)

  // ---------------------------------------------------------------- light
  const lamps = [
    // A lamp with a shade over each table, and a warm one by the kilns.
    { x: -1.95, y: 2.02, z: -1.5, light: [1.5, 1.05, 0.62], down: true },
    { x: 2.15, y: 1.96, z: -1.5, light: [1.5, 1.05, 0.62], down: true },
    { x: -2.2, y: 2.5, z: 3.1, light: [0.9, 0.56, 0.3], down: false },
  ]
  const light = roomLight({
    box: Object.values(size), panes: panes(sky), lamps, blocks,
    sun: { to: new T.Vector3(0.26, 0.6, -0.74).normalize(), light: [2.1, 1.95, 1.7] },
    paint(side, x, y, z) {
      if (side === 'floor') return [0.42, 0.42, 0.41]
      if (side === 'front') return y > opening.y0 && y < opening.y1 && x > opening.x0 ? [0.12, 0.12, 0.12] : [0.8, 0.8, 0.78]
      if (y < orange.y && ((side === 'left' && z > orange.z) || (side === 'back' && x < orange.x))) return [0.68, 0.34, 0.14]
      return [0.82, 0.82, 0.8]
    },
  })
  await step(0.36)
  const shell = k.done(null, { ambient: 0, corners: false, name: 'room' })
  shell.add(gathered(shelves.counter, on.matte))
  await step(0.42)
  for (const o of [...shell.children]) {
    light.bake({ children: [o] })
    o.receiveShadow = true
    if (![on.paint, on.floor, on.scars].includes(o.material) && !o.name) sparing(o)
    await step(0.42 + 0.02 * shell.children.length)
  }
  group.add(shell, shades())
  const linen = curtains(surface, light, sky)
  group.add(linen.mesh)
  const view = outside()
  group.add(...view.group, dust(view.uniforms))
  await step(0.6)

  // ---------------------------------------------------------------- small things
  const p = pieces({ on, light })
  for (const part of fillRoom({ p, spots, shelves })) {
    part()
    await step(0.62)
  }
  p.done(group)
  await step(0.7)

  // ---------------------------------------------------------------- what moves
  const kiln = kilnAt(group, spots.kiln, spots.dial, cards), wheel = wheelAt(group, spots.wheel)
  plan.round(spots.kiln.x, spots.kiln.z, 0.46, { h: 0.95, clear: true })
  plan.wall(spots.kiln.x + 0.1, spots.kiln.z + 1.35, 1.95, 1.4, { h: 0.9, clear: true })
  // Lights for people, for the hero and for the clay. The walls do not take the first two.
  const ambient = new T.HemisphereLight(0xffffff, 0xffffff, 1), fill = new T.DirectionalLight(0xffffff, 1), sun = new T.DirectionalLight(0xffffff, 1)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(phone ? 1024 : 2048)
  sun.shadow.bias = -0.0007
  sun.shadow.normalBias = 0.012
  sun.target.position.set(0, 1, 0)
  fill.position.set(0.5, 2.6, -8)
  scene.add(ambient, sun, sun.target, fill)

  let share = 0.4
  const tones = tone({ common, view: view.uniforms, linen, on, ambient, fill, sun, all, kiln, wheel })
  const day = (now) => tones((share = ((now % 1) + 1) % 1))
  day(share)

  // What everything that shines sees: the room itself, once, on a bright morning. An empty
  // picture of the same size stands in for it first, so that nothing is prepared twice.
  await step(0.74)
  const shiny = [...all, ...Object.values(kiln.skins), wheel.steel], first = mirror(renderer)
  for (const m of shiny) {
    m.envMap = first.texture
    m.needsUpdate = true
  }
  await prepare(renderer, scene, stage.camera)
  await step(0.78)
  const env = await seen(renderer, scene, eye, step)
  stage.undo.push(() => env.dispose())
  for (const m of shiny) m.envMap = env.texture
  first.dispose()
  day(share)
  await step(0.86)

  const people = workshopPeople(scene, plan, spots, { env: env.texture })
  await step(0.94)
  const mine = new T.Group()
  group.add(mine)
  let time = 0
  return {
    spots, start, group, wheel, kiln, day, light, on,
    // The corners are in the light of this room already, the last pass adds only a little.
    corners: 0.3,
    crowd: people.crowd, mane: people.mane, env: env.texture, sky: ambient, sun, fill,
    solid: people.crowd.contact,
    greet: people.crowd.greet,
    get hour() {
      return share
    },
    own(list) {
      mine.clear()
      const { x, y, z0: a, z1: b } = shelves.own, n = min(6, list.length)
      list.slice(0, 6).forEach((o, i) => {
        o.position.set(x, y, a + ((i + 0.5) * (b - a)) / max(n, 4))
        o.rotation.y = -PI / 2 + i * 0.4
        mine.add(o)
      })
    },
    update(dt, t) {
      time += dt
      common.time.value = time
      view.uniforms.time.value = time
      wheel.update(dt)
      people.update(dt, t, stage.p)
    },
    dispose() {
      forgetPieces()
      picturesOf(mine)
      env.dispose()
      people.dispose()
      for (const m of all) m.dispose()
    },
  }
}

// The sun reaches the tables, the wheel and the shelves by the windows, and no farther. Only
// the triangles that stand there are drawn into its shadow picture.
function sparing(o) {
  const g = o.geometry, p = g.attributes.position.array, all = g.index.array, near = [], rest = []
  for (let i = 0; i < all.length; i += 3) {
    const a = all[i] * 3, b = all[i + 1] * 3, c = all[i + 2] * 3, x = (p[a] + p[b] + p[c]) / 3, y = (p[a + 1] + p[b + 1] + p[c + 1]) / 3, z = (p[a + 2] + p[b + 2] + p[c + 2]) / 3
    ;(z < -5.62 || (y < 1.6 && z < 0.4 && x > -2.8 && x < 2.95) ? near : rest).push(all[i], all[i + 1], all[i + 2])
  }
  g.setIndex(new T.BufferAttribute(new all.constructor(near.concat(rest)), 1))
  o.castShadow = near.length > 0
  o.onBeforeShadow = () => g.setDrawRange(0, near.length)
  o.onAfterShadow = () => g.setDrawRange(0, Infinity)
}
// The walls themselves have many corners, for the light on them. Their shadow is that of a
// few boxes, which nobody sees.
function shades() {
  // The outer side throws the shadow: the inner one lies in the wall itself, and light would
  // creep along every edge.
  const m = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, shadowSide: T.FrontSide }), k = heap(), { x0: a, x1: b, y0: low, y1: high, z, deep } = opening
  const box = (c, d, e, f, g, h) => k.box(m, (c + d) / 2, (e + f) / 2, (g + h) / 2, d - c, f - e, h - g, { cut: 30 })
  for (const [c, d, e, f] of [[x0, a, 0, y1], [b, x1, 0, y1], [a, b, 0, low], [a, b, high, y1]]) box(c, d, e, f, z - deep, z)
  box(x0 - 0.2, x1 + 0.2, y1, y1 + 0.2, z0 - 0.5, z1)
  box(x0 - 0.2, x0, 0, y1, z0 - 0.4, z1)
  box(x1, x1 + 0.2, 0, y1, z0 - 0.4, z1)
  for (const at of [-4.93, 0.86]) box(x0, x1, y1 - 0.42, y1, at - 0.18, at + 0.18)
  for (const [x, at, w, d] of [[-2.56, -5.5, 0.42, 0.62], [3.55, -4.93, 0.3, 0.36]]) box(x - w / 2, x + w / 2, 0, y1, at - d / 2, at + d / 2)
  const [o] = k.done(null, { ambient: 0, corners: false }).children
  o.castShadow = true
  o.name = 'shades'
  return o
}

// Ivory under a clear glaze, with the letters in it.
function glazed(surface, map) {
  const m = surface({ map, roughness: 0.12, mirror: 1, name: 'room letters' }), before = m.onBeforeCompile
  m.onBeforeCompile = (s) => {
    before(s)
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'vec4 ink = texture2D( map, vMapUv );\nfloat inked = min( 1., ink.a * 1.35 );').replace('#include <color_fragment>', 'diffuseColor.rgb *= vColor;\ndiffuseColor.rgb = mix( diffuseColor.rgb, ink.rgb / max( ink.a, .02 ), inked );')
  }
  return m
}

// The room from one point, in a small picture for reflections. One side after the other.
const edge = phone ? 128 : 256
async function seen(gl, scene, eye, step) {
  const target = new T.WebGLCubeRenderTarget(edge, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), cube = new T.CubeCamera(0.05, 900, target)
  cube.position.copy(eye)
  cube.coordinateSystem = gl.coordinateSystem
  cube.updateCoordinateSystem()
  cube.updateMatrixWorld()
  for (let i = 0; i < 6; i++) {
    const before = gl.getRenderTarget(), tone = gl.toneMapping
    target.texture.generateMipmaps = i === 5
    gl.toneMapping = T.NoToneMapping
    gl.setRenderTarget(target, i)
    gl.render(scene, cube.children[i])
    gl.setRenderTarget(before)
    gl.toneMapping = tone
    await step(0.79 + i * 0.01)
  }
  const make = new T.PMREMGenerator(gl), env = make.fromCubemap(target.texture)
  make.dispose()
  target.dispose()
  return env
}
function mirror(gl) {
  const make = new T.PMREMGenerator(gl), empty = make.fromScene(new T.Scene(), 0, 0.1, 10, { size: edge })
  make.dispose()
  return empty
}

// ------------------------------------------------------------------ the shell
function walls(k, on, plan, blocks) {
  const { paint, floor, gloss, matte } = on, white = 0xffffff, cut = phone ? 0.6 : 0.34, thick = 0.2
  const slab = (x, y, z, w, h, d, o = {}) => k.box(paint, x, y, z, w, h, d, { size: 2.6, cut, colour: white, ...o })
  // Floor. Fine pieces, because light from the windows runs over it.
  k.add(floor, new T.PlaneGeometry(x1 - x0, z1 - z0, phone ? 22 : 40, phone ? 34 : 62), 0, 0, 0, { rx: -PI / 2, size: 1.9 })
  k.box(floor, 0, -0.12, 0, x1 - x0 + 0.4, 0.2, z1 - z0 + 0.4, { size: 1.9, cut: 4 })
  plan.floor(0, 0, x1 - x0, z1 - z0 + 0.8)
  // Ceiling with its concrete beams, painted over many times.
  slab(0, y1 + 0.1, 0, x1 - x0 + 0.4, 0.2, z1 - z0 + 1)
  const beam = (z, w, h) => {
    slab(0, y1 - h / 2, z, x1 - x0, h, w, { cut: 0.3 })
    blocks.push([x0, x1, y1 - h, y1, z - w / 2, z + w / 2])
    // Where a beam meets the wall it gets thicker downwards.
    for (const s of [-1, 1]) {
      const g = new T.BufferGeometry(), a = x1 - 0.02, b = a - 0.5, top = y1 - h, low = top - 0.42, d = w / 2
      const q = [[a, top, z + d], [b, top, z + d], [a, low, z + d], [a, top, z - d], [b, top, z - d], [a, low, z - d]]
      const tri = [[0, 1, 2], [5, 4, 3], [1, 4, 5], [1, 5, 2]], p = [], n = 5
      // In small pieces: with light only at its three corners, all of them dark, it would be black.
      for (const t of tri) {
        const [e, f, c] = t.map((i) => q[i]), at = (i, j) => e.map((v, k) => v + ((f[k] - v) * i + (c[k] - v) * j) / n)
        for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) {
          p.push(...at(i, j), ...at(i + 1, j), ...at(i, j + 1))
          if (i + j < n - 1) p.push(...at(i + 1, j), ...at(i + 1, j + 1), ...at(i, j + 1))
        }
      }
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
      g.computeVertexNormals()
      k.add(paint, g, 0, 0, 0, { s: [s, 1, 1], size: 2.6 })
    }
  }
  beam(-4.93, 0.36, 0.42)
  beam(0.86, 0.36, 0.42)
  // Joints between the ceiling slabs.
  for (const z of [-3.5, -2.05, -0.6, 2.35, 3.85]) k.box(paint, 0, y1 - 0.001, z, x1 - x0, 0.006, 0.02, { size: 2.6, cut: 0.4, colour: 0xd2d1cd })
  // Side walls. The orange paint ends with a straight edge, the wall goes on.
  const lane = (side, a, b, low, high, colour) => slab(side * (x1 + thick / 2), (low + high) / 2, (a + b) / 2, thick, high - low, b - a, { colour })
  lane(1, z0 - 0.4, z1 + 0.2, -0.1, y1, white)
  lane(-1, z0 - 0.4, orange.z, -0.1, y1, white)
  lane(-1, orange.z, z1 + 0.2, -0.1, orange.y, orange.colour)
  lane(-1, orange.z, z1 + 0.2, orange.y, y1, white)
  plan.wall(x0 - 0.1, 0, 0.2, 12.4, { h: 4.4 })
  plan.wall(x1 + 0.1, 0, 0.2, 12.4, { h: 4.4 })
  // Back wall with the doorway.
  const back = (a, b, low, high, colour = white) => slab((a + b) / 2, (low + high) / 2, z1 + 0.14, b - a, high - low, 0.28, { colour })
  back(x0, orange.x, 0, orange.y, orange.colour)
  back(x0, orange.x, orange.y, y1)
  back(orange.x, doorway.x0, 0, y1)
  back(doorway.x1, x1, 0, y1)
  back(doorway.x0, doorway.x1, doorway.y1, y1)
  plan.wall((x0 + doorway.x0) / 2, z1 + 0.14, doorway.x0 - x0, 0.28, { h: 4.4 })
  plan.wall((x1 + doorway.x1) / 2, z1 + 0.14, x1 - doorway.x1, 0.28, { h: 4.4 })
  // The wall under, over and beside the windows, thick enough for deep reveals.
  const { x0: a, x1: b, y0: low, y1: high, z, deep } = opening
  const front = (c, d, e, f) => slab((c + d) / 2, (e + f) / 2, z - deep / 2, d - c, f - e, deep)
  front(x0, a, 0, y1)
  front(b, x1, 0, y1)
  front(a, b, 0, low)
  front(a, b, high, y1)
  k.box(paint, (a + b) / 2, low + 0.012, z - deep / 2 + 0.03, b - a, 0.03, deep + 0.04, { size: 2.6, cut: 0.3, soft: 0 })
  plan.wall(0, z - 0.2, 7.8, 0.4, { h: 4.4 })
  // Damp and elbows: under the windows the paint has come off in patches, by the bags as well.
  const worn = (x, y, zz, w, h, from, part, turn = 0) => {
    const g = new T.PlaneGeometry(w, h, Math.ceil(w / 0.25), 2), { uv } = g.attributes
    for (let i = 0; i < uv.count; i++) uv.setXY(i, from + uv.getX(i) * part, uv.getY(i))
    k.add(on.scars, g, x, y, zz, { ry: turn })
  }
  worn((a + b) / 2, 1.085, z + 0.004, b - a, 0.36, 0, 1)
  worn(x0 + 0.004, 0.62, -2.4, 4.2, 0.5, 0.2, 0.7, PI / 2)
  // The column between the windows and the shelves with the moulds, one more at the right.
  const post = (x, z, w, d) => {
    slab(x, y1 / 2, z, w, y1, d)
    blocks.push([x - w / 2, x + w / 2, 0, y1, z - d / 2, z + d / 2])
    plan.wall(x, z, w, d, { h: 4.4 })
  }
  post(-2.56, -5.5, 0.42, 0.62)
  post(3.55, -4.93, 0.3, 0.36)
  for (const s of [-1, 1]) post(s * 3.58, 0.86, 0.24, 0.36)
  // Dust and shoes have made the foot of the walls grey.
  for (const s of [-1, 1]) k.box(paint, s * (x1 - 0.004), 0.045, 0, 0.012, 0.09, z1 - z0, { size: 2.6, cut: 0.4, colour: s < 0 ? 0xb2a79c : 0xb8b5b0 })
  // Behind the door: a landing of the old factory, green oil paint up to the shoulder.
  const far = z1 + 2.3
  k.box(floor, 1.9, -0.05, z1 + 1.3, 4, 0.1, 2.2, { size: 1.9, cut: 0.5, colour: 0xa8a49c })
  plan.floor(1.9, z1 + 1.2, 1, 2.4)
  for (const [y, h, colour] of [[0.8, 1.6, 0x7f9a8c], [2.3, 1.4, 0xd9d4c8]]) {
    k.box(paint, 1.9, y, far, 4, h, 0.1, { size: 2.6, cut: 0.5, colour })
    for (const s of [-1, 1]) k.box(paint, 1.9 + s * 1.6, y, z1 + 1.3, 0.1, h, 2.2, { size: 2.6, cut: 0.5, colour })
  }
  k.box(paint, 1.9, 3, z1 + 1.3, 4, 0.1, 2.2, { size: 2.6, cut: 0.5, colour: 0xcfcac0 })
  plan.wall(1.9, far, 4, 0.1, { h: 3 })
  for (const s of [-1, 1]) plan.wall(1.9 + s * 0.6, z1 + 1.3, 0.2, 2, { h: 3 })
  // The door of the stairs opposite, and the fuse box beside it.
  k.box(gloss, 1.9, 1.02, far - 0.06, 0.92, 2.04, 0.04, { colour: 0x8a7a68 }).box(gloss, 2.75, 1.6, far - 0.08, 0.32, 0.42, 0.1, { colour: 0x9a9c98 })
  k.box(matte, 2.25, 1.02, far - 0.09, 0.02, 0.14, 0.05, { colour: 0x3a3a3c })
  // The frame and the leaf of our own door, white, half glass, standing open against the wall.
  const cx = (doorway.x0 + doorway.x1) / 2
  for (const s of [-1, 1]) k.box(gloss, cx + s * 0.53, doorway.y1 / 2, z1 - 0.01, 0.09, doorway.y1 + 0.08, 0.06, { colour: 0xe9e7e0, soft: 0.006 })
  k.box(gloss, cx, doorway.y1 + 0.03, z1 - 0.01, 1.15, 0.09, 0.06, { colour: 0xe9e7e0, soft: 0.006 })
  k.into(doorway.x1 + 0.03, 0, z1 - 0.07, -0.09)
  for (const [x, y, w, h] of [[0.06, 1.1, 0.12, 2.2], [0.92, 1.1, 0.12, 2.2], [0.49, 0.14, 0.76, 0.28], [0.49, 1.0, 0.76, 0.14], [0.49, 2.13, 0.76, 0.14]]) k.box(gloss, x, y, 0, w, h, 0.044, { colour: 0xeceae4, soft: 0.004 })
  k.box(gloss, 0.49, 0.6, 0, 0.76, 0.68, 0.02, { colour: 0xe4e2db })
  k.box(gloss, 0.49, 1.56, 0, 0.76, 1, 0.008, { colour: 0xb9cfc8 })
  k.rod(on.steel, 0.92, 1.02, -0.022, 0.92, 1.02, -0.07, 0.008, { colour: 0xc8c8c8 }).rod(on.steel, 0.92, 1.02, -0.07, 0.81, 1.02, -0.07, 0.008, { colour: 0xc8c8c8 })
  k.out()
  plan.wall(2.95, z1 - 0.06, 1.04, 0.1, { h: 2.2, clear: true })
}

// ------------------------------------------------------------------ where the furniture stands
function place(f, k, on, plan, blocks) {
  const { matte, gloss, steel, pine: grain } = on, { x1: wx } = opening
  // Shelves with moulds in the corner beside the column.
  const nook = { x: -3.24, z: -5.5, w: 0.88, d: 0.5, boards: [0.3, 0.78, 1.26, 1.74, 2.22, 2.7] }
  f.rack({ ...nook, h: 2.78, colour: 0xb98d5c })
  const counter = { x0: -2.34, x1: wx + 0.02, z0: z0 + 0.02, z1: -5.2, h: 0.89 }
  f.counter(counter)
  const long = { x: -1.95, z: -1.5, w: 0.98, d: 3, h: spots.table.y }, strong = { x: 2.16, z: -1.35, w: 1, d: 2.3, h: spots.writing.y }
  f.long(long)
  f.strong(strong)
  f.wheelTable(spots.wheel)
  // Chairs: white and orange ones, as in every picture of the place.
  const chairs = [[0.71, spots.wheel.z, -PI / 2], [1.36, spots.writing.z, PI / 2, 0xe98142], [3.02, -0.72, -PI / 2 + 0.35, 0xe98142], [-2.93, -1.0, PI / 2], [-2.93, -2.05, PI / 2], [-0.6, 5.25, 0.3]]
  for (const [x, z, yaw, colour] of chairs) f.shell({ x, z, yaw, colour })
  f.deck({ x: 2.05, z: -4.15, yaw: -2.2 })
  f.stool({ x: 0.2, z: -4.68, h: 0.46, r: 0.16 })
  // Right wall: two sets of boards on rails, vases with the song on the wider ones.
  const sets = {
    near: { z0: -4.66, z1: -3.02, ys: [0.8, 1.2, 1.64, 2.12] },
    wide: { z0: -2.86, z1: -0.62, ys: [1.14, 1.68, 2.24] },
  }
  for (const s of Object.values(sets)) {
    for (const y of s.ys) f.board({ side: 1, wall: x1, y, z0: s.z0, z1: s.z1, deep: 0.29, rail: true })
    const l = s.z1 - s.z0
    f.rails({ side: 1, wall: x1, y0: s.ys[0] - 0.26, y1: s.ys.at(-1) + 0.12, at: l > 2 ? [s.z0 + l * 0.13, s.z0 + l * 0.87] : [s.z0 + l * 0.13, s.z0 + l * 0.87] })
  }
  // The small rack in the corner by the windows.
  f.rack({ x: 3.42, z: -5.36, w: 0.72, d: 0.4, h: 1.2, boards: [0.2, 0.62, 1.04], turn: -PI / 2, colour: 0xc79257 })
  // Left wall: the board with the sun plate, and the racks full of bare pieces before the orange wall.
  f.board({ side: -1, wall: x0, y: 1.74, z0: -1.95, z1: 0.35, deep: 0.25 })
  const racks = [1.42, 2.16].map((z) => ({ x: -3.44, z, w: 0.7, d: 0.46, h: 2.06, boards: [0.2, 0.58, 0.96, 1.34, 1.72, 2.02], turn: PI / 2 }))
  for (const r of racks) f.rack(r)
  // By the door: a board for the vases of visitors, over a low chest with boxes.
  const own = { x: x1 - 0.16, y: 1.4, z0: 2.45, z1: 4.05 }
  f.board({ side: 1, wall: x1, y: own.y, z0: own.z0, z1: own.z1 + 0.22, deep: 0.29 })
  f.plank(3.42, 0.5, 3.2, 0.5, 0.03, 1.3, { colour: 0xcfa069 })
  for (const s of [-1, 1]) f.plank(3.42, 0.245, 3.2 + s * 0.62, 0.48, 0.48, 0.026, { colour: 0xc79860 })
  f.plank(3.64, 0.25, 3.2, 0.02, 0.46, 1.24, { colour: 0xb98a55 })
  f.plank(3.42, 0.1, 3.2, 0.46, 0.024, 1.24, { colour: 0xc79860 })
  plan.wall(3.42, 3.2, 0.52, 1.32, { h: 0.6, clear: true })
  blocks.push([3.17, 3.67, 0.48, 0.52, 2.55, 3.85])
  // The place for glaze: a low bench with the white bucket.
  const g = spots.glaze
  f.plank(3.2, 0.31, 1.32, 0.62, 0.035, 1.5, { colour: 0xb9a68e })
  for (const a of [-1, 1]) for (const b of [-1, 1]) f.plank(3.2 + a * 0.26, 0.15, 1.32 + b * 0.68, 0.055, 0.3, 0.055, { colour: 0xb98a55 })
  plan.wall(3.2, 1.32, 0.62, 1.5, { h: 0.75, clear: true })
  // Coat hooks on a rail by the door.
  f.plank(x1 - 0.014, 1.72, 4.78, 0.024, 0.09, 0.8, { colour: 0xcda26a })
  for (let i = 0; i < 4; i++) k.rod(steel, x1 - 0.03, 1.72, 4.5 + i * 0.187, x1 - 0.085, 1.735, 4.5 + i * 0.187, 0.006, { colour: 0xb8b8b8 })
  apron(k, matte, x1 - 0.075, 1.7, 4.5, 0x8c8159)
  apron(k, matte, x1 - 0.08, 1.7, 4.874, 0xb8ae96)

  // ------------------------------------------------------------ on walls and ceiling
  // The air conditioner over the photos, with its pipe along the wall.
  k.box(gloss, x0 + 0.115, 3.16, -2.02, 0.23, 0.3, 0.94, { colour: 0xf0f0ec, soft: 0.03 })
  k.box(gloss, x0 + 0.16, 3.045, -2.02, 0.17, 0.05, 0.8, { colour: 0xb9bcbc, soft: 0.01 })
  k.box(gloss, x0 + 0.234, 3.2, -1.7, 0.004, 0.02, 0.05, { colour: 0x4d8f6a })
  k.rod(gloss, x0 + 0.05, 3.06, -2.5, x0 + 0.05, 2.9, -4.4, 0.022, { colour: 0xe2e0da }).rod(gloss, x0 + 0.05, 2.9, -4.4, x0 + 0.05, 2.86, -5.24, 0.022, { colour: 0x4b4d50 })
  // Wires that somebody nailed along the wall.
  f.cable([[x0 + 0.012, 2.5, -0.2], [x0 + 0.012, 2.66, -1.2], [x0 + 0.012, 2.7, -2.4], [x0 + 0.012, 2.68, -4.02], [x0 + 0.012, 2.6, -4.12], [x0 + 0.012, 2.02, -4.13]], 0.0055, 0xd9d8d3)
  k.box(gloss, x0 + 0.02, 1.96, -4.13, 0.035, 0.085, 0.085, { colour: 0xe6e5e0, soft: 0.008 })
  f.cable([[x1 - 0.012, 4.02, -4.7], [x1 - 0.012, 3.3, -4.72], [x1 - 0.012, 2.86, -4.6], [x1 - 0.012, 2.82, -2.9], [x1 - 0.012, 2.86, -0.5], [x1 - 0.012, 2.84, 0.6]], 0.0055, 0xdad9d5)
  f.cable([[x0 + 0.03, 1.24, 3.26], [x0 + 0.03, 0.7, 3.3], [x0 + 0.1, 0.06, 3.42], [x0 + 0.4, 0.02, 3.9], [x0 + 0.75, 0.05, 4.3]], 0.011)
  f.cable([[x0 + 0.02, 1.54, 3.18], [x0 + 0.02, 2.4, 3.16], [x0 + 0.02, 3.4, 3.18], [x0 + 0.02, 4.3, 3.1]], 0.009, 0xd8d3c8)
  f.cable([[0.05, 0.03, -4.05], [-0.15, 0.008, -4.6], [0.35, 0.008, -4.95], [1.3, 0.008, -4.85], [2.6, 0.008, -5.0], [3.6, 0.01, -5.1], [3.66, 0.25, -5.12]], 0.005)
  f.cable([[0.35, 0.03, -4.2], [0.5, 0.008, -4.45], [0.2, 0.008, -4.8], [-0.3, 0.008, -4.7], [-0.05, 0.01, -4.3]], 0.0045)
  k.box(gloss, 0.62, 0.02, -4.93, 0.34, 0.036, 0.06, { colour: 0xe9e8e4, soft: 0.008, ry: 0.15 })
  // Bunting left from a birthday: cream thread, small flags of paper.
  const flags = [0xe58fa6, 0xf0cf6a, 0x8fbfd8, 0x9ccbb0, 0xe9a77d, 0xb9a2d0]
  const string = (a, b, sag, count) => {
    const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]
    f.cable(Array.from({ length: 9 }, (_, i) => at(i / 8)), 0.0016, 0xe4ddd0)
    for (let i = 0; i < count; i++) {
      const [x, y, z] = at((i + 0.5) / count), t = (i + 0.5) / count, way = Math.atan2(-(b[2] - a[2]), b[0] - a[0]), slope = Math.atan2(b[1] - a[1] - sag * 4 * (1 - 2 * t), Math.hypot(b[0] - a[0], b[2] - a[2]))
      const s = 0.1, geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute([-s / 2, 0, 0, 0, -s * 1.25, 0.006, s / 2, 0, 0], 3))
      geo.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 2))
      geo.setIndex([0, 1, 2])
      geo.computeVertexNormals()
      k.add(matte, geo, x, y, z, { ry: way + 0.25 * sin(i * 2.4), rz: slope, colour: flags[i % flags.length] })
    }
  }
  string([x0 + 0.04, 3.86, -1.75], [x0 + 0.04, 3.9, 0.62], 0.24, 12)
  string([x0 + 0.04, 3.86, -1.75], [-1.9, y1 - 0.45, -4.72], 0.34, 13)
  string([2.4, y1 - 0.44, -4.72], [x1 - 0.04, 3.7, -1.6], 0.4, 14)
  // Lamps over the tables, for the evening.
  for (const [x, z, y] of [[-1.95, -1.5, 2.06], [2.15, -1.5, 2.0]]) {
    f.cable([[x, y1, z], [x, y + 0.6, z], [x, y + 0.2, z]], 0.004, 0x26272a)
    k.add(on.shade, new T.LatheGeometry([[0.03, 0.2], [0.034, 0.16], [0.075, 0.12], [0.17, 0.02], [0.175, 0]].reverse().map(([a, b]) => new T.Vector2(a, b)), phone ? 16 : 28), x, y, z, { colour: 0xe9e6de })
    k.add(on.lamp, new T.SphereGeometry(0.036, 14, 10), x, y + 0.045, z)
  }
  // Only a bulb by the kilns.
  f.cable([[-2.2, y1, 3.1], [-2.2, 3.3, 3.1], [-2.2, 2.62, 3.1]], 0.004, 0x26272a)
  k.rod(gloss, -2.2, 2.56, 3.1, -2.2, 2.64, 3.1, 0.016, { colour: 0x2a2b2e }).add(on.lamp, new T.SphereGeometry(0.036, 14, 10), -2.2, 2.525, 3.1)
  // What stands on the floor and comes from brutentsThings.js: nobody walks through a drum.
  for (const [x, z, r, h] of [[-3.4, 0.36, 0.25, 0.62], [-3.42, -0.22, 0.16, 0.32], [-3.12, 0.12, 0.13, 0.22], [-0.24, -3.42, 0.14, 0.26], [-1.72, 4.68, 0.16, 0.5], [-1.18, 4.8, 0.16, 0.5]]) plan.round(x, z, r, { h, clear: true })
  for (const [x, z, w, d, h] of [[-3.5, -4.36, 0.36, 0.74, 0.9], [0.33, 5.48, 0.52, 0.42, 0.65], [0.84, 5.42, 0.34, 0.5, 0.45], [-3.2, 3.12, 0.32, 0.32, 0.14]]) plan.wall(x, z, w, d, { h, clear: true })
  // A broom by the door.
  k.rod(grain, 1.18, 0.2, z1 - 0.1, 1.2, 1.42, z1 - 0.03, 0.012, { colour: 0xcfa36a })
  k.box(matte, 1.175, 0.12, z1 - 0.1, 0.3, 0.17, 0.05, { colour: 0xb58a4a, soft: 0.012 })
  return { chairs, nook, counter, long, strong, sets, own, racks, sill: opening.y0 + 0.027, board: { x: x0 + 0.137, y: 1.74, z0: -1.95, z1: 0.35 }, corner: { x: 3.42, z: -5.36, boards: [0.2, 0.62, 1.04] }, bench: { y: 0.328, x: 3.2, z: 1.32 }, glaze: g, chest: { x: 3.42, y: 0.515, z: 3.2 }, low: { y: 0.259, x: -1.95 } }
}

// An apron on its hook: linen that falls in long folds.
function apron(k, m, x, y, z, colour) {
  const p = [], uv = [], idx = [], n = 14, rows = 9
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= n; i++) {
    const v = j / rows, u = (i / n) * 2 - 1, w = 0.02 + 0.13 * Math.min(1, v * 1.7) ** 0.7
    p.push(-0.02 - 0.03 * v * (1 + sin(u * 9 + 1)) - 0.012 * sin(u * 17), -v * 0.86 - 0.02 * sin(u * 4), u * w)
    uv.push(0, 0)
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
    const a = j * (n + 1) + i, b = a + n + 1
    idx.push(a, b, a + 1, a + 1, b, b + 1)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  k.add(m, g, x, y, z, { colour })
}

// ------------------------------------------------------------------ the hours of the day
function tone({ common, view, linen, on, ambient, fill, sun, kiln, wheel }) {
  const c = (hex) => new T.Color(hex), out = new T.Color(), tmp = new T.Color(), at = new T.Vector3()
  // How far the sun is up (degrees): colours of the sky from night to day.
  const hours = [
    [-14, c(0x03060f), c(0x070b16), c(0x05070c), 0],
    [-5, c(0x14223e), c(0x6d5a5c), c(0x2a2b34), 0.1],
    [2, c(0x4a6c98), c(0xe0a77e), c(0x7d6c66), 0.42],
    [12, c(0x5c8fc4), c(0xc4dbf0), c(0xb6b2a9), 0.86],
    [32, c(0x5b93cf), c(0xb4d5f3), c(0xcdcbc4), 1],
    [70, c(0x5b93cf), c(0xb4d5f3), c(0xd2cfc8), 1],
  ]
  const mix = (e, k, to) => {
    let i = 0
    while (i < hours.length - 2 && e > hours[i + 1][0]) i++
    const t = max(0, min(1, (e - hours[i][0]) / (hours[i + 1][0] - hours[i][0])))
    return k === 4 ? hours[i][4] + (hours[i + 1][4] - hours[i][4]) * t : to.copy(hours[i][k]).lerp(hours[i + 1][k], t)
  }
  return (share) => {
    const h = share * 24, up = h > 5 && h < 21 ? sin(((h - 6) / 13.5) * PI) * 52 : -16, low = h <= 6 ? (h - 6) * 11 : h >= 19.5 ? (19.5 - h) * 11 : up
    const height = max(-16, low), turn = ((-43 + 12 * (h - 6) + 1.5 * (h - 6) ** 2) * PI) / 180, bright = mix(height, 4)
    mix(height, 1, view.zenith.value).multiplyScalar(1.9)
    mix(height, 2, view.horizon.value).multiplyScalar(1.85)
    mix(height, 3, view.ground.value).multiplyScalar(1.16)
    view.night.value = max(0, min(1, (6 - height) / 12))
    // The sun, warm when it is low, gone when it has passed the corner of the house.
    const e = (max(1, height) * PI) / 180, before = abs(turn) < 1.45
    at.set(sin(turn) * cos(e), sin(e), -cos(turn) * cos(e))
    view.sunAt.value.copy(at)
    out.set(0xffb070).lerp(tmp.set(0xfff0da), min(1, max(0, height) / 26))
    const strong = before ? min(1, max(0, height) / 9) * min(1, (1.45 - abs(turn)) * 4) : 0
    view.sunGlow.value.copy(out).multiplyScalar(0.55 * min(1, max(0, height + 4) / 14))
    sun.color.copy(out)
    sun.intensity = 6.2 * strong
    sun.visible = true
    sun.position.copy(sun.target.position).addScaledVector(at, 16)
    fit(sun, at)
    common.sunWide.value = 0.0052 / ((sun.shadow.camera.right - sun.shadow.camera.left) * max(0.3, -at.z))
    // Through the panes comes the colour of the sky.
    const day = common.dayLight.value.copy(view.horizon.value).multiplyScalar(0.555).lerp(tmp.setRGB(bright, bright, bright), min(1, bright * 1.05)).multiplyScalar(bright > 0.9 ? 1 : 0.98)
    linen.sunBehind.value.copy(sun.color).multiplyScalar(0.62 * strong * max(0, -at.z))
    const dark = 1 - min(1, bright * 1.7)
    common.lampLight.value.setRGB(1, 1, 1).multiplyScalar(dark)
    on.lamp.emissiveIntensity = dark * 6
    on.shade.emissiveIntensity = dark * 0.55
    common.shine.value = 0.16 + 0.84 * bright
    const glow = kiln.hot * dark * 0.3
    for (const m of [...Object.values(kiln.skins), wheel.steel]) m.envMapIntensity = 0.34 + 0.66 * bright
    // Everything that moves.
    ambient.color.copy(day).multiplyScalar(0.96).add(tmp.setRGB(0.42 + glow, 0.27 + glow * 0.4, 0.16).multiplyScalar(dark))
    ambient.groundColor.copy(day).multiplyScalar(0.62).add(tmp.setRGB(0.16, 0.1, 0.06).multiplyScalar(dark))
    ambient.intensity = 1.9
    fill.color.copy(day).add(tmp.setRGB(0.3, 0.19, 0.1).multiplyScalar(dark))
    fill.intensity = 1.3
  }
}
// The shadow picture of the sun holds the whole room, seen from the sun.
const corner = new T.Vector3(), turned = new T.Matrix4(), above = new T.Vector3(0, 1, 0), zero = new T.Vector3()
function fit(sun, at) {
  turned.lookAt(at, zero, above).invert()
  let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity, n = Infinity, f = -Infinity
  for (const x of [x0 - 0.1, x1 + 0.1]) for (const y of [0, y1]) for (const z of [z0 - 0.4, z1]) {
    corner.set(x, y, z).sub(sun.target.position).applyMatrix4(turned)
    a = min(a, corner.x)
    b = max(b, corner.x)
    c = min(c, corner.y)
    d = max(d, corner.y)
    n = min(n, corner.z)
    f = max(f, corner.z)
  }
  Object.assign(sun.shadow.camera, { left: a, right: b, bottom: c, top: d, near: max(0.1, 16 - f - 0.5), far: 16 - n + 0.5 })
  sun.shadow.camera.updateProjectionMatrix()
}

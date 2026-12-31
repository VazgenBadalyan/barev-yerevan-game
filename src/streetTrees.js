import * as T from 'three'
import { renderer, scene, phone, planted, smoothGraphics } from './engine.js'
import { elevation } from './elevation.js'
import { winter } from './season.js'
import { grow, kinds as plants, species, nameOf, tuft } from './treeShapes.js'
import { capped, chance, lawns } from './treePlan.js'
import { groundNoise, side } from './groundNoise.js'
import { east, size as tile, south } from './streets.js'
import { furnished } from './yardPlan.js'
import { cinemaFloor } from './sightsouthGround.js'
import { railFloor } from './railwayPlan.js'
import { drawn, poseOf, touched } from './breaking.js'
import { hideCard, stumps, treeThings } from './fallenTrees.js'
import { cardGeometry, cardMaterial, foliageMaterial, foliageShadow, leafGeometry, leafPicture, photographer, reach, views, wind } from './foliage.js'

// All trees, hedges and bushes of the city. Those around the player share one
// batch and one draw call, with a detailed version close by and a plain one up
// to a hundred metres. Beyond that every tree is one picture turned to the camera.
const most = phone ? 420 : 1300
let kit
function nursery() {
  if (kit) return kit
  const map = leafPicture(phone),
    first = {},
    shapes = []
  for (const [name, s] of Object.entries(species)) {
    first[name] = shapes.length
    for (let v = 0; v < s.variants; v++) shapes.push({ name, variant: v, height: s.h })
  }
  const plain = foliageMaterial(map, false),
    album = photographer(renderer, shapes.length, phone, plain)
  kit = {
    first,
    shapes,
    album,
    plain,
    leaves: foliageMaterial(map, !phone),
    shade: foliageShadow(map),
    far: cardMaterial(album.texture, album.lines, !phone),
    card: cardGeometry(),
    season: winter.value,
  }
  kit.card.computeBoundingSphere()
  return kit
}
// What the trees nearby and those further away are drawn with.
export const foliage = () => nursery()
// Grown when the first one of its kind is planted.
function shape(i) {
  const s = nursery().shapes[i]
  if (!s.near) {
    s.near = leafGeometry(grow(s.name, s.variant, true))
    s.middle = leafGeometry(grow(s.name, s.variant, false))
    s.frame = kit.album.add(i, s.near, kit.plain, s.height)
  }
  return s
}
// Where a tree stands and how it is turned, for whoever lets it fall.
export const looks = (t) => plan(t)
// [x, z, height, kind, limed or angle of a hedge, 1 for a blue spruce]. What a tree needs to be drawn is
// worked out once and kept with it.
function plan(t) {
  if (t.look) return t.look
  const [x, z, h, kind, extra = 0, blue = 0] = t,
    name = nameOf(kind),
    low = kind >= 13
  const i = nursery().first[name] + Math.floor(chance(x * 1.7 + z) * species[name].variants)
  return (t.look = {
    i,
    x,
    y: t.y ?? elevation(x, z) - 0.04,
    z,
    scale: h / species[name].h,
    turn: low ? extra : (t.turn ?? chance(x + z * 0.3) * 6.283),
    light: 0.87 + 0.27 * chance(x * 0.7 - z),
    warm: blue ? -2 : 0.22 + 0.56 * chance(z * 1.3 + x * 0.21),
    lime: low ? 0 : extra,
    stretch: t.stretch ?? 1,
    // Every two metres stands a piece of a cut hedge: long enough to touch the next one.
    long: kind === plants.hedge ? 1.02 : h / species[name].h,
    // A cut hedge follows the ground, or its pieces stand like a stair on a slope.
    lean: kind === plants.hedge ? (elevation(x + Math.cos(extra), z - Math.sin(extra)) - elevation(x - Math.cos(extra), z + Math.sin(extra))) / 2 : 0,
  })
}

// One picture for each tree of a tile, in one draw call.
export function farTrees(group, points) {
  if (!points.length) return
  const { far, card } = nursery()
  const batch = new T.InstancedMesh(card, far, points.length)
  const box = new T.Box3(),
    v = new T.Vector3()
  const data = batch.instanceMatrix.array
  for (const [k, t] of points.entries()) {
    const q = plan(t),
      s = shape(q.i)
    data.set([s.frame * s.height * q.scale, q.turn, q.i * views, 0, q.light, q.warm, 0, 0, 0, 0, 0, 0, q.x, q.y, q.z, 1], k * 16)
    box.expandByPoint(v.set(q.x, q.y, q.z))
    box.expandByPoint(v.set(q.x, q.y + t[2], q.z))
  }
  batch.boundingSphere = box.getBoundingSphere(new T.Sphere())
  batch.boundingSphere.radius += 6
  batch.raycast = () => {}
  batch.name = 'Trees far away'
  group.add(batch)
  return batch
}

const { plane, elm, ash, maple, mulberry } = plants
const leafy = [plane, plane, elm, ash, maple, mulberry]
const at = new T.Vector3(),
  size = new T.Vector3(),
  facing = new T.Quaternion(),
  angles = new T.Euler()
const t = new T.Object3D(),
  tint = new T.Color(),
  leaning = new Array(16),
  risen = new T.Matrix4(),
  upright = new T.Matrix4().elements
export function forest() {
  let batch, ids, landmarks, known = 0, felled = 0
  const spots = [], arrived = [], courtyard = []
  let story
  const kinds = new Map()
  function geometry(i, middle) {
    const key = i * 2 + (middle ? 1 : 0)
    if (!kinds.has(key)) {
      const g = shape(i)[middle ? 'middle' : 'near'],
        need = g.attributes.position.count
      const room = batch.unusedVertexCount,
        spare = batch.unusedIndexCount
      if (need > room || g.index.count > spare)
        batch.setGeometrySize(batch._maxVertexCount + Math.max(need, 16000), batch._maxIndexCount + Math.max(g.index.count, 36000))
      kinds.set(key, batch.addGeometry(g))
    }
    return kinds.get(key)
  }
  function start() {
    const { leaves, shade } = nursery()
    batch = new T.BatchedMesh(most, 24000, 54000, leaves)
    batch.customDepthMaterial = shade
    batch.castShadow = batch.receiveShadow = true
    batch.frustumCulled = false
    batch.raycast = () => {}
    batch.name = 'Trees nearby'
    const g = geometry(0, true)
    ids = Array.from({ length: most }, () => batch.addInstance(g))
    for (const id of ids) batch.setVisibleAt(id, false)
    batch.setColorAt(ids[0], tint)
    scene.add(batch)
  }
  // The matrix of a tree that a car has knocked over or shaken.
  function lean(q) {
    const l = plan(q)
    t.matrix.fromArray(poseOf(q.thing, leaning))
    // A bush stands in a pot, and that is what fell.
    if (q.rise) t.matrix.multiply(risen.makeTranslation(0, q.rise, 0))
    t.matrix.scale(size.set(l.long, l.scale * l.stretch, l.scale))
  }
  function fallen() {
    for (const { tree, ids: places } of touched) {
      // What stands again is drawn anew with all others.
      if (!tree || !places || !(tree.thing.down || tree.thing.bent)) continue
      lean(tree)
      for (const id of places) batch.setMatrixAt(id, t.matrix)
    }
  }
  const updateStumps = stumps(scene)
  let used = 0
  // Fills the batch anew when the player has walked on.
  function fill(points, p) {
    if (!batch) start()
    const near = reach.value.z * 1.05 + 8,
      far = reach.value.w * 1.05 + 8,
      inner = reach.value.z * 0.9 - 8
    const rows = []
    for (const q of points) {
      if (q.thing) q.thing.ids = undefined
      // Cleared from the road, only its stump is left.
      if (q.thing?.down?.gone) continue
      const d = Math.hypot(q[0] - p.x, q[1] - p.z)
      if (d < far) rows.push([d, q])
    }
    if (rows.length > most * 0.8) rows.sort((a, b) => a[0] - b[0])
    let n = 0
    const put = (q, middle) => {
      if (n === most) return
      const id = ids[n++],
        l = plan(q)
      if (q.thing?.down || q.thing?.bent) {
        // A car has hit it. Remember its place in the batch, it may still move.
        lean(q)
        ;(q.thing.ids ??= []).push(id)
      } else {
        t.position.set(l.x, l.y, l.z)
        t.rotation.y = l.turn
        t.scale.set(l.long, l.scale * l.stretch, l.scale)
        t.updateMatrix()
        if (l.lean) t.matrix.elements[1] = l.lean * l.long
      }
      batch.setGeometryIdAt(id, geometry(l.i, middle))
      batch.setMatrixAt(id, t.matrix)
      batch.setColorAt(id, tint.setRGB(l.light, l.warm, (middle ? 1 : 0) + l.lime * 0.5))
      batch.setVisibleAt(id, true)
    }
    for (const [d, q] of rows) {
      if (d < near) put(q, false)
      if (d > inner) put(q, true)
    }
    for (let k = n; k < used; k++) batch.setVisibleAt(ids[k], false)
    used = n
  }
  // Single trees at the sights. They are planted one by one while the city is built.
  function sights() {
    if (known === planted.length) return
    const added = planted.slice(known)
    known = planted.length
    const first = spots.length
    for (const mark of added) {
      const { inst, h, type, lime = 0 } = mark
      inst.updateWorldMatrix(true, false)
      inst.matrixWorld.decompose(at, facing, size)
      const { x, y, z } = at,
        kind = type === 1 ? leafy[Math.floor(chance(x * 0.31 + z) * leafy.length)] : type
      mark.spot = Object.assign([x, z, capped(kind, h * size.x), kind, lime], { y, turn: angles.setFromQuaternion(facing, 'YXZ').y, stretch: size.y / size.x })
      if (mark.story) courtyard.push(mark.spot)
      else spots.push(mark.spot)
    }
    // The story courtyard is built in one pass. Its own group hides these
    // cards at street level in Avan. Do not register them as city obstacles.
    if (!story && courtyard.length) {
      story = added.find(mark => mark.story).story
      farTrees(story, courtyard).frustumCulled = false
    }
    if (first === spots.length) return
    landmarks?.parent?.remove(landmarks)
    landmarks?.dispose()
    landmarks = farTrees(new T.Group(), spots)
    landmarks.frustumCulled = false
    scene.add(landmarks)
    // Those that stood already have a new picture, and what lies there has none.
    for (const [nth, { thing, rise }] of spots.entries()) if (thing && !rise) hideCard(Object.assign(thing, { cards: landmarks, nth }))
    const fresh = spots.slice(first)
    treeThings(fresh, looks, landmarks, first)
    // What belongs to a tree but is drawn on its own falls with it, see breaking.js.
    for (const { heart, spot } of added) if (heart && spot.thing) Object.assign(spot.thing, { parts: [heart], frame: upright })
    arrived.push(...fresh)
  }
  const tufts = grass()
  return {
    fill(points, p) {
      fill(points.concat(story?.visible ? courtyard : spots), p)
      updateStumps()
    },
    get count() {
      return used
    },
    // Trees at the sights that have come since somebody last asked, see plantSights().
    arrivals: () => (arrived.length ? arrived.splice(0) : arrived),
    // "net" is there when the player is in the city, "open" tells which places are free.
    update(p, time, net, open) {
      sights()
      if (felled !== drawn.trees) for (const { thing, rise } of spots) if (thing && !rise) hideCard(thing)
      felled = drawn.trees
      if (touched.size) fallen()
      wind.value = time
      reach.value.set(p.x, p.z, smoothGraphics ? 20 : 34, smoothGraphics ? 54 : 94)
      if (kit && kit.season !== winter.value) {
        kit.season = winter.value
        kit.album.again()
      }
      tufts(p, net, open)
    },
  }
}
// How far the lists for "fill" have to reach.
export const treeRange = () => (smoothGraphics ? 54 : 94) * 1.05 + 8

// Grass on the lawns around the player. It ends before anybody can see that.
function grass() {
  const cell = 0.56,
    wide = phone ? 9 : 14
  let mesh, noise, lawn, x0 = Infinity, z0 = Infinity
  const ground = new Map()
  // The picture that also makes the ground patchy.
  const cloud = (x, z, scale, channel) => {
    const at = (v) => ((Math.floor(v * scale * side) % side) + side) % side
    return noise[(at(z - south) * side + at(x - east)) * 4 + channel] / 255
  }
  return (p, streets, open) => {
    // No grass grows on the courts and sand boxes of a tile that has just come. Only
    // after a jump does this happen near the player.
    while (furnished.length) {
      const [i, j] = furnished.pop()
      if (Math.max(Math.abs((i + 0.5) * tile - p.x), Math.abs((j + 0.5) * tile - p.z)) > tile / 2 + wide + 4) continue
      ground.clear()
      x0 = Infinity
    }
    // In winter it lies under the snow.
    if (!streets || winter.value > 0.5) {
      if (mesh) mesh.visible = false
      return
    }
    const x = Math.round(p.x / 3) * 3,
      z = Math.round(p.z / 3) * 3
    if (mesh && x === x0 && z === z0) {
      mesh.visible = mesh.count > 0
      return
    }
    x0 = x
    z0 = z
    if (!mesh) {
      noise = groundNoise().image.data
      lawn = lawns(streets, open)
      mesh = new T.InstancedMesh(leafGeometry(tuft()), nursery().leaves, Math.ceil((2 * wide) / cell + 1) ** 2)
      mesh.frustumCulled = false
      mesh.receiveShadow = true
      mesh.raycast = () => {}
      mesh.name = 'Grass'
      mesh.setColorAt(0, tint)
      scene.add(mesh)
    }
    if (ground.size > 12000) ground.clear()
    let n = 0
    const a = Math.floor((x - wide) / cell),
      b = Math.floor((z - wide) / cell),
      many = Math.ceil((2 * wide) / cell)
    for (let i = a; i <= a + many; i++)
      for (let j = b; j <= b + many; j++) {
        const key = i * 65536 + j
        let q = ground.get(key)
        if (q === undefined) {
          const u = (i + chance(i * 0.37 + j * 1.91)) * cell,
            v = (j + chance(i * 1.13 + j * 0.57)) * cell
          const patchy = (cloud(u, v, 0.043, 1) - 0.46) * 0.2,
            // Yards are trodden, and some have old asphalt, as the ground draws it.
            yard = lawn.yard(u, v),
            bare = yard && cloud(u, v, 0.0061, 3) + patchy * 1.7 > 0.545
          const green = bare ? 0 : lawn(u, v, patchy - (yard ? 0.07 : 0.01)),
            luck = chance(u * 3 + v)
          if (cinemaFloor(u, v) || railFloor(u, v)) q = null
          else if (green > luck * 0.8) {
            // The gardeners water and cut the parks. All other grass is high and olive.
            const kept = lawn.watered(u, v)
            q = [u, elevation(u, v), v, (0.6 + 0.35 * green + 0.4 * chance(u + v)) * (kept ? 1 : 1 + 0.9 * chance(u * 0.7 - v) ** 3), kept ? 0.3 + 0.35 * chance(u) : 0.72 + 0.5 * chance(u), !kept && chance(u - v * 2) < 0.16 ? 0.5 : 0]
          } else {
            // Waste land has single tufts of dry stalks.
            const stalks = bare || yard ? 0 : lawn.dry(u, v, patchy * 1.6)
            q = stalks * 0.62 > luck ? [u, elevation(u, v), v, 0.4 + 0.95 * chance(u + v) ** 2, 0.6, 0.5] : null
          }
          ground.set(key, q)
        }
        const d = q ? Math.hypot(q[0] - x, q[2] - z) / wide : 1
        if (d >= 1) continue
        t.position.set(q[0], q[1], q[2])
        t.rotation.y = q[0] * 7
        t.scale.set(1, q[3] * Math.min(1, 2.6 - 2.5 * d), 1)
        t.updateMatrix()
        mesh.setMatrixAt(n, t.matrix)
        mesh.setColorAt(n++, tint.setRGB((q[5] ? 0.72 : 0.68) + 0.24 * chance(q[2]), q[5] ? 0.4 : q[4], q[5]))
      }
    mesh.count = n
    mesh.visible = n > 0
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true
  }
}

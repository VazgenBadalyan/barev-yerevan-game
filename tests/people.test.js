import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import * as T from 'three'
import sharp from 'sharp'
import data from '../src/peopleData.json' with { type: 'json' }
import { names, thin, summerBody, winterBody, PersonBody } from '../src/peopleBody.js'
import { counts, lookOf, skins } from '../src/peopleLooks.js'
import { legOf, peopleStride } from '../src/peopleStride.js'
import { restPose, walkPose } from '../src/peopleWalk.js'
import { peopleMaterial } from '../src/peopleMaterial.js'
import { Joint } from '../src/joint.js'

// Aram has a model of his own, see hero.js. These are the people he meets.
const files = [...names]
const path = (name) => new URL(`../public/models/${name}.glb`, import.meta.url)
const kinds = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }
const width = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }
const cache = new Map()
function read(name) {
  if (cache.has(name)) return cache.get(name)
  const b = readFileSync(path(name)), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n)), bin = b.subarray(28 + n)
  const { primitives } = j.meshes[0]
  const attribute = (i) => {
    const a = j.accessors[i], v = j.bufferViews[a.bufferView], K = kinds[a.componentType], size = width[a.type]
    assert.ok(!v.byteStride || v.byteStride === size * K.BYTES_PER_ELEMENT)
    const from = bin.byteOffset + (v.byteOffset ?? 0) + (a.byteOffset ?? 0)
    return new T.BufferAttribute(new K(bin.buffer.slice(from, from + a.count * size * K.BYTES_PER_ELEMENT)), size, !!a.normalized)
  }
  const g = new T.BufferGeometry(), given = { POSITION: 'position', NORMAL: 'normal', TEXCOORD_0: 'uv', JOINTS_0: 'skinIndex', WEIGHTS_0: 'skinWeight' }
  for (const [key, i] of Object.entries(primitives[0].attributes)) g.setAttribute(given[key] ?? key.toLowerCase(), attribute(i))
  g.setIndex(attribute(primitives[0].indices))
  const pictures = j.images.map((q) => { const v = j.bufferViews[q.bufferView]; return bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength) })
  const out = { json: j, g, primitives, pictures }
  cache.set(name, out)
  return out
}
const each = (a) => Array.from({ length: a.count }, (_, i) => i)

test('Ten figures are one mesh each, small enough for the street and for a phone', async () => {
  let bytes = 0
  for (const name of files) {
    const { json, g, primitives, pictures } = read(name)
    bytes += statSync(path(name)).size
    assert.equal(json.meshes.length, 1)
    assert.equal(primitives.length, 1, name)
    for (const key of ['position', 'normal', 'uv', 'skinIndex', 'skinWeight', '_zone', '_face']) assert.ok(g.attributes[key], name + ' ' + key)
    // A file holds two people, of whom one is drawn.
    const drawn = [[1, 2], [1, 2, 11]].map((wear) => summerBody('count-' + name, g, wear).userData.levels[0][1] / 3)
    for (const n of drawn) assert.ok(n < 12800, `${name} ${n}`)
    assert.ok(g.attributes.position.count < 10500)
    assert.equal(pictures.length, 2)
    // Four bytes to a corner, as in every model here: the release tool narrows them, and its test reads them so.
    assert.ok(g.index.array instanceof Uint32Array, name)
    for (const p of pictures) assert.ok((await sharp(p).metadata()).width <= 2048)
  }
  assert.ok(bytes < 11e6, bytes + ' bytes')
})

test('Every corner hangs on joints that exist, and every figure stands on its sole', () => {
  for (const name of files) {
    const { g } = read(name), { skinIndex, skinWeight, position } = g.attributes, own = data[name], list = Object.keys(own.joints)
    assert.equal(list.length, 22)
    let low = Infinity
    for (const i of each(position)) {
      let sum = 0
      for (let c = 0; c < 4; c++) {
        const w = skinWeight.getComponent(i, c)
        sum += w
        if (w > 0) assert.ok(skinIndex.getComponent(i, c) < 22)
      }
      assert.ok(Math.abs(sum - 1) < 0.02, `${name} ${i} ${sum}`)
      low = Math.min(low, position.getY(i))
    }
    assert.ok(Math.abs(low - own.sole) < 0.006, `${name} ${low} ${own.sole}`)
    for (const [key, at] of Object.entries(own.joints)) if (key.endsWith('_L')) {
      const other = own.joints[key.slice(0, -1) + 'R']
      assert.ok(Math.abs(at[0] + other[0]) < 0.02 && Math.abs(at[1] - other[1]) < 0.02, name + ' ' + key)
    }
  }
})

test('Every file holds two people with a face and hair of their own', async () => {
  for (const [n, name] of names.entries()) {
    const { g, pictures } = read(name), { uv, _zone: zone } = g.attributes, [dx, dy] = data[name].twin
    const hair = (wear) => { const body = summerBody('twin-' + n, g, wear), seen = new Set(), all = body.index.array; for (let i = 0; i < body.userData.levels[0][1]; i++) seen.add(zone.getW(all[i])); return seen }
    assert.ok(hair([]).has(10) && !hair([]).has(11), name)
    assert.ok(hair([11]).has(11) && !hair([11]).has(10), name)
    // The second face lies inside the picture and differs from the first.
    const { data: p, info } = await sharp(pictures[0]).raw().toBuffer({ resolveWithObject: true })
    let sum = 0, count = 0
    for (const i of each(uv)) if (zone.getZ(i) === 254) {
      const u = uv.getX(i) + dx, v = uv.getY(i) + dy
      assert.ok(u >= 0 && u <= 1 && v >= 0 && v <= 1)
      const at = (a, b) => (Math.min(info.height - 1, Math.floor(b * info.height)) * info.width + Math.min(info.width - 1, Math.floor(a * info.width))) * info.channels
      sum += Math.abs(p[at(uv.getX(i), uv.getY(i))] - p[at(u, v)]); count++
    }
    assert.ok(count > 1000 && sum / count > 4, `${name} ${count} ${sum / count}`)
  }
  for (let n = 0; n < 10; n++) for (const who of [false, true]) for (let k = 0; k < 6; k++) assert.equal(lookOf(n, k, 1, who).wear.includes(11), who)
})

test('Distant faces keep texture seams, tied corners and the first winding', () => {
  // 0 and 1 are equidistant from 2 in the same cell. 1 occurs first,
  // and 2 belongs to a different material. The last two faces share a
  // minimum and sum but have different corners.
  const position = new T.Float32BufferAttribute([
    -0.01, 0, 0, 0.01, 0, 0, 0, 0, 0,
    1, 0, 0, 0, 1, 0, -1, 0, 0, 0, -1, 0,
  ], 3)
  const uv = new T.BufferAttribute(new Float32Array(14), 2)
  const _zone = new T.Float32BufferAttribute([0, 0, 1, 0, 0, 0, 0], 1)
  const faces = [1, 3, 4, 0, 4, 3, 0, 1, 2, 2, 4, 3, 0, 4, 5, 1, 3, 6]
  assert.deepEqual([...thin({ position, uv, _zone }, faces)], [1, 3, 4, 2, 4, 3, 1, 4, 5, 1, 3, 6])
})

test('Far away a person has few triangles and still the same outline', () => {
  for (const [n, name] of names.entries()) {
    const body = summerBody(n, read(name).g, [1, 2]), [near, middle, far] = body.userData.levels
    assert.ok(middle[1] <= near[1] && far[1] < near[1] * 0.42, `${name} ${near[1] / 3} ${far[1] / 3}`)
    assert.ok(far[1] / 3 < 4500)
    const box = ([start, length]) => { const b = new T.Box3(), v = new T.Vector3(); for (let i = start; i < start + length; i++) b.expandByPoint(v.fromBufferAttribute(body.attributes.position, body.index.array[i])); return b }
    const a = box(middle), b = box(far)
    assert.ok(a.min.distanceTo(b.min) < 0.07 && a.max.distanceTo(b.max) < 0.07, name)
  }
})

test('A copy with fewer triangles, as the photographer makes it, gets its levels again', () => {
  const body = summerBody(4, read(names[4]).g), one = new PersonBody(body, new T.MeshBasicMaterial())
  one.updateMatrixWorld()
  const cut = body.clone(), keep = []
  for (let i = 0; i < cut.index.count; i += 3) if (cut.attributes.position.getY(cut.index.array[i]) < 0.6) keep.push(...cut.index.array.slice(i, i + 3))
  cut.setIndex(keep)
  one.geometry = cut
  const camera = new T.PerspectiveCamera(60)
  camera.position.z = 2
  camera.updateMatrixWorld()
  one.onBeforeRender(null, null, camera)
  const { start, count } = cut.drawRange
  assert.equal(start, 0)
  assert.ok(count > 1000 && count < body.userData.levels[0][1])
  for (let i = 0; i < count; i++) assert.ok(cut.attributes.position.getY(cut.index.array[i]) < 0.75)
  // The figure that everybody else wears is as it was.
  assert.equal(body.userData.of, body.index)
})

test('Winter puts a coat over the summer figure and leaves head, hands and shoes', () => {
  for (const [n, name] of names.entries()) {
    const base = summerBody(n, read(name).g, []), g = winterBody(base, n), { uv, position, _zone: zone } = g.attributes, seen = new Set()
    assert.equal(g, winterBody(base, n))
    for (const i of g.index.array) assert.ok(i < position.count)
    let hands = 0
    for (const i of each(position)) {
      const panel = Math.round(-uv.getX(i))
      if (panel > 1) { seen.add(panel); continue }
      const kind = zone.getX(i)
      if (kind === 3) seen.add('shoes')
      if (kind === 6) seen.add('eyes')
      if (kind === 0 && position.getY(i) < 0) hands++
    }
    assert.ok(seen.has(4) && seen.has('shoes') && seen.has('eyes') && hands > 200, name)
    assert.ok((seen.has(2) && seen.has(5)) || (seen.has(3) && seen.has(6)), name)
  }
})

// Joints of a figure as the game builds them.
function skeleton(name) {
  const above = { Hips: null, Spine: 'Hips', Chest: 'Spine', Head: 'Chest', UpperArm: 'Chest', LowerArm: 'UpperArm', Hand: 'LowerArm', Fingers: 'Hand', Tips: 'Fingers', UpperLeg: 'Hips', LowerLeg: 'UpperLeg', Foot: 'LowerLeg', Toes: 'Foot' }
  const bones = {}, { joints } = data[name]
  for (const key of Object.keys(joints)) (bones[key] = new T.Bone()).rotation.order = 'YXZ'
  for (const [key, at] of Object.entries(joints)) {
    const [part, side] = key.split('_'), up = above[part], parent = up && (joints[up] ? up : `${up}_${side}`)
    bones[key].position.fromArray(at)
    if (parent) { bones[key].position.sub(new T.Vector3().fromArray(joints[parent])); bones[parent].add(bones[key]) }
  }
  return bones
}

test('The standing foot stays where it was put, for every figure and speed', () => {
  for (const name of files) for (const speed of [0.8, 1.2, 1.5]) {
    const own = data[name], skirt = [5, 7, 9].includes(names.indexOf(name)), leg = legOf(own.joints)
    const step = peopleStride(leg, { floor: own.sole, hero: name === 'aram', skirt })
    const [thigh, knee, ankle] = [1, 2, 3].map(() => ({ rotation: { x: 0, y: 0 } }))
    let gone = 0, held = 0, first
    const dt = 1 / 120
    for (let i = 0; i < 480; i++) {
      step.advance(dt, speed, 1)
      gone += speed * dt
      step.pose(0, thigh, knee, ankle, null, 0, 1)
      const turn = (y, z, a) => [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)]
      const [ky, kz] = turn(leg.knee[1] - leg.thigh[1], leg.knee[2] - leg.thigh[2], thigh.rotation.x), [ay, az] = turn(leg.ankle[1] - leg.knee[1], leg.ankle[2] - leg.knee[2], thigh.rotation.x + knee.rotation.x)
      const pitch = thigh.rotation.x + knee.rotation.x + ankle.rotation.x, sole = step.height() + leg.thigh[1] + ky + ay - step.sole
      const lower = Math.min(...[-0.067, leg.toe[2] - leg.ankle[2]].map((z) => { const [y] = turn(-step.sole, z, pitch); return sole + y + step.sole }))
      assert.ok(lower > -0.03 + Math.min(0, sole), `${name} ${speed} foot in the ground ${lower}`)
      if (Math.abs(pitch) < 0.01 && Math.abs(lower) < 0.004) {
        const z = gone + kz + az
        first ??= z
        held++
        assert.ok(Math.abs(z - first) < 0.004, `${name} ${speed} slides ${z - first}`)
      } else first = undefined
    }
    assert.ok(held > 40, `${name} ${speed} ${held}`)
  }
})

test('Hands pass the hips and never go through the body', () => {
  const hand = new T.Vector3()
  for (const name of files) {
    const bones = skeleton(name), { female } = data[name]
    for (let k = 0; k < 40; k++) for (const amount of [0, 0.5, 1]) {
      restPose(bones, { time: k * 0.7, serial: k, speaking: 0, still: 1 - amount, mobile: true })
      walkPose(bones, k / 40, amount, 0, female, 1)
      bones.Hips.updateMatrixWorld(true)
      for (const side of [1, -1]) {
        const n = side > 0 ? '_L' : '_R'
        hand.setFromMatrixPosition(bones['Hand' + n].matrixWorld)
        // In front of the body it may come nearer to the middle.
        assert.ok(hand.x * side > (Math.abs(hand.z) < 0.17 ? 0.17 : 0.07), `${name} ${k} ${amount} hand at ${hand.x}`)
        assert.ok(Math.abs(hand.z) < 0.45 && hand.y < 0.17, `${name} ${k} hand ${hand.y} ${hand.z}`)
      }
    }
  }
})

test('Ten kinds of passers-by wear at least five looks each, in the colours of a town', () => {
  assert.equal(names.length, 10)
  const seen = new Set()
  for (let n = 0; n < 10; n++) {
    assert.ok(counts[n] >= 5)
    for (let k = 0; k < counts[n]; k++) {
      const look = lookOf(n, k)
      seen.add(n + ':' + [look.hair, look.top, look.bottom].join())
      for (const key of ['hair', 'top', 'bottom', 'shoes']) assert.ok(look[key] >= 0 && look[key] <= 0xffffff)
      const { s, l } = new T.Color(look.top).getHSL({})
      assert.ok(s < 0.75 || l < 0.35, `${n} ${k} is loud`)
      assert.ok(look.wear.every((x) => [1, 2, 11].includes(x)))
    }
  }
  assert.ok(seen.size >= 50, seen.size + ' looks')
  assert.ok(skins.length >= 3)
})

test('The surface keeps the places where the wedding and the photographer paint their cloth', () => {
  const m = peopleMaterial({ map: null, normalMap: null }, { hair: 0, top: 0x334455, bottom: 0, shoes: 0, shirt: 0, scarf: 0, bag: 0, skin: 0xffffff, expression: new T.Vector4(), eye: [0, 0, 0], jaw: [0, 0, 0], looseHair: true })
  const s = { uniforms: {}, vertexShader: T.ShaderLib.standard.vertexShader, fragmentShader: T.ShaderLib.standard.fragmentShader }
  m.onBeforeCompile(s)
  assert.ok(s.vertexShader.includes('#include <project_vertex>'))
  assert.equal(s.fragmentShader.split('#include <color_fragment>').length, 2)
  const head = s.fragmentShader.split('#include <color_fragment>')[0]
  for (const name of ['varying vec3 rest', 'vec3 natural', 'complexion', 'uniform vec3 coat, scarf, dye', 'style']) assert.ok(head.includes(name), name)
  // A copy for a room keeps the holes between the strands without any define.
  assert.ok(head.includes('if (solid < .06) discard') && !head.includes('LOOSE_HAIR'))
})

test('Printed cloth is one of four patterns on a top or a skirt, and as large on a phone', () => {
  const kinds = new Set()
  for (let n = 0; n < 10; n++) for (let k = 0; k < counts[n]; k++) {
    const { print } = lookOf(n, k)
    if (!print) continue
    kinds.add(print[0])
    assert.ok([1, 2, 3, 4].includes(print[0]) && [1, 2, 3].includes(print[1]), `${n} ${k}`)
  }
  assert.equal(kinds.size, 4)
  const m = peopleMaterial({ map: null, normalMap: null }, { ...lookOf(2, 5), skin: 0xffffff, expression: new T.Vector4(), eye: [0, 0, 0], jaw: [0, 0, 0] })
  const s = { uniforms: {}, vertexShader: T.ShaderLib.standard.vertexShader, fragmentShader: T.ShaderLib.standard.fragmentShader }
  m.onBeforeCompile(s)
  assert.deepEqual(s.uniforms.print.value.toArray(), [1, 1])
  // A phone gets smaller pictures: nothing on the figure may be measured in their dots.
  assert.ok(!s.fragmentShader.split('#include <color_fragment>')[0].includes('textureSize'))
})

test('Only the loose hair is drawn with see-through strands, and nothing is drawn twice or left out', () => {
  const plain = { map: null, normalMap: null }
  const look = { hair: 1, top: 2, bottom: 3, shoes: 4, eye: [0.03, 0.7, 0.1], jaw: [0, 0.6, 0], expression: new T.Vector4() }
  const firm = peopleMaterial(plain, { ...look, hairApart: true }), { strands: hair } = firm.userData
  assert.equal(firm.alphaToCoverage, false)
  assert.equal(hair.alphaToCoverage, true)
  assert.equal(firm.side, hair.side)
  // Grey hair and dyes reach both.
  assert.equal(firm.userData.silver, hair.userData.silver)
  assert.equal(firm.userData.dyes, hair.userData.dyes)
  const camera = new T.PerspectiveCamera(60)
  for (const [n, name] of names.entries()) {
    for (const g of [summerBody(n, read(name).g), winterBody(summerBody(n, read(name).g), n)]) {
      const one = new PersonBody(g, firm), { _zone: zone } = g.attributes
      const loose = (from, count) => {
        let some = 0
        for (let i = from; i < from + count; i += 3) {
          const kinds = [0, 1, 2].map((c) => zone.getX(g.index.array[i + c]))
          if (Math.max(...kinds) > 3.5 && Math.min(...kinds) < 4.5) some++
        }
        return some
      }
      for (const [k, far] of [2, 20, 60].entries()) {
        camera.position.z = far
        camera.updateMatrixWorld()
        const [start, count] = g.userData.levels[k], drawn = []
        one.onBeforeRender(null, null, camera, g, firm)
        drawn.push({ ...g.drawRange })
        one.onAfterRender({ renderBufferDirect: (view, scene, shape, material) => {
          assert.equal(material, hair)
          drawn.push({ ...shape.drawRange })
        } }, null, camera, g, firm)
        const [body, strands = { start: body.start + body.count, count: 0 }] = drawn
        assert.equal(body.start, start)
        assert.equal(strands.start, body.start + body.count)
        assert.equal(body.count + strands.count, count)
        assert.equal(loose(body.start, body.count), 0, name + ' has hair on the solid body')
        assert.equal(loose(strands.start, strands.count), strands.count / 3)
      }
    }
  }
})

test('A joint is only walked through for drawing once it carries something', () => {
  const [hips, chest, arm, hand, head] = Array.from({ length: 5 }, () => new Joint())
  hips.add(chest)
  chest.add(arm, head)
  arm.add(hand)
  const drawn = () => { const list = []; hips.traverseVisible((q) => list.push(q)); return list }
  assert.equal(drawn().length, 0)
  const cup = new T.Mesh()
  hand.add(cup)
  assert.deepEqual(drawn(), [hips, chest, arm, hand, cup])
  // Joints that are put together from the hand upwards know it too.
  const [shoulder, elbow] = [new Joint(), new Joint()]
  elbow.add(new T.Mesh())
  shoulder.add(elbow)
  assert.ok(shoulder.visible)
  // The place of a hidden joint is still right.
  hips.position.y = 1
  head.position.y = 0.5
  hips.updateMatrixWorld()
  assert.equal(head.matrixWorld.elements[13], 1.5)
})

test('Only clothes completely hidden under a coat can share a winter mesh', () => {
  const shared = new Set()
  let variants = 0
  for (const [n, name] of names.entries()) {
    const source = read(name).g
    const outfits = new Set(['', '2', '11', '2,11'])
    for (let i = 0; i < counts[n]; i++) outfits.add(lookOf(n,i).wear.join())
    for (const outfit of outfits) {
      const wear = outfit ? outfit.split(',').map(Number) : []
      const base = summerBody(n, source, wear)
      const coat = winterBody(base, n)
      // A separate object has no wardrobe and must tailor its own coat.
      const reference = winterBody({attributes:base.attributes, index:base.index, userData:base.userData}, n)
      assert.deepEqual(coat.userData.levels, reference.userData.levels)
      assert.deepEqual(coat.index.array, reference.index.array)
      for (const [key, attribute] of Object.entries(reference.attributes))
        assert.deepEqual(coat.attributes[key].array, attribute.array, name + ' ' + outfit + ' ' + key)
      shared.add(coat)
      variants++
    }
  }
  assert.ok(shared.size < variants)
})

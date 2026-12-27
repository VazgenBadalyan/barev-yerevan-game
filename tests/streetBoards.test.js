import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Matrix4, MeshStandardMaterial, Texture } from 'three'
import { streetBoards } from '../src/landmarks.js'
import { squareAt, squareFiles, joinSquares } from '../src/citySquares.js'
import { sourceCity, splitCity } from '../tools/split-city.mjs'
import { prepareRegion } from '../src/cityStream.js'
import { signPosts } from '../src/cityCues.js'
import { makeNetwork, size } from '../src/streets.js'
import { nextRegion } from '../src/nextRegion.js'
import { arrivalSite } from '../src/arrival.js'

test('Each junction has one sign owner and a cold start gets all its nearby boards', () => {
  const source = sourceCity()
  const full = makeNetwork(sourceCity().data)
  const posts = signPosts(full)
  full.forget()
  for (const side of [288, 576]) {
    const { index, files } = splitCity(source, side, posts)
    const all = Object.keys(index.squares)
    assert.deepEqual(joinSquares(index, files, all).boards, posts)
    for (const start of ['square','adonts','yeraz','komitas']) {
      const p = arrivalSite({ search: '?start=' + start }, {})
      const { active, centre } = nextRegion(index, p, { x: 0, z: 0 })
      assert.equal(centre, start === 'square')
      const pages = new Map(squareFiles(index,active).map(id => [id,files.get(id)]))
      const { net } = prepareRegion(index,pages,active,{}, {},p)
      const expected = posts.filter(([,,x,z]) => active.includes(squareAt(x,z,side)))
      const signs = [...net.boards.values()].flat()
      assert.deepEqual(new Set(signs), new Set(expected))
      assert.equal(signs.length, expected.length)
      assert.ok(signs.length > 0 && signs.length < posts.length)
      for (const row of signs) {
        const [,,x,z] = row
        assert.ok(net.boards.get(Math.floor(x/size)*2000 + Math.floor(z/size)).includes(row))
      }
      net.forget()
    }
  }
})

test('Labels face both ways and their last tile releases the shared texture and material', () => {
  const painted = [], released = []
  const build = streetBoards(new MeshStandardMaterial(), name => {
    painted.push(name)
    const mat = new MeshStandardMaterial({map: new Texture()})
    mat.addEventListener('dispose', () => released.push(name + ' material'))
    mat.map.addEventListener('dispose', () => released.push(name + ' map'))
    return mat
  }, x => x / 10)
  const a = new Group(), b = new Group()
  const left = ['Adonts', 'Ադոնց', -1, 6, Math.PI/2]
  const right = ['Adonts', 'Ադոնց', 1, 8, 0]
  const dropLeft = build(a, [left])
  const dropRight = build(b, [right, ['Side lane', '', 5, 1, 0]])
  assert.deepEqual(painted, ['Ադոնց','Side lane'])
  const [pole, board, letters] = a.children
  assert.ok(pole.castShadow && board.castShadow && !letters.castShadow)
  assert.equal(letters.material, b.children[2].material)
  assert.equal(letters.count, 2)
  const mat = new Matrix4()
  pole.getMatrixAt(0, mat)
  const poleHalf = pole.geometry.parameters.height / 2
  assert.ok(Math.abs(mat.elements[13] - poleHalf + 0.1) < 1e-6)
  const top = mat.elements[13] + poleHalf
  board.getMatrixAt(0, mat)
  assert.ok(top >= mat.elements[13] - board.geometry.parameters.height / 2)
  assert.ok(top < mat.elements[13] - letters.geometry.parameters.height / 2)
  for (let i=0; i<2; i++) {
    letters.getMatrixAt(i, mat)
    const side = i ? 1 : -1
    assert.ok(Math.abs(mat.elements[12] - (-1+side*.052)) < 1e-6)
    assert.ok(Math.abs(mat.elements[13] - 3.07) < 1e-6)
    assert.ok(Math.abs(mat.elements[8] - side) < 1e-6)
  }
  dropLeft()
  assert.deepEqual(released, [])
  dropRight()
  assert.deepEqual(released, ['Ադոնց map','Ադոնց material','Side lane map','Side lane material'])
  const again = build(new Group(), [left])
  assert.equal(painted.length, 3)
  again()
})

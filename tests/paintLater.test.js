import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { paintLater, pictured } from '../src/paintLater.js'

function sign() {
  const made = [], later = []
  const texture = new T.CanvasTexture(null)
  paintLater(texture.source, () => {
    const sheet = { width: 300, height: 40 }
    made.push(sheet)
    return sheet
  }, (go) => later.push(go))
  return { texture, made, rest: () => later.splice(0).forEach((go) => go()) }
}

test('A sign is painted when the graphics card asks for it, once for all its questions', () => {
  const { texture, made, rest } = sign()
  assert.equal(pictured(texture), true)
  assert.equal(made.length, 0)
  assert.equal(texture.image, texture.source.data)
  assert.equal(made.length, 1)
  rest()
  // Gone from memory, and painted again when it is wanted again.
  assert.equal(made[0].width, 0)
  assert.equal(texture.image.width, 300)
  assert.equal(made.length, 2)
})

test('Copies of a sign show the same picture, and another picture can take its place', () => {
  const { texture, made, rest } = sign()
  const copy = texture.clone()
  assert.equal(copy.image, texture.image)
  assert.equal(made.length, 1)
  rest()
  const photo = { width: 8, height: 8 }
  texture.image = photo
  assert.equal(copy.image, photo)
  assert.equal(made.length, 1)
  assert.equal(pictured(new T.Texture()), false)
  assert.equal(pictured(undefined), false)
})

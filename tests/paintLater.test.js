import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import * as T from 'three'
import { parseAst } from 'vite'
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

// It runs when the sign is first shown, or never. Whatever else it prepares would be missing.
test('A drawing that is painted later changes nothing but its own sheet', () => {
  const walk = (node, see) => {
    if (Array.isArray(node)) return node.forEach((one) => walk(one, see))
    if (!node || typeof node !== 'object') return
    if (node.type) see(node)
    Object.values(node).forEach((one) => walk(one, see))
  }
  const named = (node, into) => walk(node, (q) => q.type === 'Identifier' && into.add(q.name))
  const changes = ['push', 'set', 'add', 'splice', 'pop', 'shift', 'unshift', 'delete', 'sort', 'reverse', 'fill']
  let seen = 0
  for (const file of readdirSync('src').filter((name) => name.endsWith('.js'))) {
    const code = readFileSync('src/' + file, 'utf8')
    if (!/import \{[^}]*\bpaint\b[^}]*\} from '\.\/engine\.js'/.test(code)) continue
    walk(parseAst(code), (call) => {
      if (call.type !== 'CallExpression' || call.callee.name !== 'paint') return
      seen++
      const own = new Set()
      walk(call.arguments[2], (q) => {
        if (/Function/.test(q.type)) named(q.params, own)
        if (q.type === 'VariableDeclarator') named(q.id, own)
      })
      walk(call.arguments[2], (q) => {
        let changed = q.type === 'AssignmentExpression' ? q.left : q.type === 'UpdateExpression' ? q.argument : null
        if (q.type === 'CallExpression' && changes.includes(q.callee.property?.name)) changed = q.callee.object
        while (changed?.type === 'MemberExpression') changed = changed.object
        if (changed?.type === 'Identifier') assert.ok(own.has(changed.name), `${file}: ${changed.name} belongs outside of the drawing, or use paintNow`)
      })
    })
  }
  assert.ok(seen > 100)
})

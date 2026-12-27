import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BoxGeometry, Group, Mesh, Scene } from 'three'
import { ShopWindows, groupPanes, paneGeometry, takePanes } from '../src/windowRooms.js'
import { venue, venues } from '../src/diningRooms.js'

// Walls as stonework.js writes them: four corners to a panel, l to r and up.
function wall(rows, turn = 0) {
  const pos = [], ids = [], tex = [], colors = []
  for (const [x, lo, hi, w, kind, z = 0] of rows)
    for (const [u, y] of [[x - w / 2, lo], [x + w / 2, lo], [x + w / 2, hi], [x - w / 2, hi]]) {
      pos.push(-6000 + u * Math.cos(turn) + z * Math.sin(turn), y, 3500 - u * Math.sin(turn) + z * Math.cos(turn))
      ids.push(kind)
      tex.push(0, 0)
      colors.push(1, 1, 1)
    }
  return { pos, ids, tex, colors, count: ids.length }
}

test('only shop windows leave the wall, and the rest keeps its order', () => {
  const w = wall([[0, 0, 9, 20, 0], [0, 0.1, 2.6, 2, 14], [3, 4, 5.5, 1.2, 7.2], [3, 0.1, 2.6, 2, 18], [3, 2.7, 3.1, 2, 18]])
  const { panes, count } = takePanes(w, w.count, 4)
  assert.deepEqual(panes.map((q) => q.kind), [14, 18])
  assert.equal(count, 12)
  assert.deepEqual([0, 4, 8].map((i) => w.ids[i]), [0, 7.2, 18])
  assert.equal(w.pos[4 * 3 + 1], 4)
})

test('a wall without an index is shortened by whole panels', () => {
  const w = wall([[0, 0, 9, 20, 0], [0, 0.1, 2.6, 2, 14]])
  const spread = { pos: [], ids: [], tex: [], colors: [] }
  for (let n = 0; n < w.count; n += 4) for (const j of [0, 1, 2, 0, 2, 3]) {
    spread.pos.push(...w.pos.slice((n + j) * 3, (n + j) * 3 + 3))
    spread.colors.push(1, 1, 1)
    spread.tex.push(0, 0)
    spread.ids.push(w.ids[n + j])
  }
  const { panes, count } = takePanes(spread, 12, 6)
  assert.equal(panes.length, 1)
  assert.equal(count, 6)
  assert.equal(spread.pos.length, 18)
  assert.equal(spread.ids.length, 6)
  assert.ok(Math.abs(panes[0].w - 2) < 1e-6)
})

test('neighbours on one front share a shop and long fronts are split', () => {
  for (const turn of [0, 0.7, 2.4, -1.9]) {
    const row = (n, gap, kind = 12) => Array.from({ length: n }, (_, i) => [i * (2 + gap), 0.2, 2.7, 2, kind + (i % 3)])
    const panes = (rows) => { const w = wall(rows, turn); return takePanes(w, w.count, 4).panes }
    assert.equal(groupPanes(panes(row(3, 0.5))).length, 1)
    assert.equal(groupPanes(panes(row(3, 2.5))).length, 3)
    const long = groupPanes(panes(row(12, 0.5)))
    assert.ok(long.length >= 3 && long.every((g) => g.r - g.l < 9.61))
    // Another storey, and a wall further back, are other shops.
    assert.equal(groupPanes(panes([[0, 0.2, 2.7, 2, 12], [0, 4.2, 6.7, 2, 12], [2.4, 0.2, 2.7, 2, 12, -3]])).length, 3)
  }
})

test('every corner of a window knows its place in the room', () => {
  const w = wall([[-1.25, 0.2, 2.7, 2, 19], [1.25, 0.2, 2.7, 2, 19]], 0.7)
  const { room, normal } = paneGeometry(takePanes(w, w.count, 4).panes).attributes
  const xs = [], codes = new Set()
  for (let i = 0; i < room.count; i++) {
    const half = room.getZ(i) % 32
    assert.ok(Math.abs(room.getX(i)) < half - 0.05)
    assert.ok(room.getY(i) >= 0 && room.getY(i) < Math.floor(room.getZ(i) / 32) / 10)
    assert.ok(Math.abs(Math.hypot(normal.getX(i), normal.getZ(i)) - 1) < 1e-6)
    xs.push(room.getX(i))
    codes.add(room.getW(i))
  }
  assert.equal(codes.size, 1)
  const [code] = codes
  assert.equal(Math.floor(code / 4) % 4, 3)
  assert.equal(venues[Math.floor(code / 16) % 16], 'jewellery')
  assert.ok(Math.abs(Math.min(...xs) + 2.25) < 1e-3 && Math.abs(Math.max(...xs) - 2.25) < 1e-3)
})

test('all shown walls share one mesh, and each window stays at its own wall', () => {
  const scene = new Scene(), shops = new ShopWindows(scene, false), house = new Group()
  const add = (x, parent) => {
    const w = wall([[x, 0.1, 2.6, 2, 14]]), part = new Mesh(new BoxGeometry())
    parent.add(part)
    const { panes } = takePanes(w, w.count, 4)
    shops.add(part, panes)
    return [part, paneGeometry(panes).attributes]
  }
  scene.add(house)
  const [first, a] = add(0, scene), [second, b] = add(20, house)
  shops.add(new Mesh(new BoxGeometry()), [])
  shops.gather()
  const { mesh } = shops
  assert.equal(scene.children.filter((q) => q.name === 'shop windows').length, 1)
  for (const name of ['position', 'normal', 'room'])
    assert.deepEqual([...mesh.geometry.attributes[name].array], [...a[name].array, ...b[name].array], name)
  assert.deepEqual([...mesh.geometry.index.array], [0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7])
  // Nothing is made again while nothing changes.
  const { geometry } = mesh
  shops.gather()
  assert.equal(mesh.geometry, geometry)
  // They hide with whatever their wall belongs to, and come back with it.
  let gone = 0
  geometry.addEventListener('dispose', () => gone++)
  house.visible = false
  shops.gather()
  assert.equal(gone, 1)
  assert.deepEqual([...mesh.geometry.attributes.position.array], [...a.position.array])
  first.visible = false
  shops.gather()
  assert.equal(mesh.visible, false)
  house.visible = true
  house.position.set(3, 5, 0)
  shops.gather()
  assert.equal(mesh.visible, true)
  assert.ok(Math.abs(mesh.geometry.attributes.position.getX(0) - b.position.getX(0) - 3) < 1e-3)
  assert.ok(Math.abs(mesh.geometry.attributes.position.getY(0) - b.position.getY(0) - 5) < 1e-6)
  // A wall that left the city leaves the memory too. One that only gave its
  // numbers back to the graphics chip keeps its windows.
  second.geometry.dispose()
  shops.gather()
  assert.equal(mesh.visible, true)
  assert.equal(shops.walls.size, 2)
  scene.remove(house)
  shops.gather()
  assert.equal(mesh.visible, false)
  assert.equal(shops.walls.size, 1)
})

test('every other shop has a room of its own kind', () => {
  assert.equal(venues[venue(17, 'Aldo')], 'bags')
  assert.equal(venues[venue(18, 'Zangak')], 'books')
  assert.equal(venues[venue(19, 'Mercury')], 'jewellery')
  assert.equal(venues[venue(20, 'iStore')], 'electronics')
  for (const name of ['Հայկ Օպտիկա', 'Daddy optics', 'Vago Optic', 'Ինտէր ոպտիկ']) assert.equal(venues[venue(20, name)], 'optician')
  assert.equal(venues[venue(15, 'ՀայՓոստ', 'post')], 'bank')
  assert.equal(venues[venue(15, 'SAS', 'market')], 'market')
  assert.equal(venue(15, 'Bike', 'bike'), -1)
})

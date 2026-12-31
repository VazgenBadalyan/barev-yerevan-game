import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry } from 'three'
import { groundColumns, groundFrame as frame, groundRows } from '../src/groundPages.js'
import { patchWriter, terrainWindow } from '../src/terrainWindow.js'

const east = -6000, south = 3000
const nx = groundColumns * 27, ny = groundRows * 27
const height = (x, z) => 85 * Math.sin(x / 134) - 29 * Math.cos(z / 62) + 5 * Math.sin((x - z) / 11)

test('Streamed hills preserve the original survey, valley clearance and normals including shared edges', () => {
  const full = new PlaneGeometry(frame.w, frame.d, nx, ny)
    .translate(frame.x + frame.w / 2 - east, south - frame.z - frame.d / 2, 0)
  const at = full.attributes.position
  const ground = (a, b = a) =>
    height(east + (at.getX(a) + at.getX(b)) / 2, south - (at.getY(a) + at.getY(b)) / 2)
  for (let i = 0; i < at.count; i++) at.setZ(i, ground(i))
  full.computeVertexNormals()
  const drop = new Float32Array(at.count).fill(0.8)
  function dip(a, b) {
    const over = .8 + (at.getZ(a) + at.getZ(b)) / 2 - ground(a, b)
    drop[a] = Math.max(drop[a], over)
    drop[b] = Math.max(drop[b], over)
  }
  for (let j = 0, i = 0; j <= ny; j++) for (let k = 0; k <= nx; k++, i++) {
    if (k < nx) dip(i,i+1)
    if (j < ny) dip(i,i+nx+1)
    if (k && j < ny) dip(i,i+nx)
  }
  for (let i = 0; i < at.count; i++) at.setZ(i,at.getZ(i)-drop[i])
  const write = patchWriter(height, east, south)
  const local = new PlaneGeometry(1, 1, 27, 27)
  for (const id of [0, 1, groundColumns, groundColumns - 1, 203, 204, 203 + groundColumns, groundRows * groundColumns - 1]) {
    write(id, local)
    const start = (Math.floor(id / groundColumns) * (nx + 1) + id % groundColumns) * 27
    for (const name of ['position','normal']) {
      const a = full.attributes[name].array, b = local.attributes[name].array
      for (let j = 0; j < 28; j++) {
        const from = (start + j * (nx + 1)) * 3
        for (let i = 0; i < 84; i++)
          assert.equal(b[j * 84 + i], a[from + i], name + ' at ' + id + ' ' + j + ' ' + i)
      }
    }
  }
})

test('Cross-city jumps retire old ground and reuse the same vertex storage on return', () => {
  const camera = new PerspectiveCamera(60, 2, .1, 1180)
  const group = new Group()
  const live = new Map()
  const stream = {
    coarse: new MeshBasicMaterial(),
    attach(mesh, id) {
      assert.ok(!live.has(id))
      live.set(id, mesh)
      return () => assert.ok(live.delete(id))
    },
    update() {},
    collect(batch) { batch.reset() },
  }
  const update = terrainWindow(group,stream,height,east,south)
  const a = { x: -6100, z: 2200 }, b = { x: 2100, z: 11700 }
  update(a,true,camera)
  const first = [...live.keys()]
  assert.ok(first.length > 4 && first.length < 48)
  const slots = group.children.length
  for (let i = 0; i < 3; i++) {
    update(b,true,camera)
    assert.ok(first.every(id => !live.has(id)))
    update(a,true,camera)
    assert.deepEqual([...live.keys()],first)
    assert.equal(group.children.length, slots)
  }
})

test('Changing a survey under the camera updates retained patches in both directions', () => {
  const camera = new PerspectiveCamera(60, 2, .1, 1180)
  const p = { x: -5900, z: 2000 }
  const live = new Map()
  const stream = {
    coarse: new MeshBasicMaterial(),
    attach(mesh, id) {
      live.set(id, mesh)
      return () => live.delete(id)
    },
    update() {},
    collect(batch) { batch.reset() },
  }
  let rise = 0
  const change = (x,z) => x > -6336 && x < -5760 && z > 1728 && z < 2304 ? rise : 0
  const update = terrainWindow(new Group(), stream, change, east, south)
  const prior = ['-10_3'], arriving = ['-11_3','-10_3']
  update(p, true, camera, prior, 576)
  const views = () => [...live.values()].filter(m => m.geometry.boundingBox.max.z > 0)
  assert.equal(views().length, 0)
  rise = 20
  update(p, true, camera, arriving, 576)
  assert.ok(views().length > 0)
  rise = 0
  update(p, true, camera, prior, 576)
  assert.equal(views().length, 0)
})

test('Valley checks skip border-only edges but still cover both sides of every seam', () => {
  let probes = 0
  const write = patchWriter((x, z) => { probes++; return height(x, z) }, east, south)
  const local = new PlaneGeometry(1, 1, 27, 27)
  write(groundColumns + 1, local)
  // 30x30 posts, 28 rows and columns with 29 edges each, and all
  // diagonals except the two whose endpoints are both outside the patch.
  assert.equal(probes, 30 * 30 + 2 * 28 * 29 + 29 * 29 - 2)
  const first = local.attributes.normal.array.slice()
  write(0, local)
  write(groundColumns + 1, local)
  assert.deepEqual(local.attributes.normal.array, first)
})

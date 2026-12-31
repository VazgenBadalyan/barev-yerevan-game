import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, DirectionalLight, PerspectiveCamera, Vector3 } from 'three'
import { groundColumns, groundRows, groundLayout, groundFrame, overviewLevel } from '../src/groundPages.js'
import { landFrame, landUse, unpackLand } from '../src/openLandMap.js'
import { packLand } from '../tools/build-ground.mjs'
import { vistaBounds, vistaLens } from '../src/vistaRange.js'

test('The three survey planes restore the exact RGB upload and reject incomplete data', () => {
  const data = new Uint8Array(landFrame.width * landFrame.height * 3)
  for (let i = 0; i < data.length; i++) data[i] = (i * 17) % 251
  const bytes = packLand(data)
  const pixels = unpackLand(bytes)
  assert.deepEqual(pixels, data)
  const {width,height,spacing,x,z}=landFrame
  for (const [u,v] of [[0,0],[12,243],[width-2,height-2]]) {
    const i=u+v*width
    const expected=[0,1,2].map(c=>{
      for(const k of [i,i+1,i+width,i+width+1])assert.equal(bytes[k+c*width*height],data[3*k+c])
      return [i,i+1,i+width,i+width+1].reduce((sum,k)=>sum+data[3*k+c],0)/(4*255)
    })
    assert.deepEqual(landUse({cues:{land:pixels}},x+(u+1)*spacing,z+(v+1)*spacing),expected)
  }
  assert.throws(() => unpackLand(bytes.subarray(1)), /Invalid land/)
  assert.deepEqual(groundFrame, {x:landFrame.x, z:landFrame.z, w:landFrame.width*landFrame.spacing, d:landFrame.height*landFrame.spacing})
})

for (const small of [false, true]) test('Full texel alignment and filtering overlap, '+(small ? 'phone' : 'desktop'), () => {
  const { width, height, patch } = groundLayout(small)
  const names = new Set(), pad = 1 << overviewLevel
  for (let row = 0; row < groundRows; row++) for (let col = 0; col < groundColumns; col++) {
    const { name, crop, uv } = patch(row * groundColumns + col)
    names.add(name)
    assert.equal(crop.left % pad, 0)
    assert.equal(crop.top % pad, 0)
    assert.ok(crop.left + crop.width <= width && crop.top + crop.height <= height)
    for (const t of [0, .5, 1]) {
      const u = (col + t) / groundColumns, v = (row + t) / groundRows
      const x = (u * uv[0] + uv[2]) * crop.width, y = (v * uv[1] + uv[3]) * crop.height
      assert.ok(Math.abs(x + crop.left - u * width) < 1e-9)
      assert.ok(Math.abs(y + crop.top - v * height) < 1e-9)
      if (col) assert.ok(x >= pad - 1e-9)
      if (row) assert.ok(y >= pad - 1e-9)
      if (col < groundColumns - 1) assert.ok(x <= crop.width - pad + 1e-9)
      if (row < groundRows - 1) assert.ok(y <= crop.height - pad + 1e-9)
    }
  }
  assert.equal(names.size, groundColumns * groundRows)
})

test('A view includes outlying walls and treetops on their surveyed grade', () => {
  const bounds = vistaBounds(-6000, 25, 3000, [4210, 440, -3200, 0], [-27000, 26700, 1700, 0, 0, 0, 4100])
  assert.deepEqual(bounds, [-6282, 54, 2668, -5567, 95, 3279])
})

test('A turn, a nearby wall, and a caster behind the player all request their sectors', () => {
  const view = vistaLens(), camera = new PerspectiveCamera(54, 1, .065, 3400)
  const behind = new Box3(new Vector3(-10, 0, 700), new Vector3(10, 50, 750))
  view.look(camera)
  assert.equal(view.wanted(behind, 700), false)
  assert.equal(view.wanted(behind, 350), true)
  camera.rotation.y = Math.PI
  view.look(camera)
  assert.equal(view.wanted(behind, 700), true)
  camera.rotation.y = 0
  const light = new DirectionalLight()
  light.userData.dir = new Vector3(0, 0, 1)
  const sun = light.shadow.camera
  sun.position.z = 800
  sun.updateMatrixWorld()
  view.look(camera, light)
  assert.equal(view.wanted(behind, 700), true)
})

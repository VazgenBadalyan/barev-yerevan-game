import assert from 'node:assert/strict'
import { gunzipSync } from 'node:zlib'
import test from 'node:test'
import { roadPacket } from '../tools/road-packet.mjs'
import { unpackRoads } from '../src/roadPacket.js'
import { routeGraph } from '../src/routeGraph.js'

const source = {
  names: [['First', 'Առաջին'], ['Bridge', 'Կամուրջ']],
  points: [-154320, 1803, 2093, 1, 2140, -161, 2140, 1895],
  adjusted: [1, 209.30001926, 0.0953179],
  ways: [[0, 3.2, 0, 1, [0, 1, 1, 2]], [1, 9.5, 5, 1.03, [1, 3]], [0, 3.2, 0, 1, [3, 0]]],
  count: 4,
}
test('a packed graph preserves names, attributes, shared junctions and exact adjustments', () => {
  const plain = gunzipSync(roadPacket(source))
  const data = unpackRoads(plain)
  assert.deepEqual({...data, points: Array.from(data.points)},source)
  assert.equal(routeGraph(data).bytes, routeGraph(source).bytes)
})
test('damaged junction streams and unknown packet versions fail before routing', () => {
  const plain = gunzipSync(roadPacket(source))
  assert.throws(() => unpackRoads(plain.subarray(0, -1)), /Damaged/)
  assert.throws(() => unpackRoads(Buffer.concat([plain, Buffer.of(0)])), /Incomplete/)
  const header = plain.indexOf(10)
  assert.throws(() => unpackRoads(plain.subarray(0,header)), /Missing/)
  plain[1] = '2'.charCodeAt(0)
  assert.throws(() => unpackRoads(plain), /Invalid/)
  assert.throws(() => roadPacket({...source, ways:[[0,1,0,1,[1,2]]]}), /order/)
})

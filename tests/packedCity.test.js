import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { byteCache, streetCacheBytes, skylineCacheBytes } from '../src/nextRegion.js'
import { packedMap, packedVista, decodeVista } from '../src/vistaData.js'
import { writeCity } from '../tools/split-city.mjs'
import { readCity } from '../tools/read-city.mjs'

function serve(t, read) {
  const previous = globalThis.window
  globalThis.window = {}
  t.after(() => {
    if (previous === undefined) delete globalThis.window
    else globalThis.window = previous
  })
  const requested = []
  t.mock.method(globalThis, 'fetch', async path => {
    requested.push(path)
    return new Response(read(path))
  })
  return requested
}

const parse = bytes => JSON.parse(new TextDecoder().decode(bytes))

test('Roads, edges, parcels and delayed roofs share lossless packets with the offline and Node readers', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'city-pages-'))
  t.after(() => rmSync(dir, {recursive:true, force:true}))
  const index = {side:576, roofs:['-3_1']}
  const files = new Map([
    ['-3_1', {names:['Կոմիտաս'], floors:[-95.001, 0, 66.75]}],
    ['-3_1-edge', {timing:[0, 8, 15]}],
    ['-3_1-d13404297', {blocks:[['82669130', 5]]}],
  ])
  const roofs = {17:[1, 9, 11]}
  writeCity(dir, {index, files, late:new Map([['-3_1', roofs]])})
  assert.deepEqual(readCity(dir, 'index'), index)
  const requested = serve(t, path => readFileSync(join(dir, path.split('/').pop())))
  const cache = byteCache(streetCacheBytes(true))
  let size = 0
  for (const [name, data] of [...files, ['-3_1-roofs', roofs]]) {
    assert.deepEqual(readCity(dir, name), data)
    const path = 'map/city/' + name + '.bin'
    window.bundleFiles = {[path]:'blob:game/' + name + '.bin'}
    const first = await packedMap(name, null, cache, null, parse)
    assert.deepEqual(first, data)
    first.scratch = true
    assert.deepEqual(await packedMap(name, null, cache, null, parse), data)
    assert.equal(requested.at(-1), window.bundleFiles[path])
    size += readFileSync(join(dir, name + '.bin')).length
  }
  assert.equal(requested.length, 4)
  assert.deepEqual(cache.stats(), {files:4, size, hits:4, limit:streetCacheBytes(true)})
})

test('A second skyline visit gets unmodified index deltas and a new backing buffer', async t => {
  const raw = new ArrayBuffer(106)
  new Int32Array(raw, 0, 7).set([2, 0, 3, 0, 3, 3, 3])
  new Uint16Array(raw, 100).set([0, 1, 1])
  const packet = gzipSync(new Uint8Array(raw))
  const packets = [gzipSync(new Uint8Array(28)), packet]
  const requested = serve(t, () => packets.shift())
  const cache = byteCache(skylineCacheBytes)
  await assert.rejects(packedVista('view-1_0', null, cache), /Invalid far city sector/)
  assert.equal(cache.stats().files, 0)
  const first = decodeVista(await packedVista('view-1_0', null, cache), 0, 0)
  first.index.fill(99)
  const second = decodeVista(await packedVista('view-1_0', null, cache), 0, 0)
  assert.notEqual(first.position.buffer, second.position.buffer)
  assert.deepEqual([...second.index], [0, 1, 2])
  assert.deepEqual(requested, Array(2).fill('./map/city/view-1_0.bin'))
  assert.equal(cache.stats().size, packet.byteLength)
})

test('A cancelled trip or invalid payload cannot occupy the return cache or poison a retry', async t => {
  const pending = new AbortController()
  const cache = byteCache(2048)
  const bad = new Uint8Array([1, 2, 3])
  const good = gzipSync('{"valid":true}')
  const packets = [bad, gzipSync('{"unfinished":'), good, good]
  const requested = serve(t, () => packets.shift())
  const read = (decode = parse) => packedMap('4_-2', null, cache, null, decode)
  await assert.rejects(read())
  await assert.rejects(read(), SyntaxError)
  await assert.rejects(packedMap('4_-2', pending.signal, cache, null, async bytes => {
    pending.abort()
    return parse(bytes)
  }), {name:'AbortError'})
  await assert.rejects(packedMap('4_-2', pending.signal, cache), {name:'AbortError'})
  assert.equal(requested.length, 3)
  assert.equal(cache.stats().size, 0)
  assert.deepEqual(await read(), {valid:true})
  assert.equal(requested.length, 4)
  assert.equal(cache.stats().size, good.byteLength)
})

// Unpacked songs take 13 to 38 MB each, see songRest in sound.js.
import assert from 'node:assert/strict'
import test from 'node:test'
import { setImmediate as settle } from 'node:timers/promises'
import * as sound from '../src/sound.js'

test('a song goes a minute after it was last heard and comes back when it is needed', async (t) => {
  const knob = () => ({ value: 0, setTargetAtTime() {}, setValueAtTime() {}, exponentialRampToValueAtTime() {} }),
    node = () => ({ connect: (to) => to, start() {}, stop() {}, gain: knob(), frequency: knob(), pan: knob(), playbackRate: knob(), Q: {}, frequencyBinCount: 8, getByteFrequencyData() {} }),
    unpacked = []
  let context
  class Context {
    constructor() { context = this }
    currentTime = 0
    sampleRate = 10
    destination = {}
    createBuffer = () => ({ getChannelData: () => new Float32Array(30) })
    createMediaElementSource = node
    decodeAudioData = async (path) => (unpacked.push(path), { duration: 9 })
  }
  for (const kind of ['BufferSource', 'Oscillator', 'Analyser', 'StereoPanner', 'Gain', 'BiquadFilter']) Context.prototype['create' + kind] = node
  class Player {
    paused = true
    getAttribute() {}
    hasAttribute() { return false }
    removeAttribute() {}
    load() {}
    play() { return Promise.resolve() }
    pause() {}
  }
  const globals = { window: { AudioContext: Context }, AudioContext: Context, Audio: Player, document: { getElementById: () => ({}) }, fetch: async (path) => ({ arrayBuffer: async () => path }) }
  for (const [k, v] of Object.entries(globals)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, k)
    Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true })
    t.after(() => (old ? Object.defineProperty(globalThis, k, old) : delete globalThis[k]))
  }
  sound.wake()
  const fountain = async (volume) => {
    sound.showMusic(volume)
    await settle()
    await settle()
  }
  const times = (id) => unpacked.filter((path) => path === './music/' + id + '.mp3').length
  await fountain(1)
  await fountain(1)
  assert.equal(times('ververi'), 1)
  context.currentTime = 10
  await fountain(0)
  context.currentTime = 50
  await fountain(1)
  assert.equal(times('ververi'), 1, 'back within a minute')
  context.currentTime = 50 + sound.songRest + 1
  await fountain(0)
  await fountain(1)
  assert.equal(times('ververi'), 2, 'gone after a minute, and here again')

  sound.venueMusic('dhol')
  await settle()
  context.currentTime += 500
  await fountain(0)
  sound.venueMusic('dhol')
  await settle()
  assert.equal(times('dhol'), 1, 'never while it plays')
  sound.stopVenue()
  context.currentTime += sound.songRest + 1
  await fountain(0)
  sound.venueMusic('dhol')
  await settle()
  assert.equal(times('dhol'), 2)
  sound.stopVenue()
})

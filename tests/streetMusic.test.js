// The music of a tuned Niva, as one hears it on the pavement.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as sound from '../src/sound.js'

test('one hears the bass of a Niva from afar and the song beside it, and gets the same song inside', async (t) => {
  const label = {},
    gains = [],
    filters = [],
    players = []
  const knob = () => ({ value: 0, setTargetAtTime(v) { this.value = v } })
  const node = () => ({ connect: (to) => to, start() {}, stop() {}, gain: knob(), frequency: knob(), pan: knob(), Q: {} })
  class Context {
    currentTime = 0
    sampleRate = 10
    destination = {}
    createBuffer = () => ({ getChannelData: () => new Float32Array(30) })
    createBufferSource = node
    createOscillator = node
    createAnalyser = node
    createStereoPanner = node
    createGain = () => (gains.push(node()), gains.at(-1))
    createBiquadFilter = () => (filters.push(node()), filters.at(-1))
    createMediaElementSource = node
  }
  class Player {
    paused = true
    constructor() { players.push(this) }
    getAttribute() { return this.src }
    hasAttribute() { return !!this.src }
    removeAttribute() { this.src = undefined }
    load() {}
    play() { this.paused = false; return Promise.resolve() }
    pause() { this.paused = true }
  }
  const globals = { window: { AudioContext: Context }, AudioContext: Context, Audio: Player, document: { getElementById: () => label } }
  for (const [k, v] of Object.entries(globals)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, k)
    Object.defineProperty(globalThis, k, { value: v, configurable: true })
    t.after(() => (old ? Object.defineProperty(globalThis, k, old) : delete globalThis[k]))
  }
  t.mock.timers.enable({ apis: ['setTimeout'] })
  sound.streetMusic(1, 10) // nothing before the first click
  assert.equal(players.length, 0)
  sound.wake()
  assert.equal(sound.streetSongs.length, 3)
  for (const id of sound.streetSongs) assert.ok(sound.songs.some((s) => s.id === id), id)

  sound.streetMusic(1, sound.streetReach + 1)
  assert.equal(players.length, 0, 'too far away, nothing is loaded')
  sound.streetMusic(1, 40)
  const [player] = players,
    gain = gains.at(-1),
    dull = filters.at(-1)
  assert.equal(player.src, './music/eli-eli.mp3')
  assert.equal(player.paused, false)
  const far = [gain.gain.value, dull.frequency.value]
  sound.streetMusic(1, 4)
  const close = [gain.gain.value, dull.frequency.value]
  assert.ok(close[0] > far[0] * 8 && close[0] < 0.75, close + ' ' + far)
  assert.ok(far[1] < 400 && close[1] > 2000, 'only the bass comes far')
  // From the seat of another car it is quieter.
  sound.soundscape(0.1, 0, true, 0, true)
  sound.streetMusic(1, 4)
  assert.ok(gain.gain.value < close[0] * 0.5)
  sound.soundscape(0.1, 0, false, 0, true)

  // Another one is nearer now, then nobody.
  sound.streetMusic(3, 5)
  assert.equal(player.src, './music/' + sound.streetSongs[2] + '.mp3')
  assert.equal(players.length, 2, 'one for the street, one for the radio of the car')
  sound.streetMusic(0)
  assert.equal(gain.gain.value, 0)
  t.mock.timers.tick(1000)
  assert.equal(player.paused, true)

  // Whoever takes the car hears its song on the radio.
  sound.carRadio({ music: 2, preset: 0 })
  assert.equal(sound.songs[sound.selectedTrack()].id, sound.streetSongs[1])
  sound.carRadio(null)
})

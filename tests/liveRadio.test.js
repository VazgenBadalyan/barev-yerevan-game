import test from 'node:test'
import assert from 'node:assert/strict'
import { live, stations } from '../src/liveStations.js'

const knob = () => ({ value: 0, setTargetAtTime() {} })
function stage(t) {
  const label = {}, players = []
  const node = () => ({ connect: (to) => to, start() {}, stop() { this.stopped = true }, gain: knob(), frequency: knob(), Q: {} })
  class Context {
    currentTime = 0
    sampleRate = 10
    createBuffer = () => ({ getChannelData: () => new Float32Array(30) })
    createBufferSource = node
    createOscillator = node
    createGain = node
    createBiquadFilter = node
    createMediaElementSource = node
    createAnalyser = node
  }
  class Player {
    constructor() { players.push(this) }
    currentTime = 0
    getAttribute() { return this.src }
    hasAttribute() { return !!this.src }
    removeAttribute() { delete this.src }
    load() {}
    pause() { this.paused = true }
    play() { this.paused = false; return Promise.resolve() }
  }
  for (const [k, value] of Object.entries({ window: { AudioContext: Context }, AudioContext: Context, Audio: Player, document: { getElementById: () => label } })) {
    const old = Object.getOwnPropertyDescriptor(globalThis, k)
    Object.defineProperty(globalThis, k, { value, configurable: true })
    t.after(() => old ? Object.defineProperty(globalThis, k, old) : delete globalThis[k])
  }
  return { label, on: (part) => players.find((p) => p.src?.includes(part)), players }
}

test('Live stations are secure, and everybody can hear them', () => {
  assert.equal(live.length, stations.length)
  for (const q of stations) assert.ok(q.url.startsWith('https://') && q.title && q.id)
})
test('The dial goes from the songs through every station and back, and nothing plays outside the car', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const { label, on, players } = stage(t), radio = await import('../src/sound.js?live')
  radio.wake()
  const car = { preset: 2 }
  radio.carRadio(car)
  assert.ok(on('duduk.mp3'))
  radio.nextStation()
  assert.equal(label.textContent, 'Tuning…')
  const lav = on('lavradio')
  assert.ok(lav && lav.crossOrigin === 'anonymous' && !on('.mp3'))
  lav.onplaying()
  assert.equal(label.textContent, 'Lav Radio')
  radio.quiet(true)
  assert.ok(!on('lavradio'))
  radio.quiet(false)
  assert.ok(on('lavradio'))
  radio.carRadio(null)
  assert.ok(!on('http'))
  radio.carRadio(car)
  assert.ok(on('lavradio'))
  for (let i = 1; i < stations.length; i++) radio.nextStation()
  assert.ok(on('laarmeni'))
  radio.nextStation()
  assert.equal(radio.selectedTrack(), 2)
  assert.ok(on('duduk.mp3') && !on('https'))
  // A station that does not answer gives the car its song back.
  radio.nextStation()
  t.mock.timers.tick(10001)
  assert.equal(label.textContent, 'No signal')
  t.mock.timers.tick(1700)
  assert.equal(radio.selectedTrack(), 2)
  assert.equal(players.length, 2)
})

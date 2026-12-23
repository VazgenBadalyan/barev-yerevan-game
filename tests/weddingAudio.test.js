import test from 'node:test'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { setImmediate as settle } from 'node:timers/promises'
import * as sound from '../src/sound.js'

test('the car presets vary across plates and cover every local track', () => {
  const seen = new Set()
  for (let i = 0; i < 8; i++) {
    const choices = new Set()
    for (let serial = 0; serial < 20; serial++) {
      const station = sound.carPreset(i === 7 ? 1 : i, i === 7, serial)
      assert.ok(sound.songs[station])
      seen.add(station)
      choices.add(station)
    }
    assert.ok(choices.size > 1)
  }
  assert.equal(seen.size, sound.songs.length)
})

test('12 local performances fit under 10 MB with the credited pop edit on station 12', () => {
  const load = name => readFileSync(new URL('../' + name, import.meta.url))
  const credits = load('CREDITS.md').toString()
  const edits = JSON.parse(load('tools/recordings.json'))
  assert.equal(new Set(edits.map(e => e.id)).size, 10)
  assert.equal(sound.songs.length, 12)
  const files = readdirSync(new URL('../public/music/', import.meta.url)).filter(name => name.endsWith('.mp3'))
  assert.deepEqual(files.sort(), sound.songs.map(({ id }) => id + '.mp3').sort())
  assert.equal(sound.songs[11].id, 'eli-eli')
  let bytes = 0
  for (const { id, by, source } of sound.songs) {
    assert.match(id, /^[a-z0-9-]+$/)
    const data = load('public/music/' + id + '.mp3')
    bytes += data.length
    assert.ok(data.includes(Buffer.from(by)), id)
    assert.ok(credits.includes(by))
    const edit = edits.find(e => e.id === id)
    if (['yard-dance', 'wedding-ride'].includes(id)) continue
    assert.equal(createHash('sha256').update(data).digest('hex'), edit.sha256)
    assert.ok(edit.peak_dBTP <= -1 && edit.LUFS > -21 && edit.LUFS < -14, id)
    if (id === 'eli-eli') {
      for (const text of [source, 'CC BY 3.0', 'Grigor Kyokchyan']) {
        assert.ok(data.includes(Buffer.from(text)) && credits.includes(text))
      }
    }
  }
  assert.ok(bytes < 10000000, bytes)
})

test('the four dance edits keep their recording credits inside the MP3 and in the player', () => {
  const credits = readFileSync(new URL('../CREDITS.md', import.meta.url), 'utf8')
  for (const id of ['papuri', 'mayroke', 'yard-dance', 'wedding-ride']) {
    const track = sound.songs.find(s => s.id === id)
    const file = readFileSync(new URL('../public/music/' + id + '.mp3', import.meta.url))
    assert.ok(file.includes(Buffer.from(track.by)))
    assert.ok(file.includes(Buffer.from(track.source)))
    assert.ok(file.includes(Buffer.from(id === 'yard-dance' ? 'CC0' : 'CC BY-SA 4.0')))
    assert.ok(credits.includes(id + '.mp3'))
  }
})

function audioHarness(t, player) {
  const plays = []
  const label = {}
  const node = () => ({
    connect(target) { return target },
    start(time, cue) { if (this.buffer?.path) plays.push({ node: this, cue, path: this.buffer.path }) },
    stop() { this.stopped = true },
    gain: { setTargetAtTime() {} }, frequency: {}, Q: {}, playbackRate: { value: 1 },
  })
  let context
  class Audio {
    constructor() { context = this }
    currentTime = 0
    sampleRate = 10
    createBuffer() { return { getChannelData: () => new Float32Array(30) } }
    createBufferSource = node
    createOscillator = node
    createGain = node
    createAnalyser = node
    createBiquadFilter = node
    decodeAudioData(path) { return { path, duration: 60 } }
  }
  const globals = { window: { AudioContext: Audio }, AudioContext: Audio, document: { getElementById: () => label } }
  if (player) {
    globals.Audio = player
    Audio.prototype.createMediaElementSource = node
  }
  for (const [k, v] of Object.entries(globals)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, k)
    Object.defineProperty(globalThis, k, { value: v, configurable: true })
    t.after(() => old ? Object.defineProperty(globalThis, k, old) : delete globalThis[k])
  }
  const fetch = t.mock.method(globalThis, 'fetch', async path => ({ arrayBuffer: async () => path }))
  return { plays, fetch, get context() { return context } }
}

test('hosted car radio streams a single track, ignores a cancelled skip and releases the player on exit', async t => {
  const radio = await import('../src/sound.js?stream')
  const players = []
  let cancel
  class Player {
    constructor() { players.push(this) }
    currentTime = 0
    getAttribute() { return this.src }
    hasAttribute() { return !!this.src }
    removeAttribute() { delete this.src }
    load() { this.currentTime = 0 }
    pause() { this.paused = true }
    play() {
      this.paused = false
      if (this.src.endsWith('/dhol.mp3')) return new Promise((_, reject) => { cancel = reject })
      if (this.src.endsWith('/glglalen.mp3')) return Promise.reject(new Error('Media unavailable'))
    }
  }
  const { fetch, plays } = audioHarness(t, Player)
  radio.wake()
  assert.equal(players.length, 0)
  const car = { preset: 0 }
  radio.carRadio(car)
  const [player] = players
  assert.equal(player.src, './music/ververi.mp3')
  player.currentTime = 11
  radio.quiet(true)
  assert.equal(player.paused, true)
  radio.quiet(false)
  assert.equal(player.currentTime, 11)
  player.onended()
  assert.equal(player.src, './music/dhol.mp3')
  radio.nextTrack()
  cancel(new Error('New track selected'))
  await settle()
  assert.equal(player.src, './music/duduk.mp3')
  assert.equal(player.paused, false)
  player.currentTime = 7
  radio.carRadio(null)
  assert.equal(player.src, undefined)
  assert.equal(player.paused, true)
  radio.carRadio(car)
  assert.equal(player.currentTime, 7)
  assert.equal(players.length, 1)
  assert.equal(fetch.mock.calls.length, 0)
  radio.nextTrack()
  await settle()
  assert.equal(plays.at(-1).path, './music/glglalen.mp3')
  assert.equal(fetch.mock.calls.length, 1)
})

test('Wedding Express keeps separate cues for the delivery and each car. Dvin pauses with the game.', async t => {
  const harness = audioHarness(t)
  const { plays } = harness
  const expectCue = async (name, pos) => {
    await settle()
    const current = plays.at(-1)
    assert.equal(current.path, './music/' + name + '.mp3')
    assert.equal(current.cue, pos)
    return current.node
  }
  // A deep link can put the player in a car before the first key press.
  sound.carRadio({ preset: 0 })
  sound.wake()
  const { context } = harness
  await expectCue('ververi', 0)
  const car = { preset: sound.songs.findIndex(song => song.id === 'dhol') }
  sound.carRadio(car)
  await expectCue('dhol', 0)
  context.currentTime = 7
  sound.weddingRadio(true)
  await expectCue('mayroke', 0)
  context.currentTime = 10
  sound.toggleAudio()
  context.currentTime = 14
  sound.toggleAudio()
  const playing = await expectCue('mayroke', 3)
  playing.onended()
  await expectCue('ververi', 0)
  sound.nextTrack()
  const papuri = await expectCue('papuri', 0)
  papuri.onended()
  const shoror = await expectCue('wedding-ride', 0)
  shoror.onended()
  await expectCue('mayroke', 0)
  sound.weddingRadio(false)
  await expectCue('dhol', 7)
  context.currentTime = 17
  sound.carRadio({ preset: 0 })
  await expectCue('ververi', 0)
  sound.carRadio(car)
  await expectCue('dhol', 10)
  sound.quiet(true)
  const count = plays.length
  context.currentTime += 10
  await settle()
  assert.equal(plays.length, count)
  sound.quiet(false)
  await expectCue('dhol', 10)
  sound.carRadio(null)
  sound.venueMusic('yard-dance')
  const dance = await expectCue('yard-dance', undefined)
  assert.equal(dance.loop, true)
  context.currentTime = 86
  sound.quiet(true)
  assert.equal(dance.playbackRate.value, 0)
  context.currentTime = 96
  assert.equal(sound.dancePlayhead().seconds, 59)
  sound.quiet(false)
  assert.equal(dance.playbackRate.value, 1)
  context.currentTime = 98
  assert.equal(sound.dancePlayhead().seconds, 61)
  sound.venueMusic('ververi')
  sound.venueMusic('mayroke')
  const cake = await expectCue('mayroke', undefined)
  assert.equal(dance.stopped, true)
  assert.equal(plays.filter(p => p.node.loop).length, 2)
  sound.stopVenue()
  assert.equal(cake.stopped, true)
  assert.equal(sound.dancePlayhead(), null)
})


test('the convoy fades during the last second and cancels a queued change on pause or exit', async t => {
  const radio = await import('../src/sound.js?convoy')
  const h = audioHarness(t)
  t.mock.timers.enable({ apis: ['setTimeout'] })
  radio.carRadio({ preset: radio.songs.findIndex(song => song.id === 'duduk') })
  radio.wake()
  await settle()
  radio.weddingRadio(true)
  await settle()
  const last = () => h.plays.at(-1).path
  assert.equal(last(), './music/mayroke.mp3')
  h.context.currentTime = 59.3
  t.mock.timers.tick(59300)
  await settle()
  assert.equal(last(), './music/ververi.mp3')
  assert.equal(h.plays.at(-2).node.stopped, true)
  h.context.currentTime += 10
  radio.quiet(true)
  h.context.currentTime += 65
  t.mock.timers.tick(75000)
  await settle()
  assert.equal(last(), './music/ververi.mp3')
  radio.quiet(false)
  await settle()
  assert.equal(h.plays.at(-1).cue, 10)
  radio.weddingRadio(false)
  h.context.currentTime += 61
  t.mock.timers.tick(61000)
  await settle()
  assert.equal(last(), './music/duduk.mp3')
  assert.ok(h.plays.every(p => !/dhol|shalakho|eli-eli/.test(p.path)))
})

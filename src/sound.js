import { dialoguePlayer } from './lavashDialogue.js'
import { live } from './liveStations.js'
import { citySound } from './citySound.js'
// Web Audio mixes the city, player actions, motor and offline radio.
let actor
let ctx, master, motor, vol, air, rub, noiseBuf, ambience
let enabled = true,
  menuOpen = false,
  pace = 0,
  bird = 3
export const audioOn = () => enabled
// For the quiet sounds of animalCareSound.js.
export const soundRoom = () => (ctx && enabled && !menuOpen ? { ctx, master, noise: noiseBuf } : null)
export function toggleAudio() {
  enabled = !enabled
  if (master) master.gain.setTargetAtTime(enabled && !menuOpen ? 0.46 : 0, ctx.currentTime, 0.08)
  syncRadio()
  return enabled
}
export function wake() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume()
    return
  }
  if (!window.AudioContext) return
  ctx = new AudioContext()
  master = ctx.createGain()
  master.gain.value = enabled ? 0.46 : 0
  master.connect(ctx.destination)
  actor = dialoguePlayer(ctx, master, (speaking) => {
    if (inRestaurant && source?.loop)
      source.gain.gain.setTargetAtTime(speaking ? 0.058 : 0.172, ctx.currentTime, 0.117)
  })
  motor = ctx.createOscillator()
  motor.type = 'sawtooth'
  let f = ctx.createBiquadFilter()
  f.frequency.value = 205
  vol = ctx.createGain()
  vol.gain.value = 0
  motor.connect(f).connect(vol).connect(master)
  motor.start()
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
  let data = noiseBuf.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  function noise(hz, type = 'lowpass', q = 0.2) {
    let s = ctx.createBufferSource()
    s.buffer = noiseBuf
    s.loop = true
    let filter = ctx.createBiquadFilter()
    filter.type = type
    filter.frequency.value = hz
    filter.Q.value = q
    let g = ctx.createGain()
    g.gain.value = 0
    s.connect(filter).connect(g).connect(master)
    s.start()
    return g
  }
  air = noise(3600)
  // Tyres that slide.
  rub = noise(780, 'bandpass', 5)
  ambience = noise(420)
  ambience.gain.value = 0.115
  // A direct start can select music before the first gesture unlocks audio.
  if (inCar || atHome || inRestaurant) syncRadio()
  if (hall) venueMusic(hall.id)
}
// The city around the player, from recordings: street, passing cars, birds and water.
// While it sounds, the simple hiss and bird call below keep quiet. A phone keeps to
// those: the recordings take too much of its memory and data.
export const cityRecordings = !globalThis.matchMedia?.('(pointer: coarse)').matches
const cityLevels = { Full: 1, Soft: 0.45, Off: 0 }
let around, cityMode = 'Full'
try { if (localStorage.getItem('yerevan.city-sound') in cityLevels) cityMode = localStorage.getItem('yerevan.city-sound') } catch {}
export const citySoundMode = () => cityMode
export function cycleCitySound() {
  const names = Object.keys(cityLevels)
  cityMode = names[(names.indexOf(cityMode) + 1) % names.length]
  try { localStorage.setItem('yerevan.city-sound', cityMode) } catch {}
  return cityMode
}
export function cityAround(dt, view) {
  if (!cityRecordings || !ctx || !enabled || menuOpen || (!around && cityMode === 'Off')) return
  around ??= citySound(ctx, master)
  around.level = cityLevels[cityMode]
  // Lower while the radio plays, or a Niva that plays for the whole street.
  view.music = (inCar && !!(source || stationNow())) || !!street?.number
  around.update(dt, view)
}
const cityPlays = () => !!around?.alive && cityMode !== 'Off'
function tone(hz, duration, gain, type = 'sine', delay = 0, end = hz) {
  if (!ctx || !enabled) return
  let o = ctx.createOscillator(),
    g = ctx.createGain(),
    t = ctx.currentTime + delay
  o.type = type
  o.frequency.value = hz
  o.frequency.exponentialRampToValueAtTime(end, t + duration)
  g.gain.value = 0.0001
  g.gain.linearRampToValueAtTime(gain, t + 0.009)
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + duration + 0.025)
}
// Inharmonic upper partials have a short attack. The low hum persists after each strike.
export function churchBells() {
  for (const [hz, delay, gain] of [
    [349.23, 0, 1],
    [440, 0.966, 0.75],
    [523.25, 1.597, 0.63],
    [349.23, 2.45, 0.88],
  ]) {
    for (const [ratio, life, strength] of [
      [0.501, 4.76, 0.091],
      [1, 3.836, 0.179],
      [1.197, 2.997, 0.063],
      [1.504, 2.38, 0.061],
      [2.005, 2.525, 0.087],
      [2.68, 1.102, 0.038],
      [4.219, 0.455, 0.029],
    ]) {
      tone(hz * ratio, life, gain * strength, 'sine', delay)
    }
  }
}
// The walk light for people who cannot see it. Quicker once it is nearly over.
export function walkTick(near, last) {
  tone(last ? 1240 : 880, 0.035, 0.05 * near, 'square', 0, last ? 1180 : 840)
}
// A flock goes up: a burst of short beats that thins out.
export function wings(birds, distance) {
  if (!enabled || !ctx || !noiseBuf || distance > 40) return
  const loud = Math.min(1, birds / 6) / (1 + distance * 0.12)
  for (let k = 0; k < 16; k++) {
    const t = ctx.currentTime + k * 0.052 + Math.random() * 0.03
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain()
    s.buffer = noiseBuf
    f.type = 'bandpass'
    f.frequency.value = 620 + Math.random() * 900
    f.Q.value = 0.8
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(0.3 * loud * (1 - k / 17), t + 0.012)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06)
    s.connect(f).connect(g).connect(master)
    s.start(t, Math.random() * 2)
    s.stop(t + 0.07)
  }
}
// Two fingers in the mouth: stop, right there.
export function whistle() {
  tone(2350, 0.09, 0.11, 'sine', 0, 2900)
  tone(2900, 0.16, 0.12, 'sine', 0.1, 2500)
}
export function sensor(close) {
  tone(close ? 1480 : 1180, 0.045, 0.045, 'square')
}
// Three recorded horns: 1 for most cars, 2 lower for big ones, 3 a short beep for small
// and old ones. A new press cuts the one before it short.
const deep = ['gclass', 'patrol', 'l9', 'rx', 'cyber', 'ambulance', 'minibus', 'fire', 'bus12', 'bus8', 'trolley']
const small = ['lada07', 'priora', 'niva', 'nivaUp', 'tiida', 'astra']
export const hornOf = (body) => (deep.includes(body) ? 2 : small.includes(body) ? 3 : 1)
const horns = new Map()
let pressed
function hornSound(body) {
  const path = `sounds/car-horn${hornOf(body)}.mp3`
  if (!horns.has(path)) horns.set(path, fetch(window.bundleFiles?.[path] || './' + path)
    .then((r) => r.arrayBuffer())
    .then((bytes) => ctx.decodeAudioData(bytes))
    .catch(() => void horns.delete(path)))
  return horns.get(path)
}
// Spoken lines, many in one file. parts: { name: [start, length] } in seconds. A line has
// one speaker; the next one cuts it off. Same mute switch as the rest.
export function spoken(path, parts) {
  let file = null, now = null, here = false
  const load = () => (file ??= fetch(window.bundleFiles?.[path] || './' + path)
    .then((r) => { if (!r.ok) throw new Error(path + ' ' + r.status); return r.arrayBuffer() })
    .then((bytes) => ctx.decodeAudioData(bytes))
    .then((buffer) => ((here = true), buffer))
    .catch((e) => ((here = true), console.warn('No voices', e), (file = Promise.resolve(null)))))
  const stop = () => {
    if (now?.node) {
      now.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.02)
      now.node.stop(ctx.currentTime + 0.1)
    }
    now = null
  }
  return {
    ready: () => void (ctx && load()),
    stop,
    // False while the file is still on its way. A line that is asked for now would be lost.
    get here() { return here },
    get awake() { return !!ctx && ctx.state === 'running' },
    get busy() { return !!now && ctx.currentTime < now.until },
    // near: 0…1, side: -1…1, wait: seconds. Returns how long the line is.
    say(name, { near = 1, side = 0, wait = 0 } = {}) {
      const part = parts[name]
      if (!part || !ctx) return 0
      stop()
      const line = (now = { until: ctx.currentTime + wait + part[1] })
      const from = ctx.currentTime + wait
      load().then((buffer) => {
        if (!buffer || now !== line || ctx.currentTime > from + 0.7) return
        const node = ctx.createBufferSource(), gain = ctx.createGain(), pan = ctx.createStereoPanner()
        node.buffer = buffer
        gain.gain.value = 1.9 * near
        pan.pan.value = side
        node.connect(gain).connect(pan).connect(master)
        const at = Math.max(from, ctx.currentTime)
        node.start(at, part[0], part[1])
        line.until = at + part[1]
        Object.assign(line, { node, gain })
      })
      return part[1]
    },
  }
}
// Loads it, so that the first press is not late.
export const readyHorn = (body) => void (ctx && hornSound(body))
export function carHorn(body, times = 1) {
  if (!ctx || !enabled) return
  hornSound(body).then((buffer) => {
    if (!buffer) return
    pressed?.gain.setTargetAtTime(0, ctx.currentTime, 0.015)
    const gain = pressed = ctx.createGain()
    gain.gain.value = 0.9
    gain.connect(master)
    for (let i = 0; i < times; i++) {
      const from = ctx.createBufferSource()
      from.buffer = buffer
      from.connect(gain)
      from.start(ctx.currentTime + i * 0.7)
    }
  })
}
export function chime(big = false) {
  ;(big ? [440, 554, 659, 880, 1108] : [659, 880]).forEach((hz, i) =>
    tone(hz, 0.51, 0.18, 'triangle', 0.086 * i),
  )
}
export function shutter() {
  if (!enabled || !ctx || !noiseBuf) return
  for (const [offset, frequency, duration] of [
    [0, 2300, 0.037],
    [0.076, 1380, 0.058],
    [0.167, 540, 0.14],
  ]) {
    const t = ctx.currentTime + offset,
      s = ctx.createBufferSource(),
      f = ctx.createBiquadFilter(),
      g = ctx.createGain()
    s.buffer = noiseBuf
    f.type = 'bandpass'
    f.frequency.value = frequency
    g.gain.setValueAtTime(offset > 0.1 ? 0.17 : 0.72, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + duration)
    s.connect(f).connect(g).connect(master)
    s.start(t)
    s.stop(t + duration)
  }
  tone(811, 0.039, 0.14, 'triangle', 0.081, 96)
}
export function impact() {
  tone(106, 0.28, 0.43, 'triangle', 0, 27)
}
export function quiet(flag, riding = inCar) {
  inCar = riding
  menuOpen = flag
  if (flag) streetMusic(0)
  actor?.pause(flag)
  pauseVenue(flag)
  syncRadio()
  if (ctx) master.gain.setTargetAtTime(enabled && !flag ? 0.46 : 0, ctx.currentTime, 0.09)
}
export function soundscape(dt, speed, driving, wet, grounded, gallery = false, slide = 0, engine = true) {
  if (!ctx) return
  // Other places than the city do not ask for the music of the street any more.
  if (street?.number && performance.now() - heard > 500) streetMusic(0)
  if (inCar !== driving) {
    inCar = driving
    syncRadio()
  }
  if (!enabled) return
  const t = ctx.currentTime
  const city = cityPlays()
  air.gain.setTargetAtTime(city ? 0 : 0.147 * wet + 0.006, t, 0.19)
  ambience.gain.setTargetAtTime(city ? 0 : 0.115, t, 0.4)
  rub.gain.setTargetAtTime(driving ? slide * 0.34 : 0, t, 0.06)
  motor.frequency.setTargetAtTime(39 + (speed % 10) * 4.7 + speed * 1.4, t, 0.075)
  vol.gain.setTargetAtTime(driving && engine ? (source ? 0.068 : 0.125) : 0, t, 0.07)
  if (!driving && grounded && speed > 0.32) {
    pace -= dt
    if (pace < 0) {
      pace = 0.42 - Math.min(speed, 7.5) * 0.0147
      tone(gallery ? 215 : 135, 0.124, 0.17, 'triangle', 0, 44)
      if (gallery) tone(198, 0.127, 0.046, 'triangle', 0.069, 68)
      let s = ctx.createBufferSource(),
        g = ctx.createGain(),
        f = ctx.createBiquadFilter()
      f.frequency.value = 1620
      s.buffer = noiseBuf
      g.gain.value = 0.105
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.092)
      s.connect(f).connect(g).connect(master)
      s.start(t, Math.random() * 2)
      s.stop(t + 0.1)
    }
  }
  bird -= dt
  if (!inRestaurant && !gallery && !city && bird < 0) {
    tone(2060, 0.19, 0.024, 'sine', 0, 3650)
    tone(2830, 0.13, 0.025, 'sine', 0.16, 2150)
    bird = 4 + Math.random() * 8
  }
}

export const songs = [
  {
    title: 'Վերվերի · Ververi',
    id: 'ververi',
    info: 'Folk dance at the Cascade',
    by: 'T.Madoyan',
    source: 'Armenian_folk_dance_at_the_Cascade.webm',
  },
  {
    title: 'Դհոլ · Dhol',
    id: 'dhol',
    info: 'Mihran Badoyan on dhol',
    by: 'Արարատ Թրվանց',
    source: 'Performance_with_the_Armenian_dhol_01.webm',
  },
  {
    title: 'Դուդուկ · Duduk',
    id: 'duduk',
    info: 'Folk melody on duduk',
    by: 'I. Mazia',
    source: 'Sound_of_Armenian_Duduk.ogg',
  },
  {
    title: 'Գլգլալեն ջուրն է իջնում',
    id: 'glglalen',
    info: 'Yan Sargsyan · folk song',
    by: 'Արարատ Թրվանց',
    source: 'Armenian_folk_song.webm',
  },
  {
    title: 'Քանոն · Kanun',
    id: 'kanun',
    info: 'Live in Armenia · CC0',
    by: 'Benoît Prieur',
    source: 'Kanun_music_during_the_5th_anniversary_of_Wikimedia_Armenia.webm',
  },
  {
    title: 'Երգ ու քանոն',
    id: 'yerger',
    info: 'Voice & kanun · CC0',
    by: 'Benoît Prieur',
    source: 'Kanun_music_and_singing_during_the_5th_anniversary_of_Wikimedia_Armenia.ogg',
  },
  {
    title: 'Ալագյազ · Խնկի ծառ',
    id: 'alagyaz',
    info: 'Komitas on piano · 1912 · Public domain',
    by: 'Armenak Shahmuradian',
    source: 'Alagyaz_–_Xnki_tsar_(Armenak_Shahmuradian_sings,_Komitas_accompanies)_-_1912.ogg',
  },
  {
    id: 'yard-dance', title: 'Քոչարի · Kochari',
    info: 'Tamanyan Street · CC0', by: 'Benoît Prieur',
    source: 'Danse_arménienne_-_rue_Tamanian_à_Erevan_(Arménie)_en_juillet_2017.webm',
  },
  {
    id: 'wedding-ride', title: 'Կոմիտասի շորոր',
    info: 'Komitasi Shoror · Cascade · CC BY-SA 4.0', by: 'Avetisyan Ani',
    source: 'Komitasi_Shoror_Dance_at_Cascade.webm',
  },
  {
    id: 'papuri', title: 'Փափուռի · Papuri',
    info: 'Cascade · CC BY-SA 4.0', by: 'Avetisyan Ani',
    source: 'Papuri_Dance_at_Cascade.webm',
  },
  {
    id: 'mayroke', title: 'Մայրոքե · Mayroke',
    info: 'Cascade · CC BY-SA 4.0', by: 'T.Madoyan',
    source: 'Armenian_folk_dance_Mayroke_in_Motion.webm',
  },
  {
    id: 'eli-eli', title: 'Էլի Էլի · Eli Eli',
    info: 'Grigory Esayan · Armenian pop · CC BY 3.0', by: 'Grigory Esayan',
    source: 'Grigory_Esayan_-_Eli_Eli_-_Григорий_Есаян_Official_Music_Video_2016.webm',
  },
]
// Vary the first song across cars of the same model without polling at drive time.
const presets = [
  ['ververi', 'eli-eli', 'papuri'],
  ['kanun', 'yard-dance', 'duduk'],
  ['yerger', 'kanun', 'mayroke'],
  ['eli-eli', 'papuri', 'dhol'],
  ['kanun', 'ververi', 'wedding-ride'],
  ['alagyaz', 'mayroke', 'glglalen'],
  ['duduk', 'eli-eli', 'ververi'],
  ['glglalen', 'papuri', 'kanun', 'eli-eli', 'mayroke'],
].map(ids => ids.map(id => songs.findIndex(song => song.id === id)))
export function carPreset(model, cab, plate) {
  const choices = cab ? presets[7] : presets[(model % 7) || 0]
  return choices[plate % choices.length]
}

const radios = new WeakMap()
const home = {}
let active = home
export function carRadio(car) {
  const next = car || home
  if (next === active) return
  radios.set(active, { track, offset: radioPosition() })
  active = next
  const saved = radios.get(active)
  track = saved?.track ?? (active.music ? songs.findIndex((s) => s.id === streetSongs[active.music - 1]) : active.preset) ?? 0
  offset = saved?.offset ?? 0
  inCar = !!car
  syncRadio(true)
}
let inRestaurant = false
export function diningMusic(flag) {
  if (flag === inRestaurant) return
  inRestaurant = flag
  if (flag) actor?.prepare()
  else actor?.stop()
  syncRadio()
}
let atHome = false
export function stereo(flag) {
  atHome = flag
  if (flag && track === songs.length) track = 0
  syncRadio()
}
let inCar = false,
  track = 0,
  source,
  started = 0,
  offset = 0,
  request = 0
const decoded = new Map()
let stream, streamGain
export function nextTrack() {
  if (procession >= 0) {
    procession = (procession + 1) % weddingSet.length
    weddingOffset = 0
    syncRadio(true, true)
    return
  }
  // On a live station the next song is the one from before.
  selectTrack(track >= firstLive ? lastSong : (track + 1) % (songs.length + 1))
}
// The songs come first, then "off", then the live stations.
const firstLive = songs.length + 1
let lastSong = 0
const stationNow = () => (procession < 0 && !(inRestaurant && !inCar) ? live[track - firstLive] : undefined)
export function nextStation() {
  if (!live.length || procession >= 0) return
  if (track < firstLive) lastSong = Math.min(track, songs.length - 1)
  selectTrack(track < firstLive ? firstLive : track + 1 - firstLive < live.length ? track + 1 : lastSong)
}
export const radioTitle = () => live[track - firstLive]?.title ?? songs[track]?.title ?? 'Radio off'
let tuner, tunerGain, hiss, tuning
function untune() {
  clearTimeout(tuning)
  hiss?.stop()
  hiss = null
  if (!tuner?.hasAttribute('src')) return
  tuner.pause()
  tuner.removeAttribute('src')
  tuner.load()
}
// Live radio cannot wait: after a pause it goes on with whatever is on air now.
function tune(id, station, label) {
  if (!tuner) {
    tuner = new Audio()
    tuner.crossOrigin = 'anonymous'
    tunerGain = ctx.createGain()
    ctx.createMediaElementSource(tuner).connect(tunerGain).connect(master)
  }
  const mine = () => id === request
  label.textContent = 'Tuning…'
  const loud = ctx.createGain(), band = ctx.createBiquadFilter()
  hiss = ctx.createBufferSource()
  hiss.buffer = noiseBuf
  hiss.loop = true
  band.type = 'bandpass'
  band.frequency.value = 1900
  loud.gain.value = 0.09
  hiss.connect(band).connect(loud).connect(master)
  hiss.start()
  const lost = () => {
    if (!mine()) return
    clearTimeout(tuning)
    label.textContent = 'No signal'
    tuning = setTimeout(() => mine() && selectTrack(lastSong), 1600)
  }
  const wait = () => {
    if (!mine()) return
    clearTimeout(tuning)
    tuning = setTimeout(lost, 10000)
  }
  tuner.onplaying = () => {
    if (!mine()) return
    clearTimeout(tuning)
    hiss?.stop()
    hiss = null
    label.textContent = station.title
  }
  tuner.onwaiting = wait
  tuner.onerror = tuner.onended = lost
  tunerGain.gain.value = 0.7
  tuner.src = station.url
  wait()
  tuner.play()?.catch(lost)
}
export function selectedTrack() {
  return track
}
export function selectTrack(index) {
  track = index
  offset = 0
  syncRadio(true)
}
let procession = -1, weddingOffset = 0, handoff
// Only recordings from the public dance gatherings at Cascade go in the convoy.
const weddingSet = ['mayroke', 'ververi', 'papuri', 'wedding-ride']
  .map(id => songs.find(s => s.id === id))

// A delivery borrows the speakers, but the car keeps its own station and playhead.
function radioPosition() {
  if (stream && source === stream) return stream.currentTime
  return source && !source.loop && procession < 0 ? Math.max(0, ctx.currentTime - started) : offset
}
export function weddingRadio(start) {
  if (start && procession < 0) offset = radioPosition()
  procession = start ? 0 : -1
  weddingOffset = 0
  syncRadio(true)
}
// For a story in which one has to hear something else. The song goes on afterwards.
let hushed = false
export function hushRadio(on) {
  if (on === hushed) return
  hushed = on
  syncRadio()
}
async function syncRadio(changed = false, blend = false) {
  clearTimeout(handoff)
  const id = ++request
  const background = inRestaurant && !inCar
  const song = procession >= 0 ? weddingSet[procession] : background ? songs.find((s) => s.id === 'kanun') : songs[track]
  const station = stationNow()
  const label = document.getElementById('track')
  label.textContent = !enabled ? 'Muted · V' : (station?.title ?? song?.title ?? 'Radio off')
  document.body?.classList.toggle('onAir', !!station && enabled)
  untune()
  if (!ctx) return
  const t = ctx.currentTime
  if (source) {
    if (!changed && !source.loop) {
      if (procession >= 0) weddingOffset = Math.max(0, t - started)
      else offset = radioPosition()
    }
    source.onended = null
    if (source === stream) stream.pause()
    else {
      source.gain.gain.setTargetAtTime(0, t, blend ? 0.19 : 0.035)
      source.stop(t + (blend ? 0.85 : 0.16))
    }
    source = null
  }
  // Stop network activity on exit or radio off. A menu pause keeps the cue buffered.
  if (stream?.hasAttribute('src') && ((!inCar && !atHome) || !song || procession >= 0 || !enabled || hushed)) {
    stream.removeAttribute('src')
    stream.load()
  }
  if (hushed) return
  if (station && (inCar || atHome) && enabled && !menuOpen) return tune(id, station, label)
  if ((!inCar && !atHome && !background) || !song || !enabled || menuOpen) return
  const path = 'music/' + song.id + '.mp3'
  const level = 0.76
  const advance = () => {
    if (id !== request) return
    source = null
    if (procession >= 0) {
      procession = (procession + 1) % weddingSet.length
      weddingOffset = 0
    } else {
      track = (track + 1) % songs.length
      offset = 0
    }
    syncRadio()
  }
  // Hosted car and home radio use one native player and the same master mix.
  // Keep the offline file, timed wedding cues and seamless restaurant loop on buffers.
  if (!window.bundleFiles && !background && procession < 0 && ctx.createMediaElementSource) {
    try {
      if (!stream) {
        const player = new Audio()
        player.preload = 'none'
        streamGain = ctx.createGain()
        ctx.createMediaElementSource(player).connect(streamGain).connect(master)
        stream = player
      }
      decoded.clear()
      if (stream.getAttribute('src') !== './' + path) stream.src = './' + path
      if (stream.currentTime !== offset) stream.currentTime = offset
      streamGain.gain.setTargetAtTime(level, t, 0.09)
      stream.onended = advance
      source = stream
      await stream.play()
      return
    } catch {
      // A rapid skip can reject the previous play promise. Only the current song
      // may fall back to Web Audio if the browser refuses media playback.
      if (id !== request) return
      if (stream) {
        stream.onended = null
        stream.pause()
        stream.removeAttribute('src')
        stream.load()
      }
      source = null
    }
  }
  if (!decoded.has(path)) {
    decoded.clear()
    decoded.set(
      path,
      fetch(window.bundleFiles?.[path] || './' + path)
        .then((r) => r.arrayBuffer())
        .then((bytes) => ctx.decodeAudioData(bytes)),
    )
  }
  try {
    const buffer = await decoded.get(path)
    if (id !== request) return
    const s = ctx.createBufferSource()
    s.buffer = buffer
    s.gain = ctx.createGain()
    s.gain.gain.value = 0
    s.loop = background
    s.gain.gain.setTargetAtTime(background ? 0.172 : level, ctx.currentTime, background ? 0.66 : 0.09)
    s.connect(s.gain).connect(master)
    s.onended = advance
    source = s
    const cue = background ? 0 : (procession >= 0 ? weddingOffset : offset) % buffer.duration
    started = ctx.currentTime - cue
    s.start(0, cue)
    if (procession >= 0) {
      // Start the next request inside the outgoing fade. A suspended context
      // can lag wall time, so consult the audio clock again when the timer fires.
      const transition = () => {
        if (id !== request || source !== s) return
        const left = started + buffer.duration - ctx.currentTime - 0.8
        if (left <= 0) nextTrack()
        else handoff = setTimeout(transition, left * 1000)
      }
      transition()
    }
  } catch (e) {
    decoded.delete(path)
    if (id === request) label.textContent = 'Retry radio'
    console.warn('Radio unavailable', e)
  }
}
export function actionSound(kind, strength = 1) {
  if (!ctx || !enabled) return
  if (kind === 'votive') {
    for (const [hz, duration, gain] of [
      [392, 3.88, 0.088],
      [784, 2.79, 0.044],
      [1163, 1.54, 0.021],
      [1582, 0.88, 0.018],
    ])
      tone(hz, duration, gain)
    return
  }
  if (kind === 'confirm') {
    tone(1650, 0.054, 0.135, 'sine', 0, 890)
    tone(2670, 0.067, 0.065, 'sine', 0.032, 1520)
    return
  }
  const t = ctx.currentTime,
    g = ctx.createGain()
  const hiss = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter()
  const crash = kind === 'crash'
  const length = crash ? 0.42 : 0.17
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(crash ? 2900 : 550, t)
  filter.frequency.exponentialRampToValueAtTime(crash ? 310 : 1810, t + length)
  hiss.buffer = noiseBuf
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime((crash ? 0.93 : 0.23) * strength, t + (crash ? 0.009 : 0.07))
  g.gain.exponentialRampToValueAtTime(0.001, t + length)
  hiss.connect(filter).connect(g).connect(master)
  hiss.start(t, Math.random() * 2)
  hiss.stop(t + length)
  if (crash) {
    tone(156, 0.48, 0.6 * strength, 'triangle', 0, 29)
    tone(581, 0.235, 0.13 * strength, 'triangle', 0.027, 130)
  }
}

// The motor of an electric scooter: a thin whine that climbs with the speed. skid: 0 to 1.
let whine
export function scooterHum(speed, skid = 0) {
  if (!ctx || (!whine && !speed)) return
  if (!whine) {
    const tone = ctx.createOscillator(), over = ctx.createOscillator(), dull = ctx.createBiquadFilter(), gain = ctx.createGain()
    tone.type = over.type = 'triangle'
    dull.type = 'lowpass'
    dull.frequency.value = 1500
    gain.gain.value = 0
    tone.connect(dull)
    over.connect(dull)
    dull.connect(gain).connect(master)
    tone.start()
    over.start()
    whine = { tone, over, gain }
  }
  const t = ctx.currentTime, pace = Math.abs(speed)
  whine.tone.frequency.setTargetAtTime(130 + pace * 34, t, 0.08)
  whine.over.frequency.setTargetAtTime(262 + pace * 69, t, 0.08)
  whine.gain.gain.setTargetAtTime(pace > 0.3 && enabled ? 0.018 + pace * 0.0022 : 0, t, 0.09)
  rub.gain.setTargetAtTime(skid * 0.2, t, 0.05)
}
// Something that a car knocks over: a dull thump of the bumper and the ring of what it hit.
// Each time a little higher or lower, and never more than two in a tenth of a second, or a
// row of bins would be noise. Only the hit itself sounds, not every bounce.
const ring = {
  metal: [[212, 0.9, 0.2, 'triangle', 178], [553, 0.62, 0.085, 'sine', 505], [1190, 0.3, 0.05, 'sine', 1080]],
  plate: [[720, 0.34, 0.1, 'triangle', 610], [1730, 0.2, 0.05, 'sine', 1500]],
  tin: [[318, 0.24, 0.16, 'square', 190], [860, 0.18, 0.06, 'triangle', 620]],
  wood: [[186, 0.13, 0.32, 'triangle', 92], [430, 0.07, 0.12, 'triangle', 240]],
  plastic: [[262, 0.09, 0.2, 'triangle', 150], [610, 0.06, 0.08, 'triangle', 330]],
  stone: [[118, 0.17, 0.3, 'triangle', 60]],
  thud: [[88, 0.34, 0.5, 'triangle', 34], [230, 0.12, 0.14, 'triangle', 90]],
  tree: [[142, 0.2, 0.42, 'triangle', 58], [390, 0.08, 0.2, 'square', 130], [270, 0.1, 0.2, 'square', 90]],
}
let knocked = []
// A dhol: the thick skin, or the thin one at the rim.
export function dhol(low = true, strength = 1) {
  if (!ctx || !enabled) return
  if (low) {
    tone(118, 0.3, 0.62 * strength, 'sine', 0, 58)
    tone(236, 0.07, 0.2 * strength, 'triangle', 0, 120)
  } else {
    tone(520, 0.075, 0.2 * strength, 'triangle', 0, 310)
    tone(1240, 0.03, 0.07 * strength, 'square', 0, 900)
  }
}
export function knockSound(kind, strength = 1) {
  if (!ctx || !enabled) return
  const now = ctx.currentTime
  knocked = knocked.filter((t) => now - t < 0.1)
  if (knocked.length > 1) return
  knocked.push(now)
  const pitch = 0.88 + Math.random() * 0.24
  tone(94, 0.16, 0.5 * strength, 'triangle', 0, 38)
  ring[kind]?.forEach(([hz, duration, gain, wave, end], i) => tone(hz * pitch, duration, gain * strength, wave, 0.006 + i * 0.012, end * pitch))
}

// An unpacked song takes 13 to 38 MB. A minute after it was last heard it goes, and the
// next visit unpacks it once more. On a phone every one of them counts.
export const songRest = 60 // seconds
// Separate loop for the square, so entering the GT keeps the radio selection.
let dance,
  loadingDance = false,
  danceBuffer,
  danced = 0
function forgetSongs() {
  const now = ctx.currentTime
  if (danceBuffer && now - danced > songRest) {
    danceBuffer = null
    loadingDance = false
  }
  if (!hall && venueBuffers.size && now - left > songRest) venueBuffers.clear()
}
export function showMusic(volume) {
  if (!ctx) return 0
  if (!volume || !enabled) {
    if (dance) {
      dance.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.063)
      dance.source.stop(ctx.currentTime + 0.33)
      dance = null
    }
    forgetSongs()
    return 0
  }
  danced = ctx.currentTime
  if (!danceBuffer) {
    if (!loadingDance) {
      loadingDance = true
      const path = 'music/ververi.mp3'
      fetch(window.bundleFiles?.[path] || './' + path)
        .then((r) => r.arrayBuffer())
        .then((bytes) => ctx.decodeAudioData(bytes))
        .then((buffer) => {
          danceBuffer = buffer
        })
        .catch(() => console.warn('Fountain music unavailable'))
    }
    return 0
  }
  if (!dance) {
    const source = ctx.createBufferSource(),
      gain = ctx.createGain(),
      analyser = ctx.createAnalyser()
    analyser.fftSize = 512
    analyser.smoothingTimeConstant = 0.41
    source.buffer = danceBuffer
    source.loop = true
    gain.gain.value = 0
    source.connect(analyser).connect(gain).connect(master)
    source.start()
    dance = { source, gain, analyser, bands: new Uint8Array(analyser.frequencyBinCount) }
  }
  dance.gain.gain.setTargetAtTime(volume * 0.71, ctx.currentTime, 0.15)
  dance.analyser.getByteFrequencyData(dance.bands)
  const [a, b, c, d] = dance.bands
  return Math.min(1, Math.max(0, ((a + b + c + d) / 4 - 65) / 127))
}

// A Niva that plays for the whole street (see tuned() in carMix.js): the nearest one, with
// one of three songs of the radio. Outside one hears it through closed windows, from afar
// only the bass, the voices close by. Who gets in finds the same song on the radio.
export const streetSongs = ['eli-eli', 'yard-dance', 'papuri']
export const streetReach = 46 // metres
let street,
  heard = 0
// number: 1 to 3, or 0 for silence. away: metres. side: -1 left to 1 right.
export function streetMusic(number, away = 0, side = 0) {
  if (!ctx) return
  const now = performance.now(),
    t = ctx.currentTime
  heard = now
  if (!number || !enabled || menuOpen || hushed || atHome || inRestaurant || away > streetReach) {
    if (!street?.number) return
    street.number = 0
    street.gain.gain.setTargetAtTime(0, t, 0.15)
    street.rest = setTimeout(() => street.player.pause(), 800)
    return
  }
  if (!street) {
    const player = new Audio(),
      bass = ctx.createBiquadFilter(),
      dull = ctx.createBiquadFilter(),
      pan = ctx.createStereoPanner(),
      gain = ctx.createGain()
    player.preload = 'none'
    player.loop = true
    // It has been playing for a while when one comes by.
    player.onloadedmetadata = () => {
      if (player.duration > 1 && player.duration < 1e5) player.currentTime = (performance.now() / 1000 + 17) % player.duration
    }
    bass.type = 'lowshelf'
    bass.frequency.value = 110
    bass.gain.value = 9
    dull.type = 'lowpass'
    gain.gain.value = 0
    ctx.createMediaElementSource(player).connect(bass).connect(dull).connect(pan).connect(gain).connect(master)
    street = { player, dull, pan, gain, number: 0, wait: 0 }
  }
  if (street.number !== number) {
    if (now < street.wait) return
    clearTimeout(street.rest)
    const path = 'music/' + streetSongs[number - 1] + '.mp3',
      src = window.bundleFiles?.[path] || './' + path
    if (street.player.getAttribute('src') !== src) street.player.src = src
    street.number = number
    street.player.play().catch(() => {
      // Not allowed yet, or no network: ask again later.
      street.number = 0
      street.wait = performance.now() + 4000
    })
  }
  const near = 1 - away / streetReach
  street.gain.gain.setTargetAtTime(0.72 * near ** 1.6 * (inCar ? 0.4 : 1), t, 0.12)
  street.dull.frequency.setTargetAtTime((240 + 3400 * near ** 3) * (inCar ? 0.5 : 1), t, 0.12)
  street.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, side)) * 0.7, t, 0.12)
}

// Small, dry hardwood taps. A throw rattles, a move clicks at each landing.
export function nardiSound(action, steps = 1) {
  if (!ctx || !enabled) return
  if (action === 'roll') {
    for (const [i, hz] of [913, 1274, 870, 1131, 795, 1315].entries()) {
      tone(hz, 0.048, 0.046 - i * 0.005, 'triangle', i * 0.032 + i * i * 0.005, hz * 0.59)
    }
    return
  }
  for (let i = 0; i < steps; i++) {
    const delay = i * 0.12
    tone(460, 0.075, 0.062, 'sine', delay, 245)
    tone(1120, 0.043, 0.023, 'triangle', delay, 850)
  }
  if (action === 'win') chime(true)
}

// Thunder: a crack when it is close, then a long roll that sinks away.
export function thunder(near = 0.5) {
  if (!ctx || !enabled) return
  const t = ctx.currentTime, length = 2.4 + (1 - near) * 2
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain()
  s.buffer = noiseBuf
  s.loop = true
  f.type = 'lowpass'
  f.frequency.setValueAtTime(180 + near * near * 3400, t)
  f.frequency.exponentialRampToValueAtTime(70, t + length)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(0.75 * near + 0.2, t + 0.04 + (1 - near) * 0.35)
  for (let i = 1; i < 5; i++) g.gain.linearRampToValueAtTime((0.5 * near + 0.15) / (i * 0.8) * (i % 2 ? 0.45 : 1), t + (length * i) / 5.5)
  g.gain.exponentialRampToValueAtTime(0.001, t + length)
  s.connect(f).connect(g).connect(master)
  s.start(t, Math.random() * 1.5)
  s.stop(t + length)
}
// A diesel on its starter. It catches, or it does not.
export function dieselSound(runs) {
  for (let i = 0; i < 7; i++) tone(92 + (i % 2) * 14, 0.11, 0.2, 'sawtooth', i * 0.13, 60)
  if (runs) for (let i = 0; i < 26; i++) tone(74 + i * 0.7, 0.09, 0.2, 'triangle', 0.95 + i * (0.12 - i * 0.0018), 44)
}

// Phenolic balls: a dry, high click that grows with the hit. A pocket is a low knock.
export function ballSound(strength, pocket = false) {
  if (!ctx || !enabled) return
  const g = Math.min(1, strength / 3) ** 0.7
  if (pocket) {
    tone(168, 0.13, 0.2, 'triangle', 0, 82)
    tone(410, 0.05, 0.07, 'triangle', 0.05, 240)
    return
  }
  tone(2350, 0.028, 0.16 * g, 'triangle', 0, 1500)
  tone(3900, 0.016, 0.07 * g, 'sine', 0, 3100)
}

// Layer short resonant pops over filtered breath for the bite and the broth.
export function mealSound(kind) {
  if (!ctx || !enabled) return
  if (kind === 'drip') {
    // The first blob hits porcelain. The little rebounds trail off.
    for (let i = 0; i < 5; i++)
      tone(158 + 72 * i, 0.095, 0.071 / (1 + i * 0.55), 'sine', i * 0.067, 432 + i * 137)
    tone(1478, 0.26, 0.018, 'sine', 0.036)
    return
  }
  if (kind === 'plate') {
    tone(1309, 0.29, 0.052, 'sine', 0, 1311)
    tone(2025, 0.42, 0.021, 'sine', 0.053)
    return
  }
  const sip = kind === 'sip',
    duration = sip ? 0.6 : kind === 'splash' ? 0.36 : 0.17
  const s = ctx.createBufferSource(),
    gain = ctx.createGain(),
    filter = ctx.createBiquadFilter(),
    t = ctx.currentTime
  s.buffer = noiseBuf
  filter.type = 'bandpass'
  filter.frequency.value = sip ? 850 : 1800
  filter.frequency.exponentialRampToValueAtTime(sip ? 1520 : 290, t + duration)
  gain.gain.value = 0
  gain.gain.linearRampToValueAtTime(0.3, t + 0.04)
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration)
  s.connect(filter).connect(gain).connect(master)
  s.start(t)
  s.stop(t + duration)
  for (let i = 0; i < (sip ? 10 : 5); i++) {
    const f = (kind === 'gulp' ? 118 : 279) + Math.random() * 174
    tone(f, 0.068, 0.038, 'sine', i * duration * 0.105, f * 1.86)
  }
}

let nextClink = 0,
  nextVoice = 0
// Distant groups of syllables behind scattered sounds of cutlery and glasses.
export function restaurantSound(dt) {
  if (!ctx || !enabled) return
  if ((nextClink -= dt) < 0) {
    nextClink = 1.15 + Math.random() * 2.85
    const f = 1312 + Math.random() * 713
    for (let i = 0; i < 3; i++) tone(f * (i === 1 ? 1.54 : 1), 0.34, 0.022 / (i + 1), 'sine', i * 0.079)
  }
  if ((nextVoice -= dt) > 0) return
  nextVoice = 0.143 + Math.random() * 0.12
  const f = 96 + Math.random() * 96
  for (let i = 0; i < 3; i++) {
    const start = ctx.currentTime + i * 0.208
    const src = ctx.createBufferSource(),
      a = ctx.createGain(),
      filter = ctx.createBiquadFilter()
    src.buffer = noiseBuf
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(f * 2.71, start)
    filter.frequency.exponentialRampToValueAtTime(f * (1.63 + Math.random() * 1.73), start + 0.247)
    filter.Q.value = 4.25
    a.gain.setValueAtTime(0.0001, start)
    a.gain.linearRampToValueAtTime(0.164, start + 0.089)
    a.gain.exponentialRampToValueAtTime(0.001, start + 0.365)
    src.connect(filter).connect(a).connect(master)
    src.start(start, Math.random() * 2)
    src.stop(start + 0.371)
  }
}

export function speakArmen(name) {
  if (name) actor?.play(name)
  else actor?.stop()
}
export const armenMouth = () => actor?.mouth() ?? 0

export function tramSound(tower) {
  if (tower) {
    for (const d of [0, 0.108, 0.219]) tone(137, 0.152, 0.097, 'triangle', d, 53)
  } else {
    tone(82, 0.795, 0.061, 'sine', 0, 86)
    tone(243, 0.711, 0.016, 'triangle', 0, 248)
  }
}

// Local venue players have their own playhead. The player's radio preset
// and position in the album survive a visit to either venue.
const venueBuffers = new Map()
let hall = null,
  left = 0
// Freeze the audio clock with the dancers while the game is hidden.
// Muting alone leaves both playing so the player can still follow the steps.
function pauseVenue(flag) {
  if (!hall?.player || flag === (hall.pausedAt != null)) return
  const now = ctx.currentTime
  hall.player.playbackRate.value = flag ? 0 : 1
  if (flag) hall.pausedAt = now
  else {
    hall.started += now - hall.pausedAt
    hall.pausedAt = null
  }
}
export function stopVenue() {
  const old = hall
  hall = null
  if (ctx) left = ctx.currentTime
  if (!old?.player) return
  const time = ctx.currentTime
  old.volume.gain.setTargetAtTime(0, time, 0.073)
  old.player.stop(time + 0.43)
}
export function venueMusic(id) {
  stopVenue()
  if (!id) return
  const record = { id }
  hall = record
  if (!ctx) return
  const path = 'music/' + id + '.mp3'
  if (!venueBuffers.has(id)) {
    venueBuffers.set(
      id,
      fetch(window.bundleFiles?.[path] || './' + path)
        .then((r) => r.arrayBuffer())
        .then((b) => ctx.decodeAudioData(b)),
    )
  }
  venueBuffers
    .get(id)
    .then((buffer) => {
      if (record !== hall) return
      const player = ctx.createBufferSource(),
        volume = ctx.createGain(),
        analyser = ctx.createAnalyser()
      analyser.fftSize = 2048
      player.buffer = buffer
      player.loop = true
      volume.gain.value = 0
      player.connect(analyser).connect(volume).connect(master)
      Object.assign(record, { player, volume, analyser, samples: new Float32Array(analyser.fftSize) })
      volume.gain.setTargetAtTime(id === 'dhol' ? 0.71 : 0.83, ctx.currentTime, 0.146)
      record.started = ctx.currentTime
      pauseVenue(menuOpen)
      player.start(record.started)
    })
    .catch(() => {
      venueBuffers.delete(id)
      if (record === hall) hall = null
    })
}
export function dancePlayhead() {
  if (hall?.id !== 'yard-dance' || !hall.player) return null
  return { seconds: (hall.pausedAt ?? ctx.currentTime) - hall.started, duration: hall.player.buffer.duration }
}
export function venueBeat() {
  if (!hall?.analyser) return 0
  // The mastered dhol track peaks sharply. Measure the waveform over
  // about 45ms so a quiet roll still reads differently from a strong hit.
  const { analyser, samples } = hall
  analyser.getFloatTimeDomainData(samples)
  let energy = 0
  for (let i = 0; i < samples.length; i++) energy += samples[i] * samples[i]
  return Math.min(1, Math.max(0, (Math.sqrt(energy / samples.length) - 0.028) * 4.75))
}
export function jetChime(i) {
  if (!ctx || !enabled) return
  const f = [293.66, 349.23, 440, 523.25][i]
  tone(f, 0.56, 0.138, 'sine', 0, f * 1.02)
  tone(f * 2, 0.32, 0.071, 'triangle', 0.07)
}

export function tunnelStep() {
  for (let d of [0, 0.14, 0.246]) {
    tone(124, 0.169, 0.098 * Math.exp(-11 * d), 'triangle', d, 53)
    tone(613, 0.088, 0.026 * Math.exp(-10 * d), 'triangle', d + 0.024, 112)
  }
}
export function railWhistle() {
  for (let f of [330, 415, 493]) {
    tone(f, 0.94, 0.109, 'triangle', 0.024, f * 0.966)
    tone(f * 1.025, 0.194, 0.052, 'triangle', 0, f)
    tone(f, 0.88, 0.025, 'sine', 0.209, f * 0.946)
  }
}

// Original piano miniature for the memorial. One release bus so leaving
// the spot silences the tails and all future notes, even on a pause.
export function lakeInterlude(lesson = false) {
  wake()
  if (!ctx) return
  const bus = ctx.createGain()
  bus.connect(master)
  const start = ctx.currentTime + 0.032
  function key(note, beat, level, duration) {
    const hz = 440 * 2 ** ((note - 69) / 12),
      on = start + beat * 0.37
    for (let [p, g, d] of [
      [1, 1, 1],
      [1.0018, 0.34, 0.92],
      [2.001, 0.385, 0.57],
      [3.004, 0.171, 0.32],
      [4.01, 0.097, 0.158],
      [6.027, 0.046, 0.083],
    ]) {
      const o = ctx.createOscillator(),
        v = ctx.createGain()
      o.frequency.value = hz * p
      v.gain.setValueAtTime(0.00001, on)
      v.gain.exponentialRampToValueAtTime(g * level, on + 0.006)
      v.gain.exponentialRampToValueAtTime(level * g * 0.36, on + 0.009 + 0.113 * d)
      v.gain.exponentialRampToValueAtTime(0.00001, on + duration * d)
      o.connect(v).connect(bus)
      o.start(on)
      o.stop(on + duration * d + 0.027)
    }
  }
  if (lesson) {
    // An original exercise and reply in 6/8, heard through the upper windows.
    const phrase = [
      62, 63, 66, 67, 69, 67, 66, 63, 62, 61, 62, 57, 62, 66, 67, 69, 70, 73, 74, 73, 70, 69, 67, 66, 63, 66,
      67, 63, 62,
    ]
    phrase.forEach((note, i) => {
      const beat = i * 0.78 + (i % 3 === 2 ? 0.05 : 0)
      key(note, beat, i % 3 === 0 ? 0.111 : 0.079, i === 28 ? 2.18 : 1.19)
      if (i % 6 === 0) key(50, beat, 0.088, 2.67)
      if (i % 6 === 3) key(57, beat, 0.061, 1.67)
    })
    key(50, 21.84, 0.086, 2.1)
    key(57, 21.86, 0.064, 2.1)
  } else {
    const bass = [
      [38, 45, 53, 57],
      [36, 43, 52, 55],
      [34, 41, 50, 53],
      [33, 40, 49, 55],
      [38, 45, 53, 62],
    ]
    for (let [i, chord] of bass.entries())
      chord.forEach((n, j) => key(n, 4.8 * i + j * 0.69, 0.078 - j * 0.006, 3.36))
    for (let [b, m] of [
      [0.06, 69],
      [1.56, 72],
      [2.12, 74],
      [3, 76],
      [4.81, 75],
      [5.15, 76],
      [6.33, 79],
      [7.73, 76],
      [8.46, 74],
      [9.68, 77],
      [11.18, 72],
      [12.66, 70],
      [13.45, 69],
      [14.43, 68],
      [14.73, 69],
      [16.15, 73],
      [17.52, 76],
      [19.26, 74],
      [20.65, 69],
      [21.36, 74],
      [22.16, 81],
    ])
      key(m, b, 0.102, 2.145)
  }
  return () => {
    bus.gain.setTargetAtTime(0.00001, ctx.currentTime, 0.063)
    setTimeout(() => bus.disconnect(), 435)
  }
}

// Vardavar's hiss, glugs and the courtyard warning share the city mixer.
// Snow and ice have no drops: one short breath of noise. From, to in hertz, seconds,
// loudness, sharpness.
const dry = {
  throw: [520, 1250, 0.17, 0.24, 1.1],
  puff: [1500, 260, 0.2, 0.62, 0.6],
  pack: [2100, 900, 0.24, 0.13, 0.8],
  skate: [3100, 5200, 0.3, 0.05, 0.9],
}
export function splashSound(kind, n = 1) {
  if (!ctx || !enabled || menuOpen) return
  if (kind === 'bell') {
    tone(987, 0.28, 0.18, 'sine')
    tone(784, 0.53, 0.18, 'sine', 0.19)
    return
  }
  if (kind === 'pump') {
    for (let j = 0; j < 3; j++) tone(194 + j * 52, 0.115, 0.12, 'sine', j * 0.063, 435 + j * 144)
    return
  }
  if (kind in dry) {
    const [from, to, lasts, loud, q] = dry[kind]
    const source = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      g = ctx.createGain(),
      now = ctx.currentTime
    source.buffer = noiseBuf
    filter.type = 'bandpass'
    filter.Q.value = q
    filter.frequency.setValueAtTime(from, now)
    filter.frequency.exponentialRampToValueAtTime(to, now + lasts)
    g.gain.setValueAtTime(0.001, now)
    g.gain.linearRampToValueAtTime(loud * (0.5 + n), now + lasts * 0.16)
    g.gain.exponentialRampToValueAtTime(0.001, now + lasts)
    source.connect(filter).connect(g).connect(master)
    source.start(now, Math.random() * 1.8, lasts)
    return
  }
  const jet = kind === 'jet',
    start = ctx.currentTime,
    duration = jet ? 0.237 : 0.54
  const source = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    g = ctx.createGain()
  source.buffer = noiseBuf
  filter.type = 'bandpass'
  filter.Q.value = jet ? 1.27 : 0.57
  filter.frequency.setValueAtTime(jet ? 3850 : 1420, start)
  filter.frequency.exponentialRampToValueAtTime(jet ? 850 : 330, start + duration)
  g.gain.setValueAtTime(0.001, start)
  g.gain.linearRampToValueAtTime(jet ? 0.26 : 0.68 * n, start + 0.025)
  g.gain.exponentialRampToValueAtTime(0.001, start + duration)
  source.connect(filter).connect(g).connect(master)
  source.start(start, Math.random() * 1.8, duration)
  if (jet && n) tone(360 + Math.min(10, n) * 44, 0.117, 0.12, 'sine', 0.215, 861 + Math.min(10, n) * 61)
  else
    for (let j = 0; j < 6; j++)
      tone(180 + Math.random() * 220, 0.126, 0.084 * n, 'sine', 0.044 * j, 610 + Math.random() * 390)
}

// Original 6/8 phrase for the corner of Mashtots. Three plucked notes
// per cue. A player's downbeat adds the low drum and a second voice.
export function collegeBeat(i) {
  if (i === true) {
    tone(165, 0.225, 0.182, 'sine', 0, 63)
    tone(820, 0.084, 0.045, 'triangle', 0.002, 172)
    tone(587.33, 0.284, 0.044, 'triangle')
    return
  }
  if (i === false) return tone(147, 0.097, 0.042, 'triangle')
  if (i < 0) return tone(i === -1 ? 988 : 659, 0.152, 0.103)
  const score = [
    [62, 63, 66],
    [67, 69, 67],
    [66, 63, 62],
    [61, 62, 63],
    [66, 67, 69],
    [70, 73, 74],
    [69, 67, 63],
    [62],
  ]
  const hz = (n) => 440 * 2 ** ((n - 69) / 12)
  tone(hz(i % 2 && i !== 7 ? 45 : 50), 0.783, 0.103, 'triangle')
  score[i].forEach((n, j) => {
    const f = hz(n),
      d = j * 0.24733
    tone(f, i === 7 ? 1.346 : 0.498, j === 0 ? 0.139 : 0.093, 'triangle', d)
    tone(f * 2.006, 0.238, 0.041, 'sine', d + 0.003)
    tone(f * 0.998, 0.37, 0.049, 'sine', d + 0.011)
  })
}

// The dance calls share the existing master bus, mute switch and noise sample.
export function weddingSound(event) {
  if (!ctx || !enabled) return
  if (event === 'Left' || event === 'Right' || event === 'miss') {
    const f = event === 'Left' ? 117 : event === 'Right' ? 182 : 78
    tone(f * 1.7, 0.18, 0.36, 'sine', 0, f * 0.58)
    tone(f * 2.1, 0.042, 0.13, 'triangle', 0, f)
    return
  }
  if (event === 'clink') {
    for (const [hz, delay] of [
      [1574, 0],
      [2224, 0.022],
      [3152, 0.025],
      [1844, 0.16],
      [2510, 0.2],
    ])
      tone(hz, 0.68, 0.11, 'sine', delay)
  }
  if (event === 'cake') mealSound('plate')
  const solo = event === 'Stamp',
    n = solo ? 2 : event === 'celebrate' ? 36 : event === 'applause' ? 19 : event === 'answer' ? 6 : 11
  for (let i = 0; i < n; i++) {
    const src = ctx.createBufferSource(),
      f = ctx.createBiquadFilter(),
      gain = ctx.createGain()
    const start =
      ctx.currentTime +
      (solo ? 0.014 * i : i * 0.041 + Math.random() * 0.057 + (event === 'clink' ? 0.14 : 0))
    src.buffer = noiseBuf
    f.type = 'bandpass'
    f.frequency.value = 880 + 1420 * Math.random()
    f.Q.value = 0.83
    gain.gain.setValueAtTime(solo ? 0.68 : 0.22, start)
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.12)
    src.connect(f).connect(gain).connect(master)
    src.start(start, Math.random() * 2, 0.13)
  }
}

// A toy car: a small electric motor that whines, and the horn from its steering wheel.
let toyVoice
export function toyMotor(speed, on) {
  if (!ctx) return
  if (!toyVoice) {
    if (!on) return
    const osc = ctx.createOscillator(), filter = ctx.createBiquadFilter(), gain = ctx.createGain()
    osc.type = 'sawtooth'
    filter.type = 'bandpass'
    filter.Q.value = 1.6
    gain.gain.value = 0
    osc.connect(filter).connect(gain).connect(master)
    osc.start()
    toyVoice = { osc, filter, gain }
  }
  const t = ctx.currentTime, v = Math.abs(speed)
  toyVoice.osc.frequency.setTargetAtTime(70 + v * 88, t, 0.06)
  toyVoice.filter.frequency.setTargetAtTime(420 + v * 330, t, 0.06)
  toyVoice.gain.gain.setTargetAtTime(on && enabled && v > 0.05 ? 0.05 + 0.018 * v : 0, t, 0.05)
}
export function toyHorn(kind) {
  if (kind === 'siren') for (let i = 0; i < 4; i++) tone(i % 2 ? 660 : 880, 0.2, 0.09, 'square', i * 0.2)
  else if (kind === 'tune') [659, 784, 988, 784, 1047].forEach((hz, i) => tone(hz, 0.13, 0.08, 'square', i * 0.13))
  else for (const at of [0, 0.17]) tone(620, 0.11, 0.1, 'square', at, 560)
}

// A phone that buzzes twice in his pocket.
export function ringing() {
  if (!enabled || !ctx) return
  for (const at of [0, 0.75]) for (let i = 0; i < 6; i++) tone(i % 2 ? 1180 : 940, 0.06, 0.09, 'sine', at + i * 0.075)
}

// A day on Aragats: walk or drive a Niva from Lake Kari to the southern peak.
import * as T from 'three'
import { camera as cityCamera, clamp, damp, models, phone, renderer, scene as city } from './engine.js'
import { delta, vehicle } from './actors.js'
import { crowdReply } from './crowdReply.js'
import { hints, icon, key as keyCap, marker } from './hud.js'
import { mountainHud } from './aragatsHud.js'
import { carDeck } from './impacts.js'
import { fleetGoes } from './carFleet.js'
import { pull, push, thud } from './jumpPose.js'
import { knockPerson, shoved } from './knocked.js'
import { aragatsWater } from './aragatsWater.js'
import { aragatsKhash } from './aragatsKhash.js'
import { aragatsStorm } from './aragatsStorm.js'
import { aragatsMap } from './aragatsMap.js'
import { O, indoors } from './stationRooms.js'
import { billiardTable } from './stationTable.js'
import { niva } from './serviceFleet.js'
import { carRadio, chime, impact, nextTrack, quiet, soundscape, splashSound } from './sound.js'
import { aragatsWorld } from './aragatsWorld.js'
import { driveOn, surfaceAt, walkOn } from './aragatsMotion.js'
import { names } from './aragatsStation.js'
import { aragatsPeople, musheghLines } from './aragatsPeople.js'
import { drive as wayUp, follow, heightAt, pace, stops } from './aragatsRoad.js'
import { free } from './aragatsFree.js'
import { prepare } from './prepare.js'
import { fromAragats, toAragats } from './aragatsSpot.js'
import { aragatsDots } from './cityCards.js'

const { PI, hypot, sin, cos, exp, max, min } = Math
const file = 'map/aragats.json'
// The two cars are part of the city's fleet. They are made once and wait between visits.
let car, cab
// Between the parts of the mountain a phone gets a moment to clear up.
const rest = phone ? () => new Promise((ok) => setTimeout(ok, 120)) : () => {}

// focus, input and showAim are the city's own: one pistol, one way to aim it.
// menu opens its pages: the pause and the missions. messages are the bubbles of the city.
export function aragatsVisit({ player, makeRoom = () => {}, held: steer, leave, clear, focus, input, showAim, record, begun, menu, messages, loading, stuck }) {
  const held = (...codes) => +steer(...codes)
  const ui = document.createElement('section')
  ui.id = 'aragats'
  ui.hidden = true
  ui.setAttribute('aria-label', 'Mount Aragats')
  ui.innerHTML = `
    <article class="task" hidden><div><small>ԱՐԱԳԱԾ</small><strong></strong><div class="goal"></div><i></i></div><b></b></article>
    <p class="note" role="status"></p>
    <div class="crowdReply" hidden><b></b><span></span></div>
    <footer></footer>
    <div class="flash"></div>
    <div class="veil"></div>
    <div class="sheet" hidden></div>`
  document.body.append(ui)
  const $ = (s) => ui.querySelector(s)
  const hud = document.getElementById('hud')
  const camera = new T.PerspectiveCamera(56, 1, 0.12, 17000)
  let jobs = [], result = false, mapOpen = false, renewing = false, wish = null, spot = null, panelKeys = null, panelGone = null
  // The rooms of the station are a second scene. stage is where you are now.
  let rooms, stage, portal = 0
  const inside = () => stage !== world, folk = () => (inside() ? rooms.crew : people)
  // What the map and the missions outside need to know: you are at the front door.
  const outside = () => (inside() ? world.buildings.entrance : p)
  let people, world, water, chart, state = '', home, driving = false, compiling = null
  const p = player.pos, velocity = new T.Vector3(), motion = new T.Vector3()
  let yaw = 0, pitch = 0, carYaw = 0, carSpeed = 0, wheel = 0, t = 0, wave = 0, rear = 0, viewKick = 0, footSpeed = 0, rise = 0, jump = 0, air = 0, touched = -9, shake = 0
  let boost = 1, lean = 0, landing = 0, landingText = '', bumped = null
  // The taxi: how you came, where it waits, and the last metres of its way.
  let cabYaw = 0, ride = null, road = null, lane = null, driven = 0
  // How much of the mountain is there, and how much was when only the land was missing.
  let loaded = 0, ready = 0, most = 0
  let keys = '', note = '', noteTime = 0, been = false, tilt = 0, failed = false
  // The city's own screen stays, with its buttons, the radar and the name of the place.
  const buttons = mountainHud(hints)
  const [reticle, flash, charge] = ['reticle', 'contact', 'charge'].map((id) => document.getElementById(id))
  const speedText = document.getElementById('speed')
  const promptBox = document.getElementById('prompt'), pin = document.getElementById('markerIcon'), pinBefore = pin.innerHTML
  const placeName = document.getElementById('place'), areaName = document.getElementById('area'), mini = document.getElementById('mini')
  const replies = crowdReply(ui, camera)
  const aim = new T.Vector3(), eye = new T.Vector3()

  function say(text, seconds = 4) {
    note = text
    noteTime = seconds
    $('.note').textContent = text
  }
  // Behind the curtain and in a photo there is nothing to press.
  const screen = () => (hud.hidden = ui.classList.contains('waiting') || ui.classList.contains('photo'))
  function curtain(down) {
    ui.classList.toggle('waiting', down)
    if (!down) loading.hide()
    else if (!loading.up) {
      loading.show({ brief: true })
      loaded = ready = 0
    }
    most = 0
    screen()
  }
  function photo(on) {
    ui.classList.toggle('photo', on)
    screen()
  }
  // By taxi the bar goes along with the road.
  function tell(share) {
    loaded = max(loaded, share)
    loading.at(ride ? min(loaded, ride.t / rideTime) : loaded)
  }
  // The land around you comes last. True when it is there.
  function landed(at) {
    world.update(at, t, 24)
    const { left } = world.land
    most = max(most, left)
    tell(ready + (1 - ready) * (1 - left / (most || 1)))
    return !left
  }
  async function begin(byTaxi = false, mission = null, at = null) {
    if (state) return
    state = 'loading'
    wish = mission
    spot = at && toAragats(at)
    ride = byTaxi ? { t: 0, up: true } : null
    lane = null
    ui.classList.toggle('riding', byTaxi)
    if (byTaxi) drawRoad()
    failed = false
    home = { parent: player.group.parent, at: p.clone(), turn: player.group.rotation.y, visible: player.group.visible }
    ui.hidden = false
    curtain(true)
    pin.innerHTML = icon('flag')
    reticle.hidden = flash.hidden = charge.hidden = true
    $('footer').innerHTML = ''
    keys = ''
    // Whoever turns back meanwhile needs no mountain. The next one starts from nothing.
    const step = async (work) => {
      await work
      if (state !== 'loading') throw new Error('Turned back')
      tell(loaded + 0.03)
    }
    try {
      if (!world) {
        const response = await fetch(window.bundleFiles?.[file] ?? './' + file)
        if (!response.ok) throw new Error('Aragats: ' + response.status)
        const map = await response.json()
        await step()
        world = await aragatsWorld(map, phone, () => step(rest()))
        people = aragatsPeople(world, phone)
        await step(rest())
        chart = aragatsMap(world.ground)
        water = aragatsWater({
          world, people, camera, flash,
          cars: () => [car, cab],
          onSplash: (person, from, carShot) => replies.say(person, people.splash(person, from, carShot)),
        })
        const cardUp = (html, last) => {
          input().reset()
          $('.sheet').innerHTML = html
          if (last) $('.sheet').firstElementChild.append(last)
          $('.sheet').hidden = false
          result = true
        }
        // A page that a mission fills and steers by itself.
        const panel = {
          show(html, keys, gone) {
            cardUp(html)
            result = false
            ;[panelKeys, panelGone] = [keys, gone]
            return $('.sheet')
          },
          hide: () => closeMap(),
        }
        jobs = [aragatsKhash, aragatsStorm].map((job) => job({ world, people, player, camera, held, indoors: openRooms, panel, say, speak, card: cardUp, record, begun }))
        if (!car) {
          car = vehicle(niva.model, 0, 0, 0, 0xf4f5f3, false, niva)
          car.group.removeFromParent()
          car.detail(0)
          car.group.visible = true
        }
        if (!cab) {
          cab = vehicle(1, 0, 0, 0, 0xf4f1e6, true)
          cab.group.removeFromParent()
        }
        await step(cab.whole())
        // Everything up here stands. A phone lets go of Yerevan now, before the graphics
        // card gets the mountain too. If anything went wrong until here, you just go back.
        await step(makeRoom([world.scene, car.group, cab.group]))
        // People further up the track are prepared now, not when you first meet them.
        const built = loaded
        if (!renderer.getContext().isContextLost()) await (compiling = prepare(renderer, world.scene, camera, null, (share) => tell(built + (0.94 - built) * share)))
      }
    } catch (error) {
      if (state !== 'loading') return
      failed = true
      stuck(error)
      return
    }
    if (state !== 'loading') return
    stage = world
    cab.group.visible = !!ride
    cab.hit = null
    boost = 1
    world.scene.add(player.group, car.group, cab.group)
    fleetGoes(world.scene, camera)
    player.group.visible = !ride
    driving = false
    car.detail(0)
    park(5, 4, 2.7)
    putDown(-4, 9, -0.12)
    if (spot) stepTo(spot)
    if (wish) toGiver()
    if (ride) {
      // Along the last asphalt, over the lip of the plateau, to the edge of the car park.
      const { line } = world.ground.road, end = line.findIndex(([x, z]) => hypot(x, z) < 21)
      lane = follow(line.slice(max(0, (end < 0 ? line.length : end) - 24), end < 0 ? undefined : end + 1).map(([x, z]) => ({ x, z })))
      driven = 0
      rollCab(0, 0)
      p.copy(cab.pos)
      yaw = cabYaw
      pitch = -0.07
    }
    ready = loaded
    state = 'opening'
  }
  // The road card: the climb from Yerevan drawn to scale, while the mountain loads.
  function drawRoad() {
    const x = (km) => 20 + (km / wayUp) * 520, y = (m) => 172 - ((m - 900) / 2400) * 140
    let d = ''
    for (let km = 0; km <= wayUp; km += 1) d += (km ? 'L' : 'M') + x(km).toFixed(1) + ' ' + y(heightAt(km)).toFixed(1)
    road = loading.road(`<h3>Yerevan → Lake Kari</h3>
      <svg viewBox="0 0 560 214" aria-hidden="true"><path class="hill" d="${d}L540 190L20 190Z"/><path class="line" d="${d}"/>
      ${stops.map(([km, m, name], i) => `<circle cx="${x(km)}" cy="${y(m)}" r="4"/><text x="${x(km)}" y="207" text-anchor="${i ? (i === stops.length - 1 ? 'end' : 'middle') : 'start'}">${i === 3 ? '' : name}</text>`).join('')}
      <circle class="you" r="8"/></svg>
      <p><b></b><span></span></p>`)
  }
  const talk = [
    [0, '“Բարև ձեզ։ Aragats? Take a jacket. It is ten degrees colder up there.”'],
    [2.6, '“Past Byurakan the bends begin. My ears always pop here.”'],
    [5.2, '“In winter this road is closed. Lucky you.”'],
  ]
  const rideTime = 8
  function riding(dt) {
    ride.t += dt
    const f = min(1, ride.t / rideTime), km = (f * f * (3 - 2 * f)) * wayUp, m = heightAt(ride.up ? km : wayUp - km)
    const at = ride.up ? km : wayUp - km, you = road.querySelector('.you')
    you.setAttribute('cx', 20 + (at / wayUp) * 520)
    you.setAttribute('cy', 172 - ((m - 900) / 2400) * 140)
    road.querySelector('b').textContent = (Math.round(m / 10) * 10).toLocaleString('en-US') + ' m'
    const line = talk.findLast(([t]) => ride.t >= t)[1]
    const said = road.querySelector('span')
    if (said.textContent !== line) said.textContent = line
    tell(0)
    return f >= 1
  }
  function settle(x, z) {
    const { group } = cab, [sx, sz] = world.ground.slope(x, z)
    group.position.set(x, world.ground.height(x, z) + 0.02, z)
    group.rotation.set(-Math.atan(sx * sin(cabYaw) - sz * cos(cabYaw)), PI - cabYaw, 0, 'YXZ')
  }
  // A parked taxi that you drive into slides away, like any car in Yerevan.
  function coast(dt) {
    const h = cab.hit, x = cab.pos.x + h.x * dt, z = cab.pos.z + h.z * dt
    let clear = true
    for (const s of [-1.32, 0, 1.32]) {
      const X = x + sin(cabYaw) * s, Z = z - cos(cabYaw) * s, no = () => (clear = false)
      if (!world.ground.open(X, Z, 0.9)) no()
      world.stones.solid(X, Z, 0.86, no)
      world.buildings.contact(X, Z, 0.86, no)
    }
    if (clear) cabYaw -= h.spin * dt
    else h.x *= -0.18, h.z *= -0.18
    settle(clear ? x : cab.pos.x, clear ? z : cab.pos.z)
    const k = exp(-dt * 2.5)
    h.x *= k
    h.z *= k
    h.spin *= exp(-dt * 2.7)
    cab.update(dt, hypot(h.x, h.z), 0, true)
    if ((h.time += dt) > 1.55) {
      cab.hit = null
      cab.update(dt, 0, 0, false)
    }
  }
  function rollCab(dt, speed) {
    const q = lane.at(driven), turn = dt ? delta(cabYaw, q.yaw) : 0
    cabYaw = dt ? cabYaw + turn * (1 - exp(-dt * 6)) : q.yaw
    settle(q.x, q.z)
    if (dt) cab.update(dt, speed, -turn * 2, lane.length - driven < 14)
  }
  function arrive(dt) {
    const left = lane.length - driven
    carSpeed = max(0.4, pace(left - 0.3, 12))
    driven = min(lane.length, driven + carSpeed * dt)
    rollCab(dt, carSpeed)
    p.copy(cab.pos)
    yaw += delta(yaw, cabYaw) * (1 - exp(-dt * 2.4))
    soundscape(dt, carSpeed, true, 0, false)
    if (left < 0.35) stepOut()
  }
  function stepOut() {
    driven = lane.length
    rollCab(0, 0)
    cab.update(0.016, 0, 0, false)
    carSpeed = 0
    state = 'here'
    ride = null
    putDown(cab.pos.x + cos(cabYaw) * 1.9, cab.pos.z + sin(cabYaw) * 1.9, cabYaw)
    player.group.visible = true
    chime()
    say('Lake Kari. Your taxi waits here to take you home.', 6)
  }
  const byCab = () => !driving && !inside() && cab.group.visible && hypot(p.x - cab.pos.x, p.z - cab.pos.z) < 3.2
  function putDown(x, z, turn) {
    p.set(x, stage.ground.height(x, z), z)
    yaw = turn
    pitch = -0.04
    velocity.set(0, 0, 0)
    jump = air = 0
    player.group.rotation.y = PI - yaw
    aim.set(NaN, 0, 0)
  }
  // To the spot of a message. A link can be old or edited: then you stay at the lake.
  function stepTo(q) {
    for (let r = 0; r <= 4; r += 1)
      for (let a = 0; a < (r ? 8 : 1); a++) {
        const x = q.x + cos((a * PI) / 4) * r, z = q.z + sin((a * PI) / 4) * r
        if (!canStand(x, z)) continue
        putDown(x, z, q.yaw)
        pitch = q.pitch
        return
      }
    putDown(-4, 9, -0.12)
    say('This spot has moved', 4)
  }
  function canStand(x, z) {
    let free = world.ground.open(x, z, 0.3)
    if (free) p.set(x, world.ground.height(x, z), z)
    if (free) body(x, z, 0.3, () => (free = false))
    return free
  }
  // The messages people left here. They stay out of the way where the city hides them too.
  const view = { camera, floor: (x, z) => world.ground.height(x, z), clear }
  // No ridge and no house between the camera and a bubble. Both are wide, so further
  // away it is enough to look every few metres.
  function clear(dir, far) {
    for (let k = 1.5; k < far - 0.6; k += k < 12 ? 1.5 : 3.5) {
      const x = camera.position.x + dir.x * k, y = camera.position.y + dir.y * k, z = camera.position.z + dir.z * k
      const floor = world.ground.height(x, z)
      if (y < floor) return false
      let hit = false
      if (y < floor + 4) world.buildings.contact(x, z, 0.03, () => (hit = true))
      if (hit) return false
    }
    return true
  }
  function read(dt) {
    camera.updateMatrixWorld()
    const off = state !== 'here' || driving || inside() || frozen() || focus.aiming || ui.classList.contains('photo') || !$('.sheet').hidden
    messages.show(dt, off, view, fromAragats({ x: p.x, y: p.y, z: p.z }))
    if (!messages.wantsPlace) return
    const { visible } = player.group
    player.group.visible = false
    renderer.render(stage.scene, camera)
    player.group.visible = visible
    messages.takePlace()
  }
  // Who gives the mission you came for, and where to find them.
  const guides = {
    aragats: [['Բարև, ջան։ Խաշը պատրաստ է։', 'Welcome! The khash is ready.'], 'While the khash is hot', 'Order khash from Hasmik by the red canopy', () => people.cook.body.pos],
    storm: [['Բարև։ Հերթափոխը սկսվում է։', 'Hello! The night shift is starting.'], 'Thunderstorm accelerator', 'Find Ashot in the cosmic ray station', () => ({ x: -5.6, z: -5.2, room: true })],
  }
  // A mission starts next to whoever gives it, as in Yerevan. The rooms open once the
  // land is there, for the view from their windows.
  function toGiver() {
    if (wish === 'storm') return putDown(world.buildings.entrance.x, world.buildings.entrance.z, 0)
    faceTo(people.cook.body)
  }
  function meet() {
    if (wish === 'storm') {
      crossDoor(true)
      faceTo(rooms.crew.physicist.body, O)
    }
    const giver = wish === 'storm' ? rooms.crew.physicist : people.cook
    // This is the greeting. The usual one for whoever comes near would talk over it.
    giver.said = t
    speak(giver, guides[wish][0], 5)
  }
  function faceTo({ pos, group }, z = 0) {
    const turn = group.rotation.y
    putDown(pos.x + sin(turn) * 2.1, pos.z + z + cos(turn) * 2.1, -turn)
  }
  function openRooms() {
    if (!rooms) {
      rooms = indoors(phone, world.ground)
      rooms.pool = billiardTable({ rooms, player, camera, held })
      jobs.unshift(rooms.pool)
    }
    return rooms
  }
  // Through the front door of the main house, in or out.
  function crossDoor(quick = false) {
    const { entrance } = world.buildings
    if (inside()) {
      rooms.pool.stop()
      stage = world
      world.scene.add(player.group)
      // Far enough out for the camera to stay in front of the door.
      putDown(entrance.x + sin(entrance.yaw) * 4, entrance.z - cos(entrance.yaw) * 4, entrance.yaw)
    } else {
      openRooms()
      paintWindows()
      stage = rooms
      rooms.scene.add(player.group)
      putDown(0, O - 1.1, 0)
    }
    input().reset()
    focus.toggled = false
    tilt = 0
    if (quick) return
    portal = 0.3
    impact()
  }
  const byDoor = () => {
    if (driving) return false
    const { entrance: e } = world.buildings
    return inside() ? hypot(p.x, p.z - O) < 1.7 : hypot(p.x - e.x, p.z - e.z) < 2.4
  }
  // The real mountain behind the windows, drawn once each time you come in.
  const glass = []
  function paintWindows() {
    const { x, y, z } = world.buildings.entrance, lens = new T.PerspectiveCamera(42, 2, 0.5, 17000), before = renderer.getRenderTarget()
    // West, over the lake and the plain. East, to the pale house. North, up to the peaks.
    ;[[-205, 184, 0, 3], [x + 1, z, 1.75, 1.2], [-182, 72, -PI + 0.12, 4]].forEach(([X, Z, turn, up], i) => {
      glass[i] ??= new T.WebGLRenderTarget(phone ? 512 : 1024, phone ? 256 : 512, { type: T.HalfFloatType })
      lens.position.set(X, max(world.ground.height(X, Z) + 1.6, y + up), Z)
      lens.rotation.set(0, i === 1 ? -turn : turn + PI, 0)
      world.update(lens.position, t, 24)
      renderer.setRenderTarget(glass[i])
      renderer.render(world.scene, lens)
      rooms.views[i].material.map = glass[i].texture
      rooms.views[i].material.needsUpdate = true
    })
    renderer.setRenderTarget(before)
  }
  function park(x, z, turn) {
    const { group, body } = car
    group.position.set(x, world.ground.height(x, z) + 0.05, z)
    carYaw = turn
    const [sx, sz] = world.ground.slope(x, z)
    // Nose along the slope, so a parked car does not dip a bumper into it.
    group.rotation.set(-Math.atan(sx * sin(turn) - sz * cos(turn)), PI - turn, 0, 'YXZ')
    Object.assign(body, { vertical: 0, pitchRate: 0, rollRate: 0, yawRate: 0, hang: 0, load: 1 })
    motion.set(0, 0, 0)
    carSpeed = air = 0
  }
  // A phone may take the graphics away for a moment. They come back empty, and the
  // land keeps no copy of itself, so it is made again behind the curtain.
  function pictureBack() {
    if (!world) return
    world.land.again()
    if (state !== 'here' && state !== 'arriving') return
    renewing = true
    curtain(true)
  }
  renderer.domElement.addEventListener('webglcontextrestored', pictureBack)
  // Everything waits meanwhile: a mission's clock, a jump, the car.
  function renew() {
    if (!landed(outside())) return
    renewing = false
    curtain(false)
    if (inside()) paintWindows()
  }
  function close() {
    if (!state) return
    state = ''
    renewing = false
    closeMap()
    for (const job of jobs) job.stop()
    if (world) {
      stage = world
      world.weather.clear()
    }
    replies.clear()
    messages.leave()
    water?.reset()
    reticle.hidden = flash.hidden = charge.hidden = true
    buttons.hide()
    if (driving) car.detail(0)
    player.obj.visible = true
    speedText.innerHTML = promptBox.innerHTML = promptBox.dataset.text = ''
    pin.innerHTML = pinBefore
    marker(p, null)
    placeName.classList.remove('long')
    ui.hidden = true
    ui.classList.remove('waiting', 'photo')
    hud.hidden = false
    fleetGoes()
    home.parent.add(player.group)
    p.copy(home.at)
    player.group.rotation.y = home.turn
    player.group.visible = home.visible
    carRadio(null)
    clear()
  }
  // Everything that was made for this visit goes, on the graphics card as well.
  async function dispose() {
    renderer.domElement.removeEventListener('webglcontextrestored', pictureBack)
    ui.remove()
    for (const v of [car, cab]) {
      v?.group.removeFromParent()
      v?.stand?.show(false)
    }
    // Programs that are still being made cannot be thrown away yet.
    await compiling?.catch(() => {})
    for (const target of glass) target.dispose()
    free([world?.scene, rooms?.scene].filter(Boolean), [city, ...Object.values(models).map((q) => q?.scene).filter(Boolean)])
    world = rooms = people = water = chart = stage = null
    jobs = []
  }
  const go = () => leave()
  function contact(x, z, r, visit) {
    world.stones.solid(x, z, r, visit)
    walls(x, z, r, visit)
  }
  // What stops a car whatever its speed. It can ride over stones.
  function walls(x, z, r, visit) {
    world.buildings.contact(x, z, r, visit)
    if (cab.group.visible)
      beside(cab, cabYaw, 1.45, x, z, r, (nx, nz, depth) => {
        bumped = [nx, nz]
        visit(nx, nz, depth)
      })
  }
  function body(x, z, r, visit) {
    if (inside()) {
      rooms.buildings.contact(x, z, r, visit)
      return rooms.crew.contact(x, z, r, visit)
    }
    world.stones.solid(x, z, r, visit)
    world.buildings.contact(x, z, r, visit)
    people.contact(x, z, r, visit)
    // From the ground a car is in the way. From a jump you can land on its hood.
    for (const [v, turn, half] of [[cab, cabYaw, 1.45], [car, carYaw, 1.1]])
      if (v.group.visible && carDeck(v, x, z, 0.205) > p.y + 0.32) beside(v, turn, half, x, z, r, visit)
  }
  // A parked car: a rounded box, turned with it.
  function beside({ pos }, turn, half, x, z, r, visit) {
    const dx = x - pos.x, dz = z - pos.z, along = clamp(dx * sin(turn) - dz * cos(turn), -half, half)
    const u = dx - along * sin(turn), w = dz + along * cos(turn), d = hypot(u, w)
    if (d < 0.95 + r && Math.abs(p.y - pos.y) < 1.6) visit(u / (d || 1), w / (d || 1), 0.95 + r - d)
  }
  // The same as in the city: whoever stands in front of the car is thrown.
  function runOver() {
    const force = motion.length()
    if (force < 0.38) return
    const way = motion.clone().normalize(), { pos } = car
    for (const s of [-1.32, 0, 1.32]) {
      const X = pos.x + sin(carYaw) * s, Z = pos.z - cos(carYaw) * s, Y = world.ground.height(X, Z)
      for (const person of people.people) {
        const q = person.body.pos
        if (!person.shown || person.hit?.time < 0.88 || Math.abs(q.y - Y) > 1.5 || hypot(q.x - X, q.z - Z) > 1.25) continue
        if (speaker === person) speaking = 0
        person.talk = person.wave = 0
        knockPerson(person, shoved(X, Z, q, way), force)
        impact()
        shake = max(shake, 0.045)
        motion.multiplyScalar(0.94)
      }
    }
  }
  const busy = () => jobs.find((job) => job.active), frozen = () => jobs.some((job) => job.frozen)
  // The next step of a mission here, or the start of one.
  function offer() {
    const now = busy(), at = outside()
    // A game of billiards fits into any mission. The one you came for is offered first.
    for (const job of now ? [now, ...jobs.filter((job) => job.always && job !== now && !now.always)] : [...jobs].sort((a, b) => (b.id === wish) - (a.id === wish))) {
      const text = job.always && !inside() ? null : job.prompt(job.indoors || job.always ? p : at, driving, inside())
      if (text) return { job, text }
    }
  }
  function choice(key) {
    const job = busy(), place = job?.stand?.()
    closeMap()
    if (place) putDown(place.x, place.z, place.yaw)
    if (key === 'Again') job.again()
    else job?.stop()
  }
  // Words over somebody's head.
  const bubble = $('.crowdReply'), over = new T.Vector3()
  let speaker, speaking = 0
  function speak(person, [hy, en], seconds) {
    speaker = person
    speaking = seconds
    person.talk = seconds - 0.4
    bubble.firstChild.textContent = hy
    bubble.firstChild.hidden = !hy
    bubble.lastChild.textContent = en
  }
  function caption(dt) {
    if (!speaker) return
    const { pos, eyes } = speaker.body
    over.set(pos.x, pos.y + (speaker.pose === 'sit' ? eyes - 0.3 : eyes) + 0.34, pos.z + (inside() ? O : 0)).project(camera)
    if ((speaking -= dt) <= 0 || !speaker.shown || hypot(pos.x - p.x, pos.z + (inside() ? O : 0) - p.z) > 9) {
      speaker = null
      return (bubble.hidden = true)
    }
    const x = innerWidth * 0.5 * (1 + over.x), y = innerHeight * 0.5 * (1 - over.y)
    bubble.hidden = over.z >= 1
    const half = min(124, innerWidth * 0.44)
    bubble.style.transform = `translate3d(${Math.round(clamp(x, half, innerWidth - half))}px,${Math.round(max(130, y))}px,0) translate(-50%,-100%)`
    bubble.style.opacity = min(1, speaking * 5)
  }
  function talkTo(person) {
    if (person.lines) {
      speak(person, person.lines[person.line], 5)
      person.line = (person.line + 1) % person.lines.length
      return
    }
    if (person !== people.guide) return speak(person, folk().words(person, Math.random()), 2.6)
    speak(person, musheghLines[person.line], 5)
    if (!person.line) person.wave = 1.9
    person.line = (person.line + 1) % musheghLines.length
  }
  const near = () => !driving && !inside() && hypot(p.x - car.pos.x, p.z - car.pos.z) < 3.2
  function enter() {
    driving = true
    car.detail(0, false, player)
    yaw = carYaw
    pitch = -0.06
    touched = -9
    player.group.visible = false
    carRadio(car)
    aim.set(NaN, 0, 0)
  }
  function exit() {
    if (Math.abs(carSpeed) > 3) return say('Slow down first', 1.6)
    // The driver's side, or the other one when a stone is in the way.
    for (const s of [-1, 1, -1.5, 1.5]) {
      const x = car.pos.x + cos(carYaw) * 1.45 * s, z = car.pos.z + sin(carYaw) * 1.45 * s
      let free = world.ground.open(x, z, 0.3)
      contact(x, z, 0.3, () => (free = false))
      people.contact(x, z, 0.3, () => (free = false))
      if (!free) continue
      driving = false
      car.detail(0)
      putDown(x, z, carYaw)
      player.group.visible = true
      motion.set(0, 0, 0)
      carSpeed = 0
      carRadio(null)
      return
    }
    say('No room to open the door', 1.8)
  }
  function recover() {
    if (inside()) return putDown(0, O - 1.1, 0)
    const { track } = world.ground
    const here = driving ? car.pos : p
    let best = 0, d = Infinity
    track.line.forEach(([x, z], i) => {
      const q = hypot(x - here.x, z - here.z)
      if (q < d) [best, d] = [i, q]
    })
    const [x, z] = track.line[best], [u, w] = track.line[min(best + 1, track.line.length - 1)], [a, b] = track.line[max(0, best - 1)]
    const turn = Math.atan2(u - a, b - w)
    if (!driving) return putDown(x + cos(turn) * 2.6, z + sin(turn) * 2.6, turn)
    park(x, z, turn)
    yaw = turn
  }
  // Between the lake and the peak without the climb.
  function shuttle() {
    if (inside()) crossDoor(true)
    const { top } = world.ground, up = hypot(p.x - top.x, p.z - top.z) > 400
    if (driving) {
      driving = false
      car.detail(0)
      player.group.visible = true
      carRadio(null)
    }
    if (up) {
      const { line } = world.ground.track, n = line.length - 5
      park(...line[n], Math.atan2(line[n + 1][0] - line[n][0], line[n][1] - line[n + 1][1]))
      putDown(top.x - 1, top.z + 3.4, 0.2)
    } else {
      park(5, 4, 2.7)
      putDown(-4, 9, -0.12)
    }
    state = 'opening'
    curtain(true)
  }
  function press(k) {
    if (panelKeys) return panelKeys(k)
    if (state === 'loading' || failed) return k === 'Escape' && go()
    const posing = ui.classList.contains('photo')
    if (k === 'KeyP') return photo(!posing)
    if (posing && (k === 'Escape' || k === 'KeyM')) return photo(false)
    if (result) return k === 'Escape' || k === 'KeyE' || k === 'Enter' ? choice('Stay') : undefined
    if (k === 'KeyM' && state === 'here' && !frozen()) return $('.sheet').hidden ? openMap() : closeMap()
    if (k === 'Escape') {
      if (!$('.sheet').hidden) return closeMap()
      if (busy()?.leave) return busy().leave()
      return menu('pause')
    }
    if (state === 'arriving' && k === 'KeyE') return stepOut()
    if (state !== 'here' || !$('.sheet').hidden) return
    if (portal > 0) return
    if (frozen()) return void (k === 'KeyE' ? busy().press(p, driving, inside()) : busy().key?.(k))
    if (k === 'KeyJ') return menu('missions')
    if (inside() && ['KeyX', 'KeyC', 'KeyK'].includes(k)) return
    if (k === 'KeyX') {
      if (focus.held) input().reset()
      else focus.toggled = !focus.toggled
    }
    if (k === 'KeyC' && focus.aiming && !driving) focus.side *= -1
    if (k === 'KeyK') focus.queue()
    if (k === 'KeyN' && driving) nextTrack()
    if (k === 'KeyF' && !driving) {
      if (!focus.aiming) focus.linger = 0
      wave = 2.85
      const [first] = folk().greet(p)
      if (first) speak(first, folk().words(first, Math.random()), 2.6)
      messages.heart()
    }
    if (k === 'KeyE') {
      const next = offer()
      if (next) return next.job.press(next.job.indoors || next.job.always ? p : outside(), driving, inside())
      if (driving) return exit()
      const person = folk().near(p)
      if (!person && byDoor()) return crossDoor()
      if (person) return talkTo(person)
      return byCab() ? go() : near() ? enter() : messages.prompt && messages.read()
    }
    if (k === 'KeyR') {
      if (!focus.aiming) return recover()
      if (focus.reload()) splashSound('pump')
    }
    if (k === 'KeyT') {
      if (busy()?.climbing) return say('No shortcut during a mission', 3)
      return shuttle()
    }
    if (k === 'Space' && !driving && air <= 0) {
      jump = push
      air = 0.015
    }
  }
  ui.onclick = (e) => {
    const b = e.target.closest('button')
    if (panelKeys || !b?.dataset.key) return
    const { key } = b.dataset
    if (key === 'Stay' || key === 'Again') return choice(key)
    if (!$('.sheet').hidden) closeMap()
    else if (key === 'KeyM') return openMap()
    if (key === 'Leave') return go()
    if (key === 'Drop') return busy()?.stop()
    if (key !== 'KeyM') press(key)
    b.blur()
  }
  // The large map, in the style of the one in Yerevan.
  function openMap() {
    input().reset()
    const { top } = world.ground, at = outside(), up = hypot(at.x - top.x, at.z - top.z) > 400, sheet = $('.sheet')
    sheet.innerHTML = `<article class="atlas"><div class="atlasHead"><div><small>ԱՐԱԳԱԾ &nbsp; / &nbsp; ՔԱՐՏԵԶ</small><h1>Mount Aragats</h1></div></div>
      <canvas width="1680" height="822" aria-label="Map of the climb"></canvas>
      <div class="actions"><button class="primary" data-key="KeyM">Resume</button>${busy() ? '<button data-key="Drop">Give up the mission</button>' : `<button data-key="KeyT">${up ? 'To the peak' : 'To the lake'}</button>`}<button data-key="Leave">Back to Yerevan</button></div>
      <footer class="credit">© OpenStreetMap contributors</footer></article>`
    sheet.hidden = false
    mapOpen = true
    quiet(true)
    chart.large(sheet.querySelector('canvas'), { p: at, yaw: driving ? carYaw : yaw, car: driving ? null : car.pos, cab: cab.group.visible && cab.pos, goal: goal(), messages: aragatsDots() })
  }
  function closeMap() {
    if (mapOpen) quiet(false, driving)
    mapOpen = false
    $('.sheet').hidden = true
    $('.sheet').innerHTML = ''
    result = false
    const gone = panelGone
    panelKeys = panelGone = null
    gone?.()
  }
  function turn(dx, dy) {
    if (state !== 'here' || !$('.sheet').hidden) return
    if (busy()?.turn) return busy().turn(dx, dy)
    yaw += dx
    pitch = clamp(pitch + dy, -0.87, 0.72)
    touched = t
  }

  function controls() {
    const seated = state === 'arriving', still = !seated && frozen()
    buttons.show({ driving, inside: inside(), still, seated, aim: !seated && !still && !inside() })
    const next = seated ? null : offer(), close = seated || driving || next ? null : folk().near(p)
    // What E does stands in the middle, as in the city.
    const act = seated ? 'Get out' : next ? next.text : driving || frozen() || focus.aiming ? '' : close ? (close.name ? 'Talk to ' + close.name : 'Say hello') : byDoor() ? (inside() ? 'Go outside' : 'Enter the station') : byCab() ? 'Taxi to Yerevan' : near() ? 'Drive the Niva' : air ? '' : messages.prompt
    if (promptBox.dataset.text !== act) {
      promptBox.dataset.text = act
      promptBox.dataset.code = 'KeyE'
      promptBox.innerHTML = act ? keyCap('E', act) : ''
    }
    // A game that has your hands brings buttons of its own.
    const list = (still && busy().hints?.()) || []
    const html = list.map(([code, k, text]) => (code ? `<button data-key="${code}"><b>${k}</b>${text}</button>` : `<span class="keys"><b>${k}</b>${text}</span>`)).join('')
    if (html !== keys) $('footer').innerHTML = keys = html
  }
  function where() {
    if (inside()) return [...names[187998810]].reverse()
    const { ground } = world, { top, map } = ground
    if (hypot(p.x - top.x, p.z - top.z) < 45) return ['Հարավային գագաթ', 'Southern peak']
    for (const s of world.buildings.solids) if (names[s.id] && hypot(p.x - s.x, p.z - s.z) < 42) return [names[s.id][1], names[s.id][0]]
    if (hypot(p.x - map.cross[0], p.z - map.cross[1]) < 70) return ['Քարի լիճ', 'Cairn hill']
    if (ground.offshore(p.x, p.z) > -130) return ['Քարի լիճ', 'Lake Kari']
    return ['Արագած', ground.wayAt(p.x, p.z) ? 'Peak track' : 'Aragats']
  }
  function walk(dt, u, v, shift) {
    const speed = focus.aiming ? (shift ? 3.39 : 2.19) : shift ? 7.5 : 3.86, l = max(1, hypot(u, v))
    const x = ((sin(yaw) * v + cos(yaw) * u) * speed) / l, z = ((sin(yaw) * u - cos(yaw) * v) * speed) / l
    const slip = air ? 2.35 : !inside() && surfaceAt(world.ground, p.x, p.z) === 'snow' ? 4.5 : u || v ? 10 : 15
    velocity.x = damp(velocity.x, x, slip, dt)
    velocity.z = damp(velocity.z, z, slip, dt)
    if (focus.aiming) {
      player.group.rotation.y += delta(player.group.rotation.y, PI - yaw) * (1 - exp(-dt * 28))
      wave = 0
    } else if (hypot(x, z) > 0.2) player.group.rotation.y += delta(player.group.rotation.y, Math.atan2(x, z)) * (1 - exp(-dt * 13))
    if (air || (shift && (u || v))) wave = 0
    const ox = p.x, oz = p.z
    walkOn(stage.ground, p, velocity, dt, body)
    let floor = stage.ground.height(p.x, p.z), roof = null
    for (const v of inside() ? [] : [car, cab]) {
      const deck = v.group.visible ? carDeck(v, p.x, p.z, 0.095) : -Infinity
      if (deck > floor && deck <= p.y + 0.32) [floor, roof] = [deck, v]
    }
    if (!air && p.y - floor > 0.36) air = p.y - floor
    if (air > 0) {
      p.y = max(floor, p.y + jump * dt - (pull / 2) * dt * dt)
      jump -= pull * dt
      air = p.y - floor
      if (!air) {
        if (jump < -thud) impact()
      }
    }
    if (air <= 0) {
      // Follow small bumps softly. Shoes do not trace every pebble.
      p.y = roof ? floor : max(floor - 0.03, damp(p.y, floor, 26, dt))
      jump = 0
    }
    const moved = hypot(p.x - ox, p.z - oz) / dt
    player.obj.position.y = 0.007
    const [sx, sz] = stage.ground.slope(p.x, p.z)
    rise = moved > 0.3 ? (sx * velocity.x + sz * velocity.z) / hypot(velocity.x, velocity.z) : 0
    footSpeed = moved
    if (inside()) soundscape(dt, moved, false, world.weather.level * 0.5, !air, true)
    else soundscape(dt, moved, false, max(0, 0.7 + world.ground.offshore(p.x, p.z) / 45) * 0.5 + 0.12 + world.weather.level * 1.4, !air)
  }
  // Aim, spray, and the stride with the pistol in hand.
  function shoot(dt, u, v) {
    const enabled = $('.sheet').hidden && !inside(), own = driving ? car : null
    const shot = focus.update(dt, enabled && (input().repeat() || !!held('KeyK')), input().pointer)
    const sight = enabled && (shot || focus.aiming) ? water.sight(p, own, shot?.mouse, !!shot && !shot.precise && !shot.mouse) : null
    if (!driving) {
      if (shot && sight) {
        wave = 0
        if (!focus.aiming) player.group.rotation.y = Math.atan2(sight.dir.x, sight.dir.z)
        focus.ready = max(0.88, focus.ready)
      }
      const l = max(1, hypot(u, v)), lift = sight ? Math.asin(clamp(sight.dir.y, -1, 1)) : camera.rotation.x
      player.move(dt, footSpeed, min(1, air * 2), wave > 0, rise > 0.42 ? 0.3 : 0, focus, lift, u / l, v / l)
    }
    const nozzle = water.swivel(own, sight, enabled && (focus.active || !!shot))
    if (shot && sight) {
      water.spray(sight, p, own, driving ? nozzle : player.tip.getWorldPosition(new T.Vector3()), shot.precise)
      if (focus.remaining === 0) splashSound('pump')
    }
    showAim(focus, sight, driving ? Math.abs(carSpeed) * 0.14 : footSpeed, enabled, driving)
    viewKick = damp(viewKick, focus.kick * 0.12, 31, dt)
  }
  function drive(dt, u, v, shift) {
    const brake = !!held('Space'), turbo = shift && boost > 0.004 && v > 0.1
    if (car.body.load > 0.05) boost = clamp(boost + dt * (turbo ? -0.31 : shift ? 0 : 0.135), 0, 1)
    wheel = damp(wheel, u, 9, dt)
    bumped = null
    const r = driveOn(world.ground, car, dt, motion, carYaw, wheel, v, turbo, brake, walls, world.stones), airborne = air
    carYaw = r.yaw
    carSpeed = r.speed
    runOver()
    if (bumped && r.crash > 0.08 && !(cab.hit?.time < 0.22)) {
      const push = clamp(r.crash * 0.645, 2.1, 24)
      cab.hit = { time: 0, x: -bumped[0] * push, z: -bumped[1] * push, spin: (Math.random() < 0.5 ? -1 : 1) * push * 0.18 }
    }
    car.group.rotation.y = PI - carYaw
    car.update(dt, carSpeed, -wheel, v * carSpeed < 0 || brake)
    const hard = max(r.crash, r.bump > 2.45 ? r.bump * 1.16 : 0)
    if (r.crash) busy()?.crash?.(r.crash)
    if (hard) shake = max(shake, water.crash(new T.Vector3(car.pos.x + sin(carYaw) * 2, car.pos.y + 0.5, car.pos.z - cos(carYaw) * 2), hard))
    air = car.body.hang
    landing -= dt
    if (airborne > 0.3 && !air) {
      landingText = airborne.toFixed(1) + ' s in air'
      landing = 1.25
    }
    p.copy(car.pos)
    if (t - touched > 1.33 && !input().dragging) yaw += delta(yaw, carYaw) * (1 - exp(-dt * 6.5))
    soundscape(dt, Math.abs(carSpeed), true, 0, false)
    const words = air > 0.14 ? air.toFixed(1) + ' s in air' : landing > 0 ? landingText : ''
    speedText.innerHTML =
      (words ? `<div class="airtime">${words}</div>` : '') + Math.round(hypot(motion.x, motion.z, car.body.vertical) * 3.6) +
      ` <b>KM/H</b><div class="boost"><div style="width:${boost * 100}%"></div></div>`
  }
  function look(dt, driving) {
    const { ground, blocked } = stage
    // The city's camera: the same distance, height and view, also while aiming.
    const a = driving && state !== 'here' ? 0 : focus.amount, w = 1 - a
    rear = damp(rear, held('KeyQ') && !focus.aiming ? 1 : 0, 11, dt)
    if (rear < 0.001) rear = 0
    const back = (driving ? 6.56 : 4.72) * w + (driving ? 4.15 : 1.43) * a, up = (driving ? 2.97 : 1.92) * w + (driving ? 2.36 : 1.671) * a
    const target = eye.set(p.x, p.y + up, p.z), heading = yaw + PI * rear, tip = pitch * (1 - rear)
    if (Number.isNaN(aim.x)) aim.copy(target)
    // Sideways at once, up and down with a little weight.
    aim.x = target.x
    aim.z = target.z
    aim.y = damp(aim.y, target.y, driving ? 9 : 14, dt)
    const c = cos(tip), dx = sin(heading) * c, dy = sin(tip), dz = -cos(heading) * c
    let shoulder = (driving ? 0 : 0.64) * (1 - rear * 0.57) * w + (driving ? 1.28 : 0.6 * focus.shoulder) * a
    // Next to a wall the camera moves in behind the head.
    if (blocked) while (Math.abs(shoulder) > 0.04 && [0, 0.3, 0.6].some((k) => blocked(aim.x + cos(heading) * shoulder - dx * k, aim.y - dy * k, aim.z + sin(heading) * shoulder - dz * k))) shoulder *= 0.7
    const ax = aim.x + cos(heading) * shoulder, az = aim.z + sin(heading) * shoulder
    let d = back
    // Come closer instead of looking from inside the slope.
    for (let k = blocked ? 0.3 : 0.6; k <= back; k += blocked ? 0.15 : 0.45)
      if (ground.height(ax - dx * k, az - dz * k) + 0.32 > aim.y - dy * k || blocked?.(ax - dx * k, aim.y - dy * k, az - dz * k)) {
        d = blocked ? k - 0.15 : max(0.6, k - 0.45)
        break
      }
    tilt = d < tilt ? d : damp(tilt || d, d, 3.2, dt)
    d = tilt
    shake = damp(shake, 0, 12, dt)
    const y = max(aim.y - dy * d, ground.height(ax - dx * d, az - dz * d) + 0.3)
    camera.position.set(ax - dx * d, y, az - dz * d)
    const ahead = driving && car.body.load > 0 ? Math.atan2(ground.height(p.x + sin(heading) * 8, p.z - cos(heading) * 8) - ground.height(p.x, p.z), 8) * 0.68 : 0
    lean = damp(lean, ahead, 7, dt)
    camera.rotation.set(tip + lean - (driving ? 0.176 * w + 0.11 * a : 0.052 * w + 0.032 * a) - rear * 0.062 + viewKick * 0.022, -heading, driving ? -wheel * carSpeed * 0.0014 : 0, 'YXZ')
    player.obj.visible = d > back * 0.24
    if (shake > 0.002) {
      camera.position.x += shake * (Math.random() - 0.5) * 2
      camera.position.y += shake * (Math.random() - 0.5) * 1.4
    }
    camera.fov = damp(camera.fov, (driving ? 58 + Math.abs(carSpeed) * 0.39 : 54) * w + (driving ? 48 : 43) * a, a > 0.01 ? 16 : 5, dt)
    camera.updateProjectionMatrix()
  }

  function tick(dt) {
    // The map stops everything, as it does in Yerevan.
    if (mapOpen) return
    if (state === 'loading') {
      if (ride && !failed) riding(dt)
      return
    }
    if (renewing) return renew()
    t += dt
    if (noteTime > 0 && (noteTime -= dt) <= 0) $('.note').textContent = ''
    if (state === 'opening') {
      const clear = landed(p), there = !ride || riding(dt)
      if (!clear || !there) return
      state = ride ? 'arriving' : 'here'
      ui.classList.remove('riding')
      // A phone needed a moment to prepare the close view of the taxi.
      if (ride) cab.detail(0)
      curtain(false)
      if (!ride) {
        p.y = world.ground.height(p.x, p.z)
        if (wish) meet()
        chime()
      }
    }
    if (state === 'arriving') arrive(dt)
    if (state === 'arriving') {
      people.update(dt, t, p, true, speak, water.toss, water.chaseFloor)
      return show(dt, true)
    }
    wave -= dt
    const u = clamp(steer('KeyD') - steer('KeyA'), -1, 1), v = clamp(steer('KeyW') - steer('KeyS'), -1, 1)
    const spin = held('ArrowRight') - held('ArrowLeft'), nod = held('ArrowUp') - held('ArrowDown')
    if (spin || nod) turn(spin * dt * (focus.aiming ? 1.16 : 2.18), nod * dt * (focus.aiming ? 0.65 : 1))
    const shift = !!held('ShiftLeft', 'ShiftRight')
    if (!frozen() && $('.sheet').hidden) {
      if (driving) drive(dt, u, v, shift)
      else walk(dt, u, v, shift)
      shoot(dt, u, v)
    } else velocity.set(0, 0, 0)
    for (const job of jobs) job.update(dt, job.indoors || job.always ? p : outside(), driving, inside())
    if (inside()) rooms.crew.update(dt, t, p)
    else {
      water.update(dt)
      if (cab.hit) coast(dt)
      people.update(dt, t, p, driving, speak, water.toss, water.chaseFloor)
    }
    show(dt, driving)
  }
  // Until you have started the mission you came for, the map shows who gives it.
  const target = () => (busy() ? busy().goal : wish ? guides[wish][3]() : null)
  const goal = () => (target()?.room ? world.buildings.entrance : target())
  // The gold marker of the city, also through the front door of the station.
  const sign = new T.Vector3()
  function guide() {
    const q = frozen() || focus.aiming || state !== 'here' ? null : target()
    if (!q) return marker(p, null)
    const { entrance } = world.buildings
    const [x, z] = q.room ? (inside() ? [q.x, q.z + O] : [entrance.x, entrance.z]) : inside() ? [0, O - 0.4] : [q.x, q.z]
    marker(p, sign.set(x, stage.ground.height(x, z), z), yaw + PI * rear, camera)
  }
  let tasked = '', named = ''
  function task() {
    const now = busy()
    if (now?.id === wish) wish = null
    const q = now ? now.task(p) : wish ? { title: guides[wish][1], goal: guides[wish][2], value: '', share: 0 } : null, box = $('.task'), text = q ? [q.title, q.goal, q.value, q.note, q.low].join('|') : ''
    const step = q?.step ? `ԱՐԱԳԱԾ · Step ${q.step} of ${q.steps}` : 'ԱՐԱԳԱԾ', small = box.querySelector('small')
    if (small.dataset.step !== step) {
      small.dataset.step = small.textContent = step
      // A new step: the card lights up once.
      box.classList.remove('fresh')
      if (q?.step) requestAnimationFrame(() => box.classList.add('fresh'))
    }
    if (q) box.style.setProperty('--share', clamp(q.share, 0, 1))
    $('.flash').style.opacity = now?.flash?.() || 0
    if (text === tasked) return
    tasked = text
    box.hidden = !q
    if (!q) return
    box.querySelector('strong').textContent = q.title
    box.querySelector('.goal').textContent = q.goal + (q.note ? ' · ' + q.note : '')
    box.lastChild.textContent = q.value
    ui.style.setProperty('--below', box.offsetTop + box.offsetHeight + 10 + 'px')
    box.classList.toggle('low', !!q.low)
  }
  function show(dt, inCar) {
    camera.aspect = cityCamera.aspect
    if (busy()?.view(dt)) aim.set(NaN, 0, 0)
    else look(dt, inCar)
    task()
    caption(dt)
    replies.update(dt)
    if (portal > 0) portal -= dt
    $('.veil').style.opacity = max(0, portal / 0.3)
    world.weather.update(dt, t, inside() ? eye.set(outside().x, 3, outside().z) : camera.position)
    if (inside()) rooms.update(p, t, 0, dt, world.weather.level, world.weather.flash)
    else world.update(p, t, 3)
    const [hy, en] = where(), area = world.ground.altitude(outside().y).toLocaleString('en-US') + ' M   •   ' + hy.toUpperCase()
    // Compared in English: on the screen it may stand in another language.
    if (named !== en) {
      placeName.textContent = named = en
      placeName.classList.toggle('long', en.length > 15)
    }
    if (areaName.textContent !== area) areaName.textContent = area
    if (!driving && speedText.innerHTML) speedText.innerHTML = ''
    controls()
    guide()
    chart.radar(mini, { p: outside(), yaw: yaw + PI * rear, car: driving || inCar ? null : car.pos, cab: cab.group.visible && !inCar && cab.pos, goal: goal(), messages: aragatsDots() })
    if (!been && !inside() && hypot(p.x - world.ground.top.x, p.z - world.ground.top.z) < 9) {
      been = true
      chime(true)
      say('You are on the southern peak. Look north into the crater.', 7)
    }
    read(dt)
    renderer.render(stage.scene, camera)
    for (const job of jobs) job.drawn?.()
  }
  return {
    begin, press, tick, turn, close, dispose, say,
    get here() {
      return fromAragats({ x: p.x, z: p.z, yaw, pitch })
    },
    get blocker() {
      if (driving) return 'Step out of the car first · E'
      if (state !== 'here' || inside() || busy() || air > 0) return 'Finish here first, then open your card outside'
    },
    get active() {
      return !!state
    },
    get driving() {
      return driving
    },
    // Where you stood in Yerevan.
    get home() {
      return state ? home.at : null
    },
    get canAim() {
      return state === 'here' && $('.sheet').hidden && !frozen() && !inside() && !hud.hidden
    },
    get bare() {
      return ui.classList.contains('photo')
    },
    get state() {
      return state && { phase: state, position: p.toArray(), driving, yaw, pitch, carYaw, carSpeed, tiles: world?.land.count, left: world?.land.left, info: { ...renderer.info.render } }
    },
    // For tests in the browser.
    place: (x, z, turn = yaw, tip = 0) => {
      putDown(x, z, turn)
      pitch = tip
      state = 'opening'
    },
    camera, crossDoor,
    get rooms() {
      return rooms
    },
    get jobs() {
      return jobs
    },
    get water() {
      return water
    },
    get people() {
      return people
    },
    get world() {
      return world
    },
    get car() {
      return car
    },
    get cab() {
      return cab
    },
    // Puts you at the wheel, a share of the way up the track.
    driveFrom(share) {
      const { line } = world.ground.track, n = Math.floor(share * (line.length - 2))
      park(...line[n], Math.atan2(line[n + 1][0] - line[n][0], line[n][1] - line[n + 1][1]))
      p.copy(car.pos)
      enter()
      state = 'opening'
    },
  }
}

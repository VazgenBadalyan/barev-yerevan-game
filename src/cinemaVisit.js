import * as T from 'three'
import { renderer, scene, sunlight, clamp, PI } from './engine.js'
import { chime, venueMusic, stopVenue, soundscape } from './sound.js'
import { cinemaLobby, screeningRoom, animateGuests } from './cinemaRooms.js'
import {
  programs,
  layout,
  lobbyOpen,
  wing,
  aisle,
  floorAt,
  ticketDesk,
  shot,
  seat,
  reels,
  seconds,
  screenZ,
} from './cinemaPlan.js'
import { handheld } from './hud.js'
import './cinema.css'

export function cinemaVisit(held, reset, world, player) {
  const panel = document.createElement('section')
  panel.id = 'kinomoscow'
  panel.hidden = true
  document.body.appendChild(panel)
  const btn = (k, key, label) => '<button data-kino="' + k + '"><b>' + key + '</b> ' + label + '</button>'
  let foyer, room, projector, lens
  const halls = []
  let mode = '',
    x,
    y,
    z,
    yaw,
    tilt,
    house = 0,
    a,
    spent = 0,
    clock = 0,
    photo = false,
    look = 0,
    full = false,
    prev = '',
    light = 1
  // A touch screen has no keys to name.
  const key = (name) => (handheld.matches ? '' : name + ' &nbsp; ')
  const seated = () => mode === 'film' || mode === 'end'
  const about = () => mode === 'lobby' && ticketDesk(x, z)
  const near = () => (mode === 'lobby' ? wing(x, z) : -1)
  const pickSeat = () => {
    const tier = look === 1 ? 1 : 0,
      row = look === 1 ? 1 : look === 2 ? 3 : Math.floor(a.rows * 0.556)
    const place = Math.floor((tier ? a.balcony : a.seats) / 2)
    return seat(house, tier, row, place)
  }
  function display() {
    let name,
      sub,
      hint = '',
      buttons = ''
    if (mode === 'lobby') {
      name = 'ՄՈՍԿՎԱ'
      sub = 'Moscow Cinema  ·  Aznavour Square'
      hint = about()
        ? 'Choose a free screening'
        : near() >= 0
          ? key('E') + 'Enter ' + programs[near()].name
          : key('WASD') + 'Walk to the box office'
      buttons = btn('Digit1', '1', 'Red Hall · Yerevan') + btn('Digit2', '2', 'Blue Hall · Ararat')
    } else {
      name = a.hy
      sub = a.name + '  ·  ' + a.total + ' seats'
      if (mode === 'aisle') {
        hint = key('WASD') + 'Explore the aisles'
        buttons =
          btn('KeyE', 'E', 'Watch ' + a.film) + btn('KeyQ', 'Q', 'Balcony view') + btn('KeyB', 'B', 'Foyer')
      } else if (mode === 'balcony') {
        hint = 'Upper circle'
        buttons =
          btn('KeyE', 'E', 'Watch ' + a.film) + btn('KeyQ', 'Q', 'Back to aisle') + btn('KeyB', 'B', 'Foyer')
      } else if (mode === 'end') {
        name = a.title
        sub = 'End of the reel'
        buttons = btn('KeyE', 'E', 'Replay') + btn('KeyB', 'B', 'Foyer') + btn('KeyQ', 'Q', 'Explore hall')
      } else {
        name = ''
        sub = ''
        hint = shot(house, spent).name
        buttons =
          btn('KeyQ', 'Q', full ? 'Theatre' : ['Balcony', 'Front row', 'Stalls'][look]) +
          btn('KeyF', 'F', full ? 'In my seat' : 'Full screen') +
          btn('KeyE', 'E', 'Stand up')
      }
    }
    panel.hidden = photo
    const html =
      (name
        ? '<header><small>ԿԻՆՈԹԱՏՐՈՆ &nbsp; / &nbsp; YEREVAN</small><strong>' +
          name +
          '</strong>' +
          sub +
          '</header>'
        : '') +
      '<nav>' +
      btn('KeyP', 'P', 'Photo') +
      btn('Escape', 'Esc', mode === 'lobby' ? 'Exit' : 'Back') +
      '</nav>' +
      '<footer>' +
      (hint ? '<span>' + hint + '</span>' : '') +
      buttons +
      '</footer>'
    if (html !== prev) {
      panel.innerHTML = html
      prev = html
    }
  }
  function stopFilm() {
    if (mode !== 'film') return
    stopVenue()
    room.screen.map = room.titleMap
    room.screen.color.setScalar(1)
    room.screen.toneMapped = false
    room.screen.needsUpdate = true
  }
  function close() {
    if (!mode) return
    stopFilm()
    mode = ''
    panel.hidden = true
    player.group.visible = true
    document.getElementById('hud').hidden = false
    reset()
  }
  function lobby() {
    stopFilm()
    foyer ??= cinemaLobby()
    room = foyer
    mode = 'lobby'
    photo = full = false
    x = yaw = 0
    y = 1.662
    z = 5.617
    tilt = 0.113
    display()
  }
  function showReel() {
    if (!projector) {
      projector = new T.WebGLRenderTarget(1104, 621, { depthBuffer: true })
      lens = new T.PerspectiveCamera(54, 16 / 9, 0.087, 1700)
    }
    if (mode === 'balcony') look = 1
    mode = 'film'
    yaw = tilt = spent = 0
    photo = full = false
    room.screen.map = projector.texture
    room.screen.toneMapped = true
    room.screen.needsUpdate = true
    venueMusic(a.song)
  }
  function toAisle() {
    stopFilm()
    mode = 'aisle'
    full = photo = false
    yaw = (x > 0 ? -1 : 1) * 0.405
    tilt = 0.052
  }
  function enter(i) {
    house = i
    a = layout(i)
    halls[i] ??= screeningRoom(i)
    room = halls[i]
    x = i === 0 ? -a.side : a.side
    z = a.back + 1.15
    y = 1.671 + a.level
    light = 1
    look = 0
    toAisle()
    chime()
  }
  function turn(dx, dy) {
    if (full) return
    const amount = seated() ? 0.81 : PI * 8
    yaw = clamp(yaw + dx, -amount, amount)
    tilt = clamp(tilt + dy, -1.014, 1.118)
  }
  function press(k) {
    if (k === 'KeyP') photo = !photo
    else if (k === 'Escape') {
      if (mode === 'lobby') return close()
      if (seated()) toAisle()
      else lobby()
    } else if (mode === 'lobby') {
      if (k === 'Digit1' || k === 'Digit2') enter(+(k === 'Digit2'))
      else if (k === 'KeyE') {
        if (near() >= 0) enter(near())
        else if (about()) enter(0)
        else if (z > 6.06) return close()
        else {
          x = 0
          z = -2.31
          y = 1.671
          yaw = 0
          tilt = 0.137
        }
      }
    } else if (k === 'KeyB') lobby()
    else if (k === 'KeyE') {
      if (mode === 'film') toAisle()
      else showReel()
    } else if (k === 'KeyQ') {
      yaw = tilt = 0
      if (mode === 'film') {
        if (full) full = false
        else look = (look + 1) % 3
      } else if (mode === 'aisle') mode = 'balcony'
      else toAisle()
    } else if (k === 'KeyF' && mode === 'film') {
      full = !full
      yaw = tilt = 0
    }
    if (mode) display()
  }
  panel.onclick = (e) => {
    const b = e.target.closest('[data-kino]')
    if (b) {
      b.blur()
      press(b.dataset.kino)
    }
  }
  function walk(dt) {
    const l = mode === 'lobby'
    const open = (u, v) => (l ? lobbyOpen(u, v) : aisle(a, u, v))
    const f = held('KeyW') - held('KeyS'),
      s = held('KeyD') - held('KeyA')
    const d = (dt * (held('ShiftLeft', 'ShiftRight') ? 4.472 : 2.506)) / Math.max(1, Math.hypot(f, s))
    const u = x + (f * Math.sin(yaw) + s * Math.cos(yaw)) * d,
      v = z + (s * Math.sin(yaw) - f * Math.cos(yaw)) * d
    if (open(u, z)) x = u
    if (open(x, v)) z = v
    const h = 1.671 + (l ? 0 : floorAt(a, z))
    y += (h - y) * (1 - Math.exp(-dt * 19))
    room.eye.position.set(x, y, z)
    room.eye.rotation.set(tilt, -yaw, 0, 'YXZ')
  }
  function project(dt) {
    spent = Math.min(seconds * reels[house].length, spent + dt)
    const s = shot(house, spent)
    lens.position.set(...s.point)
    lens.lookAt(...s.focus)
    lens.updateMatrixWorld()
    sunlight(...s.point)
    world(lens, clock)
    const original = renderer.getRenderTarget()
    renderer.setRenderTarget(projector)
    try {
      renderer.render(scene, lens)
    } finally {
      renderer.setRenderTarget(original)
    }
    room.screen.color.setScalar(0.018 + 0.982 * s.fade)
    if (spent >= seconds * reels[house].length) {
      stopFilm()
      mode = 'end'
      photo = full = false
    }
  }
  function tick(dt) {
    clock += dt
    soundscape(dt, 0, false, 0, true, true)
    turn(
      (held('ArrowRight') - held('ArrowLeft')) * dt * 1.684,
      (held('ArrowUp') - held('ArrowDown')) * dt * 1.182,
    )
    const eye = room.eye
    eye.aspect = renderer.domElement.width / renderer.domElement.height
    const l = mode === 'lobby'
    eye.fov = l ? 68 : 65
    if (mode === 'film') project(dt)
    if (mode === 'aisle' || l) walk(dt)
    else {
      const p = pickSeat()
      if (mode === 'balcony') {
        eye.position.set(-a.side + 0.12, a.balconyY + 1.871, a.back - 1.06)
        eye.lookAt(0, 4.22, -3.62)
      } else if (full) {
        eye.position.set(0, 5.169, 1.89)
        eye.lookAt(0, 5.169, screenZ)
        eye.fov =
          (2 *
            Math.atan((4.13 / (eye.position.z - screenZ - 0.106)) * Math.max(1, 16 / (9 * eye.aspect))) *
            180) /
          PI
      } else {
        eye.position.set(p.x, p.y + 1.256, p.z - 0.167)
        eye.lookAt(0, 5.045, screenZ)
        eye.fov = look === 1 ? 44 : look === 2 ? 62 : 49
      }
      eye.rotation.reorder('YXZ')
      eye.rotation.y -= yaw
      eye.rotation.x += tilt
    }
    if (!l) {
      light += ((mode === 'film' ? 0 : 1) - light) * (1 - Math.exp(-dt * 2.603))
      room.lighting(light)
    }
    animateGuests(room, dt, clock, l, eye)
    if (!full) eye.fov = Math.max(eye.fov, Math.min(99, 75 / eye.aspect))
    eye.updateProjectionMatrix()
    display()
    renderer.render(room.stage, eye)
  }
  return {
    get active() {
      return !!mode
    },
    get mode() {
      return mode
    },
    get steers() {
      return !photo && (mode === 'lobby' || mode === 'aisle')
    },
    get bare() {
      return !!mode && photo
    },
    press,
    close,
    turn,
    tick,
    begin() {
      reset()
      document.getElementById('hud').hidden = true
      player.group.visible = false
      lobby()
    },
  }
}

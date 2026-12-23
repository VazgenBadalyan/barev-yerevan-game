import { pageTitle } from './pageTitle.js'
import { rentRooms } from './rentRoom.js'
import {
  flats,
  atDoor,
  canWalk,
  floorAt,
  stairsHeight,
  negotiate,
  readLease,
  leaseKey,
  allowance,
  dram,
} from './rentPlan.js'
import { chime, shutter, soundscape, stereo, nextTrack, selectedTrack, songs } from './sound.js'
import { clamp, camera, V } from './engine.js'
import './rent.css'
const label = (key) => (key === 'Escape' ? 'Esc' : key.replace('Key', ''))
const button = (key, text, primary = false) =>
  '<button data-lease="' +
  key +
  '" class="' +
  (primary ? 'sign' : '') +
  '"><kbd>' +
  label(key) +
  '</kbd>' +
  text +
  '</button>'
const choices = (...items) => '<footer>' + items.join('') + '</footer>'
const block = (head, title, body = '') =>
  '<small>' + head + '</small><h2>' + title + '</h2>' + (body ? '<p>' + body + '</p>' : '')
const last = new WeakMap()
const change = (el, s) => {
  if (last.get(el) === s && !!s === !!el.firstChild) return
  last.set(el, s)
  el.innerHTML = s
}
export function createRent({ record, world, held, move, travel, reset, player, award }) {
  const rooms = rentRooms(world)
  const hud = document.getElementById('hud')
  const root = document.createElement('section')
  root.id = 'rent'
  root.hidden = true
  root.setAttribute('aria-label', 'Rent an Apartment')
  root.innerHTML =
    '<article></article><aside></aside><div class="doorPin"></div><div class="rentExit">' +
    button('Escape', 'Leave') +
    '</div>'
  hud.append(root)
  const [card, guide, pin] = root.children
  const view = V()
  let phase = '',
    index = 0,
    lease = null,
    pose,
    offer,
    reply = '',
    bonus = 0,
    photo = false,
    music = false,
    walked = 0,
    saved = true
  const seen = [0, 0]
  try {
    lease = readLease(localStorage.getItem(leaseKey))
  } catch {}
  const flat = () => flats[index]
  const indoors = () => phase === 'visit' || phase === 'home'
  const compare = () => seen.every((n) => n === 2)
  const room = () => pose.z < flat().depth - 0.32
  function setMode(value) {
    phase = value
    reset()
    root.dataset.mode = phase
    hud.classList.toggle('renting', !!phase)
    hud.classList.toggle('rentWalk', phase === 'yard' || indoors())
    root.hidden = photo = !phase
    player.group.visible = !phase || phase === 'yard'
    if (music && phase !== 'home') {
      stereo(false)
      music = false
    }
    pin.hidden = phase !== 'yard'
    card.dataset.last = guide.dataset.last = card.innerHTML = guide.innerHTML = ''
  }
  function start(at) {
    index = at ?? lease?.index ?? 0
    const f = flat()
    travel(f.start)
    pageTitle('Rent an Apartment')
    if (at != null) enter()
    else setMode('ad')
  }
  function exit() {
    const exterior = phase !== 'yard'
    setMode('')
    if (exterior) travel({ ...flat().doorstep, yaw: flat().site.angle + Math.PI })
    pageTitle()
  }
  function enter(direct = false) {
    const f = flat()
    const mine = index === lease?.index
    pose = {
      x: 0,
      y: direct ? 1.6 : 1.6 - stairsHeight,
      z: f.depth + (direct ? -0.66 : 7.846),
      yaw: 0,
      tilt: direct ? -0.114 : 0.33,
      fov: 63,
    }
    setMode(mine ? 'home' : 'visit')
    chime()
  }
  const toYard = () => {
    travel(flat().start)
    setMode('yard')
  }
  function switchFlat() {
    index = 1 - index
    travel(flat().start)
    setMode('ad')
  }
  function bargain() {
    offer = allowance
    reply = '“' + flat().pitch + '”'
    setMode('bid')
  }
  function sign() {
    const f = flat(),
      quote = negotiate(f, offer, compare())
    if (!quote.deal) {
      offer = quote.counter ?? allowance
      reply = quote.answer
      return
    }
    bonus = lease ? 0 : quote.bonus
    lease = { index, price: quote.price }
    try {
      localStorage.setItem(leaseKey, JSON.stringify(lease))
      saved = true
    } catch {
      saved = false
    }
    record?.(f.ask - quote.price >= 55 ? 3 : f.ask - quote.price >= 40 ? 2 : 1)
    if (bonus) award(bonus)
    chime(true)
    setMode('keys')
  }
  function press(k) {
    if (k === 'KeyP') {
      root.hidden = photo = !photo
      return
    }
    if (k === 'Escape') {
      exit()
      return
    }
    if (k === 'KeyF' && phase !== 'keys') {
      switchFlat()
      return
    }
    if (k === 'KeyR' && phase === 'yard') return toYard()
    if (k === 'KeyQ' && indoors()) {
      pose.fov = pose.fov === 63 ? 96 : 63
      shutter()
      return
    }
    if (phase === 'ad' && ['ArrowRight', 'ArrowLeft', 'KeyA', 'KeyD'].includes(k)) return switchFlat()
    if (phase === 'ad' && k === 'KeyH' && lease?.index === index) return enter(true)
    if (phase === 'home' && k === 'KeyN') {
      if (music) nextTrack()
      else {
        music = true
        stereo(true)
      }
      return
    }
    if (phase === 'bid') {
      if (['KeyA', 'ArrowLeft'].includes(k)) offer = Math.max(175, offer - 5)
      if (['KeyD', 'ArrowRight'].includes(k)) offer = Math.min(allowance, offer + 5)
    }
    if (k !== 'KeyE') return
    if (phase === 'ad') return toYard()
    if (phase === 'yard' && index === atDoor(player.pos)) return enter()
    if (phase === 'bid') return sign()
    if (phase === 'keys') return enter(true)
    if (!indoors()) return
    const f = flat()
    if (pose.z > f.depth + 7.25) return exit()
    if (!room() || phase === 'home') return
    if (!seen[index]) {
      seen[index] = 1
      shutter()
    } else if (seen[index] === 2) return bargain()
    else if (pose.z < 2.21) {
      seen[index] = 2
      shutter()
    }
  }
  root.addEventListener('click', (e) => {
    const key = e.target.closest('button')?.dataset.lease
    if (key) press(key)
  })
  function turn(dx, dy) {
    if (!indoors()) return
    pose.yaw += dx
    pose.tilt = clamp(pose.tilt + dy, -1.21, 1.21)
  }
  function walk(dt) {
    turn(
      (held('ArrowRight') - held('ArrowLeft')) * dt * 1.87,
      (held('ArrowUp') - held('ArrowDown')) * dt * 1.44,
    )
    const { x, z, yaw } = pose,
      f = flat(),
      { boxes } = rooms.layout(f)
    const [u, v] = move()
    const step = (dt * (held('ShiftLeft', 'ShiftRight') ? 3.65 : 2.21)) / Math.max(1, Math.hypot(u, v))
    const X = x + step * (v * Math.sin(yaw) + u * Math.cos(yaw)),
      Z = z + step * (u * Math.sin(yaw) - v * Math.cos(yaw))
    if (canWalk(f, X, z, boxes)) pose.x = X
    if (canWalk(f, pose.x, Z, boxes)) pose.z = Z
    const speed = Math.hypot(pose.x - x, pose.z - z) / dt
    const height = floorAt(f, pose.z)
    if (speed > 0.1 && Math.abs(pose.yaw) < 0.5 && pose.z >= f.depth - 0.6)
      pose.tilt += ((height >= stairsHeight ? -0.092 : 0.382) - pose.tilt) * dt * 5
    walked += speed * dt
    pose.y +=
      (1.601 - stairsHeight + height + Math.sin(walked * 7.2) * 0.009 * speed - pose.y) *
      (1 - Math.exp(-21 * dt))
    soundscape(dt, speed, false, 0, true, true)
  }
  function info() {
    const f = flat(),
      n = seen[index]
    const address = f.number + ' Tamanyan  ·  ' + (f.number === 1 ? 'West' : 'East') + ' courtyard'
    const mine = index === lease?.index
    const other = flats[1 - index]
    const next = button(
      'KeyF',
      (1 - index === lease?.index ? 'Home' : seen[1 - index] === 2 ? 'Revisit' : 'View') +
        ' № ' +
        other.number,
    )
    const total = dram(f.ask) + ' / month'
    const action = (text) => button('KeyE', text, true)
    let title = '',
      hint = '',
      bar = ''
    if (phase === 'ad') {
      title =
        block(
          'ԿԱՍԿԱԴ  /  Rent an Apartment    ·    ' + (index + 1) + ' of 2',
          f.name,
          '<strong>' + address + '</strong><br>“' + f.caption + '”',
        ) +
        '<div class="rentPrice">' +
        (mine ? 'Your home  ·  ' + dram(lease.price) : total) +
        '</div>' +
        (mine
          ? ''
          : '<p>Moving allowance ' + dram(allowance) + '. Check both listings for a stronger offer.</p>') +
        choices(
          mine ? button('KeyH', 'Go home', true) : action('Visit courtyard'),
          mine ? action('Courtyard') : '',
          next,
        )
      hint = '<span>LISTING PHOTO  &nbsp; / &nbsp;  0.5×</span>'
    } else if (phase === 'yard') {
      const p = player.pos,
        m = f.doorstep
      const d = Math.hypot(p.x - m.x, p.z - m.z)
      view.set(m.x, 2.942, m.z).project(camera)
      pin.hidden = view.z > 1 || view.z < -1 || Math.abs(view.x) > 0.96
      pin.style.left = 50 + view.x * 50 + '%'
      pin.style.top = 50 - view.y * 50 + '%'
      change(pin, '№ ' + f.number + '  ·  ' + (d < 1 ? 'Here' : Math.round(d) + ' m'))
      title = block(
        'Rent an Apartment  /  Կասկադ',
        address,
        'Walk to the ' + f.door + ' door and ring the bell.',
      )
      bar = index === atDoor(p) ? action('Ring bell') : button('KeyR', 'Face door')
      hint = choices('<span>WASD  Walk  ·  Drag to look</span>', bar, next)
    } else if (phase === 'bid') {
      title =
        block('Tamanyan ' + f.number + '  ·  Asking ' + dram(f.ask), 'Make an offer', reply) +
        '<div class="rentOffer">' +
        button('KeyA', '− 5k') +
        '<b>' +
        dram(offer) +
        '</b>' +
        button('KeyD', '+ 5k') +
        '</div>' +
        '<p>' +
        (compare() ? 'Both flats inspected. You have leverage.' : 'Check the other flat to bargain harder.') +
        '</p>' +
        choices(action('Offer'), next)
    } else if (phase === 'keys') {
      title =
        block(
          'Շնորհավոր  /  Keys in hand',
          'Welcome home',
          address +
            '<br>' +
            dram(lease.price) +
            ' per month  ·  Saved ' +
            dram(f.ask - lease.price) +
            (bonus ? '<br>Moving bonus  +֏' + bonus.toLocaleString('en-US') : '') +
            '<br>' +
            (saved ? 'Press 4, then H to come back.' : 'This lease lasts for this session.'),
        ) + choices(action('Move in'))
    } else {
      const lens = button('KeyQ', pose.fov === 63 ? 'Wide lens' : 'Normal lens')
      if (!room()) {
        title = block(address, 'Up to floor 2', 'Walk upstairs through the open door.')
        bar =
          pose.z > f.depth + 7.25
            ? '<span>W Climb  ·  E Exit</span>'
            : '<span>WASD Walk  ·  Drag to look</span>'
      } else if (mine) {
        title = block(
          'ՏՈՒՆ  /  Tamanyan ' + f.number,
          f.name,
          music
            ? songs[selectedTrack()]?.title || 'Radio off'
            : 'Your place  ·  ' + dram(lease.price) + ' per month',
        )
        bar = button('KeyN', music ? 'Next track' : 'Play radio')
      } else {
        title = block(
          address,
          n === 0 ? 'Check the listing' : n === 1 ? 'Check the view' : 'Ready to bargain',
          n ? f.facts[n - 1] : '“' + f.caption + '”',
        )
        bar =
          n === 0
            ? action('Count rooms')
            : n === 2
              ? action('Negotiate')
              : pose.z < 2.21
                ? action('Inspect view')
                : '<span>Walk closer to the window</span>'
      }
      hint = choices(bar, lens, next)
    }
    if (card.dataset.last !== title) {
      card.innerHTML = title
      card.dataset.last = title
    }
    if (guide.dataset.last !== hint) {
      guide.innerHTML = hint
      guide.dataset.last = hint
    }
  }
  function tick(dt, time) {
    const f = flat()
    if (indoors()) walk(dt)
    else soundscape(dt, 0, false, 0, false)
    const ad = {
      x: f.number === 1 ? -0.935 : 1.844,
      y: 1.44,
      z: f.depth - 0.554,
      yaw: f.number === 1 ? 0.434 : -0.52,
      tilt: -0.108,
      fov: 82,
    }
    if (phase === 'keys') ad.fov = 60
    rooms.draw(f, indoors() ? pose : ad, time)
    info()
  }
  return {
    get active() {
      return !!phase
    },
    get indoors() {
      return phase && phase !== 'yard'
    },
    get phase() {
      return phase
    },
    get pose() {
      return pose
    },
    get lease() {
      return lease
    },
    turn,
    press,
    start,
    tick,
    info,
    hint(p) {
      const i = atDoor(p)
      return i === -1
        ? ''
        : (i === lease?.index ? 'Come home' : 'View apartment') + ' · ' + flats[i].number + ' Tamanyan'
    },
  }
}

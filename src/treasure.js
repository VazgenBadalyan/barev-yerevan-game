import { english } from './words.js'
import './treasure.css'
import { camera } from './engine.js'
import { chime, shutter } from './sound.js'
import {
  stall,
  frames,
  align,
  nextBend,
  bearing,
  angle,
  gap,
  deal,
  density,
  printable,
  bounty,
} from './treasurePlan.js'

const drams = (n) => '֏' + n.toLocaleString('en-US')
const picture = (frame) => {
  const file = 'textures/roll-' + frame.file + '.jpg'
  return window.bundleFiles?.[file] || './' + file
}
const button = (key, title, main = false) =>
  '<button data-action="' +
  key +
  '" class="' +
  (main ? 'amber' : '') +
  '"><kbd>' +
  key +
  '</kbd>' +
  title +
  '</button>'
const actionKey = { E: 'KeyE', F: 'KeyF', R: 'KeyR', Esc: 'Escape', Q: 'KeyQ', D: 'KeyD' }
const line = (el, s) => {
  if (english(el) !== s) el.textContent = s
}
const note = 'The last roll'
export function createTreasure({ record, player, enter, exit, cash, award }) {
  const hud = document.getElementById('hud'),
    root = document.createElement('section')
  root.id = 'treasure'
  root.hidden = true
  root.setAttribute('aria-label', 'Vernissage Treasure')
  hud.append(root)
  const get = (sel) => root.querySelector(sel)
  let phase = '',
    paused = false,
    offer = 1800,
    price = null,
    loan = false,
    clock = 0,
    guide = false,
    assisted = false,
    reply = '',
    shots = [],
    won = 0
  let overlay, pointer, target, readout, direction, nav, ring, details, indicator
  let pending = null,
    transition = 0,
    stuck = 0,
    prev = null,
    last = null
  const frame = () => frames[shots.length]
  const frozen = () => !!phase && (paused || phase !== 'walk' || !!pending || transition > 0)
  const paper = (header, title, body, actions) =>
    '<article class="paper"><small>' +
    header +
    '</small><h1>' +
    title +
    '</h1><p>' +
    body +
    '</p><div class="choices">' +
    actions +
    '</div></article>'
  function render() {
    root.dataset.mode = paused ? 'paused' : phase
    root.innerHTML = ''
    if (!phase) return
    if (paused) {
      root.innerHTML = paper(
        'ՎԵՐՆԻՍԱԺ  /  35 MM',
        'Film paused',
        'Your camera and matched frames stay with you until you close the game.',
        button('E', 'Continue', true) +
          (phase === 'walk' ? button('R', 'Restart this walk') : '') +
          button('Q', 'Back to free roam'),
      )
      return
    }
    if (phase === 'buy') {
      root.innerHTML = paper(
        'ՎԵՐՆԻՍԱԺ   /   CAMERA STALL',
        'Vernissage Treasure',
        '<b>Aram</b> &nbsp; “' +
          reply +
          '”<span class="cashline">35 mm camera &nbsp; ' +
          drams(offer) +
          ' <em>You have ' +
          drams(cash()) +
          '</em></span>',
        button('E', offer > cash() ? 'Borrow the camera' : 'Buy for ' + drams(offer), true) +
          (cash() >= 850
            ? button('F', offer === 1800 ? 'Offer ֏800' : 'Meet in the middle') +
              (offer > 1100 ? button('R', 'Point out the scratched lens') : '')
            : '') +
          button('Esc', 'Leave'),
      )
      return
    }
    if (phase === 'bath') {
      root.innerHTML =
        '<article class="darkroom"><small>ՎԵՐՆԻՍԱԺ &nbsp; / &nbsp; ' +
        (loan ? 'ON LOAN' : drams(price) + ' PAID') +
        '</small><h1>' +
        note +
        '</h1><p>“' +
        reply +
        '”</p><div class="negatives">' +
        frames
          .map(
            (f, i) =>
              '<figure><img src="' +
              picture(f) +
              '" alt=""><figcaption>0' +
              (i + 1) +
              ' &nbsp; ▸ &nbsp; 35 MM</figcaption></figure>',
          )
          .join('') +
        '</div><div class="bath"><i></i></div><strong aria-live="polite">Stop the developer when the pointer reaches gold.</strong>' +
        button('E', 'Lift the strip', true) +
        '</article>'
      pointer = get('.bath i')
      indicator = get('.negatives')
      return
    }
    if (phase === 'win') {
      root.innerHTML =
        '<article class="album"><small>ՎԵՐՆԻՍԱԺ / VERNISSAGE TREASURE &nbsp; • &nbsp; 03 / 03</small><h1>The courtyard under the city</h1><div class="prints">' +
        shots
          .map(
            (s, i) =>
              '<figure><img src="' +
              s.src +
              '" alt="' +
              frames[i].title +
              '"><figcaption>' +
              ['Tufenkian', 'Khachkar Park', 'Republic Square Metro'][i] +
              '</figcaption></figure>',
          )
          .join('') +
        '</div><p>“Ապրե՜ս։ You found my shortcut home. I’ve been taking the long way since they put in the coffee stall.” &nbsp; — Aram</p><b>+' +
        drams(won) +
        ' &nbsp; · &nbsp; ' +
        (shots.some((s) => s.sharp)
          ? shots.filter((s) => s.sharp).length + ' / 3 perfect'
          : 'All three prints delivered') +
        '</b><div class="choices">' +
        button('E', 'Explore the courtyard', true) +
        button('D', 'Save my prints') +
        '</div></article>'
      return
    }
    const f = frame()
    root.innerHTML =
      '<div class="print"><small>35 MM &nbsp; • &nbsp; FRAME 0' +
      (shots.length + 1) +
      ' / 03</small><img alt="' +
      f.title +
      '" src="' +
      picture(f) +
      '"><h2>' +
      f.title +
      '</h2><p>' +
      f.clue +
      '</p></div>' +
      '<div class="find"><span>↑</span><b></b></div><div class="focus"><i></i></div><div class="shutter"></div>' +
      '<div class="cameraBar"><div class="reading" aria-live="polite"></div><div class="choices">' +
      button('F', 'Walk route') +
      button('E', 'Take photo', true) +
      button('R', 'Retry walk') +
      '</div><span>WASD walk &nbsp; · &nbsp; Shift run &nbsp; · &nbsp; Drag or ↑ ↓ ← → to aim</span></div>'
    overlay = get('.shutter')
    target = get('.find')
    direction = get('.find span')
    readout = get('.reading')
    nav = get('.find b')
    ring = get('.focus')
    details = get('[data-action="F"]')
  }
  function leave() {
    phase = ''
    guide = paused = false
    pending = null
    hud.classList.remove('film')
    root.hidden = true
    render()
    exit()
  }
  function beginWalk() {
    guide = false
    assisted = false
    transition = stuck = 0
    prev = null
    last = null
    phase = 'walk'
    render()
  }
  function resetLeg() {
    const [a, b] = frame().route
    enter({ ...a, visit: true, yaw: bearing(a, b), pitch: 0 })
    beginWalk()
  }
  function openRoll() {
    paused = guide = false
    root.hidden = false
    hud.classList.add('film')
    if (price != null) {
      if (developed) return resetLeg()
      enter(stall)
      phase = 'bath'
    } else {
      enter(stall)
      phase = 'buy'
      offer = 1800
      reply = 'It still works, ջան։ Match the three photos inside and I’ll pay you for the prints.'
    }
    clock = 0
    render()
  }
  let developed = false
  function press(k) {
    if (pending || transition > 0) return
    if (k === 'Escape') {
      if (phase === 'buy' || phase === 'win') return leave()
      paused = !paused
      guide = false
      return render()
    }
    const ok = k === 'KeyE' || k === 'Enter' || k === 'Space'
    if (paused) {
      if (k === 'KeyQ') return leave()
      if (!ok && !(k === 'KeyR' && phase === 'walk')) return
      paused = false
      return ok ? render() : resetLeg()
    }
    if (phase === 'buy') {
      if (k === 'KeyR' && (offer <= 1100 || cash() < 850)) return
      if (!ok && k !== 'KeyF' && k !== 'KeyR') return
      const q = deal(
        ok ? (offer > cash() ? 'borrow' : 'accept') : k === 'KeyF' ? 'bid' : 'inspect',
        offer,
        cash(),
      )
      reply = q.line
      if (q.price == null) {
        offer = q.offer
        render()
        return
      }
      price = q.price
      loan = !!q.loan
      award(-price)
      clock = 0
      phase = 'bath'
      chime()
      render()
      return
    }
    if (phase === 'bath' && ok) {
      const n = density(clock)
      if (!printable(n)) {
        line(
          get('strong'),
          n < 0.59 ? 'Too pale! Try the next pass through gold.' : 'Too dark! Try again as the strip clears.',
        )
        return
      }
      developed = true
      chime(true)
      beginWalk()
      return
    }
    if (phase === 'win') {
      if (k === 'KeyD') return download()
      if (ok) return leave()
      return
    }
    if (phase !== 'walk') return
    if (k === 'KeyR') return resetLeg()
    if (k === 'KeyF') {
      if (last?.match) return
      if (last?.near) {
        assisted = true
        guide = true
      } else guide = !guide
      stuck = 0
    }
    if ((ok || k === 'KeyK') && last) {
      if (!last.match) {
        readout.classList.remove('miss')
        void readout.offsetWidth
        readout.classList.add('miss')
        return
      }
      pending = { sharp: last.sharp && !assisted }
      guide = false
    }
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button')
    if (b) press(actionKey[b.dataset.action])
  })
  function steer(dt, p, yaw, pitch, manual) {
    if (manual) guide = false
    if (!guide || frozen()) return
    const f = frame()
    if (assisted && last?.near) {
      guide = false
      return { yaw: yaw + last.turn, pitch: pitch + last.tilt, v: 0 }
    }
    const { point } = nextBend(f.route, p)
    const distance = gap(p, f)
    const turning = angle(bearing(p, point) - yaw)
    if (distance < 0.65 && Math.abs(p.y - f.y) < 0.8) {
      guide = false
      return { yaw, pitch, v: 0 }
    }
    const moved = prev ? gap(p, prev) : 1
    prev = { x: p.x, z: p.z }
    const v = Math.abs(turning) > 0.55 ? 0 : Math.min(1, 0.23 + distance * 0.32)
    stuck = v && moved < dt * 0.15 ? stuck + dt : 0
    if (stuck > 2.4) guide = false
    return {
      v,
      yaw: yaw + turning * (1 - Math.exp(-dt * 10)),
      pitch:
        pitch +
        ((p.y > -5.72 && f.y < 0 && distance < 26 ? -0.27 : -0.055) - pitch) * (1 - Math.exp(-dt * 6)),
    }
  }
  function update(dt, p, yaw, pitch) {
    if (!phase) return
    const shop = phase === 'buy' || phase === 'bath'
    camera.position.copy(p)
    camera.position.y += shop ? 1.448 : 1.62
    camera.rotation.set(pitch, -yaw, 0, 'YXZ')
    camera.fov = shop ? 44 : 52
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    player.obj.visible = false
    if (paused || phase === 'win') return
    if (phase === 'bath') {
      clock += dt
      const n = density(clock)
      pointer.style.left = n * 100 + '%'
      indicator.style.setProperty('--density', n)
      return
    }
    if (phase !== 'walk') return
    if (transition > 0) {
      transition -= dt
      if (transition <= 0) {
        if (shots.length === 3) {
          phase = 'win'
          won = bounty(shots, loan)
          award(won)
          record?.(Math.min(3, 1 + shots.filter((s) => s.sharp).length))
          price = null
          developed = false
          chime(true)
          render()
        } else beginWalk()
      }
      return
    }
    const f = frame()
    last = align(f, p, yaw, pitch)
    const { turn, tilt, near, match, distance } = last
    const { point, offset } = nextBend(f.route, p)
    const a = angle(bearing(p, point) - yaw)
    target.hidden = near
    ring.hidden = !near
    ring.classList.toggle('match', match)
    direction.style.transform = 'rotate(' + a + 'rad)'
    line(nav, Math.ceil(distance) + ' m')
    const status = match
      ? 'In focus  ·  Take the photo'
      : near
        ? Math.abs(turn) > 0.17
          ? turn > 0
            ? 'Pan right →'
            : '← Pan left'
          : tilt > 0
            ? 'Tilt up ↑'
            : 'Tilt down ↓'
        : guide
          ? 'Following the walk…'
          : stuck > 2.4 || offset > 10
            ? 'Off route? R returns to the last print.'
            : Math.abs(a) > 2
              ? 'Turn around'
              : Math.abs(a) < 0.38
                ? 'Walk ahead'
                : a > 0
                  ? 'Bear right →'
                  : '← Bear left'
    line(readout, status)
    const caption = match ? 'In focus' : near ? 'Help aim' : guide ? 'Stop walking' : 'Walk route'
    if (details.lastChild.nodeValue !== caption) details.lastChild.nodeValue = caption
    details.hidden = match
  }
  function capture(source) {
    if (!pending) return
    // Copy just the current rendered exposure before WebGL clears the back
    // buffer. No second render, network access or persistent framebuffer.
    const print = document.createElement('canvas')
    print.width = 768
    print.height = 432
    const w = Math.min(source.width, (source.height * 16) / 9),
      h = (w * 9) / 16
    print
      .getContext('2d')
      .drawImage(source, (source.width - w) / 2, (source.height - h) / 2, w, h, 0, 0, 768, 432)
    shots.push({ ...pending, src: print.toDataURL('image/jpeg', 0.89) })
    line(readout, pending.sharp ? 'Perfect frame  ·  +֏250' : 'Frame matched')
    pending = null
    overlay.classList.add('flash')
    shutter()
    transition = 1.08
  }
  function download() {
    const canvas = document.createElement('canvas'),
      c = canvas.getContext('2d')
    canvas.width = 1700
    canvas.height = 480
    c.fillStyle = '#f9efd9'
    c.fillRect(0, 0, 1700, 480)
    c.fillStyle = '#332019'
    c.font = 'italic bold 42px Georgia'
    c.fillText('Երևան   /   Vernissage Treasure', 40, 59)
    get('.prints')
      .querySelectorAll('img')
      .forEach((img, i) => {
        c.drawImage(img, 40 + 547 * i, 91, 526, 296)
        c.font = 'italic 30px Georgia'
        c.fillText(img.nextElementSibling.textContent, 40 + 547 * i, 438)
      })
    const a = document.createElement('a')
    a.href = canvas.toDataURL('image/jpeg', 0.95)
    a.download = 'Yerevan-35mm.jpg'
    a.click()
  }
  return {
    get active() {
      return !!phase
    },
    get phase() {
      return phase
    },
    get frozen() {
      return frozen()
    },
    get progress() {
      return { price, guide, count: shots.length, last, clock, won }
    },
    start() {
      if (price === null) {
        shots = []
        won = 0
      }
      openRoll()
    },
    leave,
    press,
    update,
    steer,
    capture,
  }
}

import { english } from './words.js'
import './driver.css'
import { camera, V, clamp } from './engine.js'
import { blob } from './actors.js'
import { resident } from './residents.js'
import { ground } from './terrain.js'
import { chime, selectedTrack, songs, nextTrack } from './sound.js'
import { stands, fares, gap, trip, stopReady } from './driverPlan.js'

const dram = (n) => '֏' + n.toLocaleString('en-US')
const clock = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
const label = (el, s) => {
  if (english(el) !== s) el.textContent = s
}
const button = (key, title, gold = false) =>
  '<button data-choice="' +
  key +
  '" class="' +
  (gold ? 'take' : '') +
  '"><kbd>' +
  key +
  '</kbd>' +
  title +
  '</button>'
const dhol = songs.findIndex((s) => s.title.includes('Dhol'))
const bestKey = 'yerevan.driver.best'
const keys = { E: 'KeyE', F: 'KeyF', R: 'KeyR', Esc: 'Escape', N: 'KeyN' }
const timeFor = (r, promise) => (promise && r === 0 ? fares[0].limit : fares[r].seconds)
export function createDriver({
  record: scoreShift,
  delivery,
  enter,
  leave,
  pullOver,
  route,
  clear,
  recover,
  award,
  nav,
}) {
  const hud = document.getElementById('hud')
  const root = document.createElement('section')
  root.id = 'driver'
  root.hidden = true
  root.innerHTML = `
 <aside id="meter">
   <div class="taxiLine"><b>GG DRIVER</b><i></i><span id="cabLeg"></span></div>
   <h2 id="cabTitle"></h2>
   <div id="turnCue"></div>
   <div id="cabLive">
    <div class="fareLine"><span id="cabTime"></span><span id="cabComfort"></span><strong id="cabTip"></strong></div>
    <div class="comfortTrack"><div></div></div>
    <div id="cabRequest"></div>
   </div>
 </aside>
 <div id="cabPin"><b></b><i></i></div>
 <div id="cabNote" role="status"></div>
 <div id="cabKeys">WASD &nbsp; Drive &nbsp; · &nbsp; S &nbsp; Brake &nbsp; · &nbsp; R &nbsp; Recover &nbsp; · &nbsp; Esc &nbsp; Shift menu</div>
 <article id="fareCard"></article>`
  hud.append(root)
  const $ = (id) => root.querySelector('#' + id)
  const card = $('fareCard'),
    pin = $('cabPin'),
    note = $('cabNote')
  let phase = '',
    paused = false,
    index = 0,
    meter = null,
    rush = false,
    age = 0,
    ready = false,
    receipt = [],
    best = 0,
    record = false
  const bodies = []
  const total = () => receipt.reduce((s, r) => s + r.amount, 0)
  const rider = () => fares[index],
    stand = () => stands[phase === 'done' ? index + 1 : index]
  const frozen = () => paused || phase !== 'drive'
  const board = (hy, title, line, buttons) =>
    '<small>' + hy + '</small><h2>' + title + '</h2><p>' + line + '</p><footer>' + buttons + '</footer>'
  function redraw() {
    const r = rider(),
      end = stands[index + 1]
    root.dataset.mode = paused ? 'pause' : phase
    hud.classList.toggle('cabStopped', frozen())
    pin.hidden = note.hidden = true
    card.hidden = !frozen() || (!paused && phase === 'boarding')
    $('cabLive').hidden = phase !== 'drive'
    $('cabKeys').hidden = frozen()
    label($('cabLeg'), phase === 'done' ? 'SHIFT TOTAL' : index + 1 + '  /  3     ' + dram(total()))
    label($('cabTitle'), phase === 'drive' ? end.name : stand().name)
    label($('turnCue'), phase === 'drive' ? 'Follow the gold route' : stand().hy)
    if (paused) {
      card.innerHTML = board(
        'ԵՐԵՎԱՆ   /   GG DRIVER',
        'On break',
        receipt.length + ' of 3 fares paid · ' + dram(total()) + ' earned. You keep completed fares.',
        button('E', 'Resume', true) + button('F', 'End shift'),
      )
    } else if (phase === 'wait') {
      const prev = receipt.at(-1)
      const paid = prev ? '<div class="cabPaid">+' + dram(prev.amount) + ' · ' + prev.reply + '</div>' : ''
      card.innerHTML =
        paid +
        board(
          r.name + '   /   ' + r.role,
          'To ' + end.name,
          '“' + r.line + '”',
          button('E', 'Standard +֏100') + button('F', r.ask + ' +' + dram(r.bonus), true),
        )
    } else if (phase === 'done') {
      const rows = receipt
        .map(
          (q, j) =>
            '<div class="fareLine"><span>' +
            fares[j].name +
            '</span><span>' +
            clock(q.elapsed) +
            ' · ' +
            q.comfort +
            '% comfort</span><strong>' +
            dram(q.amount) +
            '</strong></div>',
        )
        .join('')
      card.innerHTML = board(
        record ? 'NEW BEST   /   ԱՊՐԵՍ' : 'SHIFT COMPLETE   /   BEST ' + dram(best),
        dram(total()) + ' earned',
        receipt.at(-1).reply,
        button('F', 'Wedding Express', true) + button('E', 'Free roam') + button('R', 'New shift'),
      )
      card.querySelector('footer').insertAdjacentHTML('beforebegin', rows)
    }
  }
  function showStand() {
    ready = false
    const r = rider(),
      q = stand()
    if (!bodies[index]) {
      const b = resident(r.style, blob, r.style, { tile: r.tile, serial: index, shirt: r.shirt }, true)
      bodies[index] = b
    }
    for (const b of bodies) b.group.visible = b === bodies[index]
    const [x, z] = q.wait
    bodies[index].pos.set(x, ground(x, z), z)
    age = 0
    clear()
    redraw()
  }
  function start() {
    try {
      best = Number(localStorage.getItem(bestKey)) || 0
    } catch {}
    phase = 'wait'
    index = 0
    receipt = []
    paused = ready = record = false
    meter = null
    enter(stands[0])
    hud.classList.add('cab')
    root.hidden = false
    showStand()
  }
  function exit() {
    phase = ''
    paused = false
    for (const b of bodies) b.group.visible = false
    hud.classList.remove('cab', 'cabStopped')
    root.hidden = true
    leave()
  }
  function drop() {
    const result = meter.finish()
    if (!result) return
    result.reply = rush && result.kept ? rider().success : rider().thanks
    if (!rush) result.reply = 'Շնորհակալություն, ջան։'
    result.promised = rush
    receipt.push(result)
    award(result.amount)
    chime(true)
    pullOver(stands[index + 1])
    if (index === fares.length - 1) {
      phase = 'done'
      scoreShift?.(Math.max(1, receipt.filter((q) => q.promised && q.kept).length))
      if (total() > best) {
        record = true
        best = total()
        try {
          localStorage.setItem(bestKey, String(best))
        } catch {}
      }
    } else {
      phase = 'wait'
      index++
    }
    showStand()
  }
  function press(key) {
    if (key === 'Enter') key = 'KeyE'
    if (key === 'Escape' || key === 'KeyM') {
      if (phase === 'done') return exit()
      paused = !paused
      clear()
      return redraw()
    }
    if (paused) {
      if (key === 'KeyF') return exit()
      if (key === 'KeyE') press('Escape')
      return
    }
    if (phase === 'done') {
      if (key === 'KeyF') {
        exit()
        return delivery()
      }
      if (key === 'KeyE') exit()
      if (key === 'KeyR') start()
    } else if (phase === 'wait' && (key === 'KeyE' || key === 'KeyF')) {
      rush = key === 'KeyF'
      phase = 'boarding'
      age = 0
      clear()
      redraw()
      chime()
    } else if (phase === 'drive') {
      if (key === 'KeyE' && ready) return drop()
      if (key === 'KeyR') {
        ready = false
        recover()
        meter.recover()
      }
      if (key === 'KeyN') nextTrack()
    }
  }
  root.onclick = (e) => {
    const key = e.target.closest('button')?.dataset.choice
    if (key) press(keys[key])
  }
  const screen = V()
  function meterView(p, speed, load) {
    const end = stands[index + 1],
      d = gap(p, end),
      s = meter.result()
    const seconds = timeFor(index, rush) - s.elapsed
    ready = stopReady(p, end, speed, load)
    label(
      $('turnCue'),
      ready
        ? 'Arrived · E to drop off'
        : d < 22
          ? 'Slow down · Stop at the pin'
          : nav.guidance || 'Follow the gold route',
    )
    label($('cabTime'), clock(Math.max(0, Math.ceil(seconds))))
    label($('cabComfort'), s.comfort + '% comfort')
    label($('cabTip'), dram(s.tip) + ' tip')
    $('cabTime').classList.toggle('late', seconds < 10)
    root.querySelector('.comfortTrack div').style.width = s.comfort + '%'
    const request = !rush
      ? 'Standard ride · +֏100'
      : [
          seconds < 0 ? 'Missed the photo call' : 'Photo call · +֏400',
          s.kept ? 'Keep under 55 km/h · +֏500' : 'Over 55 · Cake tilted',
          s.kept ? '✓ Dhol · +֏350' : 'N   Find Dhol · ' + Math.floor(s.beat) + ' / 8 s',
        ][index]
    label($('cabRequest'), rider().name + '   /   ' + request)
    const line =
      s.remark ||
      (s.elapsed < 4
        ? [
            'Left on Moskovyan, please.',
            'Past the Opera, then Saint Anna.',
            'Right onto Abovyan. Look for the fountain!',
          ][index]
        : '')
    note.hidden = !ready && !line
    if (ready) {
      if (!note.querySelector('button')) note.innerHTML = button('E', 'Drop off ' + rider().name, true)
    } else label(note, line)
    const near = d < 75
    const q = near ? end : nav.marker
    pin.hidden = true
    if (!q || ready || gap(p, q) < 3) return
    screen.set(q.x, ground(q.x, q.z) + 2.67, q.z).project(camera)
    if (screen.z > 1 || screen.z < 0 || Math.abs(screen.x) > 0.89 || Math.abs(screen.y) > 0.79) return
    pin.hidden = false
    pin.style.left = (screen.x + 1) * 50 + '%'
    pin.style.top = (1 - screen.y) * 50 + '%'
    label(pin.firstChild, Math.round(gap(p, q)) + ' m')
  }
  function pickupView(dt, p) {
    const q = stand(),
      body = bodies[index]
    const [x, z] = q.wait
    const a = q.yaw
    const boarding = phase === 'boarding',
      done = phase === 'done'
    const side = done ? -1 : 1
    const door = V(
      p.x + side * 1.27 * Math.cos(a) - 0.63 * Math.sin(a),
      p.y,
      p.z + side * 1.27 * Math.sin(a) + 0.63 * Math.cos(a),
    )
    const length = Math.max(0.1, Math.hypot(door.x - x, door.z - z))
    const u = clamp((age * 2.5) / length, 0, 1)
    const walk = boarding ? u : done ? 1 - u : 0
    const b = body.pos
    b.set(x + (door.x - x) * walk, 0, z + (door.z - z) * walk)
    b.y = ground(b.x, b.z)
    const face = done && walk > 0 ? -1 : 1
    body.group.rotation.y = Math.atan2((door.x - x) * face, (door.z - z) * face)
    body.move(dt, boarding || (done && walk > 0) ? 2.5 : 0)
    if (phase === 'wait') {
      const arm = body.bones.UpperArm_R,
        elbow = body.bones.LowerArm_R
      arm.rotateX(-0.65)
      arm.rotateZ(-0.96)
      elbow.rotateX(-1.85)
      elbow.rotateZ(Math.sin(age * 7) * 0.32)
    }
    const [gx, gz, h] = q.view
    const dir = Math.atan2(gx - p.x, p.z - gz) + Math.cos(0.42 * Math.min(7, age)) * 0.039
    const dx = Math.sin(dir),
      dz = -Math.cos(dir)
    const [eye, offset, rise] = q.lens
    camera.position.set(p.x - eye * dx + offset * dz, p.y + 2.26 + rise, p.z - eye * dz - offset * dx)
    const tilt = Math.atan2(h, Math.hypot(gx - p.x, gz - p.z))
    camera.lookAt(p.x + dx * 7, p.y + 2.2 + rise * 0.19 + Math.min(2.35, tilt * 5.92), p.z + dz * 7)
    camera.fov = 57
    // The church domes are framed by two street trees. Keep the camera
    // between the trunks even when traffic shifts the cab a few metres.
    if (q === stands[2]) {
      camera.position.set(-5723.75, 2.16, 3113.9)
      camera.lookAt(-5714, 3.04, 3103)
      camera.fov = 68
    }
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    if (boarding && u === 1) {
      body.group.visible = false
      phase = 'drive'
      meter = trip(index, rush)
      ready = false
      age = 0
      route(stands[index + 1])
      redraw()
    }
  }
  function update(dt, p, speed, body) {
    if (paused) return
    age += dt
    if (phase === 'drive') {
      meter.tick(dt, speed, body.yawRate, selectedTrack() === dhol, body.hang)
      meterView(p, speed, body.load)
    } else pickupView(dt, p)
  }
  return {
    start,
    press,
    update,
    impact() {
      if (phase === 'drive') meter.impact()
    },
    get paused() {
      return paused
    },
    get phase() {
      return phase
    },
    get active() {
      return !!phase
    },
    get frozen() {
      return !!phase && frozen()
    },
    get state() {
      return { phase, index, age, rush, paused, ready, total: total(), fare: meter?.result(), best }
    },
  }
}

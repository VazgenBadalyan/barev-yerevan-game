import * as T from 'three'
import './parkingGuy.css'
import { arriving, behind, curb, deep, drive, drivers, grade, lot, middle, sizeOf, space, spaces, tip, toWorld } from './parkingGuyPlan.js'
import { alignToRoad, elevation } from './elevation.js'
import { camera, label, mesh, paint, scene, std } from './engine.js'
import { chime, impact, sensor, whistle, carHorn, readyHorn } from './sound.js'
import { followLine } from './followLine.js'

// The game around parkingGuyPlan.js: the cars, the guy's arms, the camera and the
// buttons. The cars are made when somebody comes near, and only once.
const post = toWorld(-7.3, -1.7)
const half = (spaces * space) / 2
const scolds = ['Աչքդ բա՛ց արա։ My bumper!', 'Վա՜յ, my paint!', 'Who taught you to wave?', 'I felt that. You felt that. Everybody felt that.']
const read = () => {
  try { return +localStorage.getItem('yvn-parking') || 0 } catch { return 0 }
}

export function parkingGuy({ vehicle, player, money, began, score, makeRoom }) {
  let made = null, active = false, phase = '', car = null, row = [], next = 0
  let earned = 0, stars = 0, scratches = 0, all = 0, age = 0, shake = 0, order = 'wait', sent = 0, line = '', lineFor = 0
  let beep = 0, touched = 0, honked = 0, arms = { l: 0, r: 0, beat: 0, come: 0, stop: 0 }
  const down = new Set()
  const panel = document.createElement('div')
  panel.id = 'parkingGuy'
  panel.hidden = true
  panel.innerHTML = `
    <div class="card"><b></b><span></span><i><em></em></i></div>
    <div class="score"><b></b><span></span></div>
    <button class="quit">Leave<kbd>Esc</kbd></button>
    <p class="talk" hidden></p>
    <div class="hands">
      <button data-hand="left"><b>◀</b>Left<kbd>A</kbd></button>
      <button data-hand="come"><b>Արի՛</b>Come<kbd>W</kbd></button>
      <button data-hand="stop"><b>ՍՏՈՊ</b>Stop<kbd>S</kbd></button>
      <button data-hand="right"><b>▶</b>Right<kbd>D</kbd></button>
      <button data-hand="forward"><b>▲</b>Forward<kbd>F</kbd></button>
    </div>
    <div class="end" hidden></div>`
  document.body.append(panel)
  const q = (s) => panel.querySelector(s)
  q('.quit').onclick = stop
  for (const b of panel.querySelectorAll('[data-hand]')) {
    const hand = b.dataset.hand
    b.onpointerdown = (e) => {
      e.preventDefault()
      b.setPointerCapture?.(e.pointerId)
      signal(hand, true)
    }
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => signal(hand, false)
  }
  const keys = { KeyF: 'forward', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyW: 'come', ArrowUp: 'come', KeyS: 'stop', ArrowDown: 'stop', Space: 'stop' }
  addEventListener('keydown', (e) => active && keys[e.code] && !e.repeat && signal(keys[e.code], true))
  addEventListener('keyup', (e) => keys[e.code] && signal(keys[e.code], false))
  addEventListener('blur', () => down.clear())
  function signal(hand, on) {
    on ? down.add(hand) : down.delete(hand)
    if (!on || !active || phase !== 'drive') return
    if (hand === 'come' || hand === 'forward') order = hand
    if (hand === 'stop') {
      if (order !== 'stop') whistle()
      order = 'stop'
      arms.stop = 1
    }
  }
  function talk(who, text, t = 3.2) {
    line = who
    lineFor = t
    q('.talk').innerHTML = '<b></b> <span></span>'
    q('.talk b').textContent = who
    q('.talk span').textContent = text
    q('.talk').hidden = false
  }
  function place(c, dt = 0) {
    const { x, z } = toWorld(c.u, c.v), g = c.view.group
    g.position.set(x, elevation(x, z) + 0.008, z)
    g.rotation.set(0, c.h - lot.angle, 0, 'YXZ')
    alignToRoad(c.view)
    if (dt) c.view.update(dt, -c.speed, c.steer * 1.6, c.speed < 0.4)
  }
  function make() {
    const build = (name, color, cab) => {
      const view = vehicle(name, post.x, post.z, 0, color, !!cab)
      view.group.visible = false
      return view
    }
    made = {
      ends: ['tiida', 'elantra'].map((name, i) => ({ u: (i ? 1 : -1) * (half + 1.08), v: 0.15 + sizeOf(name).half, h: i ? 0.02 : -0.015, speed: 0, steer: 0, ...sizeOf(name), view: build(name, i ? 0x34507a : 0x8c2f2b) })),
      cars: drivers.map((d) => build(d.car, d.color, d.cab)),
      props: new T.Group(),
    }
    // Chalk between the spaces, his chair, and a board with the price.
    const chalk = std(0xd8d3c4, { roughness: 0.95, polygonOffset: true, polygonOffsetUnits: -2 })
    const put = (g, m, u, y, v, turn = 0) => {
      const { x, z } = toWorld(u, v), o = mesh(g, m, x, elevation(x, z) + y, z, false, made.props)
      o.rotation.y = turn - lot.angle
      return o
    }
    const stripe = new T.PlaneGeometry(0.1, 4.9).rotateX(-Math.PI / 2)
    for (let i = 0; i <= spaces; i++) put(stripe, chalk, (i - spaces / 2) * space, 0.03, 2.6).receiveShadow = true
    // The barrier at the back: this far and no further. In front of it the strip
    // where the rear bumper belongs.
    const bar = std(0xffffff, { roughness: 0.6, map: paint(512, 32, (c, w, h) => {
      for (let i = 0; i < 26; i++) {
        c.fillStyle = i % 2 ? '#1b1c1e' : '#f2c230'
        c.beginPath()
        c.moveTo(i * 20 - 10, h), c.lineTo(i * 20 + 10, h), c.lineTo(i * 20 + 26, 0), c.lineTo(i * 20 + 6, 0)
        c.fill()
      }
    }) })
    put(new T.BoxGeometry(spaces * space + 4.2, 0.26, 0.16), bar, 0, 0.27, curb - 0.1).castShadow = true
    for (let i = 0; i <= spaces; i++) put(new T.BoxGeometry(0.1, 0.3, 0.12), std(0x2b2d2f), (i - spaces / 2) * space, 0.15, curb - 0.1)
    const glow = new T.MeshBasicMaterial({ color: 0x5fe08f, transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetUnits: -3 })
    made.target = put(new T.PlaneGeometry(space - 0.3, 0.75).rotateX(-Math.PI / 2), glow, 0, 0.035, curb + 0.42)
    made.target.visible = false
    // Marks the spot when two cars touch.
    made.mark = mesh(new T.RingGeometry(0.16, 0.24, 28), new T.MeshBasicMaterial({ color: 0xff3b1f, transparent: true, depthTest: false, side: T.DoubleSide }), 0, 0, 0, false)
    made.mark.renderOrder = 20
    made.mark.visible = false
    const blue = std(0x2f6fa3, { roughness: 0.7 }), steel = std(0x8b9092, { roughness: 0.5, metalness: 0.4 })
    const at = [half + 0.9, -1.6]
    put(new T.BoxGeometry(0.44, 0.035, 0.42), blue, at[0], 0.44, at[1])
    put(new T.BoxGeometry(0.44, 0.36, 0.03), blue, at[0], 0.75, at[1] - 0.2)
    for (const a of [-0.19, 0.19]) for (const b of [-0.18, 0.18]) put(new T.BoxGeometry(0.025, 0.44, 0.025), steel, at[0] + a, 0.22, at[1] + b)
    put(new T.BoxGeometry(0.06, 1.5, 0.06), steel, -half - 3.1, 0.75, -1.9)
    put(new T.PlaneGeometry(1.15, 0.72), label('ՊԱՐԿԻՆԳ  ·  ֏200', '#f2c230', '#1c1c1c', 1.6), -half - 3.1, 1.45, -1.86)
    put(new T.BoxGeometry(1.2, 0.77, 0.03), steel, -half - 3.1, 1.45, -1.89)
    scene.add(made.props)
    for (const e of made.ends) place(e)
  }
  function bring() {
    const d = drivers[next]
    car = { ...arriving(d, next, sizeOf(d.car)), view: made.cars[next], scratches: 0 }
    car.view.group.visible = true
    place(car)
    phase = 'drive'
    order = 'wait'
    honked = 0
    readyHorn(d.car)
    age = 0
    talk(d.who, d.hello)
  }
  // An orange vest over the jacket. Nobody listens to a man without one.
  let vest
  function dress(on) {
    if (!vest) {
      const cloth = std(0xff6a13, { roughness: 0.8, side: T.DoubleSide, emissive: 0x3a1200 })
      const tape = std(0xe6e8e2, { roughness: 0.35, side: T.DoubleSide, emissive: 0x3a3b38 })
      vest = new T.Group()
      const ring = (top, bottom, h, y, m) => {
        const o = new T.Mesh(new T.CylinderGeometry(top, bottom, h, 20, 1, true), m)
        o.scale.z = 0.72
        o.position.y = y
        o.castShadow = true
        vest.add(o)
      }
      ring(0.2, 0.258, 0.09, 0.225, cloth)
      ring(0.258, 0.25, 0.4, -0.02, cloth)
      ring(0.264, 0.263, 0.05, -0.02, tape)
      ring(0.261, 0.26, 0.05, -0.13, tape)
      const chest = player.bones[2]
      vest.position.y = -0.03
      chest.add(vest)
    }
    vest.visible = on
  }
  function start() {
    if (!made) make()
    dress(true)
    began?.()
    // His own car, or one that was pushed here, must not stand in the row or on him.
    makeRoom?.()
    active = true
    earned = stars = scratches = next = all = 0
    row = [...made.ends]
    for (const v of made.cars) v.group.visible = false
    down.clear()
    panel.hidden = false
    q('.end').hidden = true
    q('.hands').hidden = q('.card').hidden = q('.quit').hidden = false
    document.body.classList.add('parking')
    bring()
  }
  function stop() {
    dress(false)
    active = false
    phase = ''
    car = null
    panel.hidden = true
    document.body.classList.remove('parking')
    for (const v of made.cars) v.group.visible = false
    made.mark.visible = made.target.visible = false
  }
  function finish() {
    phase = 'end'
    const best = Math.max(read(), earned), record = earned > read()
    try { localStorage.setItem('yvn-parking', best) } catch {}
    if (earned) money(earned)
    // Three stars take the whole row.
    const rank = all ? Math.max(1, Math.min(all === spaces ? 3 : 2, Math.round(stars / spaces))) : 0
    if (rank) score?.(rank)
    q('.hands').hidden = q('.card').hidden = q('.talk').hidden = q('.quit').hidden = true
    const title = scratches === 0 && all === spaces ? 'Not a scratch. Legend!' : all === spaces ? 'Full house' : all ? 'The row has gaps' : 'They all went home'
    q('.end').hidden = false
    q('.end').innerHTML = `<h2></h2><p class="stars"></p><p class="sum"></p><button data-do="again">Again<kbd>R</kbd></button><button data-do="leave">Leave<kbd>Esc</kbd></button>`
    q('.end h2').textContent = title
    q('.end .stars').textContent = '★'.repeat(rank) + '☆'.repeat(3 - rank)
    q('.end .sum').textContent = `${all} of ${spaces} parked  ·  ${scratches} ${scratches === 1 ? 'scratch' : 'scratches'}  ·  + ֏${earned.toLocaleString('en-US')}` + (record && earned ? '  ·  New best!' : `  ·  Best ֏${best.toLocaleString('en-US')}`)
    if (rank) q('.end').append(followLine('mission'))
    q('[data-do=again]').onclick = start
    q('[data-do=leave]').onclick = stop
    chime(true)
  }
  function tick(dt, p) {
    const near = Math.hypot(p.x - lot.x, p.z - lot.z)
    if (!made && near < 70) make()
    if (made) {
      made.props.visible = near < 110
      for (const e of made.ends) e.view.group.visible = near < 110
    }
    if (!active) return
    age += dt
    shake = Math.max(0, shake - dt * 2.4)
    touched = Math.max(0, touched - dt)
    made.mark.visible = touched > 0
    if (touched) {
      made.mark.quaternion.copy(camera.quaternion)
      made.mark.scale.setScalar(1 + (1.3 - touched) * 1.1)
      made.mark.material.opacity = Math.min(1, touched * 1.6)
    }
    made.target.visible = phase === 'drive'
    if (phase === 'drive') {
      const { x, z } = toWorld(middle(car.slot), curb + 0.42), good = behind(car) < 0.8
      made.target.position.set(x, elevation(x, z) + 0.035, z)
      made.target.material.opacity = good ? 0.85 : 0.4
    }
    if (lineFor > 0 && (lineFor -= dt) <= 0) q('.talk').hidden = true
    if (phase === 'drive') {
      const turn = (down.has('right') ? 1 : 0) - (down.has('left') ? 1 : 0)
      const event = drive(car, order === 'wait' ? 'stop' : order, turn, dt, row)
      const room = behind(car)
      if (car.speed > 0.05 && room < 2.2 && (beep -= dt) < 0) {
        beep = 0.09 + Math.max(0, room) * 0.24
        sensor(room < 0.8)
      }
      if (event === 'edge') {
        order = 'stop'
        talk(car.driver.who, car.retry ? 'That’s the barrier! I’ll pull out and try again.' : 'Okay, okay, that’s the barrier!', 2.2)
      }
      if (event === 'scratch') {
        scratches++
        car.scratches++
        shake = 1
        order = 'stop'
        impact()
        car.left -= 3
        talk(car.driver.who, scolds[(scratches - 1) % scolds.length])
        const { x, z } = toWorld(car.touch.u, car.touch.v)
        made.mark.position.set(x, elevation(x, z) + 0.65, z)
        touched = 1.3
      }
      if (car.left < 8 && honked < 1 || car.left < 4 && honked < 2) carHorn(car.driver.car, ++honked)
      place(car, dt)
      if (event === 'parked') {
        const s = grade(car, car.scratches), coins = tip(car, s)
        earned += coins
        stars += s
        all++
        row.push(car)
        car.steer = 0
        chime(s === 3)
        talk(car.driver.who, (s ? car.driver.thanks : 'Well. It is parked.') + '  + ֏' + coins, 2.6)
        phase = 'pause'
        age = 0
      } else if (event === 'gone') {
        talk(car.driver.who, 'Forget it. I’ll park on the pavement!', 2.6)
        phase = 'leave'
        age = 0
      }
    } else if (phase === 'leave') {
      // Forwards, out of the row and away.
      car.speed = -Math.min(6, age * 4)
      car.v -= car.speed * dt * Math.cos(car.h)
      car.u -= car.speed * dt * Math.sin(car.h)
      place(car, dt)
      if (age > 1.5) car.view.group.visible = false
    }
    if ((phase === 'pause' && age > 1.5) || (phase === 'leave' && age > 1.9)) ++next < spaces ? bring() : finish()
    for (const v of [...made.ends.map((e) => e.view), ...made.cars]) if (v.group.visible) v.detail(60)
    show()
  }
  let shown = ''
  function show() {
    if (phase === 'end' || !car) return
    const text = [car.driver.who, next + 1, earned, scratches].join()
    if (text !== shown) {
      shown = text
      q('.card b').textContent = car.driver.who
      q('.card span').textContent = `Car ${next + 1} of ${spaces}`
      q('.score b').textContent = '֏ ' + earned.toLocaleString('en-US')
      q('.score span').textContent = scratches ? `${scratches} ${scratches === 1 ? 'scratch' : 'scratches'}` : 'No scratches'
    }
    const left = Math.max(0, car.left / car.driver.wait)
    q('.card em').style.width = left * 100 + '%'
    q('.card').classList.toggle('late', left < 0.3)
    for (const b of panel.querySelectorAll('[data-hand]'))
      b.classList.toggle('on', phase === 'drive' && (b.dataset.hand === order || (/left|right/.test(b.dataset.hand) && down.has(b.dataset.hand))))
  }
  // Where he stands: behind the space, beside the car that comes at him.
  const eye = new T.Vector3(), look = new T.Vector3()
  function stand(dt) {
    const u = middle(Math.min(next, spaces - 1)) - 0.95, w = toWorld(u, curb - 1.05)
    const k = 1 - Math.exp(-dt * 5), p = player.pos
    if (Math.hypot(p.x - w.x, p.z - w.z) > 9) p.set(w.x, elevation(w.x, w.z), w.z)
    p.x += (w.x - p.x) * k
    p.z += (w.z - p.z) * k
    p.y = elevation(p.x, p.z)
    player.group.rotation.y = -lot.angle + 0.12
  }
  function view(camera, dt) {
    const u = middle(Math.min(next, spaces - 1)), a = toWorld(u - 0.15, curb - 4.1), b = toWorld(u * 0.92 + (car && phase === 'drive' ? (car.u - u) * 0.3 : 0), 3.3)
    const ground = elevation(lot.x, lot.z), k = age < dt * 2 && next === 0 ? 1 : 1 - Math.exp(-dt * 4)
    eye.lerp(look.set(a.x, ground + 3.35, a.z), eye.lengthSq() && eye.distanceTo(look) < 12 ? k : 1)
    camera.position.copy(eye)
    if (shake) camera.position.y += Math.sin(shake * 40) * 0.05 * shake
    camera.lookAt(b.x, ground + 0.3, b.z)
    camera.fov = 58
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  // Big, clear hands. The driver only sees him in the mirror.
  function pose(dt) {
    const { bones } = player, k = 1 - Math.exp(-dt * 13)
    const go = phase === 'drive'
    arms.beat += dt * 7.5
    arms.l += ((go && down.has('left')) - arms.l) * k
    arms.r += ((go && down.has('right')) - arms.r) * k
    arms.come += ((go && order === 'come' && !down.has('left') && !down.has('right')) - arms.come) * k
    arms.stop += ((go && order === 'stop') - arms.stop) * k
    const beck = Math.sin(arms.beat)
    for (const j of [0, 1]) {
      const b = 4 + j * 3, side = j ? -1 : 1
      const out = j ? arms.r : arms.l, other = j ? arms.l : arms.r
      const lift = arms.come * 1.15 + arms.stop * 1.45
      bones[b].rotation.x += (-lift - bones[b].rotation.x) * Math.min(1, arms.come + arms.stop)
      bones[b].rotation.z += side * (out * (1.45 + 0.12 * beck) + arms.stop * 0.12)
      bones[b + 1].rotation.x += -arms.come * (0.95 + 0.62 * beck) - arms.stop * 0.35 - other * 0.5
      bones[b + 2].rotation.x += -arms.stop * 0.9
    }
    player.fitSleeves()
  }
  return {
    get active() { return active },
    get phase() { return phase },
    get car() { return car },
    signal,
    ready: (p) => !active && Math.abs(p.x - lot.x) < 14 && Math.hypot(p.x - toWorld(0, -1.2).x, p.z - toWorld(0, -1.2).z) < 5.5,
    start, stop, tick, stand, view, pose,
    press(k) {
      if (k === 'Escape' || k === 'KeyE' && phase === 'end') return stop()
      if (k === 'KeyR') start()
    },
  }
}

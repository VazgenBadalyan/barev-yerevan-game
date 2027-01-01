import { english } from './words.js'
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { camera, scene, std, V } from './engine.js'
import { ground } from './terrain.js'
import { pickupScene } from './cakePickup.js'
import { chime, mealSound, nextTrack, weddingRadio, weddingSound } from './sound.js'
import { bakery, delivery, pickup, stops } from './cakePlan.js'
import { tally } from './counting.js'
import { followLine } from './followLine.js'
import './cakeRun.css'

// One draw per tier. The flowers, piping, ribbons and cherries move with
// their layer. The lower edge of each layer is the pivot for the next one.
export function bake() {
  const rack = new T.Group(),
    stand = new T.Group(),
    tiers = []
  const icing = std(0xffffff, { vertexColors: true, roughness: 0.62 })
  const pieces = []
  function piece(geo, x, y, z, color) {
    const c = new T.Color(color),
      n = geo.attributes.position.count,
      colors = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) c.toArray(colors, i * 3)
    geo.setAttribute('color', new T.BufferAttribute(colors, 3))
    pieces.push(geo.translate(x, y, z))
  }
  function finish(parent) {
    const merged = mergeGeometries(pieces)
    for (const g of pieces) g.dispose()
    pieces.length = 0
    const m = new T.Mesh(merged, icing)
    m.castShadow = m.receiveShadow = true
    parent.add(m)
  }
  const layer = (r, y, h, c) => piece(new T.CylinderGeometry(r, r, h, 40), 0, y, 0, c)
  for (const z of [-0.31, 0.31]) piece(new T.BoxGeometry(1.38, 0.102, 0.092), 0, -0.071, z, 0x322327)
  layer(0.599, 0.001, 0.054, 0xd5a349)
  finish(rack)
  rack.add(stand)
  let parent = stand
  for (let j = 0; j < 3; j++) {
    const tier = new T.Group(),
      r = 0.514 - 0.124 * j
    tier.position.y = j ? 0.288 : 0.036
    parent.add(tier)
    parent = tier
    tiers.push(tier)
    layer(r, 0.142, 0.29, 0xfff1d1)
    layer(r + 0.005, 0.065, 0.069, 0xaa103b)
    layer(r + 0.008, 0.109, 0.017, 0xecad39)
    for (let i = 0; i < 36; i++) {
      const a = (i * Math.PI) / 18,
        dx = Math.cos(a),
        dz = Math.sin(a)
      piece(new T.SphereGeometry(0.044, 8, 6), r * dx, 0.27, r * dz, 0xfff9e7)
      if (i % 3 === 0)
        piece(new T.SphereGeometry(0.048, 8, 6), r * 0.923 * dx, 0.316, r * 0.923 * dz, 0xc52238)
    }
    if (j === 2) {
      // Interlocking gold rings on top.
      for (const s of [-1, 1])
        piece(new T.TorusGeometry(0.105, 0.022, 8, 24).rotateY(0.33 * s), s * 0.066, 0.404, 0, 0xffb833)
    }
    finish(tier)
  }
  // A tier is one mesh. Borrow that mesh's buffers for the flight, without
  // cloning the tiers stacked above it. Grace between losses exceeds flight time.
  let falling
  function clearFall() {
    falling?.mesh.removeFromParent()
    falling = null
  }
  function drop(index, speed, roll) {
    clearFall()
    const mesh = tiers[index].children[0].clone()
    tiers[index].getWorldPosition(mesh.position)
    tiers[index].getWorldQuaternion(mesh.quaternion)
    const side = roll > 0 ? -1 : 1
    const velocity = V(3.4 * side, 1.45, speed * 0.93 - 1.4).applyAxisAngle(V(0, 1, 0), rack.parent.rotation.y)
    falling = { mesh, velocity, side, age: 0, landed: false }
    scene.add(mesh)
  }
  function fall(dt) {
    if (!falling) return
    const { mesh, velocity, side } = falling
    falling.age += dt
    if (falling.age > 1.35) return clearFall()
    if (falling.landed) return
    const p = mesh.position
    velocity.y -= dt * 9.81
    p.addScaledVector(velocity, dt)
    mesh.rotateZ(-side * 5.2 * dt)
    const floor = ground(p.x, p.z)
    if (p.y <= floor) {
      falling.landed = true
      p.y = floor + 0.045
      mesh.rotation.set(0, 0, 0)
      mesh.scale.set(1.4, 0.24, 1.4)
      mealSound('plate')
    }
  }
  return {
    rack,
    drop,
    fall,
    clearFall,
    update(s) {
      stand.rotation.set(s.pitch, 0, s.roll)
      tiers.forEach((t, i) => {
        t.visible = i < s.layers
        t.rotation.z = s.roll * 0.45 + (s.alert && i === s.layers - 1 ? 0.5 * Math.sin(11 * s.alert) : 0)
        t.rotation.x = s.pitch * 0.42
      })
    },
  }
}
const button = (k, label) =>
  '<button type="button" data-k="' +
  k +
  '"><kbd>' +
  (k === 'Escape' ? 'Esc' : k.slice(-1)) +
  '</kbd>' +
  label +
  '</button>'
export function cakeRun({ request, enter, exit, clear, recover, nav, won, failed, join }) {
  // There are no keys to name on a touch screen.
  const touch = matchMedia('(pointer: coarse)').matches
  const hud = document.getElementById('hud')
  const root = document.createElement('div')
  root.id = 'cakeRun'
  root.hidden = true
  root.innerHTML =
    '<aside><small>ՏՈՐԹ　/　WEDDING EXPRESS</small><h2></h2><div class="cakeLine"></div><div class="cakeHealth"><b></b></div><div class="cakeNav"></div></aside><div class="cakePin"></div><div class="cakeNote" role="status"></div><div class="cakeKeys">' +
    button('KeyN', 'Next song') +
    button('KeyR', 'Recover') +
    button('Escape', 'Pause') +
    '</div><article></article>'
  hud.append(root)
  const find = (s) => root.querySelector(s),
    card = find('article'),
    pin = find('.cakePin'),
    note = find('.cakeNote'),
    bar = find('.cakeHealth b'),
    pos = V()
  let counter,
    baking,
    run,
    phase = '',
    lastNote = '',
    leg
  function mode(next) {
    phase = next
    clear()
    const s = run.s
    hud.classList.toggle('cabStopped', phase !== 'drive')
    root.classList.toggle('running', phase === 'drive')
    if (phase === 'drive') return
    const [eyebrow, title, words, choices] = {
      offer: [
        'ԱՐՍԵՆ　 /　 Arsen',
        'A favour for the bride',
        '“My sister Ani gets married today. Three tiers, one tiny car… How steady are your hands?”',
        button('KeyE', 'I’ll drive') + button('Escape', 'Maybe later'),
      ],
      ready: [
        'Paronyan　→　Dvin',
        'Wedding Express',
        '“It fits on the roof!” Follow the gold route to Dvin. Brake before turns. You can save a falling tier once.',
        button('KeyE', 'Cruise · 100 s · +֏400') + button('KeyF', 'Rush · 65 s · +֏1,000'),
      ],
      pause: [
        'Wedding Express',
        'Cake break',
        'Finish with at least one tier. Beat the clock for a tip.',
        button('KeyE', 'Resume') + button('KeyF', 'Leave'),
      ],
      lost: [
        'ՏԱՏԻԿ　 /　 Grandma',
        'Three tiers down',
        '“You think I came to a wedding empty-handed? I brought gata!”',
        button('KeyR', 'Try again') + button('KeyE', 'Take gata to Dvin') + button('Escape', 'Leave'),
      ],
      done: [
        'ԱՊՐԵՍ　/　' + '★'.repeat(s.stars) + '☆'.repeat(3 - s.stars) + '　+' + s.tip + ' ֏',
        s.layers + ' of 3 delivered',
        (s.layers === 3
          ? '“Even the rings survived!”'
          : s.layers === 2
            ? '“We’ll give them smaller plates.”'
            : '“I hope they invited six people.”') +
          '　' +
          s.elapsed.toFixed(1) +
          ' s',
        button('KeyE', 'Join the wedding') + button('KeyR', 'Another run') + button('Escape', 'Leave'),
      ],
    }[phase]
    card.innerHTML =
      '<small>' +
      eyebrow +
      '</small><h2>' +
      title +
      '</h2><p>' +
      words +
      '</p><footer>' +
      choices +
      '</footer>'
    if (phase === 'ready') card.innerHTML += button('Escape', 'Leave')
    if (phase === 'done') card.append(followLine('mission'))
  }
  function route() {
    leg = run.s.leg
    nav.select(stops[leg], stops[leg].name)
  }
  function offer() {
    if (phase) return
    run = delivery()
    hud.classList.add('cab')
    root.hidden = false
    mode('offer')
  }
  function start() {
    if (request(pickup, 'Cake delivery', start)) return
    tally('mission started', { mission: 'cake' })
    run = delivery()
    lastNote = ''
    note.replaceChildren()
    pin.hidden = true
    const car = enter(pickup)
    weddingRadio(true)
    baking ??= bake()
    car.group.add(baking.rack)
    baking.rack.position.set(0, car.roof + 0.059, -0.14)
    baking.clearFall()
    baking.update(run.s)
    hud.classList.add('cab')
    root.hidden = false
    mode('ready')
    route()
  }
  function leave() {
    const declined = phase === 'offer'
    if (!declined) weddingRadio(false)
    phase = ''
    clear()
    baking?.clearFall()
    baking?.rack.removeFromParent()
    hud.classList.remove('cab', 'cabStopped')
    root.hidden = true
    if (!declined) exit()
  }
  function press(k) {
    if (k === 'Enter') k = 'KeyE'
    if (k === 'KeyN' && (phase === 'ready' || phase === 'drive')) return nextTrack()
    if (phase === 'offer') {
      if (k === 'Escape') return leave()
      if (k === 'KeyE') return start()
    } else if (phase === 'ready') {
      if (k === 'Escape') return leave()
      if (k === 'KeyE' || k === 'KeyF') {
        run = delivery(k === 'KeyF')
        mode('drive')
        chime(false)
      }
    } else if (phase === 'drive') {
      if (k === 'Escape' || k === 'KeyM') return mode('pause')
      if (k === 'KeyR') {
        baking.clearFall()
        run.recover()
        recover()
      }
      if (k === 'KeyF' && run.catchTier()) chime(true)
      if (k === 'KeyE' && run.finish()) {
        mode('done')
        chime(true)
        weddingSound('celebrate')
        won(run.s)
      }
    } else if (phase === 'pause') {
      if (k === 'KeyE' || k === 'Escape') mode('drive')
      if (k === 'KeyF') leave()
    } else if (phase) {
      if (k === 'Escape') leave()
      else if (k === 'KeyR') start()
      else if (k === 'KeyE' && (phase === 'done' || phase === 'lost')) {
        join(run.s.layers, leave)
      }
    }
  }
  root.onclick = (e) => {
    const btn = e.target.closest('[data-k]')
    if (btn) press(btn.dataset.k)
  }
  const label = (el, str) => {
    if (english(el) !== str) el.textContent = str
  }
  function update(dt, p, v, body) {
    const near = Math.abs(p.x - bakery.origin.x) < 52 && Math.abs(p.z - bakery.origin.z) < 52
    if (near && !counter) counter = pickupScene(baking ??= bake())
    counter?.(near && p, dt, !phase || phase === 'offer', phase === 'offer')
    if (phase === 'drive' || phase === 'lost') baking.fall(dt)
    if (phase !== 'drive') return phase === 'offer'
    const { s } = run
    const layers = s.layers
    run.step(dt, p, v, body.yawRate, body.hang, body.load)
    if (s.layers < layers) baking.drop(s.layers, v, s.roll)
    baking.update(s)
    if (!s.layers) {
      failed?.()
      return mode('lost')
    }
    if (leg !== s.leg) {
      route()
      chime(false)
    }
    const end = stops[leg],
      d = Math.hypot(p.x - end.x, p.z - end.z)
    label(find('h2'), leg && d < 24 ? 'Dvin  ·  ' + Math.ceil(d) + ' m' : end.name)
    label(
      find('.cakeLine'),
      s.layers +
        ' / 3 tiers　' +
        (s.left > 0 ? Math.ceil(s.left) + ' s to tip' : 'Tip missed') +
        (s.caught ? '　Save used' : '　1 save'),
    )
    label(
      find('.cakeNav'),
      leg && d < 24 ? (s.ready ? 'You made it!' : 'Brake and stop by Dvin') : nav.guidance || 'Follow the gold route',
    )
    bar.style.transform = 'scaleX(' + (1 - s.damage) + ')'
    bar.style.background = s.damage > 0.6 ? '#ff634e' : '#88eec0'
    const cue =
      s.alert && !s.caught
        ? button('KeyF', 'Catch the cake!')
        : s.ready
          ? button('KeyE', 'Deliver the cake')
          : s.for
            ? s.notice
            : s.elapsed < 6
              ? (touch ? '' : 'WASD  Drive　·　S  Brake　·　') + 'Hold steady on turns'
              : s.damage > 0.7
                ? 'Easy on the turns!'
                : ''
    if (cue !== lastNote) {
      note.innerHTML = lastNote = cue
    }
    note.classList.toggle('urgent', !!s.alert)
    const q = d < 50 ? end : nav.marker
    pin.hidden = true
    if (q && !s.ready) {
      pos.set(q.x, ground(q.x, q.z) + 2.8, q.z).project(camera)
      if (pos.z > 0 && pos.z < 1 && Math.abs(pos.x) < 0.9 && Math.abs(pos.y) < 0.78) {
        pin.hidden = false
        pin.style.left = (pos.x + 1) * 50 + '%'
        pin.style.top = (1 - pos.y) * 50 + '%'
      }
    }
  }
  return {
    start,
    offer,
    press,
    update,
    impact() {
      if (phase === 'drive') {
        run.impact()
        mealSound('plate')
      }
    },
    get active() {
      return !!phase
    },
    get frozen() {
      return !!phase && phase !== 'drive'
    },
    get paused() {
      return phase === 'pause'
    },
    get state() {
      return { ...run?.s, phase }
    },
  }
}

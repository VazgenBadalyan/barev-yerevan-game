// "Thunderstorm accelerator": a night shift at the cosmic ray station.
import * as T from 'three'
import { damp } from './engine.js'
import { chime, dieselSound, impact, mealSound, shutter } from './sound.js'
import { sit } from './aragatsKhash.js'
import { detectors, sheet } from './stationArray.js'
import { O, paintMap, rooms as plan } from './stationRooms.js'
import { close, enough, green, stormRun } from './stormRun.js'
import { followLine } from './followLine.js'
import { say as inWords } from './words.js'

const { PI, abs, ceil, floor, hypot, max, min, round, sin } = Math

export function aragatsStorm({ world, player, camera, held, indoors, panel, say, speak, card, record, begun }) {
  const run = stormRun(), { s } = run, { ground, weather } = world, { entrance, generator } = world.buildings
  let rooms, ashot, mark = [0, 0], hint = '', open = false, still = 0, seated = 0, graph = [], power = true, smoke = 0, wait = 0, picture = ''
  const box = () => detectors[s.air.silent]
  const inRoom = (p, name) => rooms?.room(p.x, p.z) === name
  const tell = (hy, en, seconds = 5) => speak(ashot, [hy, en], seconds)
  // Outside he talks to you by radio.
  const radio = (words, seconds = 8) => say(`Ashot “${words}”`, seconds)
  const step = () => ({ balls: 1, centre: 2, silent: 3, repair: 4, calm: 4, dark: 5, back: 6, burst: 7 })[s.phase]
  const place = (x, z, home) => {
    ashot.body.pos.set(x, 0, z)
    ashot.goal = null
    ashot.home = ashot.body.group.rotation.y = home
    ashot.pose = ''
  }
  // A lamp on the silent box: red, and green when it counts again.
  const lamp = new T.Mesh(new T.SphereGeometry(0.09, 12, 8), new T.MeshBasicMaterial({ color: 0xff3020, fog: false }))
  lamp.visible = false
  world.scene.add(lamp)
  const N = 32, soft = new Uint8Array(N * N * 4).fill(255)
  for (let i = 0; i < N * N; i++) soft[i * 4 + 3] = 255 * max(0, 1 - hypot((i % N) - 15.5, floor(i / N) - 15.5) / 15.5) ** 1.4
  const cloud = new T.DataTexture(soft, N, N)
  cloud.magFilter = T.LinearFilter
  cloud.needsUpdate = true
  const puffs = Array.from({ length: 12 }, (_, i) => {
    const m = new T.Sprite(new T.SpriteMaterial({ map: cloud, color: 0x2b2d30, transparent: true, opacity: 0, depthWrite: false }))
    m.userData.age = i / 12
    m.visible = false
    world.scene.add(m)
    return m
  })
  // The printed burst over the sofa, and two glasses of tea.
  let print, table
  function finale() {
    if (print) return print.userData.paint()
    print = rooms.board(0.98, 0.62, 640, (g, w, h) => drawBurst(g, w, h))
    print.position.set(-8.6, 1.98, plan.rest[3] - 0.045)
    print.rotation.y = PI
    rooms.root.add(print)
    table = new T.Group()
    const mat = (color, more) => new T.MeshPhongMaterial({ color, ...more }), add = (g, m, x, y, z) => {
      const o = new T.Mesh(g, m)
      o.position.set(x, y, z)
      o.castShadow = o.receiveShadow = true
      table.add(o)
    }
    add(new T.BoxGeometry(1.1, 0.04, 0.5), mat(0x7a4d2e), 0, 0.44, 0)
    for (const x of [-0.48, 0.48]) for (const z of [-0.18, 0.18]) add(new T.CylinderGeometry(0.02, 0.016, 0.42, 8), mat(0x5a3820), x, 0.21, z)
    for (const x of [-0.28, 0.24]) {
      add(new T.CylinderGeometry(0.034, 0.027, 0.095, 16, 1, true), mat(0xe8f0f2, { transparent: true, opacity: 0.35, side: T.DoubleSide }), x, 0.515, 0)
      add(new T.CylinderGeometry(0.031, 0.025, 0.07, 16), mat(0x8c3410, { transparent: true, opacity: 0.88 }), x, 0.505, 0)
      add(new T.CylinderGeometry(0.06, 0.05, 0.012, 20), mat(0xf4f1ea), x, 0.467, 0)
    }
    add(new T.CylinderGeometry(0.09, 0.06, 0.05, 18, 1, true), mat(0xc9a24a, { side: T.DoubleSide }), 0, 0.485, 0.08)
    for (let i = 0; i < 6; i++) add(new T.SphereGeometry(0.022, 10, 8), mat([0xb8462c, 0xd9a13a][i % 2]), 0.045 * Math.cos(i * 1.05), 0.49, 0.08 + 0.045 * sin(i * 1.05))
    table.position.set(-8.6, 0, plan.rest[3] - 1.38)
    rooms.root.add(table)
  }
  function drawBurst(g, w, h) {
    const X = (i) => w * 0.09 + (i / 119) * w * 0.86, Y = (v) => h * (0.84 - v * 0.62)
    g.fillStyle = '#fbf9f1'
    g.fillRect(0, 0, w, h)
    g.strokeStyle = '#d9dccf'
    g.lineWidth = w / 640
    for (let i = 0; i < 9; i++) g.strokeRect(w * 0.09, h * (0.22 + i * 0.0775), w * 0.86, 0.01)
    g.fillStyle = '#25313a'
    g.font = `700 ${w * 0.036}px 'Inter Variable', 'Noto Sans Armenian', sans-serif`
    g.textAlign = 'left'
    g.fillText(inWords('Aragats · 3,200 m · particles per second'), w * 0.09, h * 0.12)
    g.strokeStyle = '#c2331f'
    g.lineWidth = w / 210
    g.lineJoin = 'round'
    g.beginPath()
    for (let i = 0; i < 120; i++) g.lineTo(X(i), Y(graph[floor((i / 120) * graph.length)] ?? 0.08))
    g.stroke()
    g.fillStyle = '#25313a'
    g.font = `600 ${w * 0.031}px 'Inter Variable', 'Noto Sans Armenian', sans-serif`
    g.fillText(inWords(`Saved ${round(s.saved * 100)}% of the burst`), w * 0.09, h * 0.95)
  }

  function start() {
    begun('storm')
    power = true
    rooms.power(true)
    rooms.values = null
    weather.clear()
    run.begin()
    rooms.chart.userData.paint()
    place(-5.6, -5.2, -PI * 0.75)
    if (table) table.visible = false
    hint = ''
    chime()
    tell('Այսօր ամպրոպ ենք որսալու։', 'Tonight we hunt a thunderstorm. First, what we measure: the white ball is a particle from space. Break the rack!', 9)
    still = 1.6
  }
  function lesson(n) {
    if (!run.split(n)) {
      tell('Ավելի ուժեղ։', n ? `Only ${n}. A cosmic particle hits harder. Again!` : 'Missed the atom. Again!', 4)
      return false
    }
    tell('Սա հեղեղ է։', `One came in, ${n} fly out. That is a shower. Now find where the last real one fell: the map is in the next room.`, 9)
    ashot.goal = [[-3.75, -5.2], [3.75, -5.2], [6.5, -8.3]]
    ashot.home = PI * 0.95
    return true
  }
  // The map in your hands. Move the cross with the pointer or the arrows.
  let canvas
  function showMap() {
    open = true
    if (s.phase === 'centre' && !s.tries) mark = [(sheet.x0 + sheet.x1) / 2, (sheet.z0 + sheet.z1) / 2]
    const el = panel.show(`<article class="atlas showerMap"><div class="atlasHead"><div><small class="step"></small><h1></h1></div></div>
      <canvas width="1100" height="920" aria-label="Map of the detectors"></canvas><p role="status"></p>
      <div class="actions"><button class="primary" data-storm="set"></button><button data-storm="away">Step back</button></div></article>`, (k) => {
      if (k === 'KeyE' || k === 'Enter') choose()
      else if (k === 'Escape') away()
    }, () => (open = false))
    canvas = el.querySelector('canvas')
    const put = (e) => {
      if (e.type === 'pointermove' && !e.buttons && e.pointerType !== 'mouse') return
      const q = canvas.getBoundingClientRect()
      mark = [sheet.x0 + ((e.clientX - q.left) / q.width) * (sheet.x1 - sheet.x0), sheet.z0 + ((e.clientY - q.top) / q.height) * (sheet.z1 - sheet.z0)]
      paint()
    }
    canvas.onpointerdown = put
    canvas.onpointermove = (e) => e.buttons && put(e)
    el.querySelector('[data-storm=set]').onclick = choose
    el.querySelector('[data-storm=away]').onclick = away
    paint()
  }
  function away() {
    open = false
    panel.hide()
  }
  const nearest = () => detectors.map((d, i) => [hypot(d.x - mark[0], d.z - mark[1]), i]).sort((a, b) => a[0] - b[0])[0]
  function paint() {
    if (!open) return
    const last = s.phase === 'silent', [d, i] = nearest(), root = canvas.closest('article')
    paintMap(canvas.getContext('2d'), canvas.width, canvas.height, ground, { counts: s.air.counts, mark: last ? null : mark, ring: last ? (d < 22 ? [detectors[i].x, detectors[i].z] : null) : s.tries > 1 ? [s.air.x, s.air.z, close] : null })
    if (last) {
      const g = canvas.getContext('2d'), X = ((mark[0] - sheet.x0) / (sheet.x1 - sheet.x0)) * canvas.width, Y = ((mark[1] - sheet.z0) / (sheet.z1 - sheet.z0)) * canvas.height
      g.fillStyle = '#111'
      g.beginPath()
      g.arc(X, Y, 6, 0, 7)
      g.fill()
    }
    root.querySelector('.step').textContent = `Step ${step()} of 7`
    root.querySelector('h1').textContent = last ? 'Which one is silent?' : 'Where did the shower hit?'
    root.querySelector('p').textContent = hint || (last ? 'Right! Now find the broken box: it stands beside the hit, but shows 0. Tap it.' : 'The bigger the circle, the closer the hit. Set the cross in the middle of the biggest ones.')
    root.querySelector('.primary').textContent = last ? 'This one' : 'Here'
  }
  function choose() {
    if (!open) return
    if (s.phase === 'centre') {
      const miss = run.centre(...mark)
      hint = miss ? (s.tries > 1 ? 'It is inside the blue ring. · ' : '') + `About ${ceil(miss.off / 10) * 10} m off. The numbers grow towards the ${miss.way}.` : ''
      if (!miss) chime()
      else impact()
      return paint()
    }
    const [d, i] = nearest()
    if (d > 22) return
    if (!run.silent(i)) {
      hint = s.air.counts[i] ? `Number ${i + 1} counted ${s.air.counts[i]}. It works.` : `Number ${i + 1} is far from the hit. No wonder it saw nothing.`
      impact()
      return paint()
    }
    chime()
    away()
    hint = ''
    rooms.chart.userData.paint({ counts: s.air.counts, dead: i })
    const q = box()
    lamp.position.set(q.x, ground.height(q.x, q.z) + 2.55, q.z)
    lamp.material.color.set(0xff3020)
    lamp.visible = true
    weather.target = 0.72
    tell('Գնա՛, սարքիր։ Ամպրոպ է գալիս։', `Box ${i + 1} is broken. Without it we will miss the storm. Go out and fix it, follow the marker.`, 9)
  }
  const repairs = ['Open the box', 'Dry the connector', 'Plug the cable in']
  function lightsOut(p) {
    run.blackout()
    power = false
    rooms.power(false)
    weather.target = 1
    weather.level = max(weather.level, 0.72)
    weather.strike(p, true)
    radio('Lightning hit the power line! Our counters are blind. Start the diesel, follow the marker.')
  }
  function finish() {
    const { shower, power: fast, burst } = s.stars, total = max(1, run.total)
    record('storm', total)
    chime(true)
    const row = (ok, text) => `<li class="${ok ? 'yes' : ''}">${ok ? '★' : '☆'} ${text}</li>`
    card(`<article class="atlas result"><div><small>ԱՄՊՐՈՊ &nbsp; / &nbsp; ԱՐԱԳԱԾ</small><h1>Thunderstorm accelerator</h1></div>
      <img src="${picture}" alt="The burst you saved">
      <ul>${row(shower, shower ? 'Read the shower on the map' : `Found the shower after ${s.tries} tries`)}${row(fast, `Power back after ${round(s.dark)} seconds`)}${row(burst, `${round(s.saved * 100)}% of the burst saved`)}</ul>
      <div class="actions"><button class="primary" data-key="Stay">Stay on Aragats</button><button data-key="Again">Once more</button><button data-key="Leave">Back to Yerevan</button></div></article>`, followLine('mission'))
  }
  function tea() {
    seated = 0.001
    player.group.visible = true
    weather.target = 0.3
    weather.hold = false
    if (!graph.length) graph.push(0.08)
    finale()
    table.visible = true
    const c = document.createElement('canvas')
    c.width = 960
    c.height = 540
    drawBurst(c.getContext('2d'), 960, 540)
    picture = c.toDataURL('image/jpeg', 0.9)
    player.pos.set(-8.15, 0, O + plan.rest[3] - 0.62)
    player.group.rotation.y = PI
    place(-9.05, plan.rest[3] - 0.62, PI)
    ashot.pose = 'sofa'
    mealSound('plate')
    tell('Սա պատին է մնալու։', 'This one stays on the wall. Drink your tea, it is from thyme that grows out here.', 6)
  }
  return {
    id: 'storm', run, indoors: true, own: true,
    get active() {
      return !!s.phase
    },
    get frozen() {
      return still > 0 || seated > 0 || s.phase === 'burst' || s.phase === 'tea'
    },
    get climbing() {
      return !!s.phase && s.phase !== 'result'
    },
    prompt(p, driving, inside) {
      if (still > 0 || driving || seated) return null
      if (inside) {
        rooms = indoors()
        ashot = rooms.crew.physicist
        const q = ashot.body.pos, near = hypot(q.x - p.x, q.z + O - p.z) < 2.6
        if (!s.phase) return near ? 'Join the night shift' : null
        if (s.phase === 'balls') return inRoom(p, 'rest') ? 'Take the shot' : null
        if ((s.phase === 'centre' || s.phase === 'silent') && inRoom(p, 'counting')) return 'Read the map'
        if (s.phase === 'back') return inRoom(p, 'counting') ? 'Watch the counters' : null
        if (s.phase === 'burst') return run.level >= enough ? 'Save the data' : null
        return null
      }
      if (s.phase === 'repair') return hypot(p.x - box().x, p.z - box().z) < 3.6 ? repairs[s.repair] : null
      if (s.phase === 'dark' && hypot(p.x - generator.x, p.z - generator.z) < 3.6) return !s.tap ? 'Open the fuel tap' : s.heat === null ? 'Heat the plugs' : s.heat >= green[0] ? 'Start the engine' : null
      return null
    },
    press(p, driving, inside) {
      const text = this.prompt(p, driving, inside)
      if (!text) return this.frozen
      if (!s.phase) start()
      else if (s.phase === 'balls') rooms.pool.begin(lesson)
      else if (s.phase === 'centre' || s.phase === 'silent') showMap()
      else if (s.phase === 'repair') {
        still = 1.1
        player.group.rotation.y = Math.atan2(box().x - p.x, box().z - p.z)
        mealSound('plate')
        if (run.fix()) {
          lamp.material.color.set(0x35ff6a)
          chime()
          radio('It counts again, thank you! But look at the sky…', 4)
          wait = 3
        }
      } else if (s.phase === 'dark') {
        const what = run.diesel()
        player.group.rotation.y = Math.atan2(generator.x - p.x, generator.z - p.z)
        if (what === 'tap') mealSound('sip')
        else if (what === 'heat') impact()
        else dieselSound(what === 'runs')
        if (what === 'runs') {
          power = true
          smoke = 1
          rooms.power(true)
          weather.hold = true
          radio('We have light! Come back to the screens: the cloud is shooting particles at us.')
          place(5.0, -8.9, PI)
        }
      } else if (s.phase === 'back') {
        run.listen()
        graph = []
        player.group.visible = false
        say('The cloud speeds up electrons, like an accelerator. Save the data at 70% or more, before lightning ends it!', 9)
      } else if (s.phase === 'burst') {
        run.save()
        shutter()
        say('Saved. And there goes the lightning.', 4)
        weather.strike(p, true)
        wait = 2.4
      }
      return true
    },
    task(p) {
      if (!s.phase || s.phase === 'result' || s.phase === 'tea') return null
      const name = 'Thunderstorm accelerator', inside = p.z > O / 2
      const t = (goal, value = '', share = 0, more) => ({ title: name, goal, value, share, step: step(), steps: 7, ...more })
      if (s.phase === 'balls') return t(inRoom(p, 'rest') ? 'Break the rack with the white ball' : 'Go to the billiard table')
      if (s.phase === 'centre') return t(inRoom(p, 'counting') ? 'Find on the map where the shower hit' : 'Go to the map in the next room')
      if (s.phase === 'silent') return t('Find the broken box on the map')
      if (s.phase === 'repair') {
        const far = inside ? 0 : hypot(p.x - box().x, p.z - box().z)
        return t(inside ? 'Leave the station' : far < 3.6 ? `Fix the box: ${s.repair + 1} of 3` : `Go to box ${box().id}`, inside || far < 3.6 ? '' : round(far) + ' m', s.repair / 3)
      }
      if (s.phase === 'calm') return t('Done. Look at the sky', '', 1)
      if (s.phase === 'dark') {
        const far = inside ? 99 : hypot(p.x - generator.x, p.z - generator.z), hot = s.heat !== null
        return t(hot ? (s.heat < green[0] ? 'Wait, the plugs are heating' : 'Now! Start the engine') : inside ? 'Leave the station' : far < 3.6 ? (s.tap ? 'Heat the plugs' : 'Open the fuel tap') : 'Run to the diesel generator', hot ? round(s.heat) + '°' : round(s.dark) + ' s', hot ? s.heat / 112 : max(0, 1 - s.dark / 50), { low: hot && s.heat < green[0] })
      }
      if (s.phase === 'back') return t(inside ? 'Go to the screens' : 'Go back into the station')
      return t(run.level < enough ? 'Wait for 70%' : 'Save it now, before the lightning!', '+' + round(run.level * 100) + '%', run.level, { low: run.level < enough, note: `Field ${-round(14 + run.level * 20)} kV/m` })
    },
    // Where to go next. The rooms have their own coordinates.
    get goal() {
      const [x0, x1, z0] = plan.counting
      if (s.phase === 'balls') return { x: -7.5, z: -6.4, room: true }
      if (s.phase === 'centre' || s.phase === 'silent') return { x: (x0 + x1) / 2 + 0.6, z: z0 + 1, room: true }
      if (s.phase === 'repair') return box()
      if (s.phase === 'dark') return generator
      return s.phase === 'back' ? { x: 5.7, z: z0 + 0.7, room: true } : null
    },
    update(dt, p, driving, inside) {
      if (inside) rooms ??= indoors()
      still = max(0, still - dt)
      if (wait > 0 && (wait = max(0, wait - dt)) === 0) {
        if (s.phase === 'calm') lightsOut(p)
        else if (s.phase === 'tea') tea()
      }
      if (open) {
        const a = held('ArrowRight', 'KeyD') - held('ArrowLeft', 'KeyA'), b = held('ArrowDown', 'KeyS') - held('ArrowUp', 'KeyW')
        if (a || b) {
          mark = [max(sheet.x0, min(sheet.x1, mark[0] + a * dt * 55)), max(sheet.z0, min(sheet.z1, mark[1] + b * dt * 55))]
          paint()
        }
      }
      if (lamp.visible) lamp.scale.setScalar(s.phase === 'repair' ? 0.75 + 0.35 * abs(sin(performance.now() / 260)) : 1)
      const level = run.level, what = run.tick(dt)
      if (what === 'burnt') say('Too hot. Let it cool and heat it again.', 3)
      if (s.phase === 'burst') {
        graph.push(0.08 + level * 0.84 + Math.random() * 0.05)
        if (graph.length > 1200) graph = graph.filter((_, i) => i % 2)
        rooms.values = [graph, graph.map((v) => 0.9 - v * 0.7), graph.map((v, i) => 0.12 + v * 0.55 + 0.04 * sin(i))]
      }
      if (what === 'cut') {
        weather.strike(p, true)
        for (let i = 0; i < graph.length / 4; i++) graph.push(0.09)
        rooms.values = [graph]
        say('Cut off! The lightning took the field away. We only have the beginning.', 4)
        wait = 3
      } else if (s.phase === 'tea' && wait > 0 && graph.length) graph.push(0.09 + Math.random() * 0.02)
      if (smoke) {
        smoke = max(0, power && s.phase ? 1 : smoke - dt * 0.3)
        for (const m of puffs) {
          const a = (m.userData.age = (m.userData.age + dt * 0.34) % 1)
          m.visible = smoke > 0
          m.position.set(generator.pipe[0] + a * a * 1.7, generator.pipe[1] + a * 2.2, generator.pipe[2] + a * 0.7)
          m.scale.setScalar(0.3 + a * 1.9)
          m.material.opacity = sin(a * PI) ** 0.7 * 0.6 * smoke
        }
      }
      if (seated) {
        seated += dt
        player.move(dt, 0)
        sit(player, max(0, sin(seated * 1.1)) ** 6)
        player.obj.position.y = -0.36
        if (s.phase === 'tea' && seated > 6.5) {
          s.phase = 'result'
          finish()
        }
        if (seated > 3 && seated - dt <= 3) mealSound('sip')
      }
    },
    view(dt) {
      if (s.phase === 'burst' || (s.phase === 'tea' && !seated)) {
        const k = camera.aspect < 0.8 ? 1.75 : 1
        camera.position.set(5.72, 1.32 + 0.1 * k, O - 11 + 1.42 * k)
        camera.lookAt(5.68, 1.1, O - 11)
        camera.fov = damp(camera.fov, 50, 6, dt)
      } else if (seated) {
        camera.position.set(-8.2 + 0.3 * sin(seated * 0.2), 1.72, O + plan.rest[3] - 3.3)
        camera.lookAt(-8.6, 1.02, O + plan.rest[3] - 0.4)
        camera.fov = damp(camera.fov, camera.aspect < 0.8 ? 66 : 50, 6, dt)
      } else return false
      camera.updateProjectionMatrix()
      return true
    },
    stand() {
      if (!seated) return null
      seated = 0
      player.obj.position.y = 0
      place(-5.6, -5.2, -PI * 0.75)
      return { x: -7.2, z: O - 3.75, yaw: 0 }
    },
    again() {
      start()
    },
    stop() {
      this.stand()
      if (open) away()
      if (s.phase === 'burst' || s.phase === 'tea') player.group.visible = true
      still = wait = 0
      power = true
      rooms?.power(true)
      if (rooms) rooms.values = null
      if (ashot && s.phase) place(-5.6, -5.2, -PI * 0.75)
      if (s.phase === 'result') weather.target = 0
      else weather.clear()
      weather.hold = false
      lamp.visible = false
      run.stop()
    },
  }
}

// "While the khash is hot": order at the restaurant, bring a photo from the edge of
// the crater, and be back at the table before the bowl goes cold.
import * as T from 'three'
import { damp, renderer } from './engine.js'
import { chime, mealSound, shutter } from './sound.js'
import { khashRun, jelly, steps, table } from './khashRun.js'
import { followLine } from './followLine.js'

const { PI, hypot, sin, cos, atan2, exp, min, max } = Math

function dishes(ground, scene) {
  const { x, z, u, n } = table, top = ground.height(x, z) + 0.75, g = new T.Group()
  const at = (i, j, y = 0) => [x + u[0] * i + n[0] * j, top + y, z + u[1] * i + n[1] * j]
  const mat = (color, more) => new T.MeshLambertMaterial({ color, ...more })
  const put = (geometry, m, i, j, y = 0) => {
    const o = new T.Mesh(geometry, m)
    o.position.set(...at(i, j, y))
    o.castShadow = o.receiveShadow = true
    g.add(o)
    return o
  }
  const clay = mat(0xa35f3a, { side: T.DoubleSide }), bowl = new T.LatheGeometry([[0.07, 0], [0.13, 0.03], [0.155, 0.09], [0.15, 0.1], [0.135, 0.09]].map((p) => new T.Vector2(...p)), 28)
  const broth = mat(0xd9c69a), crumbs = [], garlic = []
  const seats = [[0.3, 0.27], [0.3, -0.27]]
  const grain = new T.DodecahedronGeometry(0.017, 0), flake = new T.BoxGeometry(0.035, 0.006, 0.028)
  for (const [i, j] of seats) {
    put(bowl, clay, i, j)
    put(new T.CylinderGeometry(0.138, 0.13, 0.01, 28), broth, i, j, 0.076)
    for (let k = 0; k < 16; k++) {
      const r = 0.11 * Math.sqrt((k + 0.5) / 16), a = k * 2.4
      const c = put(flake, mat(k % 3 ? 0xe8cf9c : 0xc99a5e), i + r * cos(a), j + r * sin(a), 0.085)
      c.rotation.set(0.3 * sin(k * 5), k, 0.3 * cos(k * 3))
      crumbs.push(c)
      if (k < 8) garlic.push(put(grain, mat(0xfaf6e6), i + r * cos(a + 1), j + r * sin(a + 1), 0.09))
    }
  }
  // Between them: garlic, radish, herbs, salt and two kinds of lavash.
  const plate = new T.CylinderGeometry(0.1, 0.07, 0.018, 24), white = mat(0xf3efe6)
  for (const [i, color, kind] of [[0.62, 0xfaf6e6, 'g'], [0.02, 0xc4314a, 'r'], [-0.3, 0x3f7a35, 'h']]) {
    put(plate, white, i, 0, 0.009)
    for (let k = 0; k < 11; k++) {
      const r = 0.07 * Math.sqrt(k / 11), a = k * 2.4
      const o = put(kind === 'h' ? new T.CapsuleGeometry(0.007, 0.1, 3, 6) : new T.SphereGeometry(kind === 'r' ? 0.021 : 0.014, 10, 8), mat(color), i + r * cos(a), r * sin(a), 0.03 + (k % 3) * 0.008)
      if (kind === 'h') o.rotation.set(PI / 2, k * 0.3, a * 0.2)
    }
  }
  put(new T.CylinderGeometry(0.03, 0.035, 0.045, 14), white, 0.8, 0.1, 0.022)
  for (let k = 0; k < 7; k++) {
    const o = put(new T.BoxGeometry(0.3, 0.006, 0.2), mat(k % 2 ? 0xe6cf9f : 0xd9bb82), 0.98, -0.12, 0.004 + k * 0.007)
    o.rotation.y = 0.24 * sin(k * 7)
  }
  // Steam, as long as it is hot.
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const p = c.getContext('2d'), fade = p.createRadialGradient(32, 32, 0, 32, 32, 32)
  fade.addColorStop(0, '#ffffff70')
  fade.addColorStop(1, '#ffffff00')
  p.fillStyle = fade
  p.fillRect(0, 0, 64, 64)
  const map = new T.CanvasTexture(c), steam = []
  for (let k = 0; k < 10; k++) {
    const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false }))
    s.userData = { seat: seats[k % 2], age: k / 10 }
    g.add(s)
    steam.push(s)
  }
  scene.add(g)
  return {
    at, top,
    show(step, degrees, dt) {
      for (const o of crumbs) o.visible = step > 0
      for (const o of garlic) o.visible = step > 1
      for (const s of steam) {
        const { seat } = s.userData, a = (s.userData.age = (s.userData.age + dt * 0.42) % 1)
        s.position.set(...at(seat[0] + 0.05 * sin(a * 6 + seat[1] * 9), seat[1], 0.1 + a * 0.42))
        s.scale.setScalar(0.09 + a * 0.2)
        s.material.opacity = sin(a * PI) * max(0, min(1, (degrees - 38) / 40)) * 0.75
      }
    },
    visible(on) {
      g.visible = on
    },
  }
}

// The hero sits down: legs over the bench, one hand for the spoon.
export function sit(player, lift) {
  const { bones, obj } = player
  for (const l of [10, 13]) {
    bones[l].rotation.set(-1.5, 0, l === 10 ? 0.07 : -0.07)
    bones[l + 1].rotation.x = 1.46
    bones[l + 2].rotation.x = 0.04
  }
  bones[1].rotation.x = 0.13
  bones[3].rotation.x = 0.1 + lift * 0.12
  bones[4].rotation.set(-0.42, 0, -0.05)
  bones[5].rotation.set(-0.86, 0, 0)
  bones[7].rotation.set(-0.42 - lift * 0.5, 0, 0.05 + lift * 0.12)
  bones[8].rotation.set(-0.86 - lift * 1.05, 0, lift * 0.35)
  obj.position.y = -0.4
  player.shoot(0, 0)
}

export function aragatsKhash({ world, people, player, camera, say, speak, card, record, begun }) {
  const { ground, scene } = world, { top } = ground, run = khashRun(), { s } = run
  const food = dishes(ground, scene), { guide, cook } = people
  food.visible(false)
  const summit = { pos: guide.body.pos.clone(), pose: guide.pose, home: guide.home }
  const spot = { x: top.x + 0.7, z: top.z - 7.4 }
  let shot = 0, picture = null, lift = 0, seated = 0, answer = 0
  const byTable = (p) => hypot(p.x - table.x, p.z - table.z) < 7
  const face = (from, to) => atan2(to.x - from.x, to.z - from.z)
  function guideTo(place) {
    guide.body.pos.copy(place.pos)
    guide.pose = place.pose
    guide.home = guide.body.group.rotation.y = place.home
  }
  // Mushegh comes down with friends while you drive, and keeps you a seat.
  function atTable() {
    const [x, , z] = food.at(0.3, -0.78)
    guideTo({ pos: new T.Vector3(x, ground.height(x, z) - 0.1, z), pose: 'sit', home: atan2(table.n[0], table.n[1]) })
  }
  function order() {
    begun('aragats')
    run.order()
    picture = null
    food.visible(false)
    guideTo(summit)
    say('90° in the bowl. Bring a photo from the crater before it cools.', 6)
    chime()
  }
  function photograph() {
    shot = 0.001
    player.pos.set(spot.x, ground.height(spot.x, spot.z), spot.z)
    player.group.rotation.y = 0
    speak(guide, ['Ժպտա՛։ Մեկ, երկու…', 'Smile! One, two…'], 3)
  }
  function takeSeat() {
    run.sit()
    atTable()
    seated = 0.001
    food.visible(true)
    const [x, , z] = food.at(0.3, 0.78)
    player.pos.set(x, ground.height(x, z), z)
    player.group.rotation.y = atan2(-table.n[0], -table.n[1])
    mealSound('plate')
    speak(guide, run.degrees >= 60 ? ['Տաք է դեռ։ Նստի՛ր։', 'Still hot. Sit down!'] : run.degrees >= jelly ? ['Մի քիչ սառել է, ոչինչ։', 'It has cooled a little. Never mind.'] : ['Սա արդեն դոնդող է։', 'That is jelly by now.'], 4)
  }
  function finish() {
    const { photo, hot, clean } = s.stars, total = max(1, run.total)
    record('aragats', total)
    chime(true)
    const minutes = Math.floor(s.time / 60) + ':' + String(Math.floor(s.time % 60)).padStart(2, '0')
    const row = (ok, text) => `<li class="${ok ? 'yes' : ''}">${ok ? '★' : '☆'} ${text}</li>`
    card(`<article class="atlas result"><div><small>ԽԱՇ &nbsp; / &nbsp; ԱՐԱԳԱԾ</small><h1>While the khash is hot</h1></div>
      ${picture ? `<img src="${picture}" alt="You at the crater of Aragats">` : ''}
      <ul>${row(photo, 'A photo from the crater')}${row(hot, `Back in ${minutes}, the khash at ${Math.round(run.degrees)}°`)}${row(clean, clean ? 'Not a dent in the car' : s.dents + (s.dents === 1 ? ' dent' : ' dents') + ' in the car')}</ul>
      <div class="actions"><button class="primary" data-key="Stay">Stay on Aragats</button><button data-key="Again">Once more</button><button data-key="Leave">Back to Yerevan</button></div></article>`, followLine('mission'))
  }
  const { pos } = guide.body
  return {
    id: 'aragats', run,
    get active() {
      return !!s.phase
    },
    // Nobody walks while the picture is taken or the bowl is on the table.
    get frozen() {
      return shot > 0 || seated > 0
    },
    get climbing() {
      return run.running
    },
    prompt(p, driving) {
      if (shot) return null
      if (seated) return s.phase === 'table' && answer <= 0 ? steps[s.step][0] : null
      if (driving) return null
      if (!s.phase && hypot(p.x - cook.body.pos.x, p.z - cook.body.pos.z) < 3.4) return 'Order khash'
      if (s.phase === 'up' && hypot(p.x - pos.x, p.z - pos.z) < 5) return 'Give Mushegh your phone'
      if (s.phase === 'back' && byTable(p)) return 'Sit down to eat'
      return null
    },
    press(p, driving) {
      const text = this.prompt(p, driving)
      if (!text) return shot > 0 || seated > 0
      if (seated) {
        const [, line] = run.eat()
        speak(guide, ['', line], 2.8)
        mealSound(s.step > 3 ? 'sip' : 'plate')
        lift = s.step > 3 ? 1.5 : 0.6
        answer = 1.5
      } else if (!s.phase) order()
      else if (s.phase === 'up') photograph()
      else takeSeat()
      return true
    },
    crash: (speed) => run.crash(speed),
    // What the card in the corner says.
    task(p) {
      if (!run.running) return null
      return {
        title: 'While the khash is hot',
        goal: s.phase === 'up' ? 'Climb to the crater. Mushegh takes the photo.' : byTable(p) ? 'Sit down at the table' : 'Back to the restaurant by the lake',
        value: Math.round(run.degrees) + '°',
        note: s.dents ? s.dents + (s.dents === 1 ? ' dent' : ' dents') : '',
        low: run.degrees < 64,
        share: (run.degrees - jelly) / (90 - jelly),
      }
    },
    get goal() {
      return s.phase === 'back' ? table : s.phase === 'up' ? pos : null
    },
    update(dt, p) {
      run.tick(dt)
      answer -= dt
      lift = max(0, lift - dt)
      if (s.phase === 'back' && pos.y > 300 && hypot(p.x - pos.x, p.z - pos.z) > 260) atTable()
      if (seated) {
        seated += dt
        food.show(s.step, run.degrees, dt)
        player.move(dt, 0)
        sit(player, sin(PI * min(1, lift)))
        if (s.phase === 'done' && answer <= -1.4) {
          s.phase = 'result'
          finish()
        }
      }
      if (shot) {
        const before = shot
        shot += dt
        player.group.rotation.y = 0.12
        player.move(dt, 0, 0, shot > 0.8)
        if (before < 2.6 && shot >= 2.6) {
          shutter()
          run.snap()
        }
        if (shot > 4.4) {
          shot = 0
          say('Now down again. The bowl does not wait.', 5)
          speak(guide, ['Տեղ պահիր ինձ։', 'Keep me a seat. I am coming down too.'], 4)
        }
      }
    },
    // The picture itself, right after it has been drawn.
    drawn() {
      if (!shot || shot < 2.6 || picture) return
      const c = document.createElement('canvas'), source = renderer.domElement, k = min(source.width / 16, source.height / 9)
      c.width = 960
      c.height = 540
      c.getContext('2d').drawImage(source, (source.width - k * 16) / 2, (source.height - k * 9) / 2, k * 16, k * 9, 0, 0, 960, 540)
      picture = c.toDataURL('image/jpeg', 0.86)
    },
    // The camera for the photo and for the table.
    view(dt) {
      if (shot) {
        const x = pos.x - 0.35, z = pos.z - 0.9
        guide.body.group.visible = false
        camera.position.set(x, ground.height(x, z) + 1.62, z)
        camera.lookAt(spot.x + 0.9, ground.height(spot.x, spot.z) + 1.42, spot.z)
        camera.fov = 44
      } else if (seated) {
        const a = 0.22 * sin(seated * 0.16), i = -1.55, j = 0.75 + a
        const [x, y, z] = food.at(i, j, 0.72), [u, v, w] = food.at(0.42, 0.02, 0.17)
        camera.position.set(x, y, z)
        camera.lookAt(u, v, w)
        camera.fov = damp(camera.fov, 46, 5, dt)
      } else return false
      camera.updateProjectionMatrix()
      return true
    },
    flash: () => (shot >= 2.6 ? max(0, 1 - (shot - 2.6) / 0.45) : 0),
    stand() {
      if (!seated) return null
      seated = 0
      player.obj.position.y = 0
      const [x, , z] = food.at(-2.2, 1.7)
      run.stop()
      return { x, z, yaw: atan2(table.x - x, z - table.z) }
    },
    again: order,
    stop() {
      this.stand()
      shot = 0
      run.stop()
      food.visible(false)
      guideTo(summit)
    },
  }
}

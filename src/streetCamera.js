import * as T from 'three'
import { portraitCast, portraitSeconds, positionInLine, portraitFace } from './photoLine.js'
import { dressed, skirt } from './dvinGuests.js'
import { fitPhotographer } from './photographer.js'
import { arrival, faces } from './engine.js'
import { ground } from './terrain.js'
import { resident } from './residents.js'
import { blob } from './actors.js'
import { say } from './hud.js'
import { arm } from './diners.js'
import { shutter } from './sound.js'
import './streetCamera.css'

const supplied = import.meta.env.ARTIST_PORTRAIT
const file = (name) => window.bundleFiles?.['textures/' + name] || './textures/' + name
const gallery = [
  [0, 'At the stall', 'Armenak Margarian', 'Vernissage_Armenia.jpg'],
  [12, 'Rain on Saryan', 'Bogossi Production', 'Rain_Never_Disturbs_Yerevan_Wine_Days.jpg'],
  [13, 'One more song', 'Wiquijote', 'Musica_tradicional_armenia_en_Yerevan.JPG'],
  [10, 'Join the circle', 'Bogossi Production', 'Roundelay_on_Saryan_Street_on_Yerevan_Wine_Days.jpg'],
  [11, 'Wine Days, between showers', 'Bogossi Production', 'Good_Mood_on_Yerevan_Wine_Days.jpg'],
  [5, 'The last dance', 'Bogossi Production', 'Yerevan_Wine_Days_Visitors.jpg'],
]
const question = 'You look great. What are you wearing?'
export const sessions = [
  // X, Z, direction from camera to model, offset, location
  [-25.69, 346.16, 0.08, 0, 'Northern Avenue'],
  [-185.7, 272.98, -2.32, 3.25, 'Afrolab · Pushkin'],
  [62.89, 500.48, -2.33, -3.45, 'Dolmama · Pushkin'],
  [-291.83, 173.4, -2.33, 3.35, 'Pushkin 48'],
  [-287.15, 800.28, -2.63, 0, 'Marriott terrace'],
].map(([x, z, yaw, shift, label], i) => ({
  x: x - 6000 + Math.sin(yaw) * shift,
  z: z + 3000 + Math.cos(yaw) * shift,
  yaw,
  label,
  i,
}))

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
function build(s, scene) {
  const group = new T.Group()
  scene.add(group)
  const { i, yaw } = s
  const u = Math.sin(yaw),
    v = Math.cos(yaw)
  function person(model, tile, color, n) {
    const r = resident(0, blob, model, { parent: group, serial: 31 + i + n, shirt: color, tile }, i !== 0 || n > 1)
    r.pos.set(s.x + n * u, 0, s.z + n * v)
    return { r, right: arm(r.bones, model, 'R'), left: arm(r.bones, model, 'L') }
  }
  const shooter = person(i ? 6 : 8, i ? 15 : 14, i ? 0x282633 : 0x20527a, 0)
  const line = i
    ? null
    : portraitCast.map(({ model, face, color }, index) => {
        const guest = person(model, face, color, index + 1)
        guest.state = {}
        return guest
      })
  const bloggers = [
    [5, 3, 0xb92250],
    [2, 1, 0x286980],
    [7, 5, 0xfaad24],
    [5, 6, 0x313148],
  ]
  const subject = line ? line[0] : person(...bloggers[i - 1], 1)
  let drape
  if (line) {
    fitPhotographer(shooter.r, supplied ? file('street-artist.jpg') : null, (use) => arrival(faces[8], use))
    dressed(subject.r, 'dance')(true)
    drape = skirt(subject.r, portraitCast[0].color, true)
    // A fitted sash sits over the junction of the scanned top and the
    // animated skirt. Keep it in the same local frame as the waist.
    const sash = new T.Mesh(
      new T.CylinderGeometry(0.182, 0.204, 0.064, 32, 1, true),
      new T.MeshStandardMaterial({ color: 0x481326, roughness: 0.56 }),
    )
    sash.position.set(0, 0.106, -0.021)
    sash.scale.z = 0.906
    subject.r.root.add(sash)
    const buckle = new T.Mesh(
      new T.TorusGeometry(0.026, 0.005, 6, 20),
      new T.MeshStandardMaterial({ color: 0xf0ba62, metalness: 0.39, roughness: 0.28 }),
    )
    buckle.scale.x = 1.38
    buckle.position.set(0, 0.105, 0.162)
    subject.r.root.add(buckle)
    dressed(line[2].r, 'blouse')(true)
  }
  const gadget = new T.Group()
  gadget.userData.moves = true
  shooter.r.bones.Chest.add(gadget)
  function prop(parent, geo, color, x, y, z, glow = false) {
    const obj = new T.Mesh(
      geo,
      glow ? new T.MeshBasicMaterial({ color }) : new T.MeshStandardMaterial({ color, roughness: 0.49 }),
    )
    obj.position.set(x, y, z)
    parent.add(obj)
    return obj
  }
  const box = (p, w, h, d, c, x, y, z, l) => prop(p, new T.BoxGeometry(w, h, d), c, x, y, z, l)
  const ink = 0x151621
  if (!i) {
    box(gadget, 0.16, 0.105, 0.082, ink, 0, 0, 0)
    box(gadget, 0.066, 0.028, 0.063, 0x47464b, 0, 0.057, 0)
    for (const [z, r, c] of [
      [0.045, 0.05, ink],
      [0.093, 0.046, 0x333139],
      [0.115, 0.042, ink],
      [0.12, 0.031, 0x295366],
    ]) {
      prop(gadget, new T.CylinderGeometry(r, r, 0.04, 21), c, 0, 0, z).rotation.x = Math.PI / 2
    }
  } else {
    box(gadget, 0.085, 0.159, 0.016, 0x242431, 0, 0, 0)
    box(gadget, 0.073, 0.14, 0.017, 0xb0d8ea, 0, 0, -0.002, true)
    for (let j = 0; j < 3; j++)
      prop(
        gadget,
        new T.SphereGeometry(0.008, 8, 6),
        0x777783,
        0.027 - 0.018 * (j % 2),
        0.064 - 0.02 * Math.floor(j / 2),
        0.009,
      )
    const rim = new T.Group()
    rim.userData.moves = true
    group.add(rim)
    rim.position.set(s.x + 0.34 * v, ground(s.x, s.z), s.z - 0.34 * u)
    rim.rotation.y = yaw
    prop(rim, new T.TorusGeometry(0.167, 0.012, 6, 38), 0xffefd6, 0, 1.44, 0, true)
    box(rim, 0.023, 1.26, 0.023, ink, 0, 0.63, 0)
    for (const sign of [-1, 1]) box(rim, 0.02, 0.42, 0.02, ink, sign * 0.121, 0.161, 0).rotation.z = sign * 0.65
  }
  const flash = prop(gadget, new T.SphereGeometry(0.074, 12, 9), 0xfff9db, 0, 0.115, 0.029, true)
  flash.visible = false
  let elapsed = 0,
    drapedAt = -1,
    lastShot = -1,
    asked = false,
    questionLeft = 0,
    gesture = 0,
    lastShift = -2.97,
    facing
  function pose(person, x, z, rot, dt, speed) {
    const { r } = person
    r.pos.set(x, ground(x, z), z)
    r.group.rotation.y = rot
    r.move(dt, speed)
  }
  function takeTurns(dt) {
    const localTime = elapsed % portraitSeconds
    const ready = T.MathUtils.smoothstep(localTime, 1, 3.9) * (1 - T.MathUtils.smoothstep(localTime, 5.4, 6.1))
    for (let index = 0; index < line.length; index++) {
      const guest = line[index]
      const next = positionInLine(index, elapsed, guest.state)
      const { x, z, speed, waiting } = next
      const glance = Math.sin(1.21 * elapsed + 3.47 * index)
      const hold = next.pose
      const { bones, expression } = guest.r
      pose(guest, s.x + u * z + v * x, s.z + v * z - u * x, yaw + next.yaw, dt, speed)
      // Weight on one foot, shoulders turned, eyes still on the lens.
      bones.Spine.rotation.z += hold * portraitCast[index].pose * 0.123
      bones.Chest.rotation.y -= hold * portraitCast[index].pose * 0.29
      const lock = ready * hold
      bones.Head.rotation.y = (1 - lock) * bones.Head.rotation.y
        - 0.71 * hold * portraitCast[index].pose + 0.23 * waiting * glance
      bones.Head.rotation.z += 0.054 * hold + 0.033 * waiting * glance
      portraitFace(expression, localTime, hold, ready)
      bones.Head.rotation.x += 0.043 * ready * hold
      bones.Spine.rotation.y += 0.053 * waiting * glance
      if (index === 1 && hold > 0)
        guest.left(0.252 - 0.066 * hold * ready, 0.012 + 0.12 * hold * ready, 0.063 + 0.03 * hold * ready, hold)
      if (index === 3) {
        bones.Chest.rotation.z -= 0.044 * hold
        bones.Head.rotation.y += 0.104 * waiting * glance
      }
      if (index === 0) {
        const step = Math.sin(bones.UpperLeg_R.rotation.x)
        // The pleats are the only cloth simulation here. Keep them still
        // while the party waits for the player to enter the portrait area.
        if (drapedAt !== elapsed) {
          drape(elapsed, step, 0)
          drapedAt = elapsed
        }
        if (hold > 0) {
          const hand = hold * (0.65 + 0.35 * ready)
          guest.right(-0.252 + 0.062 * hand, 0.004 + 0.157 * hand, 0.055 + 0.052 * hand, hold)
        }
      }
    }
  }
  return {
    group,
    shooter,
    subject,
    people: [shooter, ...(line || [subject])],
    reset() {
      elapsed = 0
      lastShot = -1
      asked = false
      lastShift = -2.97
      facing = undefined
      gesture = questionLeft = 0
    },
    tick(p, dt, t, canTalk, clear) {
      // Start the first portrait when the player approaches, independently
      // of how long they have spent in the city.
      if (line && (elapsed > 0 || dist(p, s) < 12)) elapsed += Math.min(dt, 0.12)
      const clock = line ? elapsed % portraitSeconds : (t + i * 2.12) % 10
      const phase = T.MathUtils.smoothstep(clock, 1, 3.6) * (1 - T.MathUtils.smoothstep(clock, 7.5, 9.6))
      const lift = i
        ? 0.8
        : T.MathUtils.smoothstep(clock, 3.6, 4.42) * (1 - T.MathUtils.smoothstep(clock, 6.44, 7.2))
      const shift = i ? -1.16 : -2.97 + phase * 2
      pose(
        shooter,
        s.x + u * shift,
        s.z + v * shift,
        yaw,
        dt,
        // Step back on the same line while keeping the lens on the sitter.
        line && dt > 0 ? (shift - lastShift) / dt : 0,
      )
      lastShift = shift
      // Bring the viewfinder to the right eye. The supporting hand
      // follows the lens while the shutter hand stays on the grip.
      const y = 0.278 + (i ? 0.319 : 0.477) * lift,
        z = 0.292 - (i ? 0.117 : 0.156) * lift
      const gripX = i ? 0 : -0.033 * lift
      gadget.position.set(gripX, y - 0.35, z + 0.024)
      shooter.left(
        gripX + 0.078 - (i ? 0 : 0.032 * lift),
        y - (i ? 0 : 0.038 * lift),
        z + (i ? 0 : 0.082 * lift),
      )
      shooter.right(gripX - 0.079, y - 0.028 + (i ? 0 : 0.039 * lift), z + 0.023)
      const head = shooter.r.bones.Head
      head.rotation.x = (i ? 0.22 : 0.026) * (1 - lift)
      head.rotation.y *= 1 - lift
      head.rotation.z *= 1 - lift
      if (line) {
        const shot = Math.floor(elapsed / portraitSeconds)
        flash.visible = clock >= 5 && clock < 5.14
        if (flash.visible && lastShot !== shot) {
          lastShot = shot
          if (dist(p, s) < 10) shutter()
        }
        takeTurns(dt)
        return
      }
      const home = { x: s.x + 1.25 * u, z: s.z + 1.25 * v }
      const model = subject.r
      const d = dist(home, p)
      const interview = canTalk && d < 6.2 && d > 0
      let x = home.x,
        z0 = home.z
      if (interview) {
        const r = Math.min(4.8, Math.max(0, d - 1.48)) / d
        for (let k = 1; k <= 8; k++) {
          const xx = home.x + ((p.x - home.x) * r * k) / 8,
            zz = home.z + ((p.z - home.z) * r * k) / 8
          if (!clear(xx, zz)) break
          x = xx
          z0 = zz
        }
      }
      const dx = x - model.pos.x,
        dz = z0 - model.pos.z,
        gap = Math.hypot(dx, dz),
        moving = gap > 0.055
      const step = moving ? Math.min(1, (dt * 1.58) / gap) : 1
      const turn = moving
        ? Math.atan2(dx, dz)
        : interview
          ? Math.atan2(p.x - model.pos.x, p.z - model.pos.z)
          : yaw + Math.PI + 0.42 * Math.sin(2.27 * t)
      const targetX = model.pos.x + step * dx
      const targetZ = model.pos.z + step * dz
      const chatting = interview && Math.hypot(targetX - p.x, targetZ - p.z) < 2.36
      if (chatting && !asked) {
        asked = true
        questionLeft = 4.5
        say('Street style', question, questionLeft)
      }
      if (d > 10) asked = false
      if (!chatting) questionLeft = 0
      model.group.userData.talking = questionLeft > 0
      questionLeft = Math.max(0, questionLeft - dt)
      facing ??= turn
      const delta = turn - facing
      facing += Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-10 * dt))
      pose(subject, targetX, targetZ, facing, dt, moving && dt > 0 ? gap * step / dt : 0)
      gesture = T.MathUtils.damp(gesture, moving ? 0 : 1, 9, dt)
      model.bones.Head.rotation.z += gesture * 0.071 * Math.sin(2 * t)
      model.bones.Spine.rotation.y += gesture * 0.134 * Math.sin(2.67 * t)
      if (model.canLift && gesture > 0.001) {
        subject.right(-0.22, 0.192, 0.117, gesture)
        subject.left(chatting ? 0.14 : 0.401, 0.32 + 0.068 * Math.sin(t * 2), chatting ? 0.352 : 0.206, gesture)
      }
    },
  }
}

export function streetCameras(scene, streets) {
  let nearby
  return {
    lookout: { x: sessions[0].x + 2.35, z: sessions[0].z - 1.9, yaw: -2.12, pitch: -0.087, visit: true },
    tick(p, dt, t, canTalk) {
      nearby = null
      for (const s of sessions) {
        const near = dist(p, s) < (s.i ? 37 : 25)
        if (!near) {
          if (s.cast?.group.visible) {
            s.cast.group.visible = false
            s.cast.reset()
          }
          continue
        }
        const cast = (s.cast ??= build(s, scene))
        cast.group.visible = true
        cast.tick(p, dt, t, canTalk, (x, z) => !streets.contact(x, z, 0.32, p.y) && !streets.solid(x, z, p.y))
        if (!canTalk) continue
        const who = s.i ? cast.subject : cast.shooter
        if (dist(p, who.r.pos) < (s.i ? 2.6 : 3.18)) nearby = s
      }
    },
    avoidCamera(p, camera) {
      const dx = camera.position.x - p.x,
        dz = camera.position.z - p.z
      const len = dx * dx + dz * dz
      for (const s of sessions) {
        if (!s.cast?.group.visible) continue
        for (const { r } of s.cast.people) {
          const x = r.pos.x - p.x,
            z = r.pos.z - p.z
          const k = (x * dx + z * dz) / Math.max(0.001, len)
          r.group.visible = !(k > 0.025 && k < 1.22 && (x - k * dx) ** 2 + (z - k * dz) ** 2 < 0.205)
        }
      }
    },
    get label() {
      return !nearby ? '' : nearby.i ? 'Answer the street-style blogger' : 'Talk to Pavel · Street photographer'
    },
    open(done) {
      const s = nearby
      const root = document.createElement('section')
      root.id = 'streetTalk'
      root.setAttribute('role', 'dialog')
      document.body.append(root)
      const card = document.createElement('article')
      root.append(card)
      let page = 0
      function leave() {
        root.remove()
        done()
      }
      const btn = (name, f) => {
        const b = document.createElement('button')
        b.textContent = name
        b.onclick = f
        card.append(b)
        return b
      }
      function show() {
        const [id, title, credit, name] = gallery[page]
        card.innerHTML =
          '<small>PAVEL　 ·　 NORTHERN AVENUE　 ·　 ' +
          (page + 1) +
          ' / ' +
          gallery.length +
          '</small><h2>“Come see my Yerevan.”</h2>'
        if (supplied) {
          const artist = document.createElement('img')
          artist.className = 'artist'
          artist.src = file('street-artist.jpg')
          artist.alt = 'Pavel, the street photographer'
          card.prepend(artist)
        }
        const shot = document.createElement('img')
        shot.src = file('street-photo-' + id + '.jpg')
        shot.alt = title
        shot.className = 'print'
        card.append(shot)
        const legend = document.createElement('p')
        legend.innerHTML =
          '<b>' +
          title +
          '</b> · <a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:' +
          encodeURIComponent(name) +
          '">' +
          credit +
          '</a> · ' +
          (id === 13
            ? 'Public domain'
            : '<a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>')
        card.append(legend)
        btn('←', () => turn(-1))
        btn('Next →', () => turn(1))
        btn('Esc　Back to the avenue', leave)
      }
      const turn = (n) => {
        page = (page + n + gallery.length) % gallery.length
        show()
      }
      function answer(i) {
        leave()
        say(
          'Street style',
          [
            '“The jacket goes hard. Your grandma’s going to want one.”',
            '“Vernissage? Send me the stall number!”',
            '“Your cousin’s? Tag them before they see this.”',
          ][i],
          4,
        )
      }
      if (!s.i) show()
      else {
        card.innerHTML =
          '<small>' + s.label.toUpperCase() + '　/　STREET STYLE</small><h2>' + question + '</h2>'
        ;['My Yerevan varsity jacket.', 'A Vernissage find.', 'I borrowed it from my cousin.'].forEach(
          (label, i) => btn(i + 1 + '　' + label, () => answer(i)),
        )
        btn('Esc　Maybe later', leave)
      }
      return {
        tick() {},
        press(k) {
          if (k === 'Escape') leave()
          else if (s.i) {
            if (/^Digit[123]$/.test(k)) answer(Number(k.at(-1)) - 1)
          } else if (k === 'ArrowLeft') turn(-1)
          else if (['ArrowRight', 'KeyE', 'Enter', 'Space'].includes(k)) turn(1)
        },
      }
    },
  }
}

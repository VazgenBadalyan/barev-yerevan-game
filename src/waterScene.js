import * as T from 'three'
import { palmOffset, replyPose } from './sleeves.js'
import { model, blaster, waterFX, pail } from './waterKit.js'
import { V, mesh, scene, flat, std, paint, PI, TAU, camera, clamp } from './engine.js'
import { lilit } from './fountainWelcome.js'
import { resident } from './residents.js'
import { blob } from './actors.js'
import { through, toBeSeen } from './seeThrough.js'
import { veil } from './veil.js'
import { balcony, range } from './vardavarPlan.js'

const palette = [0xff8325, 0xffc738, 0x16cfed, 0xf2553a, 0xffefbc, 0x0a9ac0]
function bunting() {
  return model((add) => {
    for (const k of [-1, 1]) {
      for (const z of [-13, 1]) {
        add(new T.CylinderGeometry(0.038, 0.059, 5.7, 8), 0x286673, 11.55 * k, 2.85, z)
        add(new T.CylinderGeometry(0.19, 0.36, 0.42, 10), 0x185165, 11.55 * k, 0.21, z)
        add(new T.SphereGeometry(0.102, 10, 6), 0xf9bd4d, k * 11.55, 5.762, z)
      }
      for (let j = 0; j < 24; j++) {
        const a = j / 24,
          b = (j + 1) / 24,
          h = (t) => 5.63 - 4.7 * t * (1 - t)
        const z = -13 + (a + b) * 7
        add(
          new T.BoxGeometry(0.018, 0.023, 0.59),
          0x27576a,
          11.55 * k,
          (h(a) + h(b)) * 0.5,
          z,
          -Math.atan2(h(b) - h(a), 0.59),
        )
        const geo = new T.BufferGeometry()
        geo.setAttribute(
          'position',
          new T.Float32BufferAttribute(
            [0, h(a), -0.273, 0, h(b), 0.273, 0.106 * k, h(a) - 0.76 + 0.12 * Math.sin(j * 13), 0.12],
            3,
          ),
        )
        geo.computeVertexNormals()
        add(geo, palette[j % 6], 11.55 * k, 0, z)
      }
    }
  })
}
function crew(root) {
  const colors = [0xff5b18, 0xf92d12, 0xffaf24, 0xf5672e, 0xdf4826, 0xffa63a, 0xec5334, 0xf27d27],
    styles = [lilit.style, 4, 6, 5, 3, 2, 4, 3, 2, 6, 5, 3, 5, 4, 6, 2, 5, 2, 3, 2, 6, 5],
    tiles = [1, 12, 15, 5, 8, 4, 13, 14, 6, 11, 2, 11, 7, 12, 15, 3, 0, 2, 14, 1, 8, 4]
  return styles.map((style, i) => {
    const outfit = i === 0 ? lilit : {
      serial: i,
      tile: tiles[i],
      bright: true,
      shirt: i === 21 ? 0x735286 : i < 11 ? colors[i % 8] : [0x35b8e4, 0x009b96, 0xf8e4b2][i % 3],
    }
    const body = resident(style, blob, style, outfit, true)
    body.bucketGrip = palmOffset(V(), style, i > 0 && i % 2 === 0 ? 'R' : 'L')
    root.add(body.group)
    if (i === 21) {
      body.group.scale.multiplyScalar(1.1)
      // Tatik has silver hair.
      body.group.traverse((o) => {
        if (o.material?.userData.silver) o.material.userData.silver.value = 1
      })
    }
    return body
  })
}
function circles(root) {
  const painter = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 2, 64, 64, 63)
    g.addColorStop(0, '#ffffff19')
    g.addColorStop(0.84, '#ffffff6b')
    g.addColorStop(0.9, '#ffffffff')
    g.addColorStop(0.96, '#ffffff00')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  const pair = () =>
    [0, 1].map((j) => {
      const ring = mesh(
        new T.PlaneGeometry(2, 2),
        flat(j ? 0xfff3b5 : 0xff4d10, {
          map: painter,
          toneMapped: false,
          transparent: true,
          depthWrite: false,
        }),
        0,
        0,
        0,
        false,
        root,
      )
      ring.rotation.x = -PI / 2
      return ring
    })
  const marks = [pair(), pair(), pair()]
  return (attacks) =>
    marks.forEach((pair, i) =>
      pair.forEach((m, j) => {
        const a = attacks[i]
        m.visible = !!a
        if (!a) return
        m.position.set(a.x, a.y + 0.066 + j * 0.012, a.z)
        m.material.opacity = j ? 0.82 : 0.98
        m.scale.setScalar(a.r * 1.11 * (j ? 1 - a.left / a.duration : 1))
      }),
    )
}
export function waterScene(player) {
  const root = new T.Group()
  root.name = 'Վարդավառ'
  scene.add(root)
  const cast = crew(root),
    effects = waterFX(root),
    mark = circles(root)
  const finish = std(0xffffff, { vertexColors: true, side: T.DoubleSide, roughness: 0.41 })
  const pails = [pail(0xff681e), pail(0xffb014), pail(0x12c9ee)]
  const buckets = cast.map((b, i) =>
    mesh(pails[i === 21 ? 1 : i < 11 ? i % 2 : 2], finish, 0, 0, 0, false, root),
  )
  const flags = mesh(bunting(), finish, 0, 0, 0, false, root)
  const gun = mesh(blaster(), finish, 0, 0, 0, false, root)
  const mine = mesh(pails[2], finish, 0, 0, 0, false, root)
  const hand = V(),
    other = V(),
    tip = V()
  let aimPoint = null,
    stream = 0,
    lift = 0
  // An establishing shot makes Tatik visible before the player needs to
  // dodge her. Pressing either action cuts straight back to the chase view.
  function courtyardIntro(game) {
    if (game.index !== 2 || game.phase !== 'ready' || game.clock >= 2.7) return
    const { clock, site } = game
    const p = site.world(-0.92 + clock * 0.426, -5.21)
    const t = clamp((clock - 1.74) / 0.96, 0, 1)
    const mix = t * t * (3 - 2 * t)
    const start = V(p.x, balcony.y + 0.99, p.z)
    const end = camera.position.clone(),
      rotation = camera.quaternion.clone()
    camera.position.copy(start)
    camera.lookAt(balcony.x, balcony.y + 1.17, balcony.z)
    camera.position.lerp(end, mix)
    camera.quaternion.slerp(rotation, mix)
    camera.updateMatrixWorld()
  }
  function hold(body, i, dt, a, p, wind, wet, grandma) {
    const { bones, group } = body
    group.position.set(a.x, a.y || 0, a.z)
    const facing = Math.atan2(p.x - a.x, p.z - a.z)
    const turn = facing - group.rotation.y
    group.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-12 * dt))
    const lean = ((a.vx || 0) * Math.cos(facing) - (a.vz || 0) * Math.sin(facing)) * 0.046
    body.move(dt, a.speed || 0)
    const side = i > 0 && i % 2 === 0 ? 'R' : 'L',
      sign = side === 'R' ? -1 : 1
    const upper = bones['UpperArm_' + side],
      lower = bones['LowerArm_' + side]
    upper.rotation.set(-0.16 - 1.13 * wind + 0.2 * wet, 0, sign * (0.105 + wind * 0.206))
    lower.rotation.set(-0.55 - 0.62 * wind, 0, 0)
    bones.Chest.rotation.z -= lean + sign * 0.14 * wet
    bones.Chest.rotation.y += sign * 0.24 * wind
    bones.Chest.rotation.x += 0.31 * wind - 0.24 * wet + (grandma ? 0.156 : 0)
    bones.Head.rotation.x += 0.23 * wet + (grandma ? 0.49 : 0)
    bones['UpperArm_' + (sign === 1 ? 'R' : 'L')].rotation.x -= wet * 1.77 + 0.49 * wind
    if (a.reply && a.dry > 1.7) replyPose(body, a.reply.mood, 3.5 - a.dry)
    const bucket = buckets[i]
    hand.copy(body.bucketGrip)
    lower.localToWorld(hand)
    bucket.position.copy(hand)
    bucket.position.y -= 0.012 * (grandma ? 1.77 : 1)
    bucket.rotation.set(wind * 2.16, group.rotation.y, 0.05 * Math.sin(i + dt), 'YXZ')
    bucket.scale.setScalar(grandma ? 1.77 : 1)
    // Whoever stands in the player is only half there, at once. In front of them it takes a while.
    const left = grandma ? 1 : Math.min(toBeSeen(group.position, player.pos, camera.position, veil.left(group)), range(a, player.pos) > 0.5 ? 1 : through * 0.99)
    if (!grandma) veil.expect(group)
    group.visible = veil.show(group, left, dt)
    bucket.visible = group.visible && veil.left(group) > 0.5
  }
  function reset(game) {
    root.visible = true
    effects.reset()
    lift = stream = 0
    flags.visible = game.index !== 2
    flags.position.set(game.site.origin.x, 0, game.site.origin.z)
    flags.rotation.y = -game.site.angle
    cast.forEach((b, i) => {
      b.group.visible = buckets[i].visible = false
    })
    mark([])
  }
  function update(game, dt, p, heading, events) {
    const { actors, clock, attacks } = game
    for (const a of actors) {
      const i = a.index
      let target = p,
        wind = a.throwing ? Math.sin(PI * Math.min(1, a.throwing / 1.17)) : 0
      if (!a.rival) {
        target = actors[i + (i % 2 ? 1 : -1)]
        const phase = (clock + i * 1.65) % 3.7
        wind = phase < 1.19 ? Math.sin((phase * PI) / 1.19) : 0
        if (phase >= 0.59 && phase < 0.59 + dt)
          effects.arc(buckets[i].position, V(target.x, 1.17, target.z), 0.86, 0.63, 1.41)
      }
      hold(cast[i], i, dt, a, target, wind, clamp((a.dry - 2.91) * 2, 0, 1), false)
    }
    const rain = attacks.find((a) => a.big)
    if (game.index === 2) {
      const raised = game.phase === 'ready' && clock < 2.7
      hold(
        cast[21],
        21,
        dt,
        balcony,
        p,
        rain
          ? Math.sin(PI * clamp((rain.duration - rain.left) / 1.44, 0, 1))
          : raised
            ? 0.38 + 0.12 * Math.sin(clock * 3)
            : 0.26,
        0,
        true,
      )
      if (raised) {
        cast[21].bones.UpperArm_R.rotation.x = -2.21
        cast[21].bones.LowerArm_R.rotation.set(-0.65, 0.17, 0.346 * Math.sin(clock * 12))
        cast[21].bones.Head.rotation.x = -0.052
        cast[21].group.userData.talking = true
      } else cast[21].group.userData.talking = false
      courtyardIntro(game)
    }
    for (const a of attacks) {
      const flight = a.big ? 1.34 : 0.54
      if (a.launched || a.left > flight) continue
      a.launched = true
      const src = buckets[a.big ? 21 : a.a.index].position
      effects.arc(src, V(a.x, a.y + 0.1, a.z), a.big ? 2.56 : 1.36, a.left, a.big ? 1.67 : 0.97)
    }
    mark(attacks)
    for (const e of events) {
      if (e.type === 'bucket') lift = 0.65
      if (e.type === 'shot') stream = 0.37
    }
    const shot = events.find((e) => e.type === 'shot')
    if (shot) aimPoint = shot.target ? shot.flight : shot.flight.miss
    if (stream && aimPoint) {
      const angle = Math.atan2(aimPoint.x - p.x, aimPoint.z - p.z) - player.group.rotation.y
      player.group.rotation.y += Math.atan2(Math.sin(angle), Math.cos(angle)) * (1 - Math.exp(-dt * 32))
    }
    const up = Math.sin((lift / 0.65) * PI)
    player.shoot(1, -0.36 + (0.32 * stream) / 0.37 + 0.97 * up - 0.35 * Math.sin((game.reload * PI) / 1.8))
    player.bones[6].getWorldPosition(hand)
    player.bones[9].getWorldPosition(other)
    hand.lerp(other, 0.5)
    gun.visible = !lift
    mine.visible = !!lift
    const prop = lift ? mine : gun
    prop.position.copy(hand)
    prop.rotation.set(lift ? 1.45 * up : 0.18 - (0.23 * stream) / 0.37, player.group.rotation.y, 0, 'YXZ')
    prop.translateZ(0.101)
    prop.translateY(lift ? 0.083 : 0.048)
    for (const e of events) {
      if (e.type === 'shot') {
        gun.localToWorld(tip.set(0, 0, 0.36))
        const aim = e.target
          ? V(e.flight.x, 1.26, e.flight.z)
          : (e.flight.miss ?? V(p.x + 13 * Math.sin(heading), 1.01, p.z - 13 * Math.cos(heading)))
        effects.arc(tip, aim, 1, e.flight.duration, e.flight.high)
      }
      if (e.type === 'bucket')
        for (const a of e.flights) effects.arc(hand, V(a.x, 1.16, a.z), 1.52, a.duration, a.high, 0.16)
    }
    stream = Math.max(0, stream - dt)
    lift = Math.max(0, lift - dt)
    effects.tick(dt)
  }
  return {
    reset,
    update,
    pause() {
      player.shoot(1, -0.36)
    },
    hide() {
      root.visible = false
    },
  }
}

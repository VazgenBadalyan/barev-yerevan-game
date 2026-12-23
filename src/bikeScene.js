import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { camera, scene, paint, mat, sunlight, V, PI } from './engine.js'
import { parliament } from './kozernPlan.js'
import { ground } from './terrain.js'
import { resident } from './residents.js'
import { arm } from './diners.js'
import { bikeLeg, crowdMoment, rideTime } from './bikePlan.js'

const { sin, cos } = Math
const steel = 0xa7b1b6,
  ink = 0x212127,
  lemon = 0xffbe28,
  paper = 0xfff1ce,
  red = 0xc54131
const solid = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.64 })
function group(parent) {
  const node = new T.Group()
  parent.add(node)
  return node
}
// Merge the frame, wheels, crank and cart as separate rigid parts.
function batch(parent, draw) {
  const parts = []
  function part(g, c, p) {
    g.translate(...p)
    const tint = new T.Color(c),
      colors = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) tint.toArray(colors, i)
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    parts.push(g)
  }
  const box = (c, p, w, h, d) => part(new T.BoxGeometry(w, h, d), c, p)
  const oval = (c, p, w, h, d) => part(new T.SphereGeometry(1, 18, 12).scale(w, h, d), c, p)
  const rod = (c, a, b, r, s = r) => {
    const v = V(...b).sub(V(...a)),
      len = v.length()
    const g = new T.CylinderGeometry(s, r, len, 10)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), v.normalize()))
    part(
      g,
      c,
      V(...a)
        .lerp(V(...b), 0.5)
        .toArray(),
    )
  }
  const ring = (c, p, r, d) => part(new T.TorusGeometry(r, d, 8, 44).rotateY(PI / 2), c, p)
  draw({ box, oval, rod, ring })
  const mesh = new T.Mesh(mergeGeometries(parts), solid)
  mesh.castShadow = mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}
function bicycle(parent) {
  const bike = group(parent)
  const hubs = [-0.39, 0.68]
  const wheels = hubs.map((z) => {
    const wheel = batch(bike, ({ rod, ring }) => {
      ring(ink, [0, 0, 0], 0.312, 0.024)
      ring(steel, [0, 0, 0], 0.285, 0.01)
      rod(steel, [-0.086, 0, 0], [0.086, 0, 0], 0.033)
      for (let i = 0; i < 18; i++) {
        const a = (i * PI) / 9
        rod(steel, [i % 2 ? 0.032 : -0.032, 0, 0], [0, 0.285 * cos(a), 0.285 * sin(a)], 0.0017)
      }
    })
    wheel.position.set(0, 0.336, z)
    return wheel
  })
  batch(bike, ({ rod, oval, ring }) => {
    const drive = [0, 0.368, 0.128],
      seat = [0, 0.753, 0.026],
      fork = [0, 0.847, 0.535]
    rod(lemon, drive, seat, 0.032)
    rod(lemon, seat, fork, 0.028)
    rod(lemon, drive, [0, 0.708, 0.576], 0.044)
    rod(ink, seat, [0, 0.838, 0], 0.022)
    oval(ink, [0, 0.83, 0.015], 0.096, 0.035, 0.128)
    rod(ink, [0, 0.713, 0.577], [0, 1.012, 0.489], 0.024)
    rod(steel, [0, 1.012, 0.489], [0, 1.043, 0.55], 0.019)
    rod(ink, [-0.265, 1.043, 0.55], [0.265, 1.043, 0.55], 0.013)
    ring(ink, [0.068, 0.368, 0.128], 0.089, 0.008)
    rod(ink, [0.069, 0.46, 0.128], [0.069, 0.374, -0.39], 0.006)
    rod(ink, [0.069, 0.28, 0.128], [0.069, 0.298, -0.39], 0.006)
    for (const s of [-1, 1]) {
      rod(ink, [s * 0.144, 1.043, 0.55], [s * 0.266, 1.043, 0.55], 0.022)
      const rear = [s * 0.063, 0.336, -0.39]
      rod(lemon, drive, rear, 0.015)
      rod(lemon, seat, rear, 0.014)
      rod(ink, [s * 0.06, 0.336, 0.68], [0, 0.739, 0.562], 0.018)
    }
  })
  const crank = batch(bike, ({ rod }) => {
    for (const s of [-1, 1]) rod(steel, [s * 0.072, 0, 0], [s * 0.072, s * 0.145, 0], 0.016)
  })
  crank.position.set(0, 0.368, 0.128)
  const pedals = [1, -1].map((s) => batch(bike, ({ box }) => box(ink, [s * 0.109, 0, 0], 0.1, 0.022, 0.087)))
  return {
    bike,
    spin(rider, distance) {
      const phase = distance / 0.336 / 2.63
      for (const w of wheels) w.rotation.x = distance / 0.336
      crank.rotation.x = phase
      for (const [i, s] of ['L', 'R'].entries()) {
        const leg = bikeLeg(phase + i * PI)
        pedals[i].position.set(0, leg.y, leg.z)
        if (!rider) continue
        rider.bones['UpperLeg_' + s].rotation.x = leg.upper
        rider.bones['LowerLeg_' + s].rotation.x = leg.lower
        rider.bones['Foot_' + s].rotation.x = leg.foot
      }
    },
  }
}
function shawarma(parent) {
  return batch(parent, ({ rod, oval }) => {
    rod(0xbeb7aa, [0, -0.122, 0], [0, -0.045, 0], 0.036, 0.045)
    rod(0xd99d55, [0, -0.052, 0], [0, 0.115, 0], 0.046, 0.054)
    rod(paper, [0, -0.106, 0], [0, 0.034, 0], 0.043, 0.049)
    for (let j = 0; j < 4; j++) rod(red, [0, -0.072 + 0.028 * j, 0], [0, -0.068 + 0.028 * j, 0], 0.05, 0.05)
    for (let j = 0; j < 19; j++) {
      const a = j * 2.39,
        r = 0.01 + (0.032 * (j % 4)) / 4
      oval(
        [0x843415, 0xe9bb6a, 0x54853b, red, paper][j % 5],
        [cos(a) * r, 0.113 + 0.012 * sin(j * 3), sin(a) * r],
        0.016,
        0.011,
        0.014,
      )
    }
  })
}
function stall(parent) {
  const cart = group(parent)
  batch(cart, ({ box, rod, ring, oval }) => {
    for (const s of [-1, 1]) {
      rod(ink, [s * 0.944, 0.28, 0], [s * 0.944, 2.31, 0], 0.033)
      ring(ink, [s * 0.91, 0.22, 0], 0.184, 0.034)
      ring(steel, [s * 0.91, 0.22, 0], 0.151, 0.019)
    }
    box(red, [0, 0.65, 0], 1.84, 0.75, 0.797)
    box(steel, [0, 1, 0], 2.11, 0.085, 0.94)
    box(ink, [-0.528, 1.492, -0.25], 0.646, 0.946, 0.087)
    for (let j = 0; j < 4; j++) box(0xff7031, [-0.735 + j * 0.14, 1.5, -0.197], 0.063, 0.71, 0.045)
    for (let j = 0; j < 12; j++) box(j % 2 ? paper : red, [(j - 5.5) * 0.195, 2.304, 0], 0.196, 0.223, 1.24)
    for (let j = 0; j < 3; j++) {
      const x = 0.247 + 0.115 * j
      rod([paper, red, lemon][j], [x, 1.04, 0.019], [x, 1.223, 0.019], 0.048, 0.046)
      rod(ink, [x, 1.223, 0.019], [x, 1.283, 0.019], 0.017, 0.009)
    }
    for (let j = 0; j < 8; j++)
      oval(j % 2 ? 0xb73217 : 0x5d9436, [0.015 + j * 0.106, 1.084, 0.241], 0.058, 0.046, 0.045)
  })
  const spit = batch(cart, ({ rod }) => {
    rod(steel, [0, 1.039, 0], [0, 2.05, 0], 0.017)
    for (let j = 0; j < 18; j++) {
      const r = 0.078 + 0.005 * j + 0.008 * cos(j * 4)
      rod(
        j % 3 ? 0xa8532c : 0xc88139,
        [0, 1.158 + 0.041 * j, 0],
        [0.01 * sin(j), 1.207 + 0.041 * j, 0],
        r,
        r + 0.007,
      )
    }
  })
  spit.position.x = -0.535
  const face = paint(768, 156, (c) => {
    c.fillStyle = '#8f281b'
    c.fillRect(0, 0, 768, 156)
    c.fillStyle = '#fff0cb'
    c.textAlign = 'center'
    c.font = '700 83px "Noto Sans Armenian"'
    c.fillText('ՇԱՈՒՐՄԱ', 384, 105)
  })
  const sign = new T.Mesh(new T.PlaneGeometry(1.74, 0.354), new T.MeshBasicMaterial({ map: face }))
  sign.position.set(0, 2.114, 0.625)
  cart.add(sign)
  return { cart, spit }
}
const point = (x, z, y = 0) => {
  const w = parliament.world(x, z)
  return V(w.x, ground(w.x, w.z) + 0.068 + y, w.z)
}
function place(node, x, z, angle = 0) {
  node.position.copy(point(x, z))
  node.rotation.y = angle - parliament.angle
}
function blob(parent) {
  const shadow = new T.Mesh(new T.PlaneGeometry(0.84, 0.555), mat.shade)
  parent.add(shadow)
  return shadow
}
export function bikeScene(player) {
  const stage = group(scene)
  const friend = (n, id) => resident(n % 7, blob, n, { parent: stage, serial: 0, tile: id }, true)
  const rider = resident(6, blob, 6, { parent: stage, serial: 0, tile: 15, shirt: 0x58c1c4 }, true)
  const { bones, root } = rider
  const left = arm(bones, 6, 'L'),
    right = arm(bones, 6, 'R')
  const helmet = batch(bones.Head, ({ oval, rod }) => {
    oval(lemon, [0, 0.237, 0.003], 0.108, 0.095, 0.137)
    oval(ink, [0, 0.219, 0.102], 0.094, 0.011, 0.078)
    for (let j = -1; j < 2; j++)
      oval(ink, [0.046 * j, 0.329 - 0.011 * Math.abs(j), 0.017], 0.011, 0.005, 0.058)
    for (const s of [-1, 1]) rod(ink, [s * 0.102, 0.232, 0.02], [s * 0.039, 0.055, 0.034], 0.004)
  })
  helmet.name = 'Suren’s helmet'
  const { bike, spin } = bicycle(stage)
  const { cart, spit } = stall(stage)
  place(cart, 3.98, 42.4, -0.56)
  const crowd = [friend(2, 6), friend(1, 9)]
  const wrap = shawarma(bones.Chest)
  const half = shawarma(bones.Chest)
  const sauce = batch(bones.Head, ({ oval }) => oval(paper, [0.022, 0.098, 0.127], 0.013, 0.008, 0.009))
  const phone = batch(bones.Chest, ({ box, oval }) => {
    box(ink, [0, 0, 0], 0.079, 0.157, 0.014)
    box(0x548490, [0, 0, 0.007], 0.076, 0.151, 0.006)
    oval(ink, [-0.023, 0.046, 0.011], 0.012, 0.017, 0.004)
  })
  rider.group.scale.setScalar(1)
  function pedal(dt, x, z, a, distance, parked = false) {
    place(rider.group, x, z, a)
    place(bike, x, z, a)
    rider.move(dt, 0)
    root.position.y = 0.946
    bones.Chest.rotation.x = 0.34
    bones.Head.rotation.x = -0.285
    bones.Head.rotation.y = parked ? 0.45 : sin(distance * 0.47) * 0.096
    // Handlebar contact in the chest's tilted coordinate system.
    right(-0.208, 0.287, 0.576)
    left(0.208, 0.287, 0.576)
    spin(rider, distance)
    wrap.visible = half.visible = phone.visible = sauce.visible = false
  }
  function look(x, z, h, tx, tz, th, fov) {
    camera.position.copy(point(x, z, h))
    camera.lookAt(point(tx, tz, th))
    camera.fov = Math.max(
      fov,
      (2 * Math.atan((Math.tan((fov * Math.PI) / 360) * 1.38) / camera.aspect) * 180) / PI,
    )
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    sunlight(camera.position.x, camera.position.y - h, camera.position.z)
  }
  let lag = 0.91
  function pose(s, dt) {
    const { phase, t } = s
    const riding = phase === 'ride',
      selfie = phase === 'selfie'
    const bite = phase === 'bite'
    const done = phase === 'done'
    stage.visible = true
    spit.rotation.y += dt * 2
    player.obj.visible = player.group.visible = true
    for (const [i, b] of crowd.entries()) {
      b.group.visible = selfie || riding
      if (!b.group.visible) continue
      const k = selfie ? crowdMoment(t) : 0
      const side = i === 0 ? -1 : 1
      place(b.group, 0.8 + side * (2.24 - 1.32 * k), 43.77 + 0.36 * k, -side * 0.28)
      b.move(dt, 0)
      b.bones.Head.rotation.z = side * 0.17 * k
      b.bones.Head.rotation.y = -side * 0.19 * k
      b.bones.Head.rotation.x = -0.143 * k
      b.bones.Spine.rotation.z = side * 0.139 * k
      if (i === 0) {
        b.bones.UpperArm_R.rotation.z -= k * 0.32
        b.bones.UpperArm_R.rotation.x -= k * 0.85
        b.bones.LowerArm_R.rotation.x -= k * 1.96
      }
      b.expression.w = k
    }
    if (riding) {
      const travel = t / rideTime
      const z = 100 - 55 * travel
      lag = T.MathUtils.damp(lag, 0.91 + Math.max(0, s.tries - s.hits) * 0.31 - s.hits * 0.21, 4.61, dt)
      pedal(dt, 1.72, z, PI, 55 * travel)
      place(player.group, 0.04, z + lag, PI)
      player.move(dt, 5.54)
      const pan = Math.min(1, travel * 1.7)
      look(-2.8 + 3.95 * pan, z + 4.1 + pan, 1.21 + pan * 0.94, 1, z - 0.28, 1.04, 39)
    } else {
      place(bike, 2.32, 43.7, -1.22)
      bike.rotation.z = -0.115
      place(player.group, 0.46, 44.34, 0.23)
      player.move(dt, 0, 0, selfie && crowdMoment(t) < 0.41)
      player.expression.w = selfie ? 1 : 0.39
      if (selfie) {
        player.bones[3].rotation.x -= 0.108
        player.expression.y = 0.336
      }
      place(rider.group, 1.105, 44.35, -0.13)
      rider.move(dt, 0)
      bones.Head.rotation.y = selfie ? 0.09 : -0.12
      const up = bite ? T.MathUtils.smoothstep(t, 0, 0.69) * (1 - T.MathUtils.smoothstep(t, 1.36, 1.98)) : 0
      const offer = done ? 1 : bite ? T.MathUtils.smoothstep(t, 1.66, 2.6) : 0
      bones.Head.rotation.x = up * 0.219 - (selfie ? 0.111 : 0)
      rider.expression.w = selfie ? 0.95 : 0.46
      rider.expression.y = selfie ? 0.43 : bite && t > 0.78 ? 0.71 * Math.abs(sin(t * 11)) : 0.08
      sauce.visible = !s.clean && (done || (bite && t > 1.3))
      phone.visible = selfie && t < 0.62
      wrap.visible = half.visible = !selfie
      const aim = (prop, hand, x, y, z, tilt) => {
        hand(x, y, z)
        prop.position.set(x, y - 0.35, z + 0.024)
        prop.rotation.x = tilt
      }
      if (selfie) {
        if (t < 0.62) {
          aim(phone, right, -0.22, 0.684, 0.54, -0.22)
          look(-0.665, 46.29, 1.62, 1.2, 44.29, 1.493, 39)
        } else {
          right(-0.654, 0.5, -0.157)
          look(0.82, 45.936, 1.985, 0.82, 44.31, 1.663, 52)
        }
      } else {
        aim(wrap, right, -0.207 + 0.163 * up, 0.328 + 0.25 * up, 0.357 - 0.137 * up, -0.25 - 0.47 * up)
        aim(half, left, 0.231 - 0.324 * offer, 0.249 + 0.143 * offer, 0.278 + 0.171 * offer, -0.19)
        look(0.35, 46.055, 1.58, 1.24, 44.21, 1.498, 39)
      }
    }
  }
  return {
    pose,
    idle(dt) {
      stage.visible = true
      for (const b of crowd) b.group.visible = false
      bike.rotation.z = 0
      pedal(dt, 2.53, 102.2, -2.76, 0, true)
      spit.rotation.y += dt * 2
    },
    hide() {
      stage.visible = false
    },
    reset() {
      bike.rotation.z = 0
      lag = 0.91
    },
  }
}

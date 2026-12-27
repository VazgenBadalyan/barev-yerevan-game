// The billiard table in the rest room: the cloth, sixteen balls, a cue and the camera
// behind it. One key aims nothing: look around to aim, press to load, press to shoot.
import * as T from 'three'
import { damp } from './engine.js'
import { ballSound, chime } from './sound.js'
import { billiards, pockets, table } from './billiards.js'
import { O, pool } from './stationRooms.js'

const { PI, abs, cos, exp, max, min, sin } = Math
const top = 0.82, { w, l, r } = table
const colors = ['#f4efe2', '#e8b820', '#2456a8', '#c8342c', '#5a3a8c', '#e07a28', '#2c7a48', '#7c2a2c', '#1c1c1e']

function skin(id) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 128
  const g = c.getContext('2d'), color = colors[id > 8 ? id - 8 : id]
  g.fillStyle = id > 8 ? colors[0] : color
  g.fillRect(0, 0, 256, 128)
  if (id > 8) {
    g.fillStyle = color
    g.fillRect(0, 34, 256, 60)
  }
  if (id)
    for (const x of [64, 192]) {
      g.fillStyle = colors[0]
      g.beginPath()
      g.arc(x, 64, 20, 0, 7)
      g.fill()
      g.fillStyle = '#1a1a1a'
      g.font = '700 24px Inter, sans-serif'
      g.textAlign = 'center'
      g.fillText(id, x, 73)
    }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  return map
}

function furniture(root) {
  const g = new T.Group(), wood = new T.MeshPhongMaterial({ color: 0x7a4526, specular: 0x332211, shininess: 40 }), cloth = new T.MeshLambertMaterial({ color: 0x66839a }), side = new T.MeshLambertMaterial({ color: 0x55718a })
  const box = (m, x, y, z, a, b, c) => {
    const o = new T.Mesh(new T.BoxGeometry(a, b, c), m)
    o.position.set(x, y, z)
    o.castShadow = o.receiveShadow = true
    g.add(o)
    return o
  }
  const bed = box(cloth, 0, top - 0.02, 0, w + 0.1, 0.04, l + 0.1)
  bed.castShadow = false
  // Cushions between the pockets, wooden rails outside of them.
  const nose = 0.05
  for (const s of [-1, 1]) {
    for (const e of [-1, 1]) box(side, s * (w / 2 + nose / 2), top + 0.018, e * (l / 4), nose, 0.036, l / 2 - 0.17)
    box(side, 0, top + 0.018, s * (l / 2 + nose / 2), w - 0.13, 0.036, nose)
    box(wood, s * (w / 2 + 0.12), top - 0.02, 0, 0.14, 0.13, l + 0.38)
    box(wood, 0, top - 0.02, s * (l / 2 + 0.12), w + 0.1, 0.13, 0.14)
    box(wood, s * (w / 2 - 0.02), top - 0.19, 0, 0.05, 0.24, l - 0.1)
    box(wood, 0, top - 0.19, s * (l / 2 - 0.02), w - 0.1, 0.24, 0.05)
    for (const e of [-1, 1]) {
      const leg = new T.Mesh(new T.CylinderGeometry(0.075, 0.05, top - 0.1, 12), wood)
      leg.position.set(s * (w / 2 - 0.08), (top - 0.1) / 2, e * (l / 2 - 0.12))
      leg.castShadow = true
      g.add(leg)
    }
  }
  const hole = new T.MeshBasicMaterial({ color: 0x07080a })
  for (const [x, z] of pockets) {
    const o = new T.Mesh(new T.CircleGeometry(0.062, 24), hole)
    o.rotation.x = -PI / 2
    o.position.set(x * 1.0, top + 0.0472, z)
    g.add(o)
    const low = o.clone()
    low.position.y = top + 0.002
    g.add(low)
  }
  g.position.set(pool.x, 0, pool.z)
  root.add(g)
  return g
}

export function billiardTable({ rooms, player, camera, held }) {
  const game = billiards(), g = furniture(rooms.root)
  rooms.solid(pool.x - w / 2 - 0.19, pool.x + w / 2 + 0.19, pool.z - l / 2 - 0.19, pool.z + l / 2 + 0.19, 0.86)
  const shape = new T.SphereGeometry(r, 24, 16)
  const balls = game.balls.map(({ id }) => {
    const m = new T.Mesh(shape, new T.MeshPhongMaterial({ map: skin(id), specular: 0x777777, shininess: 90 }))
    m.castShadow = true
    m.rotation.set(id * 1.3, id * 2.1, id * 0.7)
    g.add(m)
    return m
  })
  const stick = new T.Group(), shaft = new T.Mesh(new T.CylinderGeometry(0.0062, 0.014, 1.42, 12), new T.MeshPhongMaterial({ color: 0xd9b27a, shininess: 60 }))
  const grip = new T.Mesh(new T.CylinderGeometry(0.0128, 0.0148, 0.42, 12), new T.MeshPhongMaterial({ color: 0x2e1a12, shininess: 50 }))
  // The stick lies along -z with its tip at the origin.
  shaft.rotation.x = grip.rotation.x = -PI / 2
  shaft.position.z = 0.71
  grip.position.z = 1.22
  shaft.castShadow = true
  stick.add(shaft, grip)
  stick.rotation.order = 'YXZ'
  const ink = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false })
  const line = new T.Mesh(new T.PlaneGeometry(0.004, 1).rotateX(-PI / 2).translate(0, 0, -0.5), ink)
  const ghost = new T.Mesh(new T.RingGeometry(r * 0.86, r, 28).rotateX(-PI / 2), ink)
  g.add(stick, line, ghost)
  const mode = { on: false, state: 'aim', angle: 0, power: 0, t: 0, lesson: null }
  const eye = new T.Vector3(), look = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), axis = new T.Vector3()
  let fresh = true, pull = 0, best = 0

  function draw() {
    for (const { id, x, z, down } of game.balls) {
      const m = balls[id]
      m.visible = !down
      if (down) continue
      const dx = x - m.position.x, dz = z - m.position.z, d = Math.hypot(dx, dz)
      if (d > 1e-5 && d < 0.4) m.rotateOnWorldAxis(axis.set(dz / d, 0, -dx / d), d / r)
      m.position.set(x, top + r, z)
    }
  }
  draw()
  function begin(lesson = null) {
    mode.on = true
    mode.lesson = lesson
    mode.angle = mode.t = 0
    fresh = true
    player.group.visible = false
    if (lesson) game.rack()
    // The last stroke went on while nobody played. Wait for balls that still roll, and
    // put back what fell meanwhile.
    mode.state = game.moving() ? 'roll' : 'aim'
    if (!lesson && mode.state === 'aim') rested()
    draw()
  }
  function leave() {
    if (!mode.on) return
    mode.on = false
    mode.lesson = null
    player.group.visible = true
  }
  function rested() {
    const { cue, s } = game
    if (mode.lesson) {
      const done = mode.lesson(game.shower)
      if (done) return leave()
      return game.rack()
    }
    if (s.down === 15) {
      chime(true)
      best = best ? min(best, s.shots) : s.shots
      game.rack()
    } else if (cue.down) game.spot()
  }
  const at = (p) => abs(p.x - pool.x) < w / 2 + 1.5 && abs(p.z - O - pool.z) < l / 2 + 1.5
  return {
    game, mode, begin, always: true, id: 'billiards',
    get active() {
      return mode.on
    },
    get frozen() {
      return mode.on
    },
    // Closed while a mission needs the table for itself.
    locked: () => false,
    near: at,
    prompt(p) {
      if (mode.on) return mode.state === 'aim' ? 'Load the cue' : mode.state === 'load' ? 'Shoot' : null
      return !this.locked() && at(p) ? 'Play billiards' : null
    },
    hints: () => (mode.on && mode.state !== 'roll' ? [['', 'A D', 'Aim'], ...(mode.lesson ? [] : [['KeyR', 'R', 'New rack']]), ['Escape', 'Esc', 'Step away']] : []),
    press() {
      if (!mode.on) begin()
      else if (mode.state === 'aim') [mode.state, mode.t] = ['load', 0]
      else if (mode.state === 'load') {
        game.strike(mode.angle, mode.power)
        ballSound(0.6 + mode.power * 3)
        mode.state = 'roll'
        mode.t = 0
      }
      return true
    },
    key(k) {
      if (k === 'KeyR' && !mode.lesson && mode.state !== 'roll') game.rack()
    },
    leave,
    stop() {
      leave()
    },
    turn(dx) {
      if (mode.on && mode.state !== 'roll') mode.angle += dx * 0.5
    },
    task() {
      const { s } = game
      if (mode.lesson) return { title: 'One particle', goal: 'The cue ball is a cosmic ray. Hit the atom.', value: mode.state === 'roll' ? game.shower : '1', share: mode.state === 'load' ? mode.power : 0 }
      return { title: 'Billiards', goal: s.down ? `Potted ${s.down} of 15` : 'Look around to aim', value: s.shots, note: best ? 'Best ' + best : '', share: mode.state === 'load' ? mode.power : 0 }
    },
    update(dt) {
      const spin = mode.on && mode.state !== 'roll' ? held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft') : 0
      mode.angle += spin * dt * 0.5
      if (mode.on) mode.t += dt
      // Up and down like breath, so the moment you press decides.
      if (mode.state === 'load') mode.power = 0.5 - 0.5 * cos(mode.t * 2.6)
      pull = mode.state === 'load' ? mode.power : 0
      const busy = game.moving()
      if (busy) {
        const e = game.step(dt)
        if (e.hit > 0.06) ballSound(e.hit)
        else if (e.rail > 0.35) ballSound(e.rail * 0.3)
        if (e.down.length) ballSound(1, true)
        draw()
      } else if (mode.on && mode.state === 'roll' && mode.t > 0.7) {
        mode.state = 'aim'
        rested()
        draw()
        fresh = 0.4
      }
      const { cue } = game, show = mode.on && mode.state !== 'roll' && !cue.down
      stick.visible = line.visible = ghost.visible = show
      if (!show) return
      const q = game.aim(mode.angle)
      stick.position.set(cue.x - sin(mode.angle) * (r + 0.012 + pull * 0.26), top + r + 0.004, cue.z + cos(mode.angle) * (r + 0.012 + pull * 0.26))
      stick.rotation.set(-0.075, -mode.angle, 0)
      line.position.set(cue.x, top + 0.004, cue.z)
      line.rotation.y = -mode.angle
      line.scale.z = max(0.01, q.d)
      ghost.position.set(q.x, top + 0.005, q.z)
    },
    view(dt) {
      if (!mode.on) return false
      const { cue } = game, s = sin(mode.angle), c = cos(mode.angle), tall = camera.aspect < 0.8 ? 1.5 : 1
      if (mode.state === 'roll') {
        a.set(0, top + 1.75 * tall, 1.7 * tall)
        b.set(0, top, -0.12)
      } else {
        a.set(cue.x - s * 0.86 * tall, top + 0.46 * tall, cue.z + c * 0.86 * tall)
        b.set(cue.x + s * 0.62, top, cue.z - c * 0.62)
      }
      const k = fresh === true ? 1 : 1 - exp(-dt * (mode.state === 'roll' ? 2.6 : 9))
      fresh = false
      eye.lerp(a, k)
      look.lerp(b, k)
      camera.position.set(eye.x + pool.x, eye.y, eye.z + pool.z + O)
      camera.lookAt(look.x + pool.x, look.y, look.z + pool.z + O)
      camera.fov = damp(camera.fov, 50, 8, dt)
      camera.updateProjectionMatrix()
      return true
    },
  }
}

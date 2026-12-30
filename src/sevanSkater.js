// Somebody who skates on the lake: the rules (skating.js), the body (skatePoses.js), the
// boots, the lines on the ice, the dust. The same for the player and for everybody else.
import { phone } from './engine.js'
import { skating, wrap } from './skating.js'
import { skatingBody } from './skatePoses.js'
import { wearSkates } from './skateBoots.js'
import { inside, markers, spots } from './sevanPlan.js'

const { PI, sin, cos, abs, min, max, exp, hypot, atan2, sign, random } = Math
const clamp = (x, a = 0, b = 1) => min(b, max(a, x))
const damp = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt))

// How far it is to where the tested ice ends, also along the far shores in the north and
// in the south.
const toEdge = (x, z) => min(inside(markers, x, z), z + 176, 446 - z)
// What the rules want to know about a place. keep(x, z): whether the shore there leads back
// onto the ice too, so that nobody ends in the grass; at the camp one may walk ashore.
export function iceUnder(world, keep = () => true) {
  const found = { on: false, snow: 0, edge: 0, inward: 0, shore: false }
  return (x, z) => {
    const ice = world.ice(x, z)
    found.on = ice.on
    found.snow = ice.snow
    found.edge = toEdge(x, z)
    if (found.edge < 18) {
      const dx = toEdge(x + 1, z) - toEdge(x - 1, z), dz = toEdge(x, z + 1) - toEdge(x, z - 1)
      found.inward = atan2(dx, -dz)
    }
    const land = ice.on ? (ice.shore - 2.5) * 1.5 : 99
    found.shore = land < 18 && land < found.edge && keep(x, z)
    if (found.shore) {
      found.edge = land
      const dx = world.offshore(x + 1.5, z) - world.offshore(x - 1.5, z), dz = world.offshore(x, z + 1.5) - world.offshore(x, z - 1.5)
      found.inward = atan2(dx, -dz)
    }
    return found
  }
}

// body: the hero or a body of residents.js. who: a name for the lines on the ice.
export function rig({ world, body, who, kind = 'rental', tracks, spray, strong = 1, keep }) {
  const k = skating({ ground: iceUnder(world, keep) }), boots = wearSkates(body, kind, who === 'me' && !phone), pose = skatingBody(body, { sole: boots.sole }), { group } = body
  const at = { x: 0, z: 0 }
  let dusty = 0
  function blades(dt) {
    const { s } = k, c = cos(group.rotation.y), q = sin(group.rotation.y), scale = group.scale.x
    const fast = clamp(s.speed / 5), going = { x: sin(s.course), z: -cos(s.course) }
    pose.blades((x, z, on, y, f) => {
      at.x = group.position.x + (x * c + z * q) * scale
      at.z = group.position.z + (-x * q + z * c) * scale
      const touches = s.on && s.mode !== 'fall' && s.y < 0.02 && on > 0.5
      // Sideways a blade scrapes a broad path, along itself it only scratches.
      const across = s.mode === 'stop' ? abs(sin(s.turned)) * s.stopping : 0
      tracks.mark(who + f, at.x, at.z, touches, 0.0055 + 0.13 * across, across > 0.1 ? 0.55 * strong : (0.55 + 0.45 * min(1, abs(s.lean) * 3)) * strong)
      if (!touches) return
      if (s.spray > 0.05) {
        // A fan of ice, thrown the way he was going: fine grains and a soft cloud.
        dusty += dt * (phone ? 110 : 260) * s.spray
        const n = dusty | 0
        dusty -= n
        if (n) spray.puff(at.x, at.z, going.x, going.z, n, { v: 1.4 + 3.6 * s.spray, up: 0.6 + 2 * s.spray, wide: 0.6, size: 0.034, life: 0.75, a: 1, long: 0.16 })
        if (random() < dt * 45) spray.puff(at.x, at.z, going.x, going.z, 1, { v: 1 + 2.4 * s.spray, up: 0.4 + 1.3 * s.spray, wide: 0.5, size: 0.24, life: 0.85, a: 0.34, long: 0.14 })
      }
      else if (s.low > 0.7 && abs(s.lean) > 0.35 && random() < dt * 40) spray.puff(at.x, at.z, going.x, going.z, 1, { v: -0.6, up: 0.5, wide: 1.4, size: 0.022, life: 0.5, a: 0.5 })
    })
    if (s.mode === 'fall' && s.speed > 0.3 && k.fallen > 0.3) {
      // Trousers wipe the ice, softly.
      tracks.mark(who + 'fall', group.position.x, group.position.z, true, 0.17, 0.3)
      if (random() < dt * 30 * fast) spray.puff(group.position.x, group.position.z, going.x, going.z, 1, { v: 1.4, up: 0.7, wide: 1, size: 0.05, life: 0.7, a: 0.4 })
    } else tracks.mark(who + 'fall', 0, 0, false)
  }
  const gesture = { id: '', weight: 0, t: 0, side: -1, left: 0 }
  return {
    k, boots, pose, body, group, gesture,
    // Claps, waves, shows the way (skatePoses.js) for some seconds.
    does(id, seconds = 2, side = -1) {
      if (gesture.id !== id) gesture.t = 0
      Object.assign(gesture, { id, side, left: seconds })
    },
    // Shows where the rules have brought him. ground: the height of the shore.
    show(dt, ground = 0) {
      const { show } = k
      group.position.set(show.x, ground, show.z)
      group.rotation.y = PI - (show.course + show.turned)
      gesture.t += dt
      gesture.left -= dt
      gesture.weight = damp(gesture.weight, gesture.left > 0 && k.s.mode === 'skate' ? 1 : 0, 9, dt)
      pose.show(k, dt, gesture)
      blades(dt)
    },
    // The dust that goes with something that has just happened.
    dust(e) {
      const { s } = k, dx = sin(s.course), dz = -cos(s.course), { x, z } = group.position
      if (e.type === 'land') spray.puff(x, z, dx, dz, 9, { v: 1.3, up: 0.8, wide: 1.2, size: 0.035, life: 0.5, a: 0.5 })
      if (e.type === 'jump') spray.puff(x, z, -dx, -dz, 5, { v: 0.9, up: 0.5, wide: 0.8, size: 0.03, life: 0.4, a: 0.45 })
      if (e.type === 'push' && s.speed > 2) spray.puff(x, z, -dx, -dz, 2, { v: 0.8, up: 0.35, wide: 0.9, size: 0.02, life: 0.35, a: 0.35 })
      if (e.type === 'turn') spray.puff(x, z, dx, dz, 3, { v: 0.7, up: 0.3, wide: 1.4, size: 0.022, life: 0.4, a: 0.4 })
      if (e.type === 'fall') spray.puff(x, z, dx, dz, 26, { v: 2.2, up: 1.1, wide: 1.1, size: 0.055, life: 0.9, a: 0.5, long: 0.3 })
    },
    // Out of everything that stands or walks here. more(visit) names moving bodies.
    collide(...lists) {
      const { s } = k
      const away = (nx, nz, deep) => k.bump(nx, nz, deep)
      for (const list of lists) list?.(s.x, s.z, group.position.y, 0.34, away)
      const { reeds } = spots, dx = s.x - reeds.x, dz = s.z - reeds.z, d = hypot(dx, dz), gap = reeds.r + 0.7
      if (d < gap) away(dx / (d || 1), dz / (d || 1), gap - d)
    },
    off() {
      pose.release()
      boots.off()
    },
  }
}

// The camera of somebody who glides: low and wide behind you, calm in the curves, and round
// to the side when there is something beautiful to see.
export function gliding({ stage, world, skater }) {
  const cam = { yaw: 0, turn: 0, side: 0, round: 0, far: 4.2, high: 1.36, fov: 56, up: 0, look: 0.98, swing: 0, finale: false }, off = { yaw: 0, pitch: 0, rest: 9 }
  let from = 1, spun = 0, fresh = true, begin = 4.2
  const ridge = spots.view.yaw
  return {
    cam,
    // Looks this way at once.
    face(yaw, far = 4.2) {
      cam.yaw = yaw
      begin = far
      cam.turn = cam.side = cam.round = cam.swing = 0
      cam.finale = false
      off.yaw = off.pitch = 0
      fresh = true
    },
    turn(dx, dy) {
      off.yaw = wrap(off.yaw + dx)
      off.pitch = clamp(off.pitch + dy, -0.6, 0.45)
      off.rest = 0
    },
    get yaw() {
      return cam.yaw + off.yaw
    },
    view(camera, dt) {
      const { k, group } = skater, { s, show } = k, v = s.speed
      // Behind the way you glide, never faster than one can enjoy.
      if (v > 0.35 && s.mode !== 'spin') {
        const w = clamp(wrap(show.course - cam.yaw) * (1.1 + 0.14 * v), -1.45, 1.45)
        cam.turn = damp(cam.turn, w, 5, dt)
      } else cam.turn = damp(cam.turn, 0, 4, dt)
      cam.yaw += cam.turn * dt
      off.rest += dt
      if (off.rest > 1.4 && v > 1) {
        off.yaw *= exp(-dt * 1.2)
        off.pitch *= exp(-dt * 1.2)
      }
      // A spiral and a low glide are seen from the side, from the one that looks at the
      // mountains; in a low curve from where the hand is.
      const showy = max(s.spiral, s.duck * s.low, s.clown), low = s.low * (1 - s.duck)
      if (showy < 0.05 && low < 0.05) from = abs(wrap(cam.yaw + 1 - ridge)) < abs(wrap(cam.yaw - 1 - ridge)) ? 1 : -1
      // At the very end it goes round to your face.
      const side = cam.finale ? from * 2.72 : showy > low ? from * 1.24 * showy : low > 0.05 ? -sign(s.lean || 1) * 0.8 * low : 0
      cam.swing = damp(cam.swing, clamp((side - cam.side) * 1.7, -1.25, 1.25), 4, dt)
      cam.side += cam.swing * dt
      // Slowly round a spin.
      spun = damp(spun, s.mode === 'spin' ? 0.42 : 0, 1.6, dt)
      cam.round += spun * dt
      if (s.mode !== 'spin') cam.round *= exp(-dt * 0.9)
      const still = s.mode === 'spin' || s.mode === 'fall' ? 1 : 0, narrow = clamp(1.25 / camera.aspect, 1, 1.5)
      cam.far = damp(cam.far, ((showy > 0.4 || low > 0.4 ? 3.9 : 3.85 + 0.2 * v) - 0.35 * still) * narrow, 1.6, dt)
      cam.high = damp(cam.high, 1.42 - 0.5 * low - 0.25 * showy + 0.12 * still, 1.8, dt)
      cam.look = damp(cam.look, 1.02 - 0.22 * low - 0.1 * s.duck * s.low, 2, dt)
      cam.fov = damp(cam.fov, 54 + clamp((v - 2) / 5) * 7, 1.4, dt)
      cam.up = damp(cam.up, show.y * 0.45, 7, dt)
      if (fresh) {
        cam.far = begin * narrow
        cam.up = 0
        fresh = false
      }
      const yaw = cam.yaw + cam.side + cam.round + off.yaw, { x, y, z } = group.position
      let far = cam.far
      const eyeAt = (d) => [x - sin(yaw) * d * cos(off.pitch), z + cos(yaw) * d * cos(off.pitch)]
      // Never inside a tent, a car or the bank.
      for (let d = 1; d <= cam.far; d += 0.35) {
        const [ex, ez] = eyeAt(d)
        if (!stage.place?.plan.blocked(ex, y + cam.high, ez)) continue
        far = max(1.1, d - 0.4)
        break
      }
      const [ex, ez] = eyeAt(far), target = y + cam.look + cam.up
      const ey = max(world.ground(ex, ez) + 0.32, y + cam.high + cam.up - sin(off.pitch) * far)
      camera.position.set(ex, ey, ez)
      // A little over the skater, so that the horizon and the mirror image both have room.
      camera.rotation.set(atan2(target - ey, far) - 0.012, -yaw, 0, 'YXZ')
      camera.fov = cam.fov
      camera.near = 0.12
      return true
    },
  }
}

// What the hands say. The stick gives numbers between 0 and 1, keys all or nothing.
// A thumb far out on the stick means running, which there is none of on the ice.
const thumbs = matchMedia('(pointer: coarse)').matches
export function hands(stage, hud, input) {
  const { held } = stage, soft = (v) => (v > 0.98 ? 1 : v < 0.12 ? 0 : ((v - 0.12) / 0.86) ** 1.25)
  const right = held('KeyD', 'ArrowRight'), left = held('KeyA', 'ArrowLeft'), up = held('KeyW', 'ArrowUp'), down = held('KeyS', 'ArrowDown')
  input.steer = soft(right) - soft(left)
  input.push = up > 0.2 ? up : 0
  // On the stick one has to pull it clearly back to brake.
  input.brake = down > 0.8 || (down > 0.55 && abs(right - left) < 0.45) ? 1 : 0
  input.jump = !!held('Space') || hud.held('jump')
  input.spin = !!held('KeyE') || hud.held('spin')
  input.spiral = !!held('KeyQ') || hud.held('spiral')
  input.low = !!(thumbs ? held('KeyF') : held('KeyF', 'ShiftLeft', 'ShiftRight')) || hud.held('low')
  return input
}

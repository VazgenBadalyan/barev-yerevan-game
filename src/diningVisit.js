import { english } from './words.js'
import * as T from 'three'
import { V, camera, PI, damp } from './engine.js'
import { lavash } from './sites.js'
import { diningCoords, tableDistance, hostTable, mealResult } from './diningPlan.js'
import { lavashVenue } from './diningRoom.js'
import { dialogue } from './lavashDialogue.js'
import { mealSound, restaurantSound, diningMusic, speakArmen, armenMouth } from './sound.js'
import { say, el } from './hud.js'

const smooth = T.MathUtils.smoothstep
function lens(x, y, z) {
  const q = lavash.world(x, z)
  return V(q.x, y, q.z)
}

export function diningVisit(startMeal) {
  const result = document.createElement('aside')
  result.id = 'lavashResult'
  result.hidden = true
  result.innerHTML = '<span role="status"></span><button type="button"><kbd>R</kbd> Another round</button>'
  result.querySelector('button').onclick = retry
  el('hud').append(result)
  let seat = 0,
    guiding = 0,
    door = 0,
    cue = -1,
    invited = false,
    sat = false,
    finished = false,
    respond = 0,
    shot = 0,
    close = 0
  let released = false,
    room = null,
    standing = false,
    near = false,
    atDoor = false,
    elapsed = 0
  function line(name) {
    const [caption, duration] = dialogue[name]
    respond = duration
    say('Armen', caption, respond)
    speakArmen(name)
  }
  function clearLine() {
    speakArmen()
    if (el('dialog').querySelector('b') && english(el('dialog').querySelector('b')) === 'Armen') el('dialog').replaceChildren()
  }
  function stand() {
    sat = finished = false
    result.hidden = true
    cue = -1
    respond = 0
    standing = true
    clearLine()
  }
  function reset() {
    stand()
    guiding = seat = close = shot = 0
    invited = finished = standing = near = atDoor = false
    room = null
    diningMusic(false)
    document.body.classList.remove('inLavash', 'atTable')
  }
  function begin(direction) {
    guiding = direction
    elapsed = 0
  }
  function retry() {
    if (!sat) return false
    finished = false
    result.hidden = true
    clearLine()
    respond = 0
    startMeal()
    return true
  }
  function canSit() {
    return near && (invited || cue < 0)
  }
  function use() {
    if (guiding) return
    if (sat) {
      if (finished) stand()
      else retry()
    } else if (canSit()) {
      invited = true
      sat = true
      if (cue < 0) cue = 7.9
      released = false
      finished = false
      line('tip')
      mealSound('plate')
    } else if (atDoor) begin(-1)
  }
  function reaction(dt, age, first, mishaps, t, p) {
    if (first && mishaps === 1) speakArmen('hot')
    const q = lavash.local(p.x, p.z)
    for (const f of lavashVenue.updates)
      f(dt, t, 8.4, true, q, 1, false, armenMouth(), age)
    camera.position.copy(lens(0.065 - age * 0.027, 1.305, -8.58 - 0.105 * smooth(age, 0, 1.75)))
    camera.lookAt(lens(0, 1.216, -9.91))
    camera.fov = 34
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function returnToTable(reward) {
    const score = mealResult(reward)
    finished = !!score
    if (!score) return
    const { clean, stars } = score
    result.querySelector('span').textContent =
      '★'.repeat(stars) + '☆'.repeat(3 - stars) + '　' + clean + ' / 3 clean sips'
    result.hidden = false
    line(clean === 3 ? 'win' : 'spill')
  }
  function cancel() {
    if (guiding) {
      guiding = 0
      return true
    }
    if (cue >= 0 || sat) {
      stand()
      return true
    }
    return false
  }
  function tick(dt, t, p, yaw, moving, driving) {
    if (Math.hypot(p.x - lavash.origin.x, p.z - lavash.origin.z) > 48) {
      if (room || guiding || door) {
        reset()
        door = 0
        for (const f of lavashVenue.doors) f(0)
      }
      return
    }
    const q = lavash.local(p.x, p.z)
    const next = !driving && diningCoords(p)
    if (!next && room) {
      stand()
      invited = finished = standing = false
    }
    room = next
    diningMusic(!!room)
    door = damp(door, !driving && Math.abs(q.x) < 1.7 && Math.abs(q.z) < 3.42 ? 1 : 0, 6.4, dt)
    for (const f of lavashVenue.doors) f(door)
    near = room && tableDistance(q) < 4.85 && q.z > hostTable.z - 0.21
    atDoor = room && q.z > -2.12 && Math.abs(q.x) < 1.33
    if (guiding) {
      elapsed += dt
      if (moving || driving || elapsed > 10) guiding = 0
    }
    if ((guiding === 1 && q.z <= -4.53) || (guiding === -1 && q.z >= 5.29)) guiding = 0
    if (room) {
      const facing = Math.cos(yaw - lavash.angle)
      if (q.z > -3.37 || Math.abs(q.x) > 2.01) standing = false
      if (
        q.z < -3.53 &&
        q.z > -9.35 &&
        !standing &&
        !invited &&
        cue < 0 &&
        Math.abs(q.x) < 1.87 &&
        facing > 0.51
      ) {
        cue = 0
        released = !moving
        guiding = 0
      }
      if (!moving) released = true
      if (cue >= 0) {
        const prev = cue
        cue += dt
        if (prev < 1.55 && cue >= 1.55) mealSound('bite')
        if (prev < 1.74 && cue >= 1.74) mealSound('sip')
        if (prev < 2.21 && cue >= 2.21) mealSound('splash')
        if (prev < 3.38 && cue >= 3.38) line('secret')
        if (prev < 4.96 && cue >= 4.96) {
          invited = true
          line('invite')
        }
        if (!sat && ((moving && released && cue > 3.38) || cue > 10.48)) stand()
      }
      restaurantSound(dt)
      respond = Math.max(0, respond - dt)
    }
    if (sat && moving && released) stand()
    const focus = sat || cue >= 0
    // Keep the last framing while the player stands and the lens pulls away.
    if (cue >= 0) shot = cue
    seat = damp(seat, sat ? 1 : 0, 4.6, dt)
    close = damp(close, focus ? 1 : 0, focus ? 3.0 : 4.62, dt)
    document.body.classList.toggle('inLavash', !!room)
    document.body.classList.toggle('atTable', focus || close > 0.2)
    for (const f of lavashVenue.updates) f(dt, t, cue, respond > 0, q, seat, finished, armenMouth())
    // Finish the last few steps as he lifts the khinkali.
    if (focus) return { yaw: lavash.angle, pitch: 0, v: q.z > -4.99 && !sat ? 0.54 : 0 }
    if (guiding) {
      const a = lavash.angle + (guiding === 1 ? 0 : PI)
      const forward = guiding === -1 || q.z < 4.3 || Math.abs(q.x) < 0.35
      const correction = Math.atan2(-q.x * guiding, forward ? 1.72 : 0.1)
      const step = Math.atan2(Math.sin(a + correction - yaw), Math.cos(a + correction - yaw))
      return {
        yaw: yaw + step * (1 - Math.exp(-dt * 8)),
        pitch: -0.026,
        v: Math.abs(step) > 0.79 ? 0 : room ? 0.49 : 0.727,
      }
    }
  }
  function view(p, yaw, pitch, speed, t, rear) {
    const q = lavash.local(p.x, p.z)
    if (
      !room &&
      Math.abs(q.x) < 1.3 &&
      q.z >= 3.82 &&
      q.z < 8.8 &&
      Math.cos(yaw - lavash.angle) > 0.88 &&
      !rear
    ) {
      const wide = smooth(q.z, 3.82, 6.42) * (1 - smooth(q.z, 7.21, 8.8))
      camera.fov = T.MathUtils.lerp(camera.fov, 65, wide)
      camera.position.y += 0.685 * wide
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
    }
    if (!room && !(Math.abs(q.x) < 1.27 && q.z > 0 && q.z < 3.82)) return false
    const eye = p.clone()
    eye.y += 1.631 + 0.015 * Math.min(speed / 2, 1) * Math.sin(10 * t)
    // A short look across the first two settings as you enter the aisle.
    const glance = guiding === 1 && !rear ? smooth(-q.z, -0.95, 1.934) * (1 - smooth(-q.z, 2.07, 4.3)) : 0
    const heading = yaw + (rear ? PI : 0) - 0.782 * glance
    const k = room ? 1 : 1 - smooth(q.z, 1.6, 3.82)
    camera.position.lerp(eye, k)
    camera.quaternion.slerp(
      new T.Quaternion().setFromEuler(new T.Euler(pitch - 0.088 - 0.103 * glance, -heading, 0, 'YXZ')),
      k,
    )
    camera.fov = T.MathUtils.lerp(camera.fov, 68, k)
    if (close > 0.001) {
      // Follow the lift, pause for the spill, then open up for the invitation.
      const b = seat
      const detail = smooth(shot, 0.83, 1.83) * (1 - smooth(shot, 3.84, 5.34))
      const smile = smooth(shot, 6.04, 7.8)
      const a = T.MathUtils.lerp(detail + 0.75 * smile, 1, b)
      const eye = lens(
        -0.37 + 0.254 * a + 0.116 * b + 0.068 * smooth(shot, 1.9, 3.75) * (1 - b),
        1.36 - 0.022 * a - 0.065 * b,
        -8.48 - 0.25 * a + 0.389 * b,
      )
      const focus = lens(-0.038 * detail * (1 - b), 1.133 + 0.11 * a - 0.206 * b, -9.69)
      camera.position.lerp(eye, close)
      const swivel = new T.Matrix4().lookAt(eye, focus, V(0, 1, 0))
      camera.quaternion.slerp(new T.Quaternion().setFromRotationMatrix(swivel), close)
      camera.fov = T.MathUtils.lerp(camera.fov, 38 - 6.5 * a + 12.5 * b, close)
    }
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    return k > 0.69
  }
  return {
    tick,
    view,
    begin,
    use,
    reset,
    cancel,
    returnToTable,
    retry,
    reaction,
    get portrait() {
      return close > 0.92 && seat < 0.74
    },
    get auto() {
      return !!guiding
    },
    get prompt() {
      if (guiding) return ''
      if (sat) return finished ? 'Stand up' : 'Take a khinkali'
      if (canSit()) return 'Sit with Armen'
      if (atDoor) return 'Back to Tumanyan'
      return ''
    },
    get hint() {
      return invited || canSit() ? 'Join Armen at the back table' : 'Walk down the aisle past the diners'
    },
  }
}

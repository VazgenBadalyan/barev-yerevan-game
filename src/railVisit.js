import { camera, scene, renderer, sunlight, clamp } from './engine.js'
import { soundscape, railWhistle, tramSound, chime } from './sound.js'
import {
  byTrain,
  fromPassage,
  arrival,
  track,
  nextBoard,
  boreStart,
  boreEnd,
  stops,
  advance,
} from './railwayPlan.js'
import { heritageTrain } from './heritageTrain.js'
import { undergroundWalk } from './undergroundWalk.js'
import { handheld } from './hud.js'
import './railway.css'

export function railVisit(held, money, leave, reset, player, world) {
  const ui = document.createElement('section')
  ui.id = 'railway'
  const button = (code, key, name) =>
    '<button data-rail="' + code + '"><b>' + key + '</b> ' + name + '</button>'
  ui.hidden = true
  document.body.appendChild(ui)
  const state = { s: stops[0].s, speed: 0, direction: 1, target: 1 }
  let mode = '',
    walk,
    train,
    view = 0,
    station = 0,
    origin = 0,
    signalTime = 0,
    joint = 0,
    notice = '',
    noticeTime = 0
  let yaw = 0,
    pitch = 0,
    prev = ''
  const marked = new Set(),
    paid = new Set()
  function moveTrain() {
    train ??= heritageTrain()
    train.show(true)
    train.place(state.s)
  }
  function idle(p, dt) {
    if (p.x < -7980 || p.x > -6940 || p.z > 3900 || p.z < 2500) {
      train?.show(false)
      return
    }
    if (!train) moveTrain()
    train.show(true)
    if (Math.hypot(p.x - stops[station].exit.x, p.z - stops[station].exit.z) < 80) train.animate(dt)
    for (let [i, q] of stops.entries()) {
      if (i !== station && Math.hypot(p.x - q.exit.x, p.z - q.exit.z) < 58) {
        station = i
        state.s = q.s
        moveTrain()
      }
    }
  }
  function close() {
    if (!mode) return
    mode = ''
    ui.hidden = true
    player.group.visible = true
    document.getElementById('hud').hidden = false
    reset()
  }
  function disembark() {
    const q = stops[station]
    state.s = q.s
    moveTrain()
    close()
    leave(q.platform || q.exit)
  }
  function emerge(end) {
    close()
    leave(arrival[end], end ? fromPassage : null)
  }
  function depart(direction) {
    if (!stops[station + direction]) direction *= -1
    Object.assign(state, { direction, speed: 0, target: station + direction, s: stops[station].s })
    mode = 'ride'
    yaw = pitch = 0
    noticeTime = 0
    railWhistle()
    signalTime = 0.76
  }
  const board = () => nextBoard(state, marked)
  function press(k) {
    if (k === 'KeyP') ui.hidden = !ui.hidden
    if (mode === 'walk') {
      if (k === 'Escape' || k === 'KeyE') emerge(k === 'Escape' ? origin : 1 - origin)
      return
    }
    if (k === 'Escape') {
      if (Math.abs(stops[state.target].s - state.s) < Math.abs(stops[station].s - state.s))
        station = state.target
      return disembark()
    }
    if (k === 'KeyQ') {
      view = (view + 1) % 3
      yaw = pitch = 0
    }
    if (mode === 'stop') {
      if (k === 'KeyE') return disembark()
      if (['KeyW', 'KeyA', 'KeyD'].includes(k)) depart(k === 'KeyA' ? -1 : k === 'KeyD' ? 1 : state.direction)
    } else if (k === 'Space' && signalTime <= 0) {
      signalTime = 0.54
      railWhistle()
      const d = board()
      if (Math.abs(d - state.s) <= 14) {
        marked.add(d)
        noticeTime = 1.65
        notice = 'Clear signal'
        if (!paid.has(d)) {
          paid.add(d)
          money(300)
          notice += '  + ֏300'
        }
      }
    }
  }
  ui.onclick = (e) => {
    const code = e.target.closest('[data-rail]')?.dataset.rail
    if (code) press(code)
  }
  function turn(dx, dy) {
    if (mode === 'walk') return walk.turn(dx, dy)
    yaw = clamp(yaw + dx, -1.75, 1.75)
    pitch = clamp(pitch + dy, -0.75, 0.78)
  }
  function hud() {
    const onFoot = mode === 'walk',
      stopped = mode === 'stop'
    const next = stops[stopped ? station : state.target]
    const title = onFoot ? (origin ? 'Սարյան' : 'Հրազդանի կիրճ') : next.hy
    const label = onFoot ? (origin ? 'Saryan St' : 'Hrazdan Gorge') : next.name
    const d = Math.round(onFoot ? walk.remaining(origin) : Math.abs(next.s - state.s))
    let nav =
      (onFoot ? '' : button('KeyQ', 'Q', 'View')) +
      button('KeyP', 'P', 'Photo') +
      button('Escape', 'Esc', onFoot ? 'Back' : 'Exit')
    let line,
      activity = ''
    if (onFoot) {
      line =
        '<span>' +
        (handheld.matches ? 'Push the stick up to walk' : 'WASD &nbsp; Walk &nbsp; · &nbsp; Shift &nbsp; Run') +
        '</span>' +
        button('KeyE', 'E', 'Skip to exit')
    } else if (stopped) {
      line =
        button('KeyE', 'E', 'Step off') +
        (station === 1
          ? button('KeyA', 'A', stops[0].name) + button('KeyD', 'D', stops[2].name)
          : button('KeyW', 'W', 'Return trip'))
    } else {
      const diff = (board() - state.s) * state.direction
      activity =
        noticeTime > 0
          ? notice
          : Number.isFinite(diff)
            ? Math.abs(diff) <= 14
              ? 'Sound the whistle!'
              : 'Whistle board  ·  ' + Math.round(diff) + ' m'
            : ''
      line =
        '<span>' +
        Math.round(state.speed * 3.6) +
        ' km/h</span><span>' +
        (handheld.matches ? '↑ Faster &nbsp; · &nbsp; ↓ Brake' : 'W &nbsp; Faster &nbsp; · &nbsp; S &nbsp; Brake') +
        '</span>' +
        button('Space', 'Space', 'Whistle')
    }
    const html =
      '<header><small>' +
      (onFoot ? 'KOND TUNNEL' : stopped ? 'AT THE PLATFORM' : 'CHILDREN’S RAILWAY') +
      '</small><strong>' +
      title +
      '</strong>' +
      label +
      (stopped ? '' : ' &nbsp; · &nbsp; ' + d + ' m') +
      '</header><nav>' +
      nav +
      '</nav><footer>' +
      (activity ? '<em>' + activity + '</em>' : '') +
      line +
      '</footer>'
    if (html !== prev) {
      ui.innerHTML = html
      prev = html
    }
  }
  function begin(q) {
    reset()
    ui.hidden = false
    document.getElementById('hud').hidden = true
    player.group.visible = false
    if (q.passage != null) {
      mode = 'walk'
      origin = q.passage
      walk ??= undergroundWalk()
      walk.start(origin)
    } else {
      station = q.station
      marked.clear()
      view = 0
      state.s = stops[station].s
      state.direction = station === 2 ? -1 : 1
      state.target = station
      yaw = pitch = 0
      moveTrain()
      if (station === 1) mode = 'stop'
      else depart(state.direction)
    }
    hud()
  }
  function film(dt, t) {
    const { s, direction: k } = state
    const tunnel = s > boreStart - 29 && s < boreEnd + 29
    const cab = view === 1 || tunnel
    let a, b, h, look
    if (cab) {
      a = track(s + k * 16.36, 0.19)
      b = track(s + k * 35, 0.19)
      h = 2.621
      look = 1.08
    } else if (view === 0) {
      a = track(s + k * 25.77, -k * 3.42)
      b = track(s + k * 9.49)
      h = 4.32
      look = 1.47
    } else {
      a = track(s - 4.37, -0.62)
      b = track(s + k * 0.76, 6.9)
      h = 2.138
      look = 1.73
    }
    camera.position.set(a.x, h, a.z)
    camera.lookAt(b.x, look, b.z)
    camera.rotation.reorder('YXZ')
    camera.rotation.y -= yaw
    camera.rotation.x += pitch
    camera.fov = cab ? 71 : view ? 76 : 54
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    sunlight(a.x, 1, a.z)
    world(camera, t)
    renderer.render(scene, camera)
  }
  function tick(dt, t) {
    soundscape(dt, 0, false, 0.1, true, true)
    if (mode === 'walk') {
      const end = walk.tick(held, dt)
      if (end !== null) return emerge(end)
    } else {
      turn(
        (held('ArrowRight') - held('ArrowLeft')) * dt * 1.39,
        (held('ArrowUp') - held('ArrowDown')) * dt * 1.23,
      )
      if (mode === 'ride') {
        signalTime -= dt
        noticeTime -= dt
        const arrived = advance(state, dt, held('KeyW'), held('KeyS'))
        train.place(state.s)
        const newJoint = Math.floor(state.s / 8.62)
        if (joint !== newJoint) {
          joint = newJoint
          tramSound(true)
          tramSound(false)
        }
        if (arrived) {
          station = state.target
          mode = 'stop'
          ui.hidden = false
          chime()
        }
      }
      train.animate(dt)
      film(dt, t)
    }
    hud()
  }
  return {
    idle,
    close,
    begin,
    press,
    tick,
    turn,
    blocked: (x, z, r) => byTrain(x, z, station, r),
    get active() {
      return !!mode
    },
    get steers() {
      return !ui.hidden && (mode === 'walk' || mode === 'ride')
    },
    get bare() {
      return !!mode && ui.hidden
    },
  }
}

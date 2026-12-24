import { clamp, renderer } from './engine.js'
import { actionSound, chime, soundscape } from './sound.js'
import { buildChamber } from './assemblyHall.js'
import { floorAt, inAisle, atMic, questions } from './chamberPlan.js'
import { handheld } from './hud.js'
import './assembly.css'
export function assemblyVisit(held, money, reset) {
  const panel = document.createElement('section')
  panel.id = 'assembly'
  panel.hidden = true
  document.body.appendChild(panel)
  // A touch screen has no keys to name.
  const btn = (code, s) =>
    '<button data-hall="' + code + '">' + (handheld.matches ? s.replace(/^\w+ &nbsp; /, '') : s) + '</button>'
  panel.innerHTML =
    '<header><strong>ԱԶԳԱՅԻՆ ԺՈՂՈՎ</strong>National Assembly · Open day</header><nav>' +
    btn('KeyQ', 'Q &nbsp; View') +
    btn('KeyP', 'P &nbsp; Photo') +
    btn('Escape', 'Esc &nbsp; Exit') +
    '</nav><footer aria-live="polite"></footer>'
  const message = panel.querySelector('footer')
  let hall,
    active = false,
    view,
    x,
    z,
    y,
    yaw,
    pitch,
    mode,
    i,
    score,
    choice,
    earned = 0,
    near = false
  const buttons = ['Digit1', 'Digit2', 'Digit3']
  function update() {
    let text
    if (mode === 'walk') {
      text = view
        ? btn('KeyQ', view === 1 ? 'Q &nbsp; Look from the rostrum' : 'Q &nbsp; Return to the aisle')
        : near
          ? btn('KeyE', 'E &nbsp; Take the Yerevan quiz')
          : '<b>Walk to the microphone</b> &nbsp; ' +
            (handheld.matches ? '' : 'W A S D &nbsp; · &nbsp; Drag to look')
    } else if (mode === 'done') {
      text =
        '<b>' +
        score +
        ' / ' +
        questions.length +
        ' correct</b> &nbsp; ' +
        (earned ? '֏ ' + earned + ' earned this session' : 'Try again for ֏ 500 per answer') +
        '<div>' +
        btn('KeyE', 'E &nbsp; Back to the aisle') +
        '</div>'
      hall.screen('ԵՐԵՎԱՆ', score + ' / ' + questions.length, 'YEREVAN QUIZ')
    } else {
      const [prompt, answers, right, hint] = questions[i]
      const answered = mode === 'show'
      hall.screen(
        'ԵՐԵՎԱՆ',
        answered ? answers[right] : i + 1 + ' / ' + questions.length,
        answered ? 'ANSWER' : 'YEREVAN QUIZ',
      )
      text = '<small>YEREVAN &nbsp; / &nbsp; ' + (i + 1) + ' OF ' + questions.length + '</small>'
      text += answered
        ? '<b>' +
          (choice === right ? 'Correct! ' : 'It’s ') +
          answers[right] +
          '.</b> ' +
          hint +
          '<div>' +
          btn('KeyE', i + 1 === questions.length ? 'E &nbsp; Finish' : 'E &nbsp; Next') +
          '</div>'
        : '<b>' +
          prompt +
          '</b><div>' +
          answers.map((a, k) => btn(buttons[k], k + 1 + ' &nbsp; ' + a)).join('') +
          '</div>'
    }
    message.innerHTML = text
  }
  function walk() {
    view = 0
    mode = 'walk'
    near = atMic(x, z)
    hall.screen('ՀԱՅԱՍՏԱՆԻ ՀԱՆՐԱՊԵՏՈՒԹՅՈՒՆ', 'ԱԶԳԱՅԻՆ ԺՈՂՈՎ', 'NATIONAL ASSEMBLY')
    update()
  }
  function press(k) {
    if (!active) return
    if (k === 'Escape') return close()
    if (k === 'KeyP') panel.hidden = !panel.hidden
    if (mode === 'walk') {
      if (k === 'KeyQ') {
        view = (view + 1) % 3
        update()
      }
      if (k === 'KeyE' && near && !view) {
        mode = 'ask'
        i = score = 0
        panel.hidden = false
        update()
        actionSound('confirm')
      }
    } else if (mode === 'ask' && buttons.includes(k)) {
      choice = buttons.indexOf(k)
      if (choice === questions[i][2]) {
        chime(true)
        score++
        if (earned < 500 * score) {
          money(500)
          earned += 500
        }
      } else actionSound('confirm')
      mode = 'show'
      update()
    } else if (mode === 'show' && k === 'KeyE') {
      mode = ++i === questions.length ? 'done' : 'ask'
      update()
    } else if (mode === 'done' && k === 'KeyE') walk()
  }
  panel.onclick = (e) => {
    const b = e.target.closest('button')
    if (b) {
      b.blur()
      press(b.dataset.hall)
    }
  }
  function close() {
    if (!active) return
    active = false
    panel.hidden = true
    document.getElementById('hud').hidden = false
    reset()
  }
  function turn(dx, dy) {
    if (view || mode !== 'walk') return
    yaw += dx
    pitch = clamp(pitch + dy, -1.18, 1.4)
  }
  return {
    get active() {
      return active
    },
    get steers() {
      return active && !panel.hidden && mode === 'walk' && !view
    },
    get bare() {
      return active && panel.hidden
    },
    close,
    press,
    turn,
    begin() {
      hall ??= buildChamber()
      active = true
      document.getElementById('hud').hidden = true
      panel.hidden = false
      x = 0
      z = 13.34
      y = 1.69 + floorAt(x, z)
      yaw = 0
      pitch = 0.001
      walk()
    },
    tick(dt) {
      soundscape(dt, 0, false, 0.09, true, true)
      const { eye, stage } = hall
      if (mode === 'walk' && view === 0) {
        turn(
          (held('ArrowRight') - held('ArrowLeft')) * dt * 1.69,
          (held('ArrowUp') - held('ArrowDown')) * dt * 1.29,
        )
        let a = held('KeyW') - held('KeyS'),
          b = held('KeyD') - held('KeyA')
        const d = (dt * (held('ShiftLeft', 'ShiftRight') ? 4.29 : 2.52)) / Math.max(1, Math.hypot(a, b))
        const nx = x + (a * Math.sin(yaw) + b * Math.cos(yaw)) * d,
          nz = z + (b * Math.sin(yaw) - a * Math.cos(yaw)) * d
        if (inAisle(nx, z)) x = nx
        if (inAisle(x, nz)) z = nz
        y += (floorAt(x, z) + 1.69 - y) * (1 - Math.exp(-dt * 15))
        eye.position.set(x, y, z)
        eye.rotation.set(pitch, -yaw, 0, 'YXZ')
        if (atMic(x, z) !== near) {
          near = !near
          update()
        }
      } else if (view === 1) {
        eye.position.set(5.01, 6.26, 12.45)
        eye.lookAt(0, 2.26, 0.85)
      } else {
        eye.position.set(0, 1.74, -0.895)
        eye.lookAt(0, 1.884, 9.6)
      }
      eye.aspect = renderer.domElement.width / renderer.domElement.height
      eye.fov = Math.max(view === 1 ? 53 : 61, Math.min(91, 72 / eye.aspect))
      eye.updateProjectionMatrix()
      renderer.render(stage, eye)
    },
  }
}

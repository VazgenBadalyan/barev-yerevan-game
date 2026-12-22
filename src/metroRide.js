import { stations, journey } from './metroPlan.js'
import { metroWorld } from './metroWorld.js'
import { metroSound, soundscape } from './sound.js'
import './metro.css'

export function metroRide(renderer, held, leave) {
  const ui = document.createElement('section')
  ui.id = 'metroRide'
  ui.hidden = true
  ui.setAttribute('aria-label', 'Yerevan Metro')
  document.body.appendChild(ui)
  let ride,
    draw,
    sound,
    last,
    pan = 0,
    pitch = 0
  const hud = document.getElementById('hud')
  function close() {
    if (!ride) return
    sound()
    ride = null
    ui.hidden = true
    hud.hidden = false
  }
  function begin(origin) {
    draw ??= metroWorld()
    sound = metroSound()
    ride = journey(origin)
    hud.hidden = true
    ui.hidden = false
    last = ''
    pan = pitch = 0
  }
  function press(k) {
    if (!ride) return
    if (k === 'KeyP') ui.hidden = !ui.hidden
    if (k === 'Escape') ride.cancel()
    if (k === 'KeyE' || k === 'Enter' || k === 'Space') ride.press()
    if (/^Digit[123]$/.test(k)) ride.select(Number(k.at(-1)) - 1)
  }
  ui.onclick = (e) => {
    const b = e.target.closest('button')
    if (b) {
      press(b.dataset.key)
      b.blur()
    }
  }
  function button(key, text) {
    return (
      '<button data-key="' +
      key +
      '"><b>' +
      key.replace(/Digit|Key/, '').replace('Escape', 'Esc') +
      '</b>' +
      text +
      '</button>'
    )
  }
  function update(s) {
    const { from, to, phase, onTrain, next, leaving } = s
    const rolling = phase === 'travel',
      exit = phase === 'exit',
      stop = phase === 'stop'
    const choice = !onTrain && phase !== 'board'
    const station = stations[rolling ? next : from]
    const title = rolling
      ? 'Next stop'
      : phase === 'arrive'
        ? 'Train arriving'
        : onTrain
          ? 'Now at'
          : 'Platform'
    let controls = choice
      ? stations.map((q, i) => (i === from ? '' : button('Digit' + (i + 1), q.name))).join('')
      : rolling
        ? button('KeyE', 'Skip ride')
        : exit || stop
          ? button('KeyE', 'Get off')
          : ''
    let note = choice
      ? s.queued
        ? 'Boarding for ' + stations[to].name
        : 'Choose a destination'
      : exit
        ? 'You’ve arrived'
        : stop
          ? 'Continuing to ' + stations[to].name
          : phase === 'alight'
            ? 'To the street'
            : phase === 'close'
              ? 'Doors closing'
              : phase === 'board'
                ? 'Boarding for ' + stations[to].name
                : phase === 'open'
                  ? 'Doors opening'
                  : leaving
                    ? 'Getting off at the next stop'
                    : 'To ' + stations[to].name
    if (choice) controls += button('Escape', 'Leave')
    const html =
      '<header><strong>Մ</strong><div><small>' +
      title +
      ' &nbsp; / &nbsp; ' +
      station.hy +
      '</small><h2>' +
      station.name +
      '</h2></div></header>' +
      '<footer><span>' +
      note +
      '</span>' +
      controls +
      '</footer>'
    if (last !== html) {
      ui.innerHTML = last = html
    }
  }
  function turn(dx, dy) {
    pan = Math.max(-Math.PI, Math.min(Math.PI, pan - dx))
    pitch = Math.max(-0.92, Math.min(0.68, pitch + dy))
  }
  function tick(dt) {
    ride.step(dt)
    const s = ride.state
    if (s.phase === 'outside') {
      close()
      const { name, exit } = stations[s.from]
      leave(exit, name)
      return
    }
    if (s.phase === 'board' || s.phase === 'alight' || (s.phase === 'travel' && s.progress > 0.72)) {
      pan *= Math.exp(-5 * dt)
      pitch *= Math.exp(-5 * dt)
    }
    turn((Number(held('KeyD')) - Number(held('KeyA'))) * dt * 1.73, 0)
    update(s)
    soundscape(dt, 0, false, 0, false, true)
    sound(s, dt)
    draw(s, dt, renderer, pan, pitch)
  }
  return {
    begin,
    press,
    tick,
    turn,
    close,
    get active() {
      return !!ride
    },
    get state() {
      return ride?.state
    },
  }
}

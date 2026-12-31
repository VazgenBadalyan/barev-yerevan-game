import { avenueAngle, avenuePoint } from './northPlan.js'
import { arnoStop } from './babajanyanPlan.js'
import { stairVisit, saryanFloor } from './saryanPlan.js'
import { hill } from './sites.js'
import { angle, overlook } from './republicPlan.js'
import { evening, show } from './squareShow.js'
import { keepsake } from './keepsake.js'
import './homecoming.css'

export const stops = [
  {
    name: 'Republic Square',
    hy: 'Հանրապետության հրապարակ',
    message: '«Հասա՞ր» Did you get there? Show me the fountains with the lights on.',
    task: 'Light the fountains',
    key: 'Y',
    spot: { ...overlook, yaw: angle + 0.031, pitch: 0.175 },
    ready: () => show.active && evening.value > 0.86,
    delay: 1.45,
  },
  {
    name: 'Northern Avenue',
    hy: 'Հյուսիսային պողոտա',
    message: 'I told Lilit you’d be here. That’s her by the planter. Wave!',
    task: 'Wave to Lilit',
    key: 'F',
    spot: { ...avenuePoint(5, 316), yaw: avenueAngle + 0.34, pitch: 0.064 },
    ready: (s) => s.wave > 0,
    delay: 0.97,
  },
  {
    name: 'Swan Lake',
    hy: 'Կարապի լիճ',
    message: 'Your grandpa used to stop here for a song. Let me hear Arno’s piano.',
    task: 'Listen by the piano',
    key: 'E',
    spot: arnoStop.lookout,
    ready: (s) => s.pianoTime > 0,
    delay: 1.89,
  },
  {
    name: 'Saryan Street',
    hy: 'Սարյան փողոց',
    message: 'Remember racing up these steps? First one to the landing got the last gata.',
    task: 'Climb to the landing',
    key: 'W',
    spot: stairVisit.lookout,
    ready: (s) => saryanFloor(s.p.x, s.p.z) >= 1.85,
    delay: 0,
  },
  {
    name: 'Cascade',
    hy: 'Կասկադ',
    message: 'One last thing, ջան. Turn around. Can you see Ararat today?',
    task: 'Look back at Ararat',
    key: 'Q',
    spot: { ...hill.world(-19, -221), yaw: hill.angle, pitch: 0.044 },
    ready: (s) => s.look > 0.965,
    delay: 0.43,
  },
]

export function homecoming({ request, travel, action, chime, open }) {
  const hud = document.getElementById('hud')
  const launch = document.createElement('button')
  launch.id = 'backHome'
  launch.hidden = true
  launch.innerHTML = 'Back in Yerevan <span>5 stops　→</span>'
  document.getElementById('goal').after(launch)
  const panel = document.createElement('section')
  panel.id = 'homeTrip'
  panel.hidden = true
  panel.setAttribute('aria-label', 'Back in Yerevan')
  panel.innerHTML =
    '<div><small></small><button aria-label="Leave trip" title="Free roam">×</button></div><h2></h2><p></p><button class="tripTask"></button>'
  hud.appendChild(panel)
  const button = panel.querySelector('.tripTask')
  let index = -1,
    timer = 0,
    view = 0,
    walk = false,
    frames = [],
    status = ''
  const exit = () => {
    panel.hidden = true
    hud.classList.remove('travelling')
    index = -1
    view = 0
    walk = false
    frames = []
  }
  function render(mode) {
    if (status === mode) return
    status = mode
    const q = stops[index]
    const done = mode === 'done'
    panel.querySelector('small').textContent =
      (done ? '✓ PHOTO ' : 'ՄԱՄ  /  MOM    ') + (index + 1) + ' / ' + stops.length
    panel.querySelector('h2').textContent = q.name
    panel.querySelector('p').textContent = done
      ? index === 4
        ? 'Վա՜յ, Արարատս։ Save this one for me.'
        : q.hy + '  ·  Photo saved to your postcard'
      : q.message
    const go =
      mode === 'return'
        ? 'Back to this spot'
        : done
          ? index === 4
            ? 'See your postcard'
            : stops[index + 1].name + '　→'
          : q.task
    const key = mode === 'ready' ? (q.key === 'W' || q.key === 'Q' ? 'Hold ' : '') + q.key : 'Enter'
    button.textContent = go
    const k = document.createElement('kbd')
    k.textContent = key
    button.prepend(k)
  }
  function visit(i, walking = false, fresh = false) {
    // The old postcard and stop survive a cancelled download. Suppress
    // warp's trip exit only during the synchronous arrival itself.
    if (request(stops[i].spot, stops[i].name, () => visit(i, walking, fresh))) return
    if (fresh) frames = []
    index = -1
    view = timer = 0
    walk = walking
    status = ''
    travel({ ...stops[i].spot, visit: true })
    index = i
    launch.hidden = true
    panel.hidden = false
    hud.classList.add('travelling')
    render(i < frames.length ? 'done' : 'ready')
  }
  function start() {
    visit(0, false, true)
  }
  function advance() {
    if (index < 0) return
    if (status === 'return') return visit(index)
    if (status === 'done') {
      if (index + 1 < stops.length) return visit(index + 1)
      const card = keepsake(frames, stops)
      exit()
      open(card)
      return
    }
    if (index === 3) {
      visit(3, true)
    } else if (index === 4) view = 2.5
    else if (index !== 0 || !show.active) action('Key' + stops[index].key)
  }
  launch.onclick = () => {
    launch.blur()
    start()
  }
  button.onclick = () => {
    button.blur()
    advance()
  }
  panel.querySelector('button').onclick = exit
  return {
    start,
    advance,
    exit,
    get active() {
      return index >= 0
    },
    get looking() {
      return view > 0
    },
    autoWalk(manual) {
      if (manual) walk = false
      return walk
    },
    offer(on) {
      if (launch.hidden === on) launch.hidden = !on
    },
    tick(s, canvas) {
      if (index < 0) return
      view = Math.max(0, view - s.dt)
      if (s.driving) {
        exit()
        return
      }
      const stop = stops[index]
      if (index < frames.length) return
      const d = Math.hypot(s.p.x - stop.spot.x, s.p.z - stop.spot.z)
      if (d > (index === 3 ? 22 : index === 0 ? 26 : index === 4 ? 16 : 3.8)) {
        walk = false
        timer = 0
        render('return')
        return
      }
      render('ready')
      if (!stop.ready(s)) {
        timer = 0
        return
      }
      timer += s.dt
      if (timer < stop.delay) return
      walk = false
      // Copy during the render frame. No preserved WebGL buffer or readback in free roam.
      const image = document.createElement('canvas')
      image.width = Math.min(canvas.width, index === 4 ? 1920 : 680)
      image.height = Math.round((image.width * canvas.height) / canvas.width)
      image.getContext('2d').drawImage(canvas, 0, 0, image.width, image.height)
      frames.push(image)
      render('done')
      if (!s.pianoTime) chime()
    },
  }
}

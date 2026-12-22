import { frame } from './sites.js'
import { lower, courtSite, metroFlights, pointOnFlight, nearMetro } from './metroCourt.js'
import { elevation } from './elevation.js'
import { upperSites } from './upperPlan.js'
import { boulevardSites } from './baghramyanPlan.js'

function station(name, hy, site, depth, reach) {
  const court = site === courtSite
  const f = court ? site : frame(site.x - 6000, site.z + 3000, site.angle)
  const x = court ? 3.75 : 0
  const p = f.world(x, depth)
  const yaw = f.angle + (court ? Math.PI : 0)
  const door = { ...p, y: court ? lower : elevation(p.x, p.z), visit: true, yaw, pitch: 0.015 }
  // Clear the vestibule, with enough pavement left to turn back and reboard.
  const out = f.world(x, depth + (court ? -1.79 : 1.79))
  const exit = { ...door, ...out, yaw: yaw + Math.PI, y: court ? lower : elevation(out.x, out.z) }
  return { name, hy, door, exit, reach, f, x, depth }
}

export const stations = [
  station(
    'Marshal Baghramyan',
    'Մարշալ Բաղրամյան',
    boulevardSites.find((q) => q.key === 'station'),
    4.2,
    6.8,
  ),
  station(
    'Yeritasardakan',
    'Երիտասարդական',
    upperSites.find((q) => q.key === 'metro'),
    4,
    5.5,
  ),
  station('Republic Square', 'Հանրապետության հրապարակ', courtSite, 21.8, 8.84),
]
export const metroVisits = stations.map(({ name, hy, door }, i) => ({
  ...door,
  name: 'Metro ride · ' + name,
  hy: 'Մետրո · ' + hy,
  aliases: i === 2 ? ['Metro ride', 'Ride the Metro', 'Մետրո'] : [],
  walk: [door],
  lookout: door,
  hint: 'Yerevan Metro',
}))

const heads = metroFlights.map(q => ({
  ...courtSite.world(...pointOnFlight(q,1.55)), y: 2.2, label: 'Walk down to the Metro',
}))
const doors = stations.map(({door}) => ({ ...door, y: door.y + 2.82, label: 'Metro entrance' }))

// A short-range walking cue, only on the approach side and on the same
// level. At the doors the existing E prompt takes over.
export function metroApproach(p) {
  if (nearMetro(p.x,p.z)) {
    const q = courtSite.local(p.x,p.z)
    if (p.y > -1.7) {
      for (let i=0; i<metroFlights.length; i++) {
        const f = metroFlights[i], x=q.x-f.x, z=q.z-f.z
        const u=x*f.dx+z*f.dz, v=x*f.dz-z*f.dx
        if (u>=-17 && u<2.3 && Math.abs(v) < f.half+5.25) return heads[i]
      }
    } else if (p.y < -4.5 && q.z > -10 && platformAt(p) < 0) return doors[2]
  }
  for (let i=0; i<2; i++) {
    const { door, f, depth, reach } = stations[i]
    if (Math.abs(p.x-door.x)>22 || Math.abs(p.z-door.z)>22 || Math.abs(p.y-door.y)>3) continue
    const q=f.local(p.x,p.z)
    if (q.z>depth && q.z<depth+18 && Math.abs(q.x)<reach+4 && platformAt(p)<0) return doors[i]
  }
  return null
}

export function platformAt(p) {
  return stations.findIndex(({ door, f, x, depth, reach }) => {
    if (Math.abs(p.x - door.x) > 11 || Math.abs(p.z - door.z) > 11 || Math.abs(p.y - door.y) > 1.1)
      return false
    const q = f.local(p.x, p.z)
    const offset = (q.z - depth) * (f === courtSite ? -1 : 1)
    return Math.abs(q.x - x) < reach && offset > -4.15 && offset < 2.15
  })
}
// The glass, shelves and handles project beyond the mapped wall. Clip the
// camera against their plane when someone turns with their back to the door.
export function lobbyCamera(p, dx, dz) {
  const i = platformAt(p)
  if (i < 0) return 1
  const { door } = stations[i]
  const nx = Math.sin(door.yaw),
    nz = -Math.cos(door.yaw)
  const towards = nx * dx + nz * dz
  if (towards <= 0) return 1
  const room = 2.62 - (p.x - door.x) * nx - (p.z - door.z) * nz
  return Math.max(0, Math.min(1, room / towards))
}
export const seconds = {
  arrive: 3.65,
  open: 1.04,
  board: 2.7,
  close: 1.64,
  travel: 9.8,
  alight: 2.3,
  stop: 2.6,
}
export function journey(origin) {
  let from = origin,
    to = origin === 2 ? 1 : origin + 1,
    phase = 'arrive',
    time = 0,
    onTrain = false,
    queued = false,
    leaving = false
  const change = (name) => {
    phase = name
    time = 0
  }
  const next = () => from + Math.sign(to - from)
  function board() {
    if (phase === 'choose') change('board')
    else if (!onTrain) queued = true
  }
  return {
    get state() {
      return {
        from,
        to,
        next: next(),
        phase,
        time,
        onTrain,
        leaving,
        queued,
        through: origin !== from,
        progress: Math.min(time / (seconds[phase] || 1), 1),
      }
    },
    select(i) {
      if (!onTrain && phase !== 'board' && stations[i] && i !== from) {
        to = i
        board()
      }
    },
    press() {
      if (phase === 'exit') change('alight')
      else if (phase === 'stop') {
        to = from
        change('alight')
      } else if (phase === 'travel') time = seconds.travel
      else board()
    },
    cancel() {
      if (!onTrain || phase === 'stop' || phase === 'exit') change('outside')
      else if (phase !== 'alight') leaving = true
    },
    step(dt) {
      time += dt
      if (!(time >= seconds[phase])) return
      switch (phase) {
        case 'arrive':
          change('open')
          break
        case 'open':
          change(onTrain ? (to === from || leaving ? 'exit' : 'stop') : queued ? 'board' : 'choose')
          break
        case 'board':
          onTrain = true
          change('close')
          break
        case 'stop':
          change('close')
          break
        case 'close':
          change('travel')
          break
        case 'travel':
          from = next()
          change('open')
          break
        case 'alight':
          change('outside')
          break
      }
    },
  }
}

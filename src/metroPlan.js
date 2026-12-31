import { frame } from './sites.js'
import { lower, courtSite, metroFlights, pointOnFlight, nearMetro } from './metroCourt.js'
import { elevation } from './elevation.js'
import { entrance as youthEntrance } from './metroGateYouthPlan.js'
import { marshal } from './metroGateBaghramyanPlan.js'
import { friendship } from './metroGateBarekamutyunPlan.js'
import { davidDoors } from './metroGateDavidPlan.js'
import { andranikDoor } from './metroGateAndranikPlan.js'

// id: the stop on the line (metroLine.js) that lies behind this door.
function station(id, name, hy, site, depth, reach) {
  const court = site === courtSite
  const f = court ? site : frame(site.x - 6000, site.z + 3000, site.angle)
  const x = court ? 3.75 : 0
  const p = f.world(x, depth)
  const yaw = f.angle + (court ? Math.PI : 0)
  const door = { ...p, y: court ? lower : elevation(p.x, p.z), visit: true, yaw, pitch: 0.015 }
  // Clear the vestibule, with enough pavement left to turn back and reboard.
  const out = f.world(x, depth + (court ? -1.79 : 1.79))
  const exit = { ...door, ...out, yaw: yaw + Math.PI, y: court ? lower : elevation(out.x, out.z) }
  return { id, name, hy, door, exit, reach, f, x, depth }
}

// A street door of another station. door is where one stands before the glass, yaw the way
// one looks there; exit is where one comes out, looking away from the door. reach: half the
// width of the doors. heads: the tops of the stairs, where a sign tells you to walk down.
// gate: which of several ways out of the same station (metroVisit.js). walk: the way down.
export function street({ id, name, hy, gate = 0, x, z, y, yaw, reach = 3, heads = [], walk = [], label = 'Metro entrance', side, back = 1.79, turn = Math.PI }) {
  const f = frame(x, z, yaw), out = { x: x - Math.sin(yaw) * back, z: z + Math.cos(yaw) * back }
  const door = { x, y, z, visit: true, yaw, pitch: 0.015 }
  return { id, name, hy, gate, door, exit: { ...door, ...out, yaw: yaw + turn }, reach, f, x: 0, depth: 0, heads, walk: [...walk, door], label, side }
}
// Stations in the wider city whose halls above the ground are not built yet: one comes out on
// the pavement nearest to the real one, beside a sign of the metro (metroGates.js).
// y is written down, for the ground out there comes long after this list.
export const signs = [
  { id: 'gortsaranain', name: 'Gortsaranain', hy: 'Գործարանային', x: -7449.3, z: 7964.8, y: -76.78, yaw: 0.77 },
  { id: 'shengavit', name: 'Shengavit', hy: 'Շենգավիթ', x: -8482.6, z: 7457, y: -94.21, yaw: 0.31 },
  { id: 'nzhdeh', name: 'Garegin Nzhdeh Square', hy: 'Գարեգին Նժդեհի Հրապարակ', x: -8704, z: 6801.3, y: -68.41, yaw: 0.79 },
  { id: 'charbakh', name: 'Charbakh', hy: 'Չարբախ', x: -9751.5, z: 7901.6, y: -106.53, yaw: -2.45 },
].map((q) => ({ ...q, reach: 1.7 }))
export const stations = [
  // Down a stair beside the avenue, below the bridge. See metroGateBaghramyanPlan.js.
  street({
    id: 'baghramyan',
    name: 'Marshal Baghramyan',
    hy: 'Մարշալ Բաղրամյան',
    ...marshal.door,
    reach: marshal.reach,
    heads: marshal.heads,
    walk: marshal.walk,
  }),
  street({ id: 'yeritasardakan', name: 'Yeritasardakan', hy: 'Երիտասարդական', ...youthEntrance }),
  station('republic', 'Republic Square', 'Հանրապետության հրապարակ', courtSite, 21.8, 4.2),
  // The two ends of the passage under the railway: Sevan street, then the railway station.
  ...davidDoors.map((q) => street({ id: 'david', name: 'Sasuntsi David', hy: 'Սասունցի Դավիթ', ...q })),
  street({ id: 'andranik', name: 'Zoravar Andranik', hy: 'Զորավար Անդրանիկ', ...andranikDoor }),
  street({ id: 'barekamutyun', name: 'Barekamutyun', hy: 'Բարեկամություն', ...friendship.door, reach: friendship.reach, heads: friendship.heads, walk: friendship.walk }),
  ...signs.map(street),
]
// side: [English, Armenian] words that tell the second way out of a station from the first.
export const metroVisits = stations.map(({ name, hy, door, walk = [door], side = ['', ''] }, i) => ({
  ...door,
  name: 'Metro ride · ' + name + side[0],
  hy: 'Մետրո · ' + hy + side[1],
  aliases: i === 2 ? ['Metro ride', 'Ride the Metro', 'Մետրո'] : [],
  walk,
  lookout: door,
  hint: 'Yerevan Metro',
}))

const heads = metroFlights.map(q => ({
  ...courtSite.world(...pointOnFlight(q,1.55)), y: 2.2, label: 'Walk down to the Metro',
}))
const doors = stations.map(({ door, label = 'Metro entrance' }) => ({ ...door, y: door.y + 2.82, label }))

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
  for (let i=0; i<stations.length; i++) {
    if (i === 2) continue
    const { door, f, depth, reach, heads: tops = [] } = stations[i]
    for (const q of tops) if (Math.hypot(p.x-q.x, p.z-q.z) < (q.near ?? 11) && Math.abs(p.y-q.y+2.2) < 1.6) return { label: 'Walk down to the Metro', ...q }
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

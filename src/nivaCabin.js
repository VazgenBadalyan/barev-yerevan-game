// The inside of the Niva you drive yourself: seats, wheel, dashboard and headlining of
// niva.js, glass one can look through, and you at the wheel. The fleet paints a cabin on
// its windows, see carPaint.js. For the one car with this cabin it leaves them out.
import * as T from 'three'
import { nivaShape, nivaStep } from './niva.js'
import { inside } from './carNiva.js'
import { clearGlass, finish } from './carFinish.js'

// The triangles for which the test is true for all three corners.
function some(g, test) {
  const { position: p } = g.attributes,
    from = g.index.array,
    kept = []
  for (let i = 0; i < from.length; i += 3) if ([0, 1, 2].every((k) => test(p.getX(from[i + k]), p.getY(from[i + k]), p.getZ(from[i + k])))) kept.push(from[i], from[i + 1], from[i + 2])
  const part = new T.BufferGeometry()
  for (const [name, a] of Object.entries(g.attributes)) part.setAttribute(name, a)
  part.setIndex(kept)
  return part
}
const made = {}
const parts = (kind) => (made[kind] ??= { seats: some(nivaShape(kind).fittings, inside), panes: some(nivaShape(kind).glass, (x, y) => y > 0.95) })
let stuff

export function nivaCabin() {
  const root = new T.Group()
  root.name = 'Niva cabin'
  root.visible = false
  const now = parts('far'),
    seats = new T.Mesh(now.seats, (stuff ??= finish())),
    panes = new T.Mesh(now.panes, clearGlass())
  seats.name = 'Niva seats'
  panes.name = 'Niva windows'
  panes.renderOrder = 1
  root.add(seats, panes)
  let who = null
  return {
    root,
    // The seated figure, or null when nobody sits here.
    sit(driver) {
      // The same player may already be sitting in a different Niva.
      if (who !== driver && who?.parent === root) root.remove(who)
      if (driver && driver.parent !== root) root.add(driver)
      who = driver
      root.visible = !!driver
    },
    // The careful shape is made a step at a time, so nothing stops for it.
    careful() {
      if (seats.geometry === made.near?.seats || nivaStep('near')) return
      const next = parts('near')
      seats.geometry = next.seats
      panes.geometry = next.panes
    },
  }
}

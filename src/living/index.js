// Hand-built stretches of street. Each lives in a file of its own in streets/,
// see README.md. A file that fails is left out, and the old street stays.
import { onRegion } from '../cityStream.js'
import { warmUp, smoothGraphics } from '../engine.js'
import { aramParking } from '../aramCourts.js'
import { frame } from '../sites.js'
import { east, south, streets } from '../streets.js'
import { accept, piecesOn, reset, survey, wanted } from './plan.js'
import { parkedCars } from './cars.js'
import { files } from './load/list.js'
import { LivingTile, sample } from './tiles.js'

const nameFrom = (path) => path.slice(path.lastIndexOf('/') + 1, -3)

// Called once while the city is built, before anybody walks or drives in it.
// Gives back what has to run every frame.
export async function livingStreets() {
  reset()
  const paths = Object.fromEntries(Object.keys(files).map((path) => [nameFrom(path), path]))
  const names = wanted(Object.keys(paths), location.search),
    ask = new URLSearchParams(location.search).get('living')
  if (ask && ask !== '0' && !names.length) console.error('There is no living street "' + ask + '"')
  const found = await Promise.all(
    names.map(async (name) => {
      try {
        const file = files[paths[name]]
        return [name, typeof file === 'function' ? await file() : file]
      } catch (e) {
        console.error('Living street "' + name + '" is left out, its file does not load:', e)
      }
    }),
  )
  const loaded = new Map(found.filter(Boolean))
  const cars = []
  // At build time the whole map is present for the dry run. A piece keeps
  // its original index so that only the visible tile needs real geometry.
  if (streets.detail && !ask) {
    cars.push(...streets.cues.parking)
    onRegion(net => {
      reset()
      for (const row of net.detail.living) {
        const module = loaded.get(row.name)
        if (!module) continue
        const pieces = row.pieces.map(([key, walls], i) => ({
          name:row.name, module, key, walls, place:module.places[i],
        }))
        accept({ ...row, module, pieces, walls:new Map(row.walls) })
        net.localSite(frame(0,0,0), row.solids)
      }
    })
  } else {
    // Keep the single-street developer preview and the unpaged city.
    for (const [name, module] of loaded) {
      try {
        const s = survey(name, module, streets)
        accept(s)
        streets.registerSite(frame(0,0,0), s.solids)
        cars.push(...s.cars)
      } catch (e) {
        console.error('Living street "' + name + '" is left out:', e)
      }
    }
  }
  for (const { x, z, yaw, type, tone, drive } of cars) if (drive) aramParking.push([x - east, z - south, yaw, type, tone])
  if (!loaded.size) return () => {}
  const mine = new Map()
  let showCars = () => {}
  try {
    if (cars.length) showCars = parkedCars(cars.filter(c => !c.drive))
    warmUp(sample()).catch(() => {})
  } catch (e) {
    console.error('Living streets go without parked cars:', e)
  }
  return (p, tiles) => {
    for (const [key, tile] of mine)
      if (!tiles.has(key)) {
        tile.dispose()
        mine.delete(key)
      }
    for (const key of tiles.keys()) if (!mine.has(key) && piecesOn(key).length) mine.set(key, new LivingTile(key, piecesOn(key)))
    const start = performance.now()
    const waiting = [...mine.values()].filter((t) => !t.ready).sort((a, b) => a.away(p) - b.away(p))
    // Next to the player at once, far away a few thousandths of a second a frame.
    for (const tile of waiting) while (!tile.ready && (tile.away(p) < 90 || performance.now() - start < 4)) tile.step()
    for (const tile of mine.values()) if (tile.ready) tile.look(p, smoothGraphics ? 0.7 : 1)
    showCars(p, smoothGraphics ? 75 : 120)
  }
}
// A stretch that is being edited must not reload everybody else's page.
import.meta.hot?.accept(() => {})

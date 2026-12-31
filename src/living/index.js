// Hand-built stretches of street. Each lives in a file of its own in streets/,
// see README.md. A file that fails is left out, and the old street stays.
import { onRegion } from '../cityStream.js'
import { aramParking } from '../aramCourts.js'
import { frame } from '../sites.js'
import { take } from '../breaking.js'
import { fallbackSolids, nearbyStreets } from './nearby.js'
import { phone, warmUp, smoothGraphics } from '../engine.js'
import { east, south, streets, size } from '../streets.js'
import { accept, piecesOn, reset, survey, wanted } from './plan.js'
import { parkedCars } from './cars.js'
import { files } from './load/list.js'
import { late } from '../lateCode.js'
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
  const paged = streets.detail && !ask
  const code = {}
  const nearby = nearbyStreets(name => (code[name] ??= late(files[paths[name]]))(), size, phone ? 496 : 528)
  let lastX = Infinity, lastZ = Infinity
  function approach(p) {
    lastX = p.x
    lastZ = p.z
    return nearby.prepare(streets.detail.living, p)
  }
  const cars = [], carWalls = []
  let showCars = () => {}
  function collectWalls(solids) {
    for (const o of solids) if (o.living === 'car') carWalls.push(o)
  }
  // At build time the whole map is present for the dry run. A piece keeps
  // its original index so that only the visible tile needs real geometry.
  if (paged) {
    await approach(streets.spawn)
    cars.push(...streets.cues.parking)
    onRegion(net => {
      reset()
      carWalls.length = 0
      lastX = Infinity
      for (const row of net.detail.living) {
        const pieces = row.pieces.map(([key, walls], i) => ({
          name: row.name, key, walls,
          get fallback() { return fallbackSolids(row, size, i) },
          get module() { return nearby.modules.get(row.name) },
          get place() { return this.module?.places[i] },
        }))
        accept({ ...row, pieces, walls:new Map(row.walls) })
        net.localSite(frame(0,0,0), row.solids)
        collectWalls(row.solids)
      }
      showCars.bindWalls?.(carWalls)
    })
  } else {
    // Keep the single-street developer preview and the unpaged city.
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
    for (const [name, module] of loaded) {
      try {
        const s = survey(name, module, streets)
        accept(s)
        streets.registerSite(frame(0,0,0), s.solids)
        collectWalls(s.solids)
        cars.push(...s.cars)
      } catch (e) {
        console.error('Living street "' + name + '" is left out:', e)
      }
    }
  }
  for (const { x, z, yaw, type, tone, drive } of cars) if (drive) aramParking.push([x - east, z - south, yaw, type, tone])
  if (!paged && !names.length) return Object.assign(() => {}, {ready: () => true})
  const mine = new Map()
  try {
    if (cars.length) showCars = parkedCars(cars.filter(c => !c.drive))
    showCars.bindWalls?.(carWalls)
    warmUp(sample()).catch(() => {})
  } catch (e) {
    console.error('Living streets go without parked cars:', e)
  }
  function update(p, tiles) {
    if (paged && Math.hypot(p.x-lastX, p.z-lastZ) >= 32) approach(p)
    for (const [key, tile] of mine)
      if (!tiles.has(key) || tile.missing?.some(piece => piece.module)) {
        tile.dispose()
        mine.delete(key)
      }
    for (const key of tiles.keys()) if (!mine.has(key) && piecesOn(key).length && update.ready(key)) mine.set(key, new LivingTile(key, piecesOn(key)))
    const start = performance.now()
    const waiting = [...mine.values()].filter((t) => !t.ready).sort((a, b) => a.away(p) - b.away(p))
    // Next to the player at once, far away a few thousandths of a second a frame.
    for (const tile of waiting) while (!tile.ready && (tile.away(p) < 90 || performance.now() - start < 4)) tile.step()
    for (const tile of mine.values()) if (tile.ready) tile.look(p, smoothGraphics ? 0.7 : 1)
    showCars(p, smoothGraphics ? 75 : 120)
  }
  update.retire = () => {
    showCars.retire?.()
    for (const tile of mine.values()) take(tile.name)
    mine.clear()
    reset()
  }
  update.ready = key => !paged || nearby.ready(piecesOn(key))
  if (paged) update.prepare = (net, p) => nearby.prepare(net.detail.living, p)
  return update
}
// A stretch that is being edited must not reload everybody else's page.
import.meta.hot?.accept(() => {})

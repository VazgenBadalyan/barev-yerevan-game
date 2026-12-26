import { venuePrep } from './venuePrep.js'
import { renderer, camera, phone } from './engine.js'
import { whenNear } from './whenNear.js'
import { nalbandyanDetails } from './nalbandyanDetails.js'
import { makeMyHotel } from './myHotel.js'
import { island } from './sakharovPlan.js'
import { sakharov } from './sakharov.js'
import { albaHotel } from './albaHotel.js'
import { hillside } from './demirchyan.js'
import { lane18 } from './isahakyanPlan.js'
import { backOfEighteen } from './isahakyanCourt.js'
import { makeDavtashen } from './davtashenBridge.js'
import { makeKievyan } from './kievyanBridge.js'
import { squareArt as aznavourArt } from './aznavourArt.js'
import { zodiacGarden } from './zodiac.js'
import { victoryBridge } from './victoryBridge.js'
import { operaSculptures } from './operaSculptures.js'
import { shahumyan } from './shahumyan.js'
import { fountainCourt } from './metroFountain.js'
import { kondLanes } from './kondLanes.js'
import { stationFountain } from './david.js'
import { parkBoard } from './chessCorner.js'
import { fair } from './vernissage.js'
import { gardenSites } from './gardenSites.js'
import { gardens } from './gardens.js'
import { civicBuildings } from './civic.js'
import { entrance } from './lavashFront.js'
import { fabrics, roomLight } from './diningMaterials.js'
import { diningRoom, lavashVenue } from './diningRoom.js'
import { lambada, trenchDepth } from './elevation.js'
import * as T from 'three'
import { lavash, frame } from './sites.js'
import { streets, east, south } from './streets.js'
import { sarian, saryanStair } from './saryanPlan.js'
import { dolmama } from './pushkinPlan.js'
import { elevation } from './elevation.js'
import {
  scene,
  tree,
  flush,
  box,
  cyl,
  orb,
  mat,
  PI,
  TAU,
  mesh,
  std,
  label,
  decal,
  solid,
  obstacles,
  withSeed,
} from './engine.js'
import { Stone, masonry } from './stonework.js'

// Republic Square, where everybody arrives. Further than this from it, a phone
// waits with a place until the player comes near.
const arrivalPoint = { x: east - 207, z: south + 815 },
  atHand = 450

function build(site, name, draw, datum) {
  const { x, z } = site.origin,
    h = datum ?? elevation(x, z)
  const o = new T.Group()
  o.name = name
  o.position.set(x, h, z)
  o.rotation.y = -site.angle
  const fill = () => {
    flush()
    const start = scene.children.length,
      n = obstacles.length
    withSeed(625, draw)
    flush()
    const parts = scene.children.slice(start)
    if (parts.length) o.add(...parts)
    const walls = obstacles.splice(n)
    for (const w of walls) w.top += h
    streets.registerSite(site, walls)
  }
  // Part of another place, which puts it where it belongs afterwards.
  const loose = !x && !z
  if (phone && !loose && Math.hypot(x - arrivalPoint.x, z - arrivalPoint.z) > atHand) whenNear(o, fill)
  else fill()
  scene.add(o)
  return o
}

function terrace() {
  const m = fabrics()
  lavashVenue.doors = entrance(m)
  diningRoom(m)
}

function stone() {
  return new Stone(masonry(), false, 0, (x, z) => ({ x, z }))
}
function arch() {
  const b = stone(),
    f = b.frame(0, 1.64)
  const trim = 0xc0956a,
    wall = 0xcba57e
  f.arch(0, 9.1, 3.76, -0.6, 14.47, 13.58, 3.28, 'pass')
  b.frame(0, -1.64, PI).arch(0, 9.1, 3.76, -0.6, 14.47, 13.58, 3.28, 'pass')
  for (const s of [-1, 1]) {
    const x = s * 5.29
    solid(x, 0, 2.98, 3.25, 0, 14.5)
    box(wall, x, 6.88, 0, 2.97, 15, 3.25)
    for (let h of [1.06, 5.74, 10.16, 14.48]) {
      box(trim, x, h, 0, 3.23, 0.23, 3.67)
      box(0xe2bd8d, x, h + 0.17, 0, 3.1, 0.12, 3.53)
      f.panel(x, h - 0.43, h - 0.05, 0.054, 2.94, 0xb98658, 3)
    }
    for (let y of [1.45, 6, 10.5]) {
      f.panel(x, y, y + 3.7, 0.06, 0.59, 0xcaa275, 2)
      for (let k of [-1, 1]) box(trim, x + k * 0.28, y + 1.71, 1.81, 0.095, 3.53, 0.17)
      box(trim, x, y + 3.37, 1.87, 0.67, 0.67, 0.31, null, 0, 0, PI / 4)
    }
    for (let k = 0; k < 3; k++)
      box(trim, s * 2.37, 16.49 + k * 0.093, 0, 5.05, 0.136, 3.6 + k * 0.063, null, 0, 0, -s * 0.317)
    for (let j = 0; j < 20; j++)
      box(wall, s * (0.12 + j * 0.24), 15.36 - j * 0.039, 0, 0.245, 3.32 - j * 0.078, 3.26)
    // Perforated stone screen between the gate and the park fence.
    for (let j = 0; j < 27; j++) {
      const a = (6.8 + (j + 0.5) * 0.98) * s
      box(wall, a, -0.1, 0, 0.99, 3.8, 0.63)
      box(trim, a, 3.46, 0, 1, 0.37, 0.82)
      for (const d of [-1, 1]) box(0xd4ac81, a, 2.5, 0, 0.26, 2.07, 0.58, null, 0, 0, d * 0.65)
    }
    for (let j = 0; j < 5; j++) box(trim, s * (6.89 + 6.53 * j), 1.45, 0, 0.63, 4.9, 1.04)
    for (let j = 0; j < 3; j++) {
      const a = (10 + 6.15 * j) * s
      cyl(0x54463b, a, 3.91, 7, 0.092, 8.9)
      if (j === 0)
        for (let k = 0; k < 3; k++)
          box([0xd32b20, 0x143b96, 0xee9a18][k], a + 1.14, 7.99 - k * 0.39, 7, 2.22, 0.405, 0.05)
      orb(mat.bulb, a, 8.4, 7, 0.51)
    }
  }
  for (let k = 0; k < 12; k++) {
    const a = (k * PI) / 6
    box(0xad7a4e, 1.13 * Math.sin(a), 14.99 + 1.13 * Math.cos(a), 1.72, 0.26, 1.34, 0.27, null, 0, 0, -a)
    box(0xe0b78a, 0.94 * Math.sin(a), 14.99 + 0.94 * Math.cos(a), 1.895, 0.17, 1.13, 0.14, null, 0, 0, -a)
  }
  cyl(0xb08153, 0, 14.99, 1.89, 0.51, 0.17, PI / 2)
  cyl(0xe1bb88, 0, 14.99, 2, 0.34, 0.14, PI / 2)
  box(wall, 0, 13.74, 0, 8.17, 1.41, 3.24)
  b.finish('Victory Park · carved gateway')
}

// Victory Park faces southwestern Yerevan. Sculpt the tapered robe using
// elliptical cross sections, with a second, shallower fold at the waist.
function statue() {
  const copper = std(0x4a4437, { metalness: 0.52, roughness: 0.57 })
  const base = 30
  const rings = [
    [0, 2.61, 1.56, 0],
    [0.54, 2.57, 1.49, 0],
    [2, 2.38, 1.43, 0.09],
    [6.31, 2.13, 1.46, 0.1],
    [9.42, 2.33, 1.58, 0],
    [10.6, 2.27, 1.44, 0],
    [11.73, 1.86, 1.24, 0],
    [12.15, 1.99, 1.26, 0.08],
    [13.8, 2.35, 1.59, 0.14],
    [15.39, 2.86, 1.64, 0.1],
    [16.51, 3.58, 1.27, 0],
    [17.09, 2.99, 1.12, -0.14],
    [17.53, 1.55, 0.94, -0.15],
    [17.92, 1, 0.85, -0.12],
  ]
  const coords = [],
    ix = [],
    steps = 112
  for (const [i, [y, w, d, dz]] of rings.entries())
    for (let k = 0; k < steps; k++) {
      const u = (k / steps) * TAU,
        t = 1 + 0.068 * Math.sin(u * 15 - y * 0.18) + 0.028 * Math.cos(7 * u + y * 0.41)
      coords.push(w * t * Math.sin(u), base + y, dz + d * t * Math.cos(u))
      if (!i) continue
      const a = i * steps + k,
        b = i * steps + ((k + 1) % steps)
      ix.push(a - steps, b - steps, b, a - steps, b, a)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  g.setIndex(ix)
  g.computeVertexNormals()
  mesh(g, copper)
  function limb(a, b, r) {
    const [x, y, z] = a,
      [u, v, w] = b
    const o = mesh(
      new T.CylinderGeometry(r * 0.79, r, Math.hypot(u - x, v - y, w - z) + 0.11, 12),
      copper,
      (u + x) / 2,
      base + (y + v) / 2,
      (z + w) / 2,
    )
    o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(u - x, v - y, w - z).normalize())
  }
  cyl(copper, 0, base + 18.2, 0, 1, 2.16)
  orb(copper, 0, base + 20, 0, 2.64, 3.62, 2.77)
  orb(copper, 0, base + 19.28, 0.57, 2.29, 2.47, 1.83)
  orb(copper, 0, base + 20.72, -0.33, 2.89, 2.36, 2.84)
  orb(copper, 0, base + 19.2, -1.41, 2.12, 2.61, 1.47)
  box(copper, 0, base + 19.49, 1.45, 0.32, 0.83, 0.45, null, -0.29)
  for (const s of [-1, 1]) {
    box(copper, s * 0.56, base + 19.96, 1.364, 0.95, 0.24, 0.32, null, 0, s * 0.3, s * 0.11)
    const a = [s * 2.83, 16.08, 0.1],
      b = [s * 4.14, 13.62, 0.93],
      c = s > 0 ? [2.35, 14.45, 2.56] : [-4.98, 14.41, 2.48]
    limb(a, b, 1.35)
    orb(copper, b[0], base + b[1], b[2], 2.08, 1.93, 2)
    limb(b, c, 0.87)
    orb(copper, c[0], base + c[1], c[2], 1.42, 1.47, 1.43)
    for (let j = 0; j < 4; j++) cyl(copper, c[0] + j * 0.234 - 0.33, base + 14.46, 3.13, 0.115, 0.81)
  }
  box(copper, 0.86, base + 14.32, 2.64, 13.25, 0.79, 0.47, null, 0, 0, 0.038)
  box(0x73664a, 0.75, base + 14.53, 2.896, 12.14, 0.098, 0.04, null, 0, 0, 0.038)
  box(copper, -3.66, base + 14.14, 2.64, 0.41, 2.68, 0.71)
  orb(copper, -6, base + 14, 2.64, 0.98, 1.12, 0.98)
}
function memorial() {
  const dark = 0x423936,
    cap = 0x79604b
  for (const k of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = k * (14.8 + 1.7 * i),
        z = 16.8 + 7 * i
      cyl(0x77746c, x, 4.88, z, 0.078, 9.76)
      orb(0xcfaa69, x, 9.78, z, 0.24)
      for (let n = 0; n < 3; n++)
        box([0xd12525, 0x193aa4, 0xf09b18][n], x + 1.29, 9.426 - n * 0.435, z, 2.57, 0.443, 0.034)
    }
  }
  for (let j = 0; j < 12; j++) box(dark, 0, j * 0.177 - 0.14, 15.84 - j * 0.5, 16.9, 0.36, 4.97)
  box(dark, 0, 0.58, 0, 33.9, 2.7, 26.8)
  box(dark, 0, 5.25, 0, 31.36, 6.6, 21.14)
  for (let j = 0; j < 12; j++)
    for (let i = -9; i <= 9; i++) {
      const x = i * 1.611 + (j % 2) * 0.4
      box(
        [0x58463a, 0x4a3b35, 0x493833, 0x503f36][Math.abs(i * 5 + j * 7) % 4],
        x,
        2.19 + j * 0.55,
        10.58,
        1.6,
        0.542,
        0.064,
      )
    }
  box(cap, 0, 8.54, 0, 31.64, 0.37, 21.49)
  const b = stone()
  for (let j = 0; j < 4; j++) {
    const f = b.frame(0, 0, j * PI * 0.5)
    f.box(dark, 0, 14.44, 6.71, 18.44, 23.09, 2.74)
    for (const k of [-1, 1]) {
      f.panel(6.11 * k, 2, 25.96, 8.1, 6.1, 0x755c49, 0)
      for (let u = 0; u < 4; u++)
        f.box(0x483932, k * (3.29 + u * 0.56), 14, 8.68 - u * 0.19, 0.5, 24.12, 0.94)
      f.panel(9.46 * k, 2, 25.93, 8.12, 2.07, 0x5e4f47, 3)
    }
    f.panel(0, 8.3, 25.94, 8.16, 6, 0x6b5745, 0)
    f.panel(0, 26.08, 27.52, 7.72, 16.08, 0x927154, 3)
    f.panel(0, 27.7, 28.44, 6.73, 14.5, 0x9b7958, 2)
  }
  box(dark, 0, 15.54, 0, 16.22, 20.77, 16.22)
  box(cap, 0, 25.93, 0, 20.92, 0.46, 20.92)
  box(dark, 0, 26.8, 0, 15.34, 1.18, 15.34)
  for (let i = 0; i < 5; i++)
    box(i % 2 ? dark : cap, 0, 27.57 + i * 0.56, 0, 13.43 - 1.76 * i, 0.61, 13.43 - 1.76 * i)
  for (let j = 0; j < 4; j++) {
    const r = 3.39 - j * 0.577
    for (let i = 0; i < 19; i++) {
      const a = (PI * (i + 0.5)) / 19
      box(
        j % 2 ? dark : cap,
        r * Math.cos(a),
        4.61 + r * Math.sin(a),
        10.71 + 0.23 * j,
        0.59,
        (r * PI) / 18,
        0.57,
        null,
        0,
        0,
        a,
      )
    }
    for (const s of [-1, 1]) box(j % 2 ? dark : cap, s * r, 3.22, 10.71 + 0.23 * j, 0.59, 2.8, 0.57)
  }
  box(0x160f0b, 0, 3.87, 10.678, 2.78, 4, 0.18)
  for (const k of [-1, 1]) cyl(mat.gold, k * 0.18, 3.49, 10.85, 0.055, 0.92)
  b.finish('Mother Armenia · military museum')
  statue()
}
function hotel() {
  const wall = 0xe6cfaa,
    glass = std(0xad8d38, { roughness: 0.17, metalness: 0.62, envMapIntensity: 2.8 })
  box(wall, 0, 11.7, -2.6, 41.5, 23.6, 5.9)
  for (let i = -5; i <= 5; i++) {
    const x = i * 2.39,
      z = 2.39 - i * i * 0.078,
      a = i * 0.063
    box(glass, x, 13.07, z, 2.54, 22.44, 0.38, null, 0, a)
    box(0x493e2d, x + 1.18, 13.07, z + 0.14, 0.074, 22.45, 0.11, null, 0, a)
    for (let j = 0; j < 8; j++) box(0x62553e, x, 3 + j * 2.84, z + 0.24, 2.54, 0.076, 0.12, null, 0, a)
  }
  for (const k of [-1, 1])
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 2; j++) box(mat.glass, k * (15.37 + j * 3), 1.86 + i * 3.24, 0.46, 1.35, 1.91, 0.21)
  box(wall, 0, 3.13, 2.72, 38, 6.26, 2.12)
  for (let i = -4; i < 5; i++) box(mat.glass, i * 1.41, 2.085, 3.8, 1.36, 4.21, 0.16)
  for (let i = -10; i <= 10; i++)
    box(0xd0bd9f, i, 5.55 - 0.019 * i * i, 7.35, 1.08, 0.48, 7.49, null, 0, 0, -i * 0.038)
  decal(label('Radisson   BLU', '#dec9ae', '#112448', 6), 14, 5, 3.82, 8.41, 1.61)
}
const bridgeSite = frame(lambada.x, lambada.z, lambada.angle)
export async function places(pace) {
  routeDetails()
  approach()
  await pace(0.04)
  const ravine = victoryBridge(build)
  const greatBridge = makeKievyan(build)
  await pace(0.08)
  const northBridge = makeDavtashen(build)
  const squareArt = operaSculptures(build)
  await pace(0.12)
  const historicParks = gardenSites(build)
  const updateGardens = gardens(build)
  await pace(0.16)
  const station = stationFountain(build)
  const alley = shahumyan(build)
  await pace(0.20)
  const metro = fountainCourt(build)
  const lanes = kondLanes(build)
  await pace(0.24)
  const festival = aznavourArt(build)
  const zodiac = zodiacGarden(build)
  await pace(0.28)
  const board = parkBoard(build)
  const updateFair = fair(build)
  const updateCivic = await civicBuildings(build, (part) => pace(0.3 + part * 0.6))
  const stepTree = saryanStair.world(3.94, -6.36)
  tree(stepTree.x, 2.98, stepTree.z, 6.8, 0, 1.76, false)
  // Street views show deep shade at the theatre, the university end
  // of Abovyan and the café. Keep clear of each doorway and walker.
  for (const [x, z, h, type] of [
    [141.12, 342.82, 10.42, 0],
    [155.62, 326.94, 9.14, 1],
    [217.35, 242.66, 10.08, 0],
    [473.36, 10.38, 8.8, 1],
    [858.03, -420.18, 9.65, 0],
    [612.2, -4.94, 9.85, 1],
    [515.38, -172.58, 7.12, 1],
    [534.44, -154.28, 8.19, 0],
    [-64.5, 74.93, 8.12, 0],
    [-86.17, 98.06, 8.92, 1],
  ]) {
    const a = x + east,
      b = z + south,
      y = elevation(a, b),
      street = streets.nearest(a, b)
    if (
      street &&
      street.d > street.edge.street.w / 2 + 0.77 &&
      !streets.contact(a, b, 0.6, y) &&
      !streets.solid(a, b, y)
    )
      tree(a, y - 0.12, b, h, type, x, false)
  }
  // The museum has a shaded pavement on both sides of the entry arch.
  // Space the crowns to keep the round stair window and doorway visible.
  for (const [site, offset, z, h, kind] of [
    [sarian, -9.45, 3.14, 8.65, 0],
    [sarian, 6.55, 3.24, 9.46, 1],
    [dolmama, 7.63, 1.91, 7.45, 0],
  ]) {
    const p = site.world(offset, z)
    const y = elevation(p.x, p.z)
    if (streets.contact(p.x, p.z, 0.3, y) || streets.solid(p.x, p.z, y)) continue
    tree(p.x, y - 0.16, p.z, h, kind, z)
  }
  await pace(0.92)
  const wheel = ferrisWheel()
  const updateUniversity = nalbandyanDetails(build)
  const updateHotel = makeMyHotel(build)
  await pace(0.94)
  const updateAlba = albaHotel(build)
  const memorialIsland = build(island, 'Սախարովի հրապարակ', sakharov)
  await pace(0.96)
  const updateHillside = hillside(build)
  const courtyard = build(lane18, 'Իսահակյան 18 · բակ', backOfEighteen)
  await pace(0.98)
  const sights = [
    build(lavash, 'Լավաշ · 21 Tumanyan', terrace),
    build(frame(east + 187, south - 1210, 2.2), 'Հաղթանակի զբոսայգի', arch),
    build(frame(east + 824, south - 1128, 0.792), 'Մայր Հայաստան', memorial),
    build(frame(east + 342, south - 1320, 0.817), 'Radisson Blu', hotel),
    build(bridgeSite, 'Լամբադա', bridge),
  ]
  const dining = sights[0]
  if (dining.userData.arrive) dining.userData.finish = () => roomLight(dining)
  else roomLight(dining)
  let prepareLavash
  return (p, t, lakeSurface) => {
    prepareLavash ??= venuePrep(renderer, camera, scene, sights[0], 195, lakeSurface)
    const toLavash = Math.hypot(p.x - lavash.origin.x, p.z - lavash.origin.z)
    if (toLavash < 400) sights[0].userData.arrive?.()
    prepareLavash(toLavash)
    courtyard.visible = Math.hypot(p.x - courtyard.position.x, p.z - courtyard.position.z) < 176
    updateUniversity(p)
    updateHotel(p)
    updateAlba(p, t)
    memorialIsland.visible = Math.hypot(p.x - island.origin.x, p.z - island.origin.z) < 235
    updateHillside(p, t)
    updateGardens(p, t)
    ravine(p, t)
    greatBridge(p, t)
    northBridge(p)
    squareArt(p)
    historicParks(p, t)
    station(p, t)
    lanes(p, t)
    alley(p, t)
    metro(p, t)
    board.visible = Math.hypot(p.x - board.position.x, p.z - board.position.z) < 225
    updateFair(p, t)
    festival(p, t)
    zodiac(p, t)
    updateCivic(p, t)
    wheel(p, t)
    for (const [i, o] of sights.entries())
      o.visible = Math.hypot(p.x - o.position.x, p.z - o.position.z) < [195, 500, 840, 490, 650][i]
  }
}

function bridge() {
  // Local Z points southeast along the southbound side. Dip the surface
  // between the slip lanes, leaving the transverse deck in place.
  const at = (u, z) => {
    const p = bridgeSite.world(u, z)
    return elevation(p.x, p.z) - 179 - trenchDepth(z)
  }
  const faces = [],
    uv = []
  for (let z = -107; z < 107; z += 1) {
    for (const [u, t] of [
      [-7.73, z],
      [10.77, z],
      [10.77, z + 1],
      [-7.73, z],
      [10.77, z + 1],
      [-7.73, z + 1],
    ]) {
      faces.push(u, at(u, t) - 0.016, t)
      uv.push(u / 7, t / 7)
    }
    if (z % 5 === 0)
      for (let x of [-2.9, 6]) {
        const a = at(x, z),
          b = at(x, z + 2.45)
        box(0xe3dac9, x, (a + b) * 0.5 + 0.019, z + 1.22, 0.135, 0.03, 2.45, null, -Math.atan2(b - a, 2.45))
      }
  }
  const road = new T.BufferGeometry()
  road.setAttribute('position', new T.Float32BufferAttribute(faces, 3))
  road.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  road.computeVertexNormals()
  const asphalt = mat.road.clone()
  asphalt.side = T.DoubleSide
  mesh(road, asphalt, 0, 0, 0, false)
  for (const x of [-7.72, 10.76]) {
    const side = x < 0 ? -1 : 1
    for (let z = -102; z < 103; z += 4) {
      const p = bridgeSite.world(x, z)
      const y = elevation(p.x, p.z) - 179
      const depth = trenchDepth(z)
      box(0x86756b, x, y - (depth + 0.51) * 0.5, z, 0.48, depth + 1, z > 100 ? 4 : 4.01)
      if (Math.abs(z) > 18.5)
        box(
          0xbdb3a7,
          x,
          y + 0.49,
          z,
          0.6,
          0.53,
          4.1,
          null,
          -Math.atan((at(x, z + 2) - at(x, z - 2) + trenchDepth(z + 2) - trenchDepth(z - 2)) / 4),
        )
      if (Math.abs(z) > 18.5 && Math.abs(z) < 92) solid(x, z, 0.53, 4, -depth - 1, depth + 2)
      if (Math.abs(z) <= 18.5) {
        box(0x635447, x - side * 0.5, -3.28, z, 0.91, 6.64, 0.8)
        box(mat.bulb, x - side * 1.2, -1.49, z, 0.76, 0.32, 1)
      }
    }
  }
  box(0x696461, 1.48, -0.58, -1, 19.08, 1.07, 37)
  for (let z of [-19.44, 17.46]) {
    box(0xab9683, 1.48, -0.45, z, 23, 1.18, 0.47)
    for (let x = -9; x <= 12; x += 0.75) box(0x414c4c, x, 0.52, z, 0.06, 1.09, 0.061)
    box(0x38474d, 1.47, 1.05, z, 21.8, 0.1, 0.12)
    const sign = label('ԿՈՄԻՏԱՍ    /    KOMITAS   ↗', '#174866', '#fffaee', 7)
    decal(sign, 1.44, -0.53, z + Math.sign(z) * 0.27, 6.6, 0.86, z < 0 ? PI : 0)
    solid(1.5, z, 18.9, 0.38, 0, 1.08).deck = true
  }
  for (const z of [-75, -45, -25, 25, 45, 75]) {
    const x = 1.5,
      y = at(x, z)
    cyl(0x4c5254, x, y + 4.3, z, 0.095, 8.6)
    for (const s of [-1, 1]) {
      box(0x4c5254, x + s * 0.97, y + 8.73, z, 2.28, 0.1, 0.12, null, 0, 0, s * 0.24)
      box(mat.bulb, x + s * 2.1, y + 8.94, z, 0.82, 0.13, 0.35)
    }
  }
}
function routeDetails() {
  // Small granite and metal barriers on the outside of the Saralanj climb.
  const color = 0x80756d
  for (const e of streets.edges) {
    if (
      e.street.en !== 'Saralanj Highway' ||
      !e.street.one ||
      e.nx > -0.3 ||
      e.a.x < east + 245 ||
      e.a.x > east + 1440
    )
      continue
    const d = e.street.w / 2 + 2.52,
      angle = Math.atan2(e.nx, e.nz)
    const n = Math.ceil(e.length / 6),
      len = e.length / n
    for (let i = 0; i < n; i++) {
      const x = e.a.x + e.nx * len * (i + 0.5) - e.nz * d
      const z = e.a.z + e.nz * len * (i + 0.5) + e.nx * d
      if (streets.nearest(x, z).d < d - 0.32 || streets.solid(x, z)) continue
      const y = elevation(x, z)
      const tilt = -Math.atan2(
        elevation(x + e.nx * len * 0.5, z + e.nz * len * 0.5) -
          elevation(x - e.nx * len * 0.5, z - e.nz * len * 0.5),
        len,
      )
      box(color, x, y + 0.75, z, 0.51, 3.97, len + 0.063, null, tilt, angle)
      box(0xc5ae91, x, y + 2.76, z, 0.64, 0.26, len + 0.076, null, tilt, angle)
      box(0xb19c83, x, y + 1.17, z, 0.63, 3.17, 0.43, null, 0, angle)
    }
  }
}
function approach() {
  for (let [x, z, angle, text, hy] of [
    [1513, -847, 1.26, '↗  MONUMENT', 'ՄՈՆՈՒՄԵՆՏ'],
    [1124, -1035, -1.56, '↑  AZATUTYAN', 'ԱԶԱՏՈՒԹՅԱՆ'],
    [335, -1028, -1.18, '↑  VICTORY PARK', 'ՀԱՂԹԱՆԱԿԻ ԱՅԳԻ'],
    [705, -1967, 0.637, '↗  KOMITAS', 'ԿՈՄԻՏԱՍ'],
    [878, -2652, 0.08, '↑  ADONTS', 'ԱԴՈՆՑ'],
  ]) {
    const q = streets.nearest(east + x, south + z)
    const d = q.edge.street.w / 2 + 1.88,
      cos = Math.cos(angle),
      sin = Math.sin(angle)
    const u = q.x + d * cos,
      v = q.z + d * sin,
      y = elevation(u, v)
    cyl(0x6c7472, u, y + 3.43, v, 0.129, 6.86)
    const a = u - 3.73 * cos,
      b = v - 3.73 * sin
    box(0x575e62, u - 2.85 * cos, y + 6.57, v - 2.85 * sin, 6, 0.185, 0.22, null, 0, -angle)
    box(0xf9f5dd, a, y + 6.53, b, 5.88, 2.15, 0.21, null, 0, -angle)
    for (let [j, line] of [text, hy].entries()) {
      decal(
        label(line, '#1b506c', '#fff', 5.33),
        a - 0.118 * sin,
        y + 6.05 + j * 0.98,
        b + 0.118 * cos,
        5.74,
        1.001,
        -angle,
      )
    }
  }
}

// Cabins pivot freely on the rotating ring. Their floors stay level.
function ferrisWheel() {
  const site = frame(east + 682.2, south - 1138.7, 0.27)
  let rotor
  const support = build(site, 'Victory Park · Ferris wheel', () => {
    for (const k of [-1, 1]) {
      box(0x405360, 0, 0.44, 3.14 * k, 19, 0.88, 1.84)
      for (const s of [-1, 1])
        box(0xd0d6d1, 4.72 * s, 11.32, k * 2.87, 0.76, 24.36, 0.81, null, 0, 0, s * 0.398)
    }
    cyl(0x9a2b1b, 0, 22.5, 0, 1.78, 8, PI / 2)
    flush()
    const start = scene.children.length
    for (const z of [-1.41, 1.41]) {
      for (const r of [17.8, 19.31]) {
        mesh(new T.TorusGeometry(r, 0.173, 6, 86), std(0xeed7a0), 0, 0, z)
      }
      for (let i = 0; i < 36; i++) {
        const a = (i * TAU) / 36,
          x = Math.sin(a),
          y = Math.cos(a)
        box(0xf1edde, x * 9.7, y * 9.7, z, 0.134, 19.4, 0.14, null, 0, 0, -a)
        box(0xac3723, 18.54 * x, 18.54 * y, z, 0.18, 3.6, 0.17, null, 0, 0, -a - 1.108)
      }
    }
    flush()
    rotor = new T.Group()
    rotor.add(...scene.children.slice(start))
    rotor.position.y = 22.5
    scene.add(rotor)
  })
  const gondolas = []
  for (let i = 0; i < 18; i++) {
    const group = new T.Group(),
      start = scene.children.length
    const tint = [0xac2627, 0x228c9e, 0xe4a329][i % 3]
    box(tint, 0, -1.46, 0, 1.93, 0.89, 2.05)
    box(mat.glass, 0, -0.68, 0, 1.73, 0.88, 1.85)
    box(tint, 0, -0.18, 0, 2, 0.18, 2.14)
    cyl(0xb9b5a3, 0, 0, 0, 0.14, 3.24, PI / 2)
    flush()
    group.add(...scene.children.slice(start))
    gondolas.push(group)
    support.add(group)
  }
  return (p, t) => {
    support.visible = Math.hypot(p.x - support.position.x, p.z - support.position.z) < 641
    if (!support.visible) return
    rotor.rotation.z = -t * 0.061
    for (const [i, g] of gondolas.entries()) {
      const a = (i * TAU) / 18 - rotor.rotation.z
      g.position.set(19.32 * Math.sin(a), 22.5 + 19.32 * Math.cos(a), 0)
      g.rotation.z = 0.018 * Math.sin(a * 4 + t * 0.68)
    }
  }
}

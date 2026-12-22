import { elevation } from './elevation.js'
import * as T from 'three'
import { mat, box, decal, label, solid, scene, flush, obstacles, vegetation, withSeed } from './engine.js'
import { hill, yard } from './sites.js'
import { streets } from './streets.js'
import { garden } from './city.js'
import { cascade, jetCount, fountains } from './cascade.js'
import { linkedCourts } from './yerazCourts.js'
import { buildFronts, courtyard } from './eraz.js'
import { cornerBall } from './gardenCorners.js'
import { frontages } from './frontages.js'

// Reuse the detailed local models. Capture each batch before the next
// district is built, so rendering and collisions use identical coordinates.
function placeDistrict(frame, build) {
  flush()
  const start = scene.children.length,
    offset = obstacles.length,
    index = vegetation.length
  const tick = build()
  flush()
  const group = new T.Group()
  group.position.set(
    frame.origin.x,
    frame === yard ? elevation(yard.world(208, 52).x, yard.world(208, 52).z) : 0,
    frame.origin.z,
  )
  group.rotation.y = -frame.angle
  group.add(...scene.children.slice(start))
  scene.add(group)
  for (const tree of vegetation.slice(index))
    tree.userData.site = frame.world(tree.position.x, tree.position.z)
  streets.registerSite(frame, obstacles.splice(offset))
  const centre = frame === yard ? yard.world(208,52) : frame.origin
  return (p, t) => {
    group.visible = Math.hypot(p.x - centre.x, p.z - centre.z) < (frame === hill ? 820 : 720)
    tick?.(t, p)
  }
}
function entrance() {
  const X = 208
  // The playable apartment is loaded on the other side of the lift.
  box(mat.wall, X, 18.35, 31.62, 13.42, 3.19, 0.45)
  for (let j = -2; j <= 2; j++) {
    box(mat.glass, X + 2.32 * j, 18.21, 31.91, 1.83, 2.48, 0.21)
    box(0xd6c3ac, X + 2.32 * j, 18.21, 32.034, 0.058, 2.48, 0.071)
  }
  for (let j = -8; j <= 8; j++) box(0x463934, X - 2 + j * 0.462, 17.39, 34.02, 0.035, 1.11, 0.05)
  box(0x463934, X - 2, 17.927, 34, 7.53, 0.071, 0.073)
  box(mat.wall, X, 1.89, 25.84, 9.4, 3.78, 0.35)
  solid(X, 25.84, 9.4, 0.35, 0, 3.78)
  box(0x302d2c, X, 1.27, 26.04, 2.22, 2.54, 0.13)
  box(mat.brick, X, 0.01, 29.2, 9.4, 0.025, 6.5)
  box(0xe1d2ba, X, 3.29, 29.2, 9.4, 0.21, 6.5)
  decal(label('6   ·   ԵՐԱԶ   /   24', '#201c1d', '#ffde9b', 5), X, 2.76, 26.09, 1.73, 0.37)
  for (const k of [-1, 1]) {
    box(0x827b74, X + 0.475 * k, 1.19, 26.124, 0.93, 2.37, 0.08)
    box(mat.bulb, X + k * 1.68, 3.14, 29.16, 0.19, 0.09, 3.2)
    box(mat.glass, X + k * 3.12, 1.57, 31.94, 3.16, 3.12, 0.16)
    solid(X + k * 3.12, 31.94, 3.16, 0.16, 0, 3.14)
    for (const a of [1.54, 3.13, 4.64]) box(mat.dark, X + k * a, 1.57, 32.04, 0.102, 3.14, 0.13)
  }
  box(mat.dark, X + 1.39, 1.23, 26.122, 0.23, 0.46, 0.12)
  box(mat.bulb, X + 1.39, 1.23, 26.19, 0.12, 0.12, 0.04)
}
export function connectedDistricts() {
  return withSeed(6037, () => {
    const stairs = placeDistrict(hill, () => {
      const start = jetCount()
      garden(true)
      cascade(true)
      for (const k of [-1, 1]) {
        const x = k * 23
        box(0x282728, x, 4.48, 4, 0.13, 8.96, 0.13)
        for (const [i, color] of [0xd52431, 0x12369a, 0xf39718].entries())
          box(color, x + 1.41, 8.65 - i * 0.49, 4, 2.82, 0.49, 0.035)
      }
      const ball = cornerBall(),
        patrons = frontages(hill),
        water = fountains(start)
      return (t, p) => {
        water(t)
        patrons(p, t)
        ball(t)
      }
    })
    const adonts = placeDistrict(yard, () => {
      buildFronts(true)
      courtyard(true)
      entrance()
      frontages(yard)
    })
    // Build the extra frontage once on approach. No added scene objects
    // or garden allocations during the opening at Republic Square.
    const centre = yard.world(208,52)
    let neighbours
    return (p, t) => {
      if (!neighbours && Math.abs(p.x-centre.x) < 725 && Math.abs(p.z-centre.z) < 725)
        neighbours = placeDistrict(yard,linkedCourts)
      neighbours?.(p,t)
      stairs(p, t)
      adonts(p, t)
    }
  })
}

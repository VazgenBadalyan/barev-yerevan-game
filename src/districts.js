import { elevation } from './elevation.js'
import * as T from 'three'
import { mat, box, decal, label, solid, scene, flush, obstacles, vegetation, withSeed } from './engine.js'
import { hill, yard } from './sites.js'
import { streets } from './streets.js'
import { garden } from './city.js'
import { cascade, jetCount, fountains } from './cascade.js'
import { buildHouse } from './yerazHouses.js'
import { houses } from './yerazPlan.js'
import { westGardens, eastGardens } from './yerazGardens.js'
import { buildSite } from './yerazSite.js'
import { yerazPark } from './yerazPark.js'
import { cornerBall } from './gardenCorners.js'
import { frontages } from './frontages.js'

// Reuse the detailed local models. Capture each batch before the next
// district is built, so rendering and collisions use identical coordinates.
function placeDistrict(frame, build, centre = frame === yard ? yard.world(208, 52) : frame.origin, range = frame === hill ? 820 : 720) {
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
  const removeSite=streets.registerSite(frame, obstacles.splice(offset))
  const update = (p, t) => {
    group.visible = Math.hypot(p.x - centre.x, p.z - centre.z) < range
    if (typeof tick==='function') tick(t,p)
  }
  // Stone.finish returns the house's own façade and masonry material. Its
  // diffuse map, window labels and instanced primitive shapes are shared.
  if(tick?.isMesh) update.retire = () => {
    scene.remove(group)
    removeSite?.()
    tick.geometry.dispose()
    tick.material.dispose()
    group.traverse(o=>{ if(o.isInstancedMesh) o.dispose() })
    for(let i=vegetation.length-1;i>=0;i--)
      if(vegetation[i].parent===group)vegetation.splice(i,1)
    group.clear()
  }
  return update
}
function entrance() {
  const X = 208
  // The playable apartment is loaded on the other side of the lift.
  box(mat.wall, X, 18.35, 26.3, 13.42, 3.19, 0.45)
  for (let j = -2; j <= 2; j++) {
    box(mat.glass, X + 2.32 * j, 18.21, 26.6, 1.83, 2.48, 0.21)
    box(0xd6c3ac, X + 2.32 * j, 18.21, 26.72, 0.058, 2.48, 0.071)
  }
  for (let j = -8; j <= 8; j++) box(0x463934, X - 2 + j * 0.462, 17.39, 28.52, 0.035, 1.11, 0.05)
  box(0x463934, X - 2, 17.927, 28.5, 7.53, 0.071, 0.073)
  box(mat.wall, X, 1.89, 20.29, 9.4, 3.78, 0.35)
  solid(X, 20.29, 9.4, 0.35, 0, 3.78)
  box(0x302d2c, X, 1.27, 20.49, 2.22, 2.54, 0.13)
  box(mat.brick, X, 0.01, 23.6, 9.4, 0.025, 6.5)
  box(0xe1d2ba, X, 3.29, 23.6, 9.4, 0.21, 6.5)
  for (const k of [-1, 1]) box(mat.wall, X + 4.76 * k, 1.95, 23.4, 0.12, 3.9, 6.3, 0xd9c3b2)
  decal(label('6   ·   ԵՐԱԶ   /   24', '#201c1d', '#ffde9b', 5), X, 2.76, 20.54, 1.73, 0.37)
  for (const k of [-1, 1]) {
    box(0x827b74, X + 0.475 * k, 1.19, 20.574, 0.93, 2.37, 0.08)
    box(mat.bulb, X + k * 1.68, 3.14, 23.6, 0.19, 0.09, 3.2)
    box(mat.glass, X + k * 3.12, 1.57, 26.39, 3.16, 3.12, 0.16)
    solid(X + k * 3.12, 26.39, 3.16, 0.16, 0, 3.14)
    for (const a of [1.54, 3.13, 4.64]) box(mat.dark, X + k * a, 1.57, 26.49, 0.102, 3.14, 0.13)
  }
  box(mat.dark, X + 1.39, 1.23, 20.572, 0.23, 0.46, 0.12)
  box(mat.bulb, X + 1.39, 1.23, 20.64, 0.12, 0.12, 0.04)
}
export function connectedDistricts() {
  return withSeed(6037, () => {
    const makeStairs = () => placeDistrict(hill, () => {
      const start = jetCount()
      garden(true)
      cascade(true)
      for (const k of [-1, 1]) {
        const x = k * 23
        box(0x282728, x, 4.48, 4, 0.13, 8.96, 0.13)
        solid(x, 4, 0.13, 0.13, 0, 8.96)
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
    // The houses of Yeraz go up one at a time as the player comes near, the
    // closest first. Nothing is added to the opening at Republic Square.
    const makeAdonts = () => placeDistrict(yard, () => {
      entrance()
      frontages(yard)
      westGardens()
    })
    const waiting = houses.map((q) => [yard.world(q.x, q.z), () => buildHouse(q)])
    waiting.push([yard.world(600, -20), buildSite], [yard.world(430, -10), eastGardens], [yard.world(750, -170), yerazPark])
    const standing = []
    const north = yard.world(208,52)
    let stairs, adonts
    const activate = p => {
      if (!stairs && Math.hypot(p.x-hill.origin.x, p.z-hill.origin.z)<875) stairs = withSeed(6037, makeStairs)
      if (!adonts && Math.hypot(p.x-north.x, p.z-north.z)<780) adonts = withSeed(6037, makeAdonts)
    }
    activate(streets.spawn ?? hill.origin)
    return (p, t) => {
      activate(p)
      let next = -1,
        nearest = 640
      waiting.forEach(([c], i) => {
        const d = Math.hypot(p.x - c.x, p.z - c.z)
        if (d < nearest) [next, nearest] = [i, d]
      })
      if (next >= 0) {
        const [[c, build]] = waiting.splice(next, 1)
        standing.push({c,build,show:placeDistrict(yard,build,c,640)})
      }
      for(let i=standing.length-1;i>=0;i--) {
        const {show,c,build}=standing[i]
        if(show.retire && Math.hypot(c.x-p.x,c.z-p.z)>1250) {
          show.retire()
          standing.splice(i,1)
          waiting.push([c,build])
        } else show(p,t)
      }
      stairs?.(p, t)
      adonts?.(p, t)
    }
  })
}

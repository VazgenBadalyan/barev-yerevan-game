// The frozen inlet of Lake Sevan between the Norashen reserve and Tsovazard, on a bright
// winter day with Scream of Soul. A place of its own: Yerevan stays parked meanwhile.
//
// The frame and all fixed places are in sevanPlan.js: 1 unit is 1 metre, x east, z south,
// y 0 is the ice, yaw 0 looks north. What this file gives:
//   ground(x, z)     what carries the feet: snow, shore, ice (0)
//   ice(x, z)        { on, thick, snow, bubbles, edge, shore }, the same object every time
//   spots, markers   fixed places; the line up to which the ice is tested
//   road             the way of the car: points, length, turnoff, at(metres) → { x, y, z, yaw, tilt }
//   crowd, guide     people (outingPeople.js) and the one in the teal hoodie
//   skaters          [{ person, kind, x, z, r }] who may be led over the ice
//   solid(…)         people, cars, tent and chairs, for whoever walks or skates
//   mirrored(o)      also show this upside down in the ice
//   ring()           the old crack flashes when a blade crosses it
//   update(dt, t, p) once a picture
import * as T from 'three'
import { grainTexture } from './grain.js'
import { steady, missing } from './steady.js'
import { sevanGround } from './sevanGround.js'
import { sevanIce } from './sevanIce.js'
import { sevanLand } from './sevanLand.js'
import { sevanSky, sunward } from './sevanSky.js'
import { sevanCamp } from './sevanCamp.js'
import { sevanPeople } from './sevanPeople.js'
import { markers, spots } from './sevanPlan.js'
import { plainShadow } from './sevanShapes.js'

export { markers, spots }
export const mirrorLayer = 3
const file = 'map/sevan.json'

async function shapeOfLand() {
  return steady(async () => {
    const url = globalThis.window?.bundleFiles?.[file] ?? './' + file, answer = await fetch(url)
    if (!answer.ok) throw missing(url, answer.status)
    return answer.json()
  })
}

export async function sevanWorld({ stage, scene, plan, step = async () => {}, phone = false }) {
  const { renderer } = stage
  const ground = sevanGround(await shapeOfLand())
  await step(0.2)
  const grain = grainTexture()
  await step(0.28)
  const sky = await sevanSky({ scene, renderer, round: ground.map.round, grain, phone, layer: mirrorLayer })
  stage.undo.push(() => sky.dispose())
  await step(0.36)
  const land = sevanLand({ scene, ground, grain, phone, layer: mirrorLayer })
  stage.undo.push(() => land.dispose())
  await step(0.55)
  const ice = sevanIce({ scene, renderer, ground, sky, grain, phone, layer: mirrorLayer })
  stage.undo.push(() => ice.dispose())
  await step(0.7)
  const camp = sevanCamp({ scene, ground, phone, layer: mirrorLayer })
  stage.undo.push(() => camp.dispose())
  await step(0.8)

  const sun = new T.DirectionalLight(0xffd9a6, 3.1), light = new T.HemisphereLight(0xc4d8f2, 0xb9c4d0, 2.1)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(phone ? 1024 : 2048)
  const reach = phone ? 17 : 26
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 160 })
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.03
  sun.shadow.radius = 3
  for (const l of [sun, light]) l.layers.enable(mirrorLayer)
  scene.add(sun, sun.target, light)

  // The land carries like a floor, and ends where the snow gets deep or the ice untested.
  const floor = { is: 'floor' }, under = { floor, y: 0 }
  plan.under = (x, z) => {
    under.y = ground.ground(x, z)
    return under
  }
  plan.open = (x, z) => ground.open(x, z)

  const people = sevanPeople({ scene, plan, ground, phone, layer: mirrorLayer, chairs: camp.chairs })
  await step(0.92)

  // The hands of the player are as fine as a whole person elsewhere: not on a phone's mirror.
  const mirrored = (o) => o.traverse((q) => (phone && / hand$/.test(q.name) ? 0 : q.layers.enable(mirrorLayer)))
  const lighter = phone && stage.player ? plainShadow(stage.player) : null
  const texel = (reach * 2) / sun.shadow.mapSize.x
  return {
    ground: ground.ground, ice: ground.ice, offshore: ground.offshore, land: ground, spots, markers, road: ground.road, sun, sky, lake: ice, looks: land, mirrored, ring: ice.ring,
    crowd: people.crowd, guide: people.guide, helper: people.helper, skaters: people.skaters, camp,
    // Everybody and everything one cannot walk or skate through.
    solid(x, z, y, r, visit) {
      camp.solid(x, z, y, r, visit)
      people.crowd.contact(x, z, y, r, visit)
      people.solid(x, z, y, r, visit)
      land.solid(x, z, y, r, visit)
    },
    update(dt, t, p, camera) {
      people.crowd.update(dt, t, p)
      const eye = camera?.position ?? p
      people.update(eye, dt)
      camp.update(t, eye)
      land.update(eye)
      ice.update(t)
      // Whole texels, so that shadows do not crawl while one glides.
      const ahead = 7, x = Math.round((p.x + ahead * 0.4) / texel) * texel, z = Math.round(p.z / texel) * texel
      sun.target.position.set(x, p.y ?? 0, z)
      sun.position.copy(sun.target.position).addScaledVector(sunward, 80)
    },
    dispose() {
      lighter?.()
      camp.dispose()
      people.dispose()
      land.dispose()
      ice.dispose()
      sky.dispose()
    },
  }
}

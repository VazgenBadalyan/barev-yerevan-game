// The ordinary cars one can meet, push and drive. Same handle as the detailed red
// car of the story in actors.js, but the body is drawn by carFleet.js: no model,
// no materials and no draw call of its own.
import * as T from 'three'
import { scene, models } from './engine.js'
import { CarStand } from './carFleet.js'
import { measures, nameOf, massOf, lookFor } from './carTypes.js'
import { chassis } from './dynamics.js'
import { mend } from './carHealth.js'
import { rideOf } from './rides.js'
import { beaconGlow } from './serviceFleet.js'
import { nivaCabin } from './nivaCabin.js'
import { carCabin, sealed } from './carCabin.js'
import { bodies } from './carBodies.js'

const clamp = (x, m) => Math.max(-m, Math.min(m, x))
const turned = (a) => Math.atan2(Math.sin(a), Math.cos(a))
// Lamps of cars that have no light on lie deep below the street, for the glow of
// streetLighting.js.
const unlit = [0, -60, 0, 0, -60, 0]

// look: from carMix.js. Without one it follows from the number of the car.
export function cityCar(body, { model, serial, color, service = null, preset = 0, look = lookFor(body, serial, color) }) {
  const group = new T.Group(),
    obj = new T.Group()
  scene.add(group)
  group.add(obj)
  group.visible = false
  group.rotation.order = 'YXZ'
  let size = measures(look.body ?? body)
  const stand = new CarStand(look.body ?? body, look, group)
  stand.show(true)
  // Mounts are only numbers here: the springs of dynamics.js write them, the shader reads them.
  const mounts = (list) => list.map((a) => ({ ...a, mount: { position: { y: a.rest } } }))
  let marked,
    cabin = null,
    last = null,
    yaw = null,
    tick = 0,
    lamps = service?.lamps ?? size.lamps
  const car = {
    obj,
    group,
    stand,
    modelIndex: model,
    service: service?.kind,
    get lamps() {
      return stand.lights ? lamps : unlit
    },
    music: look.music ?? 0,
    name: service ? service.name : look.cab ? 'taxi' : nameOf(body),
    preset,
    roof: service?.roof ?? size.roof,
    long: size.long,
    wide: size.wide,
    axles: mounts(size.axles),
    body: chassis(),
    ride: rideOf(service?.kind ?? stand.body, service?.roof ?? size.roof),
    mass: service?.mass ?? massOf(body),
    wheels: [],
    pos: group.position,
    // Becomes another car, when it takes the place of one that was only scenery.
    become(next, look) {
      stand.become(next, look)
      cabin?.gone?.()
      cabin = null
      stand.open = false
      const m = (size = measures(next))
      lamps = m.lamps
      Object.assign(this, { music: look?.music ?? 0, name: look?.cab ? 'taxi' : nameOf(next), roof: m.roof, long: m.long, wide: m.wide, axles: mounts(m.axles), mass: massOf(next), ride: rideOf(next, m.roof) })
      mend(this)
    },
    // player: whoever drives this car. One sees them at the wheel, behind clear glass. Only
    // buses and the steel truck show their driver on the painted windows.
    detail(distanceSquared, smooth, player = null) {
      const seen = !!player && !bodies[stand.body].bus && !sealed.has(stand.body)
      if (seen !== stand.open) {
        if (seen && !cabin) obj.add((cabin = stand.body === 'niva' && stand.marks[1] < 0.4 ? nivaCabin() : carCabin(stand.body, models.fleet, stand.marks[1])).root)
        cabin.sit(seen ? player.atWheel() : null)
        stand.open = seen
        stand.changed = true
      }
      // The light of the beacons around the bar on the roof.
      if (!service?.bar || marked) return
      marked = beaconGlow(service)
      obj.add(marked)
    },
    // Nothing of it comes later, unlike the red car of the story.
    async whole() {},
    beacon(on, time) {
      marked?.userData.beacon(on, time)
      // Twice left, twice right, as it flashes.
      const beat = (time * 2) % 1
      stand.beacon = !on ? 0 : beat % 0.25 > 0.16 ? 0 : beat < 0.5 ? 1 : 2
    },
    lights(active, stopping = false) {
      stand.lights = active ? 1 : 0
      stand.brake = stopping ? 1 : 0
      this.braking = stopping
      if (!active) stand.left = stand.right = 0
      stand.changed = true
    },
    // -1 left, 1 right, 2 both. Stays on until it is called with 0.
    signal: 0,
    // Speed in m/s, turn -1 to 1. The body nods when it brakes and leans in curves.
    update(dt, speed, turn, stopping) {
      const h = Math.max(dt, 0.001),
        soft = 1 - Math.exp(-dt * 6)
      const push = last == null ? 0 : clamp((speed - last) / h, 9)
      const swing = yaw == null ? 0 : clamp(turned(group.rotation.y - yaw) / h, 1.6)
      last = speed
      yaw = group.rotation.y
      // One that is driven or was hit stands on real springs, and those do the leaning.
      const sprung = this.body.sprung
      this.body.sprung = false
      stand.pitch += ((sprung ? 0 : clamp(-push * 0.0042, 0.026)) - stand.pitch) * soft
      stand.roll += ((sprung ? 0 : clamp(speed * swing * 0.0056, 0.036)) - stand.roll) * soft
      stand.spin = (stand.spin + (speed * dt) / size.wheel) % (Math.PI * 2)
      stand.steer += (clamp(turn * 0.39, 0.6) - stand.steer) * (1 - Math.exp(-dt * 11))
      stand.blur = Math.max(0, Math.min(1, (Math.abs(speed) - 6) / 9))
      for (const [k, a] of this.axles.entries()) stand.travel[k] = a.mount.position.y - a.rest
      tick += dt
      const on = tick % 0.72 < 0.4 ? 1 : 0
      stand.left = this.signal === -1 || this.signal === 2 ? on : 0
      stand.right = this.signal === 1 || this.signal === 2 ? on : 0
      this.lights(true, stopping)
      if (stand.open) {
        // It nods and leans with the body, and is gone when the camera stands in the car.
        cabin.careful()
        if (cabin.blows !== stand.blows) (cabin.blows = stand.blows), cabin.bend?.(stand.dents)
        cabin.root.rotation.set(stand.pitch, 0, stand.roll)
        cabin.root.visible = stand.id >= 0
      }
      stand.grounded = this.body.clearance < 0.135 && this.body.hang < 0.065 && !this.body.tip
      stand.over = Math.max(0, ...this.axles.map((a) => a.edges ?? 0))
    },
  }
  return car
}

// A box without a picture, for the ends of a long bus: see carBuses.js.
export function hiddenCar(roof = 3) {
  const group = new T.Group()
  group.rotation.order = 'YXZ'
  group.visible = false
  return {
    obj: new T.Group(), group, pos: group.position, modelIndex: 1, name: 'bus', preset: 0, roof, long: 4.5, wheels: [], hidden: true,
    lamps: unlit, axles: mountsOf(), body: { ...chassis(), clearance: 1 }, mass: 9800, detail() {}, beacon() {}, lights() {}, update() {},
  }
}
const mountsOf = () => measures('camry').axles.map((a) => ({ ...a, mount: { position: { y: a.rest } } }))

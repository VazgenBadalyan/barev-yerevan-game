// The trains of the Yerevan metro. One car stands at its own middle: the floor is y 0,
// −z is forwards. All trains share their shapes, only paint and fronts differ.
//
// const model = metroTrain(paint, { phone, light })
// const train = model.make('orange')   a train; train.cars are its one to three cars
// train.wear(kind)                     the same train as another one, while nobody sees it
// train.doors('left', 0…1), train.to(name), train.update(dt, speed, place)
//   place: { ends: [south, north], open } at a platform, { kind } of the line on the way
// train.plans[k].open.left, train.plans[k].shut, train.seats[k], train.stands[k]: a car
//   with a cab has less room than one without
// model.pick(route)                    which train comes next, as often as in real life
// await model.prepare(kind, step)      builds it in small pieces, long before it is needed
//
// The shapes: metroTrainOutside.js, metroTrainFace.js, metroTrainInside.js.
// The paint: metroLiveries.js, metroTrainPaint.js.
import * as T from 'three'
import { renderer } from './engine.js'
import { floorPlan } from './outingPlan.js'
import { cells, floorPicture, furnishing, insideCab, insideCore, insideEnd, insideSheet, insideSimple, insides } from './metroTrainInside.js'
import { front, signStep } from './metroTrainFace.js'
import { liveries, liverySheet, longPicture } from './metroLiveries.js'
import { core, coreGlass, endGlass, plainEnd } from './metroTrainOutside.js'
import { trainPaint } from './metroTrainPaint.js'
import { dyed, lamps, placed, size } from './metroTrainShapes.js'

const { PI, abs, exp, floor, hypot, max, min, random, sin } = Math
const { pitch, doors: doorZ, bays, leaf, bulkhead, inner } = size
const wide = 2 * leaf, half = size.half
// Everything a ride needs to know about the room in a car.
const wallAt = (end) => (end === 'front' ? bulkhead : 9.25)

// Where you can walk. side: which doors are open, none while the train runs.
function carPlan([front_, back], side) {
  const plan = floorPlan(), z0 = -wallAt(front_), z1 = wallAt(back)
  plan.floor(0, (z0 + z1) / 2, 2 * inner, z1 - z0)
  for (const s of [-1, 1]) {
    const open = side === (s < 0 ? 'left' : 'right')
    let from = z0
    for (const z of [...doorZ, null]) {
      const to = z === null ? z1 : z - leaf
      plan.wall(s * (half - 0.03), (from + to) / 2, 0.16, to - from)
      if (z === null) break
      if (open) plan.floor(s * (half + 0.12), z, 0.56, wide)
      else plan.wall(s * (half - 0.03), z, 0.16, wide)
      from = z + leaf
    }
    // Benches with their wings. The eye looks over them, but never through the wall of the car.
    for (const c of bays) plan.wall(s * 1.01, c, 0.5, 2.86, { h: 0.9, clear: true })
    if (front_ !== 'front') plan.wall(s * 1.01, -8.52, 0.5, 1.5, { h: 0.9, clear: true })
    if (back !== 'front') plan.wall(s * 1.01, 8.52, 0.5, 1.5, { h: 0.9, clear: true })
  }
  plan.wall(0, z0 - 0.1, 2.7, 0.2)
  plan.wall(0, z1 + 0.1, 2.7, 0.2)
  return plan
}
function places([front_, back]) {
  const seats = [], stands = []
  for (const s of [-1, 1]) {
    const seat = (z) => seats.push({ x: s * 0.955, z, yaw: (-s * PI) / 2, pose: 'sit', seat: 0.45 })
    for (const c of bays) for (let i = 0; i < 6; i++) seat(c + (i - 2.5) * 0.46)
    if (front_ !== 'front') for (const i of [0, 1, 2]) seat(-8.05 - i * 0.46)
    if (back !== 'front') for (const i of [0, 1, 2]) seat(8.05 + i * 0.46)
  }
  // With their backs to the doors that mostly stay shut, never two at one door: the passage,
  // the windows before the benches and the camera behind the player stay free.
  for (const z of [-2.62, 7.2]) stands.push({ x: 0.92, z, yaw: -PI / 2, pose: 'phone' })
  // One hand at the long rail, which hangs a hand's width in front of them.
  for (const z of [-6.6, 2.0]) stands.push({ x: 0.89, z, yaw: -PI / 2, pose: 'hold' })
  return { seats, stands }
}

// A part of a car that decides for itself what the eye can see of it.
class Shell extends T.Object3D {
  constructor(phone) {
    super()
    this.isLOD = true
    this.autoUpdate = true
    this.near = phone ? 3.5 : 6
    this.eye = new T.Vector3()
    this.back = new T.Matrix4()
  }
  update(camera) {
    const { eye } = this
    eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(this.back.copy(this.matrixWorld).invert())
    const dx = max(0, abs(eye.x) - 1.3), dz = max(0, abs(eye.z) - 9.3), within = !dx && !dz && eye.y > -0.3 && eye.y < 2.2
    // In line with the car: you sit in the next one and see this one through two windows.
    const fine = within || (dx > 0 && hypot(dx, dz) < this.near)
    this.fine.visible = fine
    this.simple.visible = !fine
    // From inside nothing of the outside can be seen.
    this.outer.visible = !within
  }
}

export function metroTrain(paint, { phone = false, light = { evening: 0 } } = {}) {
  let gone = false
  const mats = trainPaint({ phone }), kept = new Map(), built = new Map(), trains = [], rooms = new Map(), textures = new Set()
  const once = (key, make) => kept.get(key) ?? kept.set(key, make()).get(key)
  const picture = (key, make) => once(key, () => {
    const map = make()
    textures.add(map)
    return map
  })
  // ---------------------------------------------------------------- shapes, each built once
  const coreOf = () => once('core', () => core(phone)), endOf = () => once('end', () => plainEnd(phone))
  const frontOf = (type) => once('front ' + type, () => front(type, phone))
  const turned = (key, part) => once(key + ' turned', () => placed(part(), { turn: PI }))
  const rear = (key, part) => once(key + ' rear', () => placed(part(), { rear: true }))
  const pieces = (about, [a, b]) => ({
    outer: [
      coreOf,
      a === 'front' ? () => turned('front ' + about.front, () => frontOf(about.front).body) : () => turned('end', endOf),
      b === 'front' ? () => rear('front ' + about.front, () => frontOf(about.front).body) : endOf,
    ],
    fine: [
      () => once('inside', () => insideCore(phone)),
      () => once('furniture' + insides[about.inside].seats + insides[about.inside].rails + !!insides[about.inside].ornament + a + b, () => furnishing(insides[about.inside], phone, [a, b])),
      a === 'front' ? () => turned('cab', () => once('cab', () => insideCab(phone))) : () => turned('inside end', () => once('inside end', () => insideEnd(phone))),
      b === 'front' ? () => once('cab', () => insideCab(phone)) : () => once('inside end', () => insideEnd(phone)),
    ],
    simple: [() => once('simple' + a + b, () => insideSimple([a, b]))],
    glass: [
      () => once('glass', () => coreGlass(phone, cells)),
      a === 'front' ? () => turned('glass ' + about.front, () => frontOf(about.front).glass) : () => turned('end glass', () => once('end glass', () => endGlass(phone))),
      b === 'front' ? () => rear('glass ' + about.front, () => frontOf(about.front).glass) : () => once('end glass', () => endGlass(phone)),
    ],
  })
  const glareOf = (about, [a, b]) => {
    if (a !== 'front' && b !== 'front') return null
    return once('glare ' + about.front + a + b, () => {
      const base = frontOf(about.front).glare, list = []
      if (a === 'front') list.push(base.clone().rotateY(PI))
      if (b === 'front') {
        const g = base.clone(), { array } = g.attributes.look
        for (let i = 2; i < array.length; i += 4) array[i] += 5
        list.push(g)
      }
      return list.length > 1 ? together(list) : list[0]
    })
  }
  function together([a, b]) {
    const g = new T.BufferGeometry(), n = a.attributes.position.count
    for (const name of Object.keys(a.attributes)) {
      const p = a.attributes[name], q = b.attributes[name], out = new Float32Array(p.array.length + q.array.length)
      out.set(p.array)
      out.set(q.array, p.array.length)
      g.setAttribute(name, new T.BufferAttribute(out, p.itemSize))
    }
    return g.setIndex([...a.index.array, ...[...b.index.array].map((i) => i + n)])
  }
  // One kind of train: a list of finished cars and its pictures. jobs lets it be built in steps.
  function jobs(kind) {
    const about = liveries[kind], list = [], kinds = [...new Set(about.cars.map((q) => q.join(' ')))].map((q) => q.split(' '))
    for (const ends of kinds) for (const part of Object.values(pieces(about, ends)).flat()) list.push(part)
    list.push(() => picture('sheet ' + kind, () => liverySheet(about)), () => picture('long ' + kind, () => longPicture(about)))
    list.push(() => picture('inside sheet', insideSheet), () => picture('floor', floorPicture))
    for (const ends of kinds) {
      const p = pieces(about, ends), colours = { ...about.slots }, key = ' ' + ends.join(' ')
      list.push(() => once('outer ' + kind + key, () => dyed(p.outer.map((q) => q()), colours)))
      // The insides of several trains are the same.
      list.push(() => once('fine ' + about.inside + key, () => dyed(p.fine.map((q) => q()), insides[about.inside])))
      list.push(() => once('simple ' + about.inside + key, () => dyed(p.simple.map((q) => q()), insides[about.inside])))
      list.push(() => once('panes ' + about.front + about.slots.film + key, () => dyed(p.glass.map((q) => q()), colours)), () => glareOf(about, ends))
    }
    list.push(() => roomOf(about.inside))
    return list
  }
  function kindOf(kind) {
    if (built.has(kind)) return built.get(kind)
    for (const job of jobs(kind)) job()
    const about = liveries[kind], { inside } = about
    const cars = about.cars.map((ends) => {
      const key = ' ' + ends.join(' ')
      return { ends, outer: kept.get('outer ' + kind + key), fine: kept.get('fine ' + inside + key), simple: kept.get('simple ' + inside + key), glass: kept.get('panes ' + about.front + about.slots.film + key), glare: glareOf(about, ends) }
    })
    const q = { kind, about, cars, sheet: kept.get('sheet ' + kind), long: kept.get('long ' + kind) }
    built.set(kind, q)
    return q
  }
  // A phone keeps the paint of three trains; the one that was away longest is thrown out.
  const lately = []
  function recent(kind) {
    if (lately.includes(kind)) lately.splice(lately.indexOf(kind), 1)
    lately.push(kind)
    for (const old of phone ? lately.slice(0, -3) : []) {
      if (trains.some((q) => q.kind === old)) continue
      lately.splice(lately.indexOf(old), 1)
      built.delete(old)
      for (const key of [...kept.keys()]) if (['sheet ', 'long ', 'outer '].some((q) => key === q + old || key.startsWith(q + old + ' '))) {
        textures.delete(kept.get(key))
        kept.get(key).dispose()
        kept.delete(key)
      }
    }
  }
  // What the glass and the glossy walls mirror: the car itself, once from its middle.
  function roomOf(inside) {
    if (rooms.has(inside)) return rooms.get(inside)
    const target = new T.WebGLCubeRenderTarget(phone ? 128 : 256, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), scene = new T.Scene()
    scene.background = new T.Color(0.012, 0.013, 0.015)
    const key = [...kept.keys()].find((q) => q.startsWith('fine ' + inside + ' ')), mesh = new T.Mesh(kept.get(key), mats.inner), eye = new T.CubeCamera(0.05, 30, target)
    const u = mats.inner.uniforms
    u.sheet.value = kept.get('inside sheet')
    u.lengthwise.value = kept.get('floor')
    u.mirror.value = 0
    u.room.value = null
    u.slide.value.set(0, 0)
    u.day.value.setRGB(0, 0, 0)
    eye.position.set(0, 1.25, 0)
    scene.add(mesh, eye)
    eye.updateMatrixWorld()
    eye.update(renderer, scene)
    rooms.set(inside, target)
    return target
  }

  // ---------------------------------------------------------------- one train
  function dressed(train, q, k) {
    const car = new T.Group(), shell = new Shell(phone), own = q.cars[k], ends = own.ends, state = { slide: train.slide, lamps: new Array(12).fill(0), serial: k }
    car.matrixAutoUpdate = false
    const mesh = (geometry, material, order, before) => {
      const o = new T.Mesh(geometry, material)
      o.renderOrder = order
      o.userData.shared = true
      o.onBeforeRender = () => {
        before(material.uniforms)
        material.uniformsNeedUpdate = true
      }
      shell.add(o)
      return o
    }
    const common = (u) => {
      u.slide.value.set(...train.slide)
      u.roll.value = train.roll
      u.plate.value = train.plate
      u.eye.value.copy(shell.eye)
    }, outdoors = (u) => {
      u.lamps.value = state.lamps
      u.air.value.copy(train.air)
      u.span.value.copy(train.span)
    }
    shell.outer = mesh(own.outer, mats.outer, 0, (u) => {
      common(u)
      outdoors(u)
      u.sheet.value = q.sheet
      u.lengthwise.value = q.long
      u.page.value = train.page * signStep
      u.serial.value = min(k, q.about.numbers.length - 1)
      u.skyTone.value.copy(train.skyTone)
    })
    const room = roomOf(q.about.inside).texture, indoors = (u) => {
      common(u)
      u.sheet.value = kept.get('inside sheet')
      u.room.value = room
    }
    shell.fine = mesh(own.fine, mats.inner, 0, (u) => {
      indoors(u)
      u.lengthwise.value = kept.get('floor')
      u.mirror.value = 1
      u.day.value.copy(train.day)
    })
    shell.simple = mesh(own.simple, mats.inner, 0, (u) => {
      indoors(u)
      u.lengthwise.value = kept.get('floor')
      u.mirror.value = 0
      u.day.value.copy(train.day)
    })
    shell.glass = mesh(own.glass, mats.glass, 3, (u) => {
      indoors(u)
      outdoors(u)
      u.mirror.value = 1
      u.skyTone.value.copy(train.skyTone)
    })
    if (own.glare) shell.glare = mesh(own.glare, mats.glare, 4, outdoors)
    car.add(shell)
    Object.assign(car.userData, { shell, state, ends })
    return car
  }
  const plans = new Map(), planOf = (ends) => {
    const key = ends.join(' ')
    if (!plans.has(key)) plans.set(key, { open: { left: carPlan(ends, 'left'), right: carPlan(ends, 'right') }, shut: carPlan(ends, null), ...places(ends) })
    return plans.get(key)
  }

  function make(kind = 'orange3') {
    const group = new T.Group()
    let run_ = 0, t = random() * 20, jolt = 0, joint = 0, gone = 0
    const train = {
      group, cars: [], plans: [], seats: [], stands: [], slide: [0, 0], roll: 0, plate: 0, page: 0,
      air: new T.Vector3(1, 0, 1), span: new T.Vector2(-1e4, 1e4), day: new T.Color(0, 0, 0), skyTone: new T.Color(),
      wear(next) {
        if (next === train.kind) return train
        const q = kindOf(next)
        for (const car of train.cars) car.removeFromParent()
        // The lists stay the same ones: others may hold on to them.
        train.cars.length = train.plans.length = train.seats.length = train.stands.length = 0
        q.cars.forEach((own, k) => {
          const car = dressed(train, q, k), room = planOf(own.ends)
          group.add(car)
          train.cars.push(car)
          train.plans.push({ open: room.open, shut: room.shut })
          train.seats.push(room.seats)
          train.stands.push(room.stands)
        })
        train.kind = next
        train.name = q.about.numbers.join(' ')
        return train
      },
      // side as seen by the driver; share: 0 shut, 1 open. Slow at first and at the end.
      doors(side, share) {
        const s = share * share * (3 - 2 * share) * size.travel
        train.slide[side === 'right' ? 0 : 1] = s
        train.slide[side === 'right' ? 1 : 0] = 0
      },
      // The plate behind the glass is only for the short branch.
      to: (name) => (train.plate = /charbakh|չարբախ/i.test(name ?? '') || train.kind === 'shuttle' ? 1 : 0),
      update(dt, speed = 0, place = null) {
        t += dt
        train.roll = (train.roll + (speed * dt) / 0.39) % (2 * PI)
        train.page = floor(t / 5) % 3
        const evening = light.evening ?? 0, open = place ? (place.kind ? !/tunnel/.test(place.kind) : !!place.open) : false, soft_ = 1 - exp(-dt * 2.6), to = (now, next) => now + (next - now) * (gone ? soft_ : 1)
        // Light of the place: a hall, the open sky, or nothing but the own lamps.
        const { air, span, day, skyTone } = train, dim = 1 - 0.86 * evening
        // In the evening a platform under the sky is lit by its own lamps: its light comes as it
        // is, and the sides mirror the bright roof more than the dark sky.
        const lit = !!place?.ends
        air.set(to(air.x, open && !lit ? 0.35 + 0.65 * dim : 1), to(air.y, open ? (lit ? 1 - 0.65 * evening : 1) : 0), to(air.z, open || !place ? 1 : 0.035))
        if (place?.ends && !open) span.set(-place.ends[0], place.ends[1])
        else if (place && !open) span.set(1e4, 1e4 + 1)
        else span.set(-1e4, 1e4)
        skyTone.setRGB(0.05 + 0.75 * dim, 0.07 + 0.8 * dim, 0.14 + 0.84 * dim)
        const bright = place?.ends && !open ? 0.07 : open ? 0.95 * dim - 0.1 : 0
        day.setRGB(to(day.r, bright * 0.98), to(day.g, bright), to(day.b, bright * 1.05))
        gone = 1
        // The car gives a little: slow swaying, and a knock where two rails meet.
        const v = min(1, abs(speed) / 19)
        run_ += abs(speed) * dt
        if (run_ > 12.5) {
          run_ -= 12.5
          joint = 0.001
        }
        if (joint) joint += abs(speed) * dt
        const beat = (at) => exp(-(((joint - at) / 0.35) ** 2))
        jolt = joint ? (beat(0.4) + beat(2.5) + beat(13) + beat(15.1)) * 0.0022 * v : 0
        if (joint > 18) joint = 0
        train.cars.forEach((car, k) => {
          const { shell, state } = car.userData, a = t * 1.7 + k * 2.1
          shell.position.set(0.006 * v * (sin(a) + 0.5 * sin(a * 2.3 + 1)), -jolt * (k % 2 ? 0.7 : 1), 0)
          shell.rotation.set(0.0003 * v * sin(a * 1.3), 0.0004 * v * sin(a * 0.9 + 2), 0.0016 * v * (sin(a * 0.8 + 1) + 0.4 * sin(a * 2.9)))
          const l = state.lamps, first = k === 0, last = k === train.cars.length - 1
          l[lamps.doors] = train.slide[0] + train.slide[1] > 0.02 ? 1 : 0
          l[lamps.head] = first ? 1 : 0
          l[lamps.sign] = l[lamps.cab] = 1
          l[lamps.tail + 5] = last ? 3 : 0
          l[lamps.sign + 5] = 0.05
          l[lamps.cab + 5] = 0.4
          l[lamps.crew] = first ? 0.02 : 0
        })
      },
    }
    train.wear(kind)
    train.to()
    train.update(0)
    gone = 0
    trains.push(train)
    return train
  }

  // For who only needs a car in general: a head car, which has the least room.
  const usual = planOf(['front', 'front'])
  const kinds = Object.fromEntries(Object.entries(liveries).map(([k, q]) => [k, { cars: q.cars.length, often: q.often, numbers: q.numbers }]))
  let before = ''
  return {
    count: 3, pitch, half, doorZ, wide, seats: usual.seats, stands: usual.stands, open: usual.open, shut: usual.shut, kinds, make,
    // Never the same train twice in a row.
    pick(route, roll = random()) {
      if (route === 'shuttle') return 'shuttle'
      const list = Object.entries(liveries).filter(([k, q]) => q.often && k !== before), all = list.reduce((n, [, q]) => n + q.often, 0)
      let at = roll * all
      before = (list.find(([, q]) => (at -= q.often) < 0) ?? list[0])[0]
      return before
    },
    ready: (kind) => built.has(kind),
    async prepare(kind, step = () => new Promise((run) => setTimeout(run, 24))) {
      if (built.has(kind)) return void recent(kind)
      let since = performance.now()
      for (const job of jobs(kind)) {
        job()
        if (performance.now() - since < 14) continue
        await step()
        if (gone) return
        since = performance.now()
      }
      kindOf(kind)
      recent(kind)
    },
    dispose() {
      gone = true
      for (const q of kept.values()) for (const g of [q, q?.g, q?.body?.g, q?.glass?.g, q?.glare]) if (g?.isBufferGeometry) g.dispose()
      for (const map of textures) map.dispose()
      for (const target of rooms.values()) target.dispose()
      for (const m of [mats.outer, mats.inner, mats.glass, mats.glare, mats.blank]) m.dispose()
      kept.clear()
      built.clear()
      rooms.clear()
      textures.clear()
    },
  }
}

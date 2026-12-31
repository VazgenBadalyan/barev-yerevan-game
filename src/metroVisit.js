// The metro: walk in from the street, ride through the tunnel and out into the daylight,
// and come up somewhere else in Yerevan.
//
// Everything stands where it really is: the stations, the tunnel and the houses along the
// open line share the numbers of the city. You are always at rest: on the platform the
// world stands still, in a train it moves past you.
import * as T from 'three'
import { forgetReflections } from './reflections.js'
import { phone } from './engine.js'
import { floorPlan, joined } from './outingPlan.js'
import { heap, litMaterials } from './outingKit.js'
import { outingPeople } from './outingPeople.js'
import { lineCredit, routes, stops } from './metroLine.js'
import { journey, services, timetable, times } from './metroService.js'
import { halls } from './metroHalls.js'
import { handOver } from './metroReady.js'
import { stations } from './metroPlan.js'
import { metroTrain } from './metroTrain.js'
import { course } from './metroCourse.js'
import { metroOutside } from './metroOutside.js'
import { metroSounds } from './metroSounds.js'
import { lineCard, lineStrip } from './metroMap.js'
import { evening } from './squareShow.js'
import { winter } from './season.js'

const { PI, hypot, min, max, abs, floor, random, round } = Math
const mod = (a, n) => ((a % n) + n) % n
// The light of a hall without daylight, if it asks for nothing else.
const hallLight = { hemisphere: [0xfff6e6, 0x8a8074, 2.3], sun: [0xfff2dc, 1.1] }
// The way to the sun late in the morning, in the numbers of the city.
const noon = new T.Vector3(0.51, 0.62, 0.6).normalize()

export default async function metroVisit(stage, how, step) {
  const scene = new T.Scene(), world = new T.Group(), { p } = stage
  world.matrixAutoUpdate = false
  scene.add(world)
  scene.background = new T.Color(0x05070a)
  scene.fog = new T.Fog(0x05070a, 60, 260)
  const paint = litMaterials()
  // For people and whatever moves. Halls bring light of their own in their surfaces.
  const sky = new T.HemisphereLight(0xffffff, 0xffffff, 1), lamp = new T.DirectionalLight(0xffffff, 1), sun = new T.Vector3(), turned = new T.Matrix4()
  scene.add(sky, lamp)
  // share 1: the light of "a", 0: the light of a hall under the ground.
  const tone = new T.Color()
  function shine(a = hallLight, share = 1) {
    sky.color.set(hallLight.hemisphere[0]).lerp(tone.set(a.hemisphere[0]), share)
    sky.groundColor.set(hallLight.hemisphere[1]).lerp(tone.set(a.hemisphere[1]), share)
    sky.intensity = hallLight.hemisphere[2] + (a.hemisphere[2] - hallLight.hemisphere[2]) * share
    lamp.color.set(hallLight.sun[0]).lerp(tone.set(a.sun[0]), share)
    lamp.intensity = hallLight.sun[1] + (a.sun[1] - hallLight.sun[1]) * share
    sun.set(0.2, 0.9, 0.3).lerp(a.sun[2] === undefined ? noon : sun.clone().set(a.sun[2], a.sun[3], a.sun[4]), a === hallLight ? 0 : share)
    lamp.position.copy(sun).transformDirection(turned.copy(frame).invert())
  }
  const sounds = metroSounds()
  // The hour and the season of the city: the open part of the line lies under the same sky.
  // evening: 0 by day, 1 at night.
  const light = { evening: evening.value, winter: !!winter.value, sun: noon.toArray() }
  const frame = new T.Matrix4()
  const model = metroTrain(paint, { phone, light })
  await step(0.25)
  const outside = metroOutside(paint, { phone, light })
  world.add(outside.group)
  await step(0.4)

  // ---------------------------------------------------------------- places on the line
  const poses = new Map(), tilt = new T.Matrix4()
  const routeOf = (way) => (way === routes.main.way ? routes.main : routes.shuttle)
  // A platform looks along the line: −z is the way to Shengavit, +z the way to Barekamutyun.
  function poseAt(way, s, side = 0, back = false, at = new T.Matrix4()) {
    const q = way.at(s), { y, slope } = course(routeOf(way), s), turn = back ? PI - q.yaw : -q.yaw
    at.makeRotationY(turn)
    if (slope) at.multiply(tilt.makeRotationX(Math.atan(back ? -slope : slope)))
    return at.setPosition(q.x + Math.cos(q.yaw) * side, y, q.z + Math.sin(q.yaw) * side)
  }
  const homeOf = (i) => {
    const route = stops[i].branch ? routes.shuttle : routes.main
    return { route, s: route.stops.find((q) => q.i === i).s }
  }
  const poseOf = (i) => poses.get(i) ?? poses.set(i, poseAt(homeOf(i).route.way, homeOf(i).s)).get(i)
  // ---------------------------------------------------------------- the halls
  const built = new Map()
  // While you ride, each piece of the next hall gets a picture of its own.
  const nextPicture = () => new Promise((ok) => (document.hidden ? setTimeout(ok, 50) : requestAnimationFrame(() => setTimeout(ok))))
  // Gives the hall when it is ready. Whoever asks again meanwhile waits for the same one.
  function open(i, wait = nextPicture) {
    if (built.has(i)) return built.get(i).coming
    const group = new T.Group(), plan = floorPlan(), hall = { i, about: halls[stops[i].id], group, plan, crowd: outingPeople(group, plan), ready: false, boards: [] }
    group.matrixAutoUpdate = false
    group.matrix.copy(poseOf(i))
    built.set(i, hall)
    hall.coming = make(hall, wait).catch((error) => {
      if (built.get(i) === hall) built.delete(i)
      hall.gone = true
      letGo(hall)
      throw error
    })
    return hall.coming
  }
  async function make(hall, wait) {
    const { i, about, group, plan, crowd } = hall, { default: build } = await about.load()
    Object.assign(hall, await build({ heap, paint, plan, group, crowd, stage, phone, stop: stops[i], track: about.track, light, step: wait }))
    group.userData.complete?.()
    if (!hall.gone) await handOver({ renderer: stage.renderer, camera: stage.camera, scene: stage.place?.scene, group, pause: wait, mirror: hall.mirror, gone: () => hall.gone })
    if (hall.gone) throw new Error('Not needed any more')
    world.add(group)
    hall.ready = true
    return hall
  }
  function forget(i) {
    const hall = built.get(i)
    if (!hall) return
    built.delete(i)
    hall.gone = true
    // One that is still being built stops at its next step, see open().
    if (hall.ready) letGo(hall)
  }
  function letGo(hall) {
    hall.group.removeFromParent()
    hall.dispose?.()
    hall.crowd.clear()
    hall.group.traverse((o) => {
      if (!o.isMesh || o.userData.shared) return
      o.geometry?.dispose()
      for (const m of [o.material].flat()) {
        if (paint.shared?.has(m)) continue
        m.map?.dispose()
        const at = paint.all.indexOf(m)
        if (at >= 0) paint.all.splice(at, 1)
        m.dispose()
      }
      o.skeleton?.dispose()
    })
  }

  // ---------------------------------------------------------------- the trains
  // One train for each track. Yours is one of them.
  const trains = []
  // Its first train is built in small steps, so that the loading page keeps moving.
  let first = halls[stops.find((q) => q.id === how?.station)?.id]?.single ? 'shuttle' : model.pick()
  await model.prepare(first, () => new Promise((run) => setTimeout(run)))
  trains.push(...[-1, 1].map((dir) => {
    const q = model.make(first)
    q.dir = dir
    q.group.visible = false
    world.add(q.group)
    q.riders = outingPeople(world, null)
    return q
  }))
  const trainOf = (dir) => trains.find((q) => q.dir === dir)
  const at = new T.Matrix4()
  function put(train, route, s) {
    // At the end of a single track the train goes back as it stands, last car first.
    const { way } = route, { dir } = train, head = train.turned ? -dir : dir
    train.s = s
    train.group.visible = true
    train.cars.forEach((car, k) => {
      const here = s - head * (k - (train.cars.length - 1) / 2) * model.pitch
      // Before the first and behind the last point the rails go on straight, like the tunnel.
      const on = max(0, min(way.length, here)), more = here - on, { yaw } = way.at(on)
      poseAt(way, on, course(route, on).side * dir, head < 0, at)
      at.elements[12] += Math.sin(yaw) * more
      at.elements[14] -= Math.cos(yaw) * more
      car.matrix.copy(at)
    })
  }

  // ---------------------------------------------------------------- where you are
  let here = max(0, stops.findIndex((q) => q.id === how.station)), hall = null, tables = [], riding = null, t = 0
  const back = new T.Matrix4(), v = new T.Vector3()
  // The world is seen from another place, and you stay where you are in it.
  function lookFrom(next) {
    const turnOf = (m) => Math.atan2(m.elements[8], m.elements[10])
    v.copy(p).applyMatrix4(frame).applyMatrix4(back.copy(next).invert())
    const turn = turnOf(next) - turnOf(frame)
    frame.copy(next)
    const { pitch } = stage
    stage.put(v.x, v.z, stage.yaw + turn, v.y)
    stage.pitch = pitch
    settle()
  }
  function settle() {
    world.matrix.copy(frame).invert()
    world.matrixWorldNeedsUpdate = true
  }
  const local = (m) => v.copy(p).applyMatrix4(frame).applyMatrix4(back.copy(m).invert())

  // Trains that call here, with their numbers in the plan of the platform.
  const single = () => !!halls[stops[here].id].single
  const sideOf = (table) => (!!halls[stops[here].id].sides !== !!table.train.turned ? 'right' : 'left')
  const standing = (table) => ['open', 'closing'].includes(table.phase) && table.train.group.visible
  function carsHere() {
    const list = []
    for (const table of tables) if (standing(table)) for (const [k, car] of table.train.cars.entries()) {
      back.copy(frame).invert().multiply(car.matrix)
      list.push({ plan: table.train.plans[k].open[sideOf(table)], x: back.elements[12], z: back.elements[14], turn: Math.atan2(back.elements[8], back.elements[10]) })
    }
    return list
  }
  let near = []
  const plan = joined(() => (riding ? near : [{ plan: hall.plan, x: 0, z: 0, turn: 0 }, ...near]))
  // Which car you are in, if any.
  function carWithYou() {
    for (const table of tables)
      if (standing(table)) for (const [k, car] of table.train.cars.entries()) {
        const q = local(car.matrix)
        if (abs(q.x) < model.half - 0.05 && abs(q.z) < model.pitch / 2 && abs(q.y) < 0.6) return { table, k, car }
      }
    return null
  }

  // From the platform one does not look at oneself through the wall of a waiting train.
  function inTrain(x, y, z) {
    for (const table of tables)
      if (standing(table)) for (const car of table.train.cars) {
        const q = eyes.set(x, y, z).applyMatrix4(frame).applyMatrix4(turned.copy(car.matrix).invert())
        if (abs(q.x) < model.half + 0.08 && abs(q.z) < model.pitch / 2 && q.y > -1.2 && q.y < 2.5) return true
      }
    return false
  }

  // Some halls are darker outside than under their lamps.
  const skyHere = () => (typeof hall.sky === 'function' ? hall.sky(p) : hall.sky)
  function arrive(i, table = null) {
    here = i
    hall = built.get(i)
    const list = services(i)
    tables = (single() ? [-1] : [-1, 1]).flatMap((dir) => {
      const own = list.filter((q) => q.dir === dir)
      if (!own.length) return []
      const next = table?.dir === dir ? table : Object.assign(timetable(own, times.first + (dir > 0 ? 0 : 11) + random() * 6), { dir, train: trainOf(dir) })
      next.route = routes[next.now.route]
      if (!table || next !== table) {
        next.train.group.visible = false
        nextTrain(next)
      }
      return next
    })
    for (const train of trains) if (!tables.some((q) => q.train === train)) train.group.visible = false
    paint.bright.value = 1
    shine(skyHere())
  }

  // Which train comes next. It is made in small steps while the track is empty.
  function nextTrain(table) {
    table.kind = first && (first === 'shuttle') === (table.now.route === 'shuttle') ? first : model.pick(table.now.route)
    first = null
    model.prepare(table.kind).catch(console.error)
  }

  // ---------------------------------------------------------------- people who ride along
  function fill(table) {
    const { train } = table, { riders } = train
    for (const q of [...riders.people]) riders.remove(q)
    train.wear(table.kind)
    train.to(stops[table.now.to].name)
    const count = train.cars.length
    // The car that will stop next to you.
    const q = local(poseOf(here)), k = max(0, min(count - 1, round((count - 1) / 2 + ((train.turned ? -table.dir : table.dir) > 0 ? q.z : -q.z) / model.pitch)))
    const spots = [...train.seats[k]].sort(() => random() - 0.5).slice(0, phone ? 3 : 6), stands = [...train.stands[k]].sort(() => random() - 0.5).slice(0, phone ? 1 : 2)
    riders.car = k
    spots.concat(stands).forEach((spot, n) => {
      const person = riders.add({ ...spot, y: 0, parent: train.cars[k], style: 2 + mod(n + floor(t), 5), face: mod(n * 5 + floor(t), 16), serial: n, shirt: shirts[mod(n * 3 + floor(t), shirts.length)] })
      person.inCar = true
    })
  }
  const shirts = [0x3b4654, 0x7a756c, 0x2f3a33, 0x5c3b3b, 0x8c8f94, 0xc9c2b4, 0x31415c, 0x6b5a48]

  // ---------------------------------------------------------------- a ride
  function depart(table, k) {
    const { now } = table, car = table.train.cars[k]
    riding = { table, k, train: table.train, route: routes[now.route], j: journey(now.route, here, now.next), t: 0, from: here, to: now.next, next: null, told: 0 }
    lookFrom(car.matrix)
    near = [{ plan: table.train.plans[k].shut, x: 0, z: 0, turn: 0 }]
    for (const q of tables) if (q !== table) q.train.group.visible = false
    tables = []
    sounds.start()
    const mine = riding, { to } = mine
    mine.loading = open(to).then((next) => (mine.next = next)).catch(async (error) => {
      // The next hall did not load: the train goes back to where it came from.
      if (riding === mine && (await stage.trouble(error, { station: stops[to].id, platform: true })) !== 'again') mine.lost = true
    })
    strip.go(riding.from, riding.to)
  }
  function ride(dt) {
    const r = riding, whole = r.j.whole
    // A hall that is still on its way keeps the train in the tunnel a little longer.
    const ready = r.next?.ready
    const runs = ready || r.j.at(r.t).left > 260 || r.t < 4
    if (runs) r.t += dt
    if (r.lost && r.t > 5) turnBack(r)
    const q = r.j.at(r.t)
    put(r.train, r.route, q.s)
    frame.copy(r.train.cars[r.k].matrix)
    settle()
    r.v = q.v
    if (q.d > 240 && !r.lost && r.next && built.has(r.from) && r.from !== r.to && wish !== r.from) forget(r.from)
    outside.update(dt, r.route, q.s, r.j.dir, q.v, !runs)
    shine(outside.sky, outside.daylight ?? 0)
    sounds.run(dt, q.v / 19.5, r.route.way.at(q.s).kind)
    strip.at(q.d / r.j.far)
    if (!r.told && r.t > 5) {
      r.told = 1
      stage.say(`Next stop: ${stops[r.to].name}`, 4)
    }
    if (r.t >= whole && ready) stopHere()
  }
  function stopHere() {
    const { table, train, to } = riding, last = !!halls[stops[to].id].single, dir = last ? -1 : table.dir, head = train.turned ? -train.dir : train.dir
    for (const q of trains) q.dir = q === train ? dir : -dir
    train.turned = head !== dir
    const list = services(to).filter((q) => q.dir === dir)
    const next = Object.assign(timetable(list), { dir, train })
    next.stands(list.find((q) => q.route === table.now.route) ?? list[0])
    riding = null
    lookFrom(poseOf(to))
    arrive(to, next)
    sounds.stop()
    strip.at(1)
    stage.say(stops[to].name + (last || next.now.ends ? '. This train ends here.' : ''), 5)
  }
  // The hall is there before it gets dark, so nobody waits in front of a black picture.
  async function turnBack(r) {
    if (r.turning) return
    r.turning = true
    if (await go(r.from)) stage.say('The next station didn’t open. The train went back.', 5)
    else setTimeout(() => (r.turning = false), 4000)
  }
  // Where you want to go without the ride. Only the last choice counts.
  let wish = null
  const needed = (i) => (riding ? i === riding.from || i === riding.to : i === here)
  async function go(i) {
    if (wish !== null && wish !== i && !needed(wish)) forget(wish)
    wish = i
    try {
      await open(i)
      await outside.prepare?.(i)
      // The train may have brought you there meanwhile.
      while (wish === i && !leaving() && (riding || here !== i)) {
        if (stage.fade(() => wish === i && jump(i))) return true
        await nextPicture()
      }
    } catch (error) {
      // Chosen, let go and chosen again: only the last request counts.
      if (wish !== i || error.message === 'Not needed any more') return false
      const why = await stage.trouble(error, { station: stops[i].id, platform: true })
      if (wish === i) stage.say(why === 'dropped' ? 'The connection dropped.' : 'This station didn’t open.', 5)
    }
    if (wish === i) wish = null
    return false
  }
  // Straight to a platform.
  async function jumpTo(i) {
    await open(i)
    await outside.prepare?.(i)
    jump(i)
  }
  function jump(i) {
    const next = built.get(i)
    if (!next?.ready) return
    seat = wish = riding = null
    near = []
    for (const k of [...built.keys()]) if (k !== i) forget(k)
    frame.copy(poseOf(i))
    settle()
    arrive(i)
    for (const table of tables) table.train.group.visible = false
    const { x, z, y = 0, yaw = 0 } = next.platform ?? next.entry
    stage.put(x, z, yaw, y)
    strip.go(i, i)
    outside.rest(poseOf(i), stops[i].open)
  }
  function choose() {
    if (stage.open) return stage.closeCard()
    const card = stage.card(lineCard(here), (k) => ['Escape', 'KeyM', 'KeyE'].includes(k) && stage.closeCard())
    card.onclick = (e) => {
      const b = e.target.closest('button')
      if (!b) return
      stage.closeCard()
      travel(b.dataset.stop)
    }
  }
  function travel(id) {
    const i = stops.findIndex((q) => q.id === id)
    if (i < 0) return
    if (i === here && !riding) return void (wish = null)
    stage.say('On the way to ' + stops[i].name, 5)
    go(i)
  }

  // Up to the street, where the game has one. A station may have more than one way out.
  function street(e) {
    if (e.visit) return stage.go(e.visit, { mission: e.visit })
    const doors = stations.filter((q) => q.id === stops[here].id), door = doors[e.gate ?? 0] ?? doors[0]
    if (door) return stage.leave(door.exit, stops[here].name + '   ·   Yerevan Metro')
    if (e.press) return e.press()
    stage.say('This part of the city is not in the game yet. The next train takes you back.', 5)
  }

  // ---------------------------------------------------------------- a seat by the window
  let seat = null
  const sleepy = () => riding && riding.t > 6 && riding.j.whole - riding.t > 14
  const doze = () => stage.fade(() => riding && riding.next?.ready && (riding.t = max(riding.t, riding.j.whole - 9)))
  const inCar = new T.Matrix4(), eyes = new T.Vector3()
  const place = () => inCar.copy(frame).invert().multiply(seat.train.cars[seat.k].matrix)
  // Everybody else rides in one car, the one that stopped next to you.
  const others = (train, k) => (train.riders.car === k ? train.riders.people : [])
  function freeSeat(train, k, q) {
    let best = null, d = 0.95
    for (const spot of train.seats[k]) {
      const far = hypot(spot.x * 0.75 - q.x, spot.z - q.z)
      if (far < d && !others(train, k).some(({ body: { pos } }) => abs(pos.x - spot.x) < 0.3 && abs(pos.z - spot.z) < 0.42)) [best, d] = [spot, far]
    }
    return best
  }
  function sit(train, k, spot) {
    seat = { train, k, spot, turn: 0, tip: -0.03 }
    stage.player.obj.visible = false
  }
  function stand() {
    if (!seat) return
    const { spot, turn } = seat, m = place()
    v.set(Math.sign(spot.x) * 0.42, 0, spot.z).applyMatrix4(m)
    const heading = headingIn(m) + turn
    seat = null
    stage.put(v.x, v.z, heading, v.y)
  }
  // The way you look from your seat: straight across, out of the window on the other side.
  const headingIn = (m) => (seat.spot.x > 0 ? -PI / 2 : PI / 2) - Math.atan2(m.elements[8], m.elements[10])
  const sitting = {
    frozen: true,
    get active() {
      return !!seat
    },
    turn(dx, dy) {
      seat.turn = max(-1.5, min(1.5, seat.turn + dx))
      seat.tip = max(-0.7, min(0.5, seat.tip + dy))
    },
    press: (k) => (k === 'KeyZ' ? sleepy() && doze() : ['KeyE', 'Space', 'KeyW'].includes(k) && stand()),
    leave: stand,
    hints: () => [['KeyE', 'E', 'Stand up'], ...(sleepy() ? [['KeyZ', 'Z', 'Doze until the next stop']] : []), ['KeyM', 'M', 'Travel']],
    view(camera) {
      const m = place(), { spot } = seat
      camera.position.copy(eyes.set(spot.x * 0.86, 1.2, spot.z).applyMatrix4(m))
      camera.rotation.set(seat.tip, -(headingIn(m) + seat.turn), 0, 'YXZ')
      camera.fov = 55
      // You go where your seat goes.
      p.copy(eyes.set(spot.x * 0.44, 0, spot.z).applyMatrix4(m))
      stage.player.obj.visible = false
      return true
    },
  }

  // ---------------------------------------------------------------- once a picture
  const strip = lineStrip(stage.layer, travel)
  let over = false
  const leaving = () => over
  function dispose() {
    over = true
    wish = null
    for (const i of [...built.keys()]) forget(i)
    for (const { riders } of trains) riders.clear()
    forgetReflections()
    model.dispose?.()
    outside.dispose?.()
  }
  stage.undo.push(dispose, () => sounds.end())
  strip.go(here, here)
  let announced = null, inside = null
  function station(dt) {
    near = carsHere()
    const with_ = (inside = carWithYou())
    for (const table of tables) {
      const { train } = table, mine = with_?.table === table
      const change = table.tick(dt, (mine && table.now.ends) || atDoor(table))
      if (change === 'away') nextTrain(table)
      if (change === 'coming') {
        train.turned = single()
        table.route = routes[table.now.route]
        fill(table)
        sounds.coming()
      }
      const { along } = table
      if (along === null) train.group.visible = false
      else put(train, table.route, homeAlong(table) + table.dir * (single() ? abs(along) : along))
      train.doors(sideOf(table), table.door)
      if (change === 'open') sounds.doors(true)
      if (change === 'closing') sounds.doors(false)
      if (change === 'going') {
        if (mine) return depart(table, with_.k)
        sounds.leaves()
      }
      if (table.phase !== 'away') sounds.pass(table.speed / 15, train.group.visible ? middle(train) : 200)
    }
    sounds.hall(dt)
    near = carsHere()
    if (with_ && announced !== with_.table) {
      announced = with_.table
      const { now } = with_.table
      stage.say(now.ends ? 'Last stop. This train goes no further.' : `Towards ${stops[now.to].name}. Next stop: ${stops[now.next].name}`, 4)
    } else if (!with_) announced = null
    if (strip.shown !== !!with_) strip.show(!!with_ || !!riding)
  }
  const homeAlong = (table) => table.route.stops.find((q) => q.i === here).s
  const middle = ({ cars }) => {
    const q = local(cars[cars.length >> 1].matrix)
    return hypot(q.x, q.z)
  }
  // Nobody is caught by a door.
  function atDoor(table) {
    if (!standing(table)) return false
    for (const car of table.train.cars) {
      const q = local(car.matrix)
      if (abs(q.x * (sideOf(table) === 'left' ? -1 : 1) - model.half) < 0.42 && model.doorZ.some((z) => abs(q.z - z) < model.wide / 2 + 0.1)) return true
    }
    return false
  }

  await open(here, (share) => step(0.4 + 0.4 * share))
  await outside.prepare?.(here)
  await step(0.85)
  if (hall === null) hall = built.get(here)
  frame.copy(poseOf(here))
  settle()
  arrive(here)
  outside.rest(poseOf(here), stops[here].open)
  const entry = (how.gate !== undefined && hall.entries?.[how.gate]) || hall.entry

  return {
    scene, plan, credit: lineCredit,
    start: how.platform ? hall.platform ?? entry : entry,
    hum: 0.05,
    // The halls bring the dark of their corners along, see outingKit.js.
    corners: 0.4,
    get jumps() {
      return !riding && !carWithYou()
    },
    get lens() {
      if (riding || carWithYou()) return { back: 1.75, up: 1.62, side: 0.34, fov: 66 }
      return hall.lens?.(p) ?? { back: 2.9, up: 1.68, side: 0.5, fov: 60 }
    },
    update(dt, time) {
      t = time
      if (riding) ride(dt)
      else station(dt)
      if (!riding && typeof hall.sky === 'function') shine(skyHere())
      for (const q of built.values()) if (q.ready) {
        const you = q.i === here && !riding ? p : local(q.group.matrix).clone()
        q.crowd.update(dt, t, you)
        q.update?.(dt, t, you, tables)
      }
      const place = riding ? { kind: riding.route.way.at(riding.train.s).kind } : { ends: halls[stops[here].id].ends, open: stops[here].open }
      for (const table of riding ? [riding.table] : tables) {
        const { train } = table
        if (!train.group.visible) continue
        if (train.riders.people.length) train.riders.update(dt, t, local(train.cars[min(train.cars.length - 1, train.riders.car ?? 0)].matrix).clone())
        train.update(dt, riding ? riding.v : table.speed, place)
      }
      if (!riding) outside.still?.(dt, trains)
      // Below the tracks of an open station nothing of the city can be seen.
      outside.group.visible = !!riding || !hall.below?.(p)
    },
    solid(x, z, y, r, visit) {
      if (riding) return riding.k === riding.train.riders.car && riding.train.riders.contact(x, z, y, r, visit)
      if (inside && inside.k === inside.table.train.riders.car) {
        // The people in a waiting car, as the car stands.
        const m = back.copy(frame).invert().multiply(inside.car.matrix).elements, turn = Math.atan2(m[8], m[10]), c = Math.cos(turn), s = Math.sin(turn), q = local(inside.car.matrix)
        inside.table.train.riders.contact(q.x, q.z, q.y, r, (nx, nz, deep) => visit(nx * c + nz * s, -nx * s + nz * c, deep))
      }
      hall.crowd.contact(x, z, y, r, visit)
    },
    job: sitting,
    // In a car the camera stays in the car, unless its door stands open behind you.
    blocked(x, y, z) {
      if (riding) return abs(x) > 1.16 || y > 2.04
      if (!inside) return inTrain(x, y, z)
      if (inside.table.phase === 'open') return false
      const q = eyes.set(x, y, z).applyMatrix4(frame).applyMatrix4(turned.copy(inside.car.matrix).invert())
      return abs(q.x) > 1.16 || q.y > 2.04
    },
    greet: (q) => (riding ? riding.k === riding.train.riders.car && riding.train.riders.greet(q) : hall.crowd.greet(q)),
    // On a phone there is no M to press.
    hints: () => [['KeyM', 'M', 'Travel']],
    offers(q) {
      const car = riding ? { train: riding.train, k: riding.k } : inside && { train: inside.table.train, k: inside.k }
      const spot = car && freeSeat(car.train, car.k, riding ? q : local(car.train.cars[car.k].matrix)), sits = spot && { text: 'Sit down', d: 0.8, press: () => sit(car.train, car.k, spot) }
      if (riding) return [sits, sleepy() && { text: 'Doze until the next stop', d: 9, press: doze }]
      const list = (hall.exits ?? []).map((e) => ({ d: hypot(e.x - q.x, e.z - q.z), e })).filter(({ d, e }) => d < (e.r ?? 1.7) && abs((e.y ?? 0) - q.y) < 1.4)
      const who = hall.crowd.near(q)
      return [
        ...list.map(({ d, e }) => ({ d, text: e.text ?? 'Go up to the street', press: () => street(e) })),
        sits,
        ...(hall.offers?.(q) ?? []),
        who?.lines && { d: 1, text: who.name ? 'Talk to ' + who.name : 'Say hello', press: () => hall.crowd.talk(who, stage.speak) },
      ]
    },
    key(k) {
      if (k === 'KeyM') return choose(), true
      return false
    },
    where: () => {
      if (riding) return [stops[riding.to].hy, 'Yerevan Metro', 'Towards ' + stops[riding.table.now.to].name]
      const [hy, en, line] = hall.where?.(p) ?? [stops[here].hy, stops[here].name, 'YEREVAN METRO']
      return [hy, en, line]
    },
    gone: () => sounds.end(),
    dispose,
    // Where to begin when the graphics have to be painted again.
    get now() {
      return { station: stops[riding ? riding.to : here].id, platform: true }
    },
    // For tests in the browser.
    get state() {
      return { station: stops[here].id, riding: riding && { to: stops[riding.to].id, t: riding.t, whole: riding.j.whole, ready: !!riding.next?.ready }, trains: tables.map((q) => ({ dir: q.dir, phase: q.phase, due: q.due, to: q.now.to })) }
    },
    test: { jumpTo, go, trains, model, outside, built, get tables() { return tables }, get riding() { return riding }, get hall() { return hall } },
  }
}

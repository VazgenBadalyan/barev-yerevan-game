// What passes by the windows and what lies beyond the platforms: the dark tunnel, the open
// line behind the railway station, the sky over it.
//
// Two parts take turns. The tunnel (metroTunnel.js) is always here and very small. The open
// line (metroYards.js) is loaded when a train or the player comes near to it, and built bit
// by bit while the train is still in the dark.
import * as T from 'three'
import { renderer, textures } from './engine.js'
import { routes, stops } from './metroLine.js'
import { metroTunnel } from './metroTunnel.js'
import { dayAt, hallSpan, inOpen, nameOf, toOpen, tubes } from './metroTunnelPlan.js'
import { late } from './lateCode.js'

const yardsCode = late(() => import('./metroYards.js'))

const { abs, hypot, max, min } = Math
const near = 1000, gone = 1700
// The light of the day for people and trains: by day, in the evening, at night.
const lights = [
  { at: 0, hemisphere: [0xdce8f8, 0xb0a48e, 2.7], sun: [0xfff0d6, 2.5] },
  { at: 0.35, hemisphere: [0xb4b8d8, 0x9a7f68, 1.7], sun: [0xffb070, 1.5] },
  { at: 0.65, hemisphere: [0x55648c, 0x3a3634, 0.8], sun: [0x8094c0, 0.12] },
  { at: 1, hemisphere: [0x2c3654, 0x22201f, 0.45], sun: [0x8094c0, 0.05] },
]
function lightAt(evening, winter) {
  let i = 0
  while (i < lights.length - 2 && lights[i + 1].at < evening) i++
  const a = lights[i], b = lights[i + 1], t = max(0, min(1, (evening - a.at) / (b.at - a.at))), mix = (p, q) => new T.Color(p).lerp(new T.Color(q), t).getHex()
  return {
    hemisphere: [mix(a.hemisphere[0], b.hemisphere[0]), winter ? 0xd5dbe4 : mix(a.hemisphere[1], b.hemisphere[1]), a.hemisphere[2] + (b.hemisphere[2] - a.hemisphere[2]) * t],
    sun: [mix(a.sun[0], b.sun[0]), a.sun[1] + (b.sun[1] - a.sun[1]) * t],
  }
}

export function metroOutside(paint, { phone = false, light = {} } = {}) {
  const { evening = 0, winter = false, sun = [0.51, 0.62, 0.6] } = light
  const group = new T.Group(), tunnel = metroTunnel({ phone }), pool = Array.from({ length: 4 }, () => tunnel.tube())
  group.add(tunnel.group)
  const base = lightAt(evening, winter), sky = { hemisphere: base.hemisphere, sun: [...base.sun, ...sun] }
  const wide = phone ? 7 : 11, dim = 1 - 0.55 * min(1, evening * 1.2)
  let yards = null, loading = null, off = false, daylight = 0, wait = 0
  // Where you are: "still" on a platform or not, which route, how many metres.
  let now = { still: true, route: routes.main, s: 0, dir: 1, stop: null }, shift = 0, blur = 0
  // The two trains, as the platform showed them last.
  let all = null
  // One to three cars of 19.2 m: so far reach the light of the windows and the head lamps.
  const halfOf = (train) => 9.6 * (train?.cars?.length || 3)
  // Steps of building that took longer than a frame, for the tests.
  const slow = []

  // ---------------------------------------------------------------- the open line
  function need() {
    if (yards || loading || off || performance.now() < wait) return loading
    loading = yardsCode().then(({ metroYards }) => {
      if (off) return
      yards = metroYards({ renderer, phone, winter, evening, sun, image: textures.panorama ?? textures.ararat?.image })
      tunnel.shared.dayColour.value.copy(yards.light.horizon.value).multiplyScalar(1.5)
      yards.group.visible = false
      group.add(yards.group)
    }).catch((error) => {
      console.error(error)
      wait = performance.now() + 10e3
    }).finally(() => (loading = null))
    return loading
  }
  const pathOf = (route, s) => yards.paths[nameOf(route) === 'shuttle' && s > 9742 ? 1 : 0]
  function landscape(dt = 0) {
    const { route, s, still } = now, d = toOpen(route, s)
    if (d > gone && yards && !still) {
      yards.group.removeFromParent()
      yards.dispose()
      yards = null
    }
    if (d < near) need()
    if (!yards || d >= gone) return
    const path = pathOf(route, s)
    yards.look(path, max(path.from, min(path.to, s)))
    yards.drive(dt)
    yards.ride(!still, halfOf(all?.find((q) => q.dir === now.dir)))
    yards.group.visible = d < 150
    if (d > 0 && tunnel.seen.camera) yards.warm(tunnel.seen.target, tunnel.seen.camera)
    // Bits of work: small ones on the way, bigger ones while an empty place is before you.
    const t = performance.now(), what = yards.now
    yards.step(d === 0 && !yards.ready ? 14 : phone ? 2.5 : 3.5)
    const ms = performance.now() - t
    if (ms > 16 && slow.length < 60) slow.push([what, Math.round(ms), Math.round(s)])
  }

  // ---------------------------------------------------------------- the tunnels
  function dig() {
    const { route, s, dir, still, stop } = now, list = [], at = stop ? hallSpan(route, stop) : null, reach = still ? 22 * 12 : wide * 12 * 0.62
    // Both tracks are seen from a platform, and out of the train while it is still beside one.
    const beside = at && s > at[0] - 30 && s < at[1] + 30
    const lay = (part, d, from, cells) => list.push([part, d, from, cells])
    const open = inOpen(route, s)
    for (const part of tubes(route, s - (open ? 640 : reach + 12), s + (open ? 640 : reach + 12))) {
      for (const d of still || beside || open ? [dir, -dir] : [dir]) {
        if (part.from > s) lay(part, d, part.from, open ? 9 : still || beside ? 22 : wide)
        else if (part.to < s) lay(part, d, part.to - (open ? 9 : still || beside ? 22 : wide) * 12, (open ? 9 : still || beside ? 22 : wide) + 1)
        else lay(part, d, s - wide * 6, wide + 1)
      }
    }
    list.sort((a, b) => (b[1] === dir) - (a[1] === dir))
    // A tube keeps its place in the pool, so nothing is bent again without need.
    pool.forEach((tube, i) => {
      if (!list[i]) return tube.hide()
      const [part, d, from, cells] = list[i]
      tube.lay(route, d, from, cells, shift, part)
    })
  }
  function headlamps(trains) {
    for (const tube of pool) {
      const train = trains?.find((q) => q.dir === tube.dir)
      if (train?.group?.visible && train.s !== undefined) tube.train(train.s, train.turned ? -train.dir : train.dir, halfOf(train), 1)
      else tube.train(0, 1, 0, 0)
    }
  }

  // ---------------------------------------------------------------- air and light
  const dark = new T.Color(0x05070a), air = new T.Color()
  let last = -1
  function weather() {
    const { route, s } = now, day = dayAt(route, s)
    daylight = day * dim
    const fog = group.parent?.parent?.fog
    if (!fog || abs(day - last) < 0.002) return
    last = day
    if (yards) air.copy(yards.light.horizon.value).multiplyScalar(0.96)
    else air.setRGB(0.5, 0.61, 0.76)
    const k = day > 0.5 ? (day - 0.5) * 2 : 0
    fog.color.copy(dark).lerp(air, k)
    fog.near = 60 + 340 * k
    fog.far = 260 + 4600 * k
    const { background } = group.parent.parent
    if (background?.isColor) background.copy(fog.color)
  }
  // The nearest stop, when only its place is known.
  function stopAt(x, z) {
    let best = null, d = Infinity
    for (const route of [routes.main, routes.shuttle]) for (const stop of route.stops) {
      const q = route.way.at(stop.s), e = hypot(q.x - x, q.z - z)
      if (e < d - 0.5) [best, d] = [{ route, stop }, e]
    }
    return best
  }
  const closest = (route, s) => route.stops.reduce((a, b) => (abs(b.s - s) < abs(a.s - s) ? b : a))
  function stand(route, stop) {
    now = { still: true, route, s: stop.s, dir: 1, stop }
    blur = tunnel.shared.blur.value = 0
    dig()
    landscape()
    weather()
  }

  return {
    group, sky,
    get daylight() { return daylight },
    // Resolves when the surroundings of a station can be seen. Worth waiting for in the dark.
    async prepare(i) {
      const route = stops[i].branch ? routes.shuttle : routes.main, { s } = route.stops.find((q) => q.i === i)
      if (toOpen(route, s) > 0) return
      await need()
      if (!yards) return
      const path = pathOf(route, s)
      yards.look(path, s)
      for (let k = 0; k < 400 && yards && !yards.ready; k++) {
        yards.step(12)
        await new Promise((ok) => requestAnimationFrame(ok))
      }
    },
    // You stand on a platform: pose is its place in the city.
    rest(pose) {
      const { route, stop } = stopAt(pose.elements[12], pose.elements[14])
      shift = 0
      last = -1
      stand(route, stop)
      headlamps(null)
    },
    still(dt, trains) {
      // A ride has just ended here. The pattern of the tunnel stays where it was.
      if (!now.still) stand(now.route, closest(now.route, now.s))
      headlamps((all = trains))
      landscape(dt)
      weather()
    },
    // held: the train waits for the next hall, and the tunnel goes on passing by.
    update(dt, route, s, dir, v, held = false) {
      // The middle of a long tunnel is left out: rings and lamps go on as if nothing was.
      const jump = s - now.s
      if ((held || abs(jump) > 40) && !now.still && now.route === route) shift += dir * v * dt - jump
      now = { still: false, route, s, dir, stop: closest(route, s) }
      blur += ((v / 60) * 0.65 - blur) * min(1, dt * 6)
      tunnel.shared.blur.value = blur
      dig()
      const half = halfOf(all?.find((q) => q.dir === dir))
      for (const tube of pool) tube.train(s, dir, tube.dir === dir ? half : 0, 1)
      landscape(dt)
      weather()
    },
    dispose() {
      off = true
      tunnel.dispose()
      yards?.dispose()
      yards = null
    },
    test: { get now() { return now }, get yards() { return yards }, get shift() { return shift }, tunnel, pool, slow },
  }
}

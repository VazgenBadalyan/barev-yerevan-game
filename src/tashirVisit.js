import { inspectGallery } from './galleryExhibits.js'
import { galleryPath } from './galleryRoute.js'
import { openGallery } from './galleryDirectory.js'
import { glassLift } from './tashirLift.js'
import { camera, PI, damp, clamp } from './engine.js'
import { character, delta } from './actors.js'
import { avenuePoint, avenueCoords, avenueAngle } from './northPlan.js'
import {
  below,
  portals,
  access,
  rideFrame,
  inReach,
  nearestExit,
  stalls,
  displays,
  coffee,
  floorY,
  interiorBlocked,
  begin,
  end,
} from './tashirPlan.js'
import { chime, soundscape } from './sound.js'
import { toast, say } from './hud.js'

function shoppers() {
  const patrons = Array.from({ length: 24 }, (_, i) => {
    const body = character((3 * i + 2) % 7)
    body.group.traverse((m) => m.layers.enable(3))
    body.group.visible = false
    const side = i % 2 ? 1 : -1
    const start = i < 3 ? stalls[i].v + (stalls[i].craft ? 1.371 : 0) : 104 + (i - 3) * 19
    return { body, start, side, speed: 0.72 + 0.19 * (i % 5), i }
  })
  return (p, t, dt, show) => {
    const [x, v] = avenueCoords(p)
    for (const { body, i, start, speed, side } of patrons) {
      if (!show || Math.abs(start - v) > 99) {
        body.group.visible = false
        continue
      }
      const phase = (t * speed) / 17 + i * 3.49,
        sign = Math.cos(phase) < 0 ? -1 : 1
      const z = i < 3 ? start : start + Math.sin(phase) * Math.min(start - begin - 1, end - start - 1, 17)
      const lane = i < 3 ? Math.sign(stalls[i].u) * 3.37 : side * (2.88 + (i % 3) * 0.29)
      const past = Math.abs(x - lane) < 1.2 && Math.abs(z - v) < 2
      const q = avenuePoint(lane + (past && i >= 3 ? 0.48 * side : 0), z)
      const turn = i < 3 ? Math.sign(stalls[i].u) * PI * 0.5 - avenueAngle : (sign < 0 ? PI : 0) - avenueAngle
      body.group.rotation.y += delta(body.group.rotation.y, turn) * Math.min(1, dt * 7)
      body.pos.set(q.x, floorY, q.z)
      body.group.visible =
        z > begin + 1 &&
        z < end - 1 &&
        body.pos.distanceTo(camera.position) > 1.54 &&
        (!past || Math.abs(z - v) > 0.39 || Math.abs(x - lane) > 0.4)
      if (body.group.visible) body.move(dt, i < 3 ? 0 : speed * Math.abs(Math.cos(phase)))
    }
  }
}
export function tashirVisit() {
  let motion = null,
    people = null,
    arm = 0
  let target = null
  const found = new Set()
  const exhibit = inspectGallery()
  const lift = glassLift()
  function beginRide(door) {
    target = null
    motion = { ...door, t: 0 }
    chime()
  }
  function tick(dt, t, p) {
    lift.near(p)
    const show = motion || below(p)
    if (!people && show) people = shoppers()
    people?.(p, t, dt, show)
    if (!motion) {
      if (!show) arm = 0
      return
    }
    const { g, up } = motion
    motion.t = Math.min(1, motion.t + dt / (g.lift ? 5.51 : 4.33))
    const f = rideFrame(g, up, motion.t)
    p.set(f.x, f.y, f.z)
    if (g.lift) lift.ride(f.y, f.opening)
    soundscape(dt, 0, false, g.lift ? 0.013 : 0.152, true, true)
    if (motion.t === 1) {
      reset()
      chime()
      toast(up ? 'Exit ' + g.id + '   ·   ' + g.street : 'ՏԱՇԻՐ ՍԹՐԻԹ   ·   Exit ' + g.id)
    }
    return f
  }
  function reset() {
    exhibit.close()
    if (motion?.g.lift) lift.ride(motion.up ? 0 : floorY, 0)
    motion = null
    arm = 0
  }
  function look(p, heading, pitch, dt, player) {
    if (exhibit.active) return exhibit.look(dt, player)
    const { x, z } = p
    const angle = clamp(pitch - 0.05, -0.89, 0.63)
    arm = damp(arm, motion ? 0 : 3.22, 4.91, dt)
    const dx = -Math.sin(heading) * Math.cos(angle),
      dz = Math.cos(heading) * Math.cos(angle)
    const height = p.y + 1.616
    let d = 0
    while (
      d + 0.109 < arm &&
      !interiorBlocked(x + dx * (d + 0.26), z + dz * (d + 0.26), 0.211, height - (d + 0.26) * Math.sin(angle))
    )
      d += 0.109
    const shoulder = 0.47 * Math.min(1, d / 2.2)
    const h = Math.max(p.y + 0.37, height - d * Math.sin(angle) + Math.min(0.28, d * 0.1))
    camera.position.set(
      x + dx * d + shoulder * Math.cos(heading),
      h,
      z + dz * d + shoulder * Math.sin(heading),
    )
    camera.rotation.set(angle, -heading, 0, 'YXZ')
    camera.fov = motion ? 75 : 70 - Math.min(9, d * 3)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    player.obj.visible = d > 1.22
  }
  function use(q, money, cash, boost) {
    if (q.exhibit) {
      const { name } = q.exhibit
      const previous = found.size
      if (!found.has(name)) {
        found.add(name)
        const complete = found.size === displays.length
        chime(complete)
        if (complete) money(3500)
        toast(
          complete
            ? 'Gallery collection complete   + ֏ 3,500'
            : 'Gallery collection   ·   ' + found.size + ' / 3',
          4,
        )
      }
      exhibit.open(q.exhibit, found.size, previous < found.size && found.size === displays.length)
    } else if (q.coffee) {
      if (cash < 700) return toast('You need ֏ 700')
      money(-700)
      boost(38)
      chime()
      toast('Գաթա ու սուրճ   ·   38 s sprint boost')
    } else if (q.stall) {
      say(
        'Մարիամ',
        found.size === 3
          ? 'Ապրե՛ս։ You found all three! You’ve earned every dram.'
          : 'Three glass cases along the avenue. A pomegranate, a carpet and a duduk. Find all three and I’ll pay you 3,500 dram.',
        7,
      )
    }
  }
  function guide(p) {
    if (motion) return (motion.up ? 'Going up' : 'Going down') + '  ·  ' + motion.g.street
    const [, v] = avenueCoords(p)
    if (target) {
      const { reached, metres } = galleryPath(p, target)
      return (
        (target.label ? target.label + ' · ' : '') + target.name + (reached ? ' · E' : ' · ' + metres + ' m')
      )
    }
    if (v >= 295 && v <= 362) {
      const booth = v > 313 ? stalls[2] : stalls[0]
      return (
        (booth.craft === 'art' ? 'Prints' : 'Carpets') +
        '  ·  ' +
        Math.round(Math.abs(v - booth.v)) +
        ' m    ◆  ' +
        found.size +
        '/3'
      )
    }
    const { door, distance } = nearestExit(v)
    return (
      'Exit ' +
      door.id +
      '  ·  ' +
      door.street +
      '  ' +
      Math.round(Math.abs(distance)) +
      ' m     ◆  ' +
      found.size +
      '/3'
    )
  }
  function radar(canvas, p, yaw) {
    const ctx = canvas.getContext('2d'),
      w = canvas.width,
      k = w / 116
    const [x, v] = avenueCoords(p)
    ctx.save()
    ctx.fillStyle = '#192131'
    ctx.fillRect(0, 0, w, w)
    ctx.translate(w / 2, w / 2)
    ctx.rotate(avenueAngle - yaw)
    ctx.scale(k, k)
    ctx.translate(-x, -v)
    ctx.fillStyle = '#485c6e'
    ctx.fillRect(-8, begin, 16, end - begin)
    ctx.fillStyle = '#263444'
    ctx.fillRect(-6, begin, 12, end - begin)
    function spot(x, z, color, r) {
      ctx.beginPath()
      ctx.fillStyle = color
      ctx.arc(x, z, r, 0, PI * 2)
      ctx.fill()
    }
    if (target) {
      const path = galleryPath(p, target)
      const [u, y] = path.points.at(-1)
      ctx.beginPath()
      for (const point of path.points) ctx.lineTo(...point)
      ctx.strokeStyle = '#ffce62'
      ctx.lineJoin = 'round'
      ctx.lineWidth = 1.19
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(u, y, 4.26, 0, 2 * PI)
      ctx.stroke()
    }
    for (const g of portals) {
      ctx.fillStyle = '#677384'
      ctx.fillRect(-2.1, g.bottom, 4.2, g.lift ? 1.5 : g.top - g.bottom)
      spot(1, g.lift ? g.top + 1 : g.bottom - 1, '#6fdfba', 2.26)
    }
    for (const item of displays) spot(0, item.v, found.has(item.name) ? '#9c8c6f' : '#ffce62', 2.28)
    for (const item of stalls) spot(item.u, item.v, item.craft ? '#6ad8ed' : '#ffce62', 1.949)
    for (const item of coffee) spot(item.u, item.v, '#f4a181', 1.46)
    ctx.restore()
    ctx.save()
    ctx.translate(w / 2, w / 2)
    ctx.scale(w / 132, w / 132)
    ctx.fillStyle = 'white'
    ctx.beginPath()
    ctx.moveTo(0, -7)
    ctx.lineTo(5, 6)
    ctx.lineTo(0, 4)
    ctx.lineTo(-5, 6)
    ctx.fill()
    ctx.restore()
  }
  return {
    exhibit,
    directory(panel, p, yaw, city, close) {
      exhibit.close()
      openGallery(panel, p, yaw, found, target, (q) => (target = q), city, close)
    },
    arrive(p) {
      if (target && galleryPath(p, target).reached) target = null
    },
    beginRide,
    tick,
    reset,
    look,
    use,
    guide,
    radar,
    get riding() {
      return !!motion
    },
    action(p) {
      return access(p) || (below(p) && inReach(p))
    },
  }
}

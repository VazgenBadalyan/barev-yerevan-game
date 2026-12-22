import { splashReplies } from './splashReplies.js'
import { lilit } from './fountainWelcome.js'
import { jet } from './jet.js'
import { frame, hill } from './sites.js'
import { market } from './vernissagePlan.js'
import { cityPoint, angle } from './republicPlan.js'
import { neighbourBalcony } from './marketQuarter.js'

function court(name, hy, point, yaw, side, depth, goal, interval, pitch, brief) {
  const site = frame(point.x, point.z, yaw)
  return {
    ...site,
    name,
    hy,
    side,
    depth: name === 'Republic Square' ? 22 : depth,
    laneDepth: depth,
    goal,
    interval,
    brief,
    start: { ...point, visit: true, yaw, pitch },
  }
}
export const rounds = [
  court(
    'Republic Square',
    'Հանրապետության հրապարակ',
    cityPoint(8, -72),
    angle,
    11,
    14,
    14,
    2.66,
    0.018,
    'Soak 14 and dodge one orange ring.',
  ),
  court(
    'Cascade',
    'Կասկադ',
    hill.world(0, 2.5),
    hill.angle,
    10.8,
    14,
    18,
    2.12,
    0.055,
    'Soak 18. Catch two with one bucket.',
  ),
  court(
    'Vardanants yard',
    'Վարդանանց բակ',
    market.world(67, 111),
    market.angle - Math.PI / 2,
    6.7,
    9,
    21,
    1.94,
    0.02,
    'Soak 21 and dodge Tatik’s bucket.',
  ),
]
export const balcony = { ...market.world(neighbourBalcony.x, neighbourBalcony.z), y: neighbourBalcony.y }
export function keepInside(site, p) {
  const q = site.local(p.x, p.z)
  const x = Math.max(-site.side, Math.min(site.side, q.x)),
    z = Math.max(-site.depth, Math.min(1.3, q.z))
  if (x !== q.x || z !== q.z) Object.assign(p, site.world(x, z))
}
// Independent lanes prevent the crowd bunching up under the player's feet.
const lanes = [
  [-0.26, 0.34],
  [0.28, 0.39],
  [-0.66, 0.56],
  [0.64, 0.59],
  [0.02, 0.66],
  [-0.34, 0.84],
  [0.38, 0.89],
  [-0.86, 0.9],
  [0.86, 0.91],
  [-0.86, 0.23],
  [0.86, 0.23],
  [-1.09, 0.44],
  [1.09, 0.48],
  [-0.59, 0.914],
  [0.59, 0.92],
  [-0.12, 0.94],
  [0.13, 0.94],
  [-0.99, 0.68],
  [0.99, 0.7],
  [-0.56, 0.15],
  [0.53, 0.11],
]
export function positions(site, clock) {
  return lanes.slice(0, site === rounds[2] ? 11 : 21).map(([u, v], i) => {
    const w = clock * (0.91 + (i % 4) * 0.23) + i * 2.39
    const du = 0.119 * Math.sin(w),
      dv = 0.078 * Math.cos(w * 0.76)
    return { ...site.world((u + du) * site.side, -(v + dv) * site.laneDepth), index: i, rival: i < 11 }
  })
}
export const range = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const splashRange = 6.6
export function waterFight(index, replies = splashReplies(), joinedOnFoot = false) {
  const site = rounds[index]
  const game = {
    index,
    site,
    phase: 'ready',
    time: 45,
    score: 0,
    skill: false,
    hits: 0,
    avoided: 0,
    combo: 0,
    torrent: false,
    chain: 0,
    best: 0,
    water: 8,
    reload: 0,
    cooldown: 0,
    wait: 0,
    clock: 0,
    next: 1.25,
    attacks: [],
    flights: [],
    actors: [],
    events: [],
    prize: 0,
  }
  let turn = 0,
    last = -4,
    nextBalcony = 2.7
  const actors = positions(site, 0).map((a) => ({ ...a, vx: 0, vz: 0, speed: 0, dry: 0, throwing: 0 }))
  const waitForFirstShot = joinedOnFoot && index === 0
  if (waitForFirstShot) Object.assign(actors[0], { x: lilit.x, z: lilit.z })
  game.actors = actors
  function start() {
    if (game.phase === 'ready') game.phase = 'play'
  }
  function emit(type, detail = {}) {
    game.events.push({ type, ...detail })
  }
  function charge() {
    if (game.phase === 'play' && !game.reload && game.water < 8) {
      game.reload = 1.8
      emit('pump')
    }
  }
  function stepCrowd(dt, p) {
    const current = positions(site, game.clock)
    for (const a of actors) {
      let pos = waitForFirstShot && a.index === 0 && game.phase === 'ready' ? lilit : current[a.index]
      // Use the next regular warning for a chase. It remains dodgeable and
      // never adds an extra attack on top of the normal difficulty curve.
      if (a.pursuit && (a.dry < 0.6 || range(a, p) < 2.25)) {
        a.pursuit = false
        if (!a.throwing && game.next < 1.35) {
          warn(a, p)
          game.next = site.interval
        }
      }
      if (a.pursuit && a.dry < 3.04) {
        const scale = 1.68 / (range(a, p) || 1)
        pos = { x: p.x + (a.x - p.x) * scale, z: p.z + (a.z - p.z) * scale }
      }
      // Plant the feet for a throw. Take a short recovery step after a hit.
      const pace = a.throwing > 0.51 ? 0.16 : a.dry > 3.22 ? 0.1 : 1
      let dx = (pos.x - a.x) * 4.4 * pace,
        dz = (pos.z - a.z) * 4.4 * pace
      function avoid(b, r) {
        const x = a.x - b.x,
          z = a.z - b.z
        if (Math.abs(x) > r || Math.abs(z) > r) return
        const d = Math.hypot(x, z) || 0.001
        const push = (8 * Math.max(0, r - d)) / d
        dx += x * push
        dz += z * push
      }
      avoid(p, 1.22)
      for (const b of actors) if (b !== a) avoid(b, 0.86)
      const limit = Math.max(1, Math.hypot(dx, dz) / (a.pursuit ? 4.55 : 3.2))
      const ax = dx / limit - a.vx,
        az = dz / limit - a.vz
      const gain = Math.min(1 - Math.exp(-dt * 11), (dt * 10) / (Math.hypot(ax, az) || 1))
      a.vx += ax * gain
      a.vz += az * gain
      a.x += a.vx * dt
      a.z += a.vz * dt
      a.speed = Math.hypot(a.vx, a.vz)
      a.dry = Math.max(0, a.dry - dt)
      a.throwing = Math.max(0, a.throwing - dt)
    }
  }
  function launch(p, a, bucket = false) {
    const { duration, high } = bucket ? { duration: 0.283, high: 0.92 } : jet(a ? range(p, a) : 13)
    const flight = { duration, high, left: duration + (bucket ? 0.16 : 0), a, bucket }
    if (a) {
      const d = range(p, a) || 1
      Object.assign(flight, {
        x: a.x + a.vx * flight.left * 0.84,
        z: a.z + a.vz * flight.left * 0.84,
        dx: (a.x - p.x) / d,
        dz: (a.z - p.z) / d,
      })
      game.flights.push(flight)
    }
    return flight
  }
  function arrive(dt) {
    for (let i = game.flights.length - 1; i >= 0; i--) {
      const f = game.flights[i]
      if ((f.left -= dt) > 0) continue
      game.flights.splice(i, 1)
      const a = f.a
      if (a.dry || range(f, a) > (f.bucket ? 1.14 : 0.63)) continue
      a.vx = a.vx * 0.22 + f.dx * 1.39
      a.vz = a.vz * 0.22 + f.dz * 1.39
      tag(a, f.bucket)
      if (f.bucket && ++f.batch.hits === 2 && index === 1) game.skill = true
      emit('soak', { actor: a, reply: a.reply, bucket: f.bucket, hits: f.batch?.hits })
    }
  }
  function tag(a, bucket) {
    a.dry = 3.5
    a.reply = replies.next()
    a.pursuit = a.reply.mood === 'mad' && !a.throwing
    if (game.clock - last > 1.52) game.chain = 0
    game.combo = game.clock - last < 1.52 ? game.combo + 1 : 1
    last = game.clock
    game.best = Math.max(game.best, game.combo)
    game.score++
    // Three consecutive direct spray hits prime the next bucket. Bucket
    // splashes cannot chain into another powered bucket.
    if (!bucket && !game.torrent && ++game.chain === 3) {
      game.torrent = true
      game.cooldown = 0
      game.chain = 0
      emit('torrent')
    }
  }
  function finish(won) {
    game.phase = won ? 'won' : 'lost'
    game.prize = won ? 500 + 250 * index + game.best * 25 + game.avoided * 20 : 0
    game.attacks.length = 0
    emit(game.phase)
  }
  function warn(a, p) {
    const big = !a,
      duration = big ? 1.98 : 1.46 - index * 0.08
    if (a) a.throwing = duration
    game.attacks.push({
      a,
      origin: a || balcony,
      x: p.x,
      z: p.z,
      y: p.y,
      r: big ? 3.25 : 1.86,
      duration,
      left: duration,
      big,
    })
    emit(big ? 'tatik' : 'danger')
  }
  function tick(dt, p, aim, fire = false, bucket = false, miss = null) {
    if (game.phase === 'won' || game.phase === 'lost') return
    if (dt <= 0) return
    game.clock += dt
    stepCrowd(dt, p)
    arrive(dt)
    if (fire || bucket) start()
    if (game.phase !== 'play') return
    game.time = Math.max(0, game.time - dt)
    game.cooldown = Math.max(0, game.cooldown - dt)
    game.wait = Math.max(0, game.wait - dt)
    if (game.reload) {
      game.reload = Math.max(0, game.reload - dt)
      if (!game.reload) {
        game.water = 8
        emit('full')
      }
    }
    if (game.clock - last > 1.52) game.chain = game.combo = 0
    if ((game.next -= dt) <= 0) {
      const options = actors.filter((a) => a.rival && !a.dry && !a.throwing)
      const a = options[(turn * 7 + 3) % options.length]
      if (a) warn(a, p)
      turn++
      game.next = index === 1 && turn % 3 === 1 ? 0.65 : site.interval
    }
    if (index === 2 && (nextBalcony -= dt) <= 0) {
      warn(null, p)
      nextBalcony = 6.8
    }
    for (let i = game.attacks.length - 1; i >= 0; i--) {
      const atk = game.attacks[i]
      atk.left -= dt
      if (atk.left > 0) continue
      game.attacks.splice(i, 1)
      const hit = range(atk, p) < atk.r
      if (hit) {
        game.chain = 0
        game.hits += atk.big ? 2 : 1
        game.combo = 0
        last = -4
      } else {
        game.avoided++
        if (!index || (index === 2 && atk.big)) game.skill = true
      }
      emit('land', { atk, hit })
    }
    if (game.hits >= 5 || game.time <= 0) return finish(false)
    // An E press interrupts the held sprayer. Keeping the single-frame
    // command behind its repeat delay would drop most keyboard presses.
    if (bucket && !game.cooldown) {
      const group = actors.filter(
        (a) => a.rival && !a.dry && range(p, a) <= (game.torrent ? 11 : splashRange),
      )
      if (group.length) {
        const batch = { hits: 0 }
        const powered = game.torrent
        game.torrent = false
        game.chain = 0
        const flights = group.map((a) => Object.assign(launch(p, a, true), { batch }))
        game.cooldown = 6
        game.wait = 0.65
        emit('bucket', { group, flights, powered })
      } else emit('far')
    } else if (fire && !game.wait && !game.reload) {
      const target = aim?.rival && !aim.dry && range(p, aim) < 21 ? aim : null
      const flight = launch(p, target)
      if (!target && miss) Object.assign(flight, jet(range(p, miss)), { miss })
      game.wait = 0.49
      game.water--
      emit('shot', { target, flight })
      if (!game.water) charge()
    }
    if (game.score >= site.goal && game.skill) finish(true)
  }
  return Object.assign(game, { tick, start, charge })
}

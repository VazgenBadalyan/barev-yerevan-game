// The first half of "A vase of your own": the lump on the table, the wheel, and the wall
// that grows between two hands. The rules are in vaseCraft.js, the clay in brutentsVase.js.
import * as T from 'three'
import { centring, goalOnWheel, kneading, rings, throwing } from './vaseCraft.js'
import { clayLump, clayMaterial, turned } from './brutentsVase.js'
import { touch } from './craftPose.js'

const { sin, cos, max, min, abs, PI, exp } = Math
const { clamp, smoothstep: fade } = T.MathUtils
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const near = (a, b, k, dt) => b + (a - b) * exp(-k * dt)

export const lines = {
  clay: ['Կավը սիրում է հանգիստ ձեռքեր։', 'Clay likes calm hands.'],
  ball: ['Լավ է։ Հիմա՝ անիվի մոտ։', 'Good. Now to the wheel.'],
  centre: ['Բռնիր, մինչև հանգիստ պտտվի։', 'Hold it until it runs quietly.'],
  softer: ['Մի քիչ ավելի մեղմ։', 'A little softer.'],
  firmer: ['Մի քիչ ավելի ամուր։', 'A little firmer.'],
  open: ['Մեջտեղից բացիր, կամաց։', 'Open it from the middle, slowly.'],
  raise: ['Հիմա պատը կամաց վեր բարձրացրու։', 'Now bring the wall up, slowly.'],
  round: ['Հիմա կլորացրու, լուսնի պես։', 'Now make it round, like a moon.'],
  belly: ['Մեջտեղը՝ մի քիչ էլ դուրս։', 'The middle a little further out.'],
  mouth: ['Բերանը՝ մի քիչ նեղ։', 'The mouth a little narrower.'],
  wide: ['Մի քիչ ներս բեր։', 'Bring it in a little.'],
  hurry: ['Մի՛ շտապիր, կավը չի փախչի։', 'No hurry. The clay will not run away.'],
  help: ['Արի միասին անենք։', 'Let us do it together.'],
  good: ['Լավն է։ Այդպես էլ թող։', 'It is good. Leave it like this.'],
}

export function shaping(kit, work) {
  const { stage, room, spots = room.spots, finger, sounds } = kit, fingers = kit.fingers, { scene } = work
  const group = new T.Group()
  scene.add(group)
  const material = (work.clay = clayMaterial({ env: room.env, look: 'leather' }))

  // ---------------------------------------------------------------- 1. the lump
  function clay() {
    const spot = spots.table, rules = kneading(), lump = clayLump(material), r = 0.076
    const bat = new T.Mesh(new T.CylinderGeometry(0.155, 0.155, 0.018, 48), new T.MeshStandardMaterial({ color: 0xd9d4c9, roughness: 0.92 }))
    bat.castShadow = bat.receiveShadow = true
    const base = kit.at(spot, 0, 0, 0.018)
    const under = kit.shade()
    let turn = 0.4, toTurn = 0.4, press = 9, deep = 0, ball = 0, sink = 0, mark = null
    return {
      n: 1,
      goal: () => (fingers ? 'Tap the clay, calm and even' : 'Press the clay, calm and even'),
      value: () => `${rules.s.count}/5`,
      share: () => rules.s.count / 5,
      hints: () => (ball ? [] : [['KeyE', 'E', 'Press']]),
      start() {
        kit.stand(spot, 0.5)
        material.look('leather')
        group.add(lump.mesh, bat)
        lump.mesh.scale.setScalar(r)
        bat.position.copy(kit.at(spot, 0, 0, 0.0095))
        lump.mesh.position.copy(base).y += r * 0.72
        under.at(group, kit.at(spot), 0.23)
        kit.shot({ from: kit.at(spot, 0.7, -0.7, 0.62), to: kit.at(spot, -0.1, 0.0, 0.16), high: 0.74, wide: 0.5 }, true)
        kit.shot({ from: kit.at(spot, 0.68, -0.52, 0.52), to: kit.at(spot, -0.06, 0, 0.12), high: 0.56, wide: 0.42, slow: 0.7 })
        kit.tell(lines.clay, 4.5)
        kit.tap(() => this.press('KeyE'))
      },
      press(k) {
        if (k !== 'KeyE' && k !== 'Space') return
        const strength = rules.press()
        if (!strength) return
        press = 0
        deep = strength
        // From above and a little away from the body, where the hands are now.
        const d = kit.way(spot, 0.34, 0.05 * (rules.s.count % 2 ? 1 : -1), 0.9).normalize(), a = -turn
        mark = { x: d.x * cos(a) + d.z * sin(a), y: d.y, z: d.z * cos(a) - d.x * sin(a) }
      },
      tick(dt) {
        rules.tick(dt)
        press += dt
        if (mark && press > 0.11) {
          lump.push(mark, 0.3 * deep, 0.62)
          sounds.press(deep)
          mark = null
        }
        // Down, then the hands turn it on, and up again.
        const down = press < 0.16 ? press / 0.16 : exp(-(press - 0.16) * 3.2)
        sink = near(sink, down, 24, dt)
        if (press > 0.42 && press < 0.5 + dt) toTurn = turn + 0.02
        if (press > 0.42 && press < 1) toTurn += dt * 1.45
        turn = near(turn, toTurn, 9, dt)
        if (rules.s.count >= 5 && press > 0.8) ball = min(1, ball + dt * 1.15)
        lump.state.round = fade(ball, 0, 1)
        lump.mesh.rotation.y = turn
        lump.update(dt)
        const top = lump.mesh.position.y + r * (0.9 - 0.13 * lump.state.flat * (1 - ball)) - sink * 0.026 * deep, lift = (1 - sink) * 0.02 * (1 - ball)
        const roll = sin(stage.time * 7) * 0.012 * ball
        const hand = (s) => {
          const over = {
            at: kit.at(spot, 0.01 + sink * 0.012, s * 0.034, 0).setY(top + lift), normal: kit.way(spot, -0.18, s * 0.3, 1), along: kit.way(spot, 1, -s * 0.42, -0.12), touch: touch.palm, mix: { flat: 1 }, elbow: [0.8, 0.1, -0.4],
          }
          if (ball <= 0) return over
          const b = fade(ball, 0, 0.6), about = { at: kit.at(spot, roll * s, s * r * 0.97, 0).setY(lump.mesh.position.y + 0.004), normal: kit.way(spot, -0.1, s, 0.25), along: kit.way(spot, 1, -s * 0.1, -0.2) }
          over.at.lerp(about.at, b)
          over.normal.lerp(about.normal, b)
          over.along.lerp(about.along, b)
          over.mix = { flat: 1 - b, cup: b }
          return over
        }
        kit.body({ bow: 0.8 + 0.16 * sink, sink: 0.02 + 0.03 * sink, L: hand(1), R: hand(-1), face: lump.mesh.position }, dt)
        work.marks.knead = rules.share
      },
      get done() {
        return rules.done && ball >= 1
      },
      end() {
        group.remove(lump.mesh, bat)
        under.gone()
        lump.mesh.geometry.dispose()
        bat.geometry.dispose()
        bat.material.dispose()
      },
    }
  }

  // ---------------------------------------------------------------- the wheel
  const spot = spots.wheel, pot = turned({ dynamic: true }), piece = new T.Mesh(pot, material), craft = (work.craft = throwing())
  piece.castShadow = piece.receiveShadow = true
  work.piece = piece
  const feet = [[0.24, 0.1, 0.3, 0, 0.3], [-0.27, 0.1, 0.34, 0, 0.3]]
  const middle = (up) => kit.at(spot, 0, 0, up)
  // The camera opposite, so that both hands and the whole outline are seen.
  function wheelShot(jump, close = 0) {
    const tall = innerHeight > innerWidth, k = kit.stage.phone && !tall ? 0.8 : 1
    kit.shot({ from: kit.at(spot, 0.95 - 0.12 * close, -0.34, 0.42 - 0.08 * close), to: kit.at(spot, -0.03, 0, 0.1 + (tall ? 0.03 : 0)), high: (0.48 - 0.04 * close) * k, wide: 0.4 * k, slow: 1.2 }, jump)
  }
  let sway = 0
  function shape(more) {
    pot.shape(craft.outline().map(([r, y]) => [r / 100, y / 100]), { thick: clamp(craft.wall / 100, 0.0035, 0.011), hole: 0.02 + 0.98 * craft.s.hole, floor: 0.009, ...more })
  }

  // ---------------------------------------------------------------- 2. until it runs quietly
  function centre() {
    const rules = centring(work.seed)
    let hint = 0, grip = null, wait = 5, dripped = 0
    return {
      n: 2,
      goal: () => (fingers ? 'Hold your finger down and keep the dot in the light part' : 'Hold W for the wheel, keep the dot in the light part with A and D'),
      share: () => rules.share,
      hints: () => (fingers ? [] : [['', 'W', 'Wheel'], ['', 'A D', 'Softer, firmer'], ['', 'Mouse', 'Hold and drag']]),
      start() {
        kit.stand(spot)
        group.add(piece)
        material.look('wet', 0.4, 'leather')
        shape({ sway: 0.012, lean: 0.012 })
        wheelShot(true)
        wheelShot(false, 1)
        kit.tell(lines.centre, 4.5)
        kit.tap(null)
      },
      tick(dt) {
        if (finger.down && finger.fresh) grip = rules.s.lean
        const pedal = finger.down || !!stage.held('KeyW', 'ArrowUp'), push = stage.held('KeyD', 'ArrowRight') - stage.held('KeyA', 'ArrowLeft')
        if (finger.down) grip = clamp(grip + finger.dx / min(420, innerWidth * 0.8), 0, 1)
        rules.tick(dt, { pedal, push, to: finger.down ? grip : undefined })
        const { spin, off, lean } = rules.s
        room.wheel.turn(spin * 2.1)
        clothes(dt, spin)
        // Pressed, it gets a little higher and narrower.
        const firm = (lean - 0.5) * 0.09 * spin, wave = off * 0.7 + 0.02
        for (let i = 0; i < 64; i++) craft.bump[i] = 0.08 + 0.2 * off
        material.rings(craft.bump)
        pot.shape(craft.outline().map(([r, y]) => [(r * (1 - firm)) / 100, (y * (1 + 1.6 * firm)) / 100]), { hole: 0.02, thick: 0.008, sway: 0.016 * wave, lean: 0.011 * wave })
        piece.position.y = 0
        room.wheel.head.add(piece)
        const a = room.wheel.head.rotation.y, beat = 0.011 * off * spin
        const hand = (s) => ({
          at: kit.at(spot, 0.004 + beat * 0.4 * cos(a), s * (0.0605 * (1 - firm) + (1 - spin) * 0.012) + beat * sin(a) * 0.9, 0.034), normal: kit.way(spot, -0.12, s, 0.3), along: kit.way(spot, 1, -s * 0.16, -0.18),
          mix: { cup: 1 }, elbow: [0.6, -0.8, -0.1], quick: 30,
        })
        kit.body({ seat: spot.seat, bow: 0.62 + 0.1 * (lean - 0.5), feet, L: hand(1), R: hand(-1), face: middle(0.05) }, dt)
        sounds.wheel(spin, 0.5 * lean * spin, off * sin(a))
        kit.gauge('Hands', lean, [rules.wants() - rules.room, rules.wants() + rules.room])
        if (spin > 0.6 && dripped < 3 && rules.s.time > 1.2 + dripped * 3.1) {
          dripped++
          sounds.drip(2)
        }
        // A word when it has been wrong for a while.
        hint = rules.says && spin > 0.5 ? hint + dt : 0
        if ((wait -= dt) < 0 && hint > 3) {
          kit.tell(rules.says > 0 ? lines.softer : lines.firmer, 2.6)
          wait = 9
        }
        work.marks.centre = rules.mark
      },
      get done() {
        return rules.done
      },
      end() {
        kit.gauge('')
        sounds.wheel(0)
      },
    }
  }
  // Slip on the hands, and the clay gets its wet shine.
  function clothes(dt, spin) {
    const c = kit.clothes
    c.slip.value = near(c.slip.value, 1, 0.35 * spin, dt)
    c.wet.value = near(c.wet.value, 1, 2, dt)
    material.look('wet', 0.4 + 0.6 * c.slip.value, 'leather')
  }

  // ---------------------------------------------------------------- 3. raise and round
  // The vase in one's mind: a thin blue line on both sides of the clay.
  function ghost() {
    const n = 40, g = new T.BufferGeometry(), count = n * 4, p = new Float32Array(count * 3), c = new Float32Array(count * 4), index = []
    for (const s of [0, 1]) for (let i = 0; i + 1 < n; i++) {
      const a = (s * n + i) * 2
      index.push(a, a + 1, a + 2, a + 2, a + 1, a + 3)
    }
    g.setAttribute('position', new T.BufferAttribute(p, 3).setUsage(T.DynamicDrawUsage))
    g.setAttribute('color', new T.BufferAttribute(c, 4).setUsage(T.DynamicDrawUsage))
    g.setIndex(index)
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, toneMapped: false }))
    m.renderOrder = 9
    m.frustumCulled = false
    const side = V(), foot = middle(0), blue = [0.05, 0.16, 0.62]
    return {
      mesh: m,
      update(alpha) {
        side.setFromMatrixColumn(stage.camera.matrixWorld, 0).setY(0).normalize()
        const high = max(craft.s.high, craft.s.part === 'round' ? 0 : 15) / 100, w = 0.0011
        for (const s of [0, 1]) for (let i = 0; i < n; i++) {
          const t = i / (n - 1), goal = goalOnWheel(t) / 15, miss = abs(goal * craft.s.high - craft.at(t * craft.s.high)), r = goal * high, r2 = (goalOnWheel(min(1, t + 0.02)) / 15) * high, r1 = (goalOnWheel(max(0, t - 0.02)) / 15) * high
          // Across the line, so that it is equally broad everywhere.
          const dr = r2 - r1, dy = 0.04 * high, l = Math.hypot(dr, dy), k = s ? 1 : -1
          for (const e of [0, 1]) {
            const q = (s * n + i) * 2 + e, out = r + 0.0012 + (e ? w : -w) * (dy / l), y = t * high - (e ? w : -w) * (dr / l)
            p[q * 3] = foot.x + side.x * out * k
            p[q * 3 + 1] = foot.y + y
            p[q * 3 + 2] = foot.z + side.z * out * k
            // Clearer where the clay is still far away.
            c.set([...blue, alpha * (0.2 + 0.65 * clamp(miss / 0.9, 0, 1)) * (t < 0.1 ? t * 10 : 1)], q * 4)
          }
        }
        g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true
      },
      free() {
        m.removeFromParent()
        g.dispose()
        m.material.dispose()
      },
    }
  }
  function raise() {
    const s = craft.s, line = ghost()
    let part = '', last = '', quiet = 8, helped = false, shown = 0, inside = 1, hold = null, over = false, praised = 0, leave = false
    const words = { open: lines.open, raise: lines.raise, round: lines.round }
    const goals = {
      open: ['Go down into the middle with S, or drag down', 'Drag slowly down'],
      raise: ['Go slowly up along the wall with W, or drag up', 'Drag slowly up along the wall'],
      round: ['W and S move your hands, A and D press the wall in and out', 'Drag along the wall, sideways to press it out or in'],
    }
    return {
      n: 3,
      goal: () => (over ? 'It is round. Leave it, or go on as you like' : s.part === 'raise' && s.passes ? 'Again from the bottom to the top' : goals[s.part]?.[fingers ? 1 : 0] ?? ''),
      share: () => (s.part === 'open' ? s.hole * 0.15 : s.part === 'raise' ? 0.15 + 0.25 * clamp((s.high - 6) / 9, 0, 1) : 0.4 + 0.6 * craft.share),
      hints: () => (s.part !== 'round' ? [] : [...(s.partTime > 14 && !over ? [['KeyQ', 'Q', 'Together with Mane']] : []), ...(s.partTime > 5 ? [['KeyE', 'E', 'Leave it like this']] : [])]),
      start() {
        kit.stand(spot)
        room.wheel.head.add(piece)
        scene.add(line.mesh)
        wheelShot(false, 1)
        kit.tap(null)
      },
      press(k) {
        if (s.part !== 'round') return
        if (k === 'KeyE' && s.partTime > 5) leave = true
        if (k === 'KeyQ' && craft.askHelp()) kit.tell(lines.help, 3)
      },
      tick(dt) {
        const lift = stage.held('KeyW', 'ArrowUp') - stage.held('KeyS', 'ArrowDown'), out = stage.held('KeyD', 'ArrowRight') - stage.held('KeyA', 'ArrowLeft')
        let to = null
        if (finger.down) {
          const q = kit.reach(finger.x, finger.y, middle(0))
          if (q) {
            // The finger keeps the distance to the hand that it had when it came down.
            const half = q.x < 0 ? -1 : 1
            // A new stroke up the wall begins at the foot, however quickly it comes.
            if (finger.fresh && s.part === 'raise' && s.hand.y > s.high * 0.6) s.hand.y = 0.8
            if (finger.fresh || !hold?.moved || hold.part !== s.part) hold = { part: s.part, half, y: s.hand.y - q.y * 100, r: craft.at(s.hand.y) - q.x * half * 100, moved: false }
            if (finger.moved > 5) hold.moved = true
            // Farther down than the foot there is nothing: from there it goes up again at once.
            if (s.part === 'raise') hold.y = max(hold.y, 0.8 - q.y * 100)
            if (hold.moved) to = { y: q.y * 100 + hold.y, r: q.x * hold.half * 100 + hold.r }
          }
        } else hold = null
        craft.tick(dt, { up: lift, out, to })
        if (part !== s.part) {
          part = s.part
          if (words[part]) kit.tell(words[part], 4.5)
          quiet = 7
          if (hold) hold = null
        }
        const spin = s.part === 'open' ? 1 : 0.86
        room.wheel.turn(2.1 * spin)
        clothes(dt, 1)
        material.rings(craft.bump)
        sway = near(sway, s.sway, 6, dt)
        shape({ sway: sway * 0.013 })
        hands(dt)
        sounds.wheel(spin, 0.25 + 0.75 * s.hand.press, sway * sin(stage.time * 13))
        shown = near(shown, s.part === 'open' ? 0 : 1, 1.6, dt)
        line.update(shown * (over ? 0.4 : 1))
        // What Mane sees.
        quiet -= dt
        if (s.sway > 0.55 && quiet < 3) {
          kit.tell(lines.hurry, 3.2)
          quiet = 9
        } else if (s.part === 'round' && quiet < 0 && !over && s.partTime > 9) {
          const lack = craft.lacks
          if (lack && lack !== last) {
            kit.tell(lines[lack], 3.2)
            last = lack
            quiet = 8
          } else quiet = 2
        }
        if (s.part === 'round' && !helped && ((s.partTime > 55 && craft.share < 0.72) || s.sway > 0.94) && craft.askHelp()) {
          helped = true
          kit.tell(lines.help, 3)
          quiet = 7
        }
        if (craft.good) {
          if (!over) {
            over = true
            kit.tell(lines.good, 4)
            sounds.drip(1)
          }
          // Hands off, and it is done. Who goes on polishing has a little longer.
          praised += dt * (s.still > 0.6 ? 1 : 0.22)
        }
        work.marks.shape = craft.mark
      },
      get done() {
        return leave || praised > 3.2
      },
      end() {
        line.free()
        room.wheel.turn(0)
        sounds.wheel(0)
        work.outline = craft.finish()
        work.bump = Float32Array.from(craft.bump)
        work.marks.shape = max(0.15, craft.mark)
      },
    }
    // The left hand is always outside. The right one is inside as long as it fits through
    // the mouth, later it helps from outside on the other side.
    function hands(dt) {
      const hy = s.hand.y / 100, r = craft.at(s.hand.y) / 100, high = s.high / 100, mouth = craft.r[rings - 1] / 100, wall = clamp(craft.wall / 100, 0.0035, 0.011)
      const shiver = sway * 0.004 * sin(room.wheel.head.rotation.y)
      inside = near(inside, mouth > 0.041 && s.part !== 'open' ? 1 : 0, 5, dt)
      let L, R
      if (s.part === 'open') {
        const deep = 0.072 * s.hole
        // Left round the lump, the fingers of the right hand go down in its middle.
        L = { at: kit.at(spot, 0, 0.061 + 0.002 * s.hole, 0.034), normal: kit.way(spot, -0.15, 1, 0.3), along: kit.way(spot, 1, -0.16, -0.18), mix: { cup: 1 }, elbow: [0.6, -0.8, -0.1] }
        R = { at: kit.at(spot, -0.004, 0.004 + 0.022 * s.hole, high + 0.004 - deep * 0.86), normal: kit.way(spot, -0.3, -1, 0.25), along: kit.way(spot, 0.32, 0.22, -1), touch: touch.fingers, mix: { flat: 0.4, cup: 0.4 }, elbow: [0.9, 0.35, -0.2] }
      } else {
        const slope = (craft.at(min(s.high, s.hand.y + 0.8)) - craft.at(max(0, s.hand.y - 0.8))) / 1.6
        const low = max(0.03, hy), press = s.hand.press * 0.0015
        L = {
          at: kit.at(spot, 0.004, r + 0.001 - press + shiver, low), normal: kit.way(spot, -0.2, 1, -slope * 0.8), along: kit.way(spot, 1, 0.05, clamp(0.25 - low * 3.6, -0.45, 0.25)),
          touch: touch.fingers, mix: { cup: 1 }, elbow: [0.75, -0.65, -0.1], quick: 26,
        }
        const rim = max(hy - 0.004, high - 0.118), there = craft.at(rim * 100) / 100
        const within = { at: kit.at(spot, -0.006, there - wall - 0.002 + press + shiver, rim), normal: kit.way(spot, -0.25, -1, 0.12 + slope * 0.4), along: kit.way(spot, 0.22, clamp((there - mouth) * 9, -0.1, 0.5), -1) }
        const beside = { at: kit.at(spot, 0.004, -(r + 0.001) + shiver, low), normal: kit.way(spot, -0.2, -1, -slope * 0.8), along: kit.way(spot, 1, -0.05, clamp(0.25 - low * 3.6, -0.45, 0.25)) }
        const k = fade(inside, 0.1, 0.9), arc = sin(k * PI) * 0.09
        R = { at: beside.at.lerp(within.at, k), normal: beside.normal.lerp(within.normal, k), along: beside.along.lerp(within.along, k), touch: touch.fingers, mix: { cup: 1 - k * 0.7, flat: 0.45 * k }, elbow: [0.75 + 0.15 * k, -0.65 + 1.0 * k, -0.15], quick: 26 }
        R.at.y += arc
      }
      kit.body({ seat: spot.seat, bow: 0.6, feet, L, R, face: middle(0.03 + hy * 0.8) }, dt)
    }
  }
  return {
    clay, centre, raise, piece, group,
    free() {
      group.removeFromParent()
      piece.removeFromParent()
      pot.dispose()
      material.free()
    },
  }
}

// The slow half of "A vase of your own": the foot is cut, three days go round the room, the
// kiln burns through a night, the glaze takes three seconds, and in the end the lid goes up
// and the light falls on what you have made.
import * as T from 'three'
import { dial, fires, glazing } from './vaseCraft.js'
import { touch } from './craftPose.js'

const { sin, cos, max, min, abs, PI, exp } = Math
const { clamp, smoothstep: fade } = T.MathUtils
const TAU = PI * 2
const near = (a, b, k, dt) => b + (a - b) * exp(-k * dt)
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)

export const lines = {
  foot: ['Հաջորդ օրը տակը կտրում ենք։', 'The next day we cut the foot.'],
  dry: ['Հիմա թող մի քանի օր չորանա։', 'Now it dries for a few days.'],
  first: ['Առաջին թրծումը՝ հազար աստիճան, մոտ մեկ օր։', 'The first firing: a thousand degrees, about a day.'],
  white: ['Տես, սպիտակեց։', 'Look, it is white now.'],
  glaze: ['Երեք վայրկյան, ու հանիր։', 'Three seconds, and take it out.'],
  second: ['Երկրորդը՝ հազար երկու հարյուր հիսուն։', 'The second one: one thousand two hundred and fifty.'],
  coffee: ['Հիմա սուրճի ժամանակն է։', 'Now it is time for coffee.'],
  goris: ['Իմ նախնիները Գորիսում բրուտներ են եղել։', 'My ancestors were potters in Goris.'],
  name: ['Անունն էլ այդտեղից է՝ Բրուտենց։', 'The name comes from there too: Brutents.'],
  friend: ['Կավն ինձ համար լավ ընկերոջ պես է։', 'For me clay is like a good friend.'],
  lift: ['Բացիր դու, քոնն է։', 'You open it. It is yours.'],
}

export function firing(kit, work) {
  const { stage, room, spots = room.spots, finger, sounds } = kit, fingers = kit.fingers, { kiln } = room, high = () => work.outline.at(-1)[1]
  // Where a piece stands, a soft shadow lies under it.
  const under = kit.shade()

  // ---------------------------------------------------------------- 4. the foot, and dry
  function dry() {
    const wheel = spots.wheel, raw = work.craft.outline().map(([r, y]) => [r / 100, y / 100]), H = high(), n = 46
    const read = (pts, y) => {
      for (let i = 1; i < pts.length; i++) if (y <= pts[i][1]) {
        const [r0, y0] = pts[i - 1], [r1, y1] = pts[i]
        return y1 - y0 < 1e-7 ? r1 : r0 + ((r1 - r0) * (y - y0)) / (y1 - y0)
      }
      return pts.at(-1)[0]
    }
    const before = [], after = []
    for (let i = 0; i <= n; i++) {
      const y = (i / n) ** 1.5 * H
      before.push([read(raw, y), y])
      after.push([read(work.outline, y), y])
    }
    const curls = new T.Group(), scrap = new T.MeshStandardMaterial({ color: 0x86827b, roughness: 0.8 }), curl = new T.TorusGeometry(0.0075, 0.0011, 5, 16, 4.6), tool = new T.Group(), wood = new T.MeshStandardMaterial({ color: 0xa8763f, roughness: 0.6 }), steel = new T.MeshStandardMaterial({ color: 0xb8bcc0, metalness: 0.9, roughness: 0.3 })
    const loop = new T.Mesh(new T.TorusGeometry(0.007, 0.0011, 6, 24, TAU), steel), stick = new T.Mesh(new T.CylinderGeometry(0.0038, 0.0044, 0.13, 12), wood)
    loop.position.y = 0.007
    loop.scale.set(1, 1.3, 1)
    stick.position.y = 0.081
    tool.add(loop, stick)
    tool.position.copy(kit.pen.group.position)
    tool.quaternion.copy(kit.pen.group.quaternion)
    let t = 0, shelf = false, from = 0, dropped = 0
    const { piece } = work, spot = spots.shelf, pot = piece.geometry
    return {
      n: 4,
      goal: () => (shelf ? 'Three days go by' : 'The foot is cut away'),
      share: () => (shelf ? 0.3 + 0.7 * clamp(t / 8, 0, 1) : 0.3 * clamp(t / 4, 0, 1)),
      hints: () => [['KeyE', 'E', 'Go on']],
      start() {
        kit.stand(wheel)
        // It stands on its mouth now.
        room.wheel.head.add(piece, curls)
        piece.rotation.x = PI
        piece.position.y = H + 0.0005
        kit.clothes.hands.R.add(tool)
        kit.shot({ from: kit.at(wheel, 0.72, -0.3, 0.42), to: kit.at(wheel, -0.02, -0.01, 0.105), high: 0.46, wide: 0.38 }, true)
        kit.tell(lines.foot, 3.8)
        kit.tap(null)
        room.wheel.turn(1.5)
        work.clay.look('leather')
        work.clay.rings(work.bump, 0.9)
      },
      press(k) {
        if (k !== 'KeyE') return
        if (!shelf) t = max(t, 4.6)
        else t = max(t, 6.6)
      },
      tick(dt) {
        t += dt
        if (!shelf) {
          const cut = fade(t, 0.6, 3.9)
          pot.shape(before.map(([r, y], i) => {
            // The tool goes from the wide edge down and in.
            const here = clamp(cut * 1.7 - (1 - y / (H * 0.24)) * 0.35 - 0.2, 0, 1)
            return [r + (after[i][0] - r) * here, y]
          }), { thick: 0.0045, hole: 1 })
          const a = 0.7 + 0.6 * sin(t * 2.2) * 0.4, y = H - clamp(0.004 + 0.034 * (0.5 + 0.5 * sin(t * 1.9)), 0, H), r = read(before, H - y) + (read(after, H - y) - read(before, H - y)) * cut
          const p = kit.at(wheel, -cos(a) * r, -sin(a) * r, y)
          if (cut < 1 && cut > 0 && dropped < 16 && t > 0.8 + dropped * 0.19) {
            const c = new T.Mesh(curl, scrap), b = dropped * 2.4
            c.position.set(sin(b) * (0.092 + 0.02 * sin(b * 3)), 0.004, cos(b) * (0.092 + 0.02 * sin(b * 3)))
            c.rotation.set(1.2 + 0.4 * sin(b), b, 0.4)
            c.scale.setScalar(0.7 + 0.5 * abs(sin(b * 5)))
            curls.add(c)
            if (dropped++ % 2 === 0) sounds.scrape()
          }
          kit.body({
            seat: wheel.seat, bow: 0.6, feet: [[0.24, 0.1, 0.3, 0, 0.3], [-0.27, 0.1, 0.34, 0, 0.3]], face: p,
            L: { at: kit.at(wheel, 0, 0.012, H + 0.003), normal: kit.way(wheel, -0.2, 0.35, 1), along: kit.way(wheel, 0.75, -0.7, -0.1), touch: touch.fingers, mix: { flat: 1 }, elbow: [0.9, -0.2, -0.1] },
            R: { at: p, normal: kit.way(wheel, -0.3, -0.62, 0.72), along: kit.way(wheel, 0.5, 0.8, -0.1), touch: touch.brush, elbow: [0.9, -0.4, -0.2], mix: { pen: 1 }, quick: 9 },
          }, dt)
          sounds.wheel(0.6, 0.12)
          if (t > 4.6 && !this.moving) {
            this.moving = true
            stage.fade(() => this.toShelf(), 0.35)
          }
          return
        }
        const q = clamp(t / 7, 0, 1), e = q * q * (3 - 2 * q)
        room.day(from + 3 * e)
        work.clay.look('dry', e, 'leather')
        kit.body({ bow: 0.05 }, dt)
      },
      toShelf() {
        shelf = true
        t = 0
        from = room.hour
        room.wheel.turn(0)
        sounds.wheel(0)
        tool.removeFromParent()
        curls.removeFromParent()
        pot.shape(work.outline)
        piece.rotation.set(0, 0.4, 0)
        work.scene.add(piece)
        piece.position.set(spot.x, spot.y, spot.z)
        under.at(work.scene, piece.position, 0.075)
        // The hands are washed.
        kit.clothes.slip.value = 0
        kit.stand(spots.table, 1.5)
        kit.shot({ from: kit.at(spot, -1.05, 0.5, 0.3), to: kit.at(spot, 0, 0.02, 0.09), high: 0.5, wide: 0.4 }, true)
        kit.shot({ from: kit.at(spot, -0.8, 0.3, 0.2), to: kit.at(spot, 0, 0, 0.075), high: 0.36, wide: 0.32, slow: 0.35 })
        kit.tell(lines.dry, 4)
      },
      get done() {
        return shelf && t > 7.6
      },
      end() {
        tool.removeFromParent()
        curls.removeFromParent()
        under.gone()
        curl.dispose()
        for (const m of [loop, stick]) m.geometry.dispose()
        wood.dispose()
        steel.dispose()
        scrap.dispose()
        room.day(0.42)
        work.clay.look('dry')
      },
    }
  }

  // ---------------------------------------------------------------- the kiln
  // The two firings go the same way; the second one ends with your own vase.
  function burn(second) {
    const rules = dial(fires[second ? 1 : 0]), front = { ...kiln.stand, y: 0 }, inside = V(kiln.inside.x, kiln.inside.y, kiln.inside.z), hinge = V()
    let part = 'lid', t = 0, lid = 0, right = 0, from = 0, talked = 0, grip = null, held = 0, glow = 0
    const vase = () => work.vase ?? work.piece
    const rim = { x: kiln.inside.x, y: 0.86, z: kiln.inside.z, yaw: front.yaw }
    const go = (name) => {
      part = name
      t = 0
      shots[name]?.()
    }
    const shots = {
      lid(jump = false) {
        kit.shot({ from: kit.at(rim, -0.5, 1.75, 0.85), to: kit.at(rim, -0.3, 0, 0.22), high: 1.5, wide: 1.3, slow: 1.6 }, jump)
      },
      in() {
        kit.shot({ from: kit.at(rim, -0.42, 1.15, 0.95), to: kit.at(rim, -0.2, 0, 0.19), high: 1.42, wide: 1.2, slow: 1.4 })
      },
      shut: () => shots.lid(),
      dial() {
        const d = spots.dial
        kit.stand(d, 0.5, 0.36)
        kit.shot({ from: kit.at(d, -0.66, -0.2, 0.1), to: kit.at(d, 0, 0.02, 0.0), high: 0.46, wide: 0.36 }, true)
        kit.tell(second ? lines.second : lines.first, 4.5)
        if (second) work.evening.ready()
      },
      night() {
        if (second) {
          // Two people, two small cups, and the lights of the city.
          const p = work.evening
          kit.stand(p.me, 0)
          from = 0.8
          kit.shot({ from: p.from, to: p.to, high: 1.08, wide: 1.3 }, true)
          kit.shot({ from: p.near, to: p.to, high: 0.98, wide: 1.2, slow: 0.16 })
        } else {
          kit.stand(spots.table, 1.2)
          kit.shot({ from: kit.at(rim, -1.35, -1.0, 0.75), to: kit.at(rim, -0.1, 0, -0.1), high: 1.15, wide: 1.0 }, true)
          kit.shot({ from: kit.at(rim, -1.1, -0.7, 0.62), to: kit.at(rim, -0.05, 0, -0.08), high: 0.95, wide: 0.9, slow: 0.3 })
        }
      },
      wait: () => {
        kit.stand(front, 0)
        kit.shot({ from: kit.at(rim, -0.45, 1.6, 0.9), to: kit.at(rim, -0.25, 0, 0.21), high: 1.46, wide: 1.25 }, true)
        if (second) kit.tell(lines.lift, 5)
        under.at(work.scene, inside, 0.085)
      },
      open() {
        kit.shot({ from: kit.at(rim, -0.28, 0.42, 0.85), to: kit.at(rim, 0, 0, -0.24), high: second ? 0.5 : 0.62, wide: 0.44, slow: 1.1 })
        if (!second) kit.tell(lines.white, 3)
      },
    }
    const says = {
      lid: 'Lift the lid', in: 'Put the vase in', shut: 'Close the lid', dial: second ? (fingers ? 'Turn the knob to 1,250 degrees' : 'Turn the knob to 1,250 degrees with A and D') : fingers ? 'Turn the knob to 1,000 degrees' : 'Turn the knob to 1,000 degrees with A and D', night: second ? 'A cup of coffee while it burns' : 'It burns for a day and a night', wait: 'Lift the lid', open: second ? 'Your vase' : 'Hard and white',
    }
    const hold = (p, spread = 0.05) => ({
      L: { at: V().copy(p).add(kit.way(front, -0.01, spread, 0.045)), normal: kit.way(front, -0.2, 1, -0.35), along: kit.way(front, 1, -0.1, -0.1), mix: { cup: 1 }, elbow: [0.7, -0.7, -0.2] },
      R: { at: V().copy(p).add(kit.way(front, -0.01, -spread, 0.045)), normal: kit.way(front, -0.2, -1, -0.35), along: kit.way(front, 1, 0.1, -0.1), mix: { cup: 1 }, elbow: [0.7, -0.7, -0.2] },
    })
    // Where the vase waits: before the chest.
    const chest = () => kit.at({ ...front, y: 0 }, 0.27, 0.02, 1.06)
    function moveLid(to, dt, speed = 1.5) {
      const was = lid
      lid = clamp(lid + Math.sign(to - lid) * dt * speed * (0.35 + sin(PI * clamp(lid, 0.05, 0.95))), 0, 1)
      if (abs(lid - to) < 0.012) lid = to
      kiln.lid(lid)
      if (was > 0 && lid === 0) sounds.lid()
      return lid === to
    }
    // One hand at the knob of the lid as long as the arm is long enough.
    function atLid() {
      kiln.handle.getWorldPosition(hinge)
      return { at: hinge, normal: kit.way(front, -0.55, -0.1, 0.7), along: kit.way(front, 0.6, 0.05, 0.4), touch: touch.pinch, mix: { hold: 0.8 }, elbow: [0.8, -0.5, -0.2], weight: 1 - fade(lid, 0.45, 0.62) }
    }
    return {
      n: second ? 8 : 5,
      goal: () => (part === 'dial' ? (rules.right ? 'That is it. Let go' : says.dial) : says[part]),
      value: () => (part === 'dial' ? `${Math.round(max(20, rules.s.degrees))}°` : ''),
      share: () => ({ lid: 0.05, in: 0.2, shut: 0.35, dial: 0.45, night: 0.5 + 0.35 * clamp(t / this_.long, 0, 1), wait: 0.9, open: 0.95 })[part],
      hints() {
        if (part === 'dial') return fingers ? [] : [['', 'A D', 'Turn'], ...(rules.right ? [['KeyE', 'E', 'Light the kiln']] : [])]
        if (part === 'night') return [['KeyE', 'E', 'Go on']]
        return part === 'open' || held ? [] : [['KeyE', 'E', says[part]]]
      },
      start() {
        this_.long = second ? 15 : 7
        kit.stand(front, 0)
        work.scene.add(vase())
        vase().rotation.set(0, 0.5, 0)
        vase().position.copy(chest())
        kiln.lid(0)
        kiln.heat(0)
        kiln.dial(20)
        shots.lid(true)
        kit.tap(() => part !== 'dial' && part !== 'night' && this.press('KeyE'))
      },
      press(k) {
        if (k !== 'KeyE') return
        if (part === 'night') t = max(t, this_.long - 0.4)
        else if (part === 'dial') right = rules.right ? 9 : right
        else if (!held && ['lid', 'in', 'shut', 'wait'].includes(part)) held = 1
      },
      tick(dt) {
        t += dt
        const v = vase()
        if (part === 'lid') {
          v.position.copy(chest())
          const { L } = hold(v.position, 0.066)
          L.at.copy(v.position).add(kit.way(front, 0.0, 0.01, 0.0))
          Object.assign(L, { normal: kit.way(front, 0, 0.15, -1), along: kit.way(front, 0.6, -0.8, 0), mix: { cup: 0.6 } })
          kit.body({ bow: 0.18 + 0.2 * (1 - lid), L, R: held ? atLid() : { ...atLid(), weight: 1 }, face: held ? hinge : inside }, dt)
          if (held && moveLid(1, dt)) [held] = [0, go('in')]
          if (part === 'in') sounds.set()
        } else if (part === 'in') {
          // An arc over the rim and down.
          if (held) held = min(2, held + dt * 0.75)
          const q = held ? held - 1 : 0, a = chest(), over = V(inside.x, 1.02, inside.z), p = q < 0.55 ? a.lerp(over, fade(q, 0, 0.55)) : over.lerp(inside, fade(q, 0.55, 0.95))
          v.position.copy(p)
          const h = hold(p, 0.07)
          if (q > 0.55) for (const s of ['L', 'R']) h[s].along.lerp(kit.way(front, 0.35, 0, -1), fade(q, 0.55, 0.8))
          kit.body({ bow: 0.2 + 0.75 * fade(q, 0.2, 0.9), sink: 0.06 * fade(q, 0.4, 0.9), ...h, face: inside }, dt)
          if (q >= 1) {
            sounds.set()
            under.at(work.scene, inside, 0.085)
            held = 0
            go('shut')
          }
        } else if (part === 'shut') {
          v.position.copy(inside)
          kit.body({ bow: 0.15 + 0.2 * (1 - lid), R: held && lid < 0.62 ? atLid() : null, face: inside }, dt)
          if (held && moveLid(0, dt)) {
            held = 0
            if (!this_.fading) {
              this_.fading = true
              stage.fade(() => ((this_.fading = false), go('dial')), 0.25)
            }
          }
        } else if (part === 'dial') {
          const d = spots.dial, keys = stage.held('KeyD', 'ArrowRight', 'KeyW', 'ArrowUp') - stage.held('KeyA', 'ArrowLeft', 'KeyS', 'ArrowDown')
          let by = keys * dt * 420
          if (finger.down) by += (finger.dx - finger.dy) * (1250 / min(560, max(300, innerWidth * 0.75)))
          if (by && rules.turn(by)) sounds.click()
          kiln.dial(max(20, rules.s.degrees))
          const a = 2.35 - (min(1250, rules.s.degrees) / 1250) * 4.7, k = kiln.knob.getWorldPosition(hinge), roll = clamp(a * 0.35, -0.7, 0.7)
          kit.body({ bow: 0.02, face: k, R: { at: V().copy(k).add(kit.way(d, -0.03, 0, 0)), normal: kit.way(d, -0.3, -0.75 * cos(roll), 0.75 + 0.4 * sin(roll)), along: kit.way(d, 1, 0.25, 0.12), touch: touch.pinch, mix: { hold: 0.65 }, elbow: [0.7, -0.8, 0] } }, dt)
          right = rules.right && !by && !finger.down ? right + dt : right > 5 ? right : 0
          if (right > 1.5 && !this_.fading) {
            this_.fading = true
            work.marks[second ? 'fire2' : 'fire1'] = rules.mark
            sounds.click()
            stage.fade(() => ((this_.fading = false), (from = room.hour), go('night')), 0.4)
          }
        } else if (part === 'night') {
          // Evening, midnight, morning. In the middle nobody sees what happens inside.
          const q = clamp(t / this_.long, 0, 1), until = 1.4, e = second ? fade(q, 0, 0.3) * 0.14 + q * 0.1 + fade(q, 0.86, 1) * (until - from - 0.24) : fade(q, 0, 1) * (until - from)
          room.day(from + e)
          glow = fade(q, 0.03, 0.22) * (1 - fade(q, 0.82, 0.97))
          kiln.heat(glow * (second ? 1 : 0.72))
          sounds.kiln(glow, dt)
          if (q > 0.5 && !this_.burnt) {
            this_.burnt = true
            work.clay.look(second ? 'finished' : 'bisque')
            work.clay.rings(work.bump, second ? 0.5 : 0.7)
          }
          if (second) work.evening.live(dt, t)
          else kit.body({ bow: 0.02 }, dt)
          if (second && !kit.talking && talked < 3 && t > 1 + talked * 4.4) kit.tell([lines.goris, lines.name, lines.friend][talked++], 4)
          if (q >= 1 && !this_.fading) {
            this_.fading = true
            stage.fade(() => {
              this_.fading = false
              work.evening?.end()
              kiln.heat(0)
              sounds.kiln(0)
              room.day(second ? 0.41 : 0.42)
              v.position.copy(inside)
              go('wait')
            }, 0.4)
          }
        } else if (part === 'wait') {
          kit.body({ bow: 0.3, R: { ...atLid(), weight: 1 }, face: hinge }, dt)
          if (held) {
            sounds.lid()
            go('open')
          }
        } else if (part === 'open') {
          moveLid(1, dt, second ? 1.1 : 1.5)
          kit.body({ bow: 0.3 - 0.1 * lid, R: lid < 0.62 ? atLid() : null, face: inside }, dt)
        }
      },
      get done() {
        return part === 'open' && t > (second ? 3 : 2.9)
      },
      end() {
        kiln.lid(0)
        kiln.heat(0)
        sounds.kiln(0)
        kiln.dial(20)
        under.gone()
      },
    }
  }
  const this_ = {}
  function fire(second) {
    for (const k in this_) delete this_[k]
    return burn(second)
  }

  // ---------------------------------------------------------------- 7. the bucket
  function glaze() {
    const spot = spots.glaze, rules = glazing(), H = high(), rings = [], wave = new T.RingGeometry(0.97, 1, 48), water = new T.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.25, transparent: true, opacity: 0, depthWrite: false })
    let deep = 0, was = 0, after = 0, dripAt = 0, held = false
    // Long tongs, so that no fingers go into the glaze.
    const mouth = work.outline.at(-1)[0], steel = new T.MeshStandardMaterial({ color: 0xaab0b4, metalness: 0.8, roughness: 0.35, envMap: room.env }), tongs = new T.Group()
    for (const s of [1, -1]) {
      const way = new T.CatmullRomCurve3([[0.034, 0.191], [0.03, 0.172], [0, 0.127], [-0.024, 0.081], [-mouth - 0.012, 0.04], [-mouth - 0.011, 0.004], [-mouth - 0.001, -0.007]].map(([x, y], i) => V(x * s, y, i === 2 ? 0.003 * s : 0)))
      const leg = new T.Mesh(new T.TubeGeometry(way, 40, 0.0029, 8), steel), loop = new T.Mesh(new T.TorusGeometry(0.0135, 0.0029, 8, 20), steel)
      loop.position.set(0.041 * s, 0.202, 0)
      leg.castShadow = loop.castShadow = true
      tongs.add(leg, loop)
    }
    return {
      n: 7,
      goal: () => (rules.s.lets ? 'Up again, and let it drip' : fingers ? 'Hold to dip it, let go after three seconds' : 'Hold E to dip it, let go after three seconds'),
      value: () => (rules.s.under > 0 ? `${rules.s.under.toFixed(1)} s` : ''),
      share: () => rules.s.most * 0.5 + 0.5 * clamp(after / 2, 0, 1),
      hints: () => (fingers || rules.s.lets ? [] : [['', 'E', 'Hold to dip']]),
      start() {
        kit.stand(spot, 0.5)
        work.clay.look('dipped')
        work.clay.u.coat.value = 0.0001
        work.clay.u.runs.value = 0
        work.scene.add(work.vase, tongs)
        work.vase.rotation.set(0, 0.6, 0)
        for (let i = 0; i < 2; i++) {
          const m = new T.Mesh(wave, water)
          m.rotation.x = -PI / 2
          m.position.copy(kit.at(spot, 0, 0, 0.0015 + i * 0.0005))
          m.scale.setScalar(0.1)
          work.scene.add(m)
          rings.push(m)
        }
        kit.shot({ from: kit.at(spot, 0.12, 1.15, 0.5), to: kit.at(spot, -0.08, 0.05, 0.2), high: 0.84, wide: 0.5 }, true)
        kit.shot({ from: kit.at(spot, 0.16, 0.95, 0.42), to: kit.at(spot, -0.05, 0.05, 0.19), high: 0.74, wide: 0.46, slow: 0.8 })
        kit.tell(lines.glaze, 4)
        kit.tap(null)
      },
      tick(dt) {
        const hold = !rules.s.lets && (!!stage.held('KeyE', 'Space') || finger.down)
        if (hold && !held) sounds.plunge()
        held = hold
        if (!rules.done) rules.tick(dt, hold)
        else after += dt
        was = deep
        deep = rules.s.deep * rules.s.deep * (3 - 2 * rules.s.deep)
        // Far enough down that the mouth goes under too.
        const y = spot.y + 0.085 - deep * (H + 0.097), sunk = clamp((spot.y - y) / H, 0, 1)
        work.vase.position.set(spot.x, y, spot.z)
        work.vase.rotation.y += dt * (after ? 0.7 : 0.15)
        const u = work.clay.u
        u.coat.value = max(u.coat.value, sunk >= 0.999 ? 1.05 : sunk)
        u.runs.value = max(u.runs.value, rules.runs)
        // Two rings on the surface where it goes in or comes out.
        const live = abs(deep - was) / max(dt, 1e-3)
        water.opacity = near(water.opacity, y < spot.y && y + H > spot.y ? min(0.75, live * 1.2) : 0, 5, dt)
        rings.forEach((m, i) => m.scale.setScalar(0.082 + ((stage.time * 0.09 + i * 0.045) % 0.09)))
        // Drops fall while it hangs over the bucket.
        if (rules.s.lets && (dripAt -= dt) < 0) {
          dripAt = 0.4 + after * 0.5
          sounds.drip(1)
        }
        tongs.position.set(spot.x, y + H, spot.z)
        tongs.rotation.y = 0.5 + 0.12 * sin(stage.time * 0.9)
        kit.body({
          bow: 0.2 + 0.42 * deep, sink: 0.05 * deep, face: V(spot.x, y + H * 0.6, spot.z),
          R: { at: kit.at(spot, -0.012, -0.01, 0).setY(y + H + 0.191), normal: kit.way(spot, -0.15, -1, 0.2), along: kit.way(spot, 1, 0.1, -0.5), touch: [0.004, -0.04, 0.085], mix: { hold: 0.85 }, elbow: [0.7, -0.8, -0.3], quick: 40 },
        }, dt)
        work.marks.glaze = rules.mark
      },
      get done() {
        return after > 2
      },
      end() {
        for (const m of rings) m.removeFromParent()
        tongs.removeFromParent()
        for (const m of tongs.children) m.geometry.dispose()
        steel.dispose()
        wave.dispose()
        water.dispose()
        work.coat = rules.coat >= 1 ? 1 : +max(0.05, rules.coat * 0.96).toFixed(3)
        work.runs = +rules.runs.toFixed(2)
        work.clay.u.coat.value = work.coat
        work.clay.u.runs.value = work.runs
      },
    }
  }

  // ---------------------------------------------------------------- 9. in your hands
  function reveal() {
    const spot = spots.reveal
    let t = 0, spin = 0.6, turn = 0, tip = 0, want = 0, rang = false, ready = false
    return {
      n: 9,
      share: () => 1,
      goal: () => '',
      hints: () => [['', fingers ? '↔' : 'Drag', 'Turn it round'], ['KeyE', 'E', 'It is ready']],
      start() {
        kit.stand(spots.table, 1.4, -1)
        work.scene.add(work.vase)
        work.vase.rotation.set(0, 0, 0)
        work.clay.look('finished')
        kit.tap((x, y) => {
          const [a, b] = kit.onScreen(V().copy(work.vase.position).add(V(0, 0.07, 0)))
          if (Math.hypot(a - x, b - y) < innerHeight * 0.3) sounds.ring()
        })
        const tall = innerHeight > innerWidth
        kit.shot({ from: kit.at(spot, 0.44, 0.74, 0.44), to: kit.at(spot, 0, 0, 0.085), high: 0.5, wide: 0.42 }, true)
        kit.shot({ from: kit.at(spot, 0.36, 0.6, 0.25), to: kit.at(spot, 0, 0, tall ? 0.064 : 0.077), high: 0.27, wide: 0.225, slow: 0.9 })
        kit.sounds.set()
      },
      press(k) {
        if (k === 'KeyE') ready = true
      },
      tick(dt) {
        t += dt
        const keys = stage.held('KeyD', 'ArrowRight') - stage.held('KeyA', 'ArrowLeft')
        if (finger.down) {
          spin = near(spin, (finger.dx / max(dt, 0.004)) * 0.0085, 18, dt)
          want = clamp(want + finger.dy * 0.0016, -0.1, 0.42)
        } else spin = near(spin, keys * 2.2 || (t > 6 ? 0.18 : 0.3), keys ? 6 : 1.4, dt)
        turn += spin * dt
        tip = near(tip, want, 6, dt)
        if (!rang && t > 1.3) {
          rang = true
          sounds.ring()
        }
        const v = work.vase, away = kit.way(spot, 0.36, 0.6, 0).normalize()
        v.position.copy(kit.at(spot, 0, 0, 0.001 + 0.055 * abs(sin(tip))))
        under.at(work.scene, kit.at(spot), 0.09, 1 - 0.6 * min(1, abs(tip) * 2.2))
        v.quaternion.setFromAxisAngle(V(away.z, 0, -away.x), tip).multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), turn))
        kit.body({ bow: 0.02 }, dt)
      },
      get done() {
        return ready
      },
      end: () => under.gone(),
    }
  }
  return { dry, first: () => fire(false), glaze, second: () => fire(true), reveal }
}

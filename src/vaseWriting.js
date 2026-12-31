// The letters: choose a song, then write the first three rows by hand, with a brush that
// runs dry. After that the hands know the way and cover the rest by themselves.
import * as T from 'three'
import { brushing, ownRows, pencil } from './vaseCraft.js'
import { letterSheet, turned, writeAll } from './brutentsVase.js'
import { curve, texts, written } from './vaseLetters.js'
import { touch } from './craftPose.js'

const { sin, cos, max, min, abs, atan2, PI, exp, floor } = Math
const { clamp, smoothstep: fade } = T.MathUtils
const TAU = PI * 2
const near = (a, b, k, dt) => b + (a - b) * exp(-k * dt)
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)

export const lines = {
  letters: ['Սպիտակի վրա հիմա երգ ենք գրելու։', 'Now we write a song on the white.'],
  choose: ['Ո՞ր երգը գրենք։', 'Which song shall we write?'],
  dry: ['Վրձինը չորացավ։ Թաթախիր։', 'The brush is dry. Dip it.'],
  violet: ['Հիմա մանուշակագույն է, վառարանում կկապտի։', 'It is violet now. In the kiln it turns blue.'],
  own: ['Գծից դուրս էլ գեղեցիկ է, ձեռքի գործ է։', 'Beside the line is fine too, it is made by hand.'],
  rest: ['Ձեռքդ արդեն գիտի ճանապարհը։', 'Your hand knows the way now.'],
}

// A small turning stand and a cup of cobalt.
function tools(kit, spot) {
  const g = new T.Group(), steel = new T.MeshStandardMaterial({ color: 0x9aa0a4, metalness: 0.7, roughness: 0.38 }), white = new T.MeshStandardMaterial({ color: 0xf0ede6, roughness: 0.2 }), ink = new T.MeshStandardMaterial({ color: 0x2a1550, roughness: 0.12 })
  const lathe = (pts, m, at, n = 40) => {
    const mesh = new T.Mesh(new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), n), m)
    mesh.position.copy(at)
    mesh.castShadow = mesh.receiveShadow = true
    g.add(mesh)
    return mesh
  }
  const foot = kit.at(spot, 0, 0, 0), cup = kit.at(spot, -0.075, -0.17, 0), under = [kit.shade(), kit.shade()]
  under[0].at(g, foot, 0.125)
  under[1].at(g, cup, 0.042)
  lathe([[0, 0.002], [0.062, 0.002], [0.064, 0.005], [0.05, 0.012], [0.02, 0.015], [0.018, 0.024]], steel, foot)
  const plate = lathe([[0.018, 0.024], [0.078, 0.024], [0.08, 0.026], [0.08, 0.032], [0.078, 0.034], [0.05, 0.034], [0.049, 0.0334], [0.048, 0.034], [0, 0.034]], steel, foot, 56)
  lathe([[0, 0.002], [0.021, 0.002], [0.024, 0.006], [0.033, 0.034], [0.036, 0.046], [0.0352, 0.0475], [0.034, 0.046], [0.031, 0.034], [0.022, 0.01], [0, 0.008]], white, cup)
  const pool = new T.Mesh(new T.CircleGeometry(0.0305, 32), ink)
  pool.rotation.x = -PI / 2
  pool.position.copy(cup).y += 0.033
  g.add(pool)
  return {
    group: g, plate, cup, high: 0.034,
    free() {
      g.removeFromParent()
      for (const u of under) u.gone()
      g.traverse((o) => o.geometry?.dispose())
      for (const m of [steel, white, ink]) m.dispose()
    },
  }
}

export function writing(kit, work) {
  const { stage, room, spots = room.spots, finger, sounds } = kit, fingers = kit.fingers, spot = spots.writing
  let step = null
  return {
    n: 6,
    // Only for trying a later step: the whole vase written at once.
    ready(id) {
      const mesh = new T.Mesh(turned().shape(work.outline), work.clay), sheet = letterSheet(work.outline)
      mesh.castShadow = mesh.receiveShadow = true
      writeAll(sheet.brush, written(id, work.seed, work.outline))
      work.clay.u.letters.value = sheet.map
      Object.assign(work, { vase: mesh, sheet, drift: [] })
      work.clay.look('bisque')
    },
    goal: () => step?.goal() ?? '',
    value: () => step?.value?.(),
    share: () => step?.share?.() ?? 0,
    low: () => step?.low?.() ?? false,
    hints: () => step?.hints() ?? [],
    press: (k) => step?.press?.(k),
    get done() {
      return !!step?.done
    },
    // For tests in the browser.
    get rules() {
      return step?.rules
    },
    start() {
      kit.stand(spot, 0.56)
      const { outline } = work, mesh = new T.Mesh(turned().shape(outline), work.clay), stand = tools(kit, spot)
      mesh.castShadow = mesh.receiveShadow = true
      work.vase = mesh
      // The same piece in a finer cut; the one from the kiln is not needed any more.
      work.piece?.removeFromParent()
      work.scene.add(mesh, stand.group)
      mesh.position.copy(kit.at(spot, 0, 0, stand.high))
      work.clay.look('bisque')
      Object.assign(this, { stand, mesh })
      step = choosing(this)
      step.start()
    },
    tick: (dt) => step.tick(dt),
    next(id) {
      step.end()
      step = brushwork(this, id)
      step.start()
    },
    end() {
      step?.end()
      this.stand.free()
      kit.pen.group.visible = false
      sounds.brush(0)
    },
  }

  // The picture from the writer's own eyes. row: { r, y } of the wall where the brush is.
  // Close to the mouth one bends over the vase, further down one sits back.
  function eyes(row, far = 0, jump = false, slow = 1.6) {
    const tall = innerHeight > innerWidth, steep = fade(row.y, 0.075, 0.145), k = 0.62 * (1 - far)
    kit.shot({
      from: kit.at(spot, -0.34 - 0.12 * far + 0.09 * steep, 0.03, 0.25 + 0.15 * steep + 0.05 * far),
      to: kit.at(spot, -0.02 - k * max(0, row.r - 0.02), -0.006 - 0.012 * k, 0.034 + 0.05 * (1 - k) + row.y * k + (tall ? -0.012 : 0.012)),
      high: 0.165 + 0.11 * far, wide: 0.15 + 0.09 * far, slow,
    }, jump)
  }

  // ------------------------------------------------------------ which song
  function choosing(self) {
    let at = 0, picked = false
    const box = document.createElement('div')
    box.className = 'songs'
    box.innerHTML = texts.map((q, i) => `<button data-n="${i}"><strong lang="hy">${q.hy}</strong><span>${q.name}</span><small>${q.by}</small></button>`).join('')
    const show = () => [...box.children].forEach((b, i) => b.classList.toggle('on', i === at))
    box.onclick = (e) => {
      const b = e.target.closest('button')
      if (!b) return
      at = +b.dataset.n
      show()
      picked = true
    }
    return {
      goal: () => 'Choose the words for your vase',
      hints: () => (fingers ? [] : [['', 'A D', 'Choose'], ['KeyE', 'E', 'This one']]),
      start() {
        kit.board.append(box)
        show()
        kit.tap(null)
        // On an upright phone the songs cover the lower half of the picture.
        kit.shot(kit.aspect < 0.8 ? { from: kit.at(spot, -0.45, 0.02, 0.42), to: kit.at(spot, 0, 0, -0.03), high: 0.6, wide: 0.3 } : { from: kit.at(spot, -0.3, 0.02, 0.3), to: kit.at(spot, 0, 0, 0.055), high: 0.36, wide: 0.26 }, true)
        kit.tell(lines.choose, 4)
      },
      press(k) {
        if (k === 'KeyA' || k === 'ArrowLeft') at = (at + texts.length - 1) % texts.length
        if (k === 'KeyD' || k === 'ArrowRight') at = (at + 1) % texts.length
        if (/^Digit[123]$/.test(k)) at = +k.at(-1) - 1
        if (k === 'KeyE' || k === 'Enter') picked = true
        show()
      },
      tick(dt) {
        self.mesh.rotation.y += dt * 0.25
        kit.body({ seat: spot.seat, bow: 0.02, ...calm() }, dt)
        if (picked) self.next(texts[at].id)
      },
      end: () => box.remove(),
    }
  }
  function calm() {
    return {
      L: { at: kit.at(spot, -0.012, 0.081, 0.028), normal: kit.way(spot, -0.45, 0.75, 0.45), along: kit.way(spot, 0.75, -0.42, -0.05), touch: touch.fingers, mix: { cup: 0.8 }, elbow: [0.9, -0.5, -0.1] },
      R: { at: kit.at(spot, -0.2, -0.2, 0.012), normal: kit.way(spot, -0.1, -0.2, 1), along: kit.way(spot, 1, 0.35, -0.05), mix: { pen: 0.4 }, elbow: [0.9, -0.5, -0.1] },
    }
  }

  // ------------------------------------------------------------ writing
  function brushwork(self, id) {
    const { mesh } = self, page = written(id, work.seed, work.outline), own = page.lines.slice(0, ownRows), sheet = letterSheet(work.outline), { side } = sheet, u = work.clay.u
    const rest = page.strokes.findIndex((q) => q.row >= ownRows), fast = rest < 0 ? page.strokes.length : rest, rows = page.lines.map(() => [])
    work.text = id
    // Where the middle of the writing is at every moment: letters jump, the vase turns evenly.
    for (const q of page.strokes) rows[q.row].push([(q.from + q.to) / 2, q.turn + q.pts[floor(q.pts.length / 2)][0] / q.r])
    const smooth = page.lines.map((line, i) => {
      const n = Math.ceil((line.to - line.from) * 2) + 1, out = new Float32Array(n)
      for (let k = 0; k < n; k++) {
        const pos = line.from + k / 2
        let sum = 0, all = 0
        for (const [p, turn] of rows[i]) {
          const w = exp(-(((p - pos) / 3.2) ** 2))
          sum += turn * w
          all += w
        }
        out[k] = all ? sum / all : line.begin
      }
      return out
    })
    const place = (pos) => {
      const found = page.lines.findIndex((l) => pos <= l.to), row = found < 0 ? page.lines.length - 1 : found, line = page.lines[row], a = smooth[row], q = clamp((pos - line.from) * 2, 0, a.length - 1.001), i = floor(q)
      return { row, turn: a[i] + (a[i + 1] - a[i]) * (q - i), share: clamp((pos - line.from) / (line.to - line.from), 0, 1) }
    }
    // A small thin vase may have no more rows than you write yourself.
    const first = page.lines[ownRows]?.from ?? page.length
    const rules = brushing(own, place), dir = kit.way(spot, -cos(0.16), -sin(0.16), 0), phi = atan2(dir.x, dir.z)
    let next = 0, live = null, hold = null, alone = 0, pos = own[0].from, turn = place(pos).turn, wait = 6, finished = 0, dirty = [], level = own[0].s, lift = 1, pressed = 0, said = false, shown = false
    const tip = V(), out = V(), fineOf = new Map()
    const fine = (q) => fineOf.get(q) ?? (fineOf.set(q, curve(q.pts)), fineOf.get(q))
    // A point of the wall: angle is measured from the brush, s from the mouth down.
    function spotOn(s, angle, off) {
      const w = side.at(clamp(s, 0, side.long)), a = phi + angle, l = Math.hypot(w.dr, w.dy) || 1, nr = abs(w.dy) / l, ny = (w.dy > 0 ? -1 : 1) * (w.dr / l)
      out.set(sin(a) * nr, ny, cos(a) * nr)
      return tip.set(mesh.position.x + sin(a) * w.r, mesh.position.y + w.y, mesh.position.z + cos(a) * w.r).addScaledVector(out, off)
    }
    // Strokes side by side go to the graphics card together.
    function joined(list) {
      const out = []
      for (const b of list) {
        const a = out.find((q) => b[0] < q[2] + 60 && b[2] > q[0] - 60)
        if (a) [a[0], a[1], a[2], a[3]] = [min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3])]
        else out.push([...b])
      }
      return out
    }
    function draw(until, ink, shift) {
      const boxes = []
      for (;;) {
        if (!live) {
          const q = page.strokes[next]
          if (!q || q.from > until) break
          live = { q, ink: ink(q), shift: shift(q), part: 0 }
          next++
        }
        live.part = clamp((until - live.q.from) / (live.q.to - live.q.from), 0.04, 1)
        boxes.push(...sheet.brush.stroke(live.q, live.part, live.ink, live.shift))
        if (live.part < 1) break
        live = null
      }
      if (boxes.length) dirty.push(...joined(boxes))
    }
    return {
      rules,
      goal() {
        if (alone) return 'Your hands go on by themselves'
        if (rules.s.ink < 0.1) return fingers ? 'The brush is dry. Tap the cup' : 'The brush is dry. Dip it with Q'
        return fingers ? 'Hold to write and keep the brush on the pencil line' : 'Hold E to write, stay on the pencil line with W and S'
      },
      value: () => (alone ? '' : `${min(ownRows, rules.s.row + 1)}/${ownRows}`),
      low: () => !alone && rules.s.ink < 0.1,
      share: () => (alone ? 0.5 + 0.5 * clamp((next - fast) / max(1, page.strokes.length - fast), 0, 1) : 0.5 * rules.share),
      hints: () => (alone ? [] : [['KeyQ', 'Q', 'Dip the brush'], ...(fingers ? [] : [['', 'E', 'Write'], ['', 'W S', 'Up, down']])]),
      start() {
        sheet.pencil(page.lines)
        const old = u.letters.value
        u.letters.value = sheet.map
        old?.dispose()
        u.line.value = 2.5
        sheet.whole()
        work.sheet = sheet
        kit.pen.group.visible = true
        eyes(side.at(own[0].s), 0.7, true)
        kit.tell(lines.letters, 4)
        kit.tap((x, y) => {
          const [a, b] = kit.onScreen(self.stand.cup)
          if (Math.hypot(a - x, b - y) < max(70, innerWidth * 0.08)) this.press('KeyQ')
        })
      },
      press(k) {
        if (k === 'KeyQ' && !alone && rules.dip()) sounds.dip()
      },
      tick(dt) {
        const s = rules.s
        let speed = 0
        if (!alone) {
          const write = stage.held('KeyE', 'Space') || finger.down
          let to
          if (finger.down) {
            const q = kit.reach(finger.x, finger.y, mesh.position)
            if (q) {
              if (finger.fresh || !hold) hold = { y: s.y - q.y * 115 }
              to = q.y * 115 + hold.y
            }
          } else hold = null
          const was = s.pos
          rules.tick(dt, { hold: !!write, move: stage.held('KeyW', 'ArrowUp') - stage.held('KeyS', 'ArrowDown'), to })
          speed = (s.pos - was) / max(dt, 1e-3) / 3.3
          pos = s.pos
          if (s.pos > was) draw(pos, () => rules.dark, () => s.y / 100)
          if (rules.done) {
            // The last strokes of the row, and then by themselves.
            draw(pos + 0.01, () => rules.dark, () => s.y / 100)
            alone = 0.001
            live = null
            next = fast
            work.drift = rules.drift.map((l) => Array.from(l, (v) => v ?? 0))
            kit.tell(lines.rest, 3.5)
          }
          // Words now and then.
          wait -= dt
          if (s.ink < 0.08 && wait < 3 && !s.dipping) {
            kit.tell(lines.dry, 3)
            wait = 12
          } else if (!said && s.pos > (own[1]?.from ?? 0) && wait < 0) {
            said = true
            kit.tell(s.miss > 0.35 ? lines.own : lines.violet, 4.5)
          }
        } else if (next < page.strokes.length || live) {
          alone += dt
          const all = page.length - first, q = clamp(alone / 9.5, 0, 1)
          // It gathers speed first.
          pos = first + (all * (q < 0.12 ? (q * q) / 0.24 : q - 0.06)) / 0.94
          draw(pos, (q2) => q2.ink, (q2) => pencil(q2.row, q2.turn) / 100)
          speed = 1
        } else {
          if (!finished && !shown) {
            shown = true
            kit.tell(lines.violet, 4.2)
          }
          finished += dt
        }
        if (dirty.length) {
          sheet.renew(stage.renderer, dirty)
          dirty = []
        }
        // ---- the vase turns, the hand follows
        const now = place(pos), line = page.lines[now.row]
        turn = finished ? turn + dt * 0.5 * min(1, finished) : near(turn, now.turn + TAU * now.row, alone ? 9 : 12, dt)
        mesh.rotation.y = phi - turn
        self.stand.plate.rotation.y = mesh.rotation.y
        const dipping = !alone && s.dipping > 0
        level = near(level, line.s, 3, dt)
        let quick = 60, target
        if (dipping) {
          const low = fade(s.dipping, 0.3, 0.55) * (1 - fade(s.dipping, 0.72, 0.9))
          target = tip.copy(self.stand.cup)
          target.y += 0.075 - 0.044 * low
          quick = 13
          lift = 1
        } else if (finished) {
          target = tip.copy(kit.at(spot, -0.1, -0.16, 0.08))
          quick = 5
        } else {
          let s2 = line.s - s.y / 100, a = 0
          if (alone) s2 = level + 0.002 * sin(alone * 40)
          else if (live) {
            const list = fine(live.q), [x, y] = list[min(list.length - 1, floor(live.part * list.length))]
            s2 = live.q.s - y - live.shift
            a = live.q.turn + x / max(0.008, side.at(clamp(s2, 0, side.long)).r) + TAU * live.q.row - turn
          }
          const on = (live || alone) && speed > 0.1
          lift = near(lift, on ? 0 : 1, on ? 30 : 9, dt)
          target = spotOn(s2, a, 0.0004 + 0.006 * lift)
        }
        pressed = near(pressed, lift < 0.3 ? 0.75 : 0, 20, dt)
        kit.pen.press(pressed)
        const thin = (1 - s.ink) ** 3
        kit.pen.hair.color.setRGB(0.03 + 0.3 * thin, 0.012 + 0.24 * thin, 0.1 + 0.3 * thin)
        // Where the wall leans back the hand comes more from above.
        const slope = side.at(line.s), tilt = 0.75 * atan2(abs(slope.dr), abs(slope.dy)) * (slope.y > 0.07 ? 1 : -0.4), c = cos(tilt), d = sin(tilt)
        const leant = (right, up, back) => kit.way(spot, -(back * c - up * d), -right, up * c + back * d)
        kit.body({
          seat: spot.seat, bow: 0.02, face: mesh.position, L: calm().L,
          R: { at: target, normal: leant(0.75, 0.5, 0.42), along: leant(-0.6, 0.25, -0.76), touch: touch.brush, elbow: [1, -0.5, -0.2], mix: { pen: 1 }, quick },
        }, dt)
        eyes(side.at(clamp(level, 0, side.long)), alone ? (finished ? 0.8 : 0.55) : 0, false, alone ? 0.9 : 1.6)
        sounds.brush(dipping ? 0 : speed, 1 - s.ink)
        kit.gauge(alone ? '' : 'Ink', s.ink)
        work.marks.letters = rules.mark
      },
      get done() {
        return finished > 3.4
      },
      end() {
        kit.gauge('')
        u.line.value = 0.55
        sheet.whole()
      },
    }
  }
}

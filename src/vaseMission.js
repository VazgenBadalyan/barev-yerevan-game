// "A vase of your own", from the lump to the glazed piece: nine steps one after the other,
// what is kept between them, and the card at the end. Nothing can be lost here; how good it
// gets is the only question.
import * as T from 'three'
import { vaseEvening } from './vaseEvening.js'
import { firing } from './vaseFiring.js'
import { shaping } from './vaseShaping.js'
import { writing } from './vaseWriting.js'
import { goalOnWheel, trimmed, worth } from './vaseCraft.js'
import { krunkOutline, textOf } from './vaseLetters.js'

const { abs, cos, asin, min, round, PI } = Math
const fingers = matchMedia('(pointer: coarse)').matches

export function vaseMission(kit, { scene, keep, done }) {
  const { stage, room } = kit
  let work = null, steps = null, parts = null, at = -1, step = null, going = false, carded = false, wasPhoto = false

  function fresh() {
    work = { scene, seed: 1 + Math.floor(Math.random() * 9000), marks: {}, data: null, evening: vaseEvening(kit, scene) }
    parts = { shape: shaping(kit, work), fire: firing(kit, work), write: writing(kit, work) }
    steps = [parts.shape.clay, parts.shape.centre, parts.shape.raise, parts.fire.dry, parts.fire.first, () => parts.write, parts.fire.glaze, parts.fire.second, parts.fire.reveal]
    at = -1
    step = null
    going = carded = wasPhoto = false
  }
  function enter(n) {
    step?.end?.()
    at = n
    step = steps[n]()
    step.start()
    // From here on it is finished: it counts even if the page is closed now.
    if (last()) count()
  }
  // A finished piece counts and stands on the shelf, also when you walk out before the
  // card is there. Once.
  function count() {
    const { marks, outline, text, seed, drift, coat = 1, runs = 0 } = work
    if (work.data) return
    const { stars } = (work.result = worth({ ...marks, fire: ((marks.fire1 ?? 1) + (marks.fire2 ?? 1)) / 2 }))
    work.data = { outline, text, seed, stars, drift, coat, runs }
    keep(work.data)
    stage.record('brutents', stars)
  }
  const last = () => at === steps.length - 1
  function clear() {
    unlook()
    if (!work) return
    if (step && last()) count()
    step?.end?.()
    step = null
    work.evening.free()
    for (const mesh of [work.vase, work.piece]) mesh?.removeFromParent()
    work.vase?.geometry.dispose()
    work.sheet?.free()
    parts.shape.free()
    room.wheel.turn(0)
    room.kiln.lid(0)
    room.kiln.heat(0)
    room.day(0.42)
    work = null
  }

  // ---- The card ----
  // A flat drawing of the player's own vase, taken from the sheet its letters are on.
  function drawing(canvas) {
    const g = canvas.getContext('2d'), { width: W, height: H } = canvas, { outline, sheet } = work, { side } = sheet, high = outline.at(-1)[1], k = min((H - 16) / high, (W - 12) / 2 / Math.max(...outline.map(([r]) => r)))
    const small = document.createElement('canvas'), pw = (small.width = 1024), ph = (small.height = round((1024 * sheet.canvas.height) / sheet.canvas.width)), q = small.getContext('2d', { willReadFrequently: true })
    q.drawImage(sheet.canvas, 0, 0, pw, ph)
    const from = q.getImageData(0, 0, pw, ph).data, image = g.createImageData(W, H), to = image.data
    const rows = Array.from({ length: 401 }, (_, i) => side.at((i / 400) * side.long))
    let j = 0
    for (let py = 0; py < H; py++) {
      const y = high - (py - (H - high * k) / 2) / k
      if (y < 0 || y > high) continue
      while (j < 400 && rows[j].y > y) j++
      const { r } = rows[j], v = min(ph - 1, round((j / 400) * ph))
      for (let px = 0; px < W; px++) {
        const x = (px + 0.5 - W / 2) / k
        if (abs(x) >= r) continue
        const a = asin(x / r), u = (((a + 0.9) / (2 * PI)) % 1 + 1) % 1, n = (v * pw + min(pw - 1, round(u * pw))) * 4, o = (py * W + px) * 4
        const there = from[n + 1] / 255, dark = there > 0.02 ? min(1, from[n] / from[n + 1]) : 0, light = 0.8 + 0.2 * cos(a - 0.45)
        const ink = [70 - 62 * dark, 120 - 96 * dark, 205 - 112 * dark], paper = [243, 237, 224]
        for (let c = 0; c < 3; c++) to[o + c] = (paper[c] + (ink[c] - paper[c]) * min(1, there * 1.15)) * light
        to[o + 3] = 255 * min(1, (r - abs(x)) * k)
      }
    }
    g.putImageData(image, 0, 0)
  }
  // In the picture there are no buttons. A drag still turns the vase, a tap goes back to
  // the card: a phone has no Escape key.
  let looking = null
  function look() {
    unlook()
    stage.photo(true)
    const { finger } = kit, stop = new AbortController(), o = { signal: stop.signal }
    let from = null
    addEventListener('pointerdown', (e) => (from = { x: e.clientX, y: e.clientY, t: performance.now(), far: 0 }), o)
    addEventListener('pointermove', (e) => {
      if (!from) return
      const dx = e.clientX - from.x, dy = e.clientY - from.y
      Object.assign(from, { x: e.clientX, y: e.clientY, far: from.far + abs(dx) + abs(dy) })
      finger.down = from.far > 8
      finger.dx += dx
      finger.dy += dy
    }, o)
    const up = () => {
      if (!from) return
      const tapped = from.far < 12 && performance.now() - from.t < 500
      from = null
      finger.down = false
      if (tapped) stage.photo(false)
    }
    addEventListener('pointerup', up, o)
    addEventListener('pointercancel', up, o)
    looking = () => {
      finger.down = false
      stop.abort()
    }
  }
  function unlook() {
    looking?.()
    looking = null
  }
  function card() {
    if (!carded) stage.chime?.()
    carded = true
    count()
    const { result } = work, text = textOf(work.text), row = (name, value, all) => `<li><span>${name}</span><i style="--k:${(value / all).toFixed(3)}"></i><b>${value} / ${all}</b></li>`
    const sheet = stage.card(`<article class="atlas vaseCard"><canvas width="300" height="300"></canvas><div>
      <small>ԲՐՈՒՏԵՆՑ &nbsp; / &nbsp; ԵՐԵՎԱՆ</small><h1>A vase of your own</h1>
      <div class="stars" aria-label="${result.stars} / 3">${'★'.repeat(result.stars)}${'☆'.repeat(3 - result.stars)}</div>
      <p><span lang="hy">${text.hy}</span> · <span>${text.name}</span></p>
      <ul>${row('Shape', result.shape, 40)}${row('Letters', result.letters, 40)}${row('Care', result.care, 20)}</ul></div>
      <div class="actions"><button class="primary" data-key="Picture">Take a picture</button><button data-key="Again">Make another one</button><button data-key="Stay">Look round the workshop</button><button data-key="Leave">Go out</button></div></article>`, (k) => {
      if (k === 'Picture' || k === 'KeyP') {
        stage.closeCard()
        look()
      } else if (k === 'Again') {
        stage.closeCard()
        stage.fade(() => {
          clear()
          fresh()
          enter(0)
        })
      } else if (['Stay', 'Escape', 'KeyE', 'Enter'].includes(k)) {
        stage.closeCard()
        stage.fade(() => self.stop())
      }
    })
    drawing(sheet.querySelector('canvas'))
  }

  const self = {
    get active() {
      return !!step
    },
    frozen: true,
    poses: true,
    // n: only for trying one step; what comes before it is made up then.
    begin(n = 0) {
      clear()
      if (stage.ui.classList.contains('photo')) stage.photo(false)
      stage.begun?.('brutents')
      fresh()
      kit.clothes.on(true)
      kit.open(true)
      if (n > 2) {
        const c = work.craft
        c.go('round')
        c.s.high = 14.9
        for (let i = 0; i < c.r.length; i++) c.r[i] = goalOnWheel(i / (c.r.length - 1))
        work.outline = n > 3 ? krunkOutline : trimmed(c.outline())
        work.bump = Float32Array.from(c.bump, () => 0.2)
        work.marks = { knead: 1, centre: 0.9, shape: 0.95, letters: 0.8, glaze: 1 }
      }
      if (n > 5) {
        work.text = 'krunk'
        parts.write.ready('krunk')
      }
      enter(n)
    },
    // Back to walking, wherever the last step was.
    stop() {
      if (!work) return
      clear()
      kit.open(false)
      kit.pose.rest()
      kit.pen.group.visible = false
      kit.clothes.slip.value = 0
      stage.camera.near = 0.08
      done()
    },
    leave() {
      if (stage.open) return
      if (last()) return card()
      stage.card('<article class="atlas vaseCard small"><h1>Leave the clay?</h1><p>This piece will not be finished.</p><div class="actions"><button class="primary" data-key="On">Go on</button><button data-key="Stop">Leave it</button></div></article>', (k) => {
        if (k === 'Stop') {
          stage.closeCard()
          stage.fade(() => self.stop())
        } else if (['On', 'Escape', 'KeyE', 'Enter'].includes(k)) stage.closeCard()
      })
    },
    press: (k) => step?.press?.(k),
    // The hands take the whole screen of a phone, the button for a break as well.
    hints: () => [...(step?.hints() ?? []), ...(step && fingers ? [['Escape', '✕', 'Leave']] : [])],
    // At the end nothing stands before the vase.
    task: () => step && !last() && {
      title: 'A vase of your own', goal: step.goal(), value: step.value?.() || '', share: step.share?.() ?? 0, step: step.n, steps: 9, low: step.low?.(),
    },
    tick(dt) {
      if (!step) return
      const photo = stage.ui.classList.contains('photo')
      // While the question is asked, everything waits.
      if (stage.open && !last()) return kit.settle()
      step.tick(dt)
      if (last()) {
        // After the picture the card is there again.
        if (wasPhoto && !photo) unlook()
        if ((wasPhoto && !photo && carded) || (step.done && !carded)) card()
        wasPhoto = photo
      } else if (step.done && !going) {
        going = true
        // From the second step to the third nothing changes its place.
        if (at === 1) {
          going = false
          enter(2)
        } else stage.fade(() => {
          going = false
          enter(at + 1)
        }, 0.35)
      }
      kit.settle()
    },
    view(camera, dt) {
      stage.player.obj.visible = true
      kit.view(camera, dt)
      kit.words(dt, camera)
      return true
    },
    free: clear,
    get step() {
      return step
    },
    get work() {
      return work
    },
  }
  return self
}

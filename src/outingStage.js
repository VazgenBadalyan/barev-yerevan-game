// You, on foot, in a place of its own: the metro, the lake, the workshop. The walking, the
// camera behind you, the card of a mission, words over somebody's head and the buttons are
// the same everywhere. What there is to see and to do comes from the place.
import * as T from 'three'
import { camera as cityCamera, clamp, damp, finish, models, phone, renderer, scene as city } from './engine.js'
import { delta } from './actors.js'
import { sights } from './air.js'
import { free, quietly } from './aragatsFree.js'
import { mountainHud } from './aragatsHud.js'
import { hints, icon, key as keyCap, marker } from './hud.js'
import { stepAside } from './outingPeople.js'
import { pull, push, thud } from './jumpPose.js'
import { prepare } from './prepare.js'
import { chime, impact, soundscape } from './sound.js'

const { PI, hypot, sin, cos, exp, max, min, abs, atan2 } = Math

// What a place gives (all but scene, plan and start may be left out):
//   scene, plan          the picture, and what carries and stops you (outingPlan.js)
//   start                { x, y, z, yaw }
//   lens                 { back, up, side, fov, near } of the camera behind you, may change
//   update(dt, t)        once a picture, before it is drawn
//   offers(p)            [{ text, press, d }] what E does here, the nearest (smallest d) counts
//   job                  { active, frozen, view(camera, dt), press(key), keyUp, hints(), turn(dx, dy), task(), goal, leave() }
//   where()              [Armenian name, English name, small line]
//   goal()               { x, y, z } for the golden marker
//   radar(canvas)        draws the round map, otherwise there is none
//   solid(x, z, y, r, visit)  what moves and stops you, such as people
//   blocked(x, y, z)     more for the camera to stay out of
//   ride(p)              what carries you along: [dx, dy, dz] metres a second
//   corners              how strongly corners darken on a computer, 1 as in the city
//   steps                sound of the floor: 'stone', 'snow', 'wood'
//   key(code)            true when the place has used the key itself
//   gone()               you are leaving
export function outingStage({ id, title, small = '', player, held: steer, input, clear, menu, loading, leave, go, again, trouble, record, begun, money, toast }) {
  const held = (...codes) => +steer(...codes)
  const ui = document.createElement('section')
  ui.id = 'outing'
  ui.className = id
  ui.hidden = true
  ui.setAttribute('aria-label', title)
  ui.innerHTML = `
    <article class="task" hidden><div><small></small><strong></strong><div class="goal"></div><i></i></div><b></b></article>
    <p class="note" role="status"></p>
    <div class="crowdReply" hidden><b></b><span></span></div>
    <div class="layer"></div>
    <footer></footer>
    <div class="veil"></div>
    <div class="sheet" hidden></div>`
  document.body.append(ui)
  const $ = (s) => ui.querySelector(s)
  const el = (name) => document.getElementById(name)
  const hud = el('hud'), promptBox = el('prompt'), placeName = el('place'), areaName = el('area'), mini = el('mini'), pin = el('markerIcon'), pinBefore = pin.innerHTML
  const buttons = mountainHud(hints)
  const camera = new T.PerspectiveCamera(56, 1, 0.08, 9000)
  const p = player.pos, velocity = new T.Vector3(), aim = new T.Vector3(NaN), eye = new T.Vector3()
  let place = null, state = '', home = null, yaw = 0, pitch = 0, t = 0, wave = 0, air = 0, jump = 0, footSpeed = 0, rise = 0, tilt = 0, rear = 0, shake = 0
  let keys = '', noteTime = 0, veil = 0, after = null, panelKeys = null, panelGone = null, picture = false, named = '', tasked = '', compiling = null

  const job = () => (place?.job?.active ? place.job : null)
  const frozen = () => !!job()?.frozen
  const open = () => !$('.sheet').hidden

  function say(text, seconds = 4) {
    noteTime = seconds
    $('.note').textContent = text
  }
  const screen = () => (hud.hidden = ui.classList.contains('waiting') || picture)
  function photo(on) {
    picture = on
    ui.classList.toggle('photo', on)
    screen()
  }
  // Puts you somewhere, looking along yaw (0 is north, PI / 2 east).
  function put(x, z, turn = yaw, y = p.y) {
    const floor = place?.plan.height(x, z, y + 0.1) ?? y
    p.set(x, floor === -Infinity ? y : floor, z)
    yaw = turn
    pitch = -0.04
    velocity.set(0, 0, 0)
    jump = air = 0
    player.group.rotation.y = PI - yaw
    aim.set(NaN, 0, 0)
    tilt = 0
  }
  // Black for a moment. The work is done while nobody can see it.
  // false: it is black already, for something else.
  function fade(work, seconds = 0.35) {
    if (after) return false
    after = { work, for: seconds, done: false }
    veil = seconds
    return true
  }

  // Words over somebody's head. who: { pos, eyes } or a person of outingPeople.js.
  const bubble = $('.crowdReply'), over = new T.Vector3()
  let speaker = null, speaking = 0, kept = null
  // A narrow screen has the task above and the words close to it. kept: how far down the
  // words have to end there, and how far to the right the task reaches.
  function room() {
    const { right, bottom } = $('.task').getBoundingClientRect()
    return { right, low: bottom ? bottom + bubble.offsetHeight + 10 : 0 }
  }
  function speak(who, [hy, en], seconds = 4) {
    speaker = who
    speaking = seconds
    who.talk = seconds - 0.4
    bubble.firstChild.textContent = hy
    bubble.firstChild.hidden = !hy
    bubble.lastChild.textContent = en
    kept = null
  }
  function caption(dt) {
    if (!speaker) return
    const { pos, eyes } = speaker.body ?? speaker
    over.set(pos.x, pos.y + (speaker.pose === 'sit' ? eyes - 0.3 : eyes) + 0.34, pos.z)
    const far = hypot(over.x - camera.position.x, over.z - camera.position.z)
    over.project(camera)
    if ((speaking -= dt) <= 0 || far > 16) {
      speaker = null
      return (bubble.hidden = true)
    }
    bubble.hidden = over.z >= 1
    const half = min(124, innerWidth * 0.44)
    const x = clamp(innerWidth * 0.5 * (1 + over.x), half, innerWidth - half)
    if (!bubble.hidden) kept ??= room()
    const y = max(130, kept && x - half < kept.right ? kept.low : 0, innerHeight * 0.5 * (1 - over.y))
    bubble.style.transform = `translate3d(${Math.round(x)}px,${Math.round(y)}px,0) translate(-50%,-100%)`
    bubble.style.opacity = min(1, speaking * 5)
  }

  // A page in the middle, such as the result of a mission.
  function card(html, onKey = null, gone = null) {
    input().reset()
    // In a photo everything is hidden, a page as well.
    if (picture) photo(false)
    $('.sheet').innerHTML = html
    $('.sheet').hidden = false
    ;[panelKeys, panelGone] = [onKey, gone]
    return $('.sheet')
  }
  function closeCard() {
    if (!open()) return
    $('.sheet').hidden = true
    $('.sheet').innerHTML = ''
    const gone = panelGone
    panelKeys = panelGone = null
    gone?.()
  }

  function offer() {
    if (air || frozen()) return null
    let best = null
    for (const q of place.offers?.(p) ?? []) if (q && (!best || (q.d ?? 0) < (best.d ?? 0))) best = q
    return best
  }
  function press(k) {
    if (state === 'loading') return k === 'Escape' && leave()
    // A button chosen with the Tab key is what Enter means.
    const chosen = k === 'Enter' && open() && document.activeElement?.closest?.('#outing .sheet button')
    if (chosen) return chosen.click()
    if (panelKeys) return panelKeys(k)
    if (open()) return ['Escape', 'KeyE', 'Enter'].includes(k) ? closeCard() : undefined
    if (k === 'KeyP') return photo(!picture)
    if (picture && k === 'Escape') return photo(false)
    if (after) return
    if (place.key?.(k)) return
    if (k === 'Escape' && frozen() && job().leave) return job().leave()
    // The way to travel on from here is the way back, which the pause menu offers.
    if (k === 'Escape' || k === 'KeyM') return menu('pause')
    if (k === 'KeyJ') return menu('missions')
    if (frozen()) return job().press?.(k)
    if (k === 'KeyE') return offer()?.press()
    if (k === 'KeyF') {
      wave = 2.85
      place.greet?.(p)
    }
    if (k === 'Space' && air <= 0 && place.jumps !== false) {
      jump = push
      air = 0.015
    }
  }
  // While one thumb is on the stick, a tap of the other one makes no click in any browser.
  ui.addEventListener('pointerup', (e) => {
    if (e.isPrimary || e.pointerType !== 'touch') return
    const b = e.target.closest?.('button')
    if (!b || b.dataset.hold) return
    const r = b.getBoundingClientRect()
    if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) b.click()
  })
  ui.onclick = (e) => {
    const b = e.target.closest('button')
    if (!b?.dataset.key) return
    if (b.dataset.key === 'Leave') return leave()
    press(b.dataset.key)
    b.blur()
  }
  function turn(dx, dy) {
    if (!place || open()) return
    if (job()?.turn) return job().turn(dx, dy)
    yaw += dx
    pitch = clamp(pitch + dy, -0.95, 0.85)
  }

  function walk(dt, u, v, run) {
    const { plan } = place, speed = run ? place.run ?? 6.2 : place.pace ?? 2.9, l = max(1, hypot(u, v))
    const x = ((sin(yaw) * v + cos(yaw) * u) * speed) / l, z = ((sin(yaw) * u - cos(yaw) * v) * speed) / l
    const slip = air ? 2.35 : place.slip ?? (u || v ? 10 : 15)
    velocity.x = damp(velocity.x, x, slip, dt)
    velocity.z = damp(velocity.z, z, slip, dt)
    if (hypot(x, z) > 0.2) player.group.rotation.y += delta(player.group.rotation.y, atan2(x, z)) * (1 - exp(-dt * 13))
    if (air || (run && (u || v))) wave = 0
    const moved = plan.walk(p, velocity.x * dt, velocity.z * dt)
    // People step into your way, not you into them.
    place.solid?.(p.x, p.z, p.y, 0.28, (nx, nz, deep) => plan.walk(p, nx * deep, nz * deep))
    // An escalator, or a train that starts.
    const under = plan.under(p.x, p.z, p.y), carried = place.ride?.(p) ?? under?.floor.carry
    if (carried && !air) plan.walk(p, carried[0] * dt, carried[2] * dt)
    const now = plan.under(p.x, p.z, p.y), floor = now?.y ?? p.y
    if (!air && p.y - floor > 0.5) air = p.y - floor
    if (air > 0) {
      p.y = max(floor, p.y + jump * dt - (pull / 2) * dt * dt)
      jump -= pull * dt
      air = p.y - floor
      if (!air && jump < -thud) impact()
    }
    if (air <= 0) {
      p.y = damp(p.y, floor, 24, dt)
      if (abs(p.y - floor) < 0.002) p.y = floor
      jump = 0
    }
    const pace = moved / dt
    const before = plan.height(p.x - velocity.x * 0.08, p.z - velocity.z * 0.08, p.y + 0.3)
    rise = pace > 0.3 && now && now.floor.y1 !== undefined ? (floor - before) / (hypot(velocity.x, velocity.z) * 0.08 || 1) : 0
    if (!isFinite(rise)) rise = 0
    footSpeed = pace
    soundscape(dt, moved > 0.001 ? pace : 0, false, place.hum ?? 0, !air, place.steps !== 'snow')
    wave -= dt
    player.obj.position.y = 0.007
    player.move(dt, footSpeed, min(1, air * 2), wave > 0, abs(rise) > 0.3 ? 0.3 : 0)
  }
  function look(dt) {
    const lens = { back: 3.3, up: 1.72, side: 0.5, fov: 58, ...place.lens }
    rear = damp(rear, held('KeyQ') ? 1 : 0, 11, dt)
    if (rear < 0.001) rear = 0
    const heading = yaw + PI * rear, tip = pitch * (1 - rear), blocked = (x, y, z) => place.plan.blocked(x, y, z) || place.blocked?.(x, y, z)
    eye.set(p.x, p.y + lens.up, p.z)
    if (Number.isNaN(aim.x)) aim.copy(eye)
    aim.x = eye.x
    aim.z = eye.z
    aim.y = damp(aim.y, eye.y, 14, dt)
    const c = cos(tip), dx = sin(heading) * c, dy = sin(tip), dz = -cos(heading) * c
    let shoulder = lens.side * (1 - rear * 0.57)
    while (abs(shoulder) > 0.04 && [0, 0.2, 0.4].some((k) => blocked(aim.x + cos(heading) * shoulder * 1.4 - dx * k, aim.y - dy * k, aim.z + sin(heading) * shoulder * 1.4 - dz * k))) shoulder *= 0.7
    const ax = aim.x + cos(heading) * shoulder, az = aim.z + sin(heading) * shoulder
    let d = lens.back
    for (let k = 0.2; k <= lens.back; k += 0.12) {
      const y = aim.y - dy * k
      if (blocked(ax - dx * k, y, az - dz * k) || place.plan.height(ax - dx * k, az - dz * k, y - 0.2) > y - 0.14) {
        d = max(0.25, k - 0.2)
        break
      }
    }
    tilt = d < tilt ? d : damp(tilt || d, d, 3.6, dt)
    shake = damp(shake, 0, 12, dt)
    camera.position.set(ax - dx * tilt, aim.y - dy * tilt, az - dz * tilt)
    camera.rotation.set(tip - 0.04 - rear * 0.05, -heading, 0, 'YXZ')
    if (shake > 0.002) camera.position.y += shake * (Math.random() - 0.5)
    player.obj.visible = tilt > 0.75
    camera.fov = damp(camera.fov, lens.fov, 5, dt)
    if (lens.near) camera.near = lens.near
    camera.updateProjectionMatrix()
  }

  function controls() {
    const still = frozen()
    buttons.show({ inside: true, still })
    const next = still ? null : offer(), act = next?.text ?? ''
    if (promptBox.dataset.text !== act) {
      promptBox.dataset.text = act
      promptBox.dataset.code = 'KeyE'
      promptBox.innerHTML = act ? keyCap('E', act) : ''
    }
    // A mission that has your hands brings buttons of its own.
    const list = (still && job().hints?.()) || place.hints?.() || []
    const html = list.map(([code, k, text]) => (code ? `<button data-key="${code}"><b>${k}</b>${text}</button>` : `<span class="keys"><b>${k}</b>${text}</span>`)).join('')
    if (html !== keys) $('footer').innerHTML = keys = html
  }
  function task() {
    const q = place.job?.task?.() ?? place.task?.(), box = $('.task'), text = q ? [q.title, q.goal, q.value, q.note, q.step, q.low].join('|') : ''
    if (q) box.style.setProperty('--share', clamp(q.share ?? 0, 0, 1))
    if (text === tasked) return
    const stepped = q?.step && box.dataset.step !== String(q.step)
    tasked = text
    box.hidden = !q
    if (!q) return
    box.dataset.step = q.step ?? ''
    box.querySelector('small').textContent = (q.small ?? small) + (q.step ? ` · Step ${q.step} of ${q.steps}` : '')
    box.querySelector('strong').textContent = q.title
    box.querySelector('.goal').textContent = q.goal + (q.note ? ' · ' + q.note : '')
    box.querySelector('i').hidden = q.share === undefined
    box.lastChild.textContent = q.value ?? ''
    box.classList.toggle('low', !!q.low)
    ui.style.setProperty('--below', box.offsetTop + box.offsetHeight + 10 + 'px')
    box.classList.remove('fresh')
    if (stepped) requestAnimationFrame(() => box.classList.add('fresh'))
  }
  const sign = new T.Vector3()
  function guide() {
    const q = frozen() || open() ? null : place.job?.goal ?? place.goal?.()
    if (!q) return marker(p, null)
    marker(p, sign.set(q.x, q.y ?? p.y, q.z), yaw + PI * rear, camera)
  }
  function show(dt) {
    camera.aspect = cityCamera.aspect
    // A camera of the place's own: true, or 'behind' when it follows somebody as well.
    const own = job()?.view?.(camera, dt)
    if (own) {
      camera.updateProjectionMatrix()
      aim.set(NaN, 0, 0)
      tilt = 0
    } else look(dt)
    camera.updateMatrixWorld()
    stepAside(own && own !== 'behind' ? null : camera.position)
    task()
    caption(dt)
    const [hy, en, line = ''] = place.where?.() ?? [small, title, '']
    if (named !== en + line) {
      named = en + line
      placeName.textContent = en
      placeName.classList.toggle('long', en.length > 15)
      areaName.textContent = (line ? line + '   •   ' : '') + hy.toUpperCase()
    }
    controls()
    guide()
    place.radar?.(mini, { p, yaw: yaw + PI * rear })
    $('.veil').style.opacity = veilNow()
    // The city leaves out what is far from you there. These places are not in the city.
    sights.inCity = false
    renderer.render(place.scene, camera)
    place.drawn?.()
  }
  const veilNow = () => (!after ? 0 : after.done ? max(0, veil / after.for) : 1 - max(0, veil / after.for))
  function tick(dt) {
    if (state !== 'here') return
    t += dt
    if (noteTime > 0 && (noteTime -= dt) <= 0) $('.note').textContent = ''
    if (after && (veil -= dt) <= 0) {
      if (after.done) after = null
      else {
        // One picture is entirely black, and in that one the work is done.
        $('.veil').style.opacity = 1
        after.work()
        if (state !== 'here') return
        after.done = true
        veil = after.for
      }
    }
    const still = frozen() || open() || (after && !after.done)
    if (!still) {
      const u = clamp(held('KeyD') - held('KeyA'), -1, 1), v = clamp(held('KeyW') - held('KeyS'), -1, 1)
      const spin = held('ArrowRight') - held('ArrowLeft'), nod = held('ArrowUp') - held('ArrowDown')
      if (spin || nod) turn(spin * dt * 2.18, nod * dt)
      walk(dt, u, v, !!held('ShiftLeft', 'ShiftRight'))
    } else {
      velocity.set(0, 0, 0)
      // A mission that has your hands moves the body too.
      if (!job()?.poses) player.move(dt, 0)
    }
    place.update?.(dt, t)
    if (state === 'here') show(dt)
  }

  // What the city goes on using, whatever a place has borrowed of it.
  const cityScenes = () => [city, ...Object.values(models).map((q) => q?.scene).filter(Boolean)]
  function letGo() {
    const last = place
    place = null
    if (!last) return
    last.dispose?.()
    free([last.scene, ...(last.scenes ?? [])], cityScenes())
  }

  const self = {
    id, ui, layer: $('.layer'), camera, p, player, phone, renderer, velocity, held, input,
    say, speak, card, closeCard, fade, put, chime, record, begun, money, toast, leave, go, trouble, photo,
    // What has to be tidied up when a place is left before it was finished, and the scene
    // that is being built: its shapes and pictures go as well.
    undo: [], building: null,
    find: $,
    get yaw() {
      return yaw
    },
    set yaw(value) {
      yaw = value
    },
    get pitch() {
      return pitch
    },
    set pitch(value) {
      pitch = value
    },
    get time() {
      return t
    },
    get speed() {
      return footSpeed
    },
    get place() {
      return place
    },
    get open() {
      return open()
    },
    jolt: (strength) => (shake = max(shake, strength)),
    // The place is built: builds is (stage, step) => place. step(share) moves the bar and
    // stops everything when you have turned back meanwhile.
    async begin(build, how) {
      state = 'loading'
      home = { parent: player.group.parent, at: p.clone(), turn: player.group.rotation.y, visible: player.group.visible }
      ui.hidden = false
      ui.classList.add('waiting')
      screen()
      const step = async (share) => {
        loading.at(share)
        // The page gets a moment to draw its bar.
        await new Promise((ok) => setTimeout(ok, phone ? 40 : 0))
        if (state !== 'loading') throw new Error('Turned back')
      }
      sights.inCity = false
      try {
        place = await build(self, how, step)
      } catch (error) {
        for (const tidy of self.undo.splice(0).reverse()) await quietly(Promise.resolve().then(tidy))
        if (self.building) free([self.building], cityScenes())
        throw error
      } finally {
        self.building = null
      }
      if (state !== 'loading') {
        place.gone?.()
        letGo()
      }
      await step(0.9)
      place.scene.add(player.group)
      player.group.visible = true
      camera.aspect = cityCamera.aspect
      camera.updateProjectionMatrix()
      if (!renderer.getContext().isContextLost()) await (compiling = prepare(renderer, place.scene, camera, null, (share) => loading.at(0.9 + 0.1 * share)))
      if (state !== 'loading') throw new Error('Turned back')
      const { x, z, y = 0, yaw: turn = 0 } = place.start
      put(x, z, turn, y)
      state = 'here'
      if (!phone) renderer.domElement.addEventListener('webglcontextrestored', again)
      if (finish) finish.corners = place.corners ?? 1
      pin.innerHTML = icon('flag')
      hud.classList.toggle('noRadar', !place.radar)
      hud.classList.add('outing')
      ui.classList.remove('waiting')
      screen()
      clear()
      place.begin?.()
      // The first picture is drawn under the page, and then the page goes.
      place.update?.(0.016, 0)
      show(0.016)
    },
    press, turn, tick,
    close() {
      if (!state) return
      state = ''
      renderer.domElement.removeEventListener('webglcontextrestored', again)
      if (finish) finish.corners = 1
      after = null
      closeCard()
      place?.gone?.()
      buttons.hide()
      hud.classList.remove('noRadar', 'outing')
      player.obj.visible = true
      player.obj.position.y = 0
      promptBox.innerHTML = promptBox.dataset.text = ''
      pin.innerHTML = pinBefore
      marker(p, null)
      placeName.classList.remove('long')
      placeName.textContent = ''
      ui.hidden = true
      hud.hidden = false
      home.parent.add(player.group)
      p.copy(home.at)
      player.group.rotation.y = home.turn
      player.group.visible = home.visible
      clear()
    },
    async dispose() {
      ui.remove()
      await compiling?.catch(() => {})
      letGo()
    },
    get here() {
      return state === 'here'
    },
    get active() {
      return !!state
    },
    get bare() {
      return picture
    },
    get home() {
      return state ? home.at : null
    },
    get state() {
      return state && { phase: state, position: p.toArray(), yaw, pitch, ...place?.state, info: { ...renderer.info.render } }
    },
  }
  return self
}

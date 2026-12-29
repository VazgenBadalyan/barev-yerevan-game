// What all chapters of the wedding day share: the cards, the talk, the answers, an arrow to
// where to go, and people who stand, walk, look at somebody and say something.
import './weddingDay.css'
import * as T from 'three'
import { camera, clamp, damp, scene, std, V } from '../engine.js'
import { english } from '../words.js'
import { blob } from '../actors.js'
import { resident } from '../residents.js'
import { painted } from '../painted.js'
import { ground } from '../terrain.js'
import { winter } from '../season.js'

const names = { KeyE: 'E', KeyF: 'F', KeyR: 'R', Escape: 'Esc', Digit1: '1', Digit2: '2', Digit3: '3', Digit4: '4', Digit5: '5', Space: 'Space' }
export const button = (k, label) => `<button type="button" data-k="${k}"><kbd>${names[k] ?? ''}</kbd><span>${label}</span></button>`
export const clock = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
export const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
export const label = (el, s) => { if (english(el) !== s) el.textContent = s }

export function screen(press) {
  const root = document.createElement('div')
  root.id = 'weddingDay'
  root.hidden = true
  root.innerHTML = `
    <aside><small></small><h2></h2><div class="bars"></div><div class="facts"></div></aside>
    <div class="where" hidden><i></i><span></span></div>
    <div class="talk" role="status" hidden><b></b><span></span></div>
    <div class="extra" hidden></div>
    <section class="ask" hidden><p><b></b><span></span></p><div></div></section>
    <div class="keys">${button('Escape', 'Pause')}</div>
    <button type="button" class="act" data-k="KeyE" hidden><kbd>E</kbd><span></span></button>
    <article></article>`
  document.getElementById('hud').append(root)
  const q = (s) => root.querySelector(s), spot = V()
  let said = 0, options = null, bars = [], frame = '', notes = ''
  root.onclick = (e) => {
    const b = e.target.closest('[data-k]')
    if (b && !b.disabled && !b.classList.contains('act')) press(b.dataset.k)
  }
  // The horn answers at the touch, not when the finger leaves it.
  root.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.act')) (e.preventDefault(), press('KeyE'))
  })
  const ui = {
    root, q,
    get asking() { return !!options },
    show(on) {
      root.hidden = !on
      document.body.classList.toggle('weddingDay', on)
      if (!on) ui.clear()
    },
    clear() {
      ui.ask(null)
      ui.talk('')
      ui.where(null)
      ui.act()
      q('.extra').hidden = true
      q('.extra').replaceChildren()
      q('.bars').replaceChildren()
      bars = []
      ui.facts('')
    },
    // Playing: no card, everything else visible.
    playing(on) {
      root.classList.toggle('running', on)
    },
    // One big button for the chapters behind a wheel.
    act(text = '') {
      q('.act').hidden = !text
      label(q('.act span'), text)
    },
    head(small, title) {
      label(q('aside small'), small)
      label(q('aside h2'), title)
    },
    // One line, or a list of what is known so far: a text, or [who, what] each.
    facts(text) {
      const el = q('.facts'), key = Array.isArray(text) ? text.join('|') : null
      if (key === null) {
        if (notes !== '') (el.replaceChildren(), (notes = ''))
        return label(el, text)
      }
      if (key === notes) return
      notes = key
      el.replaceChildren(...text.map((line) => {
        const row = document.createElement('p')
        for (const [i, words] of [line].flat().entries()) {
          const o = document.createElement(i || !Array.isArray(line) ? 'span' : 'b')
          o.textContent = words
          row.append(o)
        }
        return row
      }))
    },
    // Named bars, 0 to 1. bad: a full one is no good news.
    bars(list) {
      if (bars.length !== list.length) {
        q('.bars').innerHTML = list.map(() => '<div class="bar"><span></span><u><b></b></u></div>').join('')
        bars = [...q('.bars').children]
      }
      for (const [i, { name = '', value, bad = false, out = false }] of list.entries()) {
        const el = bars[i]
        label(el.firstChild, name)
        el.querySelector('b').style.transform = `scaleX(${clamp(value, 0, 1).toFixed(3)})`
        el.classList.toggle('bad', bad)
        el.classList.toggle('hot', bad && value > 0.7)
        el.classList.toggle('out', out)
        el.classList.toggle('bare', !name)
      }
    },
    talk(who, text = '', seconds = 3.6) {
      const el = q('.talk')
      said = who ? seconds : 0
      el.hidden = !who
      if (!who) return
      label(el.querySelector('b'), who)
      label(el.querySelector('span'), text)
    },
    get talking() { return said > 0 },
    // A line with up to five answers. Number keys, a click, or E for the first one.
    ask(line, list = [], choose) {
      const el = q('.ask')
      options = line ? { list, choose } : null
      el.hidden = !line
      root.classList.toggle('asking', !!line)
      if (!line) return
      label(el.querySelector('b'), line.who ?? '')
      label(el.querySelector('p span'), line.text)
      el.querySelector('div').innerHTML = list.map((o, i) => button('Digit' + (i + 1), '')).join('')
      for (const [i, b] of [...el.querySelectorAll('button')].entries()) {
        b.querySelector('span').textContent = list[i].label ?? list[i]
        if (list[i].note) {
          const n = document.createElement('small')
          n.textContent = list[i].note
          b.append(n)
        }
      }
    },
    answer(k) {
      if (!options) return false
      const i = /^Digit[1-9]$/.test(k) ? +k.at(-1) - 1 : options.list.length === 1 && (k === 'KeyE' || k === 'Enter' || k === 'Space') ? 0 : -1
      if (i < 0 || i >= options.list.length) return false
      const { choose } = options
      ui.ask(null)
      choose(i)
      return true
    },
    card(small, title, words, buttons, kind = '') {
      const el = q('article')
      el.className = kind
      el.innerHTML = '<small></small><h2></h2><p></p><footer>' + buttons.map(([k, l]) => button(k, l)).join('') + '</footer>'
      el.querySelector('small').textContent = small
      el.querySelector('h2').textContent = title
      el.querySelector('p').textContent = words
      return el
    },
    // An arrow over a place in the city, or at the edge of the picture on its side.
    where(at, height = 1, text = '') {
      const w = q('.where')
      w.hidden = !at
      if (!at) return
      spot.set(at.x, (at.y ?? 0) + height, at.z).project(camera)
      const behind = spot.z > 1
      let x = behind ? -spot.x : spot.x, y = behind ? -1 : spot.y
      const out = behind || Math.abs(x) > 0.9 || Math.abs(y) > 0.75
      if (out) (x = clamp(x * (behind ? 9 : 1), -0.9, 0.9)), (y = clamp(y, -0.5, 0.55))
      const place = `${((x + 1) * 50).toFixed(1)}%,${((1 - y) * 50).toFixed(1)}%`
      if (place !== frame) {
        frame = place
        w.style.left = ((x + 1) * 50).toFixed(1) + '%'
        w.style.top = ((1 - y) * 50).toFixed(1) + '%'
        w.firstChild.style.transform = out ? `rotate(${x > 0.85 ? -90 : x < -0.85 ? 90 : 0}deg)` : ''
      }
      label(w.lastChild, text)
    },
    tick(dt) {
      if (said > 0 && (said -= dt) <= 0) q('.talk').hidden = true
    },
  }
  return ui
}

// ---------------------------------------------------------------- the people
// style: one of the ten figures, tile and serial: face and clothes.
export const cast = {
  narek: { style: 3, tile: 14, serial: 1 },
  vahan: { style: 4, tile: 13, serial: 0 },
  tatik: { style: 7, tile: 7, serial: 0 },
  gagik: { style: 8, tile: 13, serial: 3 },
  hrach: { style: 1, tile: 10, serial: 2 },
  garnik: { style: 8, tile: 11, serial: 2 },
  rafik: { style: 4, tile: 12, serial: 1 },
  valod: { style: 6, tile: 9, serial: 3 },
  ani: { style: 5, tile: 2, serial: 1, shirt: 0xffffff },
}
export function person({ style, tile, serial, shirt }) {
  const body = resident(0, blob, style, { tile, serial, parent: scene, shirt }, true)
  body.group.visible = false
  let path = null, pace = 1.3, then = null, pose = null, looks = null, chat = 0
  const own = {
    body, pos: body.pos,
    get walking() { return !!path?.length },
    put(x, z, yaw = 0, y = ground(x, z)) {
      body.pos.set(x, y, z)
      body.group.rotation.set(0, yaw, 0)
      body.group.visible = true
      path = then = null
      return own
    },
    hide() {
      body.group.visible = false
      path = then = null
    },
    look(at) { looks = at },
    pose(use) { pose = use },
    talks(seconds) { chat = seconds },
    go(points, speed = 1.3, done) {
      path = points.map((q) => ({ ...q }))
      pace = speed
      then = done
    },
    near: (p) => Math.hypot(p.x - body.pos.x, p.z - body.pos.z),
    tick(dt) {
      if (!body.group.visible) return
      chat -= dt
      body.group.userData.talking = chat > 0
      const g = body.group
      let v = 0
      if (path?.length) {
        const q = path[0], dx = q.x - g.position.x, dz = q.z - g.position.z, d = Math.hypot(dx, dz)
        if (d < 0.14) {
          path.shift()
          if (!path.length) { const f = then; then = null; f?.() }
        } else {
          const off = turn(g.rotation.y, Math.atan2(dx, dz))
          g.rotation.y += off * Math.min(1, dt * 9)
          v = pace * clamp(1.3 - Math.abs(off), 0.2, 1)
          g.position.x += (dx / d) * Math.min(d, v * dt)
          g.position.z += (dz / d) * Math.min(d, v * dt)
        }
        g.position.y = q.y ?? ground(g.position.x, g.position.z, g.position.y)
      } else if (looks) {
        const off = turn(g.rotation.y, Math.atan2(looks.x - g.position.x, looks.z - g.position.z))
        g.rotation.y += off * (1 - Math.exp(-dt * 5))
      }
      body.move(dt, v)
      pose?.(body.bones, dt)
    },
  }
  return own
}
export const set = (o, x, y, z, k = 1) => o.rotation.set(x * k + o.rotation.x * (1 - k), y * k + o.rotation.y * (1 - k), z * k + o.rotation.z * (1 - k))
// Arms for the scenes. t: any clock.
export const poses = {
  wave: (t) => (b) => { set(b.UpperArm_R, -0.4, 0, -2.5 - 0.3 * Math.sin(t() * 9)); set(b.LowerArm_R, 0, 0, 0.35 * Math.sin(t() * 9)) },
  crossed: (b) => {
    set(b.UpperArm_L, -0.62, 0.1, 0.12); set(b.LowerArm_L, -1.55, 0, -0.95)
    set(b.UpperArm_R, -0.62, -0.1, -0.12); set(b.LowerArm_R, -1.45, 0, 0.95)
  },
  head: (b) => { set(b.UpperArm_L, -1.1, 0, 0.35); set(b.LowerArm_L, -2.05, 0, 0); b.Head.rotation.x += 0.24 },
}

// A waistcoat, a bow tie and a red flower over whatever somebody wears.
export function dressUp(body, color) {
  const { put, done } = painted(), cloth = new T.Color(color), dark = cloth.clone().multiplyScalar(0.72)
  const ring = (top, bottom, h, y, c) => {
    const g = new T.CylinderGeometry(top, bottom, h, 20, 1, true)
    g.scale(1, 1, 0.74)
    put(g, c, 0, y, 0)
  }
  ring(0.208, 0.268, 0.09, 0.225, cloth)
  ring(0.268, 0.262, 0.42, -0.03, cloth)
  ring(0.272, 0.268, 0.1, -0.29, dark)
  // The white front, two lapels, buttons, the tie.
  put(new T.BoxGeometry(0.13, 0.3, 0.012), 0xf6f3ea, 0, 0.06, 0.2, -0.05)
  for (const s of [-1, 1]) {
    put(new T.BoxGeometry(0.052, 0.3, 0.016), dark, s * 0.078, 0.055, 0.205, -0.05, 0, s * 0.22)
    put(new T.ConeGeometry(0.03, 0.062, 4), 0xa3162c, s * 0.034, 0.205, 0.205, 0, 0, s * Math.PI / 2)
  }
  for (const y of [-0.04, -0.12]) put(new T.SphereGeometry(0.011, 8, 6), 0xe4c063, 0, y, 0.215)
  put(new T.IcosahedronGeometry(0.03, 1), 0xd41f35, 0.115, 0.115, 0.2)
  put(new T.BoxGeometry(0.012, 0.07, 0.01), 0x4b7a35, 0.115, 0.06, 0.2)
  const o = new T.Mesh(done(), std(0xffffff, { vertexColors: true, roughness: 0.78, side: T.DoubleSide }))
  o.position.y = -0.03
  o.castShadow = true
  body.bones.Chest.add(o)
  return o
}

// ---------------------------------------------------------------- things
export const cloth = std(0xffffff, { vertexColors: true, roughness: 0.86 })
export const soft = std(0xffffff, { vertexColors: true, roughness: 0.95, side: T.DoubleSide })
export function model(build, material = cloth) {
  const { put, done } = painted()
  build(put)
  const o = new T.Mesh(done(), material)
  o.castShadow = o.receiveShadow = true
  return o
}
export const snowy = () => winter.value > 0.5
// A film camera that glides from one look to the next.
export function crane() {
  const eye = V(), at = V(), a = V(), b = V()
  let fresh = true, fov = 50
  return {
    cut() { fresh = true },
    look(dt, from, to, lens = 50, speed = 3) {
      a.set(from.x, Math.max(from.y, ground(from.x, from.z, from.y) + 0.5), from.z)
      b.set(to.x, to.y, to.z)
      const k = fresh ? 1 : 1 - Math.exp(-dt * speed)
      // A phone held upright sees less to the sides.
      if (camera.aspect < 1) lens = Math.min(72, lens * 1.34)
      eye.lerp(a, k)
      at.lerp(b, k)
      fov = fresh ? lens : damp(fov, lens, speed, dt)
      fresh = false
      camera.position.copy(eye)
      camera.lookAt(at)
      camera.fov = fov
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
    },
  }
}
// Two people who talk: over the shoulder of one, onto the other, above the answers.
export function twoShot(film, dt, who, me, side = 1) {
  const dx = who.x - me.x, dz = who.z - me.z, l = Math.hypot(dx, dz) || 1, x = dx / l, z = dz / l
  film.look(dt, { x: who.x - x * 2.5 - z * 1.5 * side, y: who.y + 1.72, z: who.z - z * 2.5 + x * 1.5 * side }, { x: who.x, y: who.y + 0.98, z: who.z }, 46, 6)
}
// From which side one can look at somebody without a wall or a stall in between.
export function openSide(q, blocked, first, far = 2.7) {
  for (const off of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1]) {
    const a = first + off
    if ([0.8, 1.4, 2, far, far + 0.4].every((d) => !blocked(q.x + Math.sin(a) * d, q.z + Math.cos(a) * d, q.y))) return a
  }
  return first
}

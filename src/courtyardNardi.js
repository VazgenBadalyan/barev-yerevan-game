import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { resident } from './residents.js'
import { blob } from './actors.js'
import { ground } from './terrain.js'
import { nardiSound } from './sound.js'
import { nardiTable as table } from './invitations.js'

export function yardNardi(scene) {
  let furniture, host
  function create() {
    furniture = new T.Group()
    scene.add(furniture)
    furniture.position.set(table.x, ground(table.x, table.z), table.z)
    const batch = []
    const oak = 0x834728,
      brass = 0xde9f56
    function prop(x, y, z, w, h, d, color, round = false) {
      const g = (round ? new T.CylinderGeometry(w / 2, w / 2, h, 16) : new T.BoxGeometry(w, h, d))
        .toNonIndexed()
        .translate(x, y, z)
      const c = new T.Color(color),
        colors = new Float32Array(g.attributes.position.count * 3)
      for (let i = 0; i < colors.length; i += 3) c.toArray(colors, i)
      g.setAttribute('color', new T.BufferAttribute(colors, 3))
      batch.push(g)
    }
    // Burgundy woven mat and stepped border, batched with the furniture.
    prop(0, 0.022, 0, 2.53, 0.012, 1.79, 0x76282c)
    for (const side of [-1, 1]) {
      for (const edge of [0, 0.15]) {
        prop(0, 0.029, side * (0.85 - edge), 2.45 - 2 * edge, 0.003, 0.017, brass)
        prop(side * (1.22 - edge), 0.029, 0, 0.017, 0.003, 1.7 - 2 * edge, brass)
      }
      for (let j = -7; j <= 7; j++) {
        const color = j % 2 ? 0xffdda3 : 0x308789
        prop(j * 0.15, 0.03, side * 0.775, 0.095, 0.003, 0.049, color)
        prop(j * 0.15, 0.032, side * 0.775, 0.044, 0.003, 0.096, color)
      }
    }
    prop(0, 0.74, 0, 0.91, 0.075, 1.28, oak)
    prop(0, 0.8, 0, 0.68, 0.058, 0.91, 0x4d2515)
    prop(0, 0.83, 0, 0.635, 0.018, 0.865, brass)
    prop(0, 0.84, 0, 0.676, 0.02, 0.043, oak)
    for (const sign of [-1, 1]) {
      for (const s of [-1, 1]) {
        prop(0.367 * sign, 0.36, 0.552 * s, 0.07, 0.72, 0.07, 0x41433d)
        for (const end of [-1, 1])
          prop(0.19 * s + sign * 0.789, 0.23, 0.184 * end, 0.036, 0.46, 0.036, 0x342c28)
      }
      prop(0.789 * sign, 0.458, 0, 0.475, 0.063, 0.47, oak)
      for (const end of [-1, 1]) {
        prop(sign * 1.01, 0.72, end * 0.206, 0.04, 0.54, 0.042, oak)
        prop(sign * 1.01, 0.99, end * 0.206, 0.046, 0.032, 0.042, brass)
      }
      for (const y of [0.615, 0.76, 0.905]) prop(1.01 * sign, y, 0, 0.036, 0.088, 0.412, oak)
      prop(sign * 0.091, 0.87, 0.072 * sign, 0.056, 0.056, 0.056, 0xf8e9c5)
      for (const d of [-1, 1])
        prop(sign * 0.091 + d * 0.012, 0.899, 0.072 * sign + d * 0.012, 0.01, 0.003, 0.01, 0x1c1721, true)
      for (let j = 0; j < 12; j++) {
        const z = (j - 5.5) * 0.067 + (j < 6 ? -0.015 : 0.015)
        for (let i = 0; i < 9; i++)
          prop(
            (0.304 - 0.025 * i) * sign,
            0.841,
            z,
            0.026,
            0.002,
            0.054 - i * 0.006,
            j % 2 ? 0x225351 : 0x893a1e,
          )
        const count = [2, 0, 0, 0, 0, 5, 0, 3, 0, 0, 0, 5][j]
        for (let i = 0; i < count; i++)
          prop(
            (0.28 - 0.052 * i) * sign,
            0.856,
            z,
            0.052,
            0.021,
            0.05,
            (j === 5 || j === 7) === (sign === 1) ? 0x2b1813 : 0xffebb8,
            true,
          )
      }
    }
    for (const s of [-1, 1]) {
      prop(-0.13 * s, 0.785, 0.548, 0.171, 0.013, 0.171, 0xeee0bf, true)
      prop(-0.13 * s, 0.846, 0.548, 0.116, 0.14, 0.12, 0xf7eed2, true)
      prop(-0.13 * s, 0.918, 0.548, 0.095, 0.002, 0.1, 0x482016, true)
    }
    const mesh = new T.Mesh(mergeGeometries(batch), new T.MeshStandardMaterial({ vertexColors: true }))
    mesh.castShadow = mesh.receiveShadow = true
    furniture.add(mesh)
    host = resident(0, blob, 3, { parent: furniture, serial: 7, tile: 14, shirt: 0x397274 }, true)
    host.pos.x = -0.79
    host.group.rotation.y = Math.PI / 2
  }
  return {
    hit(x, z, r) {
      return Math.abs(x - table.x) < 1.01 + r && Math.abs(z - table.z) < 0.65 + r
    },
    update(p, t, dt) {
      const near = Math.hypot(p.x - table.x, p.z - table.z) < 46
      if (!near) {
        if (furniture) furniture.visible = false
        return
      }
      if (!host) create()
      furniture.visible = true
      host.move(dt, 0)
      const b = host.bones
      host.root.position.y = 0.568
      b.Spine.rotation.x = 0.18
      const dx = p.x - table.x + 0.79,
        dz = p.z - table.z
      const watching = dx > 0 && dx * dx + dz * dz < 49
      const glance = watching ? 0.6 + 0.4 * Math.cos(t * 1.14) : 0
      b.Head.rotation.y = -glance * T.MathUtils.clamp(Math.atan2(dz, dx), -0.72, 0.72)
      b.Head.rotation.x = 0.14 - 0.48 * glance + 0.05 * Math.sin(t * 2.8)
      for (const s of ['R', 'L']) {
        b['UpperLeg_' + s].rotation.x = -1.46
        b['LowerLeg_' + s].rotation.x = 1.52
        b['UpperArm_' + s].rotation.x = -0.46
        b['LowerArm_' + s].rotation.x = -1.01 + (s === 'R' ? 0.13 * Math.sin(t * 2) : 0)
      }
    },
  }
}

// Only sitting at the table requests the module, including its CSS and AI.
export function startNardi(leave) {
  const host = document.createElement('div')
  host.id = 'yardGame'
  host.setAttribute('role', 'dialog')
  host.setAttribute('aria-label', 'Courtyard nardi')
  host.style.cssText =
    'position:fixed;inset:0;z-index:10000;display:grid;place-items:center;color:white;background:#071019b0'
  host.textContent = 'Setting up the board…'
  document.body.append(host)
  let game,
    done = false
  function close(ok, stars) {
    if (done) return
    done = true
    host.remove()
    leave(ok, stars)
  }
  const url = window.bundleFiles?.['nardi/table.js'] || new URL('./nardi/table.js', document.baseURI).href
  import(/* @vite-ignore */ url)
    .then((mod) => {
      if (!done) game = mod.sit(host, close, nardiSound)
    })
    .catch((e) => {
      console.error(e)
      host.textContent = 'Couldn’t open the board. Press Esc to return to the courtyard.'
      host.onclick = () => close(false)
    })
  return {
    tick(dt) {
      game?.tick(dt)
    },
    blur() {
      game?.blur()
    },
    press(k) {
      if (game) game.press(k)
      else if (k === 'Escape') close(false)
    },
  }
}

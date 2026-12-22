import * as T from 'three'
import { camera, PI, paint, std, clamp } from './engine.js'
import { avenuePoint } from './northPlan.js'
import { floorY, displays } from './tashirPlan.js'
import { venueMusic, stopVenue, songs, venueBeat } from './sound.js'
import './galleryExhibits.css'

// Each exhibit is made in the local coordinate system of the gallery.
// The cases show enlarged pieces. The same objects are visible from the aisle.
export function displayObjects(group, { panel, box, cyl, orb, rug }) {
  const brass = 0xd9b069,
    ink = 0x261f1a
  const sphere = new T.SphereGeometry(1, 32, 18)
  function metal(color, roughness = 0.32, metalness = 0.48) {
    return std(color, { roughness, metalness })
  }
  const skin = metal(0xa2201c, 0.25, 0.19),
    lip = metal(0xda9d41),
    wood = metal(0x77391d, 0.43, 0.02)
  function add(shape, material, x, y, z) {
    const m = new T.Mesh(shape, material)
    m.position.set(x, y, z)
    m.layers.enable(3)
    group.add(m)
    return m
  }
  const globe = (mat, x, y, z, w, h, d) => {
    const n = add(sphere, mat, x, y, z)
    n.scale.set(w, h, d)
    return n
  }
  const turn = new T.CylinderGeometry(1, 1, 1, 36)
  for (let { name, v } of displays) {
    if (name === 'Carpet') {
      const y = 1.796
      box(0x54262b, 0, y, v, 0.762, 1.041, 0.035)
      for (let s of [-1, 1]) panel(rug, 0, y, v + s * 0.019, 0.762, 1.041, s > 0 ? 0 : PI)
      cyl(brass, 0, 2.33, v, 0.036, 0.941, 0.036, 0, 0, PI / 2)
      for (let s of [-1, 1]) {
        orb(brass, s * 0.473, 2.33, v, 0.056, 0.056, 0.056)
        cyl(ink, s * 0.418, 2.367, v, 0.012, 0.082, 0.012)
      }
      for (let j = 0; j < 56; j++) {
        const x = (j - 27.5) * 0.01338
        const h = 0.063 + Math.sin(j * 3.71) * 0.0085
        cyl(0xede0be, x, 1.279 - h * 0.5, v, 0.008, h, 0.008, 0, 0, 0.049 * Math.sin(j))
        if (j % 4 === 0) cyl(0xc49259, x, 2.322, v, 0.024, 0.04, 0.028)
      }
    } else if (name === 'Pomegranate') {
      // A cut side reveals the seed chambers and pale partitions.
      const y = 1.664
      const stand = add(turn, lip, 0, 1.236, v)
      stand.scale.set(0.316, 0.077, 0.316)
      globe(skin, 0, y, v, 0.438, 0.421, 0.368)
      for (let side of [-1, 1]) {
        globe(lip, 0, y, v + side * 0.207, 0.378, 0.375, 0.183)
        globe(skin, 0, y, v + side * 0.216, 0.357, 0.357, 0.182)
      }
      const seedMat = [0xcb271f, 0xe34330, 0xb51d25, 0x991421].map((c) => new T.Color(c))
      const grain = new T.InstancedMesh(
        new T.SphereGeometry(1, 10, 8),
        metal(0xffffff, 0.203, 0.148),
        2 * 6 * 15,
      )
      const pebble = new T.Object3D()
      let n = 0
      for (let direction of [-1, 1])
        for (let j = 0; j < 6; j++) {
          const a = (j * PI) / 3
          const rib = globe(
            lip,
            0.157 * Math.sin(a),
            y + 0.157 * Math.cos(a),
            direction * 0.355 + v,
            0.009,
            0.178,
            0.038,
          )
          rib.rotation.z = -a
          for (let layer = 1; layer <= 5; layer++)
            for (let k = 0; k < layer; k++) {
              const theta = a + ((PI / 3) * (k + 0.5)) / layer
              const r = layer * 0.058 + 0.017
              const offset = 0.232 + 0.166 * Math.sqrt(1 - (r / 0.361) ** 2)
              pebble.position.set(r * Math.sin(theta), y + r * Math.cos(theta), v + direction * offset)
              pebble.rotation.set(0.1 * direction, 0, -theta)
              pebble.scale.set(0.025, 0.028, 0.018)
              pebble.updateMatrix()
              grain.setMatrixAt(n, pebble.matrix)
              grain.setColorAt(n, seedMat[(n + j + layer) % 4])
              n++
            }
        }

      grain.layers.enable(3)
      group.add(grain)
      for (let i = 0; i < 6; i++) {
        const a = (i * PI) / 3
        const m = globe(skin, 0.069 * Math.cos(a), 2.123, v + 0.069 * Math.sin(a), 0.038, 0.116, 0.038)
        m.rotation.set(Math.sin(a) * 0.52, 0, -Math.cos(a) * 0.52)
      }
      globe(lip, 0, 2.059, v, 0.112, 0.028, 0.103)
    } else {
      const flute = new T.Group()
      flute.position.set(-0.049, 1.697, v)
      flute.rotation.z = -0.646
      group.add(flute)
      const part = (shape, mat, x, y, z) => {
        const p = add(shape, mat, x, y, z)
        flute.add(p)
        return p
      }
      const tube = (y, r, length, mat, low = r) => {
        const m = part(new T.CylinderGeometry(r, low, length, 40), mat, 0, y, 0)
        return m
      }
      const grain = paint(192, 512, (c, w, h) => {
        c.fillStyle = '#ad542d'
        c.fillRect(0, 0, w, h)
        for (let k = 0; k < 196; k++) {
          c.strokeStyle = ['#1f06092d', '#f4a86635', '#f2c98b2c'][k % 3]
          c.beginPath()
          for (let j = 0; j <= h; j += 16)
            c.lineTo(k + Math.cos(k * 0.35 + j * 0.038) + 1.5 * Math.cos(k * 0.15 + j * 0.017), j)
          c.stroke()
        }
      })
      wood.map = grain
      wood.color.set(0xffffff)
      tube(0, 0.048, 0.977, wood, 0.051)
      tube(-0.486, 0.052, 0.037, wood, 0.06)
      const band = metal(0xc4985c, 0.349, 0.44),
        black = metal(0x20120b, 0.8, 0),
        reed = metal(0xd19e60, 0.52, 0.04)
      for (let y of [-0.494, -0.457, -0.442, 0.391, 0.401, 0.468]) tube(y, 0.053, 0.008, band)
      for (let k = 0; k < 8; k++) {
        const y = -0.334 + 0.089 * k
        const hole = part(sphere, black, 0, y, 0.046)
        hole.scale.set(0.016, 0.016, 0.005)
      }
      const thumb = part(sphere, black, 0, 0.272, -0.046)
      thumb.scale.set(0.016, 0.016, 0.005)
      tube(0.507, 0.037, 0.119, black)
      for (let j = 0; j < 10; j++) tube(0.504 + 0.005 * j, 0.039, 0.003, band)
      tube(0.607, 0.068, 0.167, reed, 0.034).scale.z = 0.402
      tube(0.671, 0.071, 0.02, band).scale.z = 0.392
      tube(0.713, 0.073, 0.066, reed, 0.069).scale.z = 0.239
      tube(0.748, 0.067, 0.004, black).scale.z = 0.091
      for (let t of [-0.332, 0.146]) {
        const x = -0.049 + t * Math.sin(0.646),
          y = 1.697 + t * Math.cos(0.646) - 0.053
        cyl(brass, x, (1.189 + y) / 2, v, 0.013, y - 1.189, 0.013)
        cyl(ink, x, 1.211, v, 0.158, 0.031, 0.158)
      }
    }
  }
}

const notes = {
  Duduk: 'An apricot wood body and a wide double reed. Listen for the breath between phrases.',
  Carpet: 'Madder & wool. Look for the same three medallions at the carpet stall beside the case.',
  Pomegranate: 'Look for the pomegranate in Armenian ceramics and embroidery.',
}
const recordings = ['duduk', 'tsiranapogh'].map((id) => songs.find((song) => song.id === id))
export function inspectGallery() {
  let progress = '',
    current = null,
    spin = 0,
    tilt = 0,
    elapsed = 0,
    track = 0
  const card = document.createElement('aside')
  card.id = 'gallery-inspect'
  card.hidden = true
  document.body.appendChild(card)
  const button = (code, key, message) =>
    '<button data-exhibit="' + code + '"><b>' + key + '</b> ' + message + '</button>'
  const music = () => current?.name === 'Duduk'
  function render() {
    let song = recordings[track]
    card.innerHTML =
      '<article><small>TASHIR STREET &nbsp; / &nbsp; ' +
      progress +
      '</small><strong>' +
      current.hy +
      ' &nbsp; · &nbsp; ' +
      current.name +
      '</strong><p>' +
      notes[current.name] +
      '</p>' +
      (music() ? '<div><i></i>' + song.title + ' &nbsp; · &nbsp; ' + song.by + '</div>' : '') +
      '</article><footer>' +
      (music() ? button('KeyQ', 'Q', 'Next recording') : '') +
      button('KeyP', 'P', 'Photo') +
      button('KeyE', 'E', 'Back to shops') +
      '</footer>'
  }
  function close() {
    if (!current) return
    if (music()) stopVenue()
    current = null
    card.hidden = true
    document.body.classList.remove('in-gallery-case')
  }
  function press(k) {
    if (!current) return false
    if (k === 'KeyV') return false
    if (k === 'KeyP') card.hidden = !card.hidden
    else if (k === 'KeyQ' && music()) {
      track = (track + 1) % recordings.length
      venueMusic(recordings[track].id)
      render()
    } else if (k === 'Escape' || k === 'KeyE') close()
    else if (k === 'KeyM') {
      close()
      return false
    } else if (['KeyA', 'KeyW', 'KeyD', 'KeyS'].includes(k)) {
      close()
      return false
    }
    return true
  }
  card.onclick = (e) => {
    const k = e.target.closest('button')?.dataset.exhibit
    if (k) press(k)
  }
  function turn(dx, dy) {
    spin = clamp(spin + dx, -0.634, 0.613)
    tilt = clamp(tilt + dy, -0.36, 0.329)
  }
  return {
    press,
    close,
    turn,
    get active() {
      return !!current
    },
    open(item, count, complete) {
      progress = complete ? ' + ֏3,500' : count + ' OF ' + displays.length
      close()
      current = item
      elapsed = spin = tilt = track = 0
      if (music()) venueMusic(recordings[track].id)
      card.hidden = false
      document.body.classList.add('in-gallery-case')
      render()
    },
    look(dt, player) {
      elapsed += dt
      player.obj.visible = false
      const d = 1.768 + 0.28 * Math.exp(-elapsed * 3)
      const a = spin + 0.165 * Math.cos(elapsed * 0.437)
      const c = avenuePoint(d * Math.sin(a), current.v + d * Math.cos(a))
      const y = current.name === 'Pomegranate' ? 1.701 : 1.785
      const focus = avenuePoint(innerWidth / innerHeight > 1.3 ? -0.315 : 0, current.v)
      camera.position.set(c.x, floorY + y + 0.103 + tilt, c.z)
      camera.lookAt(focus.x, floorY + y - 0.026, focus.z)
      camera.fov = innerWidth / innerHeight > 1.3 ? 52 : 65
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      if (music()) card.style.setProperty('--response', 0.34 + 0.66 * venueBeat())
    },
  }
}

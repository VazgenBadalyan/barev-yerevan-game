import { upstairs } from './sites.js'
import * as T from 'three'
import { solid, scene, mesh, std, mat, PI, V, damp, clamp } from './engine.js'
import { X, Z, F, fittings } from './interior.js'
import { chime, stereo } from './sound.js'
import { toast, el, say } from './hud.js'

export const adontsStart = () => V(X, 0, 108.8)
export { upstairs }
export const lobby = (p) => Math.abs(p.x - X) < 4.65 && p.z > Z + 3.9 && p.z < Z + 10.55 && p.y < 3
export const inside = (p) => upstairs(p) || lobby(p)
const entrance = V(X, 0, Z + 10)
const lift = V(X, 0, Z + 4.4)
const number24 = V(X, F, Z)
const view = V(X, F, Z + 11)
const saveKey = 'yerevan.home.24'
export function apartment() {
  const { tv, photoMat, illumination } = fittings()
  const photoKey = saveKey + '.photo'
  let takePhoto = false
  const mountPhoto = (image) => {
    const tex = new T.CanvasTexture(image)
    tex.colorSpace = T.SRGBColorSpace
    photoMat.map = tex
  }
  try {
    const src = localStorage.getItem(photoKey)
    if (src?.startsWith('data:image/jpeg;base64,')) {
      const img = new Image()
      img.onload = () => mountPhoto(img)
      img.src = src
    }
  } catch {}
  function capture(canvas) {
    if (!takePhoto) return
    takePhoto = false
    const picture = document.createElement('canvas')
    picture.width = 960
    picture.height = 582
    const s = Math.max(960 / canvas.width, 582 / canvas.height)
    picture
      .getContext('2d')
      .drawImage(
        canvas,
        (960 - canvas.width * s) / 2,
        (582 - canvas.height * s) / 2,
        canvas.width * s,
        canvas.height * s,
      )
    mountPhoto(picture)
    try {
      localStorage.setItem(photoKey, picture.toDataURL('image/jpeg', 0.88))
    } catch {}
  }
  const door = new T.Group()
  door.position.set(X + 0.687, F, Z)
  scene.add(door)
  const gate = solid(X, Z, 1.38, 0.15, F, 2.4)
  const wood = std(0x754029),
    trim = std(0x512b1d)
  function part(parent, m, x, y, z, w, h, d) {
    return mesh(new T.BoxGeometry(w, h, d), m, x, y, z, true, parent)
  }
  part(door, wood, -0.682, 1.155, 0, 1.366, 2.31, 0.085)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 12; i++) part(door, trim, -0.08 - i * 0.109, 1.156, 0.047 * side, 0.012, 2.24, 0.012)
    part(door, mat.gold, -1.209, 1.047, 0.067 * side, 0.072, 0.239, 0.065)
    part(door, mat.gold, -1.131, 1.092, 0.121 * side, 0.211, 0.044, 0.042)
    part(door, mat.gold, -0.685, 1.621, 0.054 * side, 0.042, 0.042, 0.022)
  }
  const automatic = [-1, 1].map((k) => {
    const g = new T.Group()
    scene.add(g)
    g.position.set(X + k * 0.75, 0, Z + 10)
    const pane = std(0x9fb4bd, {
      transparent: true,
      opacity: 0.28,
      metalness: 0.23,
      roughness: 0.16,
      depthWrite: false,
    })
    part(g, pane, 0, 1.51, 0, 1.44, 2.86, 0.024).castShadow = false
    for (const i of [-1, 1]) part(g, mat.dark, 0.716 * i, 1.51, 0, 0.047, 2.9, 0.086)
    for (const h of [0.105, 2.88]) part(g, mat.dark, 0, h, 0, 1.477, 0.115, 0.086)
    part(g, mat.gold, -k * 0.561, 1.221, 0.09, 0.038, 0.688, 0.048)
    return g
  })
  let open = false,
    playing = false,
    visited = false,
    collected = false,
    hasCoffee = false,
    transition = null,
    nextBrew = 0
  const fade = el('lift')
  function travel(message, callback) {
    transition = { time: 0, callback }
    fade.innerText = message
    fade.hidden = false
    fade.style.opacity = '0'
    chime()
  }
  function room(p) {
    const x = p.x - X,
      z = p.z - Z
    if (!upstairs(p)) return lobby(p) ? 'Entrance 3' : p.z > 89 ? 'Adonts St.' : 'Yeraz'
    if (z < 0) return 'Floor 6'
    if (z > 10) return 'Balcony'
    if (x > 2) return z > 4.8 ? 'Aram’s room' : 'Guest room'
    if (x < -1.31 && z < 3.4 && x > -3.87) return 'Bathroom'
    if (x < -3.87 && z < 4.57) return 'Kitchen'
    return z < 3.36 ? 'Hallway' : 'Living room'
  }
  function interaction(p) {
    if (transition) return null
    const x = p.x - X,
      z = p.z - Z
    if (lobby(p) && z < 6.65 && Math.abs(x) < 1.89) return ['up', 'Take lift to floor 6']
    if (!upstairs(p)) return null
    if (z < -1.7 && Math.abs(x) < 1.95) return ['down', 'Take lift to the lobby']
    if (z < 0 && !open && Math.abs(x) < 1.83) return ['key', 'Unlock apartment 24']
    if (z < 0 && open) return null
    if (z > 10) return ['view', collected ? 'Enjoy the view' : 'Take a balcony photo']
    if (x > 2.1 && z > 4.83) return ['bed', 'Rest for a stamina boost']
    if (x > 2.1 && z < 4.72) return ['desk', 'Read Ani’s postcard']
    if (x < -3.94 && z < 4.52) return ['coffee', 'Brew Armenian coffee']
    if (x < -4.63 && z > 6.42) return ['tv', tv.visible ? 'Turn TV off' : 'Turn TV on']
    if (x > 0.41 && z > 7.2 && x < 1.9) return ['music', playing ? 'Stop the record' : 'Play a record']
    return null
  }
  function use(p, { warp, money, boost, look }) {
    const action = interaction(p)?.[0]
    if (!action) return false
    if (action === 'up')
      travel('6    /    ԵՐԱԶ', () => {
        open = false
        warp(V(X, F, Z - 1.48), PI)
      })
    if (action === 'down') {
      visited = true
      travel('1    /    ԵԼՔ', () => warp(V(X, 0, Z + 5.81), PI))
    }
    if (action === 'key') {
      open = true
      chime(true)
      toast('Բարի գալուստ տուն  ·  Welcome home, Aram', 3.1)
    }
    if (action === 'view') {
      look(PI + 0.17, -0.062)
      if (!collected) {
        collected = true
        takePhoto = true
        chime(true)
        money(1500)
        toast('Photo framed above the record player   ·   + ֏ 1,500', 4.7)
        el('snap').animate([{ opacity: 0.75 }, { opacity: 0 }], { duration: 440 })
      } else toast('Press P to hide the HUD for a photo')
    }
    if (action === 'bed') {
      travel('ԲԱՐԻ ԼՈՒՅՍ   /   HOME', () => {
        warp(V(X + 3.25, F, Z + 7.47), PI + 0.55)
        boost(55)
        toast('Rested  ·  Stamina boost', 3.7)
      })
    }
    if (action === 'desk')
      say('Ani', 'Bring your camera to Cascade. I’ll be waiting by the fountain.   ·   M  →  Cascade', 6.1)
    if (action === 'coffee') {
      if (nextBrew > 0) toast('Coffee is still hot')
      else {
        nextBrew = 30
        hasCoffee = true
        boost(60)
        chime()
        toast('Սուրճ  ·  One minute of extra sprint speed')
      }
    }
    if (action === 'tv') tv.visible = !tv.visible
    if (action === 'music') {
      playing = !playing
      stereo(playing)
      toast(playing ? 'Yerevan FM   ·   Record playing' : 'Record stopped')
    }
    return true
  }
  function hush() {
    if (!playing) return
    stereo(false)
    playing = false
  }
  function update(dt, p) {
    illumination(p)
    nextBrew -= dt
    if (!upstairs(p)) hush()
    if (transition) {
      const t = (transition.time += dt)
      fade.style.opacity = clamp(Math.min(t / 0.27, (1.46 - t) / 0.34), 0, 1)
      if (t > 0.68 && transition.callback) {
        transition.callback()
        transition.callback = null
      }
      if (t >= 1.46) {
        fade.hidden = true
        transition = null
        chime()
      }
    }
    door.rotation.y = damp(door.rotation.y, open ? PI / 2 : 0, 8, dt)
    gate.down = door.rotation.y > 1.22
    const sliding = p.y < 2.14 && Math.abs(p.z - Z - 10) < 3.97 && Math.abs(p.x - X) < 3
    automatic.forEach(
      (g, i) => (g.position.x = damp(g.position.x, X + (i ? 1 : -1) * (sliding ? 2.161 : 0.748), 8, dt)),
    )
  }
  function guide(p, driving) {
    if (!upstairs(p)) {
      if (lobby(p))
        return visited
          ? ['Entrance 3', 'Walk out to the courtyard', entrance]
          : ['Entrance 3', 'Take the lift to the sixth floor', lift]
      if (visited && collected)
        return driving
          ? ['Back to Cascade', 'Follow Adonts Street west to the garden', V(126, 0, 102)]
          : ['Yeraz', 'Find a car on Adonts Street or press M', V(X, 0, 98)]
      return [
        'Welcome home',
        driving ? 'Park in Yeraz and get out' : 'Cross the courtyard to Entrance 3',
        entrance,
      ]
    }
    if (p.z < Z) return ['Apartment 24', open ? 'Step inside' : 'Unlock your front door', number24]
    if (!collected) return ['Home sweet home', 'Take a photo from the balcony', view]
    return [
      'Aram’s home',
      hasCoffee
        ? 'Rest in Aram’s bedroom or play a record'
        : 'Explore the rooms or brew coffee in the kitchen',
      null,
    ]
  }
  return {
    update,
    hush,
    guide,
    capture,
    room,
    resetVisit() {
      visited = false
    },
    use,
    interaction,
    get busy() {
      return !!transition
    },
    arrive() {
      open = true
      door.rotation.y = PI / 2
      gate.down = true
    },
  }
}

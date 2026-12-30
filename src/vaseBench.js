// What every step at the clay needs: a camera that finds its place on wide and on tall
// screens, a finger or a mouse that becomes a point in the room, hands that glide from one
// hold to the next, and Mane's words where one can read them.
import * as T from 'three'
import './vaseBench.css'
import { craftPose, brush } from './craftPose.js'
import { workClothes } from './workClothes.js'
import { vaseSounds } from './vaseSounds.js'

const { sin, cos, max, min, tan, atan, hypot, exp } = Math
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const near = (a, b, k, dt) => b + (a - b) * exp(-k * dt)

export function vaseBench(stage, room) {
  const { player } = stage, clothes = workClothes(player), pose = craftPose(player, clothes), pen = brush(clothes.hands.R), sounds = vaseSounds()
  // Tablets have no keys either.
  const fingers = matchMedia('(pointer: coarse)').matches

  // ---- Places ----
  // A point seen from somebody at work: ahead, to the left, up, all from the piece.
  const at = (spot, ahead = 0, left = 0, up = 0, to = V()) => {
    const s = sin(spot.yaw), c = cos(spot.yaw)
    return to.set(spot.x + s * ahead - c * left, spot.y + up, spot.z - c * ahead - s * left)
  }
  const way = (spot, ahead, left, up, to = V()) => {
    const s = sin(spot.yaw), c = cos(spot.yaw)
    return to.set(s * ahead - c * left, up, -c * ahead - s * left)
  }
  // Puts the hero before a piece.
  function stand(spot, behind = 0.52, aside = 0) {
    const p = at(spot, -behind, aside)
    stage.put(p.x, p.z, spot.yaw, 0)
    player.pos.y = 0
    player.group.position.y = 0
    pose.cut()
    fresh = true
  }

  // ---- Camera ----
  // high and wide: how many metres around the middle have to fit into the picture.
  const goal = { at: V(), to: V(), high: 0.4, wide: 0.4 }, seen = { at: V(), to: V(), high: 0.4, wide: 0.4 }
  let cut = true, calm = 2.6
  function shot({ from, to, high, wide = high, slow = 2.6 }, jump = false) {
    goal.at.copy(from)
    goal.to.copy(to)
    goal.high = high
    goal.wide = wide
    calm = slow
    if (jump) cut = true
  }
  function view(camera, dt) {
    const k = cut ? 1e3 : calm
    cut = false
    for (const v of ['at', 'to']) seen[v].lerp(goal[v], 1 - exp(-k * dt))
    for (const v of ['high', 'wide']) seen[v] = near(seen[v], goal[v], k, dt)
    camera.position.copy(seen.at)
    camera.lookAt(seen.to)
    const d = seen.at.distanceTo(seen.to)
    camera.fov = T.MathUtils.clamp((2 * atan(max(seen.high, seen.wide / camera.aspect) / 2 / d) * 180) / Math.PI, 9, 88)
    camera.near = 0.04
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }

  // ---- Finger and mouse ----
  const board = document.createElement('div')
  board.className = 'craft'
  const finger = { down: false, x: 0, y: 0, from: [0, 0], moved: 0, dx: 0, dy: 0, since: 0 }
  let id = null, tapped = null
  board.onpointerdown = (e) => {
    // The songs to choose from lie on the board and are pressed like every button.
    if ((id !== null && board.hasPointerCapture(id)) || e.target.closest('button')) return
    e.preventDefault()
    id = e.pointerId
    board.setPointerCapture(id)
    Object.assign(finger, { down: true, x: e.clientX, y: e.clientY, from: [e.clientX, e.clientY], moved: 0, dx: 0, dy: 0, since: stage.time, fresh: true })
  }
  board.onpointermove = (e) => {
    if (e.pointerId !== id) return
    const dx = e.clientX - finger.x, dy = e.clientY - finger.y
    finger.dx += dx
    finger.dy += dy
    finger.moved += hypot(dx, dy)
    finger.x = e.clientX
    finger.y = e.clientY
  }
  const up = (e) => {
    if (e.pointerId !== id) return
    id = null
    finger.down = false
    if (e.type === 'pointerup' && finger.moved < 12 && stage.time - finger.since < 0.4) tapped?.(finger.x, finger.y)
  }
  board.onpointerup = board.onpointercancel = board.onlostpointercapture = up
  board.oncontextmenu = (e) => e.preventDefault()
  board.innerHTML = '<div class="feel" hidden><small></small><span><u></u><b></b></span></div>'
  const feel = board.firstChild
  stage.layer.append(board)
  board.hidden = true
  const ray = new T.Raycaster(), ndc = new T.Vector2(), plane = new T.Plane(), hit = V(), side = V()
  // Where a place on the screen lies on a wall through `through` that faces the camera.
  // Gives metres to the right and up from there.
  function reach(x, y, through) {
    const { camera } = stage
    ndc.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2)
    ray.setFromCamera(ndc, camera)
    side.setFromMatrixColumn(camera.matrixWorld, 0).setY(0).normalize()
    plane.setFromNormalAndCoplanarPoint(V(-side.z, 0, side.x), through)
    if (!ray.ray.intersectPlane(plane, hit)) return null
    hit.sub(through)
    return { x: hit.dot(side), y: hit.y }
  }
  // A thing in the room, in pixels of the screen.
  function onScreen(p) {
    const q = V().copy(p).project(stage.camera)
    return [((q.x + 1) / 2) * innerWidth, ((1 - q.y) / 2) * innerHeight]
  }
  // A small gauge. zone: [from, to] is the light part; value the dot. Without a zone it
  // fills up to value.
  function gauge(name, value, zone) {
    feel.hidden = !name
    if (!name) return
    if (feel.firstChild.textContent !== name) feel.firstChild.textContent = name
    const s = feel.style
    feel.classList.toggle('zone', !!zone)
    s.setProperty('--v', value.toFixed(3))
    if (zone) {
      s.setProperty('--a', max(0, zone[0]).toFixed(3))
      s.setProperty('--b', min(1, zone[1]).toFixed(3))
      feel.classList.toggle('good', value > zone[0] && value < zone[1])
    }
  }

  // ---- Shadow where something stands ----
  const dim = document.createElement('canvas')
  dim.width = dim.height = 128
  const soft = dim.getContext('2d'), fall = soft.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [k, a] of [[0, 0.95], [0.42, 0.9], [0.52, 0.55], [0.68, 0.24], [0.85, 0.07], [1, 0]]) fall.addColorStop(k, `rgba(0,0,0,${a})`)
  soft.fillStyle = fall
  soft.fillRect(0, 0, 128, 128)
  const shadeMap = new T.CanvasTexture(dim), shadeShape = new T.PlaneGeometry(2, 2), shades = []
  function shade() {
    const m = new T.Mesh(shadeShape, new T.MeshBasicMaterial({ map: shadeMap, transparent: true, depthWrite: false, opacity: 0.6, color: 0x14100c, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }))
    m.rotation.x = -Math.PI / 2
    m.renderOrder = 1
    shades.push(m)
    return {
      // r: how far the shadow goes, about twice the foot.
      at(parent, p, r, k = 1) {
        if (m.parent !== parent) parent.add(m)
        m.position.set(p.x, p.y + 0.0006, p.z)
        m.scale.setScalar(r)
        m.material.opacity = 0.6 * k
      },
      gone: () => m.removeFromParent(),
    }
  }

  // ---- Hands that glide ----
  const held = { L: null, R: null }, shapes = { L: {}, R: {} }
  let fresh = true
  function smooth(k, want, dt) {
    const mix = shapes[k]
    for (const name of ['cup', 'flat', 'pen', 'hold']) mix[name] = near(mix[name] ?? 0, want?.mix?.[name] ?? 0, fresh ? 1e3 : 10, dt)
    clothes.hold(k, mix)
    if (!want) {
      if (held[k]) held[k].weight = fresh ? 0 : near(held[k].weight, 0, 7, dt)
      return held[k]
    }
    const h = held[k]
    if (!h || fresh || h.weight < 0.02) {
      const weight = h && !fresh ? h.weight : fresh ? want.weight ?? 1 : 0
      return (held[k] = { at: want.at.clone(), normal: want.normal.clone().normalize(), along: want.along.clone().normalize(), touch: [...(want.touch ?? [0, -0.026, 0.05])], elbow: [...(want.elbow ?? [0.8, -0.7, -0.15])], weight })
    }
    const q = 1 - exp(-(want.quick ?? 13) * dt), slow = 1 - exp(-9 * dt)
    h.at.lerp(want.at, q)
    h.normal.lerp(want.normal, slow).normalize()
    h.along.lerp(want.along, slow).normalize()
    want.touch?.forEach((v, i) => (h.touch[i] += (v - h.touch[i]) * slow))
    want.elbow?.forEach((v, i) => (h.elbow[i] += (v - h.elbow[i]) * slow))
    h.weight = near(h.weight, want.weight ?? 1, 8, dt)
    return h
  }
  function body(want, dt) {
    player.move(dt, 0)
    player.obj.position.y = 0
    const L = smooth('L', want.L, dt), R = smooth('R', want.R, dt)
    fresh = false
    pose.apply({ ...want, L, R, dt })
  }

  // ---- Words ----
  // Mane is somewhere beside you; when the camera is close to the clay, the words stand at
  // the upper edge of the picture.
  const voice = { pos: V(), eyes: 0, talk: 0 }
  let saying = 0
  const queue = []
  function tell(words, seconds = 4) {
    queue.length = 0
    saying = seconds
    stage.speak(voice, words, seconds)
  }
  return {
    stage, room, clothes, pose, pen, sounds, finger, fingers, board, at, way, stand, shot, view, reach, onScreen, gauge, body, tell, seen, shade,
    // Two or more lines, one after the other: [words, seconds], …
    talk(...lines) {
      const [[words, seconds = 4], ...more] = lines
      tell(words, seconds)
      queue.push(...more)
    },
    tap: (work) => (tapped = work),
    get talking() {
      return saying > 0 || queue.length > 0
    },
    get aspect() {
      return stage.camera.aspect
    },
    // Before every picture.
    words(dt, camera) {
      if (saying > 0 && (saying -= dt) <= 0 && queue.length) {
        const [words, seconds = 4] = queue.shift()
        saying = seconds
        stage.speak(voice, words, seconds)
      }
      const k = tan((camera.fov * Math.PI) / 360), y = camera.aspect < 0.8 ? 0.47 : stage.phone ? 0.62 : 0.57
      // On a broad screen the task stands in the upper left corner.
      voice.pos.set(camera.aspect > 1.2 ? (stage.phone ? 0.36 : 0.16) * k * camera.aspect : 0, y * k, -1).applyMatrix4(camera.matrixWorld)
      voice.pos.y -= 0.34
    },
    settle(dt) {
      finger.dx = finger.dy = 0
      finger.fresh = false
    },
    open(yes) {
      board.hidden = !yes
      if (!yes) {
        id = null
        finger.down = false
        gauge('')
        sounds.quiet()
      }
    },
    free() {
      board.remove()
      for (const m of shades) {
        m.removeFromParent()
        m.material.dispose()
      }
      shadeShape.dispose()
      shadeMap.dispose()
      pose.rest()
      pen.free()
      clothes.free()
      sounds.free()
    },
  }
}

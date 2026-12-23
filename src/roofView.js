import { english } from './words.js'
import { elevation } from './elevation.js'
const clamp = (q, a, b) => Math.max(a, Math.min(q, b))

// Orbit a single footprint without moving the pedestrian or teleporting
// into its courtyard. Rise above an intervening wall as the view turns.
export function roofEye(block, streets) {
  const xs = block.pts.map((p) => p.x),
    zs = block.pts.map((p) => p.z)
  const [left, right, north, south] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)]
  const size = Math.hypot(right - left, south - north)
  const focus = {
    x: (left + right) / 2,
    z: (north + south) / 2,
    y: Math.max(...block.pts.map((p) => elevation(p.x, p.z))) + block.h + 1.9,
  }
  return (angle, tilt, zoom, aspect) => {
    const reach = clamp(((0.92 * size + 4.3) * zoom) / Math.min(1, aspect ** 0.76), 8, 154)
    for (let i = 0; i < 12; i++) {
      const a = Math.min(1.567, tilt + 0.102 * i)
      const dir = { x: Math.sin(angle) * Math.cos(a), z: Math.cos(angle) * Math.cos(a), y: Math.sin(a) }
      if (a >= 1.567 || streets.rayDistance(focus, dir, reach + 2) >= reach + 1.99)
        return { focus, x: focus.x + reach * dir.x, z: focus.z + reach * dir.z, y: focus.y + reach * dir.y }
    }
  }
}

// Orbit inside the clear circle of a mapped opening. Keep the camera
// above the landing, below the cornice and inside the narrowest wall.
export function courtEye(block, index) {
  const { x, z, r, pts } = block.courts[index]
  const base = Math.max(...pts.map((p) => elevation(p.x, p.z))) + 0.145
  const top = Math.max(...block.pts.map((p) => elevation(p.x, p.z))) + block.h
  return (angle, tilt, zoom) => {
    const distance = 0.78 * r
    const focus = { x, z, y: base + Math.min((top - base) * 0.48, Math.max(2.24, 0.6 * r)) }
    const pitch = distance * Math.tan(tilt)
    const y = clamp(focus.y + pitch, base + 1.53, top - 0.89)
    // With the camera against its limit, let the eye turn to the skylight.
    focus.y = y - pitch
    return {
      focus,
      x: x + distance * Math.sin(angle),
      z: z + distance * Math.cos(angle),
      y,
      fov: clamp(74 * zoom, 37, 95),
    }
  }
}
// Stepping out restores the exact camera state and hands control back to
// the same walk. Game time and mission timers never advance during a look.
export function openRoofView(panel, camera, block, streets, name, back, canWalk = true) {
  const roof = roofEye(block, streets)
  let eye = roof,
    court = -1
  let angle = 0.69,
    tilt = 1.012,
    zoom = 1,
    drag = null,
    dirty = 0,
    aspect = 0
  const original = {
    position: camera.position.clone(),
    quaternion: camera.quaternion.clone(),
    fov: camera.fov,
  }
  panel.classList.add('fromAbove')
  panel.innerHTML = `<section class="roofView" role="dialog" aria-modal="true" aria-label="Building from above">
    <div class="roofTitle"><small>ԵՐԵՎԱՆ &nbsp; / &nbsp; FROM ABOVE</small><h2></h2><span></span></div>
    ${block.courts ? '<button data-court></button>' : ''}
    <div class="roofControls">
      <button aria-label="Rotate left" data-shift="-1">↶</button><button aria-label="Rotate right" data-shift="1">↷</button>
      <button aria-label="Zoom out" data-scale="1.21">−</button><button aria-label="Zoom in" data-scale=".826">+</button>
      <button class="primary" data-street></button>
    </div>
    <small class="roofKeys">Drag or use arrow keys to orbit · P for a photo · Esc to return</small>
  </section>`
  const view = panel.querySelector('.roofView'),
    exit = panel.querySelector('[data-street]')
  view.querySelector('h2').textContent = name
  view.querySelector('span').textContent = block.roofSurvey
    ? 'Based on an aerial survey · Details estimated'
    : block.earlierRoof
      ? '2021 aerial reference · Roof details estimated'
      : 'Game model · Roof details estimated'
  exit.textContent = canWalk ? 'Street level' : 'Republic Square'
  exit.onclick = back
  const swap = panel.querySelector('[data-court]')
  const clampTilt = (a) => (court < 0 ? clamp(a, 0.48, 1.56) : clamp(a, -1.23, 1.27))
  if (swap) {
    const banner = view.querySelector('small'),
      sub = view.querySelector('span')
    const title = english(banner),
      info = english(sub)
    const place = block.id === 13999706 ? 'Atrium' : 'Courtyard'
    const nextLabel = () => {
      const n = court + 1
      swap.textContent =
        n === block.courts.length ? 'Back to roof' : block.courts.length === 1 ? place : place + ' ' + (n + 1)
    }
    nextLabel()
    swap.onclick = () => {
      court = court + 1 === block.courts.length ? -1 : court + 1
      eye = court < 0 ? roof : courtEye(block, court)
      banner.textContent =
        court < 0
          ? title
          : 'ԵՐԵՎԱՆ  /  ' + place.toUpperCase() + (block.courts.length === 1 ? '' : ' ' + (court + 1))
      sub.textContent = court < 0 ? info : 'Mapped opening · Interior details estimated'
      tilt = court < 0 ? 1.012 : block.id === 13999706 ? -1.17 : block.h > 27 ? -0.59 : 0.182
      zoom = 1
      dirty = 0
      nextLabel()
    }
  }
  for (const b of view.querySelectorAll('[data-shift]'))
    b.onclick = () => {
      angle += Number(b.dataset.shift) * 0.3927
      dirty = 0
    }
  function scale(s) {
    zoom = clamp(zoom * s, 0.38, 2.25)
    dirty = 0
  }
  for (const b of view.querySelectorAll('[data-scale]')) b.onclick = () => scale(Number(b.dataset.scale))
  view.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      scale(Math.exp(clamp(e.deltaY * 0.0017, -0.22, 0.22)))
    },
    { passive: false },
  )
  view.onpointerdown = (e) => {
    if (e.target.closest('button') || !e.isPrimary) return
    view.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
  }
  view.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return
    angle -= (e.clientX - drag.x) * 0.008
    tilt = clampTilt(tilt + (e.clientY - drag.y) * 0.005)
    drag.x = e.clientX
    drag.y = e.clientY
    dirty = 0
  }
  view.onlostpointercapture = () => (drag = null)
  exit.focus({ preventScroll: true })
  view.addEventListener('keydown', (e) => {
    if (e.code !== 'Tab') return
    const first = view.querySelector('button')
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      exit.focus()
    } else if (!e.shiftKey && document.activeElement === exit) {
      e.preventDefault()
      first.focus()
    }
  })
  return {
    action(k) {
      if (['KeyM', 'KeyN', 'Escape'].includes(k)) return back()
      if (k === 'KeyP') view.classList.toggle('clean')
      if (k === 'Equal' || k === 'NumpadAdd') scale(0.82)
      if (k === 'Minus' || k === 'NumpadSubtract') scale(1.22)
    },
    step(dt, held) {
      const dx = Number(held('ArrowRight', 'KeyD')) - Number(held('ArrowLeft', 'KeyA'))
      const dy = Number(held('ArrowUp', 'KeyW')) - Number(held('ArrowDown', 'KeyS'))
      if (dx || dy || aspect !== camera.aspect) dirty = 0
      aspect = camera.aspect
      if (dirty > 62) return false
      if (!dirty) {
        angle += dt * dx * 1.27
        tilt = clampTilt(tilt + dt * dy * 0.73)
        const p = eye(angle, tilt, zoom, aspect)
        camera.position.set(p.x, p.y, p.z)
        camera.lookAt(p.focus.x, p.focus.y, p.focus.z)
        camera.fov = p.fov ?? 54
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()
      }
      dirty++
      return true
    },
    dispose() {
      camera.position.copy(original.position)
      camera.quaternion.copy(original.quaternion)
      camera.fov = original.fov
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      panel.classList.remove('fromAbove')
    },
  }
}

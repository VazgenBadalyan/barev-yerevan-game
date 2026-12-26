import { Vector2 } from 'three'

// Mouse down/up handles the left and right buttons independently. Pointer
// down/up alone only reports the first press and the final release of a chord.
// taken: this click only closes something, so no water follows it.
export function aimInput(canvas, focus, { canAim, canTurn, turn, taken = () => false }) {
  let drag = null,
    touch = null,
    heldAt = 0
  const pointer = (x, y) => new Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2)
  function release() {
    if (document.pointerLockElement === canvas) document.exitPointerLock()
  }
  function reset() {
    focus.cancel()
    drag = touch = null
    release()
  }
  function rotate(dx, dy) {
    const speed = focus.aiming ? 0.00255 : 0.0042
    turn(dx * speed, -dy * speed * 0.76)
  }
  canvas.addEventListener('contextmenu', (e) => e.preventDefault())
  canvas.addEventListener('mousedown', (e) => {
    if (!canTurn()) return
    if (e.button === 2 && canAim()) {
      e.preventDefault()
      drag = null
      focus.toggled = false
      focus.held = true
      try {
        const promise = canvas.requestPointerLock?.()
        promise?.catch(() => {}) // Retain ordinary mouse motion in embedded browsers.
      } catch {}
    } else if (e.button === 0) {
      if (focus.aiming && canAim()) {
        focus.trigger = true
        focus.queue()
      } else {
        drag = { x: e.clientX, y: e.clientY, moved: 0 }
        heldAt = performance.now()
      }
    }
  })
  document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement === canvas) {
      if (!focus.held) release()
    } else if (focus.held) reset()
  })
  window.addEventListener('mousemove', (e) => {
    if (!canTurn()) return
    if (focus.aiming) {
      if (focus.held || e.target === canvas) rotate(e.movementX, e.movementY)
    } else if (drag) {
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y
      drag.moved += Math.hypot(dx, dy)
      drag.x = e.clientX
      drag.y = e.clientY
      if (drag.moved > 5) rotate(dx, dy)
    }
  })
  window.addEventListener('mouseup', (e) => {
    if (e.button === 2) {
      focus.held = false
      focus.trigger = false
      release()
    }
    if (e.button === 0) {
      if (drag && drag.moved <= 5 && !focus.trigger) {
        if (canAim() && !taken()) focus.queue(pointer(e.clientX, e.clientY))
      }
      focus.trigger = false
      drag = null
    }
  })
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || !canTurn()) return
    e.preventDefault()
    canvas.setPointerCapture(e.pointerId)
    touch = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 }
  })
  canvas.addEventListener('pointermove', (e) => {
    if (touch?.id !== e.pointerId || !canTurn()) return
    const dx = e.clientX - touch.x,
      dy = e.clientY - touch.y
    touch.moved += Math.hypot(dx, dy)
    touch.x = e.clientX
    touch.y = e.clientY
    rotate(dx * 1.65, dy * 1.65)
  })
  canvas.addEventListener('pointerup', (e) => {
    if (touch?.id !== e.pointerId) return
    if (touch.moved < 8) {
      if (canAim() && !taken()) focus.queue(focus.aiming ? null : pointer(touch.x, touch.y))
    }
    touch = null
  })
  canvas.addEventListener('pointercancel', () => {
    touch = null
  })
  return {
    reset,
    get dragging() {
      return !!drag || !!touch || focus.aiming
    },
    get pointer() {
      return focus.trigger && drag ? pointer(drag.x, drag.y) : null
    },
    repeat() {
      if (drag && drag.moved <= 5 && performance.now() - heldAt > 180 && canAim() && !taken()) {
        focus.trigger = true
      }
      return focus.trigger
    },
  }
}

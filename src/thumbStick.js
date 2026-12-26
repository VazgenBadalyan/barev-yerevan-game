// The stick for walking and driving on a touch screen.
// The same rule as in tablet.css.
const tablet = '(pointer: coarse) and (min-width: 600px) and (min-height: 600px)'

// Where the thumb is, as steering from -1 to 1. A thumb `reach` away from the middle
// pushes fully, and one closer than `still` of that does not steer at all.
export function push(dx, dy, reach, still = 0) {
  const axis = (d) => {
    const part = Math.min(1, Math.abs(d) / reach)
    return part <= still ? 0 : (Math.sign(d) * (part - still)) / (1 - still)
  }
  const far = Math.hypot(dx, dy) / reach
  const hold = far > 1 ? 1 / far : 1
  return { x: axis(dx), y: axis(dy), far, knob: [(dx / reach) * hold, (dy / reach) * hold] }
}

// A tablet is held by its sides, so its stick comes to the thumb: it takes a touch
// next to it as well, with its middle where the thumb landed. Pushing well past the
// ring runs, which leaves the other thumb free to look around.
export function thumbStick(pad, stick, { canRun = () => true, wide = matchMedia(tablet) } = {}) {
  const knob = pad.firstElementChild
  let finger = null,
    middle,
    size
  function show(run) {
    stick.run = run
    pad.classList.toggle('running', run)
  }
  pad.onpointerdown = (e) => {
    // A touch can end without a word, when the page is covered for example.
    if (finger !== null && pad.hasPointerCapture(finger)) return
    knob.style.transform = pad.style.transform = 'none'
    const b = pad.getBoundingClientRect()
    finger = e.pointerId
    size = b.width
    middle = { x: b.left + b.width / 2, y: b.top + b.height / 2 }
    if (wide.matches) {
      // All of it stays on the screen.
      const edge = size / 2 + 8
      const x = Math.max(edge, e.clientX),
        y = Math.min(innerHeight - edge, e.clientY)
      pad.style.transform = 'translate(' + (x - middle.x) + 'px,' + (y - middle.y) + 'px)'
      middle = { x, y }
    }
    pad.setPointerCapture(e.pointerId)
    pad.onpointermove(e)
  }
  pad.onpointermove = (e) => {
    if (e.pointerId !== finger) return
    const q = push(e.clientX - middle.x, e.clientY - middle.y, size * 0.354, wide.matches ? 0.12 : 0)
    stick.x = q.x
    stick.y = q.y
    knob.style.transform = 'translate(' + q.knob.map((part) => part * size * 0.293 + 'px').join() + ')'
    show(wide.matches && canRun() && q.far > (stick.run ? 1.2 : 1.5))
  }
  function release() {
    finger = null
    stick.x = stick.y = 0
    show(false)
    knob.style.transform = pad.style.transform = 'none'
  }
  pad.onlostpointercapture = (e) => {
    if (e.pointerId === finger) release()
  }
  return { release }
}

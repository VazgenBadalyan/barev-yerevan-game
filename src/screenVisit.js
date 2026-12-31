// What the game knows about the big screen: when it is worth loading, when somebody can
// put a name on it, and where the camera is meanwhile. The rest is in bigScreen.js.
import { nearScreen, screenCode, screenPlace } from './screenSpot.js'

export const screenPrompt = 'Put a name on the screen'

export function screenVisit(tools) {
  let screen = null,
    asked = false,
    again = 0
  const far = (p) => Math.hypot(p.x - screenPlace.x, p.z - screenPlace.z)
  function bring() {
    asked = true
    screenCode()
      .then((code) => code.openScreen(tools))
      .then((q) => (screen = q))
      .catch(() => {
        // The square is fine without it. One more look in half a minute.
        asked = false
        again = performance.now() + 30000
      })
  }
  // Somebody came to see one name, so nothing waits for the first look at the square.
  if (tools.linked) screenCode().catch(() => {})
  // It is the first thing people see, so it is there before the picture opens.
  else if (tools.first) bring()
  return {
    get active() {
      return !!screen?.active
    },
    ready: (p) => !!screen?.ready && nearScreen(p),
    open: () => screen.open(),
    press: (k) => screen.press(k),
    view: (camera, dt) => screen.view(camera, dt),
    get screen() {
      return screen
    },
    update(dt, p) {
      const d = far(p)
      // The first greeting stays until somebody can read it.
      if (screen) return screen.update(tools.first && !tools.may() ? 0 : dt, d)
      if (!asked && d < 240 && tools.may() && performance.now() > again) bring()
    },
  }
}

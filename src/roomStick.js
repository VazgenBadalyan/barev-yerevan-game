// The stick for the places you visit on foot that hide the game's own buttons:
// the cinema, the parliament and the railway with its tunnel.
import { thumbStick } from './thumbStick.js'
import './roomStick.css'

const pushed = {
  KeyW: (stick) => -stick.y,
  KeyS: (stick) => stick.y,
  KeyA: (stick) => -stick.x,
  KeyD: (stick) => stick.x,
  ShiftLeft: (stick) => +stick.run,
}
// Those places ask which keys are down. The stick answers too: halfway is half a key.
export const withStick =
  (held, stick) =>
  (...codes) => {
    if (held(...codes)) return 1
    let most = 0
    for (const code of codes) if (pushed[code]) most = Math.max(most, pushed[code](stick))
    return most
  }

export function roomStick(stick, rooms) {
  const pad = document.createElement('div')
  pad.id = 'roomStick'
  pad.hidden = true
  pad.append(document.createElement('div'))
  document.body.append(pad)
  const grip = thumbStick(pad, stick)
  return {
    update() {
      const idle = !rooms.some((room) => room.steers)
      if (idle === pad.hidden) return
      pad.hidden = idle
      if (idle) grip.release()
    },
  }
}

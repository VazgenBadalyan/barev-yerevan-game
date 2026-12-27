// On the mountain you have the city's own buttons, in their own places. What they say
// follows what you do there, and two more stand at the top, where Yerevan has its
// messages and highlights.
const el = (id) => document.getElementById(id)

// hints is the city's: it names the keys and the round buttons.
export function mountainHud(hints) {
  const hud = el('hud'), actions = el('actions'), touch = el('touch')
  let before = ''
  return {
    // seated: in the taxi, with nothing to steer. still: a game has your hands.
    show({ driving = false, inside = false, still = false, seated = false, aim = false }) {
      const now = [driving, inside, still, seated, aim].join()
      if (now === before) return
      before = now
      hud.classList.add('mountain')
      hud.classList.toggle('still', still)
      hud.classList.toggle('seated', seated)
      hud.classList.toggle('interior', inside)
      hints(driving, false, inside)
      actions.hidden = inside || still || seated
      actions.classList.toggle('riding', driving)
      el('radio').hidden = !driving
      el('spray').hidden = el('aim').hidden = !aim
      // On a phone the prompt is the button. In a car the way out is one of its own.
      touch.classList.toggle('strolling', !driving)
      touch.classList.remove('looking')
      // A splash game in the city may have left Spray here.
      touch.querySelectorAll('button')[1].dataset.code = 'Space'
      el('toTrack').hidden = inside || still || seated
      el('hideAll').hidden = still || seated
    },
    hide() {
      before = ''
      hud.classList.remove('mountain', 'still', 'seated', 'interior')
      el('toTrack').hidden = el('hideAll').hidden = true
    },
  }
}

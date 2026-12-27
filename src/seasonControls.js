import { changeSeason, winter } from './season.js'
import './seasonControls.css'

// A single tap in the city. In the menu, choosing the current season again
// leaves it alone. Read the live position because it changes on entering a car.
export function seasonControls(quick, position, icon) {
  const names = ['Summer', 'Winter']
  function label(value) {
    return icon(value ? 'snowflake' : 'sunset') + '<span>' + names[value] + '</span>'
  }

  function refresh() {
    const value = winter.value
    quick.dataset.season = value
    quick.innerHTML = label(value)
    quick.title = value ? 'Switch to summer' : 'Switch to winter'
    quick.setAttribute('aria-label', quick.title)
  }

  quick.onclick = () => {
    changeSeason(position())
    refresh()
  }
  refresh()

  return function pauseSeasons(panel) {
    const group = panel.querySelector('.seasonOptions')
    // Up on the mountain there is no season to choose.
    if (!group) return
    for (const value of [1, 0]) {
      const button = document.createElement('button')
      button.type = 'button'
      button.dataset.season = value
      button.innerHTML = label(value)
      button.setAttribute('aria-pressed', value === winter.value)
      button.onclick = () => {
        changeSeason(position(), value)
        refresh()
        for (const other of group.children) other.setAttribute('aria-pressed', other === button)
      }
      group.append(button)
    }
  }
}

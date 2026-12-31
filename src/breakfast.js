import { service } from './servicePlan.js'
import { chime, mealSound } from './sound.js'
import { followLine } from './followLine.js'
import './breakfast.css'

const names = ['tomato', 'egg', 'parsley']
const icon = (i) => '<i class="ingredient ' + names[i] + '" aria-label="' + names[i] + '"></i>'
export function kitchen(id, leave) {
  let game = service(id),
    best = 0,
    last = '',
    closed = false
  const coffee = id === 'gata',
    stage = document.createElement('div')
  stage.id = 'cook'
  stage.setAttribute('role', 'dialog')
  stage.setAttribute('aria-label', coffee ? 'Gata and coffee' : 'Breakfast shift')
  stage.innerHTML =
    '<article><header><small>' +
    (coffee ? 'ԿՈՆԴ　/　KONDI HAYAT' : 'ՉԱՐԵՆՑ　/　NURYAN') +
    '</small><button data-key="Escape">Esc　Leave</button></header><h1>' +
    (coffee ? 'Gata & coffee' : 'Breakfast shift') +
    '</h1><div class="progress"></div><div class="counter">' +
    (coffee
      ? '<div class="cezve"><div class="brew"></div></div><div class="goldZone">Lift</div>'
      : '<div class="fall"></div><div class="pan"><i></i></div>') +
    '</div><h2 aria-live="polite"></h2><p></p><footer></footer></article>'
  // A direct jump can reach the kitchen before its street tile is drawn.
  // Use the board's in-game counter view while city simulation is paused.
  const path = 'textures/mission-' + id + '.jpg'
  stage.style.setProperty('--kitchen', 'url("' + (window.bundleFiles?.[path] || './' + path) + '")')
  document.body.append(stage)
  const find = (sel) => stage.querySelector(sel),
    msg = find('h2'),
    pan = find('.pan'),
    food = find('.fall'),
    foam = find('.brew')
  const follow = followLine('mission')
  find('article').append(follow)
  function end() {
    if (closed) return
    closed = true
    stage.remove()
    leave(best)
  }
  const button = (k, label) => '<button data-key="' + k + '">' + label + '</button>'
  function paint() {
    const { s } = game
    if (coffee) foam.style.height = 8 + 86 * s.level + '%'
    else {
      pan.style.left = ((s.lane + 0.5) * 100) / 3 + '%'
      food.style.top = s.level * 69 + '%'
    }
    const key = [s.started, s.feedback, s.step].join('/')
    if (last === key) return
    last = key
    if (s.feedback && s.wait === 0.65) {
      if (s.done) {
        best = Math.max(best, s.stars)
        chime(true)
      } else mealSound(s.level >= 1 && (coffee || s.lanes[s.lane] !== game.target()) ? 'splash' : 'plate')
    }
    if (!coffee)
      food.innerHTML = s.lanes
        .map(
          (i, n) =>
            '<button data-key="Digit' +
            (n + 1) +
            '" aria-label="Lane ' +
            (n + 1) +
            '">' +
            icon(i) +
            '</button>',
        )
        .join('')
    find('.progress').innerHTML = Array.from(
      { length: s.total },
      (_, j) => '<i class="' + (s.step > j ? 'filled' : '') + '"></i>',
    ).join('')
    msg.textContent = s.done
      ? '★'.repeat(s.stars) +
        '☆'.repeat(3 - s.stars) +
        '　' +
        (coffee ? 'Coffee is served' : 'Breakfast is served')
      : s.feedback || (coffee ? 'Lift when the foam reaches gold' : 'Catch the ' + names[game.target()])
    find('p').textContent = s.done
      ? s.misses
        ? s.misses + ' missed. Another round is on the house.'
        : 'Perfect! The cook wants your recipe.'
      : coffee
        ? 'Three rises. Each one comes faster.'
        : 'Slide the pan with A and D, or tap a lane.'
    follow.hidden = !s.done
    find('footer').innerHTML = s.done
      ? button('KeyE', 'E　Back to the city') + button('KeyR', 'R　Play again')
      : !s.started
        ? button('KeyE', 'E　Start')
        : coffee
          ? button('KeyE', 'E　Lift off the heat')
          : [0, 1, 2]
              .map((j) => button('Digit' + (j + 1), j + 1 + '　' + ['Left', 'Middle', 'Right'][j]))
              .join('')
  }
  function press(k) {
    if (k === 'Escape') return end()
    if (game.s.done) {
      if (['Enter', 'KeyE', 'Space'].includes(k)) return end()
      if (k === 'KeyR') game = service(id)
    } else game.press(k)
    paint()
  }
  stage.onclick = (e) => {
    const btn = e.target.closest('[data-key]')
    if (btn) press(btn.dataset.key)
  }
  paint()
  return {
    press,
    tick(dt) {
      game.tick(dt)
      paint()
    },
  }
}

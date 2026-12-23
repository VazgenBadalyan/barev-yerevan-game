import { capacity, rechargeTime } from './focus.js'

// Its own, because hud.js brings the whole city with it.
const el = (id) => document.getElementById(id)

export function focusHud() {
  const reticle = el('reticle'),
    meter = el('charge'),
    count = el('cells'),
    label = el('chargeText')
  const aim = el('aim'),
    status = el('hud')
  const action = el('cellAction')
  const ticks = Array.from({ length: capacity }, () => el('cellBar').appendChild(document.createElement('i')))
  // The buttons at the top take one row, or several when the window is narrow.
  const top = el('status')
  const place = () => {
    const under = Math.max(...Array.from(top.children, (q) => q.getBoundingClientRect().bottom))
    if (under > 0) meter.style.setProperty('--under', Math.round(under) + 'px')
  }
  window.addEventListener('resize', place)
  return function display(focus, sight, speed, enabled, driving) {
    const visible = enabled && focus.active
    const aiming = enabled && focus.aiming
    reticle.hidden = !aiming
    if (visible && meter.hidden) place()
    meter.hidden = !visible
    status.classList.toggle('focused', aiming)
    el('game').classList.toggle('focused', aiming)
    aim.setAttribute('aria-pressed', String(aiming))
    if (!visible) return
    if (aiming) {
      const gap = 5 + focus.bloom * 11 + Math.min(4, speed * 0.73)
      reticle.style.setProperty('--gap', gap + 'px')
      reticle.classList.toggle(
        'onTarget',
        !!(
          sight?.duck ||
          sight?.coals ||
          sight?.note ||
          sight?.victim ||
          sight?.target ||
          sight?.vehicle ||
          sight?.obstacle?.parts
        ),
      )
      reticle.classList.toggle('blocked', !!sight?.blocked)
      reticle.classList.toggle('refill', focus.recharge > 0)
    }
    const charging = focus.recharge > 0
    const progress = charging ? 1 - focus.recharge / rechargeTime : focus.remaining / capacity
    count.textContent = String(focus.remaining).padStart(2, '0')
    meter.classList.toggle('low', focus.remaining <= 3)
    meter.classList.toggle('charging', charging)
    label.textContent = charging ? 'Refilling…' : 'Vardavar'
    action.hidden = !aiming || charging
    action.textContent =
      focus.remaining < capacity ? 'R  Refill water' : driving ? 'Aim  /  Drive' : 'C  Switch shoulder'
    for (const [i, tick] of ticks.entries()) tick.classList.toggle('lit', i < Math.round(progress * capacity))
  }
}

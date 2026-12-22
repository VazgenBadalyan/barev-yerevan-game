import { dinnerTable } from './khinkali.js'
import { chime, mealSound } from './sound.js'
import './lavash.css'
import { sipWindows as goals, sipResult } from './broth.js'
import { dialogue } from './lavashDialogue.js'

const asset = (name) => window.bundleFiles?.[name] || './' + name

export function supper(done, reaction) {
  const el = document.createElement('section')
  el.id = 'supper'
  el.setAttribute('role', 'dialog')
  el.setAttribute('aria-label', 'Khinkali with Armen')
  el.innerHTML = `
 <header><b>ԼԱՎԱՇ</b><span>21 TUMANYAN</span></header><button id="leave">Esc　 Back to Armen</button>
 <footer><small></small><h2 aria-live="polite"></h2><div class="broth"><i></i><em></em></div>
 <button id="bite"></button></footer>`
  document.body.append(el)
  const get = (s) => el.querySelector(s)
  const button = get('#bite'),
    line = get('h2'),
    label = get('small'),
    meter = get('.broth')
  const table = dinnerTable(asset('textures/lavash-table.png'))
  let phase,
    t = 0,
    elapsed = 0,
    index = 0,
    perfect = 0,
    result = null,
    mishaps = 0,
    cutaway = false,
    sip = 0,
    holding = false
  function change(next, speech, action, caption) {
    phase = next
    elapsed = 0
    el.dataset.phase = phase
    label.textContent = caption || 'ԽԻՆԿԱԼԻ　 /　 ' + (index + 1) + ' OF 3'
    line.textContent = speech
    button.hidden = !action
    if (action) button.innerHTML = '<kbd>' + (phase === 'sip' ? 'SPACE' : 'E') + '</kbd> ' + action
    meter.hidden = phase !== 'sip'
    const [lo, hi] = goals[index]
    get('i').style.left = lo * 100 + '%'
    get('i').style.width = (hi - lo) * 100 + '%'
  }
  change('plate', 'Take one by the knot.', 'Pick up')
  mealSound('plate')
  function leave() {
    if (!el.isConnected) return
    el.remove()
    table.dispose()
    done(phase === 'end' ? perfect + 1 : 0)
  }
  function press(k) {
    if (k === 'Escape') return leave()
    if (!['KeyE', 'Space', 'Enter'].includes(k) || holding) return
    if (phase === 'plate') {
      change('lift', 'A little bite on the side. Keep the broth in.', 'Bite')
    } else if (phase === 'lift' && elapsed > 0.32) {
      mealSound('bite')
      change('sip', 'Hold to sip. Release in the gold.', 'Hold to sip')
    } else if (phase === 'sip') {
      holding = k
      mealSound('sip')
      line.textContent = 'Release in the gold!'
    }
  }
  function release(k) {
    if (!holding || k !== holding) return
    holding = false
    const [lo] = goals[index]
    result = sipResult(index, sip)
    const spilled = result !== 'clean'
    if (spilled) mishaps++
    else perfect++
    mealSound(spilled ? 'splash' : 'gulp')
    change(
      'finish',
      !spilled
        ? (mishaps ? 'There you go! Every drop.' : ['Every drop. That’s how it’s done.', 'You’ve done this before!', 'Clean shirt. Respect.'][index])
        : sip < lo
          ? ['Your shirt got the first sip!', 'That one got away!', 'One for the table.'][mishaps - 1]
          : ['Whoa! Let it cool a little.', 'Straight through the other side!', 'That last drop fought back.'][mishaps - 1],
      null,
      spilled ? 'ՎԱ՜Յ   /   SPILL' : 'ԱՊՐԵՍ   /   PERFECT SIP',
    )
  }
  button.onpointerdown = (e) => {
    e.preventDefault()
    button.setPointerCapture(e.pointerId)
    press('Space')
  }
  button.onlostpointercapture = button.onpointerup = button.onpointercancel = () => release('Space')
  button.onclick = (e) => {
    if (!e.detail) press('Enter')
  }
  get('#leave').onclick = leave
  return {
    press,
    release,
    blur() {
      if (holding) release(holding)
    },
    tick(dt) {
      elapsed += dt
      t += dt
      const spilled = result && result !== 'clean'
      if (phase === 'finish' && spilled && index < 2 && elapsed >= 1.43 && elapsed < 3.43) {
        if (!cutaway) {
          label.textContent = 'ԱՐՄԵՆ　 /　 ARMEN'
          line.textContent = mishaps === 1 ? dialogue.hot[0] : 'I’ll just leave the napkins here.'
        }
        reaction(dt, elapsed - 1.43, !cutaway, mishaps)
        cutaway = true
        return
      }
      if (phase === 'finish' && elapsed > (spilled && index < 2 ? 3.42 : 1.83)) {
        if (index === 2) {
          chime(perfect === 3)
          phase = 'end'
          return leave()
        } else {
          index++
          sip = 0
          cutaway = false
          result = null
          mealSound('plate')
          change(
            'plate',
            index === 2 ? 'Last one. A little more broth in this one.' : 'Ready for another?',
            'Pick up',
          )
        }
      }
      if (phase === 'sip') {
        if (holding) sip = Math.min(1, sip + dt / (1.53 - index * 0.095))
        get('em').style.left = sip * 100 + '%'
        if (sip >= 1) release(holding)
      }
      if (table.draw(dt, t, index, phase, sip, elapsed, result)) mealSound('drip')
    },
  }
}

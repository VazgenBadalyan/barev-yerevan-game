import { english } from './words.js'
import './vardavar.css'
import { crowdReply } from './crowdReply.js'
import { splashReplies } from './splashReplies.js'
import { V, camera } from './engine.js'
import { waterFight, rounds, range, keepInside, splashRange } from './vardavarPlan.js'
import { waterScene } from './waterScene.js'
import { chime, splashSound } from './sound.js'
import { tally } from './counting.js'
import { followLine } from './followLine.js'

const drop =
  '<svg viewBox="0 0 24 28" fill="currentColor" aria-hidden="true"><path d="M12 0C10 4 2 12 2 17a10 10 0 1 0 20 0C22 12 14 4 12 0Z"/><path fill="none" stroke="white" stroke-linecap="round" stroke-width="2" d="M6 16q-1 5 4 6"/></svg>'
const byId = (id) => document.getElementById(id)
const text = (node, value) => {
  if (english(node) !== value) node.textContent = value
}
const intro = `
  <div class="v-brand">
    <svg class="v-sun" viewBox="0 0 60 60" fill="none" aria-hidden="true">
    <path d="M3 37Q29 7 24 1Q54 20 56 36" fill="#1ac1f9"/>
    <circle cx="32" cy="30" r="15" fill="#ffca37"/>
    <path d="M2 36Q8 29 19 34T40 34T59 34V44Q42 57 29 55T2 36" fill="#22caf0"/>
    <path d="M2 35Q11 30 19 34T40 34T58 34 M7 44Q13 40 21 44T41 44T54 43" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>
    <div><small>ՎԱՐԴԱՎԱՌ</small><b>Vardavar</b></div>
  </div>
  <div class="v-site"><b id="v-step"></b><span id="v-site"></span></div>
  <div class="v-score"><span>Soaked</span><b id="v-count"></b><time id="v-time"></time><span>You</span><div id="v-wet">${drop.repeat(5)}</div></div>
  <div id="v-task"></div><div id="v-lens"></div>
  <div id="v-hello" hidden><b>Tatik</b> «Բալե՜ս, մի քիչ ջո՞ւր»</div>
  <div id="v-marks">${('<i>' + drop + '</i>').repeat(11)}</div>
  <div id="v-combo"></div>
  <div id="v-message" aria-live="polite"></div>
  <div id="v-danger"></div>
  <div id="v-actions">
    <div id="v-brief"></div>
    <div class="v-bar">
      <button id="v-shot"><kbd>K</kbd><div><b id="v-trigger">Hold to spray</b><div id="v-ammo">${'<i></i>'.repeat(8)}</div></div></button>
      <button id="v-bucket"><kbd>E</kbd><div><b>Bucket</b><span id="v-reach"></span></div></button>
      <span class="v-keys"><b>WASD</b> Dodge &nbsp; <b>Drag</b> Turn &nbsp; <b>R</b> Refill</span>
    </div>
  </div>
  <div id="v-card" hidden><small id="v-kicker"></small><strong id="v-result"></strong><p id="v-report"></p>
    <button id="v-next"></button><button id="v-leave">Leave festival</button>
  </div>`
export function createVardavar({ request, record, player, enter, exit, award, canvas, held }) {
  const hud = byId('hud'),
    panel = document.createElement('section')
  panel.id = 'vardavar'
  panel.hidden = true
  panel.innerHTML = intro
  hud.append(panel)
  const replies = crowdReply(panel, camera), lines = splashReplies()
  const el = (id) => byId('v-' + id)
  const marks = Array.from(el('marks').children)
  const ammo = Array.from(el('ammo').children)
  const follow = followLine('mission')
  el('card').append(follow)
  const wet = Array.from(el('wet').children)
  const projected = V()
  const lens = el('lens')
  for (let i = 0; i < 28; i++) {
    const d = document.createElement('i')
    d.style.cssText =
      'left:' +
      ((i * 37) % 100) +
      '%;top:' +
      ((i * 29) % 97) +
      '%;width:' +
      (7 + (i % 7) * 5) +
      'px;animation-delay:' +
      -i * 0.014 +
      's'
    lens.append(d)
  }
  let tapped = null,
    game,
    view,
    heldSpray = false,
    single = false,
    bucket = false,
    mouse = null,
    paused = false,
    heldTime = 0,
    msgTime = 0,
    fade = 0,
    lock = 0
  function clear() {
    single = bucket = heldSpray = false
    tapped = mouse = null
  }
  function hide() {
    game = null
    replies.clear()
    clear()
    paused = false
    hud.classList.remove('water-day')
    panel.hidden = true
    view.hide()
    exit()
  }
  function start(index = 0, onFoot) {
    const site = rounds[index], spot = site.start
    const destination = onFoot && index === 0 ? { ...spot, x: onFoot.x, z: onFoot.z } : spot
    if (request(destination, site.name, () => start(index, onFoot && destination))) return
    if (!index) tally('mission started', { mission: 'vardavar' })
    clear()
    replies.clear()
    game = waterFight(index, lines, !!onFoot)
    msgTime = fade = lock = 0
    paused = false
    hud.classList.add('water-day')
    panel.hidden = false
    panel.classList.remove('decision')
    el('card').hidden = true
    el('lens').classList.remove('splash')
    el('brief').textContent = game.site.brief
    el('step').textContent = '0' + (index + 1) + ' / 03'
    el('site').textContent = game.site.name
    el('danger').textContent = ''
    el('message').textContent = ''
    el('combo').textContent = ''
    enter(destination)
    view ??= waterScene(player)
    view.reset(game)
  }
  function bestTime(time, won) {
    const key = 'yerevan.vardavar.time.' + game.index
    try {
      const previous = Number(localStorage.getItem(key))
      if (won && (previous <= 0 || time < previous)) {
        localStorage.setItem(key, time.toFixed(2))
        return ' · New best ' + time.toFixed(1) + 's'
      }
      if (won && previous > 0) return ' · Best ' + previous.toFixed(1) + 's'
    } catch {}
    return ''
  }
  function decide() {
    clear()
    const { phase, score, site, hits, best, avoided, index, prize } = game
    const won = phase === 'won'
    el('card').hidden = false
    panel.classList.add('decision')
    follow.hidden = paused || !won || index !== 2
    el('kicker').textContent = site.hy + '   /   ' + (index + 1) + ' of 3'
    el('result').textContent = paused
      ? 'Water break'
      : won
        ? index === 2
          ? 'Vardavar champion!'
          : 'Ապրե՜ս։'
        : hits >= 5
          ? index === 2
            ? 'Tatik wins!'
            : 'Soaked through!'
          : 'Time’s up!'
    el('report').textContent = paused
      ? 'Aim for orange drops. Leave the rings before the water lands. Five hits and you’re out.'
      : score +
        ' soaked · ' +
        avoided +
        ' dodged · Best chain ×' +
        best +
        (won ? ' · +֏' + prize.toLocaleString('en-US') : '')
    el('report').textContent += bestTime(45 - game.time, won)
    if (!paused) {
      const sendoff = [
        'Lilit · “Race you to Cascade!”',
        'Lilit · “My tatik has a bigger bucket.”',
        'Tatik · “Բալե՜ս, I saved you a dry towel.”',
      ]
      const tip = [
        'Step out of the orange ring before it fills.',
        'Catch two orange drops with one bucket.',
        'When Tatik leans out, keep moving.',
      ]
      const retry = game.skill ? 'Three spray hits charge a super bucket.' : tip[index]
      el('report').prepend(won ? sendoff[index] : retry, document.createElement('br'))
    }
    el('next').textContent =
      (paused
        ? 'Resume'
        : won
          ? index < 2
            ? 'Next · ' + rounds[index + 1].name
            : 'Play again'
          : 'Try again') + '  ↵'
  }
  function resume() {
    paused = false
    el('card').hidden = true
    panel.classList.remove('decision')
    clear()
  }
  function next() {
    if (lock > 0) return
    if (paused) return resume()
    if (game.phase === 'won') return start((game.index + 1) % 3)
    if (game.phase === 'lost') return start(game.index)
    game.start()
  }
  function press(code) {
    if (code === 'Escape') {
      if (paused) return resume()
      if (game.phase === 'lost' || game.phase === 'won') return hide()
      paused = true
      return decide()
    }
    if (code === 'Enter' || code === 'NumpadEnter') return next()
    if (paused) return
    if (code === 'KeyK') single = true
    if (code === 'KeyE') bucket = true
    if (code === 'KeyR') game.charge()
  }
  function message(line) {
    text(el('message'), line)
    msgTime = 1.42
  }
  function event(e) {
    if (e.type === 'torrent') {
      splashSound('bell')
      message('Super bucket ready!   E')
    }
    if (e.type === 'bucket' && e.powered) splashSound('splash', 0.75)
    if (e.type === 'tatik') splashSound('bell')
    if (e.type === 'far') message('Move closer for a bucket splash')
    if (e.type === 'shot') splashSound('jet', game.combo)
    if (e.type === 'soak') {
      replies.say(e.actor, e.reply)
      splashSound('splash', e.bucket ? 0.65 : 0.33)
      if (e.bucket) message('Bucket splash  +' + e.hits)
    }
    if (e.type === 'full') splashSound('pump')
    if (e.type === 'land') {
      splashSound('splash', e.hit ? 1 : 0.28)
      if (e.hit) {
        fade = 1.35
        lens.classList.remove('splash')
        void lens.offsetWidth
        lens.classList.add('splash')
        message(e.atk.big ? '«Բալե՛ս, մի քիչ էլ»  +2' : 'You got splashed!')
      } else message(e.atk.big ? 'Dodged Tatik’s bucket!' : 'Nice dodge!')
    }
    if (e.type === 'won' || e.type === 'lost') {
      if (game.prize) {
        award(game.prize)
        record?.(game.index + 1)
        chime(true)
      } else splashSound('splash')
      lock = 0.6
      decide()
    }
  }
  function select(p) {
    let aim,
      rank = Infinity
    camera.updateMatrixWorld()
    for (const a of game.actors) {
      if (!a.rival) continue
      const d = range(a, p)
      projected.set(a.x, 1.97, a.z).project(camera)
      const { x, y, z } = projected
      const m = marks[a.index]
      m.hidden =
        a.dry > 0 || Math.abs(x) > 0.99 || Math.abs(y) > 0.91 || z >= 1 || z <= -1 || d < 0.72 || d >= 21
      if (m.hidden) continue
      m.style.transform =
        'translate(' +
        Math.round(innerWidth * (0.5 + 0.5 * x)) +
        'px,' +
        Math.round(innerHeight * (0.5 - 0.5 * y)) +
        'px)'
      const cursor = tapped || mouse
      const cost = cursor
        ? Math.hypot(
            innerWidth * (0.5 + 0.5 * x) - cursor.x,
            innerHeight * (0.5 - 0.5 * y) + (0.71 * innerHeight) / (d + 4) - cursor.y,
          )
        : Math.abs(x) + d * 0.016 + Math.abs(y) * 0.14
      if (cursor && cost > Math.max(46, innerHeight * 0.068 + (innerHeight * 0.82) / (d + 4))) continue
      if (cost < rank) {
        rank = cost
        aim = a
      }
      m.className = a.throwing ? 'primed' : ''
    }
    if (aim) marks[aim.index].classList.add('locked')
    return aim
  }
  function display(p) {
    const { score, time, site, combo, hits, attacks, water, reload, cooldown, actors, phase } = game
    text(el('count'), score + ' / ' + site.goal)
    text(el('time'), '0:' + String(Math.ceil(time)).padStart(2, '0'))
    text(el('trigger'), reload ? 'Refilling…' : phase === 'ready' ? 'Hold to spray' : 'Spray')
    text(el('combo'), combo > 1 ? '×' + combo + '  Splash streak' : '')
    const count = actors.filter(
      (a) => a.rival && !a.dry && range(a, p) <= (game.torrent ? 11 : splashRange),
    ).length
    el('bucket').classList.toggle('torrent', game.torrent)
    text(el('bucket').querySelector('b'), game.torrent ? 'Super bucket' : 'Bucket')
    text(el('reach'), cooldown ? cooldown.toFixed(1) + ' s' : count ? count + ' in reach' : 'Get closer')
    el('bucket').classList.toggle('ready', !!count && !cooldown)
    el('brief').hidden = phase !== 'ready'
    const task = el('task')
    task.hidden = phase !== 'play'
    task.classList.toggle('done', game.skill)
    text(
      task,
      game.skill
        ? '✓  ' + ['Dodged', 'Double splash', 'Dodged Tatik'][game.index]
        : ['Dodge an orange ring', 'Bucket 2 at once · E', 'Dodge Tatik’s bucket'][game.index],
    )
    const danger =
      attacks.find((a) => a.big && range(a, p) < a.r) || attacks.find((a) => range(a, p) < a.r) || attacks[0]
    text(
      el('danger'),
      danger ? (danger.big ? 'Tatik!   ' : '') + (range(danger, p) < danger.r ? 'Dodge!' : 'Clear!') : '',
    )
    el('danger').classList.toggle('safe', !!danger && range(danger, p) >= danger.r)
    wet.forEach((w, i) => w.classList.toggle('full', hits > i))
    ammo.forEach((w, i) => w.classList.toggle('full', i < (reload ? 8 * (1 - reload / 1.8) : water)))
  }
  function update(dt, p, heading) {
    if (!game) return
    if (paused) {
      view.pause()
      return
    }
    const frozen = game.phase === 'lost' || game.phase === 'won'
    lock = Math.max(0, lock - dt)
    if ((msgTime -= dt) <= 0) text(el('message'), '')
    if ((fade -= dt) <= 0) lens.classList.remove('splash')
    const aim = frozen ? null : select(p)
    const cursor = tapped || mouse
    let miss = null
    if (cursor && !aim && !frozen) {
      const direction = V((cursor.x * 2) / innerWidth - 1, 1 - (cursor.y * 2) / innerHeight, 0.5)
        .unproject(camera)
        .sub(camera.position)
        .normalize()
      const distance = direction.y < 0 ? Math.min(19, (camera.position.y - 0.07) / -direction.y) : 19
      miss = direction.multiplyScalar(distance).add(camera.position)
    }
    const firing = single || heldSpray || held('KeyK') || !!(mouse && performance.now() - heldTime >= 180)
    game.tick(dt, p, aim, firing, bucket, miss)
    const preview = game.index === 2 && game.phase === 'ready' && game.clock < 2.7
    el('marks').hidden = preview
    el('hello').hidden = !preview || game.clock > 1.99
    single = bucket = false
    tapped = null
    const events = game.events.splice(0)
    view.update(game, dt, p, heading, events)
    for (const e of events) event(e)
    replies.update(dt, frozen)
    display(p)
  }
  canvas.addEventListener('mousedown', (e) => {
    if (!game || e.button !== 0 || paused) return
    heldTime = performance.now()
    mouse = { x: e.clientX, y: e.clientY }
  })
  window.addEventListener('mousemove', (e) => {
    if (mouse && Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y) > 6) mouse = null
  })
  window.addEventListener('mouseup', (e) => {
    if (!mouse || e.button !== 0) return
    if (performance.now() - heldTime < 280) {
      single = true
      tapped = mouse
    }
    mouse = null
  })
  window.addEventListener('blur', clear)
  document.addEventListener('visibilitychange', clear)
  el('shot').onpointerdown = (e) => {
    el('shot').setPointerCapture(e.pointerId)
    heldSpray = single = true
  }
  el('shot').onlostpointercapture = () => {
    heldSpray = false
  }
  el('bucket').onclick = () => {
    bucket = true
  }
  el('next').onclick = next
  el('leave').onclick = hide
  return {
    start,
    update,
    press,
    hide,
    clear,
    get active() {
      return !!game
    },
    get frozen() {
      return paused || game?.phase === 'lost' || game?.phase === 'won'
    },
    get state() {
      return game
    },
    constrain(p) {
      keepInside(game.site, p)
    },
  }
}

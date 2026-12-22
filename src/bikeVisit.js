import { camera, renderer, scene, withSeed } from './engine.js'
import { chime, actionSound } from './sound.js'
import { bikeRound, crowdMoment, sauceMoment, stride } from './bikePlan.js'
import { bikeScene } from './bikeScene.js'
import './bike.css'

export function bikeVisit(player, world, money, reset) {
  const round = bikeRound(),
    { s } = round
  const panel = document.createElement('section')
  panel.id = 'bikeVisit'
  panel.hidden = true
  panel.innerHTML = `<header><div><small>ԲԱՂՐԱՄՅԱՆ &nbsp; / &nbsp; OPEN DAY</small><strong>Lunch rush</strong></div>
 <button data-bike="Escape">Esc &nbsp; Exit</button></header>
 <aside><canvas aria-label="Your group selfie"></canvas><button data-bike="KeyP">P &nbsp; Save selfie</button></aside>
 <footer><strong aria-live="polite"></strong><div class="pace"><i></i></div><button data-bike="KeyE"></button></footer>`
  document.body.appendChild(panel)
  const title = panel.querySelector('header strong'),
    note = panel.querySelector('footer strong'),
    button = panel.querySelector('footer button')
  const gauge = panel.querySelector('.pace'),
    bar = gauge.firstElementChild
  const memory = panel.querySelector('aside'),
    picture = memory.querySelector('canvas')
  const hud = document.getElementById('hud')
  let stage,
    saved,
    shot,
    feedback = '',
    when = 0
  function load() {
    stage ??= withSeed(1342, () => bikeScene(player))
  }
  function close() {
    if (!saved) return
    player.pos.copy(saved.pos)
    player.group.rotation.copy(saved.rot)
    player.obj.visible = saved.visible
    camera.fov = saved.fov
    camera.updateProjectionMatrix()
    hud.hidden = saved.hud
    panel.hidden = true
    round.stop()
    shot = saved = null
    stage.reset()
    stage.hide()
    reset()
  }
  function update() {
    const ride = s.phase === 'ride',
      selfie = s.phase === 'selfie',
      food = s.phase === 'sauce',
      done = s.phase === 'done'
    title.textContent = ride
      ? 'Lunch rush  ·  ' + s.hits + ' / 5'
      : selfie
        ? 'One more person!'
        : done
          ? 'Lunch rush  ·  ' + s.result + ' / 1,000'
          : 'Extra garlic'
    note.textContent = ride
      ? 'Run with Suren. Tap in the gold zone on each pass.'
      : selfie
        ? 'Everyone squeezes in when the bar fills. Catch all four!'
        : food
          ? (s.framed ? 'All four! ' : 'The others want a retake! ') + 'Catch the garlic sauce in the middle.'
          : done
            ? (s.clean ? '“Half for you, ախպեր ջան.”' : '“Was I filming myself chewing the whole time?”') +
              '   + ֏' +
              s.paid
            : '“Wait… is that still recording?”'
    memory.hidden = !done
    button.hidden = s.phase === 'bite' || selfie
    button.textContent = ride
      ? 'E   Sprint'
      : selfie
        ? 'E   Take selfie'
        : food
          ? 'E   Pass a napkin'
          : 'E   Race again'
    gauge.hidden = done || s.phase === 'bite'
    gauge.classList.toggle('groupShot', selfie)
  }
  function start() {
    load()
    stage.reset()
    round.start()
    feedback = ''
    panel.hidden = false
    hud.hidden = true
    update()
  }
  function press(k) {
    if (k === 'Escape') return close()
    if (k === 'KeyP' && s.phase === 'done') {
      const a = document.createElement('a')
      a.download = 'Baghramyan-selfie.jpg'
      a.href = picture.toDataURL('image/jpeg', 0.94)
      a.click()
      return
    }
    if (k !== 'KeyE' && k !== 'Space') return
    if (s.phase === 'done') return start()
    const instant = { ...s },
      event = round.tap()
    if (!event) return
    if (event === 'capture') shot = instant
    if (event === 'hit' || event === 'miss') {
      feedback = event === 'hit' ? 'In stride!' : 'Off beat'
      when = s.t
    }
    if (event === 'hit' || event === 'capture') actionSound('confirm')
    if (event === 'bite') actionSound('bite')
    update()
  }
  panel.onclick = (e) => {
    const b = e.target.closest('[data-bike]')
    if (b) {
      b.blur()
      press(b.dataset.bike)
    }
  }
  return {
    get active() {
      return s.phase !== 'off'
    },
    get phase() {
      return s.phase
    },
    begin() {
      if (saved) return
      saved = {
        pos: player.pos.clone(),
        rot: player.group.rotation.clone(),
        visible: player.obj.visible,
        hud: hud.hidden,
        fov: camera.fov,
      }
      start()
    },
    press,
    close,
    idle(p, dt) {
      if (Math.abs(p.x + 6472) > 62 || Math.abs(p.z - 2300) > 82) return stage?.hide()
      load()
      stage.idle(dt)
    },
    tick(dt, time) {
      const previous = s.phase
      if (!shot) round.tick(dt)
      if (previous !== s.phase) {
        if (s.phase === 'done') {
          if (s.paid) money(s.paid)
          chime(s.result >= 750)
        }
        update()
      }
      if (s.phase === 'selfie') button.hidden = s.t < 0.62
      if (s.phase === 'ride') button.textContent = feedback && s.t - when < 0.43 ? feedback : 'E   Sprint'
      const dial =
        s.phase === 'ride' ? (s.t / stride) % 1 : s.phase === 'selfie' ? crowdMoment(s.t) : sauceMoment(s.t)
      bar.style.left = 100 * dial + '%'
      stage.pose(shot || s, shot ? 0 : dt)
      world(camera, time)
      renderer.render(scene, camera)
      if (shot) {
        const source = renderer.domElement
        picture.width = source.width
        picture.height = source.height
        picture.getContext('2d').drawImage(source, 0, 0)
        shot = null
      }
    },
  }
}

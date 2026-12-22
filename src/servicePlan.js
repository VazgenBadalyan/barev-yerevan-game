// Service at the two cafés. Catch only the requested ingredient, or
// take the coffee off the heat before the foam overflows the rim.
export function service(id, random = Math.random) {
  const coffee = id === 'gata',
    recipe = [0, 0, 0, 1, 1, 2]
  const s = {
    coffee,
    step: 0,
    total: coffee ? 3 : recipe.length,
    time: 0,
    lane: 1,
    lanes: [0, 1, 2],
    level: 0,
    misses: 0,
    feedback: '',
    wait: 0,
    done: false,
    stars: 0,
    started: false,
  }
  const target = () => recipe[s.step]
  function next() {
    s.level = 0
    s.time = 0
    if (!coffee) {
      const a = Math.floor(random() * 3),
        b = random() < 0.5 ? 1 : 2
      s.lanes = [a, (a + b) % 3, (a + 2 * b) % 3]
    }
  }
  next()
  function settle(ok) {
    if (ok) s.step++
    else s.misses++
    s.wait = 0.65
    s.feedback = ok
      ? coffee
        ? ['Nice foam!', 'One more rise.', 'Սուրճն անուշ լինի։'][s.step - 1]
        : 'In the pan!'
      : coffee
        ? s.level >= 1
          ? 'On the stove again! Wait for gold.'
          : 'Too soon. Let it rise.'
        : 'Wrong ingredient! Try again.'
    if (s.step === s.total) {
      s.done = true
      s.stars = s.misses === 0 ? 3 : s.misses < 3 ? 2 : 1
    }
  }
  function tick(dt) {
    if (!s.started || s.done) return
    if (s.wait > 0) {
      s.wait = Math.max(0, s.wait - dt)
      if (!s.wait) {
        next()
        s.feedback = ''
      }
      return
    }
    s.time += dt
    s.level =
      Math.min(1, s.time / (coffee ? 2.5 - 0.445 * s.step : 2.05 - 0.157 * s.step)) ** (coffee ? 1.6 : 1)
    if (s.level === 1) settle(!coffee && s.lanes[s.lane] === target())
  }
  function press(code) {
    if (s.done) return
    if (!s.started) {
      if (['KeyE', 'Space', 'Enter'].includes(code)) s.started = true
      return
    }
    if (coffee) {
      if (!s.wait && ['KeyE', 'Enter', 'Space'].includes(code)) settle(s.level >= 0.69 && s.level <= 0.91)
    } else if (/^Digit[1-3]$/.test(code)) s.lane = Number(code.slice(-1)) - 1
    else if (code === 'ArrowLeft' || code === 'KeyA') s.lane = Math.max(0, s.lane - 1)
    else if (code === 'ArrowRight' || code === 'KeyD') s.lane = Math.min(2, s.lane + 1)
  }
  return { s, tick, press, target }
}

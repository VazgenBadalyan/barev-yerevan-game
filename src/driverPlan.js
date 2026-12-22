// Drop pins on the outbound carriageways, with a separate waiting point
// on each pavement and a view into the square on the far side of the road.
export const stands = [
  {
    name: 'Parliament',
    hy: 'Ազգային ժողով',
    x: -6466.86,
    z: 2279.8,
    yaw: 1.741,
    wait: [-6474.15, 2283.87],
    view: [-6486, 2402, 14],
    lens: [8.2, 2.31, 0],
  },
  {
    name: 'Cascade',
    hy: 'Կասկադ',
    x: -5971.8,
    z: 2630.1,
    yaw: 1.643,
    wait: [-5969.64, 2633.88],
    view: [-5958, 2417, 37],
    lens: [9.4, 2.73, 1.24],
  },
  {
    name: 'Saint Anna',
    hy: 'Սուրբ Աննա',
    x: -5716.87,
    z: 3110.29,
    yaw: 2.358,
    wait: [-5719.48, 3112.66],
    view: [-5653, 3063, 16],
    lens: [7.15, 2.07, 3.72],
  },
  {
    name: 'Moscow Cinema',
    hy: 'Կինո Մոսկվա',
    x: -5856.92,
    z: 3351.91,
    yaw: -2.409,
    wait: [-5851.15, 3356.77],
    view: [-5811, 3357, 12],
    lens: [8.9, 3.12, 0],
  },
]
export const fares = [
  {
    name: 'Lilit',
    role: 'Photographer',
    style: 2,
    tile: 3,
    shirt: 0xd0a86d,
    base: 800,
    seconds: 86,
    line: 'I told the bride I was at the Cascade. Can we make that true in 55 seconds?',
    ask: 'Get there in 55 s',
    bonus: 400,
    limit: 55,
    success: 'Made it! I can still pretend I was looking for parking.',
    thanks: 'I’ll tell her it was the light.',
  },
  {
    name: 'Arsen',
    role: 'Pastry chef',
    style: 4,
    tile: 12,
    shirt: 0x6a9b93,
    base: 1100,
    seconds: 107,
    line: 'Three tiers of wedding cake. If we go over 55, it’s going to be a sheet cake.',
    ask: 'Stay under 55 km/h',
    bonus: 500,
    limit: 55,
    success: 'All three layers. And the tiny groom is still standing!',
    thanks: 'Good thing I brought extra icing.',
  },
  {
    name: 'Mane',
    role: 'Drummer',
    style: 5,
    tile: 2,
    shirt: 0xd8684c,
    base: 650,
    seconds: 53,
    line: 'The wedding party wants an entrance like a movie. Put on some dhol so I can rehearse.',
    ask: 'Play Dhol for 8 s',
    bonus: 350,
    limit: 8,
    success: 'That’s the beat. You’re on the guest list, jan!',
    thanks: 'I can work with the sound of the engine.',
  },
]
export const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const stopReady = (p, end, speed, load) => gap(p, end) <= 10 && speed < 0.8 && load > 0.2
export function trip(index, promise) {
  const rider = fares[index]
  let elapsed = 0,
    comfort = 100,
    peak = 0,
    beat = 0,
    lastSpeed = 0,
    cooldown = 0,
    remark = '',
    settled = null
  function bump(loss, line) {
    if (settled || cooldown > 0) return
    comfort = Math.max(0, comfort - loss)
    remark = line
    cooldown = 1.7
  }
  function tick(dt, speed, yawRate, dhol, air) {
    if (settled) return
    elapsed += dt
    cooldown = Math.max(0, cooldown - dt)
    peak = Math.max(peak, speed * 3.6)
    if (dhol) beat += dt
    if (lastSpeed - speed > Math.max(1.6, dt * 25) || air > 0.36) bump(19, 'Ո՜ւֆ։ Easy on the bumps!')
    else if (speed * Math.abs(yawRate) > 13.6) bump(10, 'I’m sliding across the seat!')
    else if (lastSpeed - speed > dt * 15 && speed > 9) bump(6, 'A little earlier on the brakes, jan.')
    lastSpeed = speed
  }
  function result() {
    const kept = [elapsed <= rider.limit, peak <= rider.limit, beat >= rider.limit][index]
    const timely = Math.max(0, Math.min(1, (rider.seconds - elapsed) / 16))
    const tip = 5 * Math.round((comfort / 100) * (40 + 30 * timely))
    const bonus = promise ? (kept ? rider.bonus : 0) : 100
    return {
      base: rider.base,
      tip,
      bonus,
      kept,
      amount: rider.base + tip + bonus,
      comfort: Math.round(comfort),
      elapsed,
      peak,
      beat,
      remark: cooldown > 0 ? remark : '',
    }
  }
  return {
    tick,
    result,
    impact() {
      bump(19, 'Ո՜ւֆ։ Easy on the bumps!')
    },
    recover() {
      if (!settled) {
        cooldown = 0
        bump(20, 'Back on the road.')
        elapsed += 8
        lastSpeed = 0
      }
    },
    finish() {
      if (settled) return null
      settled = result()
      return settled
    },
  }
}

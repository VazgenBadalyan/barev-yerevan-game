// Whoever moves through the street this frame. Leaves scatter from them and
// pigeons fly up. Speeds come from the change of place, so walking, driving,
// a push or a slide all count the same.
const last = new WeakMap()
export const movers = []
const range = 60

function add(owner, pos, dt, foot, focus) {
  if (Math.abs(pos.x - focus.x) > range || Math.abs(pos.z - focus.z) > range) return last.delete(owner)
  const before = last.get(owner)
  if (!before) return last.set(owner, { x: pos.x, z: pos.z })
  const vx = (pos.x - before.x) / dt, vz = (pos.z - before.z) / dt
  before.x = pos.x
  before.z = pos.z
  const speed = Math.hypot(vx, vz)
  // Faster than any car: somebody was placed elsewhere.
  if (speed > 0.4 && speed < 70) movers.push({ x: pos.x, y: pos.y, z: pos.z, vx, vz, speed, foot })
}

export function stir(dt, player, driven, fleet, crowd) {
  movers.length = 0
  if (!(dt > 0)) return
  if (driven) add(driven, driven.pos, dt, false, player)
  else add(player, player, dt, true, player)
  for (const { car } of fleet) if (car !== driven && car.group.visible) add(car, car.pos, dt, false, player)
  for (const { body } of crowd) if (body.group.visible) add(body, body.pos, dt, true, player)
}

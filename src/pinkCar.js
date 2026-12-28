// The one car everybody photographs. The first car that is put down close to this place
// is the only pink off-roader in town, all others stay as they are.
export const pink = 0xf2559b
export function pinkOne(vehicle, near, reach = 12) {
  let free = true
  return (i, x, z, yaw, color, taxi = false, service = null) => {
    if (!free || service || Math.hypot(x - near.x, z - near.z) > reach) return vehicle(i, x, z, yaw, color, taxi, service)
    free = false
    return vehicle('gclass', x, z, yaw, pink)
  }
}

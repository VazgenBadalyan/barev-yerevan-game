// The city is first seen from Republic Square, and it is built about 480 metres
// around the player. In metres on the map, see `centre` in republicPlan.js.
const square = { x: -207, z: 815 }
const range = 700
export const atTheStart = (x, z, spare = 0) => Math.hypot(x - square.x, z - square.z) + spare <= range

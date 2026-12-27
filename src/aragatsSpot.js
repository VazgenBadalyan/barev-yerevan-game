// Every message has its place on one map, the city's. Mount Aragats lies on it to the
// north-west, far past the last street, so a message from there never lands in Yerevan.
// The game and the server both read this file.
export const aragatsOrigin = { x: -34000, z: -30000 }
export const onAragats = (q) => Math.hypot(q.x - aragatsOrigin.x, q.z - aragatsOrigin.z) < 9000
// From the mountain's own metres to that map, and back.
export const fromAragats = (q) => ({ ...q, x: q.x + aragatsOrigin.x, z: q.z + aragatsOrigin.z })
export const toAragats = (q) => ({ ...q, x: q.x - aragatsOrigin.x, z: q.z - aragatsOrigin.z })

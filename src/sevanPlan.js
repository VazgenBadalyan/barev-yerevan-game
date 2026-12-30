// The frozen inlet of Lake Sevan as numbers: where the shore runs, where the ice carries,
// where the camp stands. No pictures here, so that tests can walk and skate on it.
//
// The frame: 1 unit is 1 metre, x goes east, z goes south (north is -z), y 0 is the ice.
// The origin is 40.4955 N, 45.0460 E, as in the open data the land is made from.
// Directions (yaw) as everywhere in the game: 0 north, PI / 2 east.
const { min, max, sqrt } = Math

export const spots = {
  // The group's green car as it stands in the camp: on the ice at the shore, with the open
  // boot towards the lake. The ride itself (road in sevanWorld.js) ends a few steps before.
  car: { x: -101, z: 1.2, yaw: 5.35 },
  // Where the player stands after getting out.
  arrive: { x: -106.5, z: -8, yaw: 1.9 },
  // The middle of the camp, on the snow of the shore.
  camp: { x: -90, z: -13, yaw: 2.2 },
  tent: { x: -97.5, z: -17.5, yaw: 2.7 },
  // The chair to lace the skates in. Who sits in it looks along yaw, over the ice.
  chair: { x: -79, z: -12.4, yaw: 2.2, seat: 0.43 },
  // The blue sheet with the skates to borrow, close to the chair.
  skates: { x: -84.5, z: -11.4, yaw: 1.48 },
  table: { x: -91.2, z: -13.6, yaw: 2.7 },
  // The flags, at the edge of the ice on both sides of the camp.
  flags: [{ x: -91.5, z: -8.2 }, { x: -73.5, z: -10.2 }],
  // The first place on the ice in front of the chair.
  firstIce: { x: -76, z: -4, yaw: 2.2 },
  // First steps with the guide: from here some 40 m along yaw are free.
  lesson: { x: -66, z: 14, yaw: 1.95 },
  // The programme: a free round of ice, r metres wide on every side.
  middle: { x: 62, z: 108, r: 95, yaw: 0.98 },
  // White bubbles under black ice.
  bubbles: { x: 6, z: 58, r: 9, yaw: 0.98 },
  // The long old crack that rings when a blade crosses it.
  crack: [{ x: -96, z: 212 }, { x: -22, z: 158 }, { x: 58, z: 141 }, { x: 132, z: 82 }, { x: 214, z: 68 }],
  // A round clump of reeds that stands in the ice: one can skate around it.
  reeds: { x: 226, z: 128, r: 7 },
  // The point from where the ridge, the reeds and the ice make the best picture.
  view: { x: -20, z: 34, yaw: 0.98 },
}

// How well a blade runs. A slide loses calm m/s each second on clean ice and snow more
// than that on blown snow. The skating (skating.js) may use these or its own.
export const friction = { calm: 0.1, snow: 1.6, land: 9 }

// The line of the orange markers, from the northern headland round to the southern one.
// The ice is tested up to here. Then come some 60 m of ice nobody has tested, and water.
export const markers = [[214, -122], [248, -84], [268, -30], [278, 40], [276, 112], [284, 186], [280, 262], [262, 330], [238, 392]]
// Where the ice breaks off, further out.
export const brim = [[262, -150], [300, -116], [330, -62], [338, 6], [327, 74], [336, 150], [331, 226], [338, 290], [322, 356], [300, 414], [276, 446]]

// Signed distance to a line that runs from north to south: positive on its western side,
// where the camp is.
export function inside(line, x, z) {
  let best = Infinity, sign = 1
  for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1], [bx, bz] = line[i], dx = bx - ax, dz = bz - az
    const t = min(1, max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)))
    const u = x - ax - dx * t, v = z - az - dz * t, d = u * u + v * v
    if (d < best) {
      best = d
      sign = dx * (z - az) - dz * (x - ax) >= 0 ? 1 : -1
    }
  }
  return sqrt(best) * sign
}
export const clamp = (x, a = 0, b = 1) => min(b, max(a, x))
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

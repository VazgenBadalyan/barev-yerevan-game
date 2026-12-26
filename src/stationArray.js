// The red detector boxes around the station, and what a shower leaves in them.
// Where each box stands is an estimate. No pictures here, so tests can use it.
export const detectors = [
  [-206, 140], [-200, 178], [-214, 186], [-228, 128], [-150, 118], [-110, 158], [-98, 172], [-240, 186],
  [-222, 100], [-150, 66], [-108, 84], [-70, 150], [-120, 200], [-178, 196], [-64, 176], [-90, 60],
].map(([x, z], i) => ({ id: i + 1, x, z }))
// The part of the ground that the wall map shows.
export const sheet = { x0: -262, x1: -42, z0: 34, z1: 218 }

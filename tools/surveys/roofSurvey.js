import observations from '../../src/roofObservations.json' with { type: 'json' }

// Centimetres relative to the unmodified first point of each OSM part.
// Source dates, coverage and modelling limits stay in the offline inspector.
const ids = new Set(Object.keys(observations).map((k) => parseInt(k, 10)))
export function roofObservation(id, coords) {
  if (ids.has(id)) return observations[[id, coords[0], coords[1]].join(',')]
}

import survey from '../../src/courtSurvey.json' with { type: 'json' }
export function courtCode(id, x, z) {
  return survey[id + ',' + x + ',' + z] || null
}

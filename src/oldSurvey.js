// The ground of the old city, whole and exact, see tools/old-survey.mjs. It is here before
// the first plan asks for a height, and stays when the streets around the player change.
import { unzlibSync } from 'three/addons/libs/fflate.module.js'
import survey from './oldSurvey.json' with { type: 'json' }

const bytes = unzlibSync(Uint8Array.fromBase64
  ? Uint8Array.fromBase64(survey.samples)
  : Uint8Array.from(atob(survey.samples), (c) => c.charCodeAt(0)))
const finer = -1e9
let from = 0
const fields = {}
for (const [name, info] of Object.entries(survey.fields)) {
  const { width, height } = info, size = width * height, posts = new Int32Array(size)
  for (let k = 0; k < size; k++) {
    const code = bytes[from + k] * 256 + bytes[from + size + k], step = code & 1 ? -(code + 1) / 2 : code / 2
    const left = k % width ? posts[k - 1] : 0, up = k >= width ? posts[k - width] : 0
    posts[k] = left + up - (k % width && k >= width ? posts[k - width - 1] : 0) + step
  }
  from += 2 * size
  const exact = new Map(survey.exact[name])
  for (const k of exact.keys()) posts[k] = finer
  fields[name] = { ...info, posts, exact }
}
export const { base, grade, ridge, nork, kond, northern } = fields

export function sample({ posts, width, exact }, j, i) {
  const k = j * width + i, value = posts[k]
  return value === finer ? exact.get(k) : value
}
export const gorgeSample = (j, i) => (j >= 0 && j < grade.height && i >= 0 && i < grade.width ? grade.posts[j * grade.width + i] : 0)

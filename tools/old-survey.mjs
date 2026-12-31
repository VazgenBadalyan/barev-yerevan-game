// Packs the ground of the old city, from Kentron to Arabkir and Nork, small enough to come
// along with the game. Plans ask for heights before any street is here, and sights are
// built while their own street is still far away, so this part is never left out.
// Part of tools/build-squares.mjs.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { gorgeSample, terrain } from '../src/surveyedTerrain.js'

export function oldSurvey(write = true) {
  const fields = {}, exact = {}, planes = []
  for (const [name, { rows, ...info }] of Object.entries(terrain)) {
    const width = info.width ?? rows[0].length, height = rows.length
    fields[name] = { ...info, width, height }
    const at = name === 'grade' ? gorgeSample : (j, i) => rows[j][i]
    const whole = Int32Array.from({ length: width * height }, (_, k) => {
      const value = at(Math.floor(k / width), k % width)
      // A few posts of a courtyard are finer than the unit of their survey.
      if (!Number.isInteger(value)) (exact[name] ??= []).push([k, value])
      return Math.round(value)
    })
    // What a post adds to the plane through its three neighbours is nearly nothing.
    const high = new Uint8Array(whole.length), low = new Uint8Array(whole.length)
    for (let k = 0; k < whole.length; k++) {
      const left = k % width ? whole[k - 1] : 0, up = k >= width ? whole[k - width] : 0
      const corner = k % width && k >= width ? whole[k - width - 1] : 0
      const step = whole[k] - (left + up - corner), code = step < 0 ? -2 * step - 1 : 2 * step
      if (code > 65535) throw Error('Too steep a step in ' + name)
      high[k] = code >> 8
      low[k] = code & 255
    }
    planes.push(high, low)
  }
  const samples = deflateSync(Buffer.concat(planes), { level: 9 }).toString('base64')
  const data = JSON.stringify({ fields, exact, samples }) + '\n'
  const file = new URL('../src/oldSurvey.json', import.meta.url)
  if (write && (!existsSync(file) || readFileSync(file, 'utf8') !== data)) writeFileSync(file, data)
  return JSON.parse(data)
}

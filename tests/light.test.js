import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { lightAt, skyAt, skyGLSL } from '../src/air.js'

// The colours one sees, worked out with the numbers of the game: the light on a
// grey road, then the curve of three.js that turns light into a picture. The
// limits come from photos of Yerevan streets, see ideas/run/notes/light.md.
const text = readFileSync(new URL('../src/engine.js', import.meta.url), 'utf8')
const lamp = (name) => text.match(new RegExp(`\\b${name}: linear\\(([^)]+)\\)`))[1].split(',').map(Number)
const number = (pattern) => Number(text.match(pattern)[1])
const strength = { sun: number(/sun\.intensity = \(([\d.]+)/), noon: number(/sun\.intensity = \([\d.]+ - ([\d.]+) \* noon/), sky: number(/hemi\.intensity = ([\d.]+)/) }
const times = (m, v) => m.map((r) => r.reduce((sum, k, i) => sum + k * v[i], 0))
const screen = (light) => {
  const c = times([[0.59719, 0.35458, 0.04823], [0.076, 0.90834, 0.01566], [0.0284, 0.13383, 0.83777]], light.map((v) => (v * 1.02) / 0.6)).map((v) => (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.432951) + 0.238081))
  return times([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]], c).map((v) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055))
}
const bright = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b
const day = { morning: 0, noon: 0, evening: 0, winter: 0 }
function road(hour, name) {
  const { x, y, z } = lightAt({ ...day, ...hour }),
    high = y / Math.hypot(x, y, z)
  const shade = lamp('sky').map((v) => v * strength.sky)
  const sun = lamp(name).map((v) => v * (strength.sun - strength.noon * (hour.noon ?? 0)) * high)
  const see = (light) => screen(light.map((v) => (v * 0.17) / Math.PI))
  return { shade: see(shade), sunny: see(shade.map((v, i) => v + sun[i])) }
}

test('a road in the shade is grey and not navy blue, and a road in the sun still stands out', () => {
  for (const [hour, name] of [[{}, 'afternoon'], [{ morning: 1 }, 'morning'], [{ noon: 1 }, 'noon']]) {
    const { shade, sunny } = road(hour, name)
    assert.ok(shade[2] - shade[0] < 12, `${name}: blue ${shade[2] - shade[0]}`)
    assert.ok(bright(shade) > 0.36 * bright(sunny), `${name}: too dark`)
    assert.ok(bright(shade) < 0.62 * bright(sunny), `${name}: flat`)
    assert.ok(bright(sunny) > 95 && bright(sunny) < 185, `${name}: ${bright(sunny)}`)
    assert.ok(Math.abs(sunny[2] - sunny[0]) < 26, `${name}: coloured`)
  }
})
test('stone glows warmer in the late afternoon than at noon', () => {
  const warmth = (name) => lamp(name)[0] / lamp(name)[2]
  assert.ok(warmth('afternoon') > warmth('noon') * 1.15 && warmth('low') > warmth('afternoon') * 2)
})
test('the sky is pale and mild above the roofs and deep blue only overhead', () => {
  const [fade, deep] = [/exp\(-h\*([\d.]+)\)/, /exp\(-h\*h\*([\d.]+)\)/].map((p) => Number(skyGLSL.match(p)[1]))
  const at = (hour, degrees) => {
    const { zenith, middle, haze } = skyAt({ ...day, ...hour }),
      h = Math.sin((degrees * Math.PI) / 180)
    const mix = (a, b, k) => a + (b - a) * k
    return [0, 1, 2].map((i) => 255 * mix(mix(haze[i], middle[i], 1 - Math.exp(-h * fade)), zenith[i], 1 - Math.exp(-h * h * deep)))
  }
  for (const hour of [{}, { morning: 1 }, { noon: 1 }]) {
    const [low, roofs, up, top] = [3, 15, 45, 85].map((a) => at(hour, a))
    assert.ok(bright(low) > 182 && low[2] - low[0] < 48, 'haze near the horizon: ' + low.map(Math.round))
    assert.ok(bright(roofs) > 150 && roofs[2] - roofs[0] < 105, 'mild above the roofs: ' + roofs.map(Math.round))
    assert.ok(bright(up) < bright(roofs) - 12 && bright(top) < bright(up) - 8, 'deeper and deeper')
    assert.ok(top[2] - top[0] > 105, 'blue overhead')
  }
})

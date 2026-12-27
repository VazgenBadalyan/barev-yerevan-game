import { knead } from './sightcentreFigures.js'

// Kneads away from the game, so that walking does not stutter.
self.onmessage = ({ data: [id, name, fine] }) => {
  const { position, normal, light, index } = knead(name, fine)
  const color = new Float32Array(light.length * 3)
  for (let i = 0; i < color.length; i++) color[i] = light[(i / 3) | 0]
  const out = [new Float32Array(position), new Float32Array(normal), color, new Uint32Array(index)]
  self.postMessage([id, ...out], out.map((a) => a.buffer))
}

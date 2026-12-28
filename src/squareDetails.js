import { soon } from './finer.js'
import * as T from 'three'
import { paint, scene } from './engine.js'
import { squareLamps } from './streetLighting.js'
import { evening } from './squareShow.js'

// Seven Springs is drawn with all other drinking fountains, see pulpulaks.js.
function lights() {
  const map = paint(96, 96, (c) => {
    const fill = c.createRadialGradient(48, 48, 0, 48, 48, 48)
    for (const [r, col] of [
      [0, '#fff'],
      [0.09, '#ffe5a8dd'],
      [0.26, '#ffad5844'],
      [1, '#ffbd7200'],
    ])
      fill.addColorStop(r, col)
    c.fillStyle = fill
    c.fillRect(0, 0, 96, 96)
  })
  const bulbs = new T.BufferGeometry()
  bulbs.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      squareLamps.flatMap(({ x, z }) => [x, 5.28, z]),
      3,
    ),
  )
  const m = new T.PointsMaterial({
    color: 0xffdfae,
    transparent: true,
    map,
    size: 9,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  const objects = new T.Points(bulbs, m)
  scene.add(objects)
  soon.push(objects)
  return () => {
    objects.visible = evening.value > 0
    m.opacity = evening.value * 0.75
  }
}
export function plazaDetails() {
  return lights()
}

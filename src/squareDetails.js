import { soon } from './finer.js'
import * as T from 'three'
import { PI, TAU, cyl, orb, mesh, box, std, mat, flat, paint, scene, shade } from './engine.js'
import { cityPoint, angle } from './republicPlan.js'
import { squareLamps } from './streetLighting.js'
import { evening } from './squareShow.js'

export const sevenSprings = cityPoint(-33.3, -141.6)
function drinkingFountain() {
  const { x, z } = sevenSprings
  const stone = std(0x807c79, { roughness: 0.68 })
  box(0x776f68, x, 0.04, z, 4.51, 0.08, 4.51, null, 0, -angle)
  cyl(0x68625e, x, 0.27, z, 1.04, 0.52)
  const profile = [
    [0.12, 0.3],
    [0.22, 0.31],
    [0.35, 0.41],
    [0.46, 0.57],
    [0.483, 0.97],
    [0.476, 1.02],
    [0.344, 1.02],
    [0.315, 0.97],
    [0.313, 0.9],
    [0.12, 0.81],
  ].map(([u, v]) => new T.Vector2(u, v))
  const shape = new T.LatheGeometry(profile, 48)
  const water = flat(0xd2eff4, { transparent: true, opacity: 0.68 })
  const up = []
  for (let i = 0; i < 7; i++) {
    const a = (i * TAU) / 7,
      X = x + Math.sin(a) * 1.087,
      Z = z + Math.cos(a) * 1.087
    mesh(shape, stone, X, 0, Z)
    cyl(mat.water, X, 0.94, Z, 0.317, 0.04)
    for (const [r, y, h] of [
      [0.085, 1.01, 0.147],
      [0.145, 1.075, 0.033],
      [0.052, 1.12, 0.096],
      [0.073, 1.18, 0.047],
    ])
      cyl(mat.bronze, X, y, Z, r, h)
    const curve = new T.QuadraticBezierCurve3(
      new T.Vector3(0, 0, 0),
      new T.Vector3(0, 0.51, 0),
      new T.Vector3(0.14, -0.24, 0),
    )
    const jet = mesh(new T.TubeGeometry(curve, 14, 0.008, 5, false), water, X, 1.2, Z, false)
    jet.rotation.y = a
    up.push(jet)
  }
  shade(x, 0.08, z, 4.2, 4.2)
  return (t) => up.forEach((obj, i) => (obj.scale.y = 0.99 + 0.09 * Math.sin(7 * t + i)))
}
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
  const animate = drinkingFountain(),
    light = lights()
  return (t) => {
    animate(t)
    light()
  }
}

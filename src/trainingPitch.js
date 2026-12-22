import * as T from 'three'
import { mesh, paint, std, cyl, orb, cone } from './engine.js'
import { frame } from './sites.js'
import { goalFrames } from './stadium.js'
import { halfLength as end, halfWidth as side, training, trainingWalls } from './academyPlan.js'

// Local X runs from the west goal to Charents. Keep the field in the
// school group so its chalk, mesh and netting unload together.
export function fieldSurface(width, depth, end, side, home = false) {
  const map = paint(home ? 1024 : 1536, home ? 640 : 960, (c, W, H) => {
    c.scale(W / width, H / depth)
    c.translate(width / 2, depth / 2)
    for (let i = 0; i < 20; i++) {
      c.fillStyle = home ? (i % 2 ? '#326644' : '#346948') : i % 2 ? '#467c36' : '#4b833b'
      c.fillRect(-width / 2 + (i * width) / 20, -depth / 2, width / 20 + 0.15, depth)
    }
    let r = 1975
    const rand = () => (r = (1664525 * r + 1013904223) >>> 0) / 4294967296 - 0.5
    for (let j = 0; j < 52000; j++) {
      c.fillStyle = j % 2 ? '#1d332d38' : '#bccc6243'
      c.fillRect(rand() * width, rand() * depth, 0.063, 0.156)
    }
    c.strokeStyle = c.fillStyle = '#f8f5e2'
    c.lineWidth = 0.14
    c.strokeRect(-end, -side, end * 2, side * 2)
    c.fillRect(-0.07, -side, 0.14, side * 2)
    function arc(x, z, r, a = 0, b = Math.PI * 2) {
      c.beginPath()
      c.arc(x, z, r, a, b)
      c.stroke()
    }
    arc(0, 0, 9.15)
    arc(0, 0, 0.13)
    for (const s of [-1, 1]) {
      c.save()
      c.scale(s, 1)
      c.strokeRect(end - 16.5, -20.16, 16.5, 40.32)
      c.strokeRect(end - 5.5, -9.16, 5.5, 18.32)
      arc(end - 11, 0, 0.125)
      const off = Math.acos(5.5 / 9.15)
      arc(end - 11, 0, 9.15, -off, off)
      arc(end, -side, 1, Math.PI / 2, Math.PI)
      arc(end, side, 1, Math.PI, Math.PI * 1.5)
      c.restore()
    }
  })
  mesh(new T.PlaneGeometry(width, depth), std(0xffffff, { map }), 0, 0.033, 0, false).rotation.x =
    -Math.PI / 2
}
export function trainingPitch(f) {
  fieldSurface(108.84, 68.42, end, side)
  goalFrames(f, end, 0)
  // Practice cones stay clear of the 11 m shot and the centre circle.
  for (let i = 0; i < 6; i++) {
    const x = -26 + i * 4,
      z = 14.2 + (i % 2) * 2.53
    f.box(0xd84d21, x, 0.056, z, 0.308, 0.048, 0.308)
    cone(0xf77425, x, 0.278, z, 0.127, 0.436)
    cyl(0xfff9d9, x, 0.301, z, 0.069, 0.051)
  }
  const door = training.local(-5126.1, 4251.2)
  const apron = f.shift(door.x, door.z, -0.01612 - training.angle)
  apron.box(0xb4ada8, 0, 0.05, 0.782, 36.921, 0.106, 1.56)
  const plants = frame(door.x, door.z, -0.01612 - training.angle)
  for (const s of [-1, 1])
    for (const u of [3.52, 5.8, 8.93, 12.1, 15.42, 17.87]) {
      const { x, z } = plants.world(s * u, 0.843)
      const height = 1.19 + 0.187 * Math.sin(97 * u + s)
      cyl(0x383938, x, 0.321, z, 0.234, 0.448)
      cyl(0x4e4941, x, 0.511, z, 0.252, 0.09)
      orb(0x334220, x, 0.592 + height / 2, z, 0.221, height * 0.515, 0.226)
      for (let i = 0; i < 4; i++) {
        const angle = i * 1.572 + 0.63 * u
        orb(
          i === 0 ? 0x3b5422 : 0x556729,
          x + 0.112 * Math.cos(angle),
          0.926 + i * 0.065,
          z + 0.11 * Math.sin(angle),
          0.133,
          0.286,
          0.126,
        )
      }
    }

  const wire = 0x394348
  for (const wall of trainingWalls) {
    if (wall.top < 3) continue
    const length = Math.max(wall.w, wall.d) * 2
    const e = f.shift(wall.x, wall.z, wall.w > wall.d ? 0 : Math.PI / 2)
    const n = Math.ceil(length / 3.41)
    for (let j = 0; j <= n; j++) e.box(wire, length * (j / n - 0.5), wall.top / 2, 0, 0.076, wall.top, 0.076)
    for (let j = 0; j <= 12; j++)
      e.box(wire, 0, 0.134 + ((wall.top - 0.18) * j) / 12, 0, length, j % 6 ? 0.014 : 0.057, 0.033, 0, false)
    e.box(0x878071, 0, 0.076, 0, length, 0.154, 0.165)
  }
}

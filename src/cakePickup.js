import * as T from 'three'
import { camera, mat, paint, scene, std, mesh } from './engine.js'
import { ground } from './terrain.js'
import { model } from './waterKit.js'
import { blob } from './actors.js'
import { resident } from './residents.js'
import { bakery } from './cakePlan.js'

// The cart, flowers and parcels share one draw. Only Arsen, the painted
// nameplate and the cake need separate materials or moving parts.
function pastryCart(add) {
  const cream = 0xffefcf,
    red = 0x8d143a,
    brass = 0xe6ae57
  const box = (x, y, z, w, h, d, tint) => add(new T.BoxGeometry(w, h, d), tint, x, y, z)
  box(0, 0.552, 0, 2.05, 0.66, 0.7, red)
  for (const s of [-1, 1]) {
    box(0, 0.55 + s * 0.295, 0, 2.09, 0.032, 0.734, brass)
    box(s * 1.003, 0.56, 0.352, 0.032, 0.63, 0.027, cream)
    for (const t of [-1, 1]) {
      const x = s * 0.83,
        z = t * 0.356
      add(new T.CylinderGeometry(0.192, 0.192, 0.07, 24), 0x342321, x, 0.203, z, Math.PI / 2)
      add(new T.TorusGeometry(0.145, 0.013, 6, 24), brass, x, 0.203, z + t * 0.038)
      for (let j = 0; j < 5; j++)
        add(new T.BoxGeometry(0.28, 0.017, 0.014), brass, x, 0.203, z + t * 0.04, 0, 0, j * 0.628)
    }
  }
  box(0, 0.9, 0, 2.25, 0.09, 0.83, cream)
  box(0, 0.946, 0, 2.27, 0.018, 0.841, brass)
  for (const [x, z, w, h, r] of [
    [-0.81, 0.09, 0.36, 0.12, red],
    [-0.81, 0.09, 0.31, 0.26, brass],
    [-0.44, 0.17, 0.29, 0.1, red],
  ]) {
    const y = 0.9 + h
    box(x, y, z, w, 0.136, w, cream)
    box(x, y + 0.04, z, w + 0.015, 0.042, w + 0.015, 0xfffaf0)
    box(x, y, z, 0.033, 0.142, w + 0.022, r)
    box(x, y + 0.069, z, w, 0.009, 0.037, r)
    for (const s of [-1, 1])
      add(new T.TorusGeometry(0.035, 0.008, 5, 12), r, x + s * 0.029, y + 0.091, z, 0.4, s * 0.41, 0)
  }
  add(new T.CylinderGeometry(0.067, 0.093, 0.24, 16), brass, 0.924, 1.074, 0.143)
  for (let i = 0; i < 23; i++) {
    const a = i * 2.4,
      r = Math.sqrt(i / 23) * 0.166
    add(
      new T.IcosahedronGeometry(i < 14 ? 0.057 : 0.054, 1),
      [0xac1030, 0xff6a66, 0xffe2bf, 0xe33848, 0x758b45][i % 5],
      0.924 + Math.sin(a) * r,
      1.34 - 4.6 * r * r,
      0.143 + Math.cos(a) * r,
    )
  }
}
function sign(c, w, h) {
  c.fillStyle = '#8d143a'
  c.fillRect(0, 0, w, h)
  c.textAlign = 'center'
  c.fillStyle = '#ffdfa0'
  c.font = '700 35px system-ui'
  c.fillText('ՀԱՐՍԱՆԻՔ', w / 2, 55)
  c.font = 'italic 67px Georgia, serif'
  c.fillStyle = '#fff4d4'
  c.fillText('Ani & Narek', w / 2, 135)
  c.fillStyle = '#f1be6b'
  c.fillRect(38, 41, 133, 3)
  c.fillRect(w - 171, 41, 133, 3)
}
export function pickupScene(cake) {
  const root = new T.Group()
  const { x, z } = bakery.origin
  root.position.set(x, ground(x, z), z)
  root.rotation.y = -bakery.angle
  scene.add(root)
  mesh(model(pastryCart), std(0xffffff, { vertexColors: true }), 0, 0, 0, true, root)
  mesh(
    new T.PlaneGeometry(1.53, 0.461),
    std(0xffffff, { map: paint(576, 174, sign) }),
    0,
    0.579,
    0.354,
    false,
    root,
  )
  const shade = mesh(new T.PlaneGeometry(3.28, 1.9), mat.shade, 0, 0.025, 0, false, root)
  shade.rotation.x = -Math.PI / 2
  const display = cake.rack.clone()
  display.traverse((o) => {
    o.visible = true
    o.rotation.set(0, 0, 0)
  })
  display.position.set(0.28, 1.03, 0)
  display.scale.setScalar(0.79)
  display.rotation.set(0, 0, 0)
  root.add(display)
  const arsen = resident(6, blob, 6, { parent: root, serial: 2, tile: 11, shirt: 0xfbeddc }, true)
  arsen.group.position.set(-0.49, 0, -0.76)
  const { UpperArm_R: arm, LowerArm_R: wrist, Head: head } = arsen.bones
  let elapsed = 0
  return function show(p, dt, available, talking) {
    root.visible = !!p
    if (!p) return
    display.visible = available
    elapsed += dt
    // Cut across the counter for Arsen’s line. A walker can arrive
    // from either side, including with their back to the cart.
    if (talking) {
      const narrow = camera.aspect < 1
      const eye = bakery.world(-0.42, narrow ? 2.7 : 1.77)
      const aim = bakery.world(-0.03, -0.12)
      camera.position.set(eye.x, root.position.y + 1.66, eye.z)
      camera.lookAt(aim.x, root.position.y + (narrow ? 1.16 : 1.18), aim.z)
      camera.updateMatrixWorld()
    }
    const q = talking ? { x: -0.42, z: 1.77 } : bakery.local(p.x, p.z)
    const distance = Math.hypot(q.x + 0.49, q.z + 0.76)
    const angle = Math.atan2(q.x + 0.49, Math.max(0.36, q.z + 0.76))
    const facing = distance < 14 ? T.MathUtils.clamp(angle, -0.83, 0.83) : 0
    arsen.group.rotation.y = T.MathUtils.clamp(facing * 0.78, -0.52, 0.52)
    arsen.group.userData.talking = talking
    arsen.move(dt, 0)
    head.rotation.y += 0.32 * facing
    const wave =
      available && distance > 3 && distance < 13 && q.z > 0 ? Math.max(0, Math.sin(1.68 * elapsed)) : 0
    arm.rotation.x -= 0.3 + 0.74 * wave
    arm.rotation.z -= 0.22 + 0.49 * wave
    wrist.rotation.x -= 0.38 + wave * (1.24 + 0.16 * Math.cos(10 * elapsed))
    wrist.rotation.z += 0.33 * wave * Math.sin(10 * elapsed)
  }
}

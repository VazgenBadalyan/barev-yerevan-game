// Aram on the phone: the right hand at his ear, and the other one that helps him to explain.
import * as T from 'three'
import { damp, std } from '../engine.js'

export function phone(player) {
  let k = 0, t = 0, set = null
  function make(head) {
    set = new T.Group()
    const body = new T.Mesh(new T.BoxGeometry(0.018, 0.15, 0.074), std(0x15171b, { roughness: 0.3 })), glass = new T.Mesh(new T.PlaneGeometry(0.066, 0.138), std(0x2c3c52, { roughness: 0.15 }))
    glass.rotation.y = Math.PI / 2
    glass.position.x = 0.0095
    set.add(body, glass)
    // At his right ear, its lower end towards his mouth.
    set.position.set(-0.108, 0.055, 0.045)
    set.rotation.set(0.42, 0.12, -0.1)
    head.add(set)
  }
  // After he has been put into his pose for this frame.
  return (dt, on) => {
    k = damp(k, on ? 1 : 0, 7, dt)
    if (k < 0.01) { if (set) set.visible = false; return }
    const b = player.named
    if (!b?.UpperArm_R || !b.LowerArm_R) return
    t += dt
    if (!set && b.Head) make(b.Head)
    if (set) set.visible = k > 0.35
    const to = (o, x, y, z, m = k) => o && o.rotation.set(o.rotation.x + (x - o.rotation.x) * m, o.rotation.y + (y - o.rotation.y) * m, o.rotation.z + (z - o.rotation.z) * m)
    to(b.UpperArm_R, -0.97, 0.00, 0.32)
    to(b.LowerArm_R, -2.42, 0.00, 0.37)
    // He talks with the other hand too, now and then.
    const say = Math.max(0, Math.sin(t * 0.9)) * k
    to(b.UpperArm_L, -0.35, 0, 0.18, say)
    to(b.LowerArm_L, -1.15 + 0.22 * Math.sin(t * 5.2), 0, 0, say)
    if (b.Head) b.Head.rotation.z += -0.1 * k
    player.fitSleeves?.()
  }
}

import { pyunikKick } from './pyunikPlan.js'
import { updatePyunik } from './pyunik.js'
import { trainingKick } from './academyPlan.js'
import { bowl } from './westHill.js'
import { scoreHrazdan } from './hrazdanStands.js'
import { showPenalties } from './stadium.js'
import * as T from 'three'
import { stadiumSite } from './eastPlan.js'
import { mark, shot, playShot, ballRadius } from './penalty.js'
import { mesh, std } from './engine.js'

export function penaltyGame() {
  const fields = [
    atField(stadiumSite, -80, showPenalties),
    atField(bowl, 0, scoreHrazdan),
    atField(trainingKick, 0, () => {}),
    atField(pyunikKick, 0, updatePyunik),
  ]
  return {
    ready: (p) => fields.some((game) => game.ready(p)),
    kick: (...args) => fields.some((game) => game.kick(...args)),
    update(p, dt) {
      let message = ''
      for (const game of fields) message = game.update(p, dt) || message
      return message
    },
    get swing() {
      return fields.some((game) => game.swing)
    },
  }
}
function atField(site, offset, score) {
  const a = site.world(mark, offset)
  const ball = mesh(new T.SphereGeometry(ballRadius, 24, 16), std(0xf5f2dc), a.x, 0.033 + ballRadius, a.z)
  const patch = new T.CircleGeometry(0.044, 5),
    leather = std(0x292827)
  const ico = new T.IcosahedronGeometry(1).attributes.position
  const vertices = new Set()
  for (let j = 0; j < ico.count; j++) {
    const v = new T.Vector3().fromBufferAttribute(ico, j)
    const k = v.toArray().join('/')
    if (vertices.has(k)) continue
    vertices.add(k)
    const panel = mesh(patch, leather, 0, 0, 0, false, ball)
    panel.position.copy(v).multiplyScalar(ballRadius)
    panel.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), v)
  }
  let b = null,
    goals = 0,
    tries = 0,
    elapsed = 0
  const ready = (p) => !b && Math.hypot(p.x - a.x, p.z - a.z) < 2.45
  function kick(p, yaw, pitch) {
    if (!ready(p)) return false
    b = shot(yaw - site.angle - Math.PI / 2, pitch)
    elapsed = 0
    tries++
    return true
  }
  function update(p, dt) {
    ball.visible = Math.hypot(p.x - a.x, p.z - a.z) < 115
    if (!b) return ''
    if (!ball.visible) {
      b = null
      ball.position.set(a.x, 0.033 + ballRadius, a.z)
      return ''
    }
    elapsed += dt
    // The strike happens after the backswing.
    if (elapsed < 0.294) return ''
    const result = playShot(b, Math.min(dt, elapsed - 0.294))
    const pos = site.world(b.x, offset + b.z)
    ball.position.set(pos.x, b.y, pos.z)
    ball.rotateX(dt * b.vx * 1.67)
    if (b.time > 2.27 || !ball.visible) {
      b = null
      ball.position.set(a.x, 0.033 + ballRadius, a.z)
    }
    if (!result || !ball.visible) return ''
    if (result === 'Goal') goals++
    score(goals, tries)
    return (result === 'Goal' ? 'ԳՈԼ  ·  Goal!' : result) + '     ' + goals + ' / ' + tries
  }
  return {
    ready,
    kick,
    update,
    get swing() {
      return b && elapsed < 0.766 ? elapsed / 0.766 : 0
    },
  }
}

import { hairOf } from './peopleHair.js'

// Somebody between the camera and the player would hide the player. They used to be
// gone at once, and whoever one walked up to on the steps of the Cascade as well. Now
// whoever passes stays whole, half a person walking by looks like a ghost. Only through
// somebody who stays in the way one sees, and somebody the camera stands in is not drawn.
export const through = 0.34 // this much is left of somebody in front of the player
export const patience = 2.5 // seconds that somebody may hide the player
// Metres from the camera to the middle of a body. Whoever comes closer than the first goes
// from the picture at once, dots would cover half of it, and is back at the second.
const inside = 0.55, clear = 0.7
const tall = 1.86

// How far beside the line from the player to the camera a body stands, in metres.
function beside(body, p, eye) {
  const dx = eye.x - p.x,
    dz = eye.z - p.z
  const u = ((body.x - p.x) * dx + (body.z - p.z) * dz) / (dx * dx + dz * dz || 1)
  if (u <= 0 || u >= 1) return Infinity
  const y = p.y + 1.32 + u * (eye.y - p.y - 1.32)
  if (y < body.y || y > body.y + tall) return Infinity
  return Math.hypot(body.x - p.x - u * dx, body.z - p.z - u * dz)
}
const between = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)))
// How much of a body is to be seen, from 0 to 1. Without a player nobody is in the way.
// now: how much of it is there already.
export function toBeSeen(body, player, eye, now = 1) {
  const up = eye.y - body.y
  const left = up > -0.2 && up < tall + 0.2 && Math.hypot(body.x - eye.x, body.z - eye.z) < (now < 0.5 ? clear : inside) ? 0 : 1
  return player ? Math.min(left, through + (1 - through) * between(beside(body, player, eye), 0.34, 0.5)) : left
}

// Some of the dots of a surface are left out, so it needs no sorting and its shadow stays.
const grain = `
uniform float seeThrough;
void main() {
  if (seeThrough < .02 + .98 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))))) discard;
`
// The same surface with holes. It shares every colour and expression with the first.
export function holed(material, left) {
  const m = material.clone()
  m.onBeforeCompile = (shader, renderer) => {
    material.onBeforeCompile(shader, renderer)
    shader.uniforms.seeThrough = left
    shader.fragmentShader = shader.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/, grain)
  }
  m.customProgramCacheKey = () => material.customProgramCacheKey() + ' with holes'
  const { strands } = material.userData
  if (strands) Object.defineProperty(m.userData, 'strands', { value: holed(strands, left) })
  return m
}

// ask(things) has the graphics programs for them made on the side and says when they are
// there. Until then people stay as they are. Nobody waits for it.
export function seeThrough(ask) {
  const known = new WeakMap(),
    thin = new Map()
  function about(group) {
    let it = known.get(group)
    if (it) return it
    it = { left: 1, stays: 0, quick: false, value: { value: 1 }, looks: new Map(), changed: [], ready: false }
    known.set(group, it)
    const things = []
    group.traverse((o) => {
      if (!o.isMesh) return
      const q = Object.create(o, { material: { value: look(it, o.material) }, children: { value: [] } })
      const hair = hairOf(q)
      things.push(q, ...(hair ? [hair] : []))
    })
    Promise.resolve(ask(things)).then((ready) => (it.ready = ready !== false), () => {})
    return it
  }
  function look(it, material) {
    if (Array.isArray(material)) return material.map((m) => look(it, m))
    if (!it.looks.has(material)) it.looks.set(material, holed(material, it.value))
    return it.looks.get(material)
  }
  function dress(group, it, on) {
    if (on === !!it.changed.length) return
    if (on)
      group.traverse((o) => {
        if (!o.isMesh) return
        it.changed.push([o, o.material, (o.material = look(it, o.material))])
      })
    else {
      // Unless they changed their clothes meanwhile.
      for (const [o, own, thin] of it.changed) if (o.material === thin) o.material = own
      it.changed = []
    }
  }
  return {
    // How much of somebody is there now.
    left: (group) => known.get(group)?.left ?? 1,
    // Somebody comes near.
    expect: (group) => void about(group),
    // Asked for every picture. The answer is whether they are drawn at all.
    show(group, target, dt) {
      const before = known.get(group)
      if (target >= 1 && before) before.stays = 0
      if (target >= 1 && (!before || before.left === 1)) return true
      const it = about(group)
      // Less than that is asked for when the camera is inside of them.
      if (target >= through && target < 1 && (it.stays += dt) < patience) target = 1
      if (!it.ready) {
        it.left = 1
        return target > 0.3
      }
      it.quick = target < through / 2 || (it.quick && it.left < 1)
      it.left += (target - it.left) * (1 - Math.exp((it.quick ? -34 : -11) * dt))
      if (Math.abs(target - it.left) < 0.01) it.left = target
      it.value.value = it.left
      dress(group, it, it.left < 1)
      if (it.left < 1) thin.set(group, it)
      else thin.delete(group)
      return it.left > 0.02
    },
    // Draws something with everybody whole, a mirror for example. It would need graphics
    // programs of its own for the holes, and stand still for them.
    whole(draw) {
      for (const [group] of thin) if (!group.parent) thin.delete(group)
      const people = [...thin]
      for (const [group, it] of people) dress(group, it, false)
      try {
        draw()
      } finally {
        for (const [group, it] of people) dress(group, it, true)
      }
    },
  }
}

import * as T from 'three'
import { box, cyl, mesh, flush, label, decal, scene, camera, std, PI } from './engine.js'
import { lower, spans, piers, halfTrack, hanger, first, last, tramHeight, journey } from './norkPlan.js'
import { elevation } from './elevation.js'
import { chime, soundscape, tramSound } from './sound.js'

const steel = 0x344640,
  teal = 0x246553,
  cream = 0xf1dec2,
  gold = 0xfad966,
  iron = 0x242425
const pair = [-1, 1]
function movingGroup(draw) {
  flush()
  const begin = scene.children.length
  draw()
  flush()
  const group = new T.Group()
  group.add(...scene.children.slice(begin))
  return group
}
function girder(x, y, x2, y2, z, w, colour = steel, d = w) {
  box(
    colour,
    (x + x2) / 2,
    (y + y2) / 2,
    z,
    Math.hypot(x2 - x, y2 - y),
    w,
    d,
    null,
    0,
    0,
    Math.atan2(y2 - y, x2 - x),
  )
}
function rigging() {
  for (let i = 1; i < spans.length; i++) {
    const a = spans[i - 1][0],
      b = spans[i][0]
    for (let j = 0; j < 32; j++) {
      const u = a + (j * (b - a)) / 32,
        v = a + ((j + 1) * (b - a)) / 32
      for (const s of pair)
        for (const [offset, h, r] of [
          [0, 0, 0.06],
          [0.38, 0.24, 0.038],
        ]) {
          girder(
            u,
            tramHeight(u) + hanger + h,
            v,
            tramHeight(v) + hanger + h,
            s * (halfTrack + offset),
            r,
            iron,
          )
        }
    }
  }
  for (const [x, y] of piers) {
    const p = lower.world(x, 0),
      base = elevation(p.x, p.z)
    const h = y + hanger + 0.86 - base,
      steps = Math.ceil(h / 3.46)
    box(0x90867b, x, base - 0.024, 0, 2.47, 1.71, 2.47)
    for (const side of pair) {
      const z = side * 0.875
      for (const dir of pair) girder(x + dir, base, x + dir * 0.434, base + h, z, 0.148)
      for (let n = 0; n < steps; n++) {
        const lo = base + (n * h) / steps,
          hi = lo + h / steps,
          w = 1 - (0.566 * n) / steps
        for (let k of pair) {
          girder(x - w * k, lo, x + (w - 0.566 / steps) * k, hi, z, 0.076)
          box(steel, x + w * k, lo, 0, 0.132, 0.127, 1.841)
          box(
            steel,
            x + w * k,
            (lo + hi) / 2,
            0,
            0.087,
            Math.hypot(hi - lo, 1.765),
            0.09,
            null,
            k * Math.atan2(1.765, hi - lo),
          )
        }
        box(steel, x, lo, z, 2 * w, 0.122, 0.145)
      }
      box(steel, x, base + h - 0.13, 0, 1.42, 0.317, 7.82)
      box(iron, x, base + h - 0.466, side * halfTrack, 2.103, 0.232, 0.662)
      for (let j = -2; j <= 2; j++)
        cyl(gray, x + 0.397 * j, y + hanger + 0.179, side * halfTrack, 0.169, 0.585, PI / 2)
      for (let j = -4; j <= 4; j++) cyl(steel, x + 0.631, base + h + 0.39, j * 0.875, 0.038, 1.033)
      box(steel, x + 0.631, base + h + 0.852, 0, 0.064, 0.064, 7.21)
      box(cream, x, base + 1.3, side * 0.937, 0.843, 0.797, 0.073)
      decal(
        label('0' + (piers.findIndex((p) => p[0] === x) + 1), '#235248', '#ffe9ae', 1),
        x,
        base + 1.3,
        side * 0.987,
        0.68,
        0.652,
        side < 0 ? PI : 0,
      )
    }
  }
}
const gray = 0x56534e
function cabin(number) {
  const red = number === 1 ? 0xb93d2c : 0xc84530
  return movingGroup(() => {
    // Rounded end panels, glazed corners, a continuous brass handrail.
    const points = [
      [1.71, -1.004],
      [1.71, 1.004],
      [1.38, 1.281],
      [-1.38, 1.281],
      [-1.71, 1.004],
      [-1.71, -1.004],
      [-1.38, -1.281],
      [1.38, -1.281],
    ]
    for (let j = 0; j < points.length; j++) {
      const [x, z] = points[j],
        [u, v] = points[(j + 1) % points.length],
        w = Math.hypot(u - x, v - z)
      const a = -Math.atan2(v - z, u - x)
      const ledge = (h, dy, d, c) => box(c, (x + u) / 2, h, (z + v) / 2, w + 0.014, dy, d, null, 0, a)
      ledge(0.504, 0.936, 0.081, red)
      ledge(0.082, 0.163, 0.121, steel)
      ledge(0.968, 0.103, 0.117, teal)
      ledge(2.288, 0.117, 0.125, teal)
      ledge(2.387, 0.143, 0.147, cream)
      cyl(teal, x, 1.217, z, 0.056, 2.415)
      // Leave clear openings above the waist rail for an unobstructed view.
      box(0xdebe79, (x + u) * 0.458, 0.972, (z + v) * 0.458, w * 0.963, 0.048, 0.053, null, 0, a)
    }
    for (const k of pair) {
      box(red, 0, 1.101, k * 1.332, 2.703, 0.058, 0.022)
      for (const j of pair) {
        box(teal, k * 1.714, 1.63, j * 0.635, 0.083, 1.243, 0.049)
        box(teal, j * 0.988, 1.628, k * 1.288, 0.061, 1.224, 0.073)
        girder(0, 0.163, j * 1.19, 0.849, k * 1.332, 0.197, gold, 0.036)
        box(gold, 1.761 * k, 0.52, j * 0.449, 0.039, 0.178, 1.22, null, -j * 0.625)
      }
      decal(label('0' + number, '#244638', '#fff2c9', 1), 0, 0.631, k * 1.362, 0.413, 0.396, k > 0 ? 0 : PI)
      box(cream, 0, 2.354, k * 1.327, 2.68, 0.187, 0.106)
      box(steel, 0, 2.54, k * 0.828, 1.723, 0.109, 0.106)
      box(steel, 0.23 * k, 3.359, 0, 0.112, 1.755, 0.137, null, 0, 0, k * 0.322)
      box(steel, 0, 3.895, 0, 1.614, 0.183, 0.149)
      for (let i of [-0.21, 0.21]) cyl(iron, k * 0.558 + i, 4.165, 0, 0.153, 0.237, PI / 2)
      box(0x7a4335, 1.38 * k, 0.495, 0, 0.44, 0.101, 1.902)
      box(0x6e4030, 1.585 * k, 0.731, 0, 0.071, 0.455, 1.914)
    }
    for (const [y, c] of [
      [0.009, 0x554337],
      [2.375, cream],
    ]) {
      box(c, 0, y, 0, 3.297, 0.097, 2.151)
      box(c, 0, y, 0, 2.806, 0.104, 2.563)
    }
    for (let i = -6; i <= 6; i++) box(0x755648, i * 0.207, 0.078, 0, 0.198, 0.044, 2.489)
    box(0xdfc693, 0, 2.253, 0, 1.824, 0.136, 0.541)
    box(0xffefcb, 0, 2.172, 0, 1.744, 0.039, 0.397)
    for (let i = -5; i <= 5; i++) box(0xb9aa86, i * 0.293, 2.31, 0, 0.05, 0.046, 2.382)
    decal(label('ԵՐԵՎԱՆ   •   ՆՈՐՔ', '#762f23', '#ffefcb', 8), 0, 2.223, -1.221, 1.645, 0.232)
  })
}

export function ropeway() {
  // Stand between the benches, with both summits in the central pane.
  const riderOffset = 0.696
  const group = movingGroup(rigging)
  const cabins = [cabin(1), cabin(2)]
  group.add(...cabins)
  group.position.set(lower.origin.x, 0, lower.origin.z)
  group.rotation.y = -lower.angle
  scene.add(group)
  let carIndex = 0,
    elapsed = 0,
    down = false,
    active = false,
    passed = -1
  let s = first
  function position(i, x, t = 0) {
    const body = cabins[i],
      bank = 0.013 * Math.sin(t * 2.46) * Math.sin((PI * (x - first)) / (last - first))
    body.position.set(x, tramHeight(x), i ? halfTrack : -halfTrack)
    body.rotation.x = bank
  }
  position(0, first)
  position(1, last)
  function reset() {
    if (!active) return
    position(carIndex, down ? first : last)
    position(1 - carIndex, down ? last : first)
    active = false
  }
  return {
    get active() {
      return active
    },
    get down() {
      return down
    },
    get fraction() {
      return Math.abs((s - (down ? last : first)) / (last - first))
    },
    reset,
    begin(direction) {
      down = direction === 'down'
      carIndex = Number(cabins[0].position.x !== (down ? last : first))
      elapsed = 0
      passed = -1
      active = true
      s = down ? last : first
      chime()
    },
    tick(dt, p, fast) {
      group.visible = Math.abs(p.x - lower.origin.x - 275) < 1100 && Math.abs(p.z - lower.origin.z) < 821
      if (!active) return false
      elapsed += dt * (fast ? 3.25 : 1)
      s = journey(elapsed / 30, down)
      position(carIndex, s, elapsed)
      position(1 - carIndex, first + last - s, elapsed)
      const body = cabins[carIndex]
      const q = lower.world(s + riderOffset, body.position.z)
      p.set(q.x, body.position.y + 0.09, q.z)
      const n = piers.findIndex(([u]) => Math.abs(s - u) < 2.75)
      if (n >= 0 && n !== passed) {
        tramSound(true)
        passed = n
      }
      if (Math.floor(elapsed * 2) !== Math.floor((elapsed - dt * (fast ? 3.25 : 1)) * 2)) tramSound(false)
      soundscape(dt, 0, false, 0.015, true)
      return elapsed >= 30
    },
    look(yaw, pitch, external) {
      const body = cabins[carIndex],
        y = body.position.y
      if (external) {
        const side = carIndex ? 1 : -1
        const p = lower.world(s + (down ? 6 : -6), body.position.z + side * 10)
        const aim = lower.world(s, body.position.z)
        camera.position.set(p.x, y + 2.11, p.z)
        camera.lookAt(aim.x, y + 1.2, aim.z)
      } else {
        const p = lower.world(s + riderOffset, body.position.z)
        camera.position.set(p.x, y + 1.664, p.z)
        camera.rotation.set(pitch, -yaw, -body.rotation.x * 0.38, 'YXZ')
      }
      camera.fov = external ? 50 : 73
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
    },
  }
}

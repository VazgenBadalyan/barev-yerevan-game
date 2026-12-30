// The row of gates of metroParts.js: housings in the heap, wings and bars that move.
// spot and block turn a place of the part into a place of the hall; heard(place) is called
// when a gate opens.
import * as T from 'three'
import { leaf, write } from './metroSigns.js'

const { PI, sin, cos, abs, min, max } = Math

export function turnstiles(kit, group, { spot, block, barrier, heard }) {
  // Today: slim steel with a round nose, a ring of light (blue: come in, red: not this
  // way), two glass wings and a reader on a post. 'tripod' and 'white' are the older ones.
  const m = kit.materials, steel = 0xb4b3ae, wings = [], arrowPicture = (g, W, H) => {
    g.fillStyle = '#0b0c0d'
    g.fillRect(-9, -9, W + 18, H + 18)
    g.fillStyle = '#45e04a'
    const rows = ['0001000', '0011100', '0111110', '1111111', '0011100', '0011100', '0011100']
    rows.forEach((r, j) => [...r].forEach((q, i) => { if (q === '1') g.fillRect(W * (0.22 + i * 0.083), H * (0.2 + j * 0.088), W * 0.058, H * 0.062) }))
  }, stopPicture = (g, W, H) => {
    g.fillStyle = '#0b0c0d'
    g.fillRect(-9, -9, W + 18, H + 18)
    g.fillStyle = '#ff4a3a'
    for (let i = 0; i < 7; i++) for (const j of [i, 6 - i]) g.fillRect(W * (0.22 + i * 0.083), H * (0.22 + j * 0.083), W * 0.058, H * 0.06)
  }, readerPicture = (g, W, H) => {
    g.fillStyle = '#15161a'
    g.fillRect(-9, -9, W + 18, H + 18)
    g.fillStyle = '#d8d8d6'
    g.beginPath()
    g.arc(W / 2, H * 0.045, W * 0.035, 0, 7)
    g.fill()
    g.fillStyle = '#f4f2ee'
    g.fillRect(W * 0.08, H * 0.1, W * 0.84, H * 0.56)
    g.fillStyle = '#e4633a'
    g.fillRect(W * 0.08, H * 0.1, W * 0.84, H * 0.2)
    write(g, W, H * 0.4, [['ԲԱՐԻ ԳԱԼՈՒՍՏ', 0.13, '#fff', 700]])
    for (let i = 0; i < 7; i++) {
      g.fillStyle = ['#e9a23b', '#5b7fb5', '#c8503a', '#7d9a5c'][i % 4]
      g.fillRect(W * (0.1 + i * 0.116), H * (0.36 - 0.02 * (i % 3)), W * 0.1, H * (0.06 + 0.02 * (i % 3)))
    }
    g.fillStyle = '#8d8d8d'
    for (const y of [0.47, 0.51, 0.55]) g.fillRect(W * 0.2, H * y, W * 0.6, H * 0.012)
    g.strokeStyle = '#e8e8e8'
    g.lineWidth = W * 0.03
    g.strokeRect(W * 0.36, H * 0.74, W * 0.28, H * 0.1)
    for (let i = 1; i < 3; i++) {
      g.beginPath()
      g.arc(W * 0.68, H * 0.79, W * 0.07 * i, -0.8, 0.8)
      g.stroke()
    }
    g.fillStyle = '#4a1512'
    g.fillRect(W * 0.38, H * 0.9, W * 0.24, H * 0.055)
  }
  function gates(k, { x = 0, z = 0, y = 0, yaw = 0, count = 5, kind = 'new', pitch = kind === 'new' ? 0.82 : 0.92, ways, fill = [0, 0], fillPanel = 'red' } = {}) {
    const thick = kind === 'new' ? 0.18 : 0.26, long = kind === 'new' ? 1.3 : 1.15, high = 1, width = count * pitch + thick, passes = []
    // Most gates let people in, the last third lets them out.
    const wayOf = (i) => ways?.[i] ?? (count > 2 && i >= count - Math.round(count / 3) ? 'out' : 'in')
    const discs = kind === 'new' && ['go', 'no'].map((q) => kit.signs.cellOf('gate' + q, 0.13, 0.13, 420, q === 'go' ? arrowPicture : stopPicture)), screen = kind === 'new' && kit.signs.cellOf('reader', 0.15, 0.34, 420, readerPicture)
    const disc = (cell, turned) => {
      const g = new T.CircleGeometry(0.062, 16), { uv } = g.attributes
      for (let i = 0; i < uv.count; i++) uv.setXY(i, cell.u0 + (cell.u1 - cell.u0) * uv.getX(i), cell.v0 + (cell.v1 - cell.v0) * uv.getY(i))
      return g.rotateX(-PI / 2).rotateY(turned ? PI : 0)
    }
    k.into(x, y, z, -yaw)
    for (let i = 0; i <= count; i++) {
      const cx = (i - count / 2) * pitch
      block(x, z, yaw, cx, 0, thick, long, { y, h: high, clear: true })
      if (kind === 'new') {
        const c = { colour: steel, cut: 9 }, half = long / 2 - thick / 2, slot = { colour: 0x0d0d0d, cut: 9 }
        // A frame you can look through: top beam, bottom beam, posts.
        k.box(m.metal, cx, high - 0.075, 0, thick * 0.86, 0.15, 2 * half, c)
        k.box(m.metal, cx, 0.13, 0, thick * 0.86, 0.2, 2 * half, c)
        for (const s of [-1, 1]) {
          k.rod(m.metal, cx, 0.02, s * half, cx, high - 0.05, s * half, thick / 2, { colour: steel, sides: 18 })
          k.rod(m.metal, cx, high - 0.02, s * half, cx, high + 0.012, s * half, thick / 2, { colour: 0xc9c8c4, sides: 18 })
          k.rod(m.gloss, cx, high - 0.052, s * half, cx, high - 0.02, s * half, thick / 2 + 0.004, { colour: wayOf(min(i, count - 1)) === 'in' === s > 0 ? 0x0c4dff : 0xff1f1a, glow: 1.7, sides: 18, caps: false })
          k.add(discs[wayOf(min(i, count - 1)) === 'in' === s > 0 ? 0 : 1].m, disc(discs[wayOf(min(i, count - 1)) === 'in' === s > 0 ? 0 : 1], s < 0), cx, high + 0.018, s * half, { glow: 1.3 })
          k.rod(m.metal, cx, 0.22, s * 0.1, cx, high - 0.14, s * 0.1, 0.03, { colour: 0xc9c8c4, sides: 8, caps: false })
          for (const f of [-1, 1]) for (const v of [high - 0.1, 0.12]) k.box(m.gloss, cx + f * thick * 0.432, v, s * 0.32, 0.004, 0.02, 0.3, slot)
        }
        // The reader stands to the right of whoever comes.
        const own = i > 0 && wayOf(i - 1) === 'in' ? 1 : i < count && wayOf(i) === 'out' ? -1 : 0
        if (own) {
          k.into(cx, high, own * (half - 0.17), own > 0 ? PI : 0)
          k.rod(m.metal, 0, 0, 0, 0, 0.17, 0, 0.019, { colour: 0xc9c8c4, sides: 8, caps: false })
          k.box(m.gloss, 0, 0.31, 0.012, 0.166, 0.36, 0.035, { colour: 0xc4503a, soft: 0.012, rx: 0.3 })
          k.add(screen.m, leaf(screen), 0, 0.3105, -0.0105, { rx: 0.3, glow: 0.95 })
          k.out()
        }
      } else if (kind === 'white') {
        k.box(m.gloss, cx, 0.6, 0, thick - 0.05, 0.84, long - 0.2, { colour: 0xe6e5df, soft: 0.03 })
        for (const s of [-1, 1]) k.box(m.metal, cx, 0.6, s * (long / 2 - 0.06), thick, 0.88, 0.1, { colour: 0x55534f, soft: 0.02 })
        k.box(m.metal, cx, 1.03, 0, thick, 0.05, long, { colour: 0x4b4946, soft: 0.02 })
        for (const s of [-1, 1]) k.box(m.metal, cx, 0.09, s * 0.32, 0.12, 0.18, 0.16, { colour: 0x3a3936 })
        for (const f of [-1, 1]) {
          k.box(m.gloss, cx + f * (thick / 2 - 0.022), 0.6, -0.12, 0.004, 0.56, 0.03, { colour: 0x141414 })
          for (let n = 0; n < 3; n++) k.rod(m.gloss, cx + f * (thick / 2 - 0.026), 0.78, 0.05 + n * 0.13, cx + f * (thick / 2 - 0.018), 0.78, 0.05 + n * 0.13, 0.017, { colour: 0x141414, sides: 8 })
        }
      } else {
        k.box(m.metal, cx, 0.5 * high, 0, thick * 0.92, high - 0.08, long - thick, { colour: steel })
        for (const s of [-1, 1]) k.rod(m.metal, cx, 0.04, s * (long / 2 - thick / 2), cx, high - 0.04, s * (long / 2 - thick / 2), thick / 2, { colour: steel })
        k.box(m.metal, cx, high - 0.02, 0, thick, 0.04, long, { colour: 0xc6c5c0, soft: 0.02 })
        k.box(m.rough, cx, 0.02, 0, thick + 0.02, 0.04, long, { colour: 0x24221f })
      }
      if (i === count) continue
      const px = cx + pitch / 2, [gx, gz] = spot(x, z, yaw, px, 0)
      passes.push({ x: gx, z: gz, y, way: wayOf(i) })
      if (kind === 'new') {
        const q = { at: passes.at(-1), y, yaw, pitch, open: 0, fresh: true, hinges: [-1, 1].map((s) => ({ s, at: spot(x, z, yaw, px + s * (pitch / 2 - 0.012), 0) })), w: pitch / 2 - 0.045 }
        wings.push(q)
        continue
      }
      // The small lights of the older ones: green for you, red on the other side.
      for (const s of [-1, 1]) k.rod(m.gloss, cx, high + 0.03, -s * (long / 2 - 0.14), cx, high + 0.075, -s * (long / 2 - 0.14), 0.035, { colour: s > 0 ? 0xe03a28 : 0x42d86a, glow: 1.8, sides: 8 })
      if (kind === 'tripod') bars.push({ x: spot(x, z, yaw, cx + thick / 2, 0), y, yaw, pitch, turn: 0, goal: 0, base: 0, at: passes.at(-1), was: 0, fresh: true })
    }
    k.out()
    const line = (a, b) => barrier(k, { from: spot(x, z, yaw, a, 0), to: spot(x, z, yaw, b, 0), y, panel: fillPanel })
    if (fill[0]) line(-width / 2 - fill[0], -width / 2 - 0.05)
    if (fill[1]) line(width / 2 + 0.05, width / 2 + fill[1])
    return { width, passes }
  }
  const bars = [], still = new T.Matrix4(), turn = new T.Quaternion(), tip = new T.Vector3(), one = new T.Vector3(1, 1, 1), way = new T.Quaternion(), spin = new T.Quaternion(), at = new T.Vector3(), up = new T.Vector3(0, 1, 0)
  // Where you are in a passage: along its way in, and beside its middle.
  const within = (q, you) => {
    const dx = you.x - q.at.x, dz = you.z - q.at.z
    return [dx * sin(q.yaw) - dz * cos(q.yaw), abs(dx * cos(q.yaw) + dz * sin(q.yaw)), abs(you.y - q.y) < 1]
  }
  const crowdOf = (g, material, count, name) => {
    kit.paint.all.push(material)
    const o = new T.InstancedMesh(g, material, count)
    o.name = name
    o.frustumCulled = false
    group.add(o)
    return o
  }
  let arms = null, glass = null
  function moveWings(dt, you) {
    if (!wings.length) return
    if (!glass) {
      const w = wings[0].w, shape = new T.Shape(), r = 0.09
      shape.moveTo(0, 0.24).lineTo(w, 0.24).lineTo(w, 0.9 - r).quadraticCurveTo(w, 0.9, w - r, 0.9).lineTo(0, 0.9)
      const g = new T.ExtrudeGeometry(shape, { depth: 0.01, bevelEnabled: false, curveSegments: 5 }).translate(0, 0, -0.005)
      glass = crowdOf(g, new T.MeshStandardMaterial({ color: 0xcfe3e0, transparent: true, opacity: 0.3, roughness: 0.05, metalness: 0.1, depthWrite: false }), wings.length * 2, 'gate wings')
    }
    let changed = false
    for (const [i, q] of wings.entries()) {
      let goal = 0
      if (you) {
        const [along, side, level] = within(q, you)
        if (level && side < q.pitch / 2 + 0.12 && abs(along) < 1.45) goal = 1
        if (goal && q.open < 0.05) q.sense = along < 0 ? 1 : -1
      }
      if (goal && !q.goal) heard(q.at)
      q.goal = goal
      const d = goal - q.open
      if (abs(d) < 1e-3 && !q.fresh) continue
      q.open += Math.sign(d) * min(abs(d), dt * (goal ? 4.2 : 1.6))
      q.fresh = false
      changed = true
      const swing = q.open * q.open * (3 - 2 * q.open) * 1.48 * (q.sense ?? 1)
      q.hinges.forEach(({ s, at: [hx, hz] }, n) => {
        // Both wings turn away from you, back along the housing.
        turn.setFromAxisAngle(up, -q.yaw + (s < 0 ? swing : PI - swing))
        glass.setMatrixAt(i * 2 + n, still.compose(at.set(hx, q.y, hz), turn, one))
      })
    }
    if (changed) glass.instanceMatrix.needsUpdate = true
  }
  function moveBars(dt, you) {
    if (!bars.length) return
    arms ??= crowdOf(new T.CylinderGeometry(0.019, 0.019, 0.5, 8).translate(0, 0.25, 0), new T.MeshStandardMaterial({ color: 0xd8d8d4, metalness: 0.55, roughness: 0.3 }), bars.length * 3, 'gate bars')
    let changed = false
    const third = (PI * 2) / 3
    for (const [i, q] of bars.entries()) {
      if (you) {
        const [along, side, level] = within(q, you)
        if (level && side < q.pitch / 2 && abs(along) < 0.62) {
          // Whoever walks through turns the bars in front of him, a third of a round.
          if (!q.was) q.from = along < 0 ? -1 : 1
          q.was = 1
          q.goal = q.base - q.from * third * max(0, min(1, (0.62 - q.from * along) / 1.24))
        } else if (q.was) {
          q.was = 0
          q.goal = q.base = Math.round(q.goal / third) * third
        }
      }
      const d = q.goal - q.turn
      if (abs(d) < 1e-4 && !q.fresh) continue
      q.turn += d * min(1, dt * 14)
      q.fresh = false
      changed = true
      // The axis leans 45 degrees out of the box, so one bar lies across and two hang down.
      way.setFromAxisAngle(up, -q.yaw)
      for (let n = 0; n < 3; n++) {
        spin.setFromAxisAngle(tip.set(Math.SQRT1_2, -Math.SQRT1_2, 0), q.turn + n * third)
        turn.setFromUnitVectors(up, tip.set(1, 0, 0)).premultiply(spin).premultiply(way)
        arms.setMatrixAt(i * 3 + n, still.compose(at.set(q.x[0], q.y + 0.86, q.x[1]), turn, one))
      }
    }
    if (changed) arms.instanceMatrix.needsUpdate = true
  }

  return {
    gates,
    update(dt, you) {
      moveBars(dt, you)
      moveWings(dt, you)
    },
  }
}

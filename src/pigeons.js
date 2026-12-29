import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { size, streets } from './streets.js'
import { surfaceHeight } from './surfaceHeight.js'
import { offRoad } from './walkPlan.js'
import { movers } from './stir.js'
import { wings } from './sound.js'
import animals from './animalPlan.json' with { type: 'json' }

// Small flocks at some of the benches. They walk, stop and peck, make room for
// slow people, and all go up when somebody runs or drives at them. One draw call.
const flockMost = 11, flocksNear = 3, most = flockMost * flocksNear
const range = 70

function random(n) {
  const x = Math.sin(n * 91.7 + 3.1) * 24634.63
  return x - Math.floor(x)
}

// The groups of birdMinds.js have the square to themselves.
const taken = (q) => animals.birds.some((b) => Math.hypot(b.x - q.x, b.z - q.z) < 45 + (b.range ?? 0))
// Some benches have a flock. Decided by the place, so it is always the same ones.
export function flockAt(q) {
  const seed = q.x * 0.37 + q.z * 0.83
  return q.kind === 'bench' && random(seed) < 0.3 && !taken(q) ? 5 + Math.floor(random(seed + 1) * (flockMost - 4)) : 0
}

// part: 0 body, 1 head, 2 and 3 wings, 4 legs. Looks along +z. In metres.
function birdGeometry() {
  const parts = []
  function add(g, part, color, shade) {
    if (g.index) g = g.toNonIndexed()
    const n = g.attributes.position.count, colors = new Float32Array(n * 3), ids = new Float32Array(n).fill(part)
    const c = new T.Color()
    for (let i = 0; i < n; i++) {
      c.setHex(color)
      shade?.(c, g.attributes.position.getX(i), g.attributes.position.getY(i), g.attributes.position.getZ(i))
      c.toArray(colors, i * 3)
    }
    g.deleteAttribute('uv')
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    g.setAttribute('part', new T.BufferAttribute(ids, 1))
    parts.push(g)
  }
  const ball = (w, h, l, x, y, z, tilt, u = 8, v = 6) =>
    new T.SphereGeometry(1, u, v).scale(w, h, l).rotateX(tilt).translate(x, y, z)
  add(ball(0.056, 0.056, 0.115, 0, 0.125, 0, -0.2), 0, 0x8d95a3, (c, x, y, z) => {
    // The breast is darker with a little purple.
    if (z > 0.03) c.lerp(new T.Color(0x6a5f78), Math.min(1, (z - 0.03) * 14))
  })
  add(new T.BoxGeometry(0.06, 0.009, 0.1).rotateX(0.22).translate(0, 0.098, -0.135), 0, 0x6f7683, (c, x, y, z) => {
    if (z < -0.16) c.setHex(0x2c3038)
  })
  add(new T.CylinderGeometry(0.02, 0.037, 0.075, 7).rotateX(0.5).translate(0, 0.172, 0.094), 1, 0x3f6b5c, (c, x, y) => {
    if (y < 0.168) c.setHex(0x68487a)
  })
  add(ball(0.024, 0.024, 0.03, 0, 0.214, 0.118, 0, 7, 5), 1, 0x5b6573)
  add(new T.ConeGeometry(0.007, 0.028, 4).rotateX(Math.PI / 2 + 0.2).translate(0, 0.208, 0.156), 1, 0x2d2a2a)
  for (const k of [-1, 1]) {
    // From the shoulder to the tip, with the two dark bars.
    const wing = new T.BufferGeometry()
    const row = [[0, 0.05, -0.075], [0.09, 0.062, -0.075], [0.19, 0.04, -0.07], [0.285, -0.045, -0.075]]
    const p = []
    for (let i = 0; i < 3; i++) {
      const [x, a, b] = row[i], [u, c, d] = row[i + 1]
      p.push(x, 0, a, x, 0, b, u, 0, c, u, 0, c, x, 0, b, u, 0, d)
    }
    for (let i = 0; i < p.length; i += 3) p[i] *= k
    wing.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    wing.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2))
    wing.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => +(i % 3 === 1)), 3))
    add(wing, k < 0 ? 2 : 3, 0xa3abb8, (c, x, y, z) => {
      if (z < -0.06) c.setHex(0x4a505b)
      if (Math.abs(x) > 0.24) c.setHex(0x343943)
    })
    add(new T.BoxGeometry(0.006, 0.075, 0.006).translate(k * 0.022, 0.038, -0.005), 4, 0xb0503f)
    add(new T.BoxGeometry(0.018, 0.005, 0.034).translate(k * 0.022, 0.0025, 0.008), 4, 0xb0503f)
  }
  return mergeGeometries(parts)
}

// pose: how far the wings are open, their beat, the peck and the seed.
const poseGLSL = `
  attribute float part;
  attribute vec4 pose;
  varying vec3 birdTint;
  vec3 birdPose(vec3 p){
    if(part>1.5&&part<3.5){
      float k=part<2.5?-1.:1.;
      float x=abs(p.x);
      // Folded against the body, then open and beating from the shoulder.
      float beat=sin(pose.y)*(.75+.55*x/.28);
      float a=beat*pose.x;
      vec3 wide=vec3(k*(.03+x*cos(a)),.155+x*sin(a),p.z+.015);
      vec3 shut=vec3(k*(.045+.018*sin(min(1.,x*4.)*3.)),.150-.10*(.05-p.z)*3.*step(p.z,.05)-.02*x,.045-x*.62+p.z*.35);
      shut.y=.158-.22*max(0.,.05-p.z)-.05*x;
      return mix(shut,wide,pose.x);
    }
    if(part>3.5){
      // Legs fold back in the air.
      p.yz=mix(p.yz,vec2(.085,-.03-.5*p.y),pose.x);
      return p;
    }
    if(part>.5){
      // Down to the ground and back, and forward with every step.
      float a=pose.z*1.75;
      vec2 q=p.yz-vec2(.15,.07);
      q=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a));
      p.yz=q+vec2(.15-.055*pose.z,.07+.012*sin(pose.y)*(1.-pose.x));
      return p;
    }
    float t=.30*pose.z*(1.-pose.x);
    p.yz=vec2(.11,0.)+mat2(cos(t),sin(t),-sin(t),cos(t))*(p.yz-vec2(.11,0.));
    return p;
  }
`

function birdMaterials() {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: T.DoubleSide })
  m.onBeforeCompile = (s) => {
    s.vertexShader = poseGLSL + s.vertexShader.replace('#include <begin_vertex>', `
      vec3 transformed=birdPose(position);
      // Most are grey. Some are dark, some brown, a few almost white.
      float kind=fract(pose.w*7.3);
      birdTint=kind<.6?vec3(1.):kind<.78?vec3(.42,.43,.47):kind<.92?vec3(1.12,.78,.62):vec3(1.9,1.85,1.75);
      if(part>3.5||part>.5&&part<1.5&&kind<.6)birdTint=vec3(1.);
    `)
    s.fragmentShader = 'varying vec3 birdTint;\n' + s.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\n diffuseColor.rgb=min(diffuseColor.rgb*birdTint,vec3(.86));')
  }
  const shade = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide })
  shade.onBeforeCompile = (s) => {
    s.vertexShader = poseGLSL + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=birdPose(position);')
  }
  return { m, shade }
}

export function pigeons(scene, tiles) {
  const flocks = new Map()
  let mesh, pose, lastX = Infinity, lastZ = Infinity, lastTime = 0
  const t = new T.Object3D()
  const floor = (x, z) => {
    const tile = tiles.get(Math.floor(x / size) * 2000 + Math.floor(z / size))
    return tile ? surfaceHeight(tile.ground, x, z) + 0.022 : null
  }
  const open = (x, z) => !streets.solid(x, z) && !streets.contact(x, z, 0.2) && offRoad(streets, { x, z }, 0.5)
  function build() {
    mesh = new T.InstancedMesh(birdGeometry(), null, most)
    const { m, shade } = birdMaterials()
    mesh.material = m
    mesh.customDepthMaterial = shade
    pose = new T.InstancedBufferAttribute(new Float32Array(most * 4), 4).setUsage(T.DynamicDrawUsage)
    mesh.geometry.setAttribute('pose', pose)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.name = 'pigeons'
    mesh.castShadow = mesh.receiveShadow = true
    mesh.frustumCulled = false
    scene.add(mesh)
  }
  function spot(site, from) {
    for (let k = 0; k < 12; k++) {
      const a = Math.random() * 7, r = from ? 0.4 + Math.random() * 1.4 : 0.7 + Math.random() * 3.6
      const o = from ?? site
      const x = o.x + Math.cos(a) * r, z = o.z + Math.sin(a) * r
      if (Math.hypot(x - site.x, z - site.z) < 5.5 && open(x, z)) return { x, z }
    }
  }
  function flock(q) {
    const birds = []
    for (let k = flockAt(q); k > 0; k--) {
      const s = spot(q)
      const y = s && floor(s.x, s.z)
      if (y == null) continue
      birds.push({
        ...s, y, yaw: Math.random() * 7, seed: Math.random(), wing: 0, beat: Math.random() * 7, peck: 0,
        vx: 0, vy: 0, vz: 0, until: Math.random() * 3, act: 'stand', goal: null, up: 0,
      })
    }
    return { q, birds, turn: Math.random() > 0.5 ? 1 : -1 }
  }
  function choose(p, prepare) {
    const near = []
    // Ask for the one shared mesh on approach. The simulation, random
    // choices and positions still start at the original 70 metre range.
    const reach = !mesh && prepare ? range + 145 : range
    for (let i = Math.floor((p.x - reach) / size); i <= Math.floor((p.x + reach) / size); i++)
      for (let j = Math.floor((p.z - reach) / size); j <= Math.floor((p.z + reach) / size); j++)
        for (const q of streets.fixtures(i, j)) if (flockAt(q)) {
          const d = Math.hypot(q.x - p.x, q.z - p.z)
          if (d < range) near.push([d, q])
          else if (!mesh && d < reach) {
            build()
            mesh.visible = false
            prepare(mesh)
          }
        }
    near.sort((a, b) => a[0] - b[0])
    // Benches stand in rows. One flock to a row.
    const chosen = []
    for (const [, q] of near)
      if (chosen.length < flocksNear && chosen.every((o) => Math.hypot(o.x - q.x, o.z - q.z) > 22)) chosen.push(q)
    // Whoever is in view stays.
    for (const [q] of flocks) if (!chosen.includes(q) && (Math.hypot(q.x - p.x, q.z - p.z) > range || flocks.size > flocksNear)) flocks.delete(q)
    for (const q of chosen) if (!flocks.has(q) && flocks.size < flocksNear) {
      const made = flock(q)
      if (made.birds.length) flocks.set(q, made)
    }
  }
  function startle(f, from) {
    let sound = 0
    for (const b of f.birds) {
      if (b.act === 'fly') continue
      const x = b.x - from.x, z = b.z - from.z, d = Math.hypot(x, z) || 1
      b.act = 'fly'
      b.goal = null
      b.up = -d * 0.045 - Math.random() * 0.12
      b.air = 5 + Math.random() * 5
      b.vx = (x / d) * (2 + Math.random() * 1.6) + from.vx * 0.12
      b.vz = (z / d) * (2 + Math.random() * 1.6) + from.vz * 0.12
      b.vy = 2.6 + Math.random() * 1.5
      sound++
    }
    if (sound) wings(sound, Math.hypot(f.q.x - from.x, f.q.z - from.z))
  }
  function fly(f, b, dt, danger) {
    b.up += dt
    if (b.up < 0) return
    b.wing = Math.min(1, b.wing + dt * 9)
    b.peck = Math.max(0, b.peck - dt * 8)
    const landing = b.up > b.air && !danger
    if (landing && !b.goal) b.goal = spot(f.q)
    let wx, wy, wz
    if (landing && b.goal) {
      const x = b.goal.x - b.x, z = b.goal.z - b.z, d = Math.hypot(x, z)
      const ground = floor(b.goal.x, b.goal.z) ?? b.y
      const pace = Math.min(5, 0.7 + d * 0.9)
      wx = (x / (d || 1)) * pace
      wz = (z / (d || 1)) * pace
      wy = Math.max(-2.4, Math.min(2, (ground + d * 0.42 - b.y) * 2 - 0.25))
      if (d < 0.35 && b.y < ground + 0.12) {
        Object.assign(b, { act: 'stand', y: ground, vx: 0, vy: 0, vz: 0, until: 0.5 + Math.random() * 2, goal: null })
        return
      }
    } else {
      // A loose circle over the place they left.
      const x = b.x - f.q.x, z = b.z - f.q.z, d = Math.hypot(x, z) || 1
      const ring = 7 + 3 * b.seed, pull = (ring - d) * 0.5
      wx = (-z / d) * f.turn * 6 + (x / d) * pull
      wz = (x / d) * f.turn * 6 + (z / d) * pull
      wy = ((floor(b.x, b.z) ?? b.y - 6) + 5.5 + 2.6 * b.seed - b.y) * 0.9
      // Over a wall they turn back to the middle.
      if (streets.solid(b.x + b.vx * 0.5, b.z + b.vz * 0.5, b.y)) {
        wx = (-x / d) * 6
        wz = (-z / d) * 6
        wy = 3
      }
    }
    const k = 1 - Math.exp(-dt * 2.4)
    b.vx += (wx - b.vx) * k
    b.vy += (wy - b.vy) * k
    b.vz += (wz - b.vz) * k
    b.x += b.vx * dt
    b.y += b.vy * dt
    b.z += b.vz * dt
    const ground = floor(b.x, b.z)
    if (ground != null && b.y < ground) b.y = ground
    // Hard work going up. In the circle they glide now and then.
    const glide = !landing && b.vy < 0.4 && Math.sin(b.up * 1.7 + b.seed * 20) > 0.55
    b.beat += dt * (glide ? 0 : 34 + 8 * b.vy)
    if (glide) b.beat += (Math.round((b.beat - 0.25) / (2 * Math.PI)) * 2 * Math.PI + 0.25 - b.beat) * Math.min(1, dt * 8)
    turnTo(b, Math.atan2(b.vx, b.vz), dt * 6)
  }
  function turnTo(b, yaw, k) {
    b.yaw += Math.atan2(Math.sin(yaw - b.yaw), Math.cos(yaw - b.yaw)) * Math.min(1, k)
  }
  function walk(f, b, dt, close) {
    b.wing = Math.max(0, b.wing - dt * 5)
    b.until -= dt
    if (close) {
      // Hurry out of the way on foot.
      const x = b.x - close.x, z = b.z - close.z, d = Math.hypot(x, z) || 1
      const gx = b.x + (x / d) * 0.8, gz = b.z + (z / d) * 0.8
      if (open(gx, gz)) {
        b.goal = { x: gx, z: gz }
        b.act = 'go'
        b.hurry = 1
        b.until = 0.6
      }
    }
    if (b.act === 'go' && b.goal) {
      const x = b.goal.x - b.x, z = b.goal.z - b.z, d = Math.hypot(x, z)
      const pace = b.hurry ? 0.95 : 0.32
      turnTo(b, Math.atan2(x, z), dt * 7)
      if (d < 0.06 || b.until < -6) b.until = b.act = 0
      else {
        b.x += (x / d) * Math.min(d, pace * dt)
        b.z += (z / d) * Math.min(d, pace * dt)
        b.beat += dt * (b.hurry ? 24 : 13)
      }
      b.y = floor(b.x, b.z) ?? b.y
      b.peck = Math.max(0, b.peck - dt * 6)
    } else if (b.act === 'peck') {
      const k = 0.5 - 0.5 * Math.cos(b.until * 11)
      b.peck += (k - b.peck) * Math.min(1, dt * 22)
    } else b.peck = Math.max(0, b.peck - dt * 6)
    if (b.until <= 0 && b.act !== 'go' || !b.act) {
      const r = Math.random()
      b.hurry = 0
      b.goal = null
      if (r < 0.42) {
        b.act = 'peck'
        b.until = 0.57 * (1 + Math.floor(Math.random() * 5))
      } else if (r < 0.8 && (b.goal = spot(f.q, b))) {
        b.act = 'go'
        b.until = 0
      } else {
        b.act = 'stand'
        b.until = 0.4 + Math.random() * 2.2
      }
    }
  }
  return (p, time, small, prepare) => {
    const dt = Math.min(0.06, Math.max(0, time - lastTime))
    lastTime = time
    if (!p) {
      flocks.clear()
      if (mesh) mesh.visible = false
      lastX = Infinity
      return
    }
    if (Math.hypot(p.x - lastX, p.z - lastZ) > 9) {
      lastX = p.x
      lastZ = p.z
      choose(p, prepare)
    }
    if (!flocks.size) {
      if (mesh) mesh.visible = false
      return
    }
    if (!mesh) build()
    let n = 0
    for (const f of flocks.values()) {
      let danger = false
      for (const m of movers) {
        const d = Math.hypot(m.x - f.q.x, m.z - f.q.z)
        if (d > 16) continue
        // Residents know how to pass them. A runner or a car does not.
        // They live beside the road and only mind a car that comes at them.
        const fast = m.foot ? m.speed > 2.6 : m.speed > 3
        if (fast && d < (m.foot ? 8 : 4)) danger = true
        if (fast && f.birds.some((b) => b.act !== 'fly' && Math.hypot(b.x - m.x, b.z - m.z) < (m.foot ? 2.7 : 2.4) &&
            Math.abs(b.y - m.y) < 2)) startle(f, m)
      }
      for (const b of f.birds) {
        if (b.act === 'fly') fly(f, b, dt, danger)
        else {
          let close = null
          for (const m of movers) if (m.foot && Math.abs(m.x - b.x) < 1.1 && Math.abs(m.z - b.z) < 1.1) close = m
          walk(f, b, dt, close)
        }
        t.position.set(b.x, b.y, b.z)
        t.rotation.set(0, b.yaw, 0)
        const s = 1.08 + 0.16 * b.seed
        t.scale.set(s, s, s)
        if (b.act === 'fly') t.rotation.set(Math.max(-0.7, -b.vy * 0.16), b.yaw, 0, 'YXZ')
        t.updateMatrix()
        mesh.setMatrixAt(n, t.matrix)
        pose.setXYZW(n++, b.wing, b.beat % (Math.PI * 2), b.peck, b.seed)
        if (n === most) break
      }
      if (n === most) break
    }
    mesh.count = n
    mesh.visible = n > 0
    mesh.castShadow = !small
    mesh.instanceMatrix.needsUpdate = pose.needsUpdate = true
  }
}

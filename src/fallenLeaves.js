import * as T from 'three'
import { size, streets } from './streets.js'
import { surfaceHeight } from './surfaceHeight.js'
import { bindLamps, lightFieldGLSL } from './streetLighting.js'
import { meadowGLSL } from './meadow.js'
import { breeze, gustAt, gustGLSL, windWay } from './wind.js'
import { evening } from './squareShow.js'
import { raisedRoad } from './gorgePlan.js'
import { winter } from './season.js'
import { movers } from './stir.js'
import { kinds } from './treeShapes.js'

// Leaves on the ground below the trees and along the gutters, in one draw call.
// Every leaf has a place of its own in the city, so the same ones lie there when
// somebody comes back. Lying still they cost nothing. A strong gust, a car or a
// foot wakes the few it touches, and they sleep again where they come to rest.
const range = { full: 46, compact: 27 }
const capacity = { full: 2600, compact: 900 }
const cell = 8, across = size / cell
// These keep their needles.
const evergreen = new Set([kinds.spruce, kinds.pine, kinds.thuja])
// These keep coming down from the crowns.
const falling = 36

function random(n) {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453
  return x - Math.floor(x)
}

// Where leaves lie in one street tile: x, z and a number that makes each one
// different, sorted into cells. Decided once, from the trees and the curbs.
export function leafPlaces(slot, features) {
  const cells = new Map()
  let n = 0
  function put(x, z) {
    if (Math.floor(x / size) !== slot.i || Math.floor(z / size) !== slot.j) return
    const key = Math.floor(x / cell) * 65536 + Math.floor(z / cell)
    if (!cells.has(key)) cells.set(key, [])
    cells.get(key).push(x, z, random(x * 3.17 + z * 7.31 + n++))
  }
  const trees = slot.wood.filter((t) => !evergreen.has(t[3]))
  for (const [x, z, h] of trees) {
    const seed = x * 0.731 + z * 1.297
    // Some trees have been swept under this morning.
    const swept = random(seed)
    const count = swept < 0.18 ? 9 : Math.round((34 + 80 * random(seed + 1)) * Math.min(1.3, h / 9))
    for (let k = 0; k < count; k++) {
      const a = random(seed + k * 3.1) * Math.PI * 2, r = Math.pow(random(seed + k * 5.7), 0.62) * h * 0.46
      put(x + Math.cos(a) * r + windWay[0] * h * 0.1, z + Math.sin(a) * r + windWay[1] * h * 0.1)
    }
  }
  // Wind and wheels sweep them against the curb, in drifts with bare stretches.
  const near = (x, z) => trees.some((t) => Math.abs(t[0] - x) < 11 && Math.abs(t[1] - z) < 11)
  for (const f of features) {
    if (f.type !== 'road' || f.w < 6.6 || raisedRoad(f)) continue
    for (let k = 1; k < f.pts.length; k++) {
      const a = f.pts[k - 1], b = f.pts[k], length = Math.hypot(b.x - a.x, b.z - a.z)
      if (length < 3) continue
      const dx = (b.x - a.x) / length, dz = (b.z - a.z) / length
      for (const side of [-1, 1]) for (let s = 0.4; s < length; s += 0.42) {
        const drift = Math.sin(s * 0.31 + a.x * side) + Math.sin(s * 0.113 + a.z)
        const u = random(a.x + s * 1.7 + side * 91)
        if (u > 0.12 + 0.6 * Math.max(0, drift)) continue
        const off = side * (f.w / 2 - 0.2 - 0.75 * random(s + a.z * side) ** 3)
        const x = a.x + dx * s - dz * off, z = a.z + dz * s + dx * off
        if (near(x, z)) put(x, z)
      }
    }
  }
  return cells
}

// Five lobes around a stem, cupped a little. Leaves are 10 to 19 cm across.
function leafGeometry() {
  const rim = [], lobes = 5
  for (let i = 0; i <= lobes * 2; i++) {
    const a = -Math.PI * 0.86 + (i / (lobes * 2)) * Math.PI * 1.72
    const r = i % 2 ? 1 - 0.26 * Math.abs(a) / Math.PI : 0.5 - 0.08 * Math.abs(a)
    rim.push([Math.sin(a) * r * 0.55, 0.05 + r * r * 0.17, Math.cos(a) * r * 0.55])
  }
  const position = [0, 0, -0.1], index = []
  for (const p of rim) position.push(...p)
  for (let i = 1; i < rim.length; i++) index.push(0, i, i + 1)
  // The stem.
  const n = position.length / 3
  position.push(-0.018, 0.01, -0.08, 0.018, 0.01, -0.08, 0.05, 0.1, -0.62)
  index.push(n, n + 1, n + 2)
  const g = new T.InstancedBufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

function leafMaterial(focus) {
  const m = new T.MeshStandardMaterial({ roughness: 0.78, side: T.DoubleSide })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { breeze, leafFocus: focus, dusk: evening })
    bindLamps(s)
    s.vertexShader = `
      attribute vec4 leafAt, leafTurn;
      uniform float breeze;
      uniform vec3 leafFocus;
      varying vec3 leafShape;
      varying vec2 streetUV;
      ${meadowGLSL}${gustGLSL}
      mat3 leafFrame(){
        // Lying down it trembles in a gust before it lifts.
        float gust=windAt(leafAt.xz).z;
        float still=1.-smoothstep(0.,.25,abs(leafTurn.y)+abs(leafTurn.w));
        float shake=still*smoothstep(.48,.80,gust)*(.10+.30*fract(leafTurn.z*17.));
        float a=leafTurn.x, b=leafTurn.y+.22*(fract(leafTurn.z*7.)-.5)+shake*(1.+sin(breeze*(7.+5.*fract(leafTurn.z*29.))+leafTurn.z*40.));
        float c=leafTurn.w+.22*(fract(leafTurn.z*13.)-.5);
        float sa=sin(a),ca=cos(a),sb=sin(b),cb=cos(b),sc=sin(c),cc=cos(c);
        return mat3(ca,0.,-sa, 0.,1.,0., sa,0.,ca)*mat3(1.,0.,0., 0.,cb,sb, 0.,-sb,cb)*mat3(cc,sc,0., -sc,cc,0., 0.,0.,1.);
      }
    ` + s.vertexShader.replace('#include <beginnormal_vertex>', `
      mat3 turnLeaf=leafFrame();
      // Old leaves are rolled up more than fresh ones.
      float curl=.45+1.5*fract(leafTurn.z*23.);
      vec3 objectNormal=turnLeaf*normalize(vec3(normal.x*curl,normal.y,normal.z*curl));
    `).replace('#include <begin_vertex>', `
      float wide=(.105+.085*fract(leafTurn.z*11.))*leafAt.w;
      wide*=1.-smoothstep(.82*leafFocus.z,leafFocus.z,distance(leafAt.xz,leafFocus.xy));
      vec3 transformed=leafAt.xyz+turnLeaf*(position*vec3(1.,curl,1.))*wide;
      leafShape=vec3(position.xz,leafTurn.z);
      streetUV=leafAt.xz;
    `)
    s.fragmentShader = `
      uniform float dusk;
      varying vec3 leafShape;
      varying vec2 streetUV;
      ${lightFieldGLSL}
    ` + s.fragmentShader.replace('#include <map_fragment>', `
      float kind=fract(leafShape.z*31.), tone=fract(leafShape.z*53.);
      // Mostly dry and brown, some ochre and yellow, a few that fell green.
      vec3 leaf=mix(vec3(.17,.085,.035),vec3(.33,.18,.065),tone);
      if(kind>.52)leaf=mix(vec3(.42,.25,.06),vec3(.55,.36,.075),tone);
      if(kind>.80)leaf=mix(vec3(.60,.43,.07),vec3(.50,.45,.12),tone);
      if(kind>.93)leaf=mix(vec3(.16,.23,.05),vec3(.29,.33,.09),tone);
      float reach=length(leafShape.xy);
      // Veins run out to the lobes. The edges dry first.
      float vein=abs(sin(atan(leafShape.x,leafShape.y+.1)*2.9));
      leaf*=1.-.22*(1.-smoothstep(.0,.16,vein))*(1.-smoothstep(.001,.012,fwidth(reach)*.12));
      leaf*=1.-.38*smoothstep(.22,.55,reach);
      // The underside is paler.
      if(!gl_FrontFacing)leaf=mix(leaf,vec3(dot(leaf,vec3(.4,.5,.1))),.35)*1.22;
      diffuseColor.rgb=leaf;
      if(dusk>0.)totalEmissiveRadiance+=dusk*diffuseColor.rgb*vec3(.92,.65,.36)*.67*streetLight(streetUV);
    `)
  }
  return m
}

export function fallenLeaves(scene, tiles) {
  const most = capacity.full + falling
  const at = new Float32Array(most * 4), turn = new Float32Array(most * 4)
  const speed = new Float32Array(most * 3), spin = new Float32Array(most * 2)
  const state = new Uint8Array(most) // 0 not in use, 1 asleep, 2 awake, 3 on the way home
  const home = new Float32Array(most * 2)
  const awake = [], leaving = [], free = [], cells = new Map(), focus = { value: new T.Vector3(0, 0, 1) }
  const geometry = leafGeometry()
  const atBuffer = new T.InstancedBufferAttribute(at, 4).setUsage(T.DynamicDrawUsage)
  const turnBuffer = new T.InstancedBufferAttribute(turn, 4).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('leafAt', atBuffer)
  geometry.setAttribute('leafTurn', turnBuffer)
  const mesh = new T.Mesh(geometry, leafMaterial(focus))
  mesh.name = 'fallen leaves'
  mesh.receiveShadow = true
  mesh.frustumCulled = false
  mesh.visible = false
  scene.add(mesh)
  let lastX = Infinity, lastZ = Infinity, compact, lastTime = 0, next = 0, drop = 0, wait = 0
  let low = Infinity, high = -1
  // Some frames are never drawn. Changes wait here until one was.
  mesh.onAfterRender = () => {
    low = Infinity
    high = -1
  }
  const touch = (i) => {
    if (i < low) low = i
    if (i > high) high = i
  }
  const tileAt = (x, z) => tiles.get(Math.floor(x / size) * 2000 + Math.floor(z / size))
  // Paving slabs stand a little above the painted ground.
  function floor(x, z, i) {
    const tile = tileAt(x, z)
    return tile ? surfaceHeight(tile.ground, x, z) + 0.024 + 0.012 * random(i) : null
  }
  function reset(small) {
    cells.clear()
    awake.length = leaving.length = free.length = 0
    state.fill(0)
    at.fill(0)
    // The first places are for leaves on their way down. The lowest free one goes next.
    for (let i = falling + (small ? capacity.compact : capacity.full) - 1; i >= falling; i--) free.push(i)
    geometry.instanceCount = falling
    low = 0
    high = most - 1
    lastX = Infinity
  }
  function lay(i, x, z, seed) {
    const y = floor(x, z, i)
    if (y == null) return false
    at.set([x, y, z, 1], i * 4)
    home.set([x, z], i * 2)
    turn.set([seed * 251, 0, seed, 0], i * 4)
    state[i] = 1
    touch(i)
    return true
  }
  function open(key, tile) {
    const list = [], places = tile.leaves.get(key) ?? []
    for (let k = 0; k < places.length && free.length; k += 3) {
      const x = places[k], z = places[k + 1]
      if (streets.solid(x, z)) continue
      const i = free.pop()
      if (lay(i, x, z, places[k + 2])) list.push(i)
      else free.push(i)
    }
    cells.set(key, { list, tile })
  }
  function close(key) {
    for (const i of cells.get(key).list) {
      state[i] = 0
      at[i * 4 + 3] = 0
      touch(i)
      free.push(i)
    }
    cells.delete(key)
  }
  function gather(p, reach) {
    for (const [key, { tile }] of cells) {
      const x = (Math.floor(key / 65536 + 0.5) + 0.5) * cell, z = (key - Math.floor(key / 65536 + 0.5) * 65536 + 0.5) * cell
      if (Math.hypot(x - p.x, z - p.z) > reach + 14 || tileAt(x, z) !== tile) close(key)
    }
    const wanted = []
    for (let i = Math.floor((p.x - reach) / cell); i <= Math.floor((p.x + reach) / cell); i++)
      for (let j = Math.floor((p.z - reach) / cell); j <= Math.floor((p.z + reach) / cell); j++) {
        const x = (i + 0.5) * cell, z = (j + 0.5) * cell, d = Math.hypot(x - p.x, z - p.z)
        const key = i * 65536 + j
        if (d < reach + 6 && !cells.has(key)) wanted.push([d, key, x, z])
      }
    wanted.sort((a, b) => a[0] - b[0])
    for (const [, key, x, z] of wanted) {
      if (!free.length) break
      const tile = tileAt(x, z)
      if (!tile) continue
      tile.leaves ??= leafPlaces(tile, streets.features(tile.i, tile.j))
      open(key, tile)
    }
    // Few places on Republic Square are taken. Do not draw the empty ones behind them.
    let top = most
    while (top > falling && !state[top - 1]) top--
    geometry.instanceCount = top
  }
  function wake(i) {
    if (state[i] === 1) {
      state[i] = 2
      awake.push(i)
    }
    spin[i * 2] = (Math.random() - 0.5) * 9
    spin[i * 2 + 1] = (Math.random() - 0.5) * 11
  }
  // One leaf lets go of a crown nearby.
  function shed(p) {
    const tile = tileAt(p.x, p.z)
    const trees = tile?.wood.filter((t) => !evergreen.has(t[3]) && Math.hypot(t[0] - p.x, t[1] - p.z) < 26)
    if (!trees?.length) return
    const [x, z, h] = trees[Math.floor(Math.random() * trees.length)]
    const i = drop++ % falling, a = Math.random() * 7, r = Math.random() * h * 0.34
    const y = surfaceHeight(tile.ground, x, z) + h * (0.42 + 0.22 * Math.random())
    at.set([x + Math.cos(a) * r, y, z + Math.sin(a) * r, 0.02], i * 4)
    turn.set([a, 0, Math.random(), 0], i * 4)
    speed.set([0, 0, 0], i * 3)
    if (state[i] !== 2) state[i] = 1
    wake(i)
  }
  function disturb() {
    for (const m of movers) {
      if (m.speed < (m.foot ? 0.7 : 2)) continue
      const radius = m.foot ? 0.5 : 2.1, r2 = radius * radius
      const dx = m.vx / m.speed, dz = m.vz / m.speed
      const force = m.foot ? Math.min(1, m.speed / 6) : Math.min(1, m.speed / 13)
      const u = Math.floor(m.x / cell), v = Math.floor(m.z / cell)
      for (let i = u - 1; i <= u + 1; i++) for (let j = v - 1; j <= v + 1; j++) {
        const c = cells.get(i * 65536 + j)
        if (!c) continue
        for (const k of c.list) {
          const x = at[k * 4] - m.x, z = at[k * 4 + 2] - m.z
          if (x * x + z * z > r2 || Math.abs(at[k * 4 + 1] - m.y) > 0.6) continue
          // Feet kick forwards. A car drags them along and throws them out behind.
          if (state[k] === 2 && speed[k * 3 + 1] > 0) continue
          if (Math.random() > (m.foot ? 0.55 : 0.4)) continue
          wake(k)
          const out = Math.sign(x * -dz + z * dx) || 1, lift = Math.random()
          const along = m.speed * (m.foot ? 0.42 : 0.3) * (0.5 + Math.random() * 0.8)
          speed[k * 3] = dx * along - dz * out * force * (0.3 + 1.5 * lift)
          speed[k * 3 + 2] = dz * along + dx * out * force * (0.3 + 1.5 * lift)
          speed[k * 3 + 1] = force * (m.foot ? 0.5 + 1.1 * lift : 0.9 + 2.6 * lift)
        }
      }
    }
  }
  function blow(dt) {
    // Ask a part of the sleeping ones each time. A gust lasts for seconds.
    for (let k = 0; k < 220; k++) {
      const i = next++ % most
      if (state[i] !== 1) continue
      // The wind only blows one way and would leave the street bare. A few of those
      // that came far fade out, and lie below their tree again.
      if (i >= falling && Math.random() < 0.02 && Math.hypot(at[i * 4] - home[i * 2], at[i * 4 + 2] - home[i * 2 + 1]) > 4) {
        state[i] = 3
        leaving.push(i)
        continue
      }
      const gust = gustAt(at[i * 4], at[i * 4 + 2])
      if (gust > 0.7 + 0.28 * turn[i * 4 + 2] && Math.random() < 0.5) {
        wake(i)
        speed[i * 3] = speed[i * 3 + 2] = 0
        speed[i * 3 + 1] = 0.3 + Math.random() * 0.9
      }
    }
    for (let n = leaving.length - 1; n >= 0; n--) {
      const i = leaving[n], a = i * 4
      const gone = state[i] !== 3
      if (!gone) {
        touch(i)
        at[a + 3] -= dt * 1.2
        if (at[a + 3] > 0) continue
        if (lay(i, home[i * 2], home[i * 2 + 1], turn[a + 2])) {
          // Grows back where it fell, over a second.
          at[a + 3] = 0.01
          speed.fill(0, i * 3, i * 3 + 3)
          state[i] = 2
          awake.push(i)
        } else state[i] = 1
      }
      leaving[n] = leaving.at(-1)
      leaving.pop()
    }
    for (let n = awake.length - 1; n >= 0; n--) {
      const i = awake[n], a = i * 4, s = i * 3
      if (state[i] !== 2) {
        awake[n] = awake.at(-1)
        awake.pop()
        continue
      }
      touch(i)
      let x = at[a], y = at[a + 1], z = at[a + 2]
      const gust = gustAt(x, z), push = (0.15 + 1.15 * gust * gust) * 3.4
      const ground = floor(x, z, i)
      if (ground == null) {
        state[i] = 1
        continue
      }
      const seed = turn[a + 2], down = y <= ground + 0.004 && speed[s + 1] <= 0
      if (at[a + 3] < 1) at[a + 3] = Math.min(1, at[a + 3] + dt * 2)
      if (down) {
        // Skids, rolls over, and hops again while the gust lasts.
        const grip = Math.exp(-dt * 5.5)
        speed[s] *= grip
        speed[s + 2] *= grip
        if (gust > 0.66 + 0.2 * seed) {
          speed[s] += windWay[0] * push * dt * 3
          speed[s + 2] += windWay[1] * push * dt * 3
          if (Math.random() < dt * 2.2) speed[s + 1] = 0.35 + Math.random() * 1.1
        }
        const settle = 1 - Math.exp(-dt * 9)
        // Fall back onto the nearer side.
        for (const o of [1, 3]) {
          const flat = Math.round(turn[a + o] / Math.PI) * Math.PI
          turn[a + o] += (flat - turn[a + o]) * settle
        }
        turn[a] += (speed[s] - speed[s + 2]) * dt * 2
        if (at[a + 3] >= 1 && Math.hypot(speed[s], speed[s + 2]) < 0.05 && speed[s + 1] <= 0) {
          turn[a + 1] = Math.round(turn[a + 1] / Math.PI) * Math.PI % (Math.PI * 2)
          turn[a + 3] = Math.round(turn[a + 3] / Math.PI) * Math.PI % (Math.PI * 2)
          at[a + 1] = ground
          state[i] = 1
          continue
        }
      } else {
        const air = 1 - Math.exp(-dt * 2.1), sway = breeze.value * (3 + 2 * seed) + seed * 60
        speed[s] += (windWay[0] * push + Math.sin(sway) * 0.7 - speed[s]) * air
        speed[s + 2] += (windWay[1] * push + Math.cos(sway * 0.8) * 0.7 - speed[s + 2]) * air
        speed[s + 1] = Math.max(-0.75 - 0.5 * seed, speed[s + 1] - dt * 4.6)
        turn[a] += spin[i * 2] * dt * 0.5
        turn[a + 1] += spin[i * 2] * dt
        turn[a + 3] += spin[i * 2 + 1] * dt * 0.6
      }
      const px = x + speed[s] * dt, pz = z + speed[s + 2] * dt
      // Walls stop them. Asked only when a leaf comes to another half metre.
      if ((Math.floor(px * 2) !== Math.floor(x * 2) || Math.floor(pz * 2) !== Math.floor(z * 2)) && streets.solid(px, pz)) {
        speed[s] *= -0.2
        speed[s + 2] *= -0.2
      } else {
        x = px
        z = pz
      }
      y = Math.max(ground, y + speed[s + 1] * dt)
      if (y === ground) speed[s + 1] = Math.min(0, speed[s + 1])
      at[a] = x
      at[a + 1] = y
      at[a + 2] = z
    }
  }
  reset(false)
  return (p, t, small) => {
    const dt = Math.min(0.06, Math.max(0, t - lastTime))
    lastTime = t
    if (!p || winter.value) {
      mesh.visible = false
      if (cells.size) reset(compact)
      return
    }
    if (small !== compact) reset((compact = small))
    const reach = compact ? range.compact : range.full
    focus.value.set(p.x, p.z, reach)
    if (Math.hypot(p.x - lastX, p.z - lastZ) > 3 || (wait -= dt) < 0) {
      gather(p, reach)
      lastX = p.x
      lastZ = p.z
      wait = 1.5
    }
    disturb()
    blow(dt)
    // More come down in a gust.
    if (Math.random() < dt * (gustAt(p.x, p.z) > 0.62 ? 3.2 : 0.35)) shed(p)
    if (high >= low) {
      for (const b of [atBuffer, turnBuffer]) {
        b.clearUpdateRanges()
        b.addUpdateRange(low * 4, (high - low + 1) * 4)
        b.needsUpdate = true
      }
    }
    mesh.visible = cells.size > 0
    mesh.userData.awake = awake.length
  }
}

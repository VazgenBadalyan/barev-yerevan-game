// Puts the New Year of Yerevan on the streets. Nothing is made before somebody
// chooses winter and comes near, one place per frame, and in summer it is all hidden.
import * as T from 'three'
import { phone, planted, resting, scene } from './engine.js'
import { evening } from './squareShow.js'
import { fairyLights } from './fairyLights.js'
import { winter } from './season.js'
import { glowMaterial, winterMaterial } from './winterSheet.js'
import * as draw from './winterThings.js'
import { retireSolids, addSolid, board, gate, iceLevel, inPlace, places, spare } from './winterPlan.js'
import { drawMark, drawShop, drawString, lampMarks, shopSolids, streetStrings, tile, tileOf } from './winterStreets.js'
import { elevation } from './elevation.js'
import { avenueCoords, swanWalk } from './northPlan.js'
import { pools } from './shahumyanPlan.js'
import { poolSnow } from './basin.js'
import { museum } from './sightcentreMuseum.js'
import { streets } from './streets.js'
import { treeAt, world as crashes } from './breaking.js'

const { Kit, colours } = draw,
  { PI, sin, cos, hypot } = Math
const time = { value: 0 }
let paint, glow
const night = evening
// Where lights hang in a tree.
const hung = []
crashes.hung = (q) => winter.value > 0.5 && hung.some(({ x, z }) => hypot(q.x - x, q.z - z) < 0.6)

// Out here on purpose: made inside drawPlace, it would keep the whole drawing for good,
// long after the graphics card has it.
const treeLamp = (x, z) => ({ get down() { return treeAt(x, z)?.down } })

// Everything of one place in one drawing.
export function drawPlace(place, small = phone) {
  const o = new Kit(place.name.length * 7919)
  o.fine = small ? 0.5 : 1
  // Lights wound round a tree. In winter no car can fell it, and one that lay there already
  // has no lights until it stands again, see markOf().
  o.marks = []
  const wind = (u, y, v, yaw, how) => {
    const figures = o.position.length,
      lights = o.points.length,
      { x, z } = place.frame.world(u, v)
    o.at(u, y, v, yaw, () => draw.woundTree(o, how))
    hung.push({ x, z })
    o.marks.push({ lamp: treeLamp(x, z), off: false, parts: [['figures', figures, o.position.length], ['lights', lights, o.points.length]] })
  }
  for (const t of place.things)
    if (t.make === 'woundTree') wind(t.x, t.y, t.z, t.yaw, t.o)
    else o.at(t.x, t.y, t.z, t.yaw, () => draw[t.make](o, t.o))
  for (const s of place.strings ?? []) o.string(s.a, s.b, { sag: s.sag, colour: colours[s.colour ?? 'honey'], step: small ? 0.7 : 0.42, size: 0.5 })
  if (place.grove)
    for (const { inst, h, type } of planted) {
      const q = place.frame.local(inst.position.x, inst.position.z)
      if (type === 3 || h <= 5 || !place.grove(q.x, q.z)) continue
      wind(q.x, 0, q.z, 0, { h, r: 0.022 * h })
    }
  if (place.museum) gallery(o, small)
  if (place.rink) boards(o)
  if (place.pools) for (const q of pools) blanket(o, q.x - q.w / 2 + 0.19, q.z - q.d / 2 + 0.19, q.w - 0.38, q.d - 0.38)
  return o
}
// The National Gallery behind the fountain: arches drawn in light, a net of small
// warm bulbs on the wall and blue stars between them.
function gallery(o, small) {
  const step = small ? 0.62 : 0.36
  o.at(7.5, 0, -142, 0.044, () => {
    for (const { x, r } of museum.arches) {
      const z = (Math.abs(x) < museum.middle ? museum.front : museum.wing) + 0.12
      const q = r + 0.28
      for (let y = 2.4; y < museum.impost; y += step) for (const k of [-1, 1]) o.bulb(x + k * q, y, z, colours.ivory, 0.6)
      for (let a = 0; a <= PI; a += step / q) o.bulb(x + q * cos(a), museum.impost + q * sin(a), z, colours.ivory, 0.6)
    }
    const top = museum.cornice - 0.3,
      hang = small ? 1.1 : 0.62
    for (let x = -museum.half + 0.4; x < museum.half; x += hang) {
      const z = (Math.abs(x) < museum.middle ? museum.front : museum.wing) + 0.16,
        n = 3 + Math.floor(o.chance(0, 6))
      for (let j = 0; j < n; j++) o.bulb(x, top - j * 0.42, z, j % 3 ? colours.honey : colours.ivory, 0.42)
    }
    for (let i = 0; i < 9; i++) {
      const x = -museum.half + ((i + 0.5) * 2 * museum.half) / 9
      const z = (Math.abs(x) < museum.middle ? museum.front : museum.wing) + 0.2
      draw.sparkle(o, x, 14.2, z, i % 2 ? 0.8 : 1.1, { colours: [colours.azure, colours.frost] })
    }
  })
}
// Snow lying in a dry pool, a little uneven.
const powder = draw.look('snow', 0xffffff, 0, 3)
function blanket(o, x, z, w, d) {
  const n = Math.ceil(w / 1.6),
    m = Math.ceil(d / 1.6)
  const y = (i, j) => poolSnow + 0.05 + 0.045 * sin(i * 2.1 + j * 1.3 + x) * cos(j * 1.9 - i * 0.7)
  const at = (i, j) => [x + (w * i) / n, y(i, j), z + (d * j) / m]
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) o.quad(at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j), powder)
}
function boards(o) {
  const rim = streets.lake.map(avenueCoords)
  let n = 0
  for (let i = 0; i < rim.length; i++) {
    const a = rim[i],
      b = rim[(i + 1) % rim.length],
      l = hypot(b[0] - a[0], b[1] - a[1]),
      parts = Math.max(1, Math.round(l / 3.9))
    for (let j = 0; j < parts; j++) {
      const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
      let from = at(j / parts),
        to = at((j + 1) / parts)
      // Leave the gate open and end the fence at the footbridge.
      const pieces = cut(from, to)
      for (const [p, q] of pieces) if (hypot(p[0] - q[0], p[1] - q[1]) > 0.3) draw.board(o, p, q, 0, n++)
    }
  }
}
function cut(a, b) {
  const free = (t) => {
    const u = a[0] + (b[0] - a[0]) * t,
      v = a[1] + (b[1] - a[1]) * t
    if (Math.abs(u - gate.u) < 2.4 && Math.abs(v - gate.v) < gate.half) return true
    const p = places.find((q) => q.rink).frame.world(u, v)
    return swanWalk(p.x, p.z) != null
  }
  const n = 24,
    pieces = []
  let start = null
  for (let i = 0; i <= n; i++) {
    if (!free(i / n)) start ??= i
    if (start != null && (free(i / n) || i === n)) {
      const at = (k) => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]
      pieces.push([at(start), at(free(i / n) ? i - 1 : i)])
      start = null
    }
  }
  return pieces
}
// White ice with the marks of blades, above the ground of the pond.
function ice() {
  const rim = streets.lake,
    mid = rim[0]
  const shape = new T.Shape(rim.map((q) => new T.Vector2(q.x - mid.x, mid.z - q.z)))
  const m = new T.MeshStandardMaterial({ color: 0xe6eff6, roughness: 0.24, metalness: 0, envMapIntensity: 0.8 })
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 iceAt;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\niceAt=position.xy;')
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec2 iceAt;
        float rough1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
          #define H(q) fract(sin(dot(q,vec2(127.1,311.7)))*43758.5)
          return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
        // Long arcs cut by skates: rings round far centres, thin and broken.
        float cuts(vec2 p){float d=0.;for(int i=0;i<6;i++){float k=float(i);
          vec2 c=vec2(sin(k*2.4)*31.,cos(k*3.7)*27.);float r=length(p-c);
          float w=max(fwidth(r)*1.2,.012);
          float l=abs(fract(r*(.45+.13*k)+.35*rough1(p*.16+k*9.))-.5)/(.45+.13*k);
          d+=(1.-smoothstep(w*.4,w*1.6,l))*smoothstep(.42,.7,rough1(p*.33+k*17.))*clamp(.02/w,0.,1.);}return min(1.,d);}`,
      )
      .replace(
        '#include <map_fragment>',
        `float frostAt=rough1(iceAt*.22)*.6+rough1(iceAt*1.7)*.4,cutAt=cuts(iceAt);
        diffuseColor.rgb=mix(vec3(.60,.74,.85),vec3(.90,.95,.99),smoothstep(.18,.72,frostAt));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.97),cutAt*.8);`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.12,.42,frostAt)+.4*cutAt;')
  }
  m.customProgramCacheKey = () => 'swan-lake-ice'
  const mesh = new T.Mesh(new T.ShapeGeometry(shape), m)
  mesh.rotation.x = -PI / 2
  mesh.position.set(mid.x, iceLevel, mid.z)
  mesh.receiveShadow = true
  mesh.name = 'Swan Lake • ice'
  return mesh
}

export function assemble(o, name) {
  paint ??= winterMaterial()
  glow ??= glowMaterial()
  const group = new T.Group()
  group.name = name
  const add = (mesh, part) => {
    mesh.name = name + ' • ' + part
    mesh.matrixAutoUpdate = false
    mesh.frustumCulled = true
    group.add(mesh)
    return mesh
  }
  if (o.position.length) {
    const body = add(new T.Mesh(o.geometry(), paint.solid), 'figures')
    body.castShadow = !phone
    body.customDepthMaterial = paint.depth
    body.receiveShadow = true
  }
  if (o.points.length) add(fairyLights(o.points, o.bulbs, time, night), 'lights')
  if (o.glows.length) add(new T.Mesh(o.glowGeometry(), glow), 'glow').renderOrder = 2
  return group
}

// The shops and the lights over the streets, one tile of the city at a time.
function drawTile(i, j, slot, shops, strings) {
  const o = new Kit(i * 131 + j),
    [X, Z] = [i * tile, j * tile]
  o.fine = phone ? 0.45 : 0.8
  o.at(-X, 0, -Z, 0, () => {
    for (const q of strings) drawString(o, q, phone)
    o.marks = lampMarks(streets, slot.heads ?? []).map((q, k) => {
      const figures = o.position.length,
        lights = o.points.length
      drawMark(o, q, k)
      return { lamp: q.lamp, off: false, parts: [['figures', figures, o.position.length], ['lights', lights, o.points.length]] }
    })
    for (const s of shops) o.at(s.x, elevation(s.x, s.z), s.z, Math.atan2(s.nx, s.nz), () => drawShop(o, s, phone))
  })
  return o
}
// The ornament of a lamp goes when a car has knocked the lamp over, and comes back with it.
const follow = (b) => {
  for (const mark of b.marks) if (!!mark.lamp?.down !== mark.off) markOf(b, mark)
}
function markOf(b, mark) {
  mark.off = !mark.off
  for (const [part, from, to] of mark.parts) {
    const position = b.children.find((m) => m.name.endsWith(part))?.geometry.attributes.position
    if (!position) continue
    for (let i = from + 1; i < to; i += 3) position.array[i] += mark.off ? -500 : 500
    position.addUpdateRange(from, to - from)
    position.needsUpdate = true
  }
}
const group = (list, at) => {
  const map = new Map()
  for (const q of list) {
    const key = tileOf(at(q).x, at(q).z)
    if (!map.has(key)) map.set(key, [])
    map.get(key).push(q)
  }
  return map
}

export function winterCity() {
  const built = new Map(),
    blocks = new Map()
  const shopWalls = new Set()
  let fronts, strings, previousShops
  const reach = phone ? 150 : 215
  // Slots come and go with the tiles of the city, the decorations go with them.
  function dress(p, tiles, shops, busy) {
    if (shops !== previousShops) {
      previousShops = shops
      retireSolids(shopWalls)
      fronts = strings = undefined
    }
    if (!winter.value) {
      for (const b of blocks.values()) if (b) b.visible = false
      return
    }
    if (!fronts) {
      fronts = group(shops, (q) => q)
      strings = group(streetStrings(streets), (q) => q)
      for (const s of shops) for (const q of shopSolids(s)) {
        shopWalls.add(q)
        addSolid(q)
      }
      spare(p)
      return
    }
    for (const [key, b] of blocks)
      if (!tiles.has(key)) {
        if (b) {
          scene.remove(b)
          for (const part of b.children) part.geometry.dispose()
        }
        blocks.delete(key)
      }
    for (const [key, slot] of tiles) {
      const dx = Math.max(0, Math.abs((slot.i + 0.5) * tile - p.x) - tile / 2),
        dz = Math.max(0, Math.abs((slot.j + 0.5) * tile - p.z) - tile / 2),
        near = hypot(dx, dz) < reach
      let b = blocks.get(key)
      if (b === undefined) {
        if (!near || busy) continue
        busy = true
        const o = drawTile(slot.i, slot.j, slot, fronts.get(key) ?? [], strings.get(key) ?? [])
        b = o.position.length || o.points.length ? assemble(o, 'New Year street') : null
        if (b) {
          b.position.set(slot.i * tile, 0, slot.j * tile)
          for (const part of b.children) if (part.isMesh) part.castShadow = false
          b.marks = o.marks
          scene.add(b)
        }
        blocks.set(key, b)
      }
      if (!b) continue
      b.visible = near
      follow(b)
    }
  }
  return (p, t, tiles, shops) => {
    time.value = t
    let busy = false
    for (const place of places) {
      const near = winter.value && inPlace(place, p, built.has(place) ? 12 : 0)
      let group = built.get(place)
      if (!group) {
        if (!near || busy) continue
        busy = true
        const from = resting?.begin()
        const o = drawPlace(place)
        group = assemble(o, place.name + ' • New Year')
        group.marks = o.marks
        group.position.set(place.frame.world(0, 0).x, 0, place.frame.world(0, 0).z)
        group.rotation.y = -place.frame.angle
        if (place.rink) {
          const surface = ice()
          surface.applyMatrix4(new T.Matrix4().makeRotationY(place.frame.angle).multiply(new T.Matrix4().makeTranslation(-group.position.x, 0, -group.position.z)))
          group.add(surface)
        }
        scene.add(group)
        built.set(place, group)
        resting?.add(group, from)
      }
      group.visible = !!near
      follow(group)
    }
    dress(p, tiles, shops, busy)
  }
}
export { board }

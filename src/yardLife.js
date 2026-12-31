// Life between the houses, drawn: the plan of yardPlan.js as one mesh per city tile.
// The plan and its walls are made with the tile. The mesh follows when the camera
// comes closer than 175 m and goes again behind it. Small things end at about
// 70 m, and the shadow pass only sees what throws a real shadow. The cars around the
// camera are the ones of the streets (carFleet.js), the mesh has their shapes for afar.
import * as T from 'three'
import { phone, smoothGraphics, std } from './engine.js'
import { handOver } from './smallNumbers.js'
import { frame } from './sites.js'
import { evening } from './squareShow.js'
import { winter } from './season.js'
import { size, streets } from './streets.js'
import { yardSheets } from './yardPaint.js'
import { furnished, planYard } from './yardPlan.js'
import { sweptStrips } from './living/plan.js'
import { bring, take } from './breaking.js'
import { ruleOf } from './madeThings.js'
import { build, groundOf, Heap, order } from './yardShapes.js'
import { CarStand } from './carFleet.js'
import { spaces } from './parkingSpaces.js'

const wind = { value: 0 }
let material
function yardMaterial() {
  if (material) return material
  material = std(0xffffff, { roughness: 0.93, side: T.DoubleSide })
  material.name = 'Yards'
  const sheets = { value: yardSheets() },
    reach = { value: new T.Vector2(90, 45) }
  material.userData.reach = reach.value
  material.userData.cut = true // see firstSight.js
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { yardSheets: sheets, winter, night: evening, wind, reach })
    s.vertexShader =
      `attribute vec4 tone; attribute vec2 patch2; attribute vec4 sheet; uniform float wind;
       varying vec2 yardUV; varying vec3 yardTone; varying float yardUp;
       flat varying vec3 yardKind;\n` +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         yardUV=patch2; yardKind=sheet.xyz; yardUp=normal.y;
         yardTone=pow(tone.rgb,vec3(2.2));
         transformed+=vec3(1.,.0,.6)*tone.a*.24*(sin(wind*1.7+position.x*.9+position.z*.7)*.6+.35);`,
      )
    s.fragmentShader =
      `precision highp sampler2DArray; uniform sampler2DArray yardSheets; uniform float winter,night; uniform vec2 reach;
       varying vec2 yardUV; varying vec3 yardTone; varying float yardUp;
       flat varying vec3 yardKind;\n` +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `float yardFar=length(vViewPosition);
           if(yardKind.z>2.5?yardFar>reach.y:yardKind.z>.5&&yardFar>reach.x)discard;
           vec4 yardInk=texture(yardSheets,vec3(yardUV,yardKind.x));
           bool cutOut=yardKind.y>1.5&&yardKind.y<2.5;
           if(cutOut){
             // Leaves fall in winter, wire is gone where one cannot see it any more.
             float hole=yardKind.x>6.5?mix(.5,1.2,smoothstep(14.,34.,yardFar)):.45+.62*winter;
             if(yardInk.a<hole)discard;
             diffuseColor.rgb=yardInk.rgb*yardTone;
           }else diffuseColor.rgb=mix(yardInk.rgb,yardInk.rgb*yardTone,yardInk.a);
           diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.79,.84,.91),winter*smoothstep(.45,.85,yardUp)*.86);`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
           bool lacquer=yardKind.y>.5&&yardKind.y<1.5;
           if(lacquer)roughnessFactor=.24;`,
        )
        .replace(
          '#include <opaque_fragment>',
          `if(lacquer){
             // Lacquer shows the sun as one small spot, a car is no mirror of tin.
             outgoingLight-=reflectedLight.directSpecular*mix(.93,.72,yardInk.a);
             // A little sky on roof, bonnet and glass.
             vec3 eye=normalize(vViewPosition);
             float edge=1.-max(0.,dot(eye,normal));
             vec3 back=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
             vec3 sky=mix(vec3(.30,.28,.26),vec3(.52,.66,.86),smoothstep(-.08,.34,back.y));
             outgoingLight+=sky*(.035+.42*edge*edge*edge+(1.-yardInk.a)*.07)*mix(1.,.10,night);
           }
           #include <opaque_fragment>`,
        )
  }
  return material
}

let last = 0,
  dressed = 0
// So far from the camera the real cars stand, in metres.
const real = phone ? 28 : smoothGraphics ? 48 : 62
const pose = new T.Euler(0, 0, 0, 'YXZ')
// What a car can knock over: what it is most like in breakables.js, and half its width, its
// height and half its depth. The bins stand between walls of concrete and stay.
const movable = { bench: ['bench', 0.95, 0.85, 0.28], table: ['set', 1, 0.78, 1], grill: ['grill', 0.45, 0.85, 0.2] }
// Behaves like a level-of-detail node: the renderer calls update() each frame while
// the tile is part of the scene.
class YardTile extends T.Object3D {
  constructor(plan) {
    super()
    this.name = 'Yard'
    this.isLOD = true
    this.autoUpdate = true
    this.matrixAutoUpdate = false
    this.key = 'yard ' + plan.i + ' ' + plan.j
    this.plan = plan
    this.middle = { x: (plan.i + 0.5) * size, z: (plan.j + 0.5) * size }
    this.mesh = null
    this.stands = new Map() // number of the car -> CarStand
    this.cars = plan.cars
    spaces.add(this)
    // kentron.js lets go of a tile by its geometry.
    this.geometry = {
      dispose: () => {
        spaces.remove(this)
        this.clear()
        stand(plan, -1)
      },
    }
  }
  contains(x, z, margin) {
    return Math.abs(x - this.middle.x) <= size / 2 + margin && Math.abs(z - this.middle.z) <= size / 2 + margin
  }
  change(k, vacant) {
    const c = this.cars[k]
    c.vacant = vacant
    this.plan.solids[c.solid].ceiling = vacant ? Infinity : null
    this.stands.get(k)?.show(false)
    this.stands.delete(k)
    this.x = 1e9
    if (this.parts) {
      this.parts.setVacant(k, vacant)
      const index = this.mesh.geometry.index
      index.clearUpdateRanges()
      index.needsUpdate = true
    }
  }
  // The real cars around a place, or none at all.
  park(x, z) {
    this.plan.cars.forEach((c, k) => {
      const near = !c.vacant && Math.hypot(c.x - x, c.z - z) < real
      let stand = this.stands.get(k)
      if (!near) {
        stand?.show(false)
        this.stands.delete(k)
      } else if (!stand) {
        this.stands.set(k, (stand = new CarStand(c.look.body, c.look)))
        const { y, pitch, roll } = groundOf(c)
        stand.position.set(c.x, y + 0.012, c.z)
        stand.quaternion.setFromEuler(pose.set(pitch, c.yaw, roll))
        stand.show(true)
      }
    })
  }
  leave() {
    for (const stand of this.stands.values()) stand.show(false)
    this.stands.clear()
    this.x = this.z = 1e9
  }
  // Benches, tables and grills. Swings, sheds and everything with a foundation stays.
  things() {
    const { plan, mesh } = this
    const list = plan.things.flatMap(({ kind, x, z, yaw, hw, hd, low, high, corners: [from, to] }) => {
      const how = movable[kind]
      if (!how || to === from) return []
      const [w, h, d] = [Math.min(hw, how[1]), how[2], Math.min(hd, how[3])]
      return [{ kind, rule: ruleOf(how[0], w, h, d), x, y: (low + high) / 2, z, angle: yaw, parts: [{ skin: mesh.geometry, from, count: to - from }], frame: mesh.matrixWorld.elements }]
    })
    bring(this.key, list)
    for (const q of list) streets.claim(q, q.rule.size[0] + 0.1, q.rule.size[2] + 0.1)
  }
  clear() {
    this.leave()
    if (!this.mesh) return
    take(this.key)
    this.mesh.geometry.dispose()
    this.remove(this.mesh)
    this.mesh = this.parts = null
  }
  update(camera) {
    const e = camera.matrixWorld.elements
    const dx = Math.max(0, Math.abs(e[12] - this.middle.x) - size / 2),
      dz = Math.max(0, Math.abs(e[14] - this.middle.z) - size / 2)
    let d = Math.hypot(dx, dz)
    if (this.mesh) d = Math.hypot(d, Math.max(0, e[13] - this.top - 20))
    const far = phone ? 90 : smoothGraphics ? 120 : 175,
      near = phone ? 45 : smoothGraphics ? 52 : 72
    const now = performance.now()
    if (!this.mesh) {
      // One mesh in a frame, except right around the player.
      if (d > far - 10 || (d > 20 && now - last < 14)) return
      last = now
      this.draw()
    } else if (d > far + 90) return this.clear()
    if (!this.mesh) return
    this.mesh.visible = d < far
    if (!this.mesh.visible) return this.stands.size ? this.leave() : undefined
    wind.value = (now / 1000) % 6283
    material.userData.reach.set(near, near * 0.42)
    const { parts, mesh } = this,
      g = mesh.geometry
    mesh.castShadow = !phone && d < 56
    if (d > near) {
      if (this.stands.size) this.leave()
      return g.setDrawRange(0, parts.far)
    }
    // Close by the list follows the camera: real cars around it, no benches that are too
    // far to see. One tile in a frame is enough.
    const moved = Math.hypot(e[12] - this.x, e[14] - this.z)
    if (moved > 40 || (moved > (d > 20 ? 7 : 3) && now - dressed > 12)) {
      dressed = now
      this.x = e[12]
      this.z = e[14]
      parts.dress(this.x, this.z, near + 7, 60, real)
      this.park(this.x, this.z)
      g.index.clearUpdateRanges()
      if (parts.farDirty) g.index.addUpdateRange(0, parts.far)
      g.index.addUpdateRange(...parts.close)
      g.index.addUpdateRange(...parts.shadow)
      g.index.needsUpdate = true
    }
    g.setDrawRange(...parts.close)
  }
  draw() {
    const { plan, middle } = this
    if (!plan.cars.length && !plan.things.length && !plan.fences.length) return
    const heap = build(plan, new Heap(middle.x, middle.z))
    const g = new T.BufferGeometry(),
      n = heap.n
    g.setAttribute('position', new T.BufferAttribute(heap.pos.slice(0, n * 3), 3))
    g.setAttribute('normal', new T.BufferAttribute(heap.nor.slice(0, n * 4), 4, true))
    g.setAttribute('tone', new T.BufferAttribute(heap.tone.slice(0, n * 4), 4, true))
    g.setAttribute('patch2', new T.BufferAttribute(heap.uv.slice(0, n * 2), 2))
    g.setAttribute('sheet', new T.BufferAttribute(heap.sheet.slice(0, n * 4), 4))
    this.parts = order(heap)
    this.cars.forEach((c, k) => {
      if (c.vacant) this.parts.setVacant(k, true)
    })
    this.x = this.z = 1e9
    g.setIndex(new T.BufferAttribute(this.parts.list, 1))
    g.index.onUpload(() => { this.parts.farDirty = false })
    g.computeBoundingBox()
    g.computeBoundingSphere()
    this.top = g.boundingBox.max.y
    // What a car can knock over moves later, so its corners have to stay.
    const moves = this.plan.things.some(({ kind, corners: [from, to] }) => movable[kind] && to > from)
    if (phone) handOver(g, g.index, ...(moves ? [g.attributes.position, g.attributes.normal] : []))
    const mesh = new T.Mesh(g, yardMaterial())
    mesh.name = 'Yard things'
    mesh.position.set(middle.x, 0, middle.z)
    mesh.updateMatrix()
    mesh.matrixAutoUpdate = false
    mesh.receiveShadow = true
    // Leaves, wire and washing throw no shadow: they would throw a solid one.
    let start, count
    mesh.onBeforeShadow = () => {
      ;({ start, count } = g.drawRange)
      if (start) g.setDrawRange(...this.parts.shadow)
    }
    mesh.onAfterShadow = () => g.setDrawRange(start, count)
    this.mesh = mesh
    this.add(mesh)
    mesh.updateMatrixWorld(true)
    this.things()
  }
}

// Keep yards through changes in drawing distance. The street streamer
// drops them only when their whole tile leaves the resident region.
const plans = new Map()
function stand(plan, by) {
  plan.users = (plan.users ?? 0) + by
  for (const o of plan.solids.concat(plan.floors)) o.ceiling = plan.users > 0 ? null : Infinity
  // A cached plan may be returning after its loan was released out of sight.
  if (plan.users) for (const c of plan.cars) {
    if (!c.vacant) continue
    if (plan.users === 1 && by === 1) c.vacant = false
    else plan.solids[c.solid].ceiling = Infinity
  }
}
// Called for each new tile, after its trees, lamps and benches are known.
export function yardLife(i, j, group, wood, stuff) {
  const key = i * 2000 + j
  let plan = plans.get(key)
  if (!plan) {
    plans.set(key, (plan = planYard(streets, i, j, wood, stuff, undefined, undefined, sweptStrips())))
    for (const o of plan.solids) o.yardObject = true
    for (const o of plan.floors) o.yardObject = true
    const forget = streets.registerSite(frame(0, 0, 0), plan.solids.concat(plan.floors))
    streets.whenTileLeaves?.(i, j, () => {
      forget()
      plans.delete(key)
    })
  }
  stand(plan, 1)
  furnished.push([i, j])
  const tile = new YardTile(plan)
  group.add(tile)
  return tile
}

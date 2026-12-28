import * as T from 'three'
import { scene, std, phone, wide, shelf, smoothGraphics } from './engine.js'
import { handOver } from './smallNumbers.js'
import { streets, east, south, size } from './streets.js'
import { atTheStart } from './roofRange.js'
import { elevation } from './elevation.js'
import { character } from './housefronts.js'
import { typeOf } from './types/index.js'
import { evening } from './squareShow.js'
import { winter } from './season.js'
import { vegetation, treeHeight } from './vegetation.js'
import { farTrees } from './streetTrees.js'
import { assign, streetRows } from './treePlan.js'
import { inReach } from './hrazdanReach.js'
import { insidePolygon } from './streets.js'
import { terrainTiles } from './terrainTiles.js'
import { farther, openTrees } from './openLandTrees.js'
import { bindCover, coverGLSL } from './groundCover.js'
import { hillGLSL } from './hillCover.js'
import { openGroundGLSL } from './openLandGround.js'
import { shineWater, waterGLSL } from './waterCover.js'
import { Faces, farHouse, weight } from './farShapes.js'

// The city beyond the detailed blocks. Four by four tiles are one mesh with one
// material, built from the same map, heights and colours as the houses close by.
// A small picture says which tiles stand in full detail: their plain houses,
// trees and ground are left out. The plain houses also throw the wide shadows.
const block = 4,
  span = block * size
// What one still sees through the haze, in metres. Phones only look this far
// from the terraces above the city.
const reach = phone ? 1150 : 2450
const standing = new T.DataTexture(new Uint8Array(128 * 128), 128, 128, T.RedFormat)
standing.needsUpdate = true
const cell = (i, j) => (j & 127) * 128 + (i & 127)
// The detailed tile i, j has been built, or has gone.
export function tileStands(i, j, there) {
  standing.image.data[cell(i, j)] = there ? 255 : 0
  standing.needsUpdate = true
}
const hidden = { value: standing }

const houseGLSL = `
 varying vec4 vPaint;
 varying vec2 vBay;
 flat varying vec3 vHouse;
 uniform float dusk, winter;
 // The mean of a repeating stripe over one pixel. Never flickers, far away it
 // turns into an even tone.
 float bar(float x,float a,float b,float w){
   vec2 t=vec2(x-w*.5,x+w*.5), i=floor(t)*(b-a)+clamp(fract(t)-a,0.,b-a);
   return (i.y-i.x)/w;
 }
 float luck(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
 float glass=0.;
`
const houseColor = `
 vec3 stone=pow(vPaint.rgb,vec3(2.2));
 float kind=mod(vHouse.x,8.), seed=vPaint.a*255.;
 stone*=.95+.10*fract(seed*.37);
 if(kind>.5){
   vec2 w=max(fwidth(vBay),vec2(1e-4));
   float floors=vHouse.y, up=floors-vBay.y, shop=step(7.5,vHouse.x)*step(up,1.);
   vec2 id=floor(vBay);
   float shown=1.-smoothstep(.45,1.1,max(w.x,w.y));
   vec4 hole=kind<1.5?vec4(.22,.74,.15,.66):kind<2.5?vec4(.29,.69,.16,.72):kind<3.5?vec4(.28,.68,.20,.64):kind<4.5?vec4(.10,.90,.13,.76):vec4(.15,.85,.14,.42);
   if(shop>.5)hole=vec4(.07,.93,.24,.92);
   float across=bar(vBay.x,hole.x,hole.y,w.x), along=bar(vBay.y,hole.z,hole.w,w.y);
   glass=kind>5.5&&shop<.5?0.:across*along*step(.05,up);
   if(kind<1.5||kind>5.5){
     // Joints of the panels, one line on every floor.
     stone*=1.-.20*bar(vBay.y,0.,.05,w.y);
     if(kind<1.5&&floors>3.5&&shop<.5){
       float column=bar((vBay.x+fract(seed*.11)*3.)/3.,.05,.31,w.x/3.);
       float parapet=bar(vBay.y,.56,.97,w.y), open=1.-bar(vBay.y,.50,1.,w.y);
       vec3 front=mix(stone*1.12,vec3(.42,.42,.40),step(.5,fract(seed*.23)));
       stone=mix(stone,mix(stone*.42,front,parapet),column*.92);
       glass=mix(glass,open*.45,column);
     }
   }else if(kind<2.5){
     // The cornice and its shadow, frames around the windows.
     float cornice=1.-smoothstep(.05,.05+w.y,vBay.y);
     stone=mix(stone,stone*1.22,cornice);
     stone*=1.-.34*(1.-cornice)*(1.-smoothstep(.05,.20+w.y,vBay.y));
     stone*=1.+.10*(bar(vBay.x,.20,.78,w.x)*bar(vBay.y,.09,.80,w.y)-.4);
     stone*=1.-.10*step(up,1.);
   }else if(kind<3.5){
     stone*=1.-.42*(1.-smoothstep(.0,.16+w.y,vBay.y));
   }else if(kind<4.5){
     stone*=1.-.12*bar(vBay.y,.88,1.,w.y);
   }
   float a=luck(id+seed*vec2(1.7,3.1)), b=luck(id.yx+seed*2.3+11.);
   vec3 pane=mix(vec3(.040,.050,.060),vec3(.135,.175,.225),mix(.5,b,shown));
   pane=mix(pane,vec3(.36,.34,.30),mix(.16,step(.80,a),shown)*(1.-shop));
   // Under the lintel it is dark.
   pane*=1.-.5*shown*(1.-smoothstep(hole.z,hole.z+.14,fract(vBay.y)));
   stone=mix(stone,pane,glass);
   // Less light reaches the foot of a wall.
   stone*=.70+.30*smoothstep(-.1,.75,up);
   if(dusk>.01){
     float share=(kind<2.5?.40:kind<3.5?.30:.36)*smoothstep(.12,.85,dusk);
     float lamp=mix(share,smoothstep(1.-share,1.-share+.03,luck(id*1.3+seed*vec2(.9,2.7))),shown);
     vec3 warm=mix(vec3(1.,.50,.17),vec3(1.,.74,.42),mix(.45,b*b,shown));
     totalEmissiveRadiance+=warm*glass*(shop>.5?.62*smoothstep(.2,.8,dusk):lamp*(.34+.5*mix(.5,a,shown)));
   }
 }else{
   stone=mix(stone,vec3(.66,.75,.86),winter*.86*step(.5,vHouse.z));
 }
 diffuseColor.rgb=stone;
`
function houseMaterial() {
  const m = std(0xffffff, { roughness: 0.86 })
  m.name = 'Far houses'
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { dusk: evening, winter, standing: hidden })
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute vec4 facing, paint, wall;
        uniform sampler2D standing;
        varying vec4 vPaint; varying vec2 vBay; flat varying vec3 vHouse;`,
      )
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=facing.xyz;')
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        bool sight=wall.w>15.5;
        vPaint=paint; vBay=wall.xy*vec2(.01,.005); vHouse=vec3(wall.w-(sight?16.:0.),facing.w*127.,facing.y);
        int tile=int(wall.z+.5);
        // The model of a sight is only drawn up to half a kilometre away.
        if(texelFetch(standing,ivec2(tile&127,tile>>7),0).r>.5&&!(sight&&length(mvPosition.xyz)>390.))gl_Position=vec4(2.,2.,2.,1.);`,
      )
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + houseGLSL)
      .replace('#include <map_fragment>', houseColor)
      // A window here and there throws the sun back.
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.24,glass*.8);')
  }
  return m
}

// The trees of a tile stand where the detailed ones will stand. The few rules
// for single courts and gardens are left out, nobody sees them from here.
const random = (n) => {
  const x = Math.sin(n * 217.17 + 4.35) * 43321.79
  return x - Math.floor(x)
}
function* plant(i, j) {
  const items = streets.features(i, j),
    found = []
  const parks = items.filter((f) => f.type === 'park')
  const put = (x, z, h, source) => {
    if (Math.floor(x / size) !== i || Math.floor(z / size) !== j) return
    h = treeHeight(vegetation(x - east, z - south), h, source, random(x * 0.541 + z * 0.827))
    if (h < 3.4 || streets.solid(x, z) || inReach(x, z, 0.8)) return
    found.push([x, z, h, 1])
  }
  for (const f of parks) if (f.w === 1) for (let k = 0; k < f.pts.length; k += 5) put(f.pts[k].x, f.pts[k].z, 8 + random(f.pts[k].x) * 7, 'park')
  for (const [x, z, h] of streetRows(streets, i, j, items)) put(x, z, h, 'row')
  for (let n = 0; n < 108; n++) {
    if (n % 27 === 0) yield
    const hash = i * 7421 + j * 953 + n,
      x = (i + random(hash)) * size,
      z = (j + random(hash + 0.1)) * size
    const here = parks.filter((f) => insidePolygon(f.pts, x, z)),
      y = elevation(x, z)
    if (here.some((f) => f.w === 2) || (!here.length && n > 47 && !(y < -1.8 && y > -29))) continue
    if (streets.near(x, z).some((e) => {
      const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
      return Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) < e.street.w * 0.5 + 3.2
    })) continue
    put(x, z, (y < -1.8 ? 7.3 : 4.5) + random(hash + 0.17) * 9.5, here.length ? 'park' : 'infill')
  }
  yield
  for (const t of farther(openTrees(streets, i, j, items))) if (!found.some(([x, z]) => Math.abs(x - t[0]) < 3 && Math.abs(z - t[1]) < 3)) found.push(t)
  return assign(found, streets, items)
}
// The cards of streetTrees.js, without those of tiles in full detail.
let cards
function treeMaterial(original) {
  if (cards) return cards
  cards = original.clone()
  cards.customProgramCacheKey = () => 'far trees'
  cards.onBeforeCompile = (s, renderer) => {
    original.onBeforeCompile(s, renderer)
    s.uniforms.standing = hidden
    s.vertexShader = 'uniform sampler2D standing;\n' + s.vertexShader.replace(
      '#include <fog_vertex>',
      `#include <fog_vertex>
      ivec2 plot=ivec2(floor(instanceMatrix[3].xz/${size}.));
      if(texelFetch(standing,plot&127,0).r>.5)gl_Position=vec4(2.,2.,2.,1.);`,
    )
  }
  return cards
}

const near = (p, s) => Math.hypot(Math.max(0, Math.abs(p.x - s.x) - span / 2), Math.max(0, Math.abs(p.z - s.z) - span / 2))

export function farCity(isSight) {
  const group = new T.Group(),
    material = houseMaterial()
  group.name = 'Far city'
  scene.add(group)
  const sectors = new Map()
  for (const b of streets.blocks) {
    if (b.curb || b.h < 2.4) continue
    const I = Math.floor(b.pts[0].x / span),
      J = Math.floor(b.pts[0].z / span),
      key = I * 1000 + J
    let s = sectors.get(key)
    if (!s) sectors.set(key, (s = { I, J, x: (I + 0.5) * span, z: (J + 0.5) * span, blocks: [], state: 0 }))
    s.blocks.push(b)
  }
  // Hills and fields without a house have their trees too.
  for (let I = Math.floor(plot.x / span); I * span < plot.x + plot.w; I++)
    for (let J = Math.floor(plot.z / span); J * span < plot.z + plot.d; J++)
      if (!sectors.has(I * 1000 + J)) sectors.set(I * 1000 + J, { I, J, x: (I + 0.5) * span, z: (J + 0.5) * span, blocks: [], state: 0 })
  const matrix = new T.Matrix4()
  function stand(s, out, base, steps) {
    s.steps = steps
    // The same houses with the roofs that arrived later.
    if (s.mesh) {
      group.remove(s.mesh)
      if (s.caster) wide.casters.remove(s.caster)
      s.mesh.geometry.dispose()
    }
    const a = out.arrays(),
      g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(a.position, 4))
    g.setAttribute('facing', new T.BufferAttribute(a.normal, 4, true))
    g.setAttribute('paint', new T.BufferAttribute(a.color, 4, true))
    g.setAttribute('wall', new T.BufferAttribute(a.wall, 4))
    g.setIndex(new T.BufferAttribute(out.count < 65536 ? new Uint16Array(a.index) : a.index, 1))
    g.computeBoundingBox()
    g.computeBoundingSphere()
    if (phone) handOver(g)
    const mesh = (s.mesh = new T.Mesh(g, material))
    mesh.position.set(s.x, base, s.z)
    mesh.scale.setScalar(0.1)
    mesh.raycast = () => {}
    mesh.name = 'Far houses'
    mesh.userData.distant = true
    mesh.renderOrder = 4
    mesh.updateMatrix()
    mesh.matrixAutoUpdate = false
    group.add(mesh)
    if (wide) {
      const caster = (s.caster = new T.Mesh(g, wide.depth))
      caster.matrixAutoUpdate = false
      caster.matrixWorld.copy(mesh.matrix)
      wide.casters.add(caster)
      wide.changed()
    }
  }
  // Takes a little time and gives back control after every few houses.
  function* build(s) {
    const base = Math.round(elevation(s.x, s.z))
    const out = new Faces(s.x, base, s.z, s.blocks.length * 40)
    const steps = []
    // Built before all roofs were here, see loadRoofs in streets.js.
    s.plain = !streets.roofed && !atTheStart(s.x - east, s.z - south, span * Math.SQRT1_2)
    let n = 0
    for (const [b, w] of s.blocks.map((b) => [b, weight(b)]).sort((a, b) => b[1] - a[1])) {
      if (w < 1500 && !steps.length) steps.push(out.indices)
      if (w < 380 && steps.length < 2) steps.push(out.indices)
      const sight = b.custom || isSight(b)
      const style = character(b)
      farHouse(out, b, style, sight ? null : typeOf(b, style), sight)
      if (++n % 24 === 0) yield
    }
    while (steps.length < 3) steps.push(out.indices)
    yield
    if (s.blocks.length) stand(s, out, base, steps)
    s.state = 2
    if (s.planted) return
    yield
    const trees = []
    for (let i = s.I * block; i < (s.I + 1) * block; i++)
      for (let j = s.J * block; j < (s.J + 1) * block; j++) {
        trees.push(...(yield* plant(i, j)))
        yield
      }
    // Mixed, so that any first part of them is spread evenly.
    for (let k = trees.length - 1; k > 0; k--) {
      const r = Math.floor(random(k + s.I) * (k + 1))
      ;[trees[k], trees[r]] = [trees[r], trees[k]]
    }
    if (trees.length) {
      s.trees = farTrees(group, trees)
      s.trees.material = treeMaterial(s.trees.material)
      s.trees.name = 'Far trees'
      s.trees.userData.distant = true
      s.trees.renderOrder = 5
      s.total = trees.length
    }
    s.planted = true
  }
  let work = null,
    current = null,
    started = false
  const show = (s, p, far) => {
    const d = near(p, s)
    const seen = d < far
    if (s.mesh) {
      s.mesh.visible = seen
      if (seen) s.mesh.geometry.setDrawRange(0, s.steps[d < 700 ? 2 : d < 1450 ? 1 : 0])
    }
    if (s.trees) {
      s.trees.visible = d < far * 0.75
      s.trees.count = Math.ceil(s.total * (d < 420 ? 1 : d < 700 ? 0.72 : d < 1200 ? 0.55 : d < 1700 ? 0.35 : 0.2))
    }
  }
  const last = { x: Infinity, z: Infinity }
  let hurry = 0
  return {
    group,
    sectors,
    // "far" says how much of it can be seen at all now.
    update(p, active) {
      group.visible = active
      // A phone has no memory to spare while it opens the city. Its far houses come after
      // that, a few in every picture.
      if (!active || (phone && !shelf.open)) return
      const far = smoothGraphics && !phone ? reach * 0.82 : reach
      const from = performance.now()
      // After a jump across the city everything loads at once anyway, so the
      // houses around the new place get more time than on a walk.
      if (started && Math.hypot(p.x - last.x, p.z - last.z) > 260) hurry = from + 1600
      // While the page still shows its title there is time to build what
      // stands closest.
      const time = !started && !phone ? 420 : from < hurry ? 7 : smoothGraphics ? 1.1 : 1.6
      started = true
      let fresh = false
      do {
        if (!work) {
          let best = far
          current = null
          for (const s of sectors.values())
            if (s.state ? s.plain && streets.roofed && s.planted : !streets.awaited || atTheStart(s.x - east, s.z - south)) {
              const d = near(p, s)
              if (d < best) [best, current] = [d, s]
            }
          if (!current) break
          current.state = 1
          work = build(current)
        }
        if (work.next().done) {
          work = null
          fresh = true
        }
      } while (performance.now() - from < time)
      if (!fresh && Math.hypot(p.x - last.x, p.z - last.z) < 25 && far === last.far) return
      Object.assign(last, { x: p.x, z: p.z, far })
      for (const s of sectors.values()) if (s.state) show(s, p, far)
    },
  }
}

// ------------------------------------------------------------ the far ground

// Streets, water and the shade of the houses in one picture from above, five
// metres for each dot. Red, green and blue are painted on top of each other.
const plot = { x: east - 4740, z: south - 1310 - 5580, w: 9480, d: 11160 }
function drawPlan() {
  const k = phone ? 1 / 9.26 : 1 / 4.63,
    canvas = document.createElement('canvas')
  canvas.width = Math.round(plot.w * k)
  canvas.height = Math.round(plot.d * k)
  const c = canvas.getContext('2d', { willReadFrequently: true })
  c.fillStyle = '#000'
  c.fillRect(0, 0, canvas.width, canvas.height)
  c.setTransform(k, 0, 0, k, -plot.x * k, -plot.z * k)
  c.globalCompositeOperation = 'lighter'
  const outline = (path, pts, dx = 0, dz = 0) => {
    for (const [i, p] of pts.entries()) i ? path.lineTo(p.x + dx, p.z + dz) : path.moveTo(p.x + dx, p.z + dz)
    path.closePath()
  }
  // In the afternoon the shadows point east, a little north. A path gets slower with
  // every shape that is in it already: all houses in one took two seconds.
  c.fillStyle = '#0000ff'
  let shade = new Path2D(),
    shapes = 0
  for (const b of streets.blocks) {
    if (!(b.h > 3)) continue
    outline(shade, b.pts, b.h * 0.42, -b.h * 0.3)
    if (++shapes % 60) continue
    c.fill(shade)
    shade = new Path2D()
  }
  c.fill(shade)
  const wet = new Path2D()
  const waters = new Set()
  for (let i = Math.floor(plot.x / size); i * size < plot.x + plot.w; i++)
    for (let j = Math.floor(plot.z / size); j * size < plot.z + plot.d; j++)
      for (const f of streets.features(i, j)) if (f.type === 'park' && f.w === 2) waters.add(f)
  for (const f of waters) outline(wet, f.pts)
  c.fillStyle = '#00ff00'
  c.fill(wet)
  const roads = new Map()
  for (const { a, b, street } of streets.edges) {
    const w = Math.round(street.w)
    if (!roads.has(w)) roads.set(w, new Path2D())
    roads.get(w).moveTo(a.x, a.z)
    roads.get(w).lineTo(b.x, b.z)
  }
  c.globalCompositeOperation = 'lighten'
  c.strokeStyle = '#ff0000'
  c.lineCap = 'round'
  for (const [w, path] of roads) {
    c.lineWidth = w + 1.5
    c.stroke(path)
  }
  return canvas
}
function cityPlan() {
  const canvas = drawPlan(),
    map = new T.CanvasTexture(canvas)
  map.flipY = false
  map.colorSpace = T.NoColorSpace
  map.anisotropy = phone ? 2 : 8
  return shelf.add(map, canvas, drawPlan, Infinity)
}
export function farGround() {
  const plane = new T.PlaneGeometry(plot.w, plot.d, 288, 297).translate(0, south - plot.z - plot.d / 2, 0)
  const at = plane.attributes.position,
    { widthSegments: across, heightSegments: down } = plane.parameters
  const ground = (n, m = n) => elevation(east + (at.getX(n) + at.getX(m)) / 2, south - (at.getY(n) + at.getY(m)) / 2)
  for (let n = 0; n < at.count; n++) at.setZ(n, ground(n))
  plane.computeVertexNormals()
  // Its steps are 33 m long. Across a dip they would stand above the fine ground
  // of the tiles and one would see the sky through the gap, so they go lower there.
  const drop = new Float32Array(at.count).fill(0.8)
  const between = (n, m) => {
    const over = 0.8 + (at.getZ(n) + at.getZ(m)) / 2 - ground(n, m)
    drop[n] = Math.max(drop[n], over)
    drop[m] = Math.max(drop[m], over)
  }
  for (let j = 0, n = 0; j <= down; j++)
    for (let i = 0; i <= across; i++, n++) {
      if (i < across) between(n, n + 1)
      if (j < down) between(n, n + across + 1)
      if (i && j < down) between(n, n + across)
    }
  for (let n = 0; n < at.count; n++) at.setZ(n, at.getZ(n) - drop[n])
  const base = new T.Group(),
    material = std(0xffffff, { roughness: 0.95 })
  material.name = 'Far ground'
  material.userData.cut = true // see firstSight.js
  base.position.set(east, -0.08, south)
  base.rotation.x = -Math.PI / 2
  const plan = cityPlan()
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { winter, dusk: evening, standing: hidden, cityPlan: { value: plan } })
    bindCover(s, east, south)
    s.vertexShader = 'varying vec3 groundAt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n groundAt=(modelMatrix*vec4(position,1.)).xyz;')
    s.fragmentShader =
      coverGLSL + hillGLSL + waterGLSL + openGroundGLSL +
      `uniform float winter, dusk; uniform sampler2D standing, cityPlan; varying vec3 groundAt;\n` +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
        vec2 streetUV=groundAt.xz;
        if(texelFetch(standing,ivec2(floor(streetUV/${size}.))&127,0).r>.5)discard;
        vec2 gp=streetUV-coverFrame.xy, sheet=(streetUV-vec2(${plot.x}.,${plot.z}.))/vec2(${plot.w}.,${plot.d}.);
        float ndvi=summerIndex(streetUV), pixel=max(length(dFdx(gp)),length(dFdy(gp))), rock;
        vec4 wide=texture2D(groundNoise,gp*.043), calm=texture2D(groundNoise,gp*.0061);
        vec3 looks=normalize(inverseTransformDirection(normalize(vNormal),viewMatrix));
        vec3 wild=wildGround(gp,groundAt.y,looks,ndvi,wide,calm,pixel,rock);
        vec4 plan=texture2D(cityPlan,sheet), around=textureLod(cityPlan,sheet,5.);
        // Among houses the open ground is dust, asphalt and gardens.
        float town=smoothstep(.10,.34,around.r+around.b)*(1.-rock);
        // The same land as in the detailed tiles.
        float paved, tone, hill=smoothstep(.998,.985,looks.y);
        vec4 fine=texture2D(groundNoise,gp*.71);
        vec3 yard=openGround(gp,ndvi,landAt(streetUV),fine,wide,calm,fine,vec2(1.),pixel,hill,paved,tone);
        yard=mix(yard,vec3(.93,.94,.945)*tone,paved);
        vec3 ground=mix(yard,wild,smoothstep(.985,.93,looks.y));
        float road=smoothstep(.25,.75,plan.r);
        ground=mix(ground,vec3(.180,.178,.176),road);
        ground*=1.-.62*plan.b;
        ground=mix(ground,vec3(.64,.74,.85),winter*(.86-.5*road-.3*rock-.2*plan.b));
        waterShare=smoothstep(.3,.7,plan.g);
        diffuseColor.rgb=waterShare>0.?mix(ground,waterColor(gp,smoothstep(.5,1.,plan.g)*.9,.6,pixel),waterShare):ground;
        if(dusk>.01){
          float lamp=.35+.65*smoothstep(.55,.8,texture2D(groundNoise,gp*.11).a);
          totalEmissiveRadiance+=dusk*dusk*vec3(1.,.52,.18)*(.10*road*lamp+.012*town);
        }
        `,
        )
    shineWater(s)
  }
  for (const tile of terrainTiles(plane, 48, 54)) {
    const mesh = new T.Mesh(tile, material)
    mesh.raycast = () => {}
    mesh.userData.distant = true
    // After everything close by: what that covers costs nothing.
    mesh.renderOrder = 6
    base.add(mesh)
  }
  scene.add(base)
  return base
}

import { decodeVista, packedVista } from './vistaData.js'
import * as T from 'three'
import { vistaLens } from './vistaRange.js'
import { groundStream } from './groundStream.js'
import { groundFrame as plot, groundColumns, groundRows } from './groundPages.js'
import { scene, camera, renderer, std, phone, wide, shelf, smoothGraphics } from './engine.js'
import { handOver } from './smallNumbers.js'
import { streets, east, south, size } from './streets.js'
import { elevation } from './elevation.js'
import { evening } from './squareShow.js'
import { winter } from './season.js'
import { farTrees } from './streetTrees.js'
import { terrainTiles, terrainBatch } from './terrainTiles.js'
import { bindCover, coverGLSL } from './groundCover.js'
import { hillGLSL } from './hillCover.js'
import { openGroundGLSL } from './openLandGround.js'
import { shineWater, waterGLSL } from './waterCover.js'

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

export function farCity(compressed) {
  const group = new T.Group(),
    material = houseMaterial()
  group.name = 'Far city'
  scene.add(group)
  const sectors = new Map()
  const lens = vistaLens()
  for (const [i,j,x0,y0,z0,x1,y1,z1] of streets.cues.views) {
    const key = i+'_'+j
    const bounds = new T.Box3(new T.Vector3(x0,y0,z0),new T.Vector3(x1,y1,z1))
    sectors.set(key, { key, bounds, x:(i+.5)*span, z:(j+.5)*span })
  }
  function stand(s, a) {
    const { base, steps } = a
    s.steps = steps
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(a.position, 4))
    g.setAttribute('facing', new T.BufferAttribute(a.normal, 4, true))
    g.setAttribute('paint', new T.BufferAttribute(a.color, 4, true))
    g.setAttribute('wall', new T.BufferAttribute(a.wall, 4))
    g.setIndex(new T.BufferAttribute(a.index, 1))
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
  function retire(s) {
    s.request?.abort()
    s.request = s.ready = undefined
    if (s.mesh) {
      group.remove(s.mesh)
      s.mesh.geometry.dispose()
      if (s.caster) {
        wide.casters.remove(s.caster)
        wide.changed()
      }
    }
    if (s.trees) {
      group.remove(s.trees)
      // The cards and material are shared with the next sector.
      s.trees.dispose()
    }
    s.mesh = s.caster = s.trees = undefined
    s.built = false
  }

  let pending = 0
  function request(s) {
    const controller = s.request = new AbortController()
    pending++
    packedVista('view'+s.key, controller.signal, compressed).then(bytes => {
      if (!controller.signal.aborted) s.ready = bytes
    }).catch(error => {
      if (controller.signal.aborted) return
      s.retry = performance.now()+10000
      console.warn('Far city sector '+s.key, error)
    }).finally(() => {
      pending--
      if (s.request === controller) s.request = undefined
    })
  }

  function build(s) {
    const data = decodeVista(s.ready, s.x, s.z)
    s.ready = undefined
    s.built = true
    if (data.count) stand(s, data)
    const { trees } = data
    if (trees.length) {
      s.trees = farTrees(group, trees)
      s.trees.material = treeMaterial(s.trees.material)
      s.trees.name = 'Far trees'
      s.trees.userData.distant = true
      s.trees.renderOrder = 5
      s.total = trees.length
    }
  }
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
  // The wide view can move across a border without retaining a single
  // detailed building. Bound both the request queue and the work per frame.
  let inactive, lastX = Infinity, lastZ = Infinity, lastFar, nearby = []
  return {
    group, sectors,
    update(p, active) {
      group.visible = active
      const now = performance.now()
      if (!active || (phone && !shelf.open)) {
        inactive ??= now
        if (lastX !== Infinity && now - inactive > 5000) {
          for (const s of sectors.values()) retire(s)
          compressed.clear()
          nearby = []
          lastX = Infinity
        }
        return
      }
      inactive = undefined
      const far = smoothGraphics && !phone ? reach*.82 : reach
      if (Math.hypot(p.x-lastX,p.z-lastZ) >= 25 || lastFar !== far) {
        lastX = p.x
        lastZ = p.z
        lastFar = far
        nearby = []
        for (const s of sectors.values()) {
          const d = near(p,s)
          if (d > far+180) retire(s)
          else {
            if (s.built) show(s,p,far)
            if (d < far) {
              s.distance = d
              nearby.push(s)
            }
          }
        }
        nearby.sort((a,b)=>a.distance-b.distance)
      }
      let waiting = pending, looking = false
      for (const s of nearby) {
        if (s.built || s.request || now < s.retry) continue
        if (s.ready) {
          if (performance.now()-now > 1.6) {
            waiting++
            continue
          }
          build(s)
          show(s,p,far)
        } else if (waiting < (phone ? 2 : 3)) {
          if (!looking) {
            lens.look(camera, wide?.light)
            looking = true
          }
          if (!lens.wanted(s.bounds, s.distance)) continue
          request(s)
          waiting++
        }
      }
    },
  }
}

// ------------------------------------------------------------ the far ground

// Streets, water and the shade of the houses in one picture from above, five
// metres for each dot. Red, green and blue are painted on top of each other.
export function farGround(compressed) {
  const plane = new T.PlaneGeometry(plot.w, plot.d, groundColumns * 27, groundRows * 27).translate(plot.x + plot.w / 2 - east, south - plot.z - plot.d / 2, 0)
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
  const base = new T.Group()
  base.position.set(east, -0.08, south)
  base.rotation.x = -Math.PI / 2
  const stream = groundStream(renderer, camera, phone, groundMaterial, compressed)
  for (const [id, tile] of terrainTiles(plane, across / groundColumns, down / groundRows).entries()) {
    const mesh = new T.Mesh(tile, stream.coarse)
    stream.attach(mesh, id)
    mesh.raycast = () => {}
    mesh.userData.distant = true
    // After everything close by: what that covers costs nothing.
    mesh.renderOrder = 6
    base.add(mesh)
  }
  const batch = terrainBatch(base.children[0].geometry, stream.coarse)
  batch.mesh.renderOrder = 6
  batch.mesh.userData.distant = true
  base.add(batch.mesh)
  scene.add(base)
  return (p, active) => {
    base.visible = active
    stream.update(p, active)
    if (active) stream.collect(batch)
  }
}

function groundMaterial(plan, overview, uv) {
  const material = std(0xffffff, { roughness: 0.95 })
  material.name = 'Far ground'
  material.userData.cut = true // see firstSight.js
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { winter, dusk: evening, standing: hidden, cityPlan: { value: plan },
      cityOverview: { value: overview }, patchUv: { value: new T.Vector4(...uv) } })
    bindCover(s, east, south)
    s.vertexShader = 'varying vec3 groundAt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n groundAt=(modelMatrix*vec4(position,1.)).xyz;')
    s.fragmentShader =
      coverGLSL + hillGLSL + waterGLSL + openGroundGLSL +
      `uniform float winter, dusk; uniform sampler2D standing, cityPlan, cityOverview; uniform vec4 patchUv; varying vec3 groundAt;\n` +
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
        vec4 plan=texture2D(cityPlan,sheet*patchUv.xy+patchUv.zw), around=textureLod(cityOverview,sheet,2.);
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
  return material
}

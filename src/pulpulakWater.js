// The jets of the drinking fountains and the wet floor around them, one draw call each.
import * as T from 'three'
import { std } from './engine.js'
import { winter } from './season.js'
import { evening } from './squareShow.js'
import { bindLamps, lightFieldGLSL } from './streetLighting.js'
import { noiseGLSL, running } from './pulpulakStone.js'

// ------------------------------------------------------------ the jet
// A rope as thick as a finger that rises, gets slower and thicker, breaks up at the top
// and falls back beside the mouth in beads. One shape for all, each has its own height.
const sides = 7, rows = 12, beads = 18
function rope() {
  const at = [], index = []
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= sides; i++) {
      const a = (i / sides) * 2 * Math.PI
      at.push(Math.sin(a), j / rows, Math.cos(a), -1)
      if (j < rows && i < sides) {
        const k = j * (sides + 1) + i
        index.push(k, k + 1, k + sides + 2, k, k + sides + 2, k + sides + 1)
      }
    }
  // A bead is a square that always looks at the eye, the picture makes it round.
  for (let n = 0; n < beads; n++) {
    const k = at.length / 4
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) at.push(x, y, 0, n)
    index.push(k, k + 1, k + 2, k, k + 2, k + 3)
  }
  const g = new T.InstancedBufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array((at.length / 4) * 3), 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array((at.length / 4) * 3).fill(0.577), 3))
  g.setAttribute('drop', new T.Float32BufferAttribute(at, 4))
  g.setIndex(index)
  return g
}
const flow = `
 attribute vec4 drop, mouth, throwing;
 uniform float running;
 ${noiseGLSL}
 // Where the water is, "t" of the way up (and down again, beyond 1).
 vec3 pulpWay(float t,float side){
   float rise=throwing.x, out1=throwing.y, seed=throwing.z;
   if(rise<0.) return vec3(0.,rise*t*t,out1*t);
   float lift=1.-(1.-t)*(1.-t);
   vec2 sway=vec2(pulpNoise(vec2(running*2.3+seed*9.,t*1.7)),pulpNoise(vec2(running*2.1+seed*5.,t*1.9+40.)))-.5;
   return vec3(sway.x*.020*t+side*.006*t*t,rise*lift,sway.y*.020*t+.004*t);
 }`
const place = `
 float pulpSeed=throwing.z, pulpAge=0., pulpSize=0.;
 vec3 pulpRound=vec3(0.,1.,0.), transformed=vec3(0.);
 if(drop.w<-.5){
   float t=drop.y; bool falls=throwing.x<0.;
   float thick=falls?mix(.0085,.0058,t):.0066*mix(1.,1.5,t*t);
   // Bulges travel along the rope, more of them where it slows down.
   float bulge=pulpNoise(vec2(t*(falls?9.:5.)-running*(falls?5.:6.)+pulpSeed*30.,atan(drop.x,drop.z)*.6+3.));
   thick*=1.+(bulge-.45)*mix(.25,1.25,t);
   if(!falls) thick*=1.-smoothstep(.90,1.,t);
   vec3 c=pulpWay(t*(falls?1.:.97),0.);
   pulpRound=normalize(vec3(drop.x,(bulge-.5)*1.2,drop.z)+1e-4);
   transformed=c+vec3(drop.x,0.,drop.z)*thick;
 }else{
   float n=drop.w, one=pulpDice(vec2(n,pulpSeed*17.)), two=pulpDice(vec2(n*3.1,pulpSeed*11.+2.));
   float age=fract(running*mix(1.5,2.0,one)+two+n*.31), size=mix(.0018,.0047,one*one);
   pulpAge=age;
   if(throwing.x<0.){
     // Splashes where the falling water hits the basin.
     float a=one*6.283+n; vec3 hit=vec3(0.,throwing.x,throwing.y);
     transformed=hit+vec3(sin(a),0.,cos(a))*age*.055*(.4+two)+vec3(0.,.16*age-.21*age*age,0.);
     size*=.62;
   }else{
     float s=.72+age*1.28, a=n*2.4+one*2.+floor(running*mix(1.5,2.0,one)+two+n*.31)*1.7;
     vec3 c=pulpWay(min(s,1.),0.);
     float down=max(s-1.,0.), wide=mix(.012,.034,two)*(s-.72);
     c.y=throwing.x*(1.-(1.-s)*(1.-s)*1.02)+.010*one;
     transformed=c+vec3(sin(a),0.,cos(a))*wide*1.6;
     size*=1.+.5*(1.-down);
   }
   pulpSize=size*smoothstep(0.,.06,age)*(1.-smoothstep(.93,1.,age));
 }
 pulpShine=drop.w<-.5?vec3(atan(drop.x,drop.z)*2.,drop.y,0.):vec3(drop.xy,2.);
 float pulpS=sin(mouth.w), pulpC=cos(mouth.w);
 transformed=vec3(transformed.x*pulpC+transformed.z*pulpS,transformed.y,transformed.z*pulpC-transformed.x*pulpS)+mouth.xyz;
 transformed+=pulpSize*(drop.x*vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])+1.3*drop.y*vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]));
 vNormal=normalize(normalMatrix*vec3(pulpRound.x*pulpC+pulpRound.z*pulpS,pulpRound.y,pulpRound.z*pulpC-pulpRound.x*pulpS));`

export function pulpulakJets(most) {
  const geometry = rope()
  const mouth = new T.InstancedBufferAttribute(new Float32Array(most * 4), 4),
    throwing = new T.InstancedBufferAttribute(new Float32Array(most * 4), 4)
  geometry.setAttribute('mouth', mouth)
  geometry.setAttribute('throwing', throwing)
  geometry.instanceCount = 0
  const m = std(0xdfe8ea, { roughness: 0.06, transparent: true, depthWrite: false })
  m.customProgramCacheKey = () => 'pulpulak jet'
  m.onBeforeCompile = (s) => {
    s.uniforms.running = running
    s.vertexShader = flow + '\n varying vec3 pulpShine;\n' + s.vertexShader.replace('#include <begin_vertex>', place)
    s.fragmentShader =
      'varying vec3 pulpShine; uniform float running;\n' + noiseGLSL +
      s.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
         // Clear in the middle, bright at the edge, like glass, and full of folds that run up.
         vec2 pulpFold=vec2(pulpShine.x,pulpShine.y*16.-running*9.);
         vec2 pulpPlay=vec2(pulpNoise(pulpFold),pulpNoise(pulpFold+17.))-.5;
         bool pulpBead=pulpShine.z>1.;
         float pulpFlat=dot(pulpShine.xy,pulpShine.xy);
         if(pulpBead){ if(pulpFlat>1.) discard; normal=vec3(pulpShine.xy,sqrt(1.-pulpFlat)); pulpPlay=vec2(.05); }
         else normal=normalize(normal+1.5*vec3(pulpPlay,0.));
         float pulpEdge=1.-abs(dot(normal,normalize(vViewPosition)));
         float pulpFoam=pulpBead?.25:smoothstep(.45,.95,pulpShine.y)*smoothstep(.30,.62,pulpPlay.x+.5);
         diffuseColor.a=clamp(mix(.46,.96,smoothstep(.10,.72,pulpEdge))+.45*pulpFoam,0.,.96);
         diffuseColor.rgb*=mix(.78,1.,max(pulpEdge,pulpFoam));`,
      )
  }
  const mesh = new T.Mesh(geometry, m)
  mesh.frustumCulled = false
  mesh.name = 'pulpulak jets'
  mesh.renderOrder = 3
  return {
    mesh,
    begin() {
      geometry.instanceCount = 0
    },
    // Rises "rise" metres. Less than nothing: falls that far and is thrown "out".
    add(x, y, z, turn, rise, out, seed) {
      const n = geometry.instanceCount
      if (n >= most) return
      mouth.setXYZW(n, x, y, z, turn)
      throwing.setXYZW(n, rise, out, seed, 0)
      geometry.instanceCount = n + 1
    },
    end() {
      mouth.needsUpdate = throwing.needsUpdate = true
      mesh.visible = geometry.instanceCount > 0
    },
  }
}

// ------------------------------------------------------------ the floor
// Damp all round the stone with a ragged edge, a puddle on one side, a pale line of lime
// where it dries. In winter a tongue of ice.
export function pulpulakFloor(most) {
  const geometry = new T.InstancedBufferGeometry().copy(new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2))
  const add = (name) => {
    const a = new T.InstancedBufferAttribute(new Float32Array(most * 4), 4)
    geometry.setAttribute(name, a)
    return a
  }
  // Middle and turn; lean of the floor and size; half of the stone and how far the damp goes; the puddle.
  const spot = add('spot'), lie = add('lie'), stone = add('stone'), pool = add('pool')
  geometry.instanceCount = 0
  const m = std(0xffffff, { roughness: 0.6, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 })
  m.customProgramCacheKey = () => 'pulpulak floor'
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { winter, dusk: evening })
    bindLamps(s)
    s.vertexShader =
      'attribute vec4 spot, lie, stone, pool; varying vec2 pulpFrom, pulpOver; varying vec4 pulpStone, pulpPool;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `vec2 pulpFlat=position.xz*lie.z;
         pulpFrom=pulpFlat; pulpStone=stone; pulpPool=pool;
         float pulpS=sin(spot.w), pulpC=cos(spot.w);
         vec2 pulpWorld=vec2(pulpFlat.x*pulpC+pulpFlat.y*pulpS,pulpFlat.y*pulpC-pulpFlat.x*pulpS);
         vec3 transformed=vec3(spot.x+pulpWorld.x,spot.y+dot(pulpWorld,lie.xy)+.012,spot.z+pulpWorld.y);
         pulpOver=transformed.xz;
         vNormal=normalize(normalMatrix*vec3(-lie.x,1.,-lie.y));`,
      )
    s.fragmentShader =
      'uniform float winter, dusk; varying vec2 pulpFrom, pulpOver; varying vec4 pulpStone, pulpPool;\n' +
      lightFieldGLSL + noiseGLSL +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `float pulpRough=.6; vec2 pulpLean=vec2(0.);
           {
             vec2 q=abs(pulpFrom)-pulpStone.xy; float d=length(max(q,0.))+min(max(q.x,q.y),0.);
             float big=pulpNoise(pulpOver*2.7), mid=pulpNoise(pulpOver*8.3+7.), small=pulpNoise(pulpOver*31.);
             float ragged=.55*big+.3*mid+.15*small;
             float way=min(d/pulpStone.z,.16+(length(pulpFrom-pulpPool.xy)-pulpPool.z)*1.9/pulpStone.z)+(ragged-.5)*1.5;
             float damp=1.-smoothstep(.42,.66,way);
             float r=length((pulpFrom-pulpPool.xy)*vec2(.86,1.12))-pulpPool.z*(.52+.80*(.55*mid+.45*big)+.16*small+.05*sin(atan(pulpFrom.y-pulpPool.y,pulpFrom.x-pulpPool.x)*3.+pulpPool.x*40.));
             float still=1.-smoothstep(-.016,.010,r);
             // A thin film leads from the stone to the puddle.
             float film=damp*smoothstep(.40,.62,1.-way*.8+.25*(small-.5));
             float a=max(damp*(.40+.16*small),max(film*.58,still*.74));
             vec3 tone=mix(vec3(.020,.019,.018),vec3(.013,.014,.014),still);
             pulpRough=mix(mix(.50,.24,film),.10,still);
             float line=smoothstep(.66,.74,way)*(1.-smoothstep(.76,.98,way))*smoothstep(.45,.75,mid)*(1.-still);
             line*=.26*(1.-damp); tone=mix(tone,vec3(.52,.505,.47),line/max(line+a,.001)); a=max(a,line);
             if(winter>0.){
               float ice=(1.-smoothstep(.10,.50,way+.25*(small-.5)))+still; ice=clamp(ice,0.,1.)*winter;
               float white=.45+.55*pulpNoise(pulpOver*vec2(14.,17.)+3.);
               tone=mix(tone,mix(vec3(.25,.30,.34),vec3(.60,.69,.76),white),ice*.85);
               a=mix(a,.72+.2*white,ice); pulpRough=mix(pulpRough,.10+.16*small,ice);
               pulpLean=(vec2(pulpNoise(pulpOver*24.),pulpNoise(pulpOver*24.+5.))-.5)*.35*ice;
             }
             a*=1.-smoothstep(.86,.99,length(pulpFrom)/pulpStone.w);
             diffuseColor=vec4(tone,a);
           }`,
        )
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=pulpRough;')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal=normalize(normal+(viewMatrix*vec4(pulpLean.x,0.,pulpLean.y,0.)).xyz);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n if(dusk>0.) totalEmissiveRadiance+=dusk*diffuseColor.rgb*vec3(.92,.65,.36)*streetLight(pulpOver)*.67;')
  }
  const mesh = new T.Mesh(geometry, m)
  mesh.frustumCulled = false
  mesh.receiveShadow = true
  mesh.name = 'pulpulak floor'
  mesh.renderOrder = 1
  return {
    mesh,
    begin() {
      geometry.instanceCount = 0
    },
    // half: [w, d] of the foot, reach: how far the damp goes, puddle: [x, z, r] seen from the stone.
    add(x, y, z, turn, slopeX, slopeZ, half, reach, puddle) {
      const n = geometry.instanceCount
      if (n >= most) return
      const size = Math.max(Math.hypot(half[0], half[1]) + reach * 1.3, Math.hypot(puddle[0], puddle[1]) + puddle[2] + reach * 0.6)
      spot.setXYZW(n, x, y, z, turn)
      lie.setXYZW(n, slopeX, slopeZ, size, 0)
      stone.setXYZW(n, half[0], half[1], reach, size)
      pool.setXYZW(n, puddle[0], puddle[1], puddle[2], 0)
      geometry.instanceCount = n + 1
    },
    end() {
      for (const a of [spot, lie, stone, pool]) a.needsUpdate = true
      mesh.visible = geometry.instanceCount > 0
    },
  }
}

import { skyUniforms } from './air.js'
import { winter } from './season.js'

// Rivers and lakes that lie in the ground of the map. The canvas of a tile
// paints them in a blue that nothing else has, its red says how close the bank
// is. The shader makes water of it: a shallow stony bed in olive brown near the
// bank, dark green where it is deep, the sky on top, and white water at stones.
export const waterTime = { value: 0 }
export const waterKey = '#00848e'
// A little more blue means a lake: calm, green and without white water.
const blue = { river: 142, lake: 152 }
// Long and narrow is a river.
export function isLake(pts) {
  let area = 0,
    round = 0
  for (const [i, a] of pts.entries()) {
    const b = pts[(i + 1) % pts.length]
    area += (a.x * b.z - b.x * a.z) / 2
    round += Math.hypot(a.x - b.x, a.z - b.z)
  }
  return (12.57 * Math.abs(area)) / (round * round) > 0.2
}
// Distance to the bank in metres, and its red. See waterDepth in the shader.
const steps = [[15, 8], [11.5, 14], [8.4, 20], [5.8, 26], [3.6, 32], [1.7, 38]]
export function paintWater(c, pts) {
  c.save()
  c.beginPath()
  for (const p of pts) c.lineTo(p.x, p.z)
  c.closePath()
  const b = isLake(pts) ? blue.lake : blue.river
  c.fillStyle = `rgb(0,132,${b})`
  c.fill()
  c.clip()
  for (const [far, red] of steps) {
    c.strokeStyle = `rgb(${red},132,${b})`
    c.lineWidth = far * 2
    c.stroke()
  }
  c.restore()
}

// Needs groundNoise. "p" is a place in metres, "deep" runs from 0 at the bank to 1.
export const waterGLSL = `
 uniform float waterTime, frost;
 uniform vec3 skyZenith, skyMiddle, airHaze;
 float waterShare=0.;
 vec3 waterLooks=vec3(0.,1.,0.);
 float waterDeep=1., waterFoam=0., waterCalm=0.;
 float swell(vec2 p){
   float t=waterTime;
   return texture2D(groundNoise,p*.055+vec2(.011,.004)*t).a*.9
     +texture2D(groundNoise,p*.16+vec2(-.012,.021)*t).g*.42
     +texture2D(groundNoise,p*.43+vec2(.03,-.024)*t).a*.17;
 }
 // calm: 0 for a river, 1 for a lake
 vec3 waterColor(vec2 p,float deep,float calm,float pixel){
   waterDeep=deep; waterCalm=calm;
   float t=waterTime, shallow=1.-smoothstep(.25,.85,deep), near=1.-smoothstep(.12,.7,pixel);
   float e=max(.22,pixel*.9), h=swell(p);
   vec2 tilt=vec2(swell(p+vec2(e,0.))-h,swell(p+vec2(0.,e))-h)/e;
   waterLooks=normalize(vec3(-tilt.x,mix(7.7,11.,calm),-tilt.y));
   // Boulders and pebbles of basalt on the ground.
   vec2 seen=p+tilt*.12;
   vec4 stones=texture2D(groundNoise,seen*.052+tilt*.01), pebbles=texture2D(groundNoise,seen*.093), sand=texture2D(groundNoise,seen*.31);
   float luck=texture2D(groundNoise,p*.0093).a, wild=smoothstep(.40,.62,luck)*(1.-calm);
   vec3 bed=mix(vec3(.105,.090,.055),vec3(.190,.165,.115),.55*pebbles.b+.45*sand.b)*(.66+.42*stones.a+.25*stones.b);
   vec3 body=mix(vec3(.060,.062,.025),mix(vec3(.046,.054,.022),vec3(.016,.040,.023),calm),smoothstep(.45,1.,deep));
   vec3 color=mix(body,bed*vec3(.62,.60,.40),exp(-3.4*deep-.35)*.9);
   // Dry tops of stones, with white water below them.
   // In every second stretch the river runs over stones, between them it is calm.
   float rough=stones.b-.95+.60*texture2D(groundNoise,p*.051).g*(.35+.65*wild)+.16*(1.-deep);
   float top=smoothstep(.06,.10,rough)*(1.-smoothstep(.3,.6,deep));
   // Nobody tells the shader which way the river runs, so the white water has no
   // direction: torn patches that boil where they are.
   vec2 stir=vec2(texture2D(groundNoise,p*.11+vec2(.03,.05)*t).g,texture2D(groundNoise,p*.13-vec2(.05,.02)*t).a)-.48;
   vec2 torn=vec2(.8*p.x-.6*p.y,.6*p.x+.8*p.y);
   float streak=texture2D(groundNoise,torn*.21+stir*.5).g*.6+texture2D(groundNoise,p*.57-stir*.8).g*.4;
   waterFoam=smoothstep(.52,.80,streak)*smoothstep(-.34,-.04,rough)*wild*shallow*(1.-top)*.8;
   color=mix(color,vec3(.112,.103,.091)*(.62+.5*sand.r*near+.7*smoothstep(0.,.3,rough)),top);
   color=mix(color,vec3(.60,.63,.60),waterFoam*.8);
   waterFoam=max(waterFoam,top);
   // In winter a pool in a park is ice with snow on it. A wide lake freezes only
   // along the bank, and the river never does.
   float ice=frost*calm*(1.-smoothstep(.70,.80,deep+.16*(luck-.5)));
   if(ice>0.){
     float drift=smoothstep(.38,.60,texture2D(groundNoise,p*.047).a*.65+sand.b*.35);
     color=mix(color,mix(vec3(.34,.45,.55),vec3(.64,.74,.86),drift)*(.86+.24*pebbles.b),ice);
     waterLooks=normalize(mix(waterLooks,vec3(0.,1.,0.),ice));
     waterFoam=max(waterFoam,ice*mix(.72,1.,drift));
   }
   return color;
 }
 // What the water mirrors. Low down that is the dark bank with its trees, on a
 // wide lake the open sky.
 vec3 waterSky(vec3 look){
   vec3 r=reflect(-look,waterLooks);
   float h=max(r.y,0.);
   vec3 sky=mix(mix(airHaze,skyMiddle,1.-exp(-h*7.5)),skyZenith,1.-exp(-h*h*2.7));
   vec3 bank=vec3(.060,.078,.044)*pow(dot(airHaze,vec3(.33)),2.2);
   float open=mix(smoothstep(.02,.34,h),smoothstep(.0,.07,h),smoothstep(.1,1.,waterDeep)*waterCalm);
   float mirror=.03+.97*pow(1.-clamp(dot(look,waterLooks),0.,1.),3.6);
   // Green algae take some of the blue.
   return mix(bank,pow(sky,vec3(2.2))*mix(vec3(.84,.92,.90),vec3(.86,.98,.86),waterCalm),open)*min(mirror,.72)*(1.-waterFoam);
 }
`
export function bindWater(s) {
  const { skyZenith, skyMiddle, airHaze } = skyUniforms
  Object.assign(s.uniforms, { waterTime, skyZenith, skyMiddle, airHaze, frost: winter })
}
// Smooth and mirroring where the surface is water. For a standard material.
export function shineWater(s) {
  s.fragmentShader = s.fragmentShader
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,mix(.13,.8,waterFoam),waterShare);')
    .replace(
      '#include <normal_fragment_maps>',
      '#include <normal_fragment_maps>\n if(waterShare>0.)normal=normalize(mix(normal,(viewMatrix*vec4(waterLooks,0.)).xyz,waterShare));',
    )
    .replace(
      '#include <lights_fragment_end>',
      `#include <lights_fragment_end>
      if(waterShare>0.)reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,waterSky(normalize(inverseTransformDirection(normalize(vViewPosition),viewMatrix))),waterShare);`,
    )
}

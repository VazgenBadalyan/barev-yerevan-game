// The ground between the houses, for the tiles close by and for the far city alike:
// dust, gravel, old asphalt that was mended many times, dry grass, weeds, tracks,
// and the dug beds of the gardens. What lies where follows from the use of the land
// (openLandMap.js), from the summer picture of the satellite and from chance.
import * as T from 'three'
import { landFrame, landPixels, landUse, localSide, sheetWidth, sheetHeight, reduction } from './openLandMap.js'
import { streets } from './streets.js'
import { groundNoise, side } from './groundNoise.js'
import { vegetation } from './vegetation.js'

// Keep one texture across region swaps. Only a fully installed region
// may replace the pixels used by both the street and distant terrain.
const sampler = { value: null }
const origin = { value: new T.Vector3() }
const farOrigin = { value: new T.Vector2() }
export function refreshLand(net) {
  if (sampler.value) setLand(landPixels(net))
}
function setLand(data) {
  const local = !!data.pixels
  const width = local ? sheetWidth : landFrame.width
  const height = local ? sheetHeight : landFrame.height
  const pixels = local ? data.pixels : data
  let texture = sampler.value
  if (!texture || texture.image.width !== width || texture.image.height !== height) {
    texture?.dispose()
    texture = sampler.value = new T.DataTexture(pixels, width, height, T.RGBFormat)
    texture.internalFormat = 'RGB8'
    texture.unpackAlignment = 1
    texture.magFilter = texture.minFilter = T.LinearFilter
  } else {
    texture.image.data = pixels
  }
  farOrigin.value.set(data.farLeft ?? 0, data.farTop ?? 0)
  origin.value.set(local ? data.left : 0, local ? data.top : 0, local ? 1 : 0)
  texture.needsUpdate = true
}
export function bindLand(shader) {
  if (!sampler.value) setLand(landPixels(streets))
  shader.uniforms.landUse = sampler
  shader.uniforms.landFarOrigin = farOrigin
  shader.uniforms.landOrigin = origin
}

// How old asphalt is spread: the same numbers for the shader and for the grass that
// must not grow on it. Yards of flats are mostly paved, gardens hardly ever, and what
// the satellite sees green is not asphalt.
export const asphaltLimit = (garden, yard, works, ndvi = 0) => 0.7 - 0.31 * yard - 0.2 * works + 0.04 * garden + 0.9 * Math.max(0, Math.min(0.4, ndvi - 0.2))
let noise
const cloud = (u, v, c) => {
  noise ??= groundNoise().image.data
  const x = u * side - 0.5,
    y = v * side - 0.5,
    i = Math.floor(x),
    j = Math.floor(y),
    a = x - i,
    b = y - j,
    m = side - 1
  const at = (p, q) => noise[((q & m) * side + (p & m)) * 4 + c]
  return ((at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b) / 255
}
// Does old asphalt lie here? x and z in metres of the map, as in the shader below,
// which knows them from the middle of the city.
export function onAsphalt(net, x, z, east, south) {
  const use = landUse(net, x, z)
  if (Math.max(...use) < 0.02) return false
  const u = x - east,
    v = z - south,
    p = 0.82 * u - 0.57 * v,
    q = 0.57 * u + 0.82 * v
  const lie = cloud(u * 0.0061, v * 0.0061, 3) + (cloud(u * 0.043, v * 0.043, 1) - 0.46) * 0.36 + (cloud(p * 0.17, q * 0.17, 1) - 0.46) * 0.1 + (cloud(q * 0.0137 + 0.37, p * 0.0137 + 0.37, 1) - 0.46) * 0.22
  return lie > asphaltLimit(...use, vegetation(u, v)) - 0.008
}

const n = (v) => v.toFixed(1)
export const landGLSL = `
 uniform sampler2D landUse;
 uniform vec3 landOrigin;
 uniform vec2 landFarOrigin;
 vec3 landAt(vec2 p){
   vec2 grid=(p-vec2(${n(landFrame.x)},${n(landFrame.z)}))/${n(landFrame.spacing)};
   if(landOrigin.z<.5)return texture2D(landUse,grid/vec2(${n(landFrame.width)},${n(landFrame.height)})).rgb;
   const vec2 sheet=vec2(${n(sheetWidth)},${n(sheetHeight)});
   vec2 closeUV=grid-landOrigin.xy;
   float d=length(closeUV-vec2(${n(localSide/2)}))*${n(landFrame.spacing)};
   if(d<=580.)return texture2D(landUse,closeUV/sheet).rgb;
   vec2 farUV=clamp(grid/${n(reduction)}-landFarOrigin,vec2(.5),vec2(${n(sheetWidth-.5)}));
   vec3 background=texture2D(landUse,(farUV+vec2(0.,${n(localSide)}))/sheet).rgb;
   if(d>=660.)return background;
   return mix(texture2D(landUse,closeUV/sheet).rgb,background,smoothstep(580.,660.,d));
 }
`
// Needs groundNoise and groundCracks. "sand" is the picture of grains close by,
// "px" the size of a pixel in metres, "hill" 1 on slopes, "grown" the light and dark
// of a picture of grass and one of dry ground, 1 where they are not seen. Leaves in "paved" how much
// of the place is old asphalt and in "tone" its grey, the caller draws the asphalt.
export const openGroundGLSL = `
 vec3 openGround(vec2 p, float ndvi, vec3 land, vec4 fine, vec4 wide, vec4 calm, vec4 sand, vec2 grown, float px, float hill, out float paved, out float tone){
   vec2 askew=vec2(.82*p.x-.57*p.y,.57*p.x+.82*p.y);
   // Clumps of half a metre to two metres, and patches of five to twenty.
   vec4 clump=texture2D(groundNoise,askew*.17);
   vec4 patch_=texture2D(groundNoise,askew.yx*.0137+.37);
   float garden=land.r, yard=land.g, works=land.b, town=max(garden,max(yard,works));
   float close=1.-smoothstep(.012,.07,px);

   float v=ndvi+(wide.g-.46)*.20+(clump.g-.46)*.24+(patch_.a-.5)*.26+(calm.g-.46)*.14
     +(grown.x-1.)*.075+(grown.y-1.)*.060+(fine.g-.46)*.14*close;

   vec3 dust=vec3(.258,.222,.164), soil=vec3(.176,.138,.094), gravel=vec3(.206,.195,.174);
   vec3 ground=mix(dust,soil,clamp(.62*garden+smoothstep(.10,.40,ndvi)*.55+(patch_.g-.5)*1.1,0.,1.));
   ground=mix(ground,gravel,clamp(max(works,.75*yard)-.45*garden,0.,1.)*smoothstep(.30,.56,patch_.a+(clump.a-.5)*.3));
   // Lighter where people and cars go, darker where the ground stays damp.
   ground*=.80+.42*wide.a;
   ground*=mix(1.,clamp(grown.y,.55,1.5),.55);
   ground*=mix(1.,.62+.24*fine.b+.30*sand.b+.16*sand.r+.18*clump.g,close);
   ground=mix(ground,vec3(.335,.318,.285)*(.62+.5*sand.r),smoothstep(.70,.80,fine.b*.62+fine.g*.38)*.7*close);

   // Dry stalks, then weeds, then what gets water. All in clumps, none even.
   float dry=smoothstep(.15,.29,v+.06*(1.-town)+.05*hill+(clump.a-.5)*.16);
   float lush=smoothstep(.27,.41,v+.02*garden);
   vec3 straw=mix(vec3(.300,.246,.122),vec3(.205,.180,.082),clamp(wide.a*.7+clump.g*.5,0.,1.));
   straw*=clamp(grown.y*.6+grown.x*.4,.45,1.7);
   straw*=mix(1.,.52+.44*fine.g+.34*sand.r+.26*fine.r,close);
   vec3 weeds=mix(vec3(.150,.156,.058),vec3(.072,.104,.030),smoothstep(.30,.60,v));
   weeds*=clamp(grown.x,.4,1.8);
   weeds*=mix(.78+.44*clump.a,.42+.62*fine.g+.36*sand.r+.24*clump.a,close);
   ground=mix(mix(ground,straw,dry*(.62+.3*clump.g)),weeds,lush*.92);
   // Thistles and low scrub on land that nobody uses, as dark dots.
   float scrub=smoothstep(.64,.74,clump.g*.55+wide.g*.45+(ndvi-.2)*.25)*(1.-.75*town);
   ground=mix(ground,vec3(.092,.098,.044)*(.6+.8*fine.g),scrub*.75);

   // Two ruts of a car track, or the path that people tread.
   mat2 askance=mat2(.0062,.0024,-.0024,.0062);
   float away=textureGrad(groundCracks,askance*p,askance*dFdx(p),askance*dFdy(p)).b*2.14;
   float rut=1.-smoothstep(.16,.42+px*.5,abs(away-.78)+(fine.g-.5)*.22);
   float path=1.-smoothstep(.30,.95,away+(fine.g-.5)*.3);
   float trail=mix(path,rut,smoothstep(.44,.50,calm.g))*smoothstep(.34,.46,calm.a)*(1.-.9*max(yard,works));
   ground=mix(ground,dust*(1.06+.3*(clump.g-.5))*mix(1.,.72+.3*sand.b+.2*fine.b,close),trail*.55);

   // Asphalt that was laid fifty years ago and crumbles from its edges.
   float lie=calm.a+(wide.g-.46)*.36+(clump.g-.46)*.10+(fine.g-.5)*.035*close+(patch_.g-.46)*.22;
   float limit=.70-.31*yard-.20*works+.04*garden+.9*clamp(ndvi-.2,0.,.4);
   float edge=(lie-limit)*(1.-hill);
   paved=smoothstep(-.006,.012,edge)*step(.02,town)*(1.-smoothstep(.5,.9,hill));
   // Weeds take the edge back first.
   float fringe=smoothstep(-.050,-.004,edge)*(1.-paved)*town;
   ground=mix(ground,mix(ground*.72,vec3(.118,.128,.050)*(.55+.8*fine.g),smoothstep(.44,.58,clump.a)),fringe*.75);
   // It was laid in pieces and mended in rectangles, each with its own grey.
   vec2 block=floor(askew/vec2(13.,9.));
   vec4 luck=textureLod(groundNoise,(block+.5)/256.,0.), more=textureLod(groundNoise,(block.yx+91.5)/256.,0.);
   vec2 inside=abs(fract(askew/vec2(13.,9.))-.35-.3*vec2(more.r,luck.r))*vec2(13.,9.);
   vec2 half_=vec2(1.+4.2*luck.g,.8+2.4*more.g);
   vec2 gap=half_-inside;
   float mend=smoothstep(-px*.5,px*.5+.02,min(gap.x,gap.y))*step(.45,luck.r);
   tone=.158+.050*(patch_.g-.46)+.030*(wide.a-.5);
   tone=mix(tone,tone*(.70+.52*more.r),mend);
   // Sand and leaves gather in the hollows.
   paved*=1.-.72*smoothstep(.56,.72,clump.a*.5+patch_.a*.5+(wide.g-.46)*.3);
   return ground;
 }
 // A bed that was dug. "crop" is 0 for bare earth and 1 for a row in full leaf.
 vec3 dugGround(float crop, float ndvi, vec4 fine, vec4 wide, vec4 sand, vec2 grown, float px){
   float close=1.-smoothstep(.012,.07,px);
   vec3 earth=vec3(.132,.094,.060)*(.72+.5*wide.a)*mix(1.,(.50+.36*fine.b+.34*sand.b+.26*sand.r)*clamp(grown.y,.5,1.5),close);
   vec3 leaves=mix(vec3(.120,.150,.046),vec3(.058,.108,.030),clamp(wide.g*1.4-.2,0.,1.))*mix(1.,(.40+.72*fine.g+.44*sand.r)*clamp(grown.x,.35,1.8),close);
   // Close by a row is made of single plants with a ragged edge.
   float leaf=crop+(fine.g-.5)*.8*close+(grown.x-1.)*.45*close;
   return mix(earth,leaves,smoothstep(mix(.25,.42,close),mix(.75,.58,close),leaf));
 }
`

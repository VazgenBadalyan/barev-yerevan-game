// One surface for every animal of the city. The bodies (animalBodies.js) carry their
// joints; a small table says how each animal stands now: a line of three cells for every
// joint, then seven cells about its coat. The shader bends the body and paints the fur.
import * as T from 'three'
import { joints, stuff } from './animalRig.js'
import { furGLSL } from './animalFur.js'
import { featherGLSL } from './animalFeathers.js'

export const looks = 7
// Steps from open to shut eyes. They are added, two for each, to the red of the eyes.
export const lids = 16
export const lineLength = joints * 3 + looks
//  0 base colour, dark saddle      4 stripes, pale below, length of the fur, plumpness (m)
//  1 dark colour, dark mask        5 a number of its own, ear tag, dirt, pink nose
//  2 white, amount of white        6 colour of the eyes (plus how far they are shut), height of the back (m)
//  3 patches, amount of patches (for birds: gloss)
export function beastTable(most) {
  const table = new T.DataTexture(new Float32Array(lineLength * most * 4), lineLength, most, T.RGBAFormat, T.FloatType)
  table.needsUpdate = true
  return table
}

const bend = /* glsl */ `
  attribute vec4 joint, weight;
  uniform highp sampler2D beastTable;
  mat4 beastBend(int line){
    vec4 a=vec4(0.), b=vec4(0.), c=vec4(0.);
    for(int i=0;i<4;i++){
      float w=weight[i];
      if(w<=0.)continue;
      int k=int(joint[i]+.5)*3;
      a+=w*texelFetch(beastTable,ivec2(k,line),0);
      b+=w*texelFetch(beastTable,ivec2(k+1,line),0);
      c+=w*texelFetch(beastTable,ivec2(k+2,line),0);
    }
    return transpose(mat4(a,b,c,vec4(0.,0.,0.,1.)));
  }
  // Tags that this animal does not wear shrink to a point.
  vec3 beastPlace(int line,vec3 at,vec3 up,float what){
    vec4 four=texelFetch(beastTable,ivec2(${joints * 3 + 4},line),0), five=texelFetch(beastTable,ivec2(${joints * 3 + 5},line),0);
    vec3 p=at+(what<.5?up*four.w:vec3(0.));
    if(int(what+.5)==${stuff.tag}&&five.y<.5)return vec3(0.,-50.,0.);
    return (beastBend(line)*vec4(p,1.)).xyz;
  }`

export function beastSurface(table, { winter = { value: 0 }, night = { value: 0 } } = {}) {
  const material = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0 })
  material.name = 'animals'
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { beastTable: { value: table }, beastWinter: winter, beastNight: night })
    s.vertexShader =
      `attribute vec4 zone, mark, flow;
       varying vec3 beastAt, beastFlow; varying vec4 beastZone; varying vec3 beastMark;
       flat varying float beastStuff; flat varying int beastRow;\n${bend}\n` +
      s.vertexShader
        .replace(
          '#include <beginnormal_vertex>',
          `int beastLine=int(getIndirectIndex(gl_DrawID));
           mat4 beastTurn=beastBend(beastLine);
           vec3 objectNormal=normalize(mat3(beastTurn)*normal);
           beastAt=position; beastFlow=flow.xyz; beastZone=zone; beastMark=mark.yzw; beastStuff=floor(mark.x*255.+.5); beastRow=beastLine;`,
        )
        .replace('#include <begin_vertex>', 'vec3 transformed=beastPlace(beastLine,position,normal,beastStuff);')
    s.fragmentShader =
      `uniform float beastWinter, beastNight; uniform highp sampler2D beastTable;
       varying vec3 beastAt, beastFlow; varying vec4 beastZone; varying vec3 beastMark;
       flat varying float beastStuff; flat varying int beastRow;
       vec4 beast0, beast1, beast2, beast3, beast4, beast5, beast6;
       float beastRough, beastHeight; vec3 beastGlow;
       float beastDot(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
       float beastCloud(vec3 p){
         vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
         return mix(mix(mix(beastDot(i),beastDot(i+vec3(1,0,0)),f.x),mix(beastDot(i+vec3(0,1,0)),beastDot(i+vec3(1,1,0)),f.x),f.y),
                    mix(mix(beastDot(i+vec3(0,0,1)),beastDot(i+vec3(1,0,1)),f.x),mix(beastDot(i+vec3(0,1,1)),beastDot(i+vec3(1,1,1)),f.x),f.y),f.z);
       }\n${furGLSL}\n${featherGLSL}\n` +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `{
            int kind=int(beastStuff+.5);
            ${[0, 1, 2, 3, 4, 5, 6].map((k) => `beast${k}=texelFetch(beastTable,ivec2(${joints * 3 + k},beastRow),0);`).join('')}
            float away=length(vViewPosition), facing=clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.);
            vec3 flow=normalize(beastFlow+vec3(1e-4)), tone=vec3(.02);
            beastRough=.92; beastHeight=0.; beastGlow=vec3(0.);
            if(kind==${stuff.fur})tone=furTone(beastAt,flow,beastZone,beastMark.z,beastMark.y,away,facing,beastHeight);
            else if(kind==${stuff.feather}){ beastRough=.62; tone=featherTone(beastAt,flow,beastZone,beastMark.z,away,facing,beastHeight); }
            else if(kind==${stuff.nose}){ tone=mix(vec3(.013,.012,.012),vec3(.30,.125,.105),step(.5,beast5.w)); beastRough=.36; }
            else if(kind==${stuff.eye}){
              // Dark, wet and round, with the ring of the iris; at night it gives light back.
              float ring=beastZone.x, lid=floor(beast6.r*.5);
              tone=mix(vec3(.004),vec3(beast6.r-lid*2.,beast6.gb),smoothstep(.30,.42,ring)*(1.-smoothstep(.86,.98,ring)));
              beastRough=.06;
              beastGlow=vec3(.42,.62,.30)*beastNight*pow(facing,7.)*(1.-smoothstep(.30,.60,ring))*.55;
              if(lid>0.){
                // The upper lid comes down, dark along its edge.
                float edge=mix(1.05,.2,lid/${lids}.), over=smoothstep(-.05,.03,beastZone.y-edge);
                vec3 skin=mix(beast0.rgb,beast1.rgb,beast1.w*.8)*((beast6.w<.26?.62:.30)-.36*(1.-smoothstep(.0,.16,beastZone.y-edge)));
                tone=mix(tone,skin,over); beastRough=mix(.06,.85,over); beastGlow*=1.-over;
              }
            }
            else if(kind==${stuff.claw}){ tone=vec3(.045,.038,.032); beastRough=.5; }
            else if(kind==${stuff.mouth}){ tone=vec3(.36,.105,.10); beastRough=.4; }
            else if(kind==${stuff.inner}){ tone=mix(vec3(.245,.180,.158),beast0.rgb,.5); beastRough=.8; }
            else if(kind==${stuff.tag}){ tone=tagTone(); beastRough=.42; }
            else if(kind==${stuff.beak}){ tone=mix(beast3.rgb,vec3(.02),beastZone.x); beastRough=.42; }
            else if(kind==${stuff.leg}){ tone=beast6.rgb; beastRough=.6; }
            else if(kind==${stuff.tooth}){ tone=vec3(.62,.58,.48); beastRough=.35; }
            float fold=mix(.34,1.,beastMark.x);
            diffuseColor.rgb=tone*fold;
          }`,
        )
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=beastRough;')
        .replace(
          '#include <normal_fragment_maps>',
          `if(beastHeight>0.){
             // The strands stand out a little from each other.
             vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition);
             float hx=dFdx(beastHeight), hy=dFdy(beastHeight), size=.0052;
             vec3 r1=cross(sy,normal), r2=cross(normal,sx);
             float det=dot(sx,r1);
             vec3 grad=sign(det)*(hx*r1+hy*r2)*size;
             normal=normalize(max(abs(det),1e-9)*normal-grad);
           }
           // Light goes some way into fur: it never looks hard.
           if(beastStuff<.5)normal=normalize(mix(normal,normalize(vViewPosition),.12));`,
        )
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=beastGlow;')
  }
  return material
}
// For the shadows: the same bent body, without paint.
export function beastDepth(table) {
  const material = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking })
  material.onBeforeCompile = (s) => {
    s.uniforms.beastTable = { value: table }
    s.vertexShader =
      `attribute vec4 mark;\n${bend}\n` +
      s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=beastPlace(int(getIndirectIndex(gl_DrawID)),position,normal,floor(mark.x*255.+.5));')
  }
  return material
}

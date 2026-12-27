import * as T from 'three'
import { stoneNoiseGLSL } from './wallStone.js'

// Sills, courses, piers, balcony slabs and railings are boxes in one batch. This
// gives each box the look of what it is made of, going by its colour and size:
// pale and earthen ones become cut stone in pieces with joints between them, and
// all of them get worked edges that catch the light. No further objects or draws.
export function trimStone(phone = false) {
  const material = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86 })
  material.onBeforeCompile = (s) => {
    s.vertexShader =
      `varying vec3 trimAt;flat varying vec3 trimSize,trimTint,trimSide,trimX,trimY;flat varying float trimSeed;\n` +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          trimSize=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
          trimSeed=fract(dot(fract(instanceMatrix[3].xyz*.37),vec3(3.1,5.7,7.3)));
          mat3 trimView=mat3(modelViewMatrix)*mat3(instanceMatrix);
          trimX=normalize(trimView[0]);trimY=normalize(trimView[1]);
        #else
          trimSize=vec3(1.);trimSeed=0.;trimX=vec3(1.,0.,0.);trimY=vec3(0.,1.,0.);
        #endif
        #ifdef USE_INSTANCING_COLOR
          trimTint=instanceColor.rgb;
        #else
          trimTint=vec3(1.);
        #endif
        trimAt=(position+.5)*trimSize;trimSide=normal;`,
      )
    s.fragmentShader =
      `varying vec3 trimAt;flat varying vec3 trimSize,trimTint,trimSide,trimX,trimY;flat varying float trimSeed;vec3 trimSlope=vec3(0.);\n${stoneNoiseGLSL}` +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
        {
          vec3 side=abs(trimSide),z=cross(trimX,trimY),u=side.x>.5?z:trimX,v=side.y>.5?z:trimY;
          vec2 p=side.x>.5?trimAt.zy:side.y>.5?trimAt.xz:trimAt.xy,size=side.x>.5?trimSize.zy:side.y>.5?trimSize.xz:trimSize.xy;
          float px=max(length(vec2(dFdx(p.x),dFdy(p.x))),length(vec2(dFdx(p.y),dFdy(p.y))));
          float thin=min(trimSize.x,min(trimSize.y,trimSize.z)),stone=dressedStone(trimTint)*step(.085,thin);
          if(px<.4){
            // Long pieces are several stones. An upright one is a pier of blocks.
            bool pier=trimSize.y>2.2;
            vec2 piece=side.y>.5?vec2(size.x>1.7?1.05:0.,0.):pier?vec2(0.,.46):vec2(size.x>1.7?1.05:0.,0.);
            vec3 cut=dressedFace(p,size,piece,px,trimSeed,stone,${!phone});
            // Dust lies on top, and rain leaves the front darker towards its lower edge.
            float cloud=wallNoise(trimAt.xz*vec2(3.1,2.3)+trimSeed*40.).x;
            if(trimSide.y>.5)cut.x*=1.-stone*(.10+.16*cloud);
            else if(trimSide.y<-.5)cut.x*=1.-.16*stone;
            else if(!pier){
              float run=wallNoise(vec2(p.x*9.+trimSeed*31.,p.y*1.3)).x;
              cut.x*=1.-stone*(.06+.26*smoothstep(.45,.85,run))*(1.-p.y/size.y*.7);
            }
            float fade=1.-smoothstep(.12,.4,px);
            diffuseColor.rgb*=mix(1.,cut.x,fade);trimSlope=(u*cut.y+v*cut.z)*fade;
          }
        }`,
        )
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(normal+trimSlope);')
  }
  material.customProgramCacheKey = () => 'trim-stone' + phone
  return material
}

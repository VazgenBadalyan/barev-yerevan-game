// One material for everything a shop adds to a house and for the street name
// signs, so that a whole tile of shops is drawn in one go. Each corner says what
// it belongs to: front.x = part * 64 + detail, see parts in shopCodes.js.
import * as T from 'three'
import { phone, std } from './engine.js'
import { evening } from './squareShow.js'
import { winter } from './season.js'
import { behind, grain } from './facadeMaterial.js'
import { shopPicture } from './shopPictures.js'
import { insides, reflections, shopGlass } from './shopGlass.js'
import { shopStaff } from './shopStaff.js'
import { breeze } from './wind.js'

export function shopMaterial(letters) {
  const material = std(0xffffff, { vertexColors: true, side: T.DoubleSide, roughness: 0.75 })
  material.userData.cut = true // see firstSight.js
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {
      dusk: evening,
      shopTime: breeze,
      winter,
      retail: { value: shopPicture() },
      insides: behind(),
      letters: { value: letters },
      grainMap: { value: grain() },
    })
    s.vertexShader =
      'attribute vec4 front; attribute vec2 place; flat varying vec4 shopPart; varying vec2 shopAt; varying vec3 civic;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nshopPart=front;shopAt=place;civic=position;')
    s.fragmentShader =
      'uniform sampler2D retail, letters, grainMap; uniform float dusk, winter; flat varying vec4 shopPart; varying vec2 shopAt; varying vec3 civic;\n' +
      s.fragmentShader
        .replace('void main() {', helpers + 'void main() {')
        .replace('#include <color_fragment>', body)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=wallGloss;')
  }
  return material
}

// Shadows of letters, plants and cut-out goods without the empty part around them.
export function shopShadow(letters) {
  const material = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide })
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { retail: { value: shopPicture() }, letters: { value: letters }, grainMap: { value: grain() } })
    s.vertexShader =
      'attribute vec4 front; attribute vec2 place; flat varying vec4 shopPart; varying vec2 shopAt;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nshopPart=front;shopAt=place;')
    s.fragmentShader =
      'uniform sampler2D retail, letters, grainMap; flat varying vec4 shopPart; varying vec2 shopAt;\n' +
      s.fragmentShader.replace(
        '#include <alphatest_fragment>',
        `float part=floor(shopPart.x/64.+.001), detail=floor(shopPart.x-part*64.+.5);
        if(part>1.5&&part<2.5&&texture2D(letters,shopAt).r<.5||part>6.5&&part<7.5&&texture2D(retail,shopAt).a<.5)discard;
        if(part<.5&&detail>6.5&&detail<7.5&&texture2D(grainMap,shopAt*2.3+shopPart.y).g<.5)discard;`,
      )
  }
  return material
}

const helpers = `
  float wallGloss=.75;
  float chance(vec2 p){
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float seam(float edge,float width,float pixel){
    float w=max(width,pixel*.75);
    return (1.-smoothstep(w*.45,w*1.25,edge))*min(1.,width/(pixel*.75));
  }
  ${insides}
  ${reflections}
  #define SHOP_STAFF
  ${shopStaff(phone ? 18 : 30)}
  ${shopGlass}
  // A colour written as one number, 0xrrggbb.
  vec3 written(float v){
    vec3 c=vec3(floor(v/65536.),mod(floor(v/256.),256.),mod(v,256.))/255.;
    return pow(c,vec3(2.2));
  }
  float inked(vec2 at,float blur){ return smoothstep(.5-blur,.5+blur,texture2D(letters,at).r); }
`
const body = `
  vec3 paint=vColor.rgb, glow=vec3(0.);
  {
    float part=floor(shopPart.x/64.+.001), detail=floor(shopPart.x-part*64.+.5);
    vec2 at=shopAt, px=fwidth(at);
    float blur=max(px.x,px.y);
    vec3 up3=(vec4(vNormal,0.)*viewMatrix).xyz*(gl_FrontFacing?1.:-1.);
    if(part<.5){
      if(detail<7.5)paint*=.9+.2*texture2D(grainMap,at*1.3).r;
      wallGloss=detail>7.5?.42:.8;
      if(detail>.5&&detail<1.5){
        float board=floor(at.x/.115), e=(.5-abs(fract(at.x/.115)-.5))*.115;
        paint*=(.86+.28*mix(.5,chance(vec2(board,3.)),1.-smoothstep(.03,.1,px.x)))*(.85+.3*texture2D(grainMap,vec2(at.x*2.1+board*.37,at.y*.15)).g)*(1.-.5*seam(e,.005,px.x));
      }else if(detail>1.5&&detail<2.5)wallGloss=.38;
      else if(detail>2.5&&detail<3.5){ paint=shopShutter(at,px,vColor.rgb); wallGloss=.5; }
      else if(detail>3.5&&detail<4.5){ wallGloss=.95; if(!gl_FrontFacing)glow+=vColor.rgb*.2*(1.-dusk); }
      else if(detail>4.5&&detail<5.5){ paint*=.8+.4*texture2D(grainMap,at*3.7).b; wallGloss=.3; }
      else if(detail>5.5&&detail<6.5){
        float board=floor(at.y/.14), e=(.5-abs(fract(at.y/.14)-.5))*.14;
        paint*=(.82+.36*mix(.5,chance(vec2(board,floor(at.x/2.4+.5*mod(board,2.)))),1.-smoothstep(.04,.14,px.y)))*(1.-.62*seam(e,.007,px.y));
      }else if(detail>6.5&&detail<7.5){
        vec4 leaf=texture2D(grainMap,at*2.3+shopPart.y);
        if(leaf.g*.6+leaf.r*.6<.42+.5*smoothstep(.55,1.,at.y/max(shopPart.z,.1)))discard;
        paint*=.55+.9*leaf.g;
      }
      if(detail<6.5||detail>7.5)glow+=paint*shopPart.y*(dusk+.03)*vec3(1.03,.97,.88);
    }else if(part<2.5){
      vec2 metres; vec3 look;
      lookIn(at,metres,look);
      float edge=clamp(length(vec2(dFdx(texture2D(letters,at).r),dFdy(texture2D(letters,at).r)))*.8,.04,.5);
      float ink=inked(at,edge), deep=detail>.5?.032:0., side=0., shade=0.;
      vec3 ink3=written(shopPart.y);
      if(deep>0.&&blur*metres.x<.03){
        vec2 step1=clamp(look.xy/look.z,-2.,2.)*deep/metres;
        side=max(inked(at+step1*.5,edge),inked(at+step1,edge));
        shade=inked(at+step1+vec2(-.018,.022)/metres,.5);
      }
      if(part>1.5&&max(ink,side)<.5)discard;
      if(part>1.5&&ink<.5)ink=0.;
      vec3 board=paint*(1.-.5*shade*(1.-dusk));
      vec3 lit=mix(board*shopPart.z,mix(ink3*.3,ink3,ink)*shopPart.w,max(ink,side));
      paint=mix(mix(board,ink3*.32,side),ink3,ink);
      glow+=lit*(dusk+.03)*vec3(1.03,.97,.88);
      wallGloss=mix(.42,.6,ink);
    }else if(part<4.5){
      vec2 metres; vec3 look;
      lookIn(at,metres,look);
      vec2 size=shopPart.zw;
      float seed=abs(shopPart.y), vague=step(shopPart.y,0.), pane=1.25+.6*fract(seed*3.71);
      float unit=part>3.5?(size.x>1.35?size.x*.5:size.x):size.x/max(1.,floor(size.x/pane+.5));
      if(detail>31.5){ detail-=32.; shopSilent=1.; }
      paint=shopWindow(detail,at,size,unit,px,look,seed,paint,part>3.5?1.:0.,vague,glow);
      wallGloss=.2;
    }else if(part<5.5){
      bool striped=mod(detail,2.)>.5;
      if(detail>1.5&&at.y<.075*(1.-abs(sin(at.x*14.28))))discard;
      if(striped){
        float w=clamp(px.x*4.,.04,1.);
        paint=mix(paint,written(shopPart.y),smoothstep(-w,w,sin(at.x*14.28)));
      }
      paint*=.92+.16*texture2D(grainMap,at*.37).r;
      wallGloss=.95;
      // The sun shines through the cloth.
      if(!gl_FrontFacing)glow+=paint*.2*(1.-dusk);
    }else if(part<6.5){
      vec4 c=texture2D(retail,at);
      paint=c.rgb*shopPart.z;
      glow+=c.rgb*shopPart.y*(.25+.75*dusk);
      wallGloss=.5;
    }else if(part<7.5){
      vec4 c=texture2D(retail,at);
      if(c.a<.5)discard;
      paint=c.rgb/c.a;
    }else{
      vec2 q=abs(at);
      float shape=min(max(q.x,q.y*2.9),max(q.x*2.9,q.y));
      if(shape>1.)discard;
      float line=.5+.5*sin(shape*19.);
      paint=vec3(.01,.12,.06);
      glow+=mix(vec3(.01,.16,.08),vec3(.08,.95,.42),smoothstep(.35,.65,line)*step(shape,.93))*(.55+.75*dusk);
    }
    if(winter>.5&&part<.5&&(detail>3.5&&detail<4.5||detail>5.5)||winter>.5&&part>4.5&&part<5.5)
      paint=mix(paint,vec3(.78,.83,.9),.9*smoothstep(.45,.7,up3.y));
    // Street lamps and the shops next door reach the boards and frames.
    if(part<2.5||part>4.5&&part<5.5)glow+=paint*vec3(1.1,.8,.48)*.1*dusk;
  }
  diffuseColor.rgb*=paint;
  totalEmissiveRadiance+=glow;
`

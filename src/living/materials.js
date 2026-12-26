// The four materials all stretches share: stone (and metal, wood, cloth), glass
// with rooms behind it, signs and leaves. One draw call each per city tile.
import * as T from 'three'
import { paint, phone, std, textures } from '../engine.js'
import { evening } from '../squareShow.js'
import { frost } from '../snowfall.js'
import { winter } from '../season.js'
import { cell, columns, home, paintRooms, rows, shelfPieces, sideWalls, trades } from './rooms.js'
import { shopPicture } from '../shopPictures.js'
import { across, down } from '../shopCodes.js'
import { paintLeaves } from './leaves.js'
import { signGap } from './pen.js'

// Cloudy tuff: height, its slope to the right, its slope upwards, fine pores.
function grain() {
  const n = 256,
    data = new Uint8Array(n * n * 4),
    height = new Float32Array(n * n)
  const hash = (x, y, s) => {
    const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453
    return v - Math.floor(v)
  }
  const smooth = (t) => t * t * (3 - 2 * t)
  const octave = (x, y, cells, s) => {
    const u = (x / n) * cells,
      v = (y / n) * cells,
      i = Math.floor(u),
      j = Math.floor(v),
      a = smooth(u - i),
      b = smooth(v - j)
    const at = (p, q) => hash((i + p) % cells, (j + q) % cells, s)
    return (at(0, 0) * (1 - a) + at(1, 0) * a) * (1 - b) + (at(0, 1) * (1 - a) + at(1, 1) * a) * b
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) height[y * n + x] = octave(x, y, 5, 1) * 0.42 + octave(x, y, 13, 2) * 0.28 + octave(x, y, 37, 3) * 0.2 + octave(x, y, 97, 4) * 0.1
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const at = (p, q) => height[((y + q + n) % n) * n + ((x + p + n) % n)],
        k = (y * n + x) * 4
      data[k] = at(0, 0) * 255
      data[k + 1] = Math.max(0, Math.min(255, 128 + (at(1, 0) - at(-1, 0)) * 700))
      data[k + 2] = Math.max(0, Math.min(255, 128 + (at(0, 1) - at(0, -1)) * 700))
      data[k + 3] = 255 * (hash(x, y, 9) > 0.93 ? 0.35 : 0.86 + 0.14 * hash(x, y, 8))
    }
  const map = new T.DataTexture(data, n, n)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.anisotropy = phone ? 2 : 8
  map.needsUpdate = true
  return map
}

// Clear parts of a painted picture are black. Dividing by the root of the cover
// keeps the rims of leaves, goods and letters from turning dark.

// Colours arrive as bytes and turn linear here.
const vertex = (extra, body) => (s) =>
  'attribute float kind; varying vec2 wallUV; flat varying float surface;\n' +
  extra +
  s
    .replace('#include <color_vertex>', '#include <color_vertex>\n vColor.rgb=pow(color.rgb,vec3(2.2));')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n wallUV=uv; surface=kind;\n' + body)

function stoneMaterial(noise) {
  const m = std(0xffffff, { vertexColors: true, side: T.DoubleSide, roughness: 0.86 })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { dusk: evening, grain: { value: noise }, relief: { value: textures.republic } })
    s.vertexShader = vertex('varying vec3 upright;\n', 'upright=normal;')(s.vertexShader)
    s.fragmentShader =
      `uniform float dusk; uniform sampler2D grain, relief;
      varying vec2 wallUV; varying vec3 upright; flat varying float surface;
      vec2 tilt=vec2(0.); float gloss=.86, metal=0.;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(41.31,289.17)))*4375.85); }
      // A thin line that fades instead of flickering when it gets smaller than a pixel.
      float seam(float edge,float width,float pixel){
        float w=max(width,pixel*.75);
        return (1.-smoothstep(w*.45,w*1.25,edge))*min(1.,width/(pixel*.75));
      }\n` +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
        float kind=floor(surface+.001), course=surface-kind;
        vec2 p=wallUV, pixel=fwidth(p);
        float blur=max(pixel.x,pixel.y);
        bool wall=abs(upright.y)<.5;
        vec4 cloud=texture2D(grain,p*.31+.37*floor(kind)), fine=texture2D(grain,p*1.7);
        vec3 paint=diffuseColor.rgb*vColor.rgb;
        float value=1.;
        if(kind>.5&&kind<2.5){
          // Sawn or quarry-faced blocks, no two of the same length or tone.
          float row=floor(p.y/course);
          float size=course*(1.45+1.05*hash(vec2(row,3.)));
          float u=p.x+size*hash(vec2(row,7.));
          float column=floor(u/size);
          vec2 q=vec2(u-column*size,p.y-row*course), block=vec2(size,course);
          vec2 edge=min(q,block-q);
          float tone=hash(vec2(column,row)), hue=hash(vec2(row,column+19.));
          float rough=kind-1.;
          float joint=max(seam(edge.x,.006+.005*rough,pixel.x),seam(edge.y,.007+.006*rough,pixel.y));
          value=(.88+.21*tone)*(.74+.5*cloud.r)*mix(1.,fine.a,1.-smoothstep(.004,.02,blur));
          paint*=mix(vec3(1.05,.99,.94),vec3(.955,1.005,1.04),mix(hue,cloud.r,.4));
          value*=1.-joint*(.42+.12*rough);
          // The rims of the blocks catch the light.
          float near=1.-smoothstep(.006,.05,blur);
          vec2 rim=(1.-smoothstep(vec2(.004),vec2(.02+.05*rough),edge))*sign(q-block*.5);
          tilt=near*(rim*(.34+.3*rough)-(fine.gb-.5)*(.5+1.7*rough)-(cloud.gb-.5)*(.25+1.5*rough));
          gloss=.88;
        }else if(kind<.5){
          value=.95+.1*cloud.r;
          gloss=.8;
        }else if(kind<3.5){
          value=(.86+.26*cloud.r)*(.97+.06*fine.r);
          tilt=-(fine.gb-.5)*.35*(1.-smoothstep(.006,.05,blur));
          gloss=.93;
        }else if(kind<4.5){
          value=.95+.1*cloud.r;
          gloss=.42; metal=.45;
        }else if(kind<5.5){
          totalEmissiveRadiance+=paint*(.22+1.9*dusk);
        }else if(kind<6.5){
          float line=texture2D(grain,vec2(p.x*3.1,p.y*.21)).r;
          value=.72+.52*line;
          gloss=.55;
        }else if(kind<7.5){
          // The carved bands of the old centre, shared with Republic Square.
          float row=min(3.,floor(p.y));
          vec2 span=vec2(.5,.124), corner=vec2(0.,(3.-row)*.124+.002);
          vec2 texel=corner+mix(vec2(.0012),span-.0012,vec2(fract(p.x),(p.y-row)/.999));
          vec3 cut=textureGrad(relief,texel,dFdx(p)*span,dFdy(p)*span).rgb;
          value=min(1.35,dot(cut,vec3(.33))*1.9);
        }else if(kind<8.5){
          value=.96+.05*sin(p.x*420.)*(1.-smoothstep(.001,.004,blur));
          totalEmissiveRadiance+=paint*(.05+.05*dusk);
          gloss=.95;
        }else{
          float line=texture2D(grain,vec2(p.x*2.3,p.y*.45)).r;
          value=.62+.45*line+.25*cloud.r;
          tilt=-(texture2D(grain,vec2(p.x*2.3,p.y*.45)).gb-.5)*vec2(1.3,.3)*(1.-smoothstep(.004,.03,blur));
          gloss=.95;
        }
        // Splashed and shaded near the ground.
        if(wall&&kind>.5&&kind<3.5)value*=.8+.2*smoothstep(-.1,1.5,p.y);
        diffuseColor.rgb=paint*value;
        // As dark in the evening as the painted walls beside it, see facadeMaterial.js.
        if(wall&&(kind<3.5||(kind>6.5&&kind<7.5)))diffuseColor.rgb*=1.-.5*dusk;
        // Shop windows and street lamps warm the lower floors at night.
        if(wall)totalEmissiveRadiance+=dusk*diffuseColor.rgb*vec3(1.6,1.06,.55)*(.05+.17*exp(-abs(p.y-2.9)*.32));
      `,
        )
        .replace('#include <color_fragment>', '')
        .replace(
          '#include <normal_fragment_maps>',
          `if(abs(upright.y)<.5){
          vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);
          vec3 right=normalize(cross(up,normal));
          normal=normalize(normal+right*tilt.x+up*tilt.y);
        }`,
        )
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gloss;')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=metal;')
  }
  return m
}

const list = (type, items) => type + '[' + items.length + '](' + items.join(',') + ')'
const float = (v) => v.toFixed(3)
function glassMaterial(rooms) {
  const m = std(0xffffff, { roughness: 0.12, side: T.DoubleSide })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { dusk: evening, rooms: { value: rooms }, retail: { value: shopPicture() } })
    s.vertexShader =
      `attribute vec4 room; varying vec2 pane; varying vec3 sight; flat varying vec4 box; flat varying vec3 out3;\n` +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n pane=uv; box=room; out3=normalize(normal); sight=position-cameraPosition;')
    s.fragmentShader =
      `uniform float dusk; uniform sampler2D rooms, retail;
      varying vec2 pane; varying vec3 sight; flat varying vec4 box; flat varying vec3 out3;
      vec4 painted(float n,vec2 q,vec2 dx,vec2 dy){
        vec2 grid=vec2(${columns}.,${rows}.);
        vec2 at=vec2(mod(n,grid.x),grid.y-1.-floor(n/grid.x))+mix(vec2(.012),vec2(.988),q);
        return textureGrad(rooms,at/grid,dx/grid,dy/grid);
      }
      // The backs of the ordinary shops come from the picture that the whole city uses.
      const float tradeOf[${trades.length}]=${list('float', trades.map(float))};
      vec4 trade(float n,vec2 q,vec2 dx,vec2 dy){
        vec2 grid=vec2(${float(across)},${float(down)});
        vec2 at=vec2(mod(n,grid.x),grid.y-1.-floor(n/grid.x))+mix(vec2(.008),vec2(.992),q);
        return textureGrad(retail,at/grid,dx/grid,dy/grid);
      }
      // What stands along the side walls, see rooms.js
      const float sideOf[${home}]=${list('float', sideWalls.map(float))};
      const vec4 shelfOf[${shelfPieces.length}]=${list('vec4', shelfPieces.map((q) => 'vec4(' + q.map(float) + ')'))};
      // The first two rows hold backs, the next two goods, the fifth both.
      float backCell(float back){ return back<24.5?back-9.:back+7.; }\n` +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
        float code=box.w, seed=fract(code), roomy=mod(box.z,10.);
        float shape=floor(code), front=floor(shape/32.), back=shape-front*32.;
        vec3 across=normalize(cross(vec3(0.,1.,0.),out3));
        vec3 ray=normalize(sight);
        // Seen from its back, a pane is only a dim sheet.
        vec3 d=vec3(dot(ray,across),ray.y,max(.02,-dot(ray,out3)));
        bool home=back>29.5;
        vec2 spare=home?vec2(.7,.55):vec2(.35,.42);
        vec2 lo=-spare, hi=box.xy+spare;
        vec2 dx=dFdx(pane), dy=dFdy(pane);
        float deep=roomy/d.z;
        vec2 side=((step(0.,d.xy)*(hi-lo)+lo)-pane)/(d.xy+vec2(1e-5));
        float t=min(deep,min(side.x,side.y));
        vec3 hit=vec3(pane,0.)+d*t;
        float far=clamp(hit.z/roomy,0.,1.);
        float day=1.-dusk;
        vec3 inside, light=vec3(1.,.86,.66);
        // A point on a side wall: metres behind the glass and above the floor.
        vec2 onSide=vec2(side.x*d.z,pane.y+d.y*side.x-lo.y);
        vec2 sideX=dFdx(onSide), sideY=dFdy(onSide);
        if(home){
          vec3 wall=mix(vec3(.42,.33,.24),vec3(.36,.37,.36),fract(seed*7.));
          inside=wall*(t==side.y?(d.y>0.?1.2:.42):1.)*(1.-.55*far);
          // A cupboard or a picture on the far wall
          if(t==deep){ vec2 q=fract((hit.xy-lo)/vec2(1.9,2.4)+seed*5.); inside*=.62+.38*step(.34,max(abs(q.x-.5),abs(q.y-.45)*1.15)); }
          float lit=step(.52,fract(seed*17.3));
          inside*=.12*day+dusk*(.035+lit*1.5);
          inside=mix(inside,inside*light*1.2,dusk);
        }else{
          vec2 span=hi-lo;
          vec2 tiles=max(vec2(1.),vec2(floor(span.x/span.y+.5),1.));
          vec2 g=(vec2(pane+d.xy*deep)-lo)/span*tiles;
          vec2 gx=dx*tiles/span*1.6, gy=dy*tiles/span*1.6;
          if(t==deep){
            vec2 q=fract(clamp(g,vec2(.001),tiles-.001));
            // Neighbouring pictures are mirrored, so the shelves run on.
            if(mod(floor(g.x)+floor(seed*7.),2.)>.5)q.x=1.-q.x;
            if(back<8.5)inside=trade(tradeOf[int(back+.5)],q,gx,gy).rgb;
            else inside=painted(backCell(back),q,gx,gy).rgb;
            inside*=.92;
          }else if(t==side.y)inside=d.y>0.?vec3(.62,.57,.5)+step(.93,fract(hit.z*1.1+.2))*.6:vec3(.27,.21,.16)*(.8+.2*step(.04,fract(hit.x*1.6)));
          else{
            float stock=sideOf[int(back+.5)], high=onSide.y;
            if(stock>99.5){
              // Shelves, rails or cases from the floor to the ceiling
              vec2 q=onSide/span.y;
              inside=painted(stock-100.,vec2(fract(q.x),clamp(q.y,0.,1.)),sideX/span.y,sideY/span.y).rgb*.8;
            }else{
              // A warm wall over wooden cupboards, with lit shelves on it
              inside=mix(vec3(.5,.36,.23),vec3(.46,.4,.31),fract(seed*5.));
              inside+=vec3(.3,.2,.1)*smoothstep(2.1,2.5,high)*smoothstep(3.1,2.5,high);
              if(high<.95)inside=vec3(.24,.14,.08)*(.75+.25*step(.05,fract(onSide.x*1.9)))+step(.9,high)*.16;
              else if(stock>-.5&&high<2.45){
                vec4 piece=shelfOf[int(stock+.5)];
                vec2 q=vec2(onSide.x*piece.w/piece.z,high-.95)/1.5, by=piece.zw;
                vec2 grow=vec2(piece.w/piece.z,1.)/1.5;
                // Every second piece is mirrored, so that no seam shows.
                q.x=abs(mod(q.x+1.,2.)-1.);
                inside=trade(tradeOf[int(stock+.5)],piece.xy+q*piece.zw,sideX*grow*by,sideY*grow*by).rgb;
              }
            }
          }
          inside*=1.-.38*far;
          // Lamps burn in the shops by day too, warm against the shade outside.
          inside*=mix(vec3(1.12,.95,.74),light*1.25,dusk);
          if(front<30.5){
            // Goods on a step right behind the glass
            float step1=.38;
            vec2 near=pane+d.xy*step1/d.z;
            float high=min(1.75,box.y*.8), wide=max(1.,floor(box.x/high+.4));
            vec2 q=vec2(near.x/box.x*wide,near.y/high);
            if(near.x>0.&&near.x<box.x&&q.y<1.&&q.y>0.){
              vec4 goods=painted(16.+front,vec2(fract(q.x),q.y),dx*vec2(wide/box.x,1./high),dy*vec2(wide/box.x,1./high));
              inside=mix(inside,goods.rgb/sqrt(max(.1,goods.a))*mix(vec3(1.),light*1.35,dusk),smoothstep(.3,.7,goods.a));
            }else if(q.y<=0.)inside=vec3(.36,.3,.24);
          }
          inside*=.66+.46*dusk;
        }
        if(home){
          // Net curtains, drapes or a blind, close to the glass
          float drape=fract(seed*3.7);
          vec2 near=pane+d.xy*.14/d.z;
          float fold=.86+.14*sin(near.x*34.+sin(near.x*9.)*2.);
          float veil=0.;
          vec3 cloth=mix(vec3(.8,.76,.68),mix(vec3(.62,.38,.26),vec3(.42,.47,.42),fract(seed*11.)),step(.55,fract(seed*23.)));
          if(drape<.38){ veil=.62; cloth=vec3(.78,.76,.7); }
          else if(drape<.72)veil=.95*max(step(near.x,box.x*(.2+.14*fract(seed*31.))),step(box.x*(.8-.12*fract(seed*13.)),near.x));
          else if(drape<.86){ veil=.9*step(box.y*(.3+.45*fract(seed*41.)),near.y); fold=.8+.2*step(.25,fract(near.y*14.)); }
          float lit=step(.52,fract(seed*17.3));
          inside=mix(inside,cloth*fold*(.3*day+dusk*(.03+lit*vec3(.62,.44,.26))),veil);
        }
        if(home){
          // Far away the glass shows its own frame, instead of the real bars.
          float rim=min(min(pane.x,box.x-pane.x),min(pane.y,box.y-pane.y));
          float bar=1.-smoothstep(.07,.13,min(rim,abs(pane.x-box.x*.5)+.035));
          float bars=bar*smoothstep(.025,.05,max(length(dx),length(dy)));
          inside=mix(inside,(box.z>10.?vec3(.1,.075,.055):vec3(.72,.69,.64))*(.62*day+.16*dusk),bars);
        }
        // Sky and the houses across the street
        vec3 r=reflect(ray,out3);
        float reach=17./max(.15,abs(dot(r,out3)));
        vec2 over=vec2(dot(sight+cameraPosition,across)+dot(r,across)*reach,pane.y+1.+r.y*reach);
        float roof=11.+3.*sin(over.x*.09)+1.5*sin(over.x*.31);
        float open=smoothstep(roof-.6,roof+.6,over.y);
        vec2 bay=fract(over/vec2(3.1,3.3));
        float hole=step(.3,bay.x)*step(bay.x,.7)*step(.3,bay.y)*step(bay.y,.82);
        // Over a lit shop the windows across the street would only look like stains.
        vec3 street=mix(vec3(.4,.3,.22),vec3(.13,.13,.14),(home?1.:.25)*hole*(1.-smoothstep(.2,1.,length(dx)*8.)));
        vec3 sky=mix(vec3(.72,.78,.84),vec3(.38,.56,.82),clamp(r.y*1.3,0.,1.));
        vec3 mirror=mix(street*.6,sky,open)*(day*.92+.035);
        mirror+=dusk*hole*(1.-open)*vec3(.3,.2,.1)*step(.5,fract(floor(over.x/3.1)*.37+floor(over.y/3.3)*.61));
        float grazing=pow(1.-clamp(-dot(ray,out3),0.,1.),3.);
        float shine=(home?.2:.12)+.62*grazing;
        totalEmissiveRadiance+=mix(inside,mirror,shine);
        diffuseColor.rgb=vec3(.012);
      `,
      )
  }
  return m
}

const leafMapping = `
  // Dense leaves repeat every 60 cm, the other pictures are shown once.
  float bare=step(5.5,surface)*step(.5,winter), leafKind=surface-6.*step(5.5,surface);
  vec2 leafSpan=vec2(1./3.,.5);
  float leafy=leafKind<.5?1.7:1.;
  vec2 leafUV=leafKind<.5?fract(wallUV*leafy):clamp(wallUV,0.,1.);
  vec2 leafAt=vec2(mod(leafKind,3.),1.-floor(leafKind/3.));
  vec4 leafed=textureGrad(map,(leafAt+mix(vec2(.006),vec2(.994),leafUV))*leafSpan,dFdx(wallUV)*leafSpan*leafy,dFdy(wallUV)*leafSpan*leafy);
  // In winter a few canes are left of a vine, and two fans of straight twigs of a
  // piece of a crown. From far away they are too thin to see.
  if(bare>.5){
    vec2 bend=leafKind<.5?vec2(wallUV.x*2.3+.3*sin(wallUV.y*4.1)+.17*sin(wallUV.y*9.7+2.)):vec2((leafUV.x-.5)*(3.+6.*leafUV.y),leafUV.x*6.+leafUV.y*2.6+.05*sin(leafUV.y*21.));
    vec2 thin=fwidth(bend), wide=vec2(leafKind<.5?.05:.022);
    vec2 cane=(1.-smoothstep(wide,wide+thin,abs(fract(bend)-.5)))*(1.-smoothstep(.12,.3,thin));
    leafed=vec4(vec3(.1),max(cane.x,cane.y)*(leafKind<.5?1.:step(length(leafUV-.5),.47)));
  }
`
function leafMaterial(map) {
  const m = std(0xffffff, { map, vertexColors: true, side: T.DoubleSide, roughness: 0.9, alphaTest: 0.42 })
  frost(m)
  const snow = m.onBeforeCompile
  m.onBeforeCompile = (s) => {
    snow(s)
    s.uniforms.dusk = evening
    s.vertexShader = vertex('', '')(s.vertexShader)
    s.fragmentShader =
      'uniform float dusk; varying vec2 wallUV; flat varying float surface;\n' +
      s.fragmentShader
        .replace('#include <map_fragment>', leafMapping + ' diffuseColor=vec4(leafed.rgb/sqrt(max(.1,leafed.a)),leafed.a);')
        // Flowers keep the colours of the picture, until the snow lies on them.
        .replace(
          '#include <color_fragment>',
          'if(bare>.5)diffuseColor.rgb=leafKind<.5?vec3(.085,.06,.042):vec3(.13,.115,.105); else if(leafKind>1.5&&leafKind<2.5)diffuseColor.rgb=mix(diffuseColor.rgb*1.15,vec3(.3,.35,.42)*(.4+dot(diffuseColor.rgb,vec3(.6))),winter*.85); else diffuseColor.rgb*=vColor.rgb*1.5;',
        )
        // Leaves do not shine. The normals of a crown point away from the viewer on
        // its far side, where low sun would turn every gloss into a pale yellow rim.
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularColor=vec3(0.); material.specularF90=0.;')
        // Light goes through leaves, so both sides are lit alike.
        .replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal; float faceDirection=1.;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*.07*(1.-dusk);')
  }
  return m
}
// Shadows with the outline of the leaves.
function leafShade(map) {
  const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map, alphaTest: 0.42, side: T.DoubleSide })
  m.onBeforeCompile = (s) => {
    s.vertexShader = 'attribute float kind; varying vec2 wallUV; flat varying float surface;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n wallUV=uv; surface=kind;')
    s.uniforms.winter = winter
    s.fragmentShader = 'uniform float winter; varying vec2 wallUV; flat varying float surface;\n' + s.fragmentShader.replace('#include <map_fragment>', leafMapping + ' diffuseColor.a=leafed.a;')
  }
  return m
}

// Every tile has its own page of signs, so every tile has a material for it.
// They all share one shader.
function signShader(s) {
  s.uniforms.dusk = evening
  s.vertexShader = 'attribute float kind; varying float lamp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n lamp=kind;')
  s.fragmentShader =
    'uniform float dusk; varying float lamp;\n' +
    s.fragmentShader.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
      diffuseColor.rgb/=sqrt(max(.1,sampledDiffuseColor.a));
      totalEmissiveRadiance+=diffuseColor.rgb*(lamp>.5?.16+1.25*dusk:.03+.22*dusk);`,
    )
}
export function signMaterial(map) {
  const m = std(0xffffff, { map, side: T.FrontSide, roughness: 0.6, alphaTest: 0.35, alphaToCoverage: !phone })
  m.onBeforeCompile = signShader
  return m
}

const families = {
  plain: '700 PX "Noto Sans Armenian","Inter Variable",Arial,sans-serif',
  light: '400 PX "Noto Sans Armenian","Inter Variable",Arial,sans-serif',
  serif: '700 PX "Noto Serif Armenian",Georgia,"Times New Roman",serif',
  script: 'italic 600 PX "Snell Roundhand","Segoe Script",Georgia,serif',
  narrow: '700 PX "Arial Narrow","Noto Sans Armenian","Inter Variable",sans-serif',
  poster: '700 PX "Noto Sans Armenian","Inter Variable",Arial,sans-serif',
}
export function paintSigns(texts, width, height) {
  return paint(width, height, (c) => {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    for (const { text, bg, fg, font, border, px, py, pw, ph } of texts) {
      c.save()
      c.beginPath()
      // A board runs a little into the gap, so that its edge stays its own colour.
      const more = bg ? signGap / 4 : 0
      c.rect(px - more, py - more, pw + more * 2, ph + more * 2)
      c.clip()
      if (bg) {
        c.fillStyle = bg
        c.fillRect(px - more, py - more, pw + more * 2, ph + more * 2)
      }
      if (border) {
        c.strokeStyle = fg
        c.lineWidth = Math.max(1.5, ph * 0.025)
        c.strokeRect(px + ph * 0.05, py + ph * 0.05, pw - ph * 0.1, ph * 0.9)
      }
      c.fillStyle = fg
      const lines = text.split('\n'),
        poster = font === 'poster'
      const rows = poster ? [0.3, 0.13, 0.1, 0.1] : lines.map((_, i) => (i ? 0.26 : lines.length > 1 ? 0.44 : 0.64))
      if (poster) {
        // A plain sun over hills, so that a poster is more than two words.
        c.globalAlpha = 0.24
        c.beginPath()
        c.arc(px + pw * 0.66, py + ph * 0.3, pw * 0.23, 0, Math.PI * 2)
        c.fill()
        c.beginPath()
        c.moveTo(px, py + ph)
        for (let i = 0; i <= 12; i++) c.lineTo(px + (i * pw) / 12, py + ph * (0.86 - 0.12 * Math.sin(i * 1.1 + pw) - 0.05 * Math.sin(i * 2.7)))
        c.lineTo(px + pw, py + ph)
        c.fill()
        c.globalAlpha = 1
      }
      const total = rows.slice(0, lines.length).reduce((a, b) => a + b, 0)
      let y = py + (poster ? ph * 0.42 : (ph * (1 - total)) / 2)
      for (const [i, line] of lines.entries()) {
        const h = rows[Math.min(i, rows.length - 1)] * ph
        const face = (families[font] ?? families.plain).replace('PX', (h * 0.98).toFixed(1) + 'px')
        c.font = face
        const wide = c.measureText(line).width,
          room = pw * (bg ? 0.9 : 0.98)
        c.save()
        c.translate(px + pw / 2, y + h * 0.54)
        if (wide > room) c.scale(room / wide, Math.max(0.6, room / wide))
        c.fillText(line, 0, 0)
        c.restore()
        y += h
      }
      c.restore()
    }
  })
}

let shared
export function materials() {
  if (shared) return shared
  const leafMap = paint(768, 512, paintLeaves)
  const rooms = paint(cell * columns, cell * rows, paintRooms)
  shared = {
    stone: stoneMaterial(grain()),
    glass: glassMaterial(rooms),
    leaf: leafMaterial(leafMap),
    leafShade: leafShade(leafMap),
  }
  for (const [name, m] of Object.entries(shared)) m.name = 'Living ' + name
  return shared
}

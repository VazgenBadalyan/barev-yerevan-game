import * as T from 'three'
import { size, east, south } from './streets.js'
import { bindCover, coverGLSL } from './groundCover.js'
import { meadowGLSL } from './meadow.js'
import { bindLamps, lightFieldGLSL } from './streetLighting.js'
import { evening } from './squareShow.js'
import { elevation } from './elevation.js'
import { surfaceHeight } from './surfaceHeight.js'
import { breeze, gustGLSL } from './wind.js'

// Grass belongs to its street tile and never moves with the player. It fills a
// thin volume over the watered lawns and parks, a few centimetres deep. Open land and
// slopes that nobody planted keep the ground of openLandGround.js and hillCover.js.
//
// It keeps one density over the whole range and ends where it is about a pixel
// tall, in the same color as the ground, so nothing grows on approach.
const turfRange = { full: 110, compact: 60 }
const grid = 48
const cell = size / grid
// Blades along one side of a tile. Halving it seven times leaves whole numbers.
const period = 4480

// Painted tiles are let go once they are on the graphics card. While one is
// still here, note which 3 m cells have any green in them. Paved streets then
// cost nothing. The shader still tests the exact outline.
let reader
function grassCells(canvas, border) {
  const n = Math.round(size + border * 2)
  reader ??= Object.assign(document.createElement('canvas'), { width: n, height: n })
    .getContext('2d', { willReadFrequently: true })
  reader.drawImage(canvas, 0, 0, n, n)
  return greenCells(reader.getImageData(0, 0, n, n).data, n, border)
}
export const noteGrass = (texture, canvas, border) => { texture.userData.grass = grassCells(canvas, border) }
export function greenCells(data, n, border) {
  const cells = new Uint8Array(grid * grid)
  for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) {
    const k = (v * n + u) * 4
    if (data[k + 1] < data[k] * 1.02 || data[k + 1] < data[k + 2] * 1.02 || data[k + 2] < data[k] * 0.9) continue
    // A pixel on the rim of a cell also counts for its neighbor.
    for (const dv of [-1, 1]) for (const du of [-1, 1]) {
      const i = Math.floor((u + du - border) / cell), j = Math.floor((v + dv - border) / cell)
      if (i >= 0 && j >= 0 && i < grid && j < grid) cells[j * grid + i] = 1
    }
  }
  return cells
}

// The kinds of ground as groundCover.js reads them from the painted colours, and the
// colour it gives a lawn.
const lawnGLSL = `
  // The share of a pixel that is a lawn or a park.
  float lawnPaint(vec3 base){
    float whole=base.r+base.g+base.b+.0001, marker=base.b/max(base.r,.001);
    float green=smoothstep(.027,.033,(base.g-max(base.r*1.2,base.b*1.1))/whole);
    float field=smoothstep(2.4,3.4,marker);
    float tended=smoothstep(1.65,1.95,marker)*(1.-smoothstep(2.5,2.9,marker));
    return green*max(smoothstep(.74,1.10,marker)*(1.-field),tended);
  }
  bool grassPaint(vec3 base){ return lawnPaint(base)>.5; }
  float lawnIndex(vec3 base,float ndvi){
    float marker=base.b/max(base.r,.001);
    return mix(ndvi,.50,.8*smoothstep(1.65,1.95,marker)*(1.-smoothstep(2.5,2.9,marker)));
  }
  // How much of it stands, thin where the satellite sees little.
  float lawnGrowth(vec3 base,float ndvi,vec2 gp){
    float patchy=(texture2D(groundNoise,gp*.043).g-.46)*.20+(texture2D(groundNoise,gp*.71).g-.46)*.10;
    return lawnPaint(base)*smoothstep(.285,.43,ndvi+patchy+.075);
  }
  vec3 lawnColor(vec3 base,float ndvi){
    float whole=base.r+base.g+base.b;
    return clamp(whole/.56,.45,1.)*mix(vec3(.205,.212,.082),vec3(.108,.162,.056),smoothstep(.34,.62,ndvi));
  }
  // Where clover has spread through the lawn, in patches of a step or two.
  float cloverPatch(vec2 p){
    return smoothstep(.46,.78,.62*meadowNoise(p*.62+71.)+.38*meadowNoise(p*1.9+23.));
  }
  // Clumps keep a size of several pixels at any distance. They double from one
  // whole number to the next, and two sizes blend at any time.
  float clumpSize(float span){ return max(0.,log2(span*4.2/.034)); }
  // Seen along the ground a pixel is far longer than it is wide.
  float groundPixel(vec2 p){
    float a=length(dFdx(p)), b=length(dFdy(p));
    return pow(max(a,b),.3)*pow(min(a,b),.7);
  }
`
const maskGLSL = `
  uniform sampler2D groundMask;
  uniform vec3 patchFrame, focus;
  vec3 paintedGround(vec2 p){
    vec2 q=(p-patchFrame.xy)*patchFrame.z;
    return textureLod(groundMask,vec2(q.x,1.-q.y),0.).rgb;
  }
`

// The volume uses the same triangles as the ground. A coarser copy would sink
// into it on slopes. Flat tiles are a single quad and get a grid of their own.
export function turfGeometry(ground, cells) {
  const left = ground.position.x - size / 2, top = ground.position.z - size / 2
  const position = [], index = []
  const green = (x, z) => cells[
    Math.max(0, Math.min(grid - 1, Math.floor(z / cell))) * grid + Math.max(0, Math.min(grid - 1, Math.floor(x / cell)))]
  if (ground.geometry.parameters.widthSegments >= grid) {
    const { attributes: { position: from }, index: faces } = ground.geometry
    const used = new Map()
    const count = faces ? faces.count : from.count
    for (let k = 0; k < count; k += 3) {
      const corners = [0, 1, 2].map((n) => (faces ? faces.getX(k + n) : k + n))
      const x = corners.reduce((sum, n) => sum + from.getX(n), 0) / 3 + size / 2
      const z = size / 2 - corners.reduce((sum, n) => sum + from.getY(n), 0) / 3
      if (!green(x, z)) continue
      for (const n of corners) {
        if (!used.has(n)) {
          used.set(n, position.length / 3)
          position.push(from.getX(n) + size / 2, from.getZ(n) + ground.position.y, size / 2 - from.getY(n))
        }
        index.push(used.get(n))
      }
    }
  } else {
    const used = new Map()
    const corner = (i, j) => {
      const key = j * (grid + 1) + i
      if (!used.has(key)) {
        used.set(key, position.length / 3)
        position.push(i * cell, surfaceHeight(ground, left + i * cell, top + j * cell), j * cell)
      }
      return used.get(key)
    }
    for (let j = 0; j < grid; j++) for (let i = 0; i < grid; i++) {
      if (!cells[j * grid + i]) continue
      const a = corner(i, j), b = corner(i, j + 1), c = corner(i + 1, j + 1), d = corner(i + 1, j)
      index.push(a, b, d, b, c, d)
    }
  }
  if (!index.length) return null
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  // Each tile only knows its own half of the slope at the seam. Ask the map
  // there, so blades on both sides stand and catch light alike.
  if (ground.geometry.parameters.widthSegments >= grid) {
    const { normal } = g.attributes
    for (let k = 0; k < normal.count; k++) {
      const u = position[k * 3], v = position[k * 3 + 2]
      if (Math.min(u, v, size - u, size - v) > 0.01) continue
      const x = left + u, z = top + v
      const dx = elevation(x + 1, z) - elevation(x - 1, z), dz = elevation(x, z + 1) - elevation(x, z - 1)
      const n = Math.hypot(dx, 2, dz)
      normal.setXYZ(k, -dx / n, 2 / n, -dz / n)
    }
  }
  g.computeBoundingSphere()
  return g
}

// Every pixel follows its line of sight through one thin volume of grass and
// meets the blades it holds exactly. Blades are whole at any zoom, have soft
// edges, and the grass is lit once.
//
// Blades stand in cells, one each. The cells double in size with distance so a
// blade is never thinner than a pixel, and split again on approach.
function turfMaterial(uniforms, holes) {
  // The pavement has the same roughness. With any other lighting model the
  // grass would change brightness where it ends.
  const m = new T.MeshStandardMaterial({ roughness: 0.94, alphaToCoverage: true })
  m.onBeforeCompile = (s, renderer) => {
    Object.assign(s.uniforms, uniforms)
    bindCover(s, east, south)
    bindLamps(s)
    const smooth = renderer?.getContextAttributes?.()?.antialias ?? true
    s.vertexShader = `
      uniform float breeze;
      varying float turfIndex, turfHeight;
      varying vec2 turfLocal, streetUV;
      varying vec3 turfUp, turfWind;
    ` + coverGLSL + meadowGLSL + gustGLSL + maskGLSL + s.vertexShader.replace('#include <begin_vertex>', `
      turfLocal=position.xz;
      turfUp=normal;
      streetUV=(modelMatrix*vec4(position,1.)).xz;
      // Vegetation and gusts change over many metres. Per vertex is enough.
      turfIndex=summerIndex(streetUV);
      turfHeight=mix(.05,.075,smoothstep(.35,.75,meadowNoise(streetUV*.085+5.)));
      turfWind=windAt(streetUV);
      vec3 transformed=position+vec3(0.,turfHeight,0.);
    `)
    s.fragmentShader = `
      uniform float dusk, breeze;
      uniform mat4 projectionMatrix;
      varying float turfIndex, turfHeight;
      varying vec2 turfLocal, streetUV;
      varying vec3 turfUp, turfWind;
    ` + coverGLSL + meadowGLSL + lawnGLSL + lightFieldGLSL + maskGLSL + `
      // Tone and cover of the blades in front, the depth of the first one, and
      // how much of the cover is dry straw.
      // Heights fall from the top of the grass. "slide" is how far the view
      // moves sideways per metre of depth, with the common lean taken out.
      // "spin" turns the rows. The pattern repeats after "period" cells, which
      // divides the tile, so it carries on across the seam to the next one.
      vec4 throughGrass(vec2 start,vec2 slide,vec2 lean,mat2 spin,float cell,float period,float pixel,float growth,bool rim){
        float H=turfHeight;
        start=spin*start;
        slide=spin*slide;
        lean=spin*lean;
        vec2 q=(start-lean*H)/cell, dir=slide/cell;
        dir+=vec2(lessThan(abs(dir),vec2(1e-4)))*1e-4;
        vec2 id=floor(q), way=sign(dir), pace=abs(1./dir);
        vec2 next=(id+.5+.5*way-q)/dir;
        float tone=0., cover=0., first=H, enter=0., straw=0.;
        for(int k=0;k<STEPS;k++){
          float chance=meadowHash(mod(id,period));
          float other=fract(chance*17.31), third=fract(chance*43.7);
          bool here=third<growth*1.3-.12;
          vec2 root=.5+.52*(vec2(other,fract(chance*71.9))-.5);
          if(here&&rim)here=grassPaint(paintedGround(streetUV+((id+root)*cell-start)*spin));
          if(here){
            // A few long blades among many shorter ones, thin and broad.
            float reach=fract(chance*29.3);
            float tall=H*(.42+.58*sqrt(reach))*min(1.,mix(.15,1.,growth));
            // Each blade leans its own way and trembles a little.
            float turn=6.283*other+.35*sin(breeze*(2.1+1.7*third)+chance*40.);
            vec2 own=vec2(cos(turn),sin(turn))*(.10+.20*reach)/H;
            vec2 A=q-id-root-own*H, B=dir+own;
            float at=clamp(-dot(A,B)/dot(B,B),H-tall,H);
            float up=(H-at)/tall;
            float wide=(.17+.12*fract(chance*53.9))*cell*(1.-.86*up*sqrt(up));
            float gap=length(A+B*at)*cell;
            // The share of the pixel that the blade covers.
            float edge=max(pixel,.0006);
            float hit=clamp((wide-gap)/edge+.5,0.,1.)*min(1.,2.*wide/edge);
            float height=(H-at)/H;
            // Rounded across the blade, darker toward the roots.
            float side=clamp(gap/max(wide,1e-4),0.,1.);
            float light=mix(.66,1.12,smoothstep(0.,.95,height))*(.90+.20*third)*(1.-.16*side*side);
            tone+=(1.-cover)*hit*light;
            straw+=(1.-cover)*hit*smoothstep(.90,.94,fract(chance*83.1));
            if(cover<.4&&cover+(1.-cover)*hit>=.4)first=at;
            cover+=(1.-cover)*hit;
            if(cover>.96)break;
          }
          if(next.x<next.y){enter=next.x;next.x+=pace.x;id.x+=way.x;}
          else{enter=next.y;next.y+=pace.y;id.y+=way.y;}
          if(enter>H)break;
        }
        return vec4(tone,cover,first,straw);
      }
      // Other plants spread flat leaves at one height each, so a single look at
      // that height finds them. Color and cover, with soft edges.
      const float TILE=${size}.;
      vec4 cloverLeaves(vec2 at,float patchy,float pixel,float count,float period){
        vec2 q=at*count/TILE, id=floor(q);
        float chance=meadowHash(mod(id,period)+3.);
        if(chance>patchy*.92)return vec4(0.);
        float turn=fract(chance*91.7), pick=fract(chance*37.3);
        vec2 v=(q-id-.5-.40*(vec2(turn,pick)-.5))*TILE/count;
        // Three round leaflets, each with the pale mark of white clover.
        float a=mod(atan(v.y,v.x)+6.283*turn,2.0944)-1.0472;
        float grown=.62+.38*fract(chance*211.);
        vec2 leaflet=length(v)/grown*vec2(cos(a),sin(a))-vec2(.0098,0.);
        float r=length(leaflet);
        float cover=clamp((.0088-r)*grown/pixel+.5,0.,1.);
        float mark=smoothstep(.0022,.0006,abs(r-.0046));
        return vec4(vec3(.142,.232,.064)*(.84+.30*pick)*(1.+.22*mark),cover);
      }
      vec4 rosette(vec2 at,float pixel){
        vec2 q=at*480./TILE, id=floor(q);
        float chance=meadowHash(mod(id,480.)+11.);
        if(chance>.23)return vec4(0.);
        float turn=fract(chance*131.), pick=fract(chance*57.);
        vec2 v=(q-id-.5-.36*(vec2(turn,pick)-.5))*TILE/480.;
        float leaves=5.+floor(3.*pick), step1=6.2832/leaves;
        float a=atan(v.y,v.x)+6.283*turn, leaf=floor(a/step1);
        float own=meadowHash(vec2(mod(leaf,leaves),floor(chance*4096.)));
        a=mod(a,step1)-step1*(.5+.22*(own-.5));
        float r=length(v), reach=(.030+.062*own)*(.75+.45*pick);
        a+=.30*sin(r*70.+own*6.);
        float along=clamp(r/reach,0.,1.), aside=abs(r*sin(a));
        float wide=.0135*pow(max(0.,sin(3.1416*pow(along,.8))),.75);
        float cover=clamp((wide-aside)/pixel+.5,0.,1.)*step(r,reach)*step(.18,own);
        float rib=smoothstep(.0020,.0004,aside);
        return vec4(vec3(.158,.246,.062)*(.70+.38*along)*(1.+.22*rib),cover);
      }
      vec4 blossom(vec2 at,vec2 world,float pixel){
        vec2 q=at*400./TILE, id=floor(q);
        float chance=meadowHash(mod(id,400.)+29.);
        // Loose groups with long gaps between them.
        float group=smoothstep(.55,.80,meadowNoise(world*.23+37.));
        if(chance>.045+.26*group)return vec4(0.);
        float turn=fract(chance*173.), pick=fract(chance*61.), kind=fract(chance*947.);
        vec2 v=(q-id-.5-.80*(vec2(turn,pick)-.5))*TILE/400.;
        float r=length(v), size=mix(.0115,.0150,kind)*(.85+.3*pick);
        // Its share of the pixel, so a far flower fades and never flickers.
        float cover=clamp((size-r)/pixel+.5,0.,1.)*min(1.,4.*size*size/(pixel*pixel));
        float petal=.86+.14*cos(atan(v.y,v.x)*11.);
        vec3 daisy=mix(vec3(.74,.50,.05),vec3(.66,.67,.62)*petal,smoothstep(.30,.42,r/size));
        vec3 dandelion=vec3(.70,.47,.028)*mix(.80,1.,r/size)*petal;
        return vec4(kind<.6 ? daisy : dandelion,cover);
      }
    ` + s.fragmentShader.replace('#include <map_fragment>', `
      float turfPixel=min(length(dFdx(turfLocal)),length(dFdy(turfLocal)));
      float size=clumpSize(groundPixel(turfLocal));
      float turfFade=smoothstep(.35,.92,distance(streetUV,focus.xy)/focus.z);
      if(turfFade>=1.)discard;
      vec3 sight=-normalize((vec4(vViewPosition,0.)*viewMatrix).xyz);
      vec3 upward=normalize(turfUp);
      // Depth is measured from the sloping ground, straight down.
      float fall=max(.035,-(sight.y+dot(upward.xz/upward.y,sight.xz)));
      vec2 travel=sight.xz/fall;
      // Dense grass closes long before a flat line of sight reaches the soil.
      vec2 landing=streetUV+travel*turfHeight*min(1.,.6/(length(travel)*turfHeight+.001));
      vec3 paint=paintedGround(streetUV), beyond=paintedGround(landing);
      bool grassHere=grassPaint(paint), grassThere=grassPaint(beyond);
      if(!grassHere&&!grassThere)discard;
      ${holes}
      if(!grassHere)paint=beyond;
      float ndvi=lawnIndex(paint,turfIndex);
      // Steep ground is wild ground, see groundCover.js.
      float growth=lawnGrowth(paint,ndvi,streetUV-coverFrame.xy)*smoothstep(.93,.985,upward.y);
      if(growth<.02)discard;
      // Neighbors lean together, in directions that wander over metres and swirl
      // within a step. Whole waves fit the tile, so the next one continues them.
      const float wave=6.2831853/${size}.;
      vec2 lean=.40*sin(turfLocal.yx*vec2(26.,22.)*wave+1.9*sin(turfLocal*vec2(9.,12.)*wave));
      vec2 swirl=sin(turfLocal.yx*vec2(83.,67.)*wave+2.3*sin(turfLocal*vec2(41.,53.)*wave));
      lean+=.36*swirl;
      lean+=turfWind.xy*(1.+.22*sin(breeze*2.6-dot(streetUV,vec2(1.7,.8))));
      bool rim=!(grassHere&&grassThere);
      // Clover holds some of the blades back.
      float clover=cloverPatch(streetUV)*growth;
      // Tufts of full, tall blades and thinner, lower spots between them.
      float tuft=.6*meadowNoise(streetUV*2.7+53.)+.4*meadowNoise(streetUV*6.3+19.);
      float blades=growth*(1.-.34*clover)*mix(.70,1.12,smoothstep(.26,.70,tuft));
      float octave=floor(size), blend=smoothstep(.55,1.,size-octave);
      float scale=exp2(octave);
      const mat2 straight=mat2(1.,0.,0.,1.);
      vec4 seen=throughGrass(turfLocal,travel+lean,lean,straight,CELL*scale,PERIOD/scale,turfPixel,blades,rim);
      if(blend>0.)seen=mix(seen,throughGrass(turfLocal,travel+lean,lean,straight,CELL*2.*scale,PERIOD*.5/scale,turfPixel,blades,rim),blend);
      // Up close a second set of blades crosses the first at another angle. Its
      // rows are turned by a 3-4-5 triangle, which still fits the tile.
      float mixed=1.-smoothstep(1.4,2.6,size);
      if(mixed>0.){
        const mat2 turned=mat2(.8,-.6,.6,.8);
        // The angle wanders from side to side. A steady one would look woven.
        vec2 stray=sin(turfLocal*vec2(151.,127.)*wave+2.1*swirl.yx);
        vec2 across=.72*lean+vec2(-lean.y,lean.x)*.55*stray.x+.20*stray.yx;
        float other=floor(size+.45), scale2=exp2(other), blend2=smoothstep(.55,1.,size+.45-other);
        vec4 cross=throughGrass(turfLocal,travel+across,across,turned,CELL*scale2,PERIOD*.2/scale2,turfPixel,blades*.72,rim);
        if(blend2>0.)cross=mix(cross,throughGrass(turfLocal,travel+across,across,turned,CELL*2.*scale2,PERIOD*.1/scale2,turfPixel,blades*.72,rim),blend2);
        cross.xyw*=mixed;
        vec4 front=seen, back=cross;
        if(cross.z<seen.z){front=cross;back=seen;}
        seen=vec4(front.xy+(1.-front.y)*back.xy,front.y>.4 ? front.z : back.z,front.w+(1.-front.y)*back.w);
      }
      // Between the blades lies shaded grass, or bare soil where little grows.
      float floorCover=float(grassThere)*smoothstep(.25,.75,growth);
      float turfAlpha=seen.y+(1.-seen.y)*floorCover;
      ${smooth ? 'if(turfAlpha<.03)discard;' : 'if(turfAlpha<.5)discard;'}
      float shade=(seen.x+(1.-seen.y)*floorCover*.66)/turfAlpha;
      // Bending blades show their paler sides. A gust runs over the lawn.
      shade*=1.+.20*(turfWind.z-.45);
      // Single tips would sparkle in the distance. Soft clumps take over, and
      // the tone of the bare ground before the volume ends.
      float calm=max(turfFade,.72*smoothstep(.6,3.2,size));
      vec3 lawn=lawnColor(paint,ndvi)*mix(vec3(1.),vec3(.84,.97,.90),.7*clover);
      // Soft changes of tone over some steps.
      lawn*=1.+.16*(meadowNoise(streetUV*.47+31.)-.5);
      diffuseColor.rgb=lawn*mix(shade*1.14,1.,calm);
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.62,1.20,1.30),seen.w*.62*(1.-calm));
      // A leaf shows wherever no blade stands above it.
      float herbs=(1.-smoothstep(1.2,2.7,size))*growth;
      if(!rim&&herbs>0.){
        for(int k=0;k<3;k++){
          float height=turfHeight*(k==0 ? .50 : k==1 ? .62 : .80);
          vec2 at=turfLocal+travel*(turfHeight-height)-lean*height*.6;
          vec4 leaf=k==0 ? rosette(at,turfPixel) : k==1
            ? cloverLeaves(at,clover,turfPixel,2720.,2720.)
            : cloverLeaves(mat2(.8,-.6,.6,.8)*at,clover,turfPixel,2400.,480.);
          float over=leaf.a*herbs*smoothstep(-.004,.004,seen.z-(turfHeight-height));
          diffuseColor.rgb=mix(diffuseColor.rgb,leaf.rgb*(1.+.20*(turfWind.z-.45)),over);
          if(over>.5)seen.z=turfHeight-height;
        }
      }
      if(!rim&&turfPixel<.05){
        vec4 bloom=blossom(turfLocal-lean*turfHeight,streetUV,turfPixel);
        diffuseColor.rgb=mix(diffuseColor.rgb,bloom.rgb,bloom.a*growth*(1.-turfFade));
      }
      // The ground below has the same colour, so it can take over slowly.
      diffuseColor.a=turfAlpha*(1.-smoothstep(.25,1.,turfFade));
      // Shoes, wheels and trunks stand between the blades.
      float depth=min(seen.z,turfHeight*.9);
      vec4 clip=projectionMatrix*vec4(-vViewPosition+(viewMatrix*vec4(sight,0.)).xyz*depth/fall*(1.-turfFade),1.);
      gl_FragDepth=clamp(.5+.5*clip.z/clip.w,0.,1.);
      if(dusk>0.)totalEmissiveRadiance+=dusk*diffuseColor.rgb*vec3(.92,.65,.36)*.67*streetLight(streetUV);
    `)
    s.fragmentShader = `#define STEPS 14
#define CELL ${(size / period).toFixed(8)}
#define PERIOD ${period}.
` + s.fragmentShader
  }
  return m
}

export function turf(scene, tiles, border, holes = '') {
  const pool = []
  const focus = { value: new T.Vector3() }
  function patch() {
    const groundMask = { value: null }, patchFrame = { value: new T.Vector3() }
    const uniforms = { groundMask, patchFrame, focus, breeze, dusk: evening }
    const mesh = new T.Mesh(new T.BufferGeometry(), turfMaterial(uniforms, holes))
    mesh.name = 'turf'
    mesh.receiveShadow = true
    mesh.renderOrder = -1
    mesh.visible = false
    scene.add(mesh)
    const made = { mesh, groundMask, patchFrame, slot: null, cells: null, grows: false }
    pool.push(made)
    return made
  }
  function fill(q, slot, cells) {
    const { ground } = slot
    const x = ground.position.x - size / 2, z = ground.position.z - size / 2
    q.mesh.geometry.dispose()
    const geometry = turfGeometry(ground, cells)
    if (geometry) q.mesh.geometry = geometry
    Object.assign(q, { slot, cells, grows: !!geometry })
    q.mesh.position.set(x, 0, z)
    q.patchFrame.value.set(x - border, z - border, 1 / (size + border * 2))
  }
  return (p, compact, t = breeze.value) => {
    const reach = compact ? turfRange.compact : turfRange.full
    const near = new Map()
    breeze.value = t
    if (p) {
      focus.value.set(p.x, p.z, reach)
      // Prepare a tile before its edge comes into range.
      const early = reach + 24
      for (let i = Math.floor((p.x - early) / size); i <= Math.floor((p.x + early) / size); i++)
        for (let j = Math.floor((p.z - early) / size); j <= Math.floor((p.z + early) / size); j++) {
          const slot = tiles.get(i * 2000 + j)
          if (!slot) continue
          const d = Math.hypot(Math.max(i * size - p.x, 0, p.x - (i + 1) * size),
            Math.max(j * size - p.z, 0, p.z - (j + 1) * size))
          if (d < early) near.set(slot, d)
        }
    }
    for (const q of pool) {
      if (near.has(q.slot)) continue
      q.slot = q.cells = q.groundMask.value = null
      q.mesh.visible = false
    }
    // The nearest tile that is new or was painted again. One per picture.
    let next, nearest = Infinity
    for (const [slot, d] of near) {
      const cells = slot.ground.material.map?.userData.grass
      const q = pool.find((q) => q.slot === slot)
      if (cells && d < nearest && q?.cells !== cells) {
        nearest = d
        next = { slot, cells, q }
      }
    }
    if (next) fill(next.q ?? pool.find((q) => !q.slot) ?? patch(), next.slot, next.cells)
    for (const q of pool) {
      if (!q.slot) continue
      q.groundMask.value = q.slot.ground.material.map
      q.mesh.visible = q.grows && near.get(q.slot) < reach
    }
  }
}

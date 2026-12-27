import { acquireWriter, releaseWriter } from './panelWriter.js'
import { panelIndex } from './panelIndex.js'
import { oldMasonry } from './kondStone.js'
import { evening } from './squareShow.js'
import * as T from 'three'
import { PI, beforePicture, box, cyl, decal, mesh, scene, std, textures, phone } from './engine.js'
import { smallNumbers, handOver } from './smallNumbers.js'
import { ShopWindows, takePanes } from './windowRooms.js'
import { footOf, topOf, wallGLSL, wallOwnGLSL, wallUniforms } from './wallStone.js'
import { angle, cityPoint } from './republicPlan.js'

const shopWindows = new ShopWindows(scene, phone)
beforePicture(() => shopWindows.gather())

// Stone, limestone, four relief bands, and six panes of glazing. Keep each
// building in one draw call while tiling every patch in its own UV domain.
const rose = 0,
  cream = 1
const white = 0xffffff
const clampTint = 0xebe0d5
export function masonry() {
  const material = std(white, {
    map: textures.republic,
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.81,
  })
  material.onBeforeCompile = (s) => {
    s.uniforms.dusk = evening
    Object.assign(s.uniforms, wallUniforms)
    s.uniforms.kondStone = { value: oldMasonry() }
    s.uniforms.retail = { value: textures.shops }
    s.vertexShader =
      'varying vec3 civic; attribute float patchID; varying float surfaceType; flat varying vec3 wallTint;\n' + wallOwnGLSL +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nsurfaceType=patchID;civic=position;wallTint=color.rgb;wallOwn=wallMason(color.rgb);',
      )
    s.fragmentShader =
      'uniform sampler2D kondStone, retail; uniform float dusk; varying vec3 civic; varying float surfaceType;\n' +
      s.fragmentShader
        .replace('void main() {', wallGLSL(phone) + 'void main() {')
        .replace(
          '#include <map_fragment>',
          `
      vec2 uv=vMapUv;
      vec2 span=vec2(.5);
      vec2 corner=vec2(0.,.5);
      float kind=floor(surfaceType+.5);
      if(kind<1.5){
        corner.x=kind*.5;
      }else if(kind<5.5){
        span=vec2(.5,.124);
        corner.y=(5.-kind)*.124+.002;
      }else{
        span=vec2(.166667,.25);
        corner=vec2(.5+mod(kind-6.,3.)/6.,floor((kind-6.)/3.)*.25);
      }
      vec2 texel=corner+mix(vec2(.0012),span-.0012,fract(uv));
      vec2 slopeX=dFdx(uv),slopeY=dFdy(uv),riseX=vec2(dFdx(civic.y),dFdx(surfaceType)),riseY=vec2(dFdy(civic.y),dFdy(surfaceType));
      vec3 sampled=kind<1.5?wallStone(uv,kind,surfaceType-kind,slopeX,slopeY,riseX,riseY):textureGrad(map,texel,slopeX*span,slopeY*span).rgb;
      if(kind>=12. && kind<21.){
        vec2 shop=(vec2(mod(kind-12.,3.),2.-floor((kind-12.)/3.))+mix(vec2(.009),vec2(.991),fract(uv)))/3.;
        sampled=textureGrad(retail,shop,dFdx(uv)/3.,dFdy(uv)/3.).rgb;
        totalEmissiveRadiance+=sampled*vec3(.38,.32,.26);
      }
      if(kind>20.5)sampled=vec3(1.);
      if(kind==21.){
        // Painted strips and frames. A pale or earthen one is cut stone.
        float stone=dressedStone(wallTint);
        float turn=slopeX.x*slopeY.y-slopeX.y*slopeY.x;
        if(stone>.02&&abs(turn)>1e-12){
          vec3 eyeX=dFdx(vViewPosition),eyeY=dFdy(vViewPosition);
          vec2 face_=vec2(length(eyeX*slopeY.y-eyeY*slopeX.y),length(eyeY*slopeX.x-eyeX*slopeY.x))/abs(turn);
          bool whole=uv.x>=0.&&uv.x<=1.&&uv.y>=0.&&uv.y<=1.;
          if(!whole)face_=vec2(6.9,6.1);
          float px=max(length(vec2(slopeX.x,slopeY.x))*face_.x,length(vec2(slopeX.y,slopeY.y))*face_.y);
          // Hairlines stay as they are.
          if(min(face_.x,face_.y)>.075){
            vec2 p=whole?uv*face_:fract(uv)*face_;
            vec3 cut=dressedFace(p,face_,whole?vec2(face_.x>1.7?1.05:0.,face_.y>1.7?.62:0.):vec2(0.),px,wallHash(floor(wallTint.xy*255.)),stone,${!phone});
            if(!whole)cut.yz*=.0;
            sampled*=cut.x;wallTilt=cut.yz*(1.-smoothstep(.10,.34,px));
          }
        }
      }
      if(kind>=22. && kind<26.){
        vec2 tile=vec2(mod(kind-22.,2.),floor((kind-22.)*.5));
        sampled=textureGrad(kondStone,.5*(tile+mix(vec2(.003),vec2(.997),fract(uv))),dFdx(uv)*.5,dFdy(uv)*.5).rgb;
      }
      if(kind==31.)totalEmissiveRadiance+=vColor.rgb*(.06+1.17*dusk);
      if(kind==30.){
        // Circular recesses in the staggered concrete screens at Amiryan 12.
        // Blend to their mean coverage when a cell becomes subpixel.
        vec2 cells=uv;
        float pixel=max(length(dFdx(cells)),length(dFdy(cells)));
        cells.x+=.5*mod(floor(cells.y),2.);
        vec2 p=fract(cells)-.5;
        float r=length(p);
        float blur=clamp(pixel*.55,.024,.31);
        float rim=smoothstep(.336-blur,.336+blur,r);
        float shade=.082+rim*(.87+.46*p.y);
        sampled=vec3(mix(shade,.642,smoothstep(.34,.99,pixel)));
      }
      if(kind==27.){
        // Dressed grey tuff courses on the early Tigran Mets houses.
        vec3 stone=textureGrad(kondStone,.5*fract(uv),dFdx(uv)*.5,dFdy(uv)*.5).rgb;
        // Fractional IDs lift the base value of pale tuff without washing out the joints.
        sampled=vec3(.17+(surfaceType-27.)+.62*dot(stone,vec3(.32)));
      }
      if(kind==28.||kind==29.){
        // The opposing tuff frontage and tree line slide across each glass fold
        // with its own surface normal. The panel UVs remain fixed at night.
        // Differentiate camera-relative positions. At kilometre-scale world
        // coordinates the tiny differences between neighbouring pixels round
        // away, making even a flat sheet of glass shimmer as the player walks.
        vec3 normalGlass=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))*mat3(viewMatrix));
        vec3 ray=reflect(normalize(civic-cameraPosition),normalGlass);
        float depthGlass=34./max(.16,abs(dot(ray,normalGlass)));
        // The tuff houses facing Amiryan stand at street level, while
        // the original glass bays on the hill are 15 m above the square.
        vec2 street=kind==29.?vec2(.7374,.67546):vec2(.87,.493);
        vec2 hit=vec2(dot(civic.xz+depthGlass*ray.xz,street),civic.y+depthGlass*ray.y);
        float line=kind==29.?16.+3.*sin(hit.x*.057):28.+4.*sin(hit.x*.13)+2.*sin(hit.x*.41);
        float sky=smoothstep(line-.25,line+.25,hit.y);
        vec2 bay=fract(hit/vec2(3.32,3.1));
        float pane=step(.25,bay.x)*step(.21,bay.y)*step(bay.x,.78)*step(bay.y,.78);
        float clouds=sin(ray.x*18.+ray.y*61.+2.*sin(ray.x*14.))*.5+sin(ray.z*28.-ray.y*25.)*.5;
        float gleam=.73+.18*sin(ray.y*11.+ray.x*6.)+.21*clouds;
        // Half drawn blinds break up the reflections floor by floor.
        vec2 cell=vec2(dot(civic.xz,street)*.746,civic.y*.309);
        float office=fract(sin(dot(floor(cell),vec2(12.423,39.06)))*317.4);
        gleam+=step(.7,office)*step(fract(cell.y),office-.36)*.175;
        sampled=mix(vec3(.32-.17*pane),vec3(.71,.85,1.)*gleam,sky)*(1.-dusk*.69);
        totalEmissiveRadiance+=vColor.rgb*sampled*.57;
        if(surfaceType>kind+.05){
          // Blinds, warm ceiling light and furniture silhouettes remain fixed
          // to each floor, while street reflections move with the viewpoint.
          vec2 panel=fract(cell);
          float mask=smoothstep(.12,.61,panel.y)*(.67+.33*office);
          float divider=step(.039,panel.x)*step(panel.x,.965);
          float blind=step(.68,office)*step(office-.3,panel.y);
          vec3 warmth=mix(vec3(.57,.348,.157),vec3(.35,.344,.29),office);
          totalEmissiveRadiance+=dusk*warmth*(.16+mask*divider*(1.-.62*blind));
        }
      }
      if(kind==32.){
        // Turned stone balusters in front of a shaded balcony, one per unit
        // of U. Far away the row blends into its mean tone.
        float across=abs(fract(uv.x)-.5);
        float swell=.15+.17*exp(-18.*pow(uv.y-.36,2.))+.09*smoothstep(.62,.84,uv.y);
        float soft=max(fwidth(uv.x),.012);
        float stone=1.-smoothstep(swell-soft,swell+soft,across);
        stone=mix(stone,.5,smoothstep(.45,1.1,soft));
        stone=max(stone,max(step(uv.y,.12),step(.86,uv.y)));
        sampled=mix(vec3(.23,.2,.19),vec3(1.-.9*across*step(.12,uv.y)*step(uv.y,.86)),stone);
      }
      if(kind==33.||kind==34.){
        // Cast concrete with shutter joints and stains, or a wall of grey
        // blocks with pale mortar. Both use metres divided by 4.8.
        vec2 metres=uv*4.8;
        float stain=dot(textureGrad(kondStone,.5*fract(uv*.31),dFdx(uv)*.155,dFdy(uv)*.155).rgb,vec3(.33));
        vec2 unit=kind==33.?vec2(2.44,1.22):vec2(.42,.21);
        vec2 cell=metres/unit;
        if(kind==34.)cell.x+=.5*mod(floor(cell.y),2.);
        vec2 width=max(fwidth(metres),vec2(.009))/unit;
        vec2 near=min(fract(cell),1.-fract(cell));
        float joint=max(1.-smoothstep(0.,width.x*1.5,near.x),1.-smoothstep(0.,width.y*1.5,near.y));
        joint*=1.-smoothstep(.15,.6,max(width.x,width.y));
        float tone=.86+.25*stain;
        if(kind==34.)tone+=.09*fract(sin(dot(floor(cell),vec2(12.9,78.2)))*437.5)-.05;
        sampled=vec3(tone+(kind==33.?-.17:.1)*joint);
      }
      if(kind==26.){
        // Gold market curtain wall. Trace a virtual reflected sight line
        // across Khorenatsi to the three tower ends and their side walls.
        // The second plane stands behind the row. No reflection render pass.
        vec2 across=vec2(.846,-.533);
        vec2 along=vec2(-.533,-.846);
        vec2 local=civic.xz-vec2(-6361.,4301.);
        vec3 ray=reflect(normalize(civic-cameraPosition),vec3(across.x,0.,across.y));
        float depth=max(.06,dot(ray.xz,across));
        vec2 pos=vec2(dot(local,along),civic.y);
        vec2 hit=pos+vec2(dot(ray.xz,along),ray.y)*21.6/depth;
        float endWall=min(abs(hit.x-31.),min(abs(hit.x+24.),abs(hit.x-91.)));
        float building=1.-smoothstep(7.,7.5,endWall);
        vec2 second=pos+vec2(dot(ray.xz,along),ray.y)*53./depth;
        float back=1.-smoothstep(26.,27.,second.y-2.*sin(second.x*.14));
        vec2 windowCell=fract(second/vec2(3.7,3.14));
        float pane=step(.24,windowCell.x)*step(.21,windowCell.y)*step(windowCell.x,.79)*step(windowCell.y,.78);
        float sky=mix(.46+.166*ray.y,.064,dusk);
        float street=mix(sky,.25-pane*.152+dusk*pane*.22,back);
        sampled=vec3(.19+mix(street,.146,building*(1.-smoothstep(35.,36.,hit.y))));
        totalEmissiveRadiance+=vColor.rgb*sampled*(.38+.23*dusk);
      }
      if(kind<1.5)sampled=mix(sampled,vec3(dot(sampled,vec3(.33))),kind<.5?.16:.07);
      diffuseColor.rgb*=sampled;
      // The fractional part of each window's atlas ID selects an occupied
      // room. Keep the timber and mullions dark and let the glass glow.
      if(dusk>0. && kind>=6. && kind<12. && surfaceType-kind>.06) {
        float glass=smoothstep(.012,.23,dot(sampled,vec3(.2126,.7152,.0722)));
        vec3 interior=mix(vec3(.98,.492,.189),vec3(.68,.563,.418),smoothstep(.21,.39,surfaceType-kind));
        totalEmissiveRadiance+=dusk*interior*(.046+glass*.63);
      }
      if(kind>=12. && kind<21.)totalEmissiveRadiance+=dusk*sampled*vec3(.43,.31,.18);
      // Low amber wash on the façade with brighter pools at cornices.
      vec2 site=vec2(.708,.706);
      vec2 v=civic.xz-vec2(-6207.,3815.);
      vec2 plane=vec2(dot(v,site),dot(v,vec2(-site.y,site.x)));
      float height=civic.y;
      bool gallery=plane.y< -130.&&abs(plane.x-7.)<48.;
      float h=gallery?14.9:21.7;
      float f=sin(dot(civic.xz,vec2(.36,.49))+.2);
      float wash=.1+.47*pow(max(0.,1.-abs(height-9.)/9.),2.)*(.5+.5*f*f);
      wash+=.52*exp(-abs(height-h)*.62)+.39*exp(-abs(height-3.2)*.24);
      if(height>h)wash+=.23*(.7+.3*f);
      // The hotel has lit guest rooms and a stronger wash on its upper loggia.
      bool hotel=plane.y>22.&&plane.x< -48.;
      if(hotel)wash+=.28+.83*exp(-abs(height-19.)*.53);
      if(kind>5.5)wash=(hotel?.33:.12)+.29*pow(abs(f),4.);
      if(kind>1.5&&kind<5.5)wash+=.29;
      // Untextured trim uses a white sample. Preserve its actual pigment
      // under the floodlights, especially iron doors and dark arch recesses.
      vec3 bounce=kind>=21. ? sampled*vColor.rgb : sampled;
      totalEmissiveRadiance+=dusk*bounce*vec3(1.72,1.17,.59)*wash;
   `,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
          if(dot(wallTilt,wallTilt)>1e-7){
            vec3 upright=(viewMatrix*vec4(0.,1.,0.,0.)).xyz,sideways=cross(upright,normal);
            normal=normalize(normal+normalize(sideways+vec3(1e-6))*wallTilt.x+upright*wallTilt.y);
          }`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\nif((surfaceType>5.5 && surfaceType<21.)||surfaceType==26.||(surfaceType>=28.&&surfaceType<31.5))roughnessFactor=.25;',
        )
  }
  return material
}
const corners = [0, 1, 2, 3],
  triangles = [0, 1, 2, 0, 2, 3]
const col = new T.Color()
export class Stone {
  constructor(material, pink = true, frameAngle = angle, toWorld = cityPoint, indexed = false) {
    this.indexed = indexed
    this.frameAngle = frameAngle
    this.toWorld = toWorld
    this.map = material
    this.kind = pink ? rose : cream
    if (indexed) return
    this.pos = []
    this.tex = []
    this.ids = []
    this.colors = []
  }
  frame(x, z, direction = 0) {
    return new Front(this, x, z, direction)
  }
  edge(a, b) {
    const [x, z] = a,
      [u, v] = b
    const f = this.frame((x + u) / 2, (z + v) / 2, Math.atan2(v - z, u - x))
    f.width = Math.hypot(u - x, v - z)
    return f
  }
  get vertexCount() {
    return this.indexed ? (this.writer?.count ?? 0) : this.ids.length
  }
  finish(name) {
    const geo = new T.BufferGeometry()
    const b = this.writer ?? this
    // Shop windows leave the wall and get a room behind them.
    const { panes, count } = takePanes(b, this.vertexCount, this.indexed ? 4 : 6)
    if (this.writer) b.count = count
    for (const [key, data, n] of [
      ['position', b.pos, 3],
      ['uv', b.tex, 2],
      ['patchID', b.ids, 1],
      ['color', b.colors, 3],
    ])
      geo.setAttribute(key, new T.Float32BufferAttribute(this.writer ? data.subarray(0, n * count) : data, n))
    if (this.writer) {
      geo.setIndex(new T.BufferAttribute(panelIndex(count, b), 1))
      this.coarseCount = b.coarseCount
      releaseWriter(b)
      this.writer = null
    }
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
    if (phone) handOver(smallNumbers(geo))
    const part = mesh(geo, this.map, 0, 0, 0, true)
    part.name = name
    shopWindows.add(part, panes)
    return part
  }
}
class Front {
  constructor(b, x, z, a) {
    this.b = b
    this.x = x
    this.z = z
    this.dir = a
    this.yaw = -b.frameAngle - a
    const p = b.toWorld(x, z)
    this.X = p.x
    this.Z = p.z
    this.cos = Math.cos(this.yaw)
    this.sin = Math.sin(this.yaw)
  }
  point(x, d) {
    return [this.X + x * this.cos + d * this.sin, this.Z - x * this.sin + d * this.cos]
  }
  shift(x, d, turn = 0) {
    const c = Math.cos(this.dir),
      s = Math.sin(this.dir)
    return this.b.frame(this.x + c * x - s * d, this.z + s * x + c * d, this.dir + turn)
  }
  box(m, x, y, z, w, h, d, roll = 0, shadow = true) {
    const [X, Z] = this.point(x, z)
    box(m, X, y, Z, w, h, d, null, 0, this.yaw, roll, shadow)
  }
  pillar(x, z, start, end, r, tint = 0xd7af91) {
    const [X, Z] = this.point(x, z)
    cyl(tint, X, (start + end) / 2, Z, r, end - start)
    for (const [y, h, s] of [
      [start + 0.19, 0.38, 1.46],
      [start + 0.52, 0.24, 1.26],
      [end - 0.5, 0.2, 1.16],
      [end - 0.23, 0.33, 1.32],
    ])
      cyl(tint, X, y, Z, r * s, h)
  }
  sign(m, x, y, z, w, h) {
    const [X, Z] = this.point(x, z)
    decal(m, X, y, Z, w, h, this.yaw)
  }
  // Each quad uses face-local texture coordinates. Its last two vertices
  // can be darkened to bake the occlusion below a reveal or a sill.
  quad(points, kind = this.b.kind, tint = white, uv = null, shade = 1, high = kind) {
    const b = this.b
    col.set(tint)
    if (b.indexed) {
      b.writer ??= acquireWriter()
      for (const i of corners) {
        const [x, y, z] = points[i]
        b.writer.vertex(this, x, y, z, i > 1 ? high : kind, col, i > 1 ? shade : 1, uv?.[i][0], uv?.[i][1])
      }
      return
    }
    for (const i of triangles) {
      const [x, y, z] = points[i]
      const light = i > 1 ? shade : 1
      b.pos.push(this.X + x * this.cos + z * this.sin, y, this.Z - x * this.sin + z * this.cos)
      b.colors.push(col.r * light, col.g * light, col.b * light)
      b.ids.push(i > 1 ? high : kind)
      if (uv) b.tex.push(uv[i][0], uv[i][1])
      else b.tex.push((x + z + this.x * 0.74 + this.z * 0.34) / 6.9, y / 6.1)
    }
  }
  panel(x, lo, hi, z, w, tint = white, kind = this.b.kind, shade = 1) {
    if (w <= 0.001 || hi <= lo) return
    const l = x - w / 2,
      r = x + w / 2
    // All vertices of a pane share a seed. No extra vertex data or scrolling
    // noise as the player turns. Keep the atlas index within rounding range.
    if (kind >= 6 && kind < 12 && w > 0.51 && hi - lo > 0.62) {
      const hash =
        Math.sin((this.X + x * this.cos) * 17.12 + (this.Z - x * this.sin) * 31.71 + lo * 4.29) * 7316.19
      const choice = hash - Math.floor(hash)
      if (choice < 0.36) kind += 0.08 + choice * 0.94
    }
    const repeat = kind >= 6 ? 1 : Math.max(1, Math.round(w / (hi - lo) / 4))
    if (this.b.indexed) {
      this.b.writer ??= acquireWriter()
      col.set(tint)
      return this.b.writer.rectangle(this, l, r, lo, hi, z, footOf(kind, hi - lo), col, shade, repeat, topOf(kind, hi - lo))
    }
    const uv =
      kind >= 22
        ? [
            [l / 4.8, lo / 4.8],
            [r / 4.8, lo / 4.8],
            [r / 4.8, hi / 4.8],
            [l / 4.8, hi / 4.8],
          ]
        : kind < 2
          ? null
          : [
              [0.004, 0.006],
              [repeat - 0.004, 0.006],
              [repeat - 0.004, 0.994],
              [0.004, 0.994],
            ]
    this.quad(
      [
        [l, lo, z],
        [r, lo, z],
        [r, hi, z],
        [l, hi, z],
      ],
      footOf(kind, hi - lo),
      tint,
      uv,
      shade,
      topOf(kind, hi - lo),
    )
  }
  cornice(w, y, deep = 0.62, tint = 0xd7b99e) {
    this.box(0x58473e, 0, y - 0.49, 0.018, w + 0.12, 0.15, 0.18, 0, false)
    this.box(tint, 0, y - 0.32, 0.12, w + 0.16, 0.23, deep)
    this.panel(0, y - 0.21, y + 0.16, 0.17, w + 0.06, clampTint, 4)
    this.box(tint, 0, y + 0.29, 0.14, w + 0.26, 0.27, deep * 1.49)
    this.box(0x7a675d, 0, y + 0.49, 0.16, w + 0.38, 0.127, deep * 1.64)
  }
  window(x, lo, hi, w, z = 0.056, seed = 0, framed = true) {
    const h = hi - lo,
      m = (lo + hi) / 2
    this.panel(x, lo - 0.09, hi + 0.12, z, w + 0.22, 0x51463e)
    const index = Math.abs(Math.round(seed + this.x * 3 + this.z)) % 6
    this.panel(x, lo, hi, z + 0.023, w, 0xb7c5d4, 6 + index, 0.82)
    if (!framed) return
    this.box(0x534741, x, m, z + 0.055, 0.062, h, 0.08, 0, false)
    this.box(0x453d39, x, hi - h * 0.27, z + 0.055, w, 0.08, 0.09, 0, false)
    this.box(0xc0a18b, x, lo - 0.102, z + 0.05, w + 0.38, 0.16, 0.33)
    for (const side of [-1, 1])
      this.box(0xc3a895, x + (w / 2 + 0.13) * side, m, z, 0.103, h + 0.26, 0.17, 0, false)
  }
  // Concentric archivolts and real intrados surfaces around a clear opening.
  arch(x, spring, r, base, top, width, depth, style = 'glass', offset = 0) {
    const n = r > 3 ? 26 : r > 1 ? 18 : 12
    const full = r > 1.1
    if (!full) {
      offset += 0.127
      depth = 0.094
    }
    const outer = r + (full ? 0.54 : 0.15)
    const side = width * 0.5 - r
    const z = offset
    for (const k of [-1, 1]) {
      this.panel(x + k * (r + side * 0.5), base, top, z, side + 0.012, white, this.b.kind, 0.84)
      this.quad(
        [
          [x + k * r, base, z],
          [x + k * r, base, z - depth],
          [x + k * r, spring, z - depth],
          [x + k * r, spring, z],
        ],
        this.b.kind,
        0xb0a19b,
        null,
        0.66,
      )
      this.panel(
        x + k * (r + (full ? 0.2 : 0.065)),
        base,
        spring,
        z + 0.06,
        full ? 0.39 : 0.13,
        0xe5dace,
        full ? 2 : this.b.kind,
      )
      this.box(
        full ? 0xd4b394 : 0xb79981,
        x + k * (r + 0.062),
        (base + spring) / 2,
        z + 0.102,
        full ? 0.124 : 0.083,
        spring - base,
        0.21,
        0,
        full,
      )
      if (full) this.box(0xd6b99f, x + k * (r + 0.28), spring - 0.14, z + 0.12, 0.92, 0.26, 0.47)
    }
    for (let i = 0; i < n; i++) {
      const a = (PI * i) / n,
        b = (PI * (i + 1)) / n
      const point = (theta, rad, d) => [x + rad * Math.cos(theta), spring + rad * Math.sin(theta), z + d]
      const l = point(a, r, 0),
        h = point(b, r, 0)
      this.quad([l, h, [h[0], top, z], [l[0], top, z]], this.b.kind, white, null, 0.84)
      this.quad([l, h, point(b, r, -depth), point(a, r, -depth)], this.b.kind, 0xbfa99a, null, 0.42)
      if (style !== 'pass') {
        this.quad(
          [
            point(a, r, -depth + 0.01),
            point(b, r, -depth + 0.01),
            [x, spring, z - depth + 0.01],
            [x, spring, z - depth + 0.01],
          ],
          6,
          0x52606a,
          [
            [0.5 + 0.48 * Math.cos(a), 0.12 + 0.84 * Math.sin(a)],
            [0.5 + 0.48 * Math.cos(b), 0.12 + 0.84 * Math.sin(b)],
            [0.5, 0.12],
            [0.5, 0.12],
          ],
        )
      }
      if (!full) {
        const m = (a + b) * 0.5
        this.box(
          0xddbc94,
          x + (r + 0.061) * Math.cos(m),
          spring + (r + 0.061) * Math.sin(m),
          z + 0.052,
          (r * PI) / n + 0.066,
          0.134,
          0.14,
          m + PI * 0.5,
          false,
        )
        continue
      }
      const u = (i * PI * r) / 1.74
      this.quad(
        [point(a, r, 0.065), point(b, r, 0.065), point(b, outer, 0.065), point(a, outer, 0.065)],
        2,
        0xe8d4bc,
        [
          [u / n, 0],
          [(u + (PI * r) / 1.74) / n, 0],
          [(u + (PI * r) / 1.74) / n, 0.99],
          [u / n, 0.99],
        ],
      )
      for (const [rad, tint, trim] of [
        [r + 0.025, 0xecd3ae, 0.12],
        [outer, 0xc7a58d, 0.14],
      ]) {
        const m = (a + b) * 0.5
        this.box(
          tint,
          x + rad * Math.cos(m),
          spring + rad * Math.sin(m),
          z + 0.124,
          rad * 2 * Math.sin(PI / n / 2) + 0.025,
          trim,
          0.21,
          m + PI * 0.5,
          false,
        )
      }
    }
    if (style === 'pass') return
    this.panel(x, base, spring, z - depth, 2 * r + 0.05, 0x443a30)
    const panes = Math.max(1, Math.round(r * 1.26))
    const floors = style === 'loft' ? 2 : 1
    for (let j = 0; j < floors; j++) {
      const y = base + ((spring - base) * j) / floors,
        h = (spring - base) / floors
      for (let k = 0; k < panes; k++) {
        const w = (r * 2) / panes
        this.panel(
          x - r + w * (k + 0.5),
          y + 0.08,
          y + h - 0.04,
          z - depth + 0.028,
          w - 0.09,
          style === 'gate' ? 0x564839 : 0xb4bfc5,
          6 + (Math.abs(Math.round(this.x + x * 4 + k + j * 2)) % 6),
          0.67,
        )
      }
      if (j === 1) this.box(0xac8c74, x, y, z - depth + 0.15, 2 * r, 0.32, 0.32)
    }
  }
}

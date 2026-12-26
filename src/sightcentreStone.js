import * as T from 'three'
import { masonry, Stone } from './stonework.js'
import { isWindow } from './wallCode.js'
import { boxFaces, pillarFaces } from './sightcentreTrim.js'
import { plainInWater } from './sightcentreMirror.js'

// The great houses of the centre are built of one stone, but no two blocks have
// the same shade. "rose" is the tuff of the Government House, the post office
// and the hotel: dusty pink beside purple brown. "sand" is the pale stone of the
// museum and the ministry. "grey" is the basalt of the Matenadaran.
const looks = {
  rose: 'if(kind<.5)squareStone=1.; else if(kind<1.5)squareStone=2.;',
  grey: 'if(kind<5.5)squareStone=3.;',
  // The Opera, darker than the Matenadaran on every photo.
  basalt: 'if(kind<5.5)squareStone=4.;',
}
const blocks = `
      diffuseColor.rgb*=sampled;
      float squareStone=0.;
      LOOK
      if(squareStone>.5){
        vec3 at=diffuseColor.rgb;
        float light=dot(at,vec3(.3,.59,.11));
        vec2 p=vec2(uv.x*6.9,civic.y);
        // The same courses as in facadeMaterial.js.
        float course=kind<.5?.4:.45, size=kind<.5?.74:.86;
        float row=floor(p.y/course), span=size*(.8+.62*chance(vec2(row,3.)));
        float column=floor((p.x+span*chance(vec2(row,7.)))/span);
        float shown=1.-smoothstep(.25,.9,max(uvPixel.x*6.9,uvPixel.y*6.1)/course);
        float luck=chance(vec2(column*1.7+3.,row*2.3)), other=chance(vec2(row*3.1,column+11.));
        // The museum stands behind row -130 of the square and is greyer than the ministry.
        vec2 off=civic.xz-vec2(-6207.,3815.);
        float museum=step(dot(off,vec2(-.706,.708)),-128.);
        if(squareStone<1.5){
          vec3 dusty=light*vec3(1.30,.93,.82);
          at=mix(at,dusty*1.16,.72);
          float pale=smoothstep(.70,.80,luck), dark=smoothstep(.24,.15,luck);
          vec3 change=mix(vec3(1.),vec3(1.34,1.36,1.32),pale)*mix(vec3(1.),vec3(.66,.61,.68),dark);
          change*=.90+.20*other;
          at*=mix(vec3(1.02),change,shown);
        }else if(squareStone<2.5){
          at=mix(at,light*mix(vec3(1.09,1.,.83),vec3(.935,.925,.875),museum),mix(.35,.94,museum));
          at*=mix(1.,mix(.90+.20*luck,.80+.33*luck,museum),shown);
        }else{
          at=light*vec3(1.08,1.11,1.16)*(squareStone>3.5?.86:1.12);
          at*=mix(1.,.86+.27*luck,shown*step(kind,1.5));
        }
        diffuseColor.rgb=at;
      }
`
export function motley(look) {
  const material = masonry()
  const dress = material.onBeforeCompile
  material.customProgramCacheKey = () => 'square stone ' + look
  material.onBeforeCompile = (s, r) => {
    dress(s, r)
    s.fragmentShader = s.fragmentShader
      .replace('diffuseColor.rgb*=sampled;', blocks.replace('LOOK', looks[look]))
      // The floodlights stand before the walls. The backs of niches and arches, written
      // in darker colours, get less of them, or the front would be flat at night.
      .replace('totalEmissiveRadiance+=dusk*bounce*', 'if(kind<20.5)bounce*=clamp(dot(vColor.rgb,vec3(.56)),.12,1.);\n      totalEmissiveRadiance+=dusk*bounce*')
  }
  return material
}

// Trim, columns and arches of these houses are cut from the same stone as the
// wall. The shared drawing of an arch gives them a warm yellow; this turns every
// written colour towards the stone of the house before it is used.
export const trimRange = 420
const flatPicture = [[0, 0], [0, 0], [0, 0], [0, 0]], triangles = [0, 1, 2, 0, 2, 3]
const c = new T.Color(), hsl = { h: 0, s: 0, l: 0 }
export const tones = {
  rose: (tint) => {
    c.set(tint).getHSL(hsl)
    return hsl.l < 0.32 || hsl.s < 0.05 ? tint : c.setHSL(0.034, Math.min(0.27, hsl.s * 0.62), hsl.l * 0.86).getHex()
  },
  sand: (tint) => {
    c.set(tint).getHSL(hsl)
    return hsl.l < 0.32 ? tint : c.setHSL(0.112, Math.min(0.26, hsl.s * 0.6), hsl.l * 0.95).getHex()
  },
  // The museum: grey khaki, all but colourless.
  khaki: (tint) => {
    c.set(tint).getHSL(hsl)
    return hsl.l < 0.1 ? tint : c.setHSL(0.115, Math.min(0.06, hsl.s * 0.3), hsl.l * 0.76).getHex()
  },
  grey: (tint) => {
    c.set(tint).getHSL(hsl, T.SRGBColorSpace)
    // Doors, handles and window frames are of dark wood and brass, the rest is
    // stone. Boxes have no picture on them, so they are a touch darker and
    // bluer than the blocks of the wall to look the same in the warm sun.
    return hsl.l < 0.36 || (hsl.s > 0.3 && hsl.l < 0.5) ? tint : c.setHSL(0.58, 0.05, hsl.l * 0.93, T.SRGBColorSpace).getHex()
  },
}
export function toned(material, pink, tone, ...rest) {
  const stone = new Stone(material, pink, ...rest)
  const turn = tones[tone], frame = stone.frame
  // The picture of the carved bands is yellow. A cool tint makes it grey.
  const band = tone === 'khaki' ? (tint) => c.setHSL(0.6, 0.3, c.set(tint).getHSL(hsl).l * 0.9).getHex() : turn
  const trim = new Stone(material, pink, ...rest), round = []
  // Bars and casings throw no shadow. They come last, so that the shadow can stop
  // before them. On a wall nobody sees the back of a bar or its tiny ends.
  const quiet = []
  let onWall = false
  // Tall panes in thin dark frames, brown wood on the upper floors. No white
  // plastic and no curtains behind the glass of a ministry or a museum.
  const wood = tone === 'grey' ? 0x4b2d23 : 0x4a382c
  stone.frame = function (...at) {
    const f = frame.apply(this, at), { box, face, panel, window, arch } = f
    // Mouldings and columns have the material of the wall, or the floodlights would
    // leave them blue in the evening beside warm stone. Lamps and signs keep theirs.
    const g = frame.apply(trim, at)
    f.box = (m, x, y, z, w, h, d, roll = 0, shadow = true) => {
      if (typeof m !== 'number') return box.call(f, m, x, y, z, w, h, d, roll, shadow)
      for (const { points, back, size } of boxFaces(x, y, z, w, h, d, roll)) {
        if (size < 0.02 || (onWall && back)) continue
        const put = () => face.call(g, points, 21, turn(m), flatPicture)
        if (shadow) put()
        else quiet.push(put)
      }
    }
    for (const [name, draw] of [['window', window], ['arch', arch]])
      f[name] = (...q) => {
        onWall = true
        draw.apply(f, q)
        onWall = false
      }
    f.pillar = (x, z, start, end, r, tint = 0xd7af91) => {
      const colour = turn(tint)
      for (const { points, normals } of pillarFaces(x, z, start, end, r)) {
        round.push([trim.vertexCount, normals.map(([u, y, v]) => [u * g.cos + v * g.sin, y, v * g.cos - u * g.sin])])
        face.call(g, points, 21, colour, flatPicture)
      }
    }
    f.panel = (x, lo, hi, z, w, tint, kind, shade) => {
      const old = kind >= 6 && kind < 12
      return panel.call(f, x, lo, hi, z, w, old ? wood : tint, old ? (w > 1.5 || hi - lo > 3.4 ? 50 : 49) : kind, shade)
    }
    // Carved bands have a colour of their own, walls and windows keep theirs.
    const carved = tone === 'grey' ? (kind) => kind >= 2 && !isWindow(Math.floor(kind)) : (kind) => kind >= 2 && kind < 6
    f.face = (points, kind, tint, uv, shade) => {
      face.call(f, points, kind, carved(kind) ? band(tint) : tint, uv, shade)
    }
    return f
  }
  const finish = stone.finish
  stone.finish = function (name) {
    const wall = finish.call(this, name)
    const casting = trim.vertexCount
    for (const put of quiet) put()
    quiet.length = 0
    if (!trim.vertexCount) return wall
    const part = trim.finish(name), whole = part.geometry
    part.castShadow = casting > 0
    part.onBeforeShadow = () => whole.setDrawRange(0, casting)
    part.onAfterShadow = () => whole.setDrawRange(0, Infinity)
    plainInWater(() => (part.onBeforeShadow(), part.onAfterShadow))
    const { index, attributes: { normal } } = part.geometry
    for (const [from, corners] of round)
      triangles.forEach((k, i) => normal.setXYZ(index ? index.getX(from + i) : from + i, ...corners[k]))
    round.length = 0
    // From far away nobody sees a moulding. Its place in the list is decided for
    // the next picture, when the wall is drawn.
    const { center, radius } = part.geometry.boundingSphere, middle = new T.Vector3()
    wall.onBeforeRender = (renderer, scene, camera) => {
      // Some houses are drawn around their own origin.
      middle.copy(center).applyMatrix4(wall.matrixWorld)
      const e = camera.matrixWorld.elements
      part.visible = Math.hypot(e[12] - middle.x, e[14] - middle.z) < radius + trimRange
    }
    return wall
  }
  return stone
}

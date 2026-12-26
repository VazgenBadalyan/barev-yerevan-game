// Mushegh, a character who waits on the southern peak. Face, hair and jacket are
// drawn in code.
import * as T from 'three'
import { faceMesh, portraitVertex, eyes } from './talkingHead.js'
import { cameraTorso } from './photographer.js'
import { playerHair } from './playerHair.js'
import { chance } from './aragatsGround.js'

const { abs, sin, cos, exp, max, PI } = Math
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b)
const bell = (x, m, w) => exp(-(((x - m) / w) ** 2))

// Millimetres from the tip of the nose. Where short dark hair grows, 0 to 1.
export function hairline(x, y, z) {
  const u = abs(x)
  // Brushed to one side: the front edge is a little lower on his left.
  const front = smooth(-4, 5, y - 90 - x * 0.05 + 0.0022 * u * u + 2.2 * sin(x * 0.31))
  const low = z > -108 ? 17 : z > -150 ? 42 - 10 * smooth(-128, -150, -z) : -46
  const side = smooth(-4, 4, -z - 84 - 0.12 * max(0, 50 - y)) * smooth(-5, 5, y - low)
  return max(front, side)
}

const skin = `
  float x=neutral.x, y=neutral.y, z=neutral.z, u=abs(x);
  float near_=1.-smoothstep(.9,3.,length(vViewPosition));
  float n1=fract(sin(dot(floor(neutral.xy*1.9+neutral.z*.8),vec2(16.4,44.7)))*8145.9);
  float n2=fract(sin(dot(floor(vec2(x*1.1,y*.5)+neutral.z*.4),vec2(61.3,27.1)))*4375.5);
  float frontal=smoothstep(-75.,-42.,z);
  vec3 tone=vec3(.565,.318,.205);
  // Blood in the cheeks, the nose and the ears.
  tone*=1.+vec3(.07,-.05,-.06)*exp(-pow((u-38.)/17.,2.)-pow((y-3.)/17.,2.))*frontal;
  tone*=1.+vec3(.06,-.05,-.05)*exp(-pow(u/11.,2.)-pow((y-1.)/12.,2.));
  tone*=mix(vec3(1.),vec3(1.06,.82,.78),smoothstep(67.,79.,u)*smoothstep(-153.,-120.,z)*(1.-smoothstep(-94.,-72.,z)));
  tone*=1.+.05*smoothstep(52.,72.,y)*frontal;
  // A close shave that still leaves a shadow.
  float beard=(1.-smoothstep(-22.,-8.,y+.004*u*u-.25*max(0.,-z-55.)))*smoothstep(-118.,-80.,z)*smoothstep(-92.,-70.,y);
  beard=max(beard,smoothstep(12.,17.,-y)*(1.-smoothstep(26.,30.,-y))*(1.-smoothstep(20.,29.,u)));
  beard*=1.-.75*(1.-smoothstep(5.,12.,abs(y+45.)))*(1.-smoothstep(9.,17.,abs(u-11.)));
  tone=mix(tone,tone*vec3(.5,.54,.61),beard*(.82+.36*(n1-.5)*near_));
  // Folds from the nose to the mouth, and one between the brows.
  float fold=abs(u-(19.+.55*(-y-6.)))*.8;
  tone*=1.-.17*(1.-smoothstep(.4,4.4,fold))*smoothstep(4.,12.,-y)*(1.-smoothstep(27.,38.,-y))*frontal;
  tone*=1.-.09*(1.-smoothstep(.4,2.,abs(u-5.)))*smoothstep(38.,43.,y)*(1.-smoothstep(52.,60.,y));
  for(int i=0;i<3;i++){float l=63.+float(i)*8.+.0016*u*u;tone*=1.-.045*(1.-smoothstep(.3,1.5,abs(y-l)))*(1.-smoothstep(28.,46.,u));}
  // Deep eyes under a strong, straight brow.
  float socket=exp(-pow((u-29.)/17.,2.)-pow((y-33.)/9.,2.));
  tone*=1.-.3*socket;
  tone*=1.-.12*exp(-pow((u-30.)/13.,2.)-pow((y-19.)/4.,2.));
  float ux=(u-30.25)/13.75, curve=sqrt(max(0.,1.-ux*ux));
  float ridge=30.2+4.4*curve+1.1*ux;
  tone*=1.-.72*(1.-smoothstep(.7,2.1,abs(y-ridge)))*(1.-smoothstep(12.,15.,abs(u-30.25)))*smoothstep(-47.,-36.,z);
  tone*=1.-.3*(1.-smoothstep(.2,1.3,abs(y-(30.6+ux-4.2*curve))))*(1.-smoothstep(11.,14.6,abs(u-30.25)))*smoothstep(-50.,-34.,z);
  float t=(u-10.)/44.;
  float line=44.6+4.2*smoothstep(0.,.68,t)-6.5*smoothstep(.62,1.,t);
  float thick=mix(5.1,2.2,smoothstep(.45,1.,t))*smoothstep(-.06,.14,t);
  float hairs=.88+.12*sin((x*1.25+sign(x)*y*.9)*2.1+n2*2.);
  float brow=(1.-smoothstep(thick*.62,thick*1.12,abs(y-line)))*step(0.,t+.06)*(1.-smoothstep(.93,1.03,t))*smoothstep(-66.,-46.,z);
  tone=mix(tone,vec3(.03,.018,.013),brow*(.9*mix(.85,hairs,near_)));
  // Nostrils, lips and the line between them.
  tone*=1.-.62*(1.-smoothstep(1.6,4.4,length(vec2((u-9.)*.78,y+9.))))*smoothstep(-25.,-13.,z);
  float upper=(1.-smoothstep(.8,1.05,length(vec2(u/23.5,(y+30.8)/5.))));
  float lowerLip=(1.-smoothstep(.8,1.05,length(vec2(u/21.5,(y+36.4)/6.))));
  tone=mix(tone,vec3(.40,.165,.125),.5*upper+.42*lowerLip*(1.-upper));
  tone*=1.-.5*(1.-smoothstep(.2,1.4,abs(y+32.4+.003*u*u)))*(1.-smoothstep(19.,25.,u))*smoothstep(-40.,-22.,z);
  float mouth=(1.-smoothstep(-30.,-18.,z))*(1.-smoothstep(15.,23.,u))*(1.-smoothstep(2.,7.,abs(y+32.4)));
  tone*=1.-.85*mouth;
  tone*=1.-.13*exp(-pow((y+49.)/5.,2.)-pow(u/14.,2.));
  // Under the jaw and round the sides.
  tone*=1.-.34*(1.-smoothstep(-105.,-64.,y))*smoothstep(-182.,-84.,z);
  tone*=1.-.16*smoothstep(42.,78.,u)*frontal;
  tone=mix(tone,vec3(.022,.014,.011),smoothstep(.25,.75,vHairy));
  tone*=.975+.05*n1;
  totalEmissiveRadiance+=tone*.05;
  diffuseColor.rgb=tone;
`

function face(expression) {
  const geometry = faceMesh(5).clone(), p = geometry.attributes.position, hairy = new Float32Array(p.count)
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    hairy[i] = hairline(x, y, z)
    const u = abs(x), front = smooth(-80, -35, z), under = smooth(84, 112, -y)
    // A longer face: high forehead, straight nose, square jaw and a broad chin.
    const jaw = bell(y, -44, 25) * smooth(-120, -60, z)
    x *= 1 + 0.1 * jaw + 0.15 * under + 0.03 * bell(y, 8, 26)
    x += Math.sign(x) * 2.4 * bell(u, 15, 9) * bell(y, -62, 11) * front
    z += front * (2.2 * bell(u, 0, 13) * bell(y, -66, 10) - 2 * bell(u, 26, 13) * bell(y, -24, 17))
    // The bridge comes forward, the tip stays put.
    z += front * bell(u, 0, 8.5) * (4.6 * bell(y, 22, 15) + 1.2 * bell(y, 4, 9))
    x *= 1 + 0.07 * bell(u, 13, 8) * bell(y, -3, 9) * front
    // Bone above the eyes.
    z += front * 2.6 * bell(y, 45, 8) * smooth(6, 16, u) * (1 - smooth(44, 60, u))
    y -= 5 * smooth(20, 74, -y) * (1 - under)
    y += 4 * smooth(46, 92, y)
    // The neck reaches down inside the collar.
    const root = smooth(108, 132, -p.getY(i))
    y -= 26 * root
    x *= 1 + 0.12 * root
    p.setXYZ(i, x, y, z)
  }
  geometry.setAttribute('hairy', new T.BufferAttribute(hairy, 1))
  geometry.computeVertexNormals()
  const material = new T.MeshStandardMaterial({ roughness: 0.62 })
  material.customProgramCacheKey = () => 'mushegh-face'
  material.onBeforeCompile = (s) => {
    s.uniforms.pose = { value: expression }
    s.vertexShader = 'attribute vec3 muscles; attribute float hairy; uniform vec4 pose; varying vec3 neutral; varying float vHairy;\n' +
      s.vertexShader.replace('#include <begin_vertex>', portraitVertex + '\n vHairy=hairy;')
    s.fragmentShader = 'varying vec3 neutral; varying float vHairy;\n' + s.fragmentShader.replace('#include <map_fragment>', skin)
  }
  return new T.Mesh(geometry, material)
}

// Short dark hair: the skull again, a few millimetres larger where hair grows.
function crop(head) {
  const source = head.geometry, p = source.attributes.position, n = source.attributes.normal, h = source.attributes.hairy
  const kept = [], index = source.index.array, v = new Float32Array(p.count * 3)
  for (let i = 0; i < index.length; i += 3) if (max(h.getX(index[i]), h.getX(index[i + 1]), h.getX(index[i + 2])) > 0.06) kept.push(index[i], index[i + 1], index[i + 2])
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), m = h.getX(i)
    const top = smooth(58, 112, y), fringe = top * smooth(-78, -38, z)
    const lock = sin(x * 0.42 + z * 0.13 + 2 * sin(z * 0.06)) * 1.5 + sin(x * 0.9 - z * 0.21) * 0.8
    const d = m ** 0.7 * (0.9 + 2 * smooth(24, 62, y) + 7 * top + 3.5 * fringe + lock * top) - (1 - m) * 1.5
    v.set([x + n.getX(i) * d, y + n.getY(i) * d, z + n.getZ(i) * d + fringe * m * 2], i * 3)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(v, 3))
  g.setIndex(kept)
  g.computeVertexNormals()
  const material = new T.MeshStandardMaterial({ color: 0x1b1310, roughness: 0.6, side: T.DoubleSide })
  material.customProgramCacheKey = () => 'mushegh-hair'
  material.onBeforeCompile = (s) => {
    s.vertexShader = 'varying vec3 vRoot;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRoot=position;')
    s.fragmentShader = 'varying vec3 vRoot;\n' + s.fragmentShader.replace('#include <map_fragment>', `
      float bend=vRoot.x*1.5+vRoot.z*.35+3.*sin(vRoot.z*.045+vRoot.y*.03);
      float strand=.5+.5*sin(bend*1.7)*sin(bend*.61+vRoot.z*.05);
      diffuseColor.rgb*=.55+.95*strand;`)
  }
  return new T.Mesh(g, material)
}

// A dark knitted jacket with the zip half open over a white shirt, jeans and boots.
function clothes(rig, body) {
  const material = body.material, before = material.onBeforeCompile
  material.customProgramCacheKey = () => 'mushegh-jacket'
  material.onBeforeCompile = function (s, renderer) {
    before.call(this, s, renderer)
    s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      if(rest.y<.63){
        float y=rest.y,u=abs(rest.x);
        float armZone=smoothstep(.195,.242,u);
        float hands=smoothstep(.228,.242,u)*(1.-smoothstep(-.04,-.027,y))*step(-.4,y);
        float top=max(smoothstep(-.056,-.044,y),smoothstep(.228,.242,u)*step(-.4,y));
        float close=1.-smoothstep(1.4,4.,length(vViewPosition));
        float folds=clamp(.6+.62*sqrt(max(0.,dot(natural,vec3(.3,.55,.15)))),.62,1.15);
        folds*=1.+.07*sin(47.*rest.x+32.*rest.z+5.*sin(y*21.))-.1*pow(.5+.5*sin(79.*rest.x+2.*sin(y*33.)+rest.z*23.),5.);
        float knit=1.+close*.16*sin(y*1500.)*sin(rest.x*1300.+rest.z*900.);
        vec3 jacket=vec3(.026,.026,.031)*knit;
        vec3 jeans=vec3(.036,.052,.088)*(1.+close*.12*sin((rest.x+rest.z+y)*1500.));
        vec3 cloth=mix(jeans,jacket,top)*folds;
        float gap=clamp(.29*(y-.2),0.,.083);
        float front=smoothstep(-.02,.05,rest.z+.12*smoothstep(.5,.61,y));
        float open_=smoothstep(-.003,.003,gap-u)*front;
        vec3 shirt=vec3(.79,.79,.8)*clamp(folds*1.12,.74,1.05);
        shirt*=1.-.4*smoothstep(-.02,.0,u-gap+.006);
        float neck=smoothstep(.563,.569,y-.5*u*u*4.);
        shirt=mix(shirt*(1.-.16*smoothstep(.552,.556,y-2.*u*u)),vec3(.50,.275,.175)*(.8+.2*smoothstep(.62,.57,y)),neck);
        cloth=mix(cloth,shirt,open_);
        // The zip runs down both edges, then closes.
        float zip=(1.-smoothstep(.0014,.0034,abs(u-gap)))*front*smoothstep(-.05,-.04,y)*(1.-smoothstep(.56,.6,y));
        cloth=mix(cloth,vec3(.17,.17,.18)*(.7+.5*step(.5,fract(y*190.))),zip*.8);
        float belt=smoothstep(-.075,-.07,y)*(1.-smoothstep(-.058,-.052,y))*(1.-armZone);
        cloth=mix(cloth,vec3(.03,.018,.011),belt);
        vec3 boots=vec3(.10,.058,.032)*folds;
        cloth=mix(boots,cloth,smoothstep(-.835,-.815,y));
        vec3 hand=vec3(.50,.275,.175)*clamp(folds,.8,1.08);
        diffuseColor.rgb=mix(cloth,hand,hands);
      }`)
  }
  material.needsUpdate = true
  // A stand-up collar, open at the throat.
  const v = [], ix = [], rows = 5, turns = 40
  for (let i = 0; i <= turns; i++) {
    const a = 1.3 + (i / turns) * (2 * PI - 2.6), gape = 1 - smooth(0, 0.16, Math.min(i, turns - i) / turns)
    for (let j = 0; j <= rows; j++) {
      const t = j / rows, r = 0.098 - 0.013 * t + 0.016 * gape * t
      v.push(sin(a) * r * 1.04, 0.175 + 0.088 * t - 0.018 * gape + 0.012 * (1 - cos(a)) / 2, -0.008 + cos(a) * r * (0.96 - 0.1 * t))
      if (i && j) {
        const k = i * (rows + 1) + j
        ix.push(k - rows - 2, k - 1, k, k - rows - 2, k, k - rows - 1)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  g.setIndex(ix)
  g.computeVertexNormals()
  const collar = new T.Mesh(g, new T.MeshStandardMaterial({ color: 0x2c2c31, roughness: 0.95, side: T.DoubleSide }))
  collar.castShadow = true
  rig.bones.Chest.add(collar)
}

// Turns one of the scanned figures into Mushegh, once that figure has arrived.
export function mushegh(rig, whenHere) {
  rig.group.name = 'Mushegh'
  const body = rig.group.getObjectByProperty('isSkinnedMesh', true)
  clothes(rig, body)
  const head = new T.Group()
  head.scale.set(0.00108, 0.00104, 0.00101)
  head.position.set(0, 0.114, 0.095)
  const skull = face(rig.expression)
  const hair = crop(skull)
  skull.receiveShadow = true
  skull.castShadow = true
  head.add(skull, hair)
  eyes(head, rig.expression, 5, 20)
  whenHere(() => {
    body.geometry = cameraTorso(body.geometry)
    rig.bones.Head.add(head)
    // Loose tufts over the crown, combed with the same brush as the player's.
    const tufts = hair.geometry.clone().scale(...head.scale.toArray()).translate(0, 0.114 + 0.657, 0.095 - 0.013)
    let seed = 0
    const strands = playerHair(rig.bones.Head, tufts, (a = 0, b = 1) => a + chance(seed++, 331) * (b - a))
    strands.material.color.set(0x9a8a86)
    tufts.dispose()
  })
  return head
}

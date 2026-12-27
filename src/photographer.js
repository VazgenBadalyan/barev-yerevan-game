import * as T from 'three'
import { faceMesh, portraitVertex, eyes } from './talkingHead.js'

// Fit the supplied portrait to a separate bald head. Coordinates on the
// articulated mesh are millimetres from the nose. The subject turns slightly
// in the photograph, so the visible cheeks cover unequal widths.
const artistSurface = `
  float x=neutral.x, y=neutral.y, z=neutral.z;
  float u=abs(x);
  float cheek=smoothstep(24.,68.,u);
  float jaw=1.-smoothstep(-67.,-18.,y);
  float temple=smoothstep(2.,35.,y);

  float centre=359.+4.*smoothstep(-6.,31.,y)+10.*jaw;
  float px=centre+x*(1.78-.288*cheek)+cheek*15.-3.*smoothstep(-10.,3.,y)*(1.-smoothstep(3.,24.,y));
  float py=y>30.4 ? 209.-(y-30.4)*1.69 :
    y>-10. ? mix(209.,271.,(30.4-y)/40.4) :
    y>-32.3 ? mix(271.,313.,(-y-10.)/22.3) :
    mix(313.,403.,(-y-32.3)/40.);
  py-=x*(.159-.052*jaw);
  // Keep the curtain, the backlit crown and the photographed ears out of
  // the texture footprint, even when the jaw moves or the head is in profile.
  vec2 uv=vec2(clamp(px,278.,481.),640.-clamp(py,125.,405.))/640.;
  vec3 photo=texture2D(artistPortrait,uv).rgb;
  float coverage=smoothstep(-79.,-54.,z)*(1.-smoothstep(46.-jaw*8.,72.-jaw*8.,u));
  coverage*=smoothstep(-80.,-63.,y)*(1.-smoothstep(53.,82.,y));
  float noise=fract(sin(dot(floor(neutral.xy*1.37+neutral.z*.76),vec2(17.33,41.28)))*8325.6);
  float scaleNoise=mix(.5,noise,1.-smoothstep(.85,2.6,length(vViewPosition)));
  float edge=-36.+.0056*u*u+13.*smoothstep(50.,85.,-z);
  float stubble=(1.-smoothstep(edge-9.,edge+5.,y+scaleNoise*10.-4.))*smoothstep(-121.,-73.,z);
  stubble*=smoothstep(-90.,-64.,y)*smoothstep(15.,38.,u+max(0.,-y-33.));
  float crop=smoothstep(63.,152.,-z)*smoothstep(-49.,-7.,y)*(1.-smoothstep(12.,103.,y));
  vec3 base=vec3(.595,.312,.181);
  vec3 skin=base*(1.-crop*(.086+scaleNoise*.145));
  skin=mix(skin,vec3(.097,.055,.032)*(.27+scaleNoise*1.16),stubble*.86);
  // Soft sheen rolls around the bald crown and into a close temple fade.
  float crown=smoothstep(36.,97.,y);
  skin*=1.-.14*crown-.12*crop+.055*sin(y*.081+x*.031)*crown;
  float templeFade=(1.-smoothstep(52.,77.,y))*smoothstep(57.,92.,-z)*smoothstep(26.,54.,y)*(1.-smoothstep(97.,168.,-z));
  skin*=1.-templeFade*(.12+scaleNoise*.16);
  float ear=smoothstep(67.,79.,u)*smoothstep(-153.,-118.,z)*(1.-smoothstep(-94.,-68.,z));
  skin=mix(skin,base*vec3(1.07,.79,.76),ear);
  // Lift the shadowed temple and suppress the baked window light. The
  // actual sun and the soft sky light still shade the whole face in 3D.
  vec3 pigment=photo*mix(.63,1.8,smoothstep(-36.,38.,x));
  // The portrait was taken beside a bright window. Remove the blue
  // reflection below the left eye before adding outdoor lighting.
  float rimLight=(1.-smoothstep(-46.,-11.,x))*smoothstep(-7.,7.,y)*(1.-smoothstep(12.,25.,y));
  pigment=mix(pigment,base,rimLight*.68);
  pigment=mix(pigment,base,.032+.081*temple);
  float brow=1.-smoothstep(2.6,6.1,abs(y-46.+.012*(u-32.)*(u-32.)));
  brow*=smoothstep(9.,19.,u)*(1.-smoothstep(37.,56.,u));
  pigment*=1.-brow*(.45+.24*scaleNoise);
  float moustache=smoothstep(12.,25.,-y)*(1.-smoothstep(25.,33.,-y))*(1.-smoothstep(17.,31.,u));
  pigment*=1.-moustache*(.31+.31*scaleNoise);
  float socket=1.-smoothstep(.63,1.27,length(vec2((u-30.25)/15.,(y-30.25)/7.9)));
  pigment=mix(pigment,base*vec3(.46,.39,.32),socket);
  vec3 tone=mix(skin,pigment,coverage);
  float under=1.-smoothstep(-103.,-55.,y);
  tone*=1.-under*.44;
  tone*=1.-.24*stubble*(1.-scaleNoise);
  float jawHair=stubble*smoothstep(-94.,-75.,z);
  tone=mix(tone,skin,(1.-.96*coverage)*jawHair);
  tone*=1.-.078*jawHair;
  tone*=1.-.1*exp(-abs(y-58.)*.17)*smoothstep(40.,58.,u);
  tone*=1.-.25*exp(-abs(y+85.)*.08);
  tone*=1.-.15*under*clamp(1.-u/45.,0.,1.);
  float grain=sin(y*.52+.042*x+sin(x*.072))*.02+.012*sin(y*.151-x*.11);
  tone*=1.+grain*smoothstep(54.,69.,y)*(1.-smoothstep(70.,86.,y));
  tone*=1.-.11*smoothstep(65.,89.,-z)*smoothstep(58.,72.,u);
  // Diffuse bounce from the pavement under the brow and cheeks.
  totalEmissiveRadiance+=tone*(.103+.043*temple);
  float mouth=(1.-smoothstep(-30.,-17.,z))*(1.-smoothstep(15.,24.,u))*(1.-smoothstep(2.,7.,abs(y+32.4)));
  tone*=1.-.86*mouth*smoothstep(-47.,-28.,z);
  float crease=abs(y-30.2-(u-30.25)*.08);
  float lid=4.16*sqrt(max(0.,1.-pow(abs((u-30.25)/13.6),2.)));
  tone*=1.-.5*(1.-smoothstep(.15,1.28,abs(crease-lid)))*(1.-smoothstep(11.,15.,abs(u-30.25)))*smoothstep(-46.,-31.,z);
  diffuseColor.rgb=tone*(.962+.076*scaleNoise);
  float fuzz=jawHair*(1.-smoothstep(.52,1.36,length(vViewPosition)));
  diffuseColor.rgb*=1.+fuzz*(noise-.5)*.63;
  diffuseColor.rgb+=.018*vec3(.97,.63,.42)*crown;
`

const SKIN = 0, HEAD = [4, 5, 6]
// Somebody with a head of their own loses the one of the figure: its hair, eyes and mouth, the
// neck and the skin under an open collar. Clothes, hands and shoes stay as they are.
export function cameraTorso(source) {
  const geometry = source.clone()
  const { position: p, _zone: zone } = geometry.attributes
  const faces = [], index = source.index.array
  // A figure that does not say what is skin and what is cloth is cut at the neck.
  const goes = (c) => zone
    ? HEAD.includes(zone.getX(c)) || (zone.getX(c) === SKIN && p.getY(c) > 0.3)
    : p.getY(c) > 0.606
  for (let i = 0; i < index.length; i += 3) {
    const t = [index[i], index[i + 1], index[i + 2]]
    if (!t.some(goes)) faces.push(...t)
  }
  geometry.setIndex(faces)
  return geometry
}
// The neck of a portrait head is a short tube. It goes on down into the collar and gets
// wider there, most of all to the front, where the collar is open. In millimetres.
export function longNeck(geometry) {
  const p = geometry.attributes.position
  for (let i = 0; i < p.count; i++) {
    const down = T.MathUtils.clamp((-p.getY(i) - 100) / 38, 0, 1)
    if (!down) continue
    const flare = down ** 1.4, z = p.getZ(i)
    p.setXYZ(i, p.getX(i) * (1 + flare), p.getY(i) - 110 * down, z + 72 * flare * T.MathUtils.smoothstep(z, -168, -106))
  }
  return geometry
}
// Clothes in given colours, and hands in the colour of the portrait.
const garments = { top: 1, bottom: 2, shoes: 3, shirt: 6 }
export function wear(body, colours, skin, name) {
  const { material } = body, before = material.onBeforeCompile, dyes = material.userData.dyes?.value
  if (dyes) for (const [part, i] of Object.entries(garments)) if (colours[part] !== undefined) dyes[i].set(colours[part])
  material.customProgramCacheKey = () => name
  material.onBeforeCompile = function (s, renderer) {
    before.call(this, s, renderer)
    s.uniforms.portraitSkin = { value: new T.Vector3(...skin) }
    s.fragmentShader = 'uniform vec3 portraitSkin;\n' + s.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      if (sort < .5) before = portraitSkin * clamp(.45 + 1.5 * dot(before, vec3(.3, .59, .11)), .62, 1.16);`)
  }
  material.needsUpdate = true
}


export function coarsePortrait(index) {
  const outer = []
  for (let i = 0; i < index.length; i += 24) {
    const a = index[i],
      b = index[i + 6],
      c = index[i + 12],
      d = index[i + 18]
    outer.push(a, b, c, a, c, d)
  }
  return outer
}

// On a phone his figure can come later than his portrait. There is nothing to cut before that.
export function fitPhotographer(rig, url, whenHere = (use) => use()) {
  const body = rig.group.getObjectByProperty('isSkinnedMesh', true)
  rig.group.name = 'Pavel'
  linen(rig, body)
  if (!url) return
  const portrait = new T.TextureLoader().load(url, () => {
    const material = new T.MeshStandardMaterial({ roughness: 0.535 })
    material.customProgramCacheKey = () => 'photographer-profile'
    material.onBeforeCompile = (s) => {
      s.uniforms.artistPortrait = { value: portrait }
      s.uniforms.pose = { value: rig.expression }
      s.vertexShader =
        'attribute vec3 muscles; uniform vec4 pose; varying vec3 neutral;\n' +
        s.vertexShader.replace('#include <begin_vertex>', portraitVertex)
      s.fragmentShader =
        'uniform sampler2D artistPortrait; varying vec3 neutral;\n' +
        s.fragmentShader.replace('#include <map_fragment>', artistSurface)
    }
    const head = new T.Group()
    head.name = 'Pavel · Northern Avenue'
    head.scale.set(0.0012, 0.001086, 0.001016)
    head.position.set(0, 0.114, 0.095)
    const close = faceMesh(5).clone()
    const pos = close.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i),
        x = pos.getX(i),
        z = pos.getZ(i)
      const lower = T.MathUtils.smoothstep(-y, 7, 49) * (1 - T.MathUtils.smoothstep(-y, 68, 88))
      const neck = T.MathUtils.smoothstep(-y, 73, 109)
      const tip = T.MathUtils.smoothstep(z, -15, 0)
      pos.setXYZ(
        i,
        x * (1 + lower * 0.09 + neck * 0.13),
        y - lower * 3,
        z - 4.3 * tip - 2.5 * lower + 7 * neck,
      )
    }
    longNeck(close)
    // The source has four subdivided quads per original face. Recover
    // each parent quad for gameplay. Both levels share the vertex buffers.
    const street = new T.BufferGeometry()
    for (const [key, attr] of Object.entries(close.attributes)) street.setAttribute(key, attr)
    street.setIndex(coarsePortrait(close.index.array))
    const lod = new T.LOD()
    for (const [geo, distance] of [
      [close, 0],
      [street, 2.65],
    ]) {
      const face = new T.Mesh(geo, material)
      face.receiveShadow = true
      lod.addLevel(face, distance, 0.12)
    }
    head.add(lod)
    eyes(head, rig.expression, 5, 18)
    // Never expose the cut neck before the optional texture is ready.
    whenHere(() => (body.geometry = cameraTorso(body.geometry)))
    rig.bones.Head.add(head)
  })
  portrait.colorSpace = T.SRGBColorSpace
}

// White linen with an open collar, on every build, also where the portrait is missing.
function linen(rig, body) {
  wear(body, { top: 0xfffaf0, bottom: 0xf0e6d2, shoes: 0x5a3a26, shirt: 0xfffaf0 }, [0.52, 0.272, 0.158], 'pavel-linen')
  const cloth = detailBatch(rig.bones.Chest, 'Pavel · chain and glasses')
  // Coordinates are relative to the chest joint. The chain lies on the skin.
  for (const k of [-1, 1])
    cloth.tube(
      [
        [k * 0.055, 0.222, 0.062],
        [k * 0.043, 0.19, 0.082],
        [k * 0.021, 0.157, 0.088],
        [0, 0.143, 0.091],
      ],
      0.00165,
      0xd3ac63,
    )
  for (const [x, y, z] of [
    [0.006, 0.068, 0.168],
    [0.016, 0, 0.179],
  ]) {
    cloth.ellipsoid(x, y, z, 0.025, 0.033, 0.007, 0x171316)
    cloth.ellipsoid(x, y, z + 0.003, 0.022, 0.028, 0.006, 0x443731)
    cloth.ellipsoid(x - 0.009, y + 0.009, z + 0.009, 0.004, 0.011, 0.001, 0x7b7472)
  }
  cloth.tube(
    [
      [-0.014, 0.09, 0.141],
      [-0.014, 0.097, 0.17],
      [0.004, 0.092, 0.172],
      [0.014, -0.01, 0.18],
    ],
    0.0033,
    0x19161a,
  )
  cloth.finish()
  const watch = detailBatch(rig.bones.LowerArm_L, 'Pavel · watch')
  // Over the end of the sleeve.
  const at = [0.038, -0.27, 0.044], wide = 0.041, deep = 0.053, band = []
  for (let i = 0; i <= 18; i++) band.push([at[0] + wide * Math.cos((i * Math.PI) / 9), at[1], at[2] + deep * Math.sin((i * Math.PI) / 9)])
  watch.tube(band, 0.0065, 0x493129)
  const x = at[0] + wide
  watch.ellipsoid(x, at[1], at[2], 0.009, 0.023, 0.023, 0xd4ab61)
  watch.ellipsoid(x + 0.006, at[1], at[2], 0.005, 0.019, 0.019, 0xfff2d8)
  watch.tube(
    [
      [x + 0.0115, at[1] + 0.012, at[2]],
      [x + 0.0115, at[1], at[2]],
      [x + 0.011, at[1] - 0.005, at[2] + 0.012],
    ],
    0.0014,
    0x4b4032,
  )
  watch.finish()
}
// One batch per moving joint. No additional image downloads or rig updates.
function detailBatch(parent, name) {
  const positions = [],
    colors = [],
    c = new T.Color()
  function triangle(a, b, d, color) {
    positions.push(...a, ...b, ...d)
    c.set(color)
    for (let j = 0; j < 3; j++) colors.push(c.r, c.g, c.b)
  }
  function append(g, color) {
    const { array: v } = g.attributes.position,
      ix = g.index.array
    c.set(color)
    for (const n of ix) {
      positions.push(v[3 * n], v[3 * n + 1], v[3 * n + 2])
      colors.push(c.r, c.g, c.b)
    }
    g.dispose()
  }
  return {
    triangle,
    ellipsoid(x, y, z, w, h, d, color) {
      append(new T.SphereGeometry(1, 12, 8).scale(w, h, d).translate(x, y, z), color)
    },
    tube(points, radius, color) {
      const path = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)))
      append(new T.TubeGeometry(path, points.length * 2, radius, 6), color)
    },
    finish() {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
      g.computeVertexNormals()
      const part = new T.Mesh(
        g,
        new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.72 }),
      )
      part.name = name
      part.receiveShadow = true
      parent.add(part)
    },
  }
}

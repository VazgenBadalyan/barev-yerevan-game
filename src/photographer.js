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

// Only the photographer loses the old head. The shared scan and the skin
// weights around the shoulders and wrists stay intact for every other actor.
export function cameraTorso(source) {
  const geometry = source.clone()
  const p = geometry.attributes.position
  const faces = []
  const index = source.index.array
  const collar = (i) => p.getY(i) - 0.606 - 0.021 * T.MathUtils.smoothstep(-p.getZ(i), 0.03, 0.11)
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i],
      b = index[i + 1],
      c = index[i + 2]
    if (Math.min(collar(a), collar(b), collar(c)) < 0) faces.push(a, b, c)
  }
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i)
    if (y <= 0.565) continue
    const taper = T.MathUtils.smoothstep(y, 0.565, 0.634)
    p.setXYZ(
      i,
      p.getX(i) * (1 - 0.85 * taper),
      Math.min(y, 0.612),
      -0.021 + (p.getZ(i) + 0.021) * (1 - 0.8 * taper),
    )
  }
  geometry.setIndex(faces)
  return geometry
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

// Keep the scan's folds, hands and shoes. Use the same shirt on the
// contributor build where the portrait is optional.
function linen(rig, body) {
  const shirt = body.material
  const original = shirt.onBeforeCompile
  shirt.customProgramCacheKey = () => 'pavel-linen'
  shirt.onBeforeCompile = function (s, renderer) {
    original.call(this, s, renderer)
    s.fragmentShader = s.fragmentShader.replace(
      '#include <color_fragment>',
      `
      #include <color_fragment>
      if(rest.y<.624 && rest.y>-.856){
        float y=rest.y, u=abs(rest.x);
        float armZone=smoothstep(.195,.242,u);
        float hands=armZone*(1.-smoothstep(-.04,-.027,y));
        float top=max(smoothstep(-.056,-.044,y),armZone);
        float grainFade=1.-smoothstep(1.6,4.0,length(vViewPosition));
        float weave=1.+grainFade*.024*(sin(y*1040.)+sin(rest.x*1120.+rest.z*683.));
        float shade=mix(.66+.57*sqrt(max(0.,natural.r)),.63+min(.48,6.1*natural.b),top);
        float side=sin(47.*rest.x+32.*rest.z+5.*sin(y*21.));
        float crease=1.+.06*side-.124*pow(.5+.5*sin(79.*rest.x+2.*sin(y*33.)+rest.z*23.),5.);
        vec3 fabric=mix(vec3(.77,.714,.599),vec3(.997,.973,.884),top);
        fabric*=clamp(shade,.72,1.08)*crease*weave;
        if(y>.01 && rest.z>.048) {
          float seam=abs(u-.012);
          fabric*=1.-.24*(1.-smoothstep(.0006,.0022,seam));
          float pocket=max(abs(rest.x-.1)-.057,abs(y-.371)-.061);
          fabric*=1.-.19*(1.-smoothstep(.0007,.0026,abs(pocket)));
          if(pocket<0.)fabric*=1.044;
        }
        // The cut collar tapers into the neck in local mesh space.
        // A flat depth cutoff here leaves a white band across the throat.
        float gap=clamp(.51*(y-.425),0.,.077);
        float opening=smoothstep(.42,.43,y)*smoothstep(-.004,.004,gap-u);
        opening*=smoothstep(-.06,.032,rest.z+.095*smoothstep(.53,.607,y));
        float shadow=.84+.18*smoothstep(.43,.56,y)-.18*smoothstep(.55,.635,y);
        float skinNoise=fract(sin(dot(floor(rest.xy*872.),vec2(81.1,37.6)))*1811.7);
        fabric=mix(fabric,vec3(.49,.242,.137)*shadow*(.94+.12*skinNoise),opening);
        diffuseColor.rgb=mix(fabric,diffuseColor.rgb,max(hands,1.-smoothstep(-.856,-.82,y)));
      }
    `,
    )
  }
  shirt.needsUpdate = true
  const cloth = detailBatch(rig.bones.Chest, 'Pavel · linen collar, chain and glasses')
  const warm = 0xfff8e9
  // Each side folds back from the neck, with the collar points resting
  // on the shirt front. Coordinates are relative to the chest joint.
  for (const k of [-1, 1]) {
    const a = [k * 0.014, 0.087, 0.152],
      b = [k * 0.085, 0.131, 0.149],
      c = [k * 0.069, 0.263, 0.087],
      d = [k * 0.145, 0.155, 0.136],
      e = [k * 0.099, 0.243, 0.006],
      f = [k * 0.086, 0.19, 0.137]
    cloth.triangle(a, b, c, 0xe0d8c6)
    cloth.triangle(d, c, f, warm)
    cloth.triangle(c, b, f, 0xfffaec)
    cloth.triangle(f, b, d, 0xf7efe1)
    cloth.triangle(d, e, c, 0xf4ebdf)
    cloth.tube(
      [
        [k * 0.064, 0.224, 0.085],
        [k * 0.052, 0.188, 0.114],
        [k * 0.03, 0.132, 0.139],
        [0.003, 0.055, 0.153],
      ],
      0.00165,
      0xd3ac63,
    )
  }
  for (const y of [-0.24, -0.152, -0.064, 0.024])
    cloth.ellipsoid(0, y, 0.17 - 0.044 * (y + 0.22), 0.006, 0.006, 0.003, warm)
  for (const [x, y, z] of [
    [0.006, 0.018, 0.173],
    [0.016, -0.05, 0.186],
  ]) {
    cloth.ellipsoid(x, y, z, 0.025, 0.033, 0.007, 0x171316)
    cloth.ellipsoid(x, y, z + 0.003, 0.022, 0.028, 0.006, 0x443731)
    cloth.ellipsoid(x - 0.009, y + 0.009, z + 0.009, 0.004, 0.011, 0.001, 0x7b7472)
  }
  cloth.tube(
    [
      [-0.014, 0.04, 0.146],
      [-0.014, 0.047, 0.175],
      [0.004, 0.042, 0.177],
      [0.014, -0.06, 0.185],
    ],
    0.0033,
    0x19161a,
  )
  cloth.finish()
  const watch = detailBatch(rig.bones.LowerArm_L, 'Pavel · watch')
  watch.ellipsoid(0.025, -0.247, 0.046, 0.045, 0.04, 0.049, 0xe9ded0)
  const band = []
  for (let i = 0; i <= 18; i++)
    band.push([
      0.026 + 0.048 * Math.cos((i * Math.PI) / 9),
      -0.25,
      0.045 + 0.054 * Math.sin((i * Math.PI) / 9),
    ])
  watch.tube(band, 0.009, 0x493129)
  watch.ellipsoid(0.072, -0.249, 0.065, 0.009, 0.024, 0.023, 0xd4ab61)
  watch.ellipsoid(0.079, -0.249, 0.066, 0.004, 0.019, 0.019, 0xfff2d8)
  watch.tube(
    [
      [0.083, -0.237, 0.066],
      [0.083, -0.249, 0.066],
      [0.083, -0.254, 0.079],
    ],
    0.0016,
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

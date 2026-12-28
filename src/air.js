import * as T from 'three'

// The air over the city: colours of the sky, the haze in front of far things,
// the light that comes from the whole sky, and the wide shadows of the houses.
// Every material shares the numbers below, so the haze always has the colour of
// the sky behind it and nobody sees where the city ends.
//
// Plain objects, not Vector3: three.js copies those for each material.
const triple = (x = 0, y = 0, z = 0) => ({ x, y, z })
export const air = {
  sun: triple(0, 1, 0), // direction towards the sun, by night towards the moon
  haze: triple(), // at the horizon, sRGB
  glow: triple(), // how much brighter the haze is below the sun
}
// Density of the haze. Half of a house has gone after 1.5 km, nearly all after 3.
export const clearAir = 0.00055
const zenith = triple(),
  middle = triple(),
  disc = triple(),
  mood = triple(), // stars, brightness of the clouds, how many clouds
  drift = { value: 0 }

// Colours measured in openly licensed photos of Yerevan, by day and in the evening.
const rgb = (hex) => [(hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255]
const hours = {
  morning: { zenith: 0x3f79be, middle: 0x8fb8dc, haze: 0xd6d6d2, glow: [0.2, 0.11, 0.0], disc: [0.5, 0.4, 0.26], mood: [0, 1, 0.42] },
  noon: { zenith: 0x2a69bd, middle: 0x7badde, haze: 0xccd5da, glow: [0.1, 0.07, 0.03], disc: [0.4, 0.38, 0.33], mood: [0, 1, 0.34] },
  afternoon: { zenith: 0x3270be, middle: 0x86b4dd, haze: 0xd2d6d5, glow: [0.17, 0.11, 0.03], disc: [0.46, 0.4, 0.28], mood: [0, 1, 0.4] },
  golden: { zenith: 0x3a6cac, middle: 0x9bb0c8, haze: 0xe0c6a6, glow: [0.34, 0.15, -0.08], disc: [0.52, 0.36, 0.16], mood: [0, 0.99, 0.44] },
  low: { zenith: 0x35639f, middle: 0x8ba6c2, haze: 0xd0c0ac, glow: [0.36, 0.16, -0.1], disc: [0.5, 0.33, 0.13], mood: [0, 0.98, 0.5] },
  sunset: { zenith: 0x263f73, middle: 0x716f8f, haze: 0x98808b, glow: [0.72, 0.24, -0.22], disc: [0.42, 0.2, 0.05], mood: [0, 0.72, 0.52] },
  dusk: { zenith: 0x111d40, middle: 0x2e3a60, haze: 0x494a63, glow: [0.7, 0.22, -0.08], disc: [0.1, 0.04, 0.02], mood: [0.45, 0.24, 0.45] },
  night: { zenith: 0x060b1a, middle: 0x101a33, haze: 0x26304a, glow: [0.12, 0.1, 0.06], disc: [0.12, 0.13, 0.15], mood: [1, 0.12, 0.34] },
  winter: { zenith: 0x5f86b2, middle: 0x9fb8d0, haze: 0xd6dde4, glow: [0.1, 0.07, 0.02], disc: [0.34, 0.31, 0.26], mood: [0, 0.98, 0.62] },
  winterNight: { zenith: 0x111a30, middle: 0x22304d, haze: 0x45557a, glow: [0.08, 0.06, 0.04], disc: [0.1, 0.11, 0.13], mood: [0.7, 0.2, 0.55] },
}
for (const h of Object.values(hours)) for (const key of ['zenith', 'middle', 'haze']) h[key] = rgb(h[key])
// What the evening passes through, from 0 (day) to 1 (night).
const evenings = [
  [0.16, hours.low],
  [0.42, hours.sunset],
  [0.68, hours.dusk],
  [1, hours.night],
]
const now = Object.fromEntries(Object.entries(hours.noon).map(([k, v]) => [k, [...v]]))
const towards = (target, share) => {
  if (share > 0) for (const key in now) for (let i = 0; i < 3; i++) now[key][i] += (target[key][i] - now[key][i]) * share
}
const smooth = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
// How golden the light is, from 0 to 1: after sunrise and before the evening.
export function goldenAt(minutes, evening = 0) {
  if (minutes === undefined) return 0
  const h = minutes / 60
  const dawn = smooth(5.1, 7.2, h) * (1 - smooth(8.1, 10.2, h)),
    dusk = smooth(15.9, 18.1, h) * (1 - smooth(19.3, 20.8, h))
  return Math.max(dawn, dusk) * (1 - smooth(0.3, 0.9, evening))
}
// Colours for one moment. All values from 0 to 1, "minutes" of the day if known.
export function skyAt({ morning, noon, evening, winter, minutes }) {
  const golden = goldenAt(minutes, evening)
  towards(hours.afternoon, 1)
  towards(hours.morning, morning)
  towards(hours.noon, noon)
  towards(hours.golden, golden)
  let from = 0
  for (const [until, look] of evenings) {
    if (evening > from) towards(look, smooth(from, until, evening))
    from = until
  }
  towards(hours.winter, winter * (1 - 0.5 * golden) * (1 - smooth(0.1, 0.45, evening)))
  towards(hours.winterNight, winter * smooth(0.6, 1, evening))
  return now
}
// Yerevan's sun travels from east to west across the southern sky and follows the
// clock of the game. In winter it stays low. x is east, z is south, y is up.
const latitude = (40.18 * Math.PI) / 180,
  tilt = (23.44 * Math.PI) / 180,
  lowest = 0.12 // it never quite reaches the horizon, or its shadows had no end
export function sunAt(minutes, winter = 0) {
  const lean = tilt * (1 - 2 * winter),
    turn = ((minutes / 60 - 12.33) * Math.PI) / 12
  const x = -Math.cos(lean) * Math.sin(turn),
    z = Math.sin(latitude) * Math.cos(lean) * Math.cos(turn) - Math.cos(latitude) * Math.sin(lean),
    height = Math.sin(latitude) * Math.sin(lean) + Math.cos(latitude) * Math.cos(lean) * Math.cos(turn)
  const y = Math.max(lowest, height),
    k = Math.sqrt((1 - y * y) / (x * x + z * z))
  return { x: x * k, y, z: z * k }
}
// Where the sun stands and how strong it is. It sinks in the west while it gets
// dark. When its light is gone, the moon takes over from the other side.
export function lightAt({ morning, noon, evening, winter, minutes }) {
  const set = smooth(0, 0.5, evening),
    moon = evening > 0.5
  let x = -76 + 166 * morning + 58 * noon,
    y = 87 - 17 * morning + 26 * noon,
    z = 53 - 31 * morning - 9 * noon
  if (minutes !== undefined) {
    ;({ x, y, z } = sunAt(minutes, winter))
    // The show on the square brings the evening at any hour.
    y -= Math.max(0, y - lowest) * set
  } else y *= 1 - 0.86 * set
  if (moon) [x, y, z] = [58, 88, 47]
  return { x, y, z, sun: moon ? 0 : 1 - smooth(0.2, 0.5, evening), low: smooth(0, 0.4, evening), golden: goldenAt(minutes, evening), moon: smooth(0.5, 0.85, evening) }
}

// ------------------------------------------------------------------- the sky

export const skyGLSL = `
  uniform vec3 airSun, airHaze, airGlow, skyZenith, skyMiddle, skyDisc, skyMood;
  uniform sampler2D skyClouds, skyPhoto;
  uniform float skyDrift;
  vec3 skyColor(vec3 d){
    float h=max(d.y,0.), s=max(dot(d,airSun),0.);
    float below=pow(max(dot(normalize(d.xz+vec2(1e-5)),normalize(airSun.xz+vec2(1e-5))),0.),5.)*(1.-.6*airSun.y);
    vec3 haze=airHaze*(1.+airGlow*below);
    // Pale far up, deep blue only overhead. Dust makes it paler below the sun.
    vec3 color=mix(mix(haze,skyMiddle,1.-exp(-h*4.8)),skyZenith,1.-exp(-h*h*1.9));
    color=mix(color,skyMiddle,.24*s*s*s*s);
    float round=s*s*s; round*=round;
    // Photographed clouds. The largest bank stands across from the sun, which shines in
    // clear blue. Close to the horizon the haze takes them, thin streaks pass above them.
    vec2 toward=normalize(airSun.xz+vec2(1e-5)), side=normalize(d.xz+vec2(1e-5));
    float turn=atan(toward.x*side.y-toward.y*side.x,dot(toward,side))/6.2831853;
    vec2 p=d.xz/(h+.34);
    vec2 at=p*.092+vec2(skyDrift,skyDrift*.4);
    float streaks=texture2D(skyClouds,at).r, ragged=texture2D(skyClouds,at*7.3).r-.5;
    float where=.83+turn+skyDrift*2., high=asin(min(h,1.))*.63661977;
    vec4 photo=textureLod(skyPhoto,vec2(where,high),0.);
    // The bank is thinner in its middle, or it would fill half of the sky.
    vec2 heart=vec2(fract(where)-.5,high-.42)*vec2(4.,2.4);
    photo.r-=.26*exp(-dot(heart,heart));
    float thick=clamp(photo.r+ragged*.30*(1.-abs(photo.r*2.-1.)),0.,1.);
    float cover=smoothstep(.62-skyMood.z,1.30-skyMood.z,thick);
    cover=max(cover,.55*smoothstep(1.-skyMood.z*.8,1.34-skyMood.z*.5,streaks))*smoothstep(.012,.13,h);
    // White where the sun gets through, grey blue below thick ones.
    vec3 white=mix(haze,vec3(1.),.80)*skyMood.y+skyDisc*.35*round;
    white*=mix(.80,1.03,smoothstep(.52,.95,photo.g))*(1.-.10*ragged*2.);
    color+=skyDisc*(.42*pow(s,48.)+.20*round);
    color=mix(color,white,cover*.90);
    return color;
  }
`
const eye = { value: null }
// The clouds of public/textures/clouds.jpg. A clear sky until they are here.
const photo = { value: null }
export const hangClouds = (texture) => (photo.value = texture)
export const skyUniforms = {
  airSun: { value: air.sun },
  airHaze: { value: air.haze },
  airGlow: { value: air.glow },
  skyZenith: { value: zenith },
  skyMiddle: { value: middle },
  skyDisc: { value: disc },
  skyMood: { value: mood },
  skyClouds: eye,
  skyPhoto: photo,
  skyDrift: drift,
}
// A triangle over the whole picture, as far away as possible. Drawn after the
// solid things, so only the pixels that show sky cost anything.
function dome(ground) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
  const m = new T.ShaderMaterial({
    name: 'Sky',
    uniforms: { ...skyUniforms },
    depthWrite: false,
    depthTest: !ground,
    toneMapped: false,
    fog: false,
    vertexShader: `varying vec3 way;
      void main(){
        // Read the opening angle from the camera, mirrors have a slanted one.
        vec3 v=vec3((position.x+projectionMatrix[2][0])/projectionMatrix[0][0],(position.y+projectionMatrix[2][1])/projectionMatrix[1][1],-1.);
        way=(vec4(v,0.)*viewMatrix).xyz;
        gl_Position=vec4(position.xy,1.,1.);
      }`,
    fragmentShader: `varying vec3 way;
      ${skyGLSL}
      float speck(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
      void main(){
        vec3 d=normalize(way);
        vec3 color=skyColor(d);
        ${
          ground
            ? `// What the lower half of the sky light comes from: streets and walls in the sun.
        color=pow(max(color,0.),vec3(2.2))*1.12;
        // The eye gets used to the blue of the sky. A lens sees shade far bluer.
        color=mix(color,vec3(dot(color,vec3(.25,.6,.15))),.66);
        vec3 street=vec3(.36,.31,.25)*(.10+.9*max(airSun.y,.12)*step(.001,1.-skyMood.x))*(1.-.86*skyMood.x);
        color=mix(color,street,smoothstep(.02,-.12,d.y));
        gl_FragColor=vec4(color,1.);`
            : `float s=dot(d,airSun);
        color+=skyDisc*(2.4*smoothstep(.99985,.99996,s)+1.5*pow(max(s,0.),1500.)+.5*pow(max(s,0.),160.));
        if(skyMood.x>0.&&d.y>.02){
          vec3 a=abs(d); vec2 q=a.y>max(a.x,a.z)?d.xz/a.y:a.x>a.z?vec2(d.z/a.x,d.y/a.x+3.):vec2(d.x/a.z,d.y/a.z+7.);
          vec2 cell=floor(q*90.); float luck=speck(cell);
          vec2 o=fract(q*90.)-.5-.6*(vec2(speck(cell+31.),speck(cell+77.))-.5);
          color+=skyMood.x*step(.985,luck)*(luck-.98)*36.*vec3(.8,.9,1.)*smoothstep(.16,.02,length(o))*smoothstep(.02,.3,d.y);
        }
        // A trace of grain, or the smooth colours show steps.
        color+=(speck(gl_FragCoord.xy)-.5)/255.;
        gl_FragColor=sRGBTransferEOTF(vec4(clamp(color,0.,1.),1.));
        #include <colorspace_fragment>`
        }
      }`,
  })
  const mesh = new T.Mesh(g, m)
  mesh.frustumCulled = false
  mesh.renderOrder = 900
  mesh.raycast = () => {}
  mesh.name = 'Sky'
  return mesh
}
// The clouds are drawn once by the graphics card into a picture that repeats.
function clouds(renderer) {
  const target = new T.WebGLRenderTarget(1024, 1024, {
    wrapS: T.RepeatWrapping,
    wrapT: T.RepeatWrapping,
    minFilter: T.LinearMipmapLinearFilter,
    generateMipmaps: true,
    anisotropy: 8,
    depthBuffer: false,
  })
  const quad = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      depthTest: false,
      vertexShader: 'varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 at;
        // Some cards divide a little short, so the last cell is found by its middle.
        float hash(vec2 p,vec2 n){ p=floor(mod(p+.5,n))+.7; vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
        float noise(vec2 p,vec2 n){ p*=n; vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(hash(i,n),hash(i+vec2(1,0),n),f.x),mix(hash(i+vec2(0,1),n),hash(i+1.,n),f.x),f.y); }
        void main(){
          // No direction of its own: streaks that run side by side would all meet in
          // one point of the horizon. Stirred only a little: more of it folds the
          // clouds into threads that turn round one point like water in a sink.
          vec2 bend=vec2(noise(at+.31,vec2(5.)),noise(at+.77,vec2(5.)))-.5;
          vec2 stir=vec2(noise(at+bend*.1+.17,vec2(13.)),noise(at+bend*.1+.63,vec2(13.)))-.5;
          vec2 p=at+bend*.045;
          vec2 fine=p+stir*.024+.010*(vec2(noise(p+stir*.02,vec2(29.)),noise(p+stir*.02+.4,vec2(29.)))-.5);
          float wide=.62*noise(p,vec2(4.,4.))+.38*noise(p+.13,vec2(9.,8.));
          // Each layer starts at another place, or their edges meet in one line.
          float wisps=.36*noise(fine+.043,vec2(12.,12.))+.26*noise(fine+.219,vec2(27.,26.))+.19*noise(fine+.386,vec2(59.,61.))+.12*noise(fine+.571,vec2(131.,127.))+.07*noise(fine+.757,vec2(263.,269.));
          float v=wide*.62+wisps*.52;
          gl_FragColor=vec4(vec3(clamp((v-.30)*1.72,0.,1.)),1.);
        }`,
    }),
  )
  quad.frustumCulled = false
  const draw = () => {
    const before = renderer.getRenderTarget(),
      shadows = renderer.shadowMap.enabled
    renderer.shadowMap.enabled = false
    renderer.setRenderTarget(target)
    renderer.render(quad, new T.Camera())
    renderer.setRenderTarget(before)
    renderer.shadowMap.enabled = shadows
    quad.geometry.dispose()
    quad.material.dispose()
  }
  draw()
  // Once more when the graphics card has lost everything.
  renderer.domElement.addEventListener('webglcontextrestored', draw)
  return target.texture
}

// ------------------------------------------------------- haze and wide shadows

// Haze is the colour of the sky low above the ground. Blue light is lost first,
// so far houses first turn a little blue and only then pale.
const chunks = T.ShaderChunk
chunks.fog_pars_vertex = `
#ifdef USE_FOG
  varying vec3 vFogWay;
#endif`
chunks.fog_vertex = `
#ifdef USE_FOG
  vFogWay=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;
#endif`
chunks.fog_pars_fragment = `
#ifdef USE_FOG
  uniform vec3 fogColor, airSun, airGlow;
  varying vec3 vFogWay;
  #ifdef FOG_EXP2
    uniform float fogDensity;
  #else
    uniform float fogNear;
    uniform float fogFar;
  #endif
#endif`
chunks.fog_fragment = `
#ifdef USE_FOG
  float airWay=length(vFogWay);
  vec3 airSide=vFogWay/max(airWay,.001);
  #ifdef FOG_EXP2
    float airDepth=fogDensity*airWay;
    vec3 fogFactor=1.-exp(-airDepth*airDepth*vec3(.86,1.,1.18));
  #else
    vec3 fogFactor=vec3(smoothstep(fogNear,fogFar,airWay));
  #endif
  float airLow=pow(max(dot(normalize(airSide.xz+vec2(1e-5)),normalize(airSun.xz+vec2(1e-5))),0.),5.)*(1.-.6*airSun.y);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*(1.+airGlow*airLow),fogFactor*(1.-.45*smoothstep(0.,.5,airSide.y)));
#endif`
for (const shader of Object.values(T.ShaderLib))
  if (shader.uniforms.fogColor) Object.assign(shader.uniforms, { airSun: { value: air.sun }, airGlow: { value: air.glow } })

// Two shadow lights mean: the first draws everything near the player sharply,
// the second only knows the houses, up to 300 m away. It gives no light itself.
// Rooms and squares with one light are drawn as three.js does it.
const loop = 'directionalLight = directionalLights[ i ];'
const wide = chunks.lights_fragment_begin
const from = wide.indexOf(loop),
  to = wide.indexOf('}', wide.indexOf('RE_Direct(', from))
if (from < 0 || to < 0) throw new Error('three.js has changed its light loop')
chunks.lights_fragment_begin =
  wide.slice(0, from) +
  `
    #if NUM_DIR_LIGHT_SHADOWS == 2
      #if UNROLLED_LOOP_INDEX == 0
        directionalLight = directionalLights[ 0 ];
        getDirectionalLightInfo( directionalLight, directLight );
        #ifdef USE_SHADOWMAP
          if(directLight.visible&&receiveShadow)directLight.color*=cityShadow();
        #endif
        RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
      #endif
    #else
    ` +
  wide.slice(from, to) +
  `
    #endif
  ` +
  wide.slice(to)
chunks.shadowmap_pars_fragment = chunks.shadowmap_pars_fragment.replace(/#endif\s*$/, `
  #if NUM_DIR_LIGHT_SHADOWS == 2
    float wideShadow(){
      // Houses are drawn with cornices and balconies in front of the plain shapes.
      vec3 at=vDirectionalShadowCoord[1].xyz-vec3(0.,0.,.0011);
      vec2 off=abs(at.xy-.5);
      float rim=max(off.x,off.y);
      if(rim>.498||at.z>1.)return 1.;
      vec2 size=directionalLightShadows[1].shadowMapSize;
      vec2 cell=at.xy*size-.5, f=fract(cell);
      cell=(floor(cell)+.5)/size;
      vec2 next=1./size;
      vec4 lit=vec4(
        texture2DCompare(directionalShadowMap[1],cell,at.z),
        texture2DCompare(directionalShadowMap[1],cell+vec2(next.x,0.),at.z),
        texture2DCompare(directionalShadowMap[1],cell+vec2(0.,next.y),at.z),
        texture2DCompare(directionalShadowMap[1],cell+next,at.z));
      float s=mix(mix(lit.x,lit.y,f.x),mix(lit.z,lit.w,f.x),f.y);
      return mix(s,1.,smoothstep(.44,.498,rim));
    }
    float cityShadow(){
      vec2 off=abs(vDirectionalShadowCoord[0].xy-.5);
      float rim=max(off.x,off.y), s=1.;
      if(rim<.5)s=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowIntensity,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
      if(rim>.47)s=mix(s,mix(1.,wideShadow(),directionalLightShadows[0].shadowIntensity),smoothstep(.47,.5,rim));
      return s;
    }
  #endif
#endif
`)

// ------------------------------------------------------------- how far to look

// The camera sees three kilometres, but only the far city is made for that. All
// other models end where they always did, at "reach" metres: three.js asks this
// for each of them before it draws. Things for the distance say so themselves.
// Only while the city is drawn: the metro, the cinema and other rooms are scenes
// of their own, far from the place where the player stands.
export const sights = { x: 0, y: 0, z: 0, reach: Infinity, inCity: true }
const inFrustum = T.Frustum.prototype.intersectsObject
const middleOf = new T.Vector3()
T.Frustum.prototype.intersectsObject = function (object) {
  if (!inFrustum.call(this, object)) return false
  if (sights.reach === Infinity || !sights.inCity || object.userData.distant) return true
  const ball = object.boundingSphere ?? object.geometry?.boundingSphere
  if (!ball) return true
  const m = object.matrixWorld.elements,
    { x, y, z } = middleOf.copy(ball.center).applyMatrix4(object.matrixWorld)
  const scale = Math.sqrt(Math.max(m[0] * m[0] + m[1] * m[1] + m[2] * m[2], m[4] * m[4] + m[5] * m[5] + m[6] * m[6], m[8] * m[8] + m[9] * m[9] + m[10] * m[10]))
  const far = sights.reach + ball.radius * scale
  return (x - sights.x) ** 2 + (y - sights.y) ** 2 + (z - sights.z) ** 2 < far * far
}

// ---------------------------------------------------------------- the renderer

export const wideReach = 300
// "casters" is a scene of its own with the plain shapes of all houses around.
export function wideShadows(renderer, scene, sun) {
  const light = new T.DirectionalLight(0x000000, 1)
  const { shadow } = light
  light.name = 'Wide shadows'
  light.castShadow = true
  shadow.autoUpdate = false
  shadow.mapSize.set(2048, 2048)
  shadow.normalBias = 0.5
  Object.assign(shadow.camera, { left: -wideReach, right: wideReach, top: wideReach, bottom: -wideReach, near: 1, far: 1100 })
  shadow.camera.updateProjectionMatrix()
  shadow.map = new T.WebGLRenderTarget(2048, 2048, { minFilter: T.NearestFilter, magFilter: T.NearestFilter })
  scene.add(light, light.target)
  const casters = new T.Scene()
  casters.matrixWorldAutoUpdate = false
  const depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide })
  const last = { x: Infinity, z: Infinity, stamp: -1 }
  const dir = new T.Vector3(),
    aim = new T.Vector3(),
    right = new T.Vector3(),
    up = new T.Vector3(),
    clear = new T.Color()
  let stamp = 0
  // An empty picture would put everything into shade.
  renderer.domElement.addEventListener('webglcontextrestored', () => (last.x = Infinity))
  return {
    casters,
    depth,
    light,
    changed: () => stamp++,
    update(p) {
      dir.copy(sun.position).sub(sun.target.position).normalize()
      const moved = Math.hypot(p.x - last.x, p.z - last.z)
      if (moved < 60 && last.stamp === stamp && dir.distanceToSquared(light.userData.dir ?? aim.set(9, 9, 9)) < 0.0004 * dir.y ** 2) return
      Object.assign(last, { x: p.x, z: p.z, stamp })
      ;(light.userData.dir ??= new T.Vector3()).copy(dir)
      // Move in whole dots of the shadow picture, or all edges crawl.
      aim.set(p.x, p.y, p.z)
      right.set(0, 1, 0).cross(dir).normalize()
      up.copy(dir).cross(right)
      const dot = (2 * wideReach) / 2048
      const a = aim.dot(right),
        b = aim.dot(up)
      aim.addScaledVector(right, Math.round(a / dot) * dot - a).addScaledVector(up, Math.round(b / dot) * dot - b)
      light.target.position.copy(aim)
      light.position.copy(aim).addScaledVector(dir, 640)
      light.updateMatrixWorld()
      light.target.updateMatrixWorld()
      shadow.updateMatrices(light)
      const target = renderer.getRenderTarget(),
        auto = renderer.shadowMap.autoUpdate,
        alpha = renderer.getClearAlpha()
      renderer.getClearColor(clear)
      renderer.shadowMap.autoUpdate = false
      renderer.setClearColor(0xffffff, 1)
      renderer.setRenderTarget(shadow.map)
      renderer.clear()
      renderer.render(casters, shadow.camera)
      renderer.setRenderTarget(target)
      renderer.setClearColor(clear, alpha)
      renderer.shadowMap.autoUpdate = auto
    },
  }
}

// fine: how many points across the sky has where cars and windows mirror it.
export function openAir(renderer, scene, { fine = 256 } = {}) {
  eye.value = clouds(renderer)
  photo.value ??= new T.DataTexture(new Uint8Array(4), 1, 1)
  photo.value.needsUpdate = true
  const sky = dome(false)
  scene.add(sky)
  const studio = new T.Scene()
  studio.add(dome(true))
  const maker = new T.PMREMGenerator(renderer)
  let light,
    first,
    key = '',
    lost = false
  // The light from the sky was in a picture on the graphics card.
  renderer.domElement.addEventListener('webglcontextrestored', () => (lost = true))
  const state = {}
  const put = (to, from) => ([to.x, to.y, to.z] = from)
  return {
    sky,
    get daylight() {
      return first.texture
    },
    // Sets all colours. Gives back where the sun stands.
    set(hour) {
      if (lost) key = ''
      lost = false
      const look = skyAt(hour)
      Object.assign(state, lightAt(hour))
      put(zenith, look.zenith)
      put(middle, look.middle)
      put(air.haze, look.haze)
      put(air.glow, look.glow)
      put(disc, look.disc)
      put(mood, look.mood)
      const r = Math.hypot(state.x, state.y, state.z)
      put(air.sun, [state.x / r, state.y / r, state.z / r])
      // The light from the whole sky is worked out anew in small steps.
      const step = [hour.morning * 4, hour.noon * 4, state.golden * 4, hour.evening * 9, hour.winter * 2, (hour.minutes ?? 0) / 40].map(Math.round).join()
      if (step !== key) {
        key = step
        const old = light
        light = maker.fromScene(studio, 0, 0.1, 10, { size: fine })
        // It is only written on while the next one is made, and as large as what it helps to make.
        maker._pingPongRenderTarget?.dispose()
        scene.environment = light.texture
        // The rooms that have windows keep the first one.
        if (old && old !== first) old.dispose()
        first ??= light
      }
      return state
    },
    tick: (t) => (drift.value = (t * 0.00012) % 1),
  }
}

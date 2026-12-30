// Sky and mountains around the frozen inlet: high thin clouds with blue gaps, a low warm
// sun in the south-east, and the real skyline across the lake.
import * as T from 'three'

const { PI, sin, cos, max } = Math
// Half past eleven on a day in January.
export const sunYaw = (146 * PI) / 180, sunUp = (21 * PI) / 180
export const sunward = new T.Vector3(sin(sunYaw) * cos(sunUp), sin(sunUp), -cos(sunYaw) * cos(sunUp))
export const sunColour = new T.Color(1, 0.83, 0.62), skyColour = new T.Color(0.62, 0.75, 0.9)
export const haze = new T.Color(0.6, 0.7, 0.79)

const full = 'varying vec2 at; void main(){ at=uv; gl_Position=vec4(position.xy,0.,1.); }'
// Where a direction lies in the painted sky: more dots near the horizon, where one looks.
const spot = 'vec2 skySpot(vec3 d){ return vec2(atan(d.x,-d.z)*.15915494+.5, pow(clamp(asin(clamp(d.y,0.,1.))/1.5707963,0.,1.),.6)); }'
export const skyGLSL = `
  uniform sampler2D skyMap; uniform vec3 sunward;
  ${spot}
  vec3 skyIn(vec3 d){
    d=normalize(d);
    vec3 c=textureLod(skyMap,skySpot(d),0.).rgb;
    return c*c*3.;
  }
  // The sun behind thin cloud: a bright spot with a wide warm glow.
  vec3 sunIn(vec3 d){
    float s=max(dot(normalize(d),sunward),0.);
    return vec3(1.,.80,.55)*(pow(s,900.)*7.+pow(s,60.)*.55)+vec3(1.,.70,.42)*pow(s,7.)*.20;
  }`

// The clouds are painted once, on the graphics card, and then hang still.
function paintSky(renderer, phone) {
  const map = new T.WebGLRenderTarget(phone ? 2048 : 4096, phone ? 384 : 768, { depthBuffer: false, generateMipmaps: false, wrapS: T.RepeatWrapping, minFilter: T.LinearFilter })
  const paint = new T.ShaderMaterial({
    depthTest: false, depthWrite: false, uniforms: { sunward: { value: sunward } }, vertexShader: full,
    fragmentShader: `varying vec2 at; uniform vec3 sunward;
      float luck(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
      float wave(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
        return mix(mix(luck(i),luck(i+vec2(1.,0.)),f.x),mix(luck(i+vec2(0.,1.)),luck(i+vec2(1.)),f.x),f.y); }
      float many(vec2 p,int n){ float s=0.,a=.5; for(int i=0;i<9;i++){ if(i>=n) break; s+=a*wave(p); p=mat2(1.6,1.2,-1.2,1.6)*p+11.3; a*=.5; } return s; }
      void main(){
        float yaw=(at.x-.5)*6.2831853, up=pow(at.y,1.6666667)*1.5707963;
        vec3 d=vec3(sin(yaw)*cos(up),sin(up),-cos(yaw)*cos(up));
        float s=max(dot(d,sunward),0.);
        // Clear air: pale at the rim, blue above.
        vec3 c=mix(vec3(.52,.70,.88),vec3(.10,.27,.62),pow(smoothstep(0.,.75,up),.55));
        // The layer lies flat over us, so it closes up towards the horizon.
        vec2 q=d.xz/(d.y+.115);
        q=mat2(.94,-.34,.34,.94)*q;
        vec2 bend=vec2(many(q*.55+3.,4),many(q*.55+17.,4))-.5;
        // Long banks with flat grey undersides and soft white tops.
        vec2 b=q*vec2(.42,1.05)+bend*.8;
        float bank=many(b+4.7,9), over=many(b+4.7+sunward.xz*.16,7);
        float cover=smoothstep(.455,.60,bank+.05*smoothstep(.5,.06,up));
        float thick=smoothstep(.50,.72,bank);
        // A veil of ice high above all of it, drawn out by the wind.
        float veil=many(q*vec2(.35,2.6)+bend*1.1+31.,7), thin=smoothstep(.36,.78,veil);
        c=mix(c,vec3(.80,.87,.95),thin*.38);
        float lit=clamp(.66+(bank-over)*7.5,0.,1.);
        vec3 cloud=mix(vec3(.36,.44,.54),vec3(1.06,1.035,1.0),clamp(lit*(1.-.62*thick)+.10,0.,1.));
        cloud=mix(cloud,vec3(.88,.91,.95),smoothstep(.20,.0,up)*.45);
        c=mix(c,cloud,cover*.92);
        // Everything ends in bright haze over the lake.
        c=mix(c,vec3(.84,.885,.935),.62*exp(-up*22.));
        c*=mix(vec3(1.),vec3(1.10,.95,.80),smoothstep(.25,.95,s)*.75);
        c+=vec3(1.,.62,.32)*(.12*pow(s,2.)+.24*pow(s,12.))*(.55+.45*cover);
        c+=(luck(gl_FragCoord.xy)-.5)*.008;
        gl_FragColor=vec4(sqrt(clamp(c/3.,0.,1.)),1.);
      }`,
  })
  const sheet = new T.Mesh(new T.PlaneGeometry(2, 2), paint), one = new T.Camera(), before = renderer.getRenderTarget()
  sheet.frustumCulled = false
  renderer.setRenderTarget(map)
  renderer.render(sheet, one)
  renderer.setRenderTarget(before)
  sheet.geometry.dispose()
  paint.dispose()
  return map
}

// The three grey strips of the file become one picture: sun, snow, distance.
async function unrolled({ wide, tall, webp }, phone) {
  const bytes = Uint8Array.from(atob(webp), (c) => c.charCodeAt(0))
  const image = await createImageBitmap(new Blob([bytes], { type: 'image/webp' }))
  const c = document.createElement('canvas')
  const w = phone ? wide / 2 : wide
  c.width = w
  c.height = tall * 3
  const g = c.getContext('2d', { willReadFrequently: true })
  g.drawImage(image, 0, 0, w, tall * 3)
  image.close?.()
  const { data } = g.getImageData(0, 0, w, tall * 3), out = new Uint8Array(w * tall * 4)
  for (let j = 0; j < tall; j++)
    for (let i = 0; i < w; i++) {
      const n = (j * w + i) * 4
      for (let k = 0; k < 3; k++) out[n + k] = data[((k * tall + j) * w + i) * 4]
      out[n + 3] = 255
    }
  c.width = c.height = 1
  const map = new T.DataTexture(out, w, tall)
  map.wrapS = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearFilter
  map.anisotropy = 4
  map.needsUpdate = true
  return map
}

// layers: also drawn in the mirror of the ice.
export async function sevanSky({ scene, renderer, round, grain, phone, layer }) {
  const sky = paintSky(renderer, phone)
  const share = { skyMap: { value: sky.texture }, sunward: { value: sunward }, haze: { value: haze }, grain: { value: grain } }
  const dome = new T.Mesh(new T.SphereGeometry(1, 40, 20), new T.ShaderMaterial({
    side: T.BackSide, depthTest: false, depthWrite: false, uniforms: share,
    vertexShader: 'varying vec3 way; void main(){ way=position; vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=vec4(q.xy,q.w*.9999,q.w); }',
    fragmentShader: `varying vec3 way; ${skyGLSL}
      void main(){ gl_FragColor=vec4(skyIn(way)+sunIn(way),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }))
  dome.renderOrder = -30

  // Everything further than 2.9 km: a curtain as high as the skyline in each direction.
  const { foot, skyline, ridge } = round, picture = await unrolled(round, phone), n = phone ? skyline.length / 2 : skyline.length, skip = skyline.length / n
  const position = new Float32Array((n + 1) * 6), uv = new Float32Array((n + 1) * 4), index = new Uint32Array(n * 6)
  const top = new Float32Array(skyline.length)
  let sum = 0
  skyline.forEach((step, i) => (top[i] = (sum += step) * 1e-5))
  const away = (i) => {
    let s = 0
    for (let k = -2; k <= 2; k++) s += ridge[(Math.floor(i / 8) + k + ridge.length) % ridge.length]
    return max(3100, s * 20)
  }
  for (let i = 0; i <= n; i++) {
    const k = (i * skip) % skyline.length, a = ((k + 0.5 * skip) / skyline.length) * 2 * PI, d = away(k), x = sin(a) * d, z = -cos(a) * d
    let high = 0
    for (let q = 0; q < skip; q++) high += top[k + q] / skip
    position.set([x, 1.6 + foot * d, z, x, 1.6 + high * d, z], i * 6)
    const u = (i + 0.5) / n
    uv.set([u, 0, u, 1], i * 4)
    if (i < n) index.set([i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3], i * 6)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(position, 3))
  g.setAttribute('uv', new T.BufferAttribute(uv, 2))
  g.setIndex(new T.BufferAttribute(index, 1))
  const range = new T.Mesh(g, new T.ShaderMaterial({
    side: T.DoubleSide, depthTest: false, depthWrite: false,
    uniforms: { ...share, round: { value: picture }, tall: { value: picture.image.height } },
    vertexShader: 'varying vec2 at; varying vec3 way; void main(){ at=uv; way=position-cameraPosition; vec4 q=projectionMatrix*viewMatrix*vec4(position,1.); q.z=q.w*.9998; gl_Position=q; }',
    fragmentShader: `varying vec2 at; varying vec3 way; uniform sampler2D round,grain; uniform vec3 haze; uniform float tall; ${skyGLSL}
      void main(){
        vec3 q=texture2D(round,vec2(at.x,(at.y*(tall-1.)+.5)/tall)).rgb;
        float far=2500.*pow(24.,q.b), snow=q.g*1.186-.186;
        // Small ribs that the survey does not know, finer the nearer they are.
        vec2 p=vec2(at.x*380.,at.y*2.2); float rib=texture2D(grain,p*vec2(1.,.35)).r*.6+texture2D(grain,p*vec2(3.1,1.)).g*.4;
        // Snow keeps to the tops and the gullies; the sun has bared the lower slopes, of one
        // spur more than of the next, and dust of snow lies between.
        float vein=texture2D(grain,vec2(at.x*1500.+at.y*2.,at.y*1.1)).r;
        float spur=texture2D(grain,vec2(at.x*6.,.31)).g;
        float white=smoothstep(.38,.84,snow+(rib-.5)*.6+(vein-.5)*.45-(.03+1.1*max(spur-.36,0.))*(1.-smoothstep(.12,.72,at.y)));
        vec3 bare=mix(vec3(.135,.092,.066),vec3(.235,.168,.12),texture2D(grain,p*.37+.3).g);
        vec3 c=mix(bare,vec3(.86,.90,.96),white);
        float light=q.r*q.r*1.8*(.8+.4*rib);
        c*=vec3(1.62,1.32,1.)*light*1.6+vec3(.20,.32,.49)*.86;
        vec3 d=normalize(way);
        float sunny=pow(max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(sunward.x,0.,sunward.z))),0.),3.);
        // Cold air over the lake: thin, and thicker at the foot of the mountains.
        float air=1.-exp(-far/mix(84000.,38000.,exp(-at.y*3.2)));
        vec3 rim=mix(vec3(.60,.71,.82),vec3(1.,.86,.70),sunny*.8);
        gl_FragColor=vec4(mix(c,rim,min(air,.93)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }))
  range.renderOrder = -20
  for (const m of [dome, range]) {
    m.frustumCulled = false
    m.layers.enable(layer)
    scene.add(m)
  }
  return { share, dome, range, map: sky, dispose: () => sky.dispose() }
}

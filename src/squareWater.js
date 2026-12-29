import { driftGLSL } from './frozen.js'
import { winter } from './season.js'
import { mirrorReach } from './mirrorReach.js'
import { phoneMirror, reflectedScenery } from './phoneScenery.js'
import { reflectionWindow } from './reflectionWindow.js'
import { reflectionPrep } from './reflectionPrep.js'
import { inWater } from './sightcentreMirror.js'
import { surface } from './basin.js'
import { mirrored, soon } from './finer.js'
import { veil } from './veil.js'
import { evening, pulse } from './squareShow.js'
import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { scene, PI, TAU, box, cyl, mat, paint, renderer, smoothGraphics, phone } from './engine.js'
import { streets } from './streets.js'
import { cityPoint, basin as centre } from './republicPlan.js'

const within = mirrorReach(scene)
export function reflectingSurface(time, centre, rim, lake = false, otherPools = []) {
  // Share one reflection pass across coplanar basins.
  const shape = [rim, ...otherPools].map(
    (points) => new T.Shape(points.map((q) => new T.Vector2(q.x - centre.x, centre.z - q.z))),
  )
  const level = lake ? 0.071 : surface
  // The basin before the museum is painted pale. Its black stone edge belongs
  // to the floor of the square, see sightcentrePlan.js.
  const bright = rim === streets.pool
  // The distant fountain can cover only a few pixels of the screen.
  // Fit the mirror to all basins sharing this target. Near the rim
  // reflectionWindow falls back to the full projection.
  const region = reflectionWindow(otherPools.length ? [rim, ...otherPools].flat() : rim, level)
  const shader = Reflector.ReflectorShader
  const water = new Reflector(new T.ShapeGeometry(shape), {
    textureWidth: phone ? 384 : 768,
    textureHeight: phone ? 240 : 480,
    multisample: 0,
    clipBias: 0.001,
    shader: {
      ...shader,
      uniforms: { ...shader.uniforms, time },
      vertexShader:
        'varying vec2 surface; varying vec3 eye;\n' +
        shader.vertexShader.replace(
          'vUv = textureMatrix',
          'surface=position.xy; eye=cameraPosition-(modelMatrix*vec4(position,1.)).xyz; vUv = textureMatrix',
        ),
      fragmentShader: `${driftGLSL}
        uniform sampler2D tDiffuse;
        uniform vec2 rippleScale;
        varying vec4 vUv;
        varying vec3 eye;
        varying vec2 surface;
        uniform float dusk,beat;
        uniform float time,mirrored,frost;
        uniform vec3 haze;
        void main(){
          vec2 p=surface;
          vec2 drift=vec2(sin(p.x*5.+p.y*3.+time*2.5),cos(p.y*11.-p.x*2.+time*3.3));
          drift+=.45*vec2(cos(p.y*22.-time*3.),sin(p.x*27.+p.y*12.-time*6.));
          ${
            lake
              ? `vec2 a=vec2(p.x+.47*p.y,p.y-.28*p.x);
          float bend=2.2*sin(.79*a.x+.23*time)+1.7*sin(a.y*.91-.81*time);
          drift.x=.61*sin(5.6*a.x+1.1*time+bend)+.37*cos(10.*a.y-3.8*time+.83*bend);
          drift.y=.54*cos(6.05*a.y-2.7*time+2.*sin(a.x*1.64)+bend)
                +.37*sin(a.x*7.2+a.y*18.23+time*4.8+bend)+.21*sin(a.y*41.+time*6.0+4.*sin(a.x*4.));
          `
              : ''
          }
          vec2 uv=vUv.xy/vUv.w;
          vec3 sky=mix(haze,texture2D(tDiffuse,uv+drift*rippleScale*vec2(.002,.007)).rgb,mirrored);
          ${lake ? '// Algae in the water take the blue out of the mirrored sky.\n          sky=mix(vec3(dot(sky,vec3(.3,.6,.1))),sky,.34)*vec3(.80,.90,.66);' : ''}
          float facing=1.-clamp(normalize(eye).y,0.,1.);
          vec3 tint=${lake ? 'vec3(.021,.060,.036)' : bright ? 'vec3(.150,.435,.385)' : 'vec3(.035,.235,.212)'}+drift.y*${lake ? 'vec3(.009,.013,.006)' : '.024'};
          ${
            bright
              ? `// Nets of sunlight wander over the floor of the basin.
          vec2 n=p*2.3+vec2(.31,.17)*time;
          n+=.55*vec2(sin(n.y*1.3+time*.9),cos(n.x*1.1-time*.8));
          float net=abs(sin(n.x)+sin(n.y))*.5;
          n=mat2(.6,.8,-.8,.6)*p*3.7-vec2(.22,.29)*time;
          n+=.5*vec2(sin(n.y*1.2-time*.7),cos(n.x*1.4+time));
          net=min(net,abs(sin(n.x)-sin(n.y))*.5);
          float near=clamp(1.6-length(eye)*.03,0.,1.);
          tint*=.88+(1.-dusk)*near*.85*pow(1.-net,9.);`
              : ''
          }
          float shimmer=pow(max(.0,.5+.33*drift.y),18.);
          vec2 q=vec2(dot(p,vec2(.708,-.706)),dot(p,vec2(-.706,-.708)));
          float bands=.48+.48*cos(q.x*1.74+drift.y*2.);
          vec3 lights=.5+.5*cos(time*.91+q.x*.32+vec3(.15,4.29,2.09));
          float glints=.04+.66*exp(-abs(q.y-10.)*.28)+.4*exp(-abs(q.y)*.28);
          tint=mix(tint,vec3(.009,.034,.077)+pow(lights,vec3(3.))*glints*bands*(.37+.55*beat),dusk);
          gl_FragColor=vec4(mix(tint,sky,.19+.5*pow(facing,3.))+${lake ? '.10' : '.35'}*shimmer,1.);
          // A pond of a park is ice in winter, with snow blown over it.
          if(frost>0.){
            float snow=drifts(p);
            vec3 still=mix(tint,mix(haze,texture2D(tDiffuse,uv).rgb,mirrored),.5);
            vec3 ice=mix(mix(vec3(.17,.25,.32),still,.35),vec3(.60,.69,.80),snow)*mix(1.,.20,dusk);
            gl_FragColor.rgb=mix(gl_FragColor.rgb,ice,frost);
          }
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    },
  })
  water.material.uniforms.frost = winter
  water.material.uniforms.rippleScale = { value: region.scale }
  water.material.uniforms.time = time
  water.material.uniforms.dusk = evening
  water.material.uniforms.mirrored = mirrored
  water.material.uniforms.haze = { value: scene.fog.color }
  water.material.uniforms.beat = pulse
  water.rotation.x = -PI / 2
  water.position.set(centre.x, level, centre.z)
  water.name = lake ? 'Swan Lake' : 'Dancing fountains · reflecting pool'
  // Construction yields before the first distance check. A default-visible
  // pond would render the whole reflected scene during those frames.
  water.visible = false
  scene.add(water)
  const refresh = phoneMirror()
  if (phone) water.camera.layers.set(reflectedScenery)
  const reflect = water.onBeforeRender
  let last = -1
  water.onBeforeRender = function (r, s, c) {
    if (c.userData?.drivePreview || !mirrored.value) return
    // Keep the small reflection target out of the main shadow pass.
    if (phone || smoothGraphics) {
      if (!refresh(c, time.value)) return
    } else if (time.value - last < 1 / 30 && time.value >= last) return
    const view = region.fit(c)
    if (!view) return
    last = time.value
    // The main pass has already transformed this scene. The mirror only
    // changes the camera, so avoid a second traversal of every actor rig.
    const update = s.matrixWorldAutoUpdate
    try {
      s.matrixWorldAutoUpdate = false
      inWater(() => veil.whole(() => within(c, () => reflect.call(this, r, s, view), level)))
    } finally {
      s.matrixWorldAutoUpdate = update
    }
  }
  if (lake || bright) return water
  for (let i = 0; i < rim.length; i++) {
    const a = rim[i],
      b = rim[(i + 1) % rim.length]
    const len = Math.hypot(a.x - b.x, a.z - b.z),
      yaw = -Math.atan2(b.z - a.z, b.x - a.x)
    const n = Math.ceil(len / 1.82)
    for (let j = 0; j < n; j++) {
      const f = (j + 0.5) / n,
        x = a.x + (b.x - a.x) * f,
        z = a.z + (b.z - a.z) * f
      box(0x605654, x, 0.16, z, len / n + 0.04, 0.38, 0.62, null, 0, yaw)
      box(j % 2 ? 0xb0a199 : 0xb5aaa3, x, 0.409, z, len / n - 0.012, 0.151, 0.81, null, 0, yaw)
    }
  }
  return water
}
// Each nozzle emits a staggered stream of droplets. Ballistic flight time
// comes from launch velocity and gravity, with pressure sampled at emission.
function jets(time) {
  const bowl = cityPoint(9.5, -118.56)
  cyl(mat.water, bowl.x, 0.57, bowl.z, 5.6, 0.08)
  const pos = [],
    flow = [],
    seed = [],
    ribbon = [],
    direction = [],
    edge = [],
    indices = []
  let seq = 211
  const rnd = () => (seq = (Math.imul(1664525, seq) + 1013904223) >>> 0) / 4294967296
  function nozzle(x, z, y, height, dx, dz, phase, count) {
    const p = cityPoint(x, z)
    const q = cityPoint(x + dx, z + dz)
    cyl(mat.bronze, p.x, y - 0.04, p.z, 0.073, 0.159)
    const start = ribbon.length / 3
    for (let j = 0; j <= 28; j++) {
      for (const side of [-1, 1]) {
        ribbon.push(p.x - centre.x, y, p.z - centre.z)
        direction.push(height, q.x - p.x, q.z - p.z, phase)
        edge.push(j / 28, side)
      }
      const k = start + 2 * j
      if (j < 28) indices.push(k, k + 1, k + 2, k + 2, k + 1, k + 3)
    }
    for (let i = 0; i < count; i++) {
      pos.push(p.x - centre.x, y, p.z - centre.z)
      flow.push(height * (0.86 + 0.23 * rnd()), q.x - p.x, q.z - p.z, phase)
      seed.push((i + rnd()) / count, (rnd() - 0.5) * 1.45, (rnd() - 0.5) * 1.45, 0.047 + 0.083 * rnd())
    }
  }
  // A dense white column stands in the upper bowl and crowns of water open in the
  // basin. The other nozzles, marked by a phase above 50, play lower by day and rise
  // to their full height for the evening show.
  const dark = 100
  for (let j = 0; j < 32; j++) {
    const a = (j * TAU) / 32,
      c = Math.cos(a),
      s = Math.sin(a)
    nozzle(9.5 + c * 4.7, -118.56 + s * 4.7, 0.66, 4.86, -c * 3.1, -s * 3.1, a + dark, 148)
    const r = 0.22 + 0.62 * (j % 2)
    nozzle(9.5 + c * r, -118.56 + s * r, 1.3, 11.4 + (j % 4) - 2.6 * (j % 2), 0.75 * c, 0.75 * s, 0, 223)
  }
  for (const x of [-10, 8, 26]) {
    for (let j = 0; j < 24; j++) {
      const a = (TAU * j) / 24
      nozzle(
        x + Math.cos(a) * 1.5,
        -104 + Math.sin(a) * 1.5,
        0.26,
        x === 8 ? 6.3 : 5.3,
        Math.cos(a) * 2.7,
        Math.sin(a) * 2.7,
        x * 0.12 + (x === 8 ? dark : 0),
        97,
      )
    }
  }
  for (let i = -24; i <= 24; i++) {
    nozzle(8 + i * 1.19, -93.2 - i * 0.05, 0.26, 2.94 + 1.68 * Math.cos(i * 0.53), 0.06, -4.71, i * 0.29 + dark, 125)
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 16; j++)
      nozzle(8 + side * 29, -96 - j * 1.65, 0.26, 4.29, -side * 6.1, 0.52, j * 0.48 + dark, 103)
  }
  const geo = new T.BufferGeometry()
  for (const [key, data, n] of [
    ['position', pos, 3],
    ['flow', flow, 4],
    ['seed', seed, 4],
  ])
    geo.setAttribute(key, new T.Float32BufferAttribute(data, n))
  geo.boundingSphere = new T.Sphere(new T.Vector3(0, 5, 0), 46)
  // A jet crossing the camera can wash out the whole walker. Fade the spray
  // and its core together within the camera boom, using view depth in metres.
  const nearFade = 'alpha*=smoothstep(.95,4.8,1./gl_FragCoord.w);'
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { time, dusk: evening, beat: pulse, resolution: { value: 1 } },
    vertexShader: `
    attribute vec4 flow,seed;
    uniform float time,resolution;
    varying float life,light;
    varying vec3 hue;
    uniform float dusk,beat;
    void main(){
       float duration=sqrt(8.*flow.x/9.81);
       life=fract(time/duration+seed.x);
       float pressure=.65+.22*sin((time-life*duration)*1.32+flow.w)+.12*cos(time*.95-flow.w);
       pressure+=dusk*(beat*.39+.1);
       float on=flow.w>50.?mix(.74,1.,smoothstep(.12,.6,dusk)):1.;
       pressure*=on;
       float u=dot(position.xz,vec2(.708,.706));
       vec3 tint=.5+.5*cos(time*.91+u*.32+vec3(.15,4.29,2.09));
       hue=mix(vec3(1.1,1.24,1.34),vec3(.13,.095,.155)+pow(tint,vec3(4.))*(2.3+beat*1.63),dusk);
       float f=life;
       vec3 p=position;
       p.y+=4.*flow.x*pressure*f*(1.-f);
       p.xz+=flow.yz*f+seed.yz*(.036+f*f*1.53);
       p.x+=f*f*.61;
       vec4 q=modelViewMatrix*vec4(p,1.);
       gl_Position=projectionMatrix*q;
       gl_PointSize=clamp(resolution*seed.w*(.66+.94*f)/-q.z,1.05,14.);
       light=.71+.23*sin(seed.y*27.+time*4.);
    }`,
    fragmentShader: `
    varying float life,light;
    varying vec3 hue;
    uniform float dusk,beat;
    void main(){
       float edge=length(gl_PointCoord-.5)*2.;
       if(edge>1.)discard;
       float alpha=(1.-smoothstep(.18,1.,edge))*(.83-.56*life);
       ${nearFade}
       gl_FragColor=vec4(light*hue,alpha);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
    }`,
  })
  const cores = new T.BufferGeometry()
  for (const [k, data, size] of [
    ['position', ribbon, 3],
    ['flow', direction, 4],
    ['edge', edge, 2],
  ])
    cores.setAttribute(k, new T.Float32BufferAttribute(data, size))
  cores.setIndex(indices)
  cores.boundingSphere = geo.boundingSphere
  const streams = new T.Mesh(
    cores,
    new T.ShaderMaterial({
      uniforms: m.uniforms,
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      vertexShader: `
      attribute vec2 edge;
      attribute vec4 flow;
      uniform float time,dusk,beat;
      varying vec3 tint;
      varying vec2 v;
      void main(){
        float f=edge.x;
        float launch=time-f*sqrt(8.*flow.x/9.81);
        float pressure=.65+.22*sin(launch*1.32+flow.w)+.12*cos(time*.95-flow.w)+dusk*(beat*.39+.10);
        float on=flow.w>50.?mix(.74,1.,smoothstep(.12,.6,dusk)):1.;
        pressure*=on;
        float u=dot(position.xz,vec2(.708,.706));
        vec3 lights=.5+.5*cos(time*.91+u*.32+vec3(.15,4.29,2.09));
        tint=mix(vec3(.85,1.02,1.13),pow(lights,vec3(3.))*1.34+.115,dusk);
        vec3 p=position;
        p.y+=4.*flow.x*pressure*f*(1.-f);
        p.xz+=flow.yz*f;
        p.x+=f*f*.61;
        vec4 q=modelViewMatrix*vec4(p,1.);
        vec3 tangent=mat3(modelViewMatrix)*vec3(flow.y+1.22*f,4.*flow.x*pressure*(1.-2.*f),flow.z);
        q.xy+=normalize(vec2(-tangent.y,tangent.x)+.0001)*edge.y*(.06+.39*f);
        v=edge;gl_Position=projectionMatrix*q;
      }`,
      fragmentShader: `
      varying vec2 v;
      varying vec3 tint;
      uniform float time;
      void main(){
        float alpha=(1.-smoothstep(.11,1.,abs(v.y)))*(.67-.54*v.x)*(.84+.16*sin(146.*v.x-time*32.));
        ${nearFade}
        gl_FragColor=vec4(tint,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
  )
  streams.material.forceSinglePass = true
  const spray = new T.Points(geo, m)
  spray.add(streams)
  spray.position.set(centre.x, 0, centre.z)
  spray.name = 'Singing fountains · spray'
  scene.add(spray)
  return spray
}
export function squareWater() {
  const time = { value: 0 },
    mirror = reflectingSurface(time, centre, streets.pool),
    spray = jets(time),
    glow = nozzleLights(),
    warm = reflectionPrep(renderer, mirror, scene)
  return (p, t) => {
    const d = Math.hypot(centre.x - p.x, centre.z - p.z)
    warm(d, t)
    // In winter the basin is dry and full of decorations, see winterPlan.js.
    mirror.visible = d < 222 && !winter.value
    spray.visible = d < 250 && !winter.value
    time.value = t
    glow(t, spray.visible)
    spray.material.uniforms.resolution.value = renderer.domElement.height
  }
}

function nozzleLights() {
  const sprite = paint(96, 96, (c) => {
    const g = c.createRadialGradient(48, 48, 0, 48, 48, 48)
    for (const [stop, value] of [
      [0, '#fff'],
      [0.07, '#ffffffaa'],
      [0.31, '#ffffff36'],
      [1, '#ffffff00'],
    ])
      g.addColorStop(stop, value)
    c.fillStyle = g
    c.fillRect(0, 0, 96, 96)
  })
  const group = new T.Group()
  scene.add(group)
  for (let i = -12; i <= 12; i++) {
    const m = new T.SpriteMaterial({
      map: sprite,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
    const p = cityPoint(8 + i * 2.35, -93 - i * 0.1)
    const flash = new T.Sprite(m)
    flash.position.set(p.x, 0.53, p.z)
    group.add(flash)
  }
  soon.push(group.children[0])
  return (t, visible) => {
    group.visible = visible && evening.value > 0.01
    if (!group.visible) return
    group.children.forEach((o, i) => {
      const hue = t * 0.91 + (i - 12) * 2.35 * 0.32
      const wave = (k) => (0.5 + 0.5 * Math.cos(hue + k)) ** 3
      o.material.color.setRGB(wave(0.15) * 1.18, wave(4.29) * 1.18, wave(2.09) * 1.18)
      o.material.opacity = evening.value
      o.scale.set(3.1 + pulse.value, 2.4 + 1.24 * pulse.value, 1)
    })
  }
}

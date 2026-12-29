import { inSummer } from './season.js'
import * as T from 'three'
import { scene } from './engine.js'
import { evening } from './squareShow.js'

// One point buffer per fountain. Each droplet follows a ballistic arc
// in the fountain's local frame and fades as it hits the water.
export function spray(clock, emit, surface = -5.54) {
  const pos = [],
    vel = [],
    start = []
  function spout(x, y, z, vx, vy, vz, n, width, phase) {
    const duration = (2 * vy) / 9.81
    for (let i = 0; i < n; i++) {
      pos.push(x, y, z)
      vel.push(
        vx + (Math.random() - 0.5) * width,
        vy * (0.91 + Math.random() * 0.15),
        vz + (Math.random() - 0.5) * width,
      )
      start.push((i + Math.random()) / n, duration, 0.031 + Math.random() * 0.112, phase)
    }
  }
  emit(spout)
  const geo = new T.BufferGeometry()
  for (const [name, array, n] of [
    ['position', pos, 3],
    ['vel', vel, 3],
    ['start', start, 4],
  ])
    geo.setAttribute(name, new T.Float32BufferAttribute(array, n))
  geo.boundingSphere = new T.Sphere(new T.Vector3(0, 0, 0), 19)
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { clock, dusk: evening, surface: { value: surface }, res: { value: 720 } },
    vertexShader: `
   attribute vec4 start;attribute vec3 vel;
   uniform float clock,res,dusk,surface;
   varying vec3 tint;
   varying float fade;
   void main(){
    float f=fract(clock/start.y+start.x);
    float t=start.y*f;
    vec3 p=position+vel*t;
    float beat=1.+.08*sin(1.24*(clock-t)+start.w);
    p.y+=t*(vel.y*(beat-1.)-4.905*t);
    vec4 q=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*q;
    gl_PointSize=clamp(start.z*res*(.55+f)/-q.z,1.15,14.);
    tint=mix(vec3(.81,1.,1.11),vec3(.22,.75,1.31)+.27*cos(clock+start.w+vec3(.1,.4,1.)),dusk);
    fade=(.92-.58*f)*smoothstep(surface,surface+.33,p.y);
   }`,
    fragmentShader: `varying vec3 tint;varying float fade;
   void main(){
     gl_FragColor=vec4(tint,fade*(1.-smoothstep(.06,.5,length(gl_PointCoord-.5))));
     #include <colorspace_fragment>
   }`,
  })
  const o = new T.Points(geo, m)
  o.onBeforeRender = (renderer) => {
    m.uniforms.res.value = renderer.domElement.height
  }
  scene.add(inSummer(o))
}

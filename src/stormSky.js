// A thunderstorm over Aragats: low clouds, rain that moves with you, and lightning.
import * as T from 'three'
import { chance } from './aragatsGround.js'
import { damp } from './engine.js'
import { thunder } from './sound.js'

const { PI, abs, cos, hypot, max, min, sin } = Math

function drops(phone) {
  const n = phone ? 900 : 2200, position = new Float32Array(n * 6), end = new Float32Array(n * 2)
  for (let i = 0; i < n; i++)
    for (let e = 0; e < 2; e++) {
      for (let k = 0; k < 3; k++) position[i * 6 + e * 3 + k] = chance(i, k, 611)
      end[i * 2 + e] = e
    }
  const g = new T.BufferGeometry(), time = { value: 0 }, level = { value: 0 }
  g.setAttribute('position', new T.BufferAttribute(position, 3))
  g.setAttribute('end', new T.BufferAttribute(end, 1))
  const m = new T.LineSegments(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { time, level },
    vertexShader: `uniform float time; attribute float end; varying float seen;
      void main(){
        vec3 span=vec3(26.,16.,26.), fall=vec3(2.6,-15.-5.*position.x,1.1);
        vec3 d=mod(position*span+fall*time-cameraPosition+.5*span,span)-.5*span;
        float far=length(d);
        seen=(1.-smoothstep(8.,13.,far))*smoothstep(.8,2.4,far)*(1.-end*.8);
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(d-fall*end*.032),1.);
      }`,
    fragmentShader: `uniform float level; varying float seen;
      void main(){ gl_FragColor=vec4(.72,.79,.86,seen*level*.5); }`,
  }))
  m.frustumCulled = false
  m.visible = false
  return { m, time, level }
}

export function stormSky({ scene, share, sun, sky, phone, ground }) {
  const rain = drops(phone), clear = { haze: share.haze.value.clone(), sun: sun.intensity, sky: sky.intensity, fog: scene.fog.density, color: sky.color.clone() }
  const grey = new T.Color(0x56606b), cold = new T.Color(0x8fa2b8)
  scene.add(rain.m)
  const bolt = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: new T.Color(5, 5.4, 6.5), fog: false, side: T.DoubleSide, transparent: true }))
  bolt.frustumCulled = false
  bolt.visible = false
  scene.add(bolt)
  let life = 0, wait = 4, strikes = 0, rumble = []
  // A crooked line from the cloud to the ground, with two branches.
  function strike(eye, close = false) {
    strikes++
    const a = chance(strikes, 621) * PI * 2, d = close ? 60 + chance(strikes, 622) * 40 : 350 + chance(strikes, 622) * 900
    const x = eye.x + cos(a) * d, z = eye.z + sin(a) * d, y = ground.height(x, z), high = 420, v = [], side = [-sin(a), cos(a)], w = 0.25 + d * 0.0019
    const branch = (px, py, pz, down, thick, seed) => {
      const steps = 16
      for (let i = 0; i < steps; i++) {
        const j = (k) => (chance(strikes, seed + i, k) - 0.5) * high * 0.085
        const last = seed === 1 && i === steps - 1, qx = last ? x : px + j(1), qz = last ? z : pz + j(2), qy = py - down / steps
        const s = thick * (1 - (i / steps) * 0.5)
        for (const [cx, cy, cz, e] of [[px, py, pz, -s], [px, py, pz, s], [qx, qy, qz, s], [px, py, pz, -s], [qx, qy, qz, s], [qx, qy, qz, -s]]) v.push(cx + side[0] * e, cy, cz + side[1] * e)
        if (seed === 1 && (i === 5 || i === 9)) branch(qx, qy, qz, down * 0.3, thick * 0.45, 40 * i)
        ;[px, py, pz] = [qx, qy, qz]
      }
    }
    branch(x + (chance(strikes, 623) - 0.5) * 120, y + high, z + (chance(strikes, 624) - 0.5) * 120, high, w, 1)
    bolt.geometry.setAttribute('position', new T.Float32BufferAttribute(v, 3))
    bolt.visible = true
    life = 0.42
    rumble.push([close ? 0.05 : min(2.6, d / 340), close ? 1 : max(0.25, 1 - d / 1500)])
  }
  const weather = {
    level: 0, target: 0, flash: 0, strike,
    // Quiet between strokes when a mission wants to time them itself.
    hold: false,
    clear() {
      weather.level = weather.target = weather.flash = 0
      weather.hold = false
      rumble = []
      life = 0
      apply(0)
    },
    update(dt, t, eye) {
      if (!weather.level && !weather.target && !life) return
      const gap = weather.target - weather.level
      weather.level += Math.sign(gap) * min(abs(gap), dt * 0.045)
      if (weather.level > 0.5 && !weather.hold && (wait -= dt) < 0) {
        wait = 5 + chance(strikes, 625) * 7
        strike(eye)
      }
      rumble = rumble.filter((r) => (r[0] -= dt) > 0 || void thunder(r[1]))
      life = max(0, life - dt)
      // Two or three strokes through one channel.
      weather.flash = life ? life * 2.2 * (sin(life * 46) > -0.2 ? 1 : 0.25) : damp(weather.flash, 0, 12, dt)
      if (weather.flash < 0.002) weather.flash = 0
      bolt.visible = life > 0 && sin(life * 46) > -0.2
      apply(t)
    },
  }
  function apply(t) {
    const k = weather.level, f = weather.flash
    share.storm.value = k
    share.flash.value = f
    share.haze.value.copy(clear.haze).lerp(grey, k)
    scene.fog.color.copy(share.haze.value)
    scene.fog.density = clear.fog + k * k * 0.0009
    sun.intensity = clear.sun * (1 - k * 0.94)
    sky.color.copy(clear.color).lerp(cold, k)
    sky.intensity = clear.sky * (1 - k * 0.42) + f * 3.2
    rain.level.value = max(0, (k - 0.35) / 0.65)
    rain.time.value = t % 600
    rain.m.visible = k > 0.36
  }
  return weather
}

import * as T from 'three'
import { renderer, paint } from './engine.js'
import { venueMusic, stopVenue, venueBeat, jetChime, soundscape } from './sound.js'
import { fountains } from './arenaJets.js'
const tau = 2 * Math.PI
const colors = [0x17d4fb, 0xff4169, 0xffac40, 0x9465ff]
const tint = (hex) => new T.Color(hex)
const basic = (c) => new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })
function theatre() {
  const stage = new T.Scene()
  stage.background = tint(0x09081d)
  const eye = new T.PerspectiveCamera(51, 1, 0.05, 100)
  const shape = (geo, m, x, y, z) => {
    const g = new T.Mesh(geo, m?.isMaterial ? m : basic(m))
    g.position.set(x, y, z)
    stage.add(g)
    return g
  }
  const ring = (r, h, d, c) => shape(new T.CylinderGeometry(r, r, d, 128, 1, true), c, 0, h, 0)
  // A ring of burgundy stalls, radial aisles, two balconies and the
  // lighting bridge. All seats, spectators and stair lights are batched.
  const pieces = new Map(),
    obj = new T.Object3D()
  let seed = 617
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  function add(k, c, x, y, z, w, h, d, a = 0, tilt = 0) {
    obj.position.set(x, y, z)
    obj.rotation.set(tilt, a, 0, 'YXZ')
    obj.scale.set(w, h, d)
    obj.updateMatrix()
    if (!pieces.has(k)) pieces.set(k, [])
    pieces.get(k).push([obj.matrix.clone(), tint(c)])
  }
  const dot = (c, x, y, z, d) => add('sphere', c, x, y, z, d, d, d)
  for (let j = 0; j < 17; j++) {
    const r = 11.64 + j * 0.849,
      h = 0.344 + j * 0.488
    ring(r, h - 0.247, 0.521, j % 4 ? 0x251627 : 0x372138)
    ring(r - 0.016, h - 0.044, 0.034, 0xbc773e)
    const n = 112 + Math.floor(j / 3) * 16
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n,
        x = Math.sin(a),
        z = Math.cos(a)
      if (i % (n / 16) === 0) {
        dot(0xffc451, x * r, h + 0.058, z * r, 0.085)
        continue
      }
      add(
        'box',
        rand() < 0.35 ? 0x531533 : 0x36132b,
        x * (r + 0.314),
        h + 0.564,
        z * (r + 0.314),
        0.542,
        0.884,
        0.174,
        a,
        -0.094,
      )
      if (rand() < 0.15) continue
      const y = h + 1.05 + rand() * 0.122
      add(
        'sphere',
        [0x39243a, 0x5b3440, 0x172546, 0x101226, 0x452033, 0x202045][i % 6],
        x * r,
        y - 0.428,
        z * r,
        0.533,
        0.741,
        0.322,
        a,
      )
      add('sphere', rand() > 0.65 ? 0x71443f : 0x342438, x * r, y, z * r, 0.224, 0.293, 0.244, a)
      dot(0x201724, x * r, y + 0.08, z * r, 0.233)
      if (rand() > 0.908) dot(0x82b3f4, x * (r - 0.318), y + 0.038, z * (r - 0.318), 0.062)
    }
  }
  ring(26.18, 11, 23, 0x150f27)
  for (let h of [9.68, 14.39]) {
    ring(24.96, h, 1.472, 0x48192e)
    for (let v of [-0.686, 0.747]) ring(24.888, h + v, 0.082, 0xde8a42)
    for (let i = 0; i < 96; i++) {
      const a = (tau * i) / 96,
        x = Math.sin(a),
        z = Math.cos(a)
      add('box', 0x48283b, 25 * x, h + 2.83, 25 * z, 0.189, 4.174, 0.384, a)
      for (let s of [-1, 1]) add('box', 0x8f6446, x * 24.85, h, z * 24.85, 0.076, 1.549, 0.077, a, s * 0.02)
      if (i % 4 === 0) dot(0xffc86c, 24.14 * x, h + 1.659, 24.14 * z, 0.128)
    }
  }
  const leds = paint(2048, 192, (c, w, h) => {
    c.fillStyle = '#201128'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#ffc583'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = '700 82px "Noto Sans Armenian",sans-serif'
    c.fillText('Ա Ր Ա Ք Ս      ✦      A R A X     /     Ե Ր Ե Վ Ա Ն', w / 2, h / 2)
    c.fillStyle = '#d77d58'
    for (let j of [6, h - 12]) c.fillRect(0, j, w, 5)
  })
  leds.wrapS = T.RepeatWrapping
  leds.repeat.x = -7
  ring(24.71, 9.686, 1.341, new T.MeshBasicMaterial({ map: leds, side: T.DoubleSide }))
  for (let i = 0; i < 48; i++) {
    const a = (tau * i) / 48,
      x = Math.sin(a),
      z = Math.cos(a)
    add('box', 0x251f30, 11.73 * x, 20, 11.73 * z, 0.167, 0.294, 25, a)
    for (let r of [8.61, 15.88, 22.2]) {
      add('box', 0x251f30, x * r, 18.878, z * r, 0.466, 0.712, 0.453, a)
      dot(i % 2 ? 0xffbd6b : 0x7e9eff, x * r, 18.483, z * r, 0.242)
    }
    for (let k = 0; k < 3; k++)
      dot(i % 3 ? 0x49cee1 : 0xffbd58, x * 10.32, 0.196 + k * 0.092, z * 10.32, 0.059)
  }
  for (let [k, mats] of pieces) {
    const g = k === 'box' ? new T.BoxGeometry() : new T.SphereGeometry(0.5, 7, 5)
    const mesh = new T.InstancedMesh(g, basic(0xffffff), mats.length)
    mats.forEach(([p, c], i) => {
      mesh.setMatrixAt(i, p)
      mesh.setColorAt(i, c)
    })
    stage.add(mesh)
  }
  for (let [r, h, d, c] of [
    [10.551, 0.123, 0.236, 0x1d2341],
    [10.348, 0.22, 0.048, 0x45e1f9],
    [10.58, 0.26, 0.084, 0xd9a060],
    [10.585, 0.429, 0.062, 0xf8c274],
    [11.184, 0.312, 0.134, 0x4b203c],
  ])
    ring(r, h, d, c)
  const water = new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, beat: { value: 0 } },
    side: T.DoubleSide,
    vertexShader:
      'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 p;uniform float time,beat;
  void main(){
   float r=length(p),a=atan(p.y,p.x);
   float caustic=.5+.5*sin(5.1*r+7.*sin(a*5.+time)+3.*sin(p.y*9.+time*3.)-2.*time);
   float ring=exp(-abs(r-7.43)*3.)+.65*exp(-abs(r-5.2)*4.)+.86*exp(-abs(r-1.31)*1.2);
   vec3 hue=.52+.47*cos(vec3(.2,2.95,4.72)+a*3.+time*.52+.38*caustic);
   gl_FragColor=vec4(vec3(.008,.011,.059)+(.078+.07*caustic+.64*ring+.21*beat)*hue,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`,
  })
  shape(new T.CircleGeometry(10.51, 128), water, 0, 0.014, 0).rotation.x = -Math.PI / 2
  const beams = []
  for (let k = 0; k < 16; k++) {
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { col: { value: tint(colors[k % 4]) }, opacity: { value: 0.071 } },
      vertexShader:
        'varying float v;void main(){v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'uniform vec3 col;uniform float opacity; varying float v;void main(){gl_FragColor=vec4(col,opacity*(.15+v*v));}',
    })
    const a = (k * tau) / 16
    beams.push(shape(new T.CylinderGeometry(0.084, 1.88, 1, 24, 1, true), m, 0, 0, 0))
    beams[k].userData.anchor = new T.Vector3(Math.sin(a) * 15.88, 18.48, Math.cos(a) * 15.88)
  }
  return { eye, stage, beams, water }
}
function spray(stage) {
  const rows = 100,
    count = rows * 211
  const g = new T.BufferGeometry(),
    pos = new Float32Array(count * 3),
    col = new Float32Array(count * 3)
  g.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage))
  g.setAttribute('shade', new T.BufferAttribute(col, 3).setUsage(T.DynamicDrawUsage))
  const m = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    vertexShader: `attribute vec3 shade;varying vec3 v;
   void main(){v=shade;vec4 p=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*p;gl_PointSize=clamp(99./max(.1,-p.z),1.34,9.5);}`,
    fragmentShader: `varying vec3 v;void main(){
   vec2 q=gl_PointCoord-.5;float a=max(0.,1.-4.*dot(q,q));
   gl_FragColor=vec4(v,a*a*.793);}`,
  })
  const particles = new T.Points(g, m)
  particles.frustumCulled = false
  stage.add(particles)
  const palette = colors.map(tint)
  const jets = fountains(),
    tmp = [0, 0, 0, 0],
    rgb = new T.Color()
  return {
    jets,
    tick(t, beat) {
      jets.update(t, beat)
      for (let i = 0; i < rows; i++) {
        const group = i < 52 ? 0 : i < 84 ? 1 : 2,
          k = i % 4
        const hue =
          (0.535 + 0.136 * group - 0.028 * k + 0.132 * Math.cos(t * 0.413 + i * 0.332) + 0.017 * t) % 1
        rgb.setHSL(hue, 0.883, 0.538)
        for (let j = 0; j < 211; j++) {
          const phase = (t / 3.43 + (j + 0.353 * i) / 211) % 1
          const [x, y, z, burst] = jets.jet(
            t,
            i - (group === 0 ? 0 : group === 1 ? 52 : 84),
            j,
            group,
            phase,
            tmp,
          )
          let idx = (i * 211 + j) * 3
          const visible = y > -0.041 && x * x + z * z < 108.6
          pos[idx] = x
          pos[idx + 1] = visible ? y + 0.094 : -1.1
          pos[idx + 2] = z
          const strength = visible ? 0.917 + beat * 0.44 : 0
          const sparkle = 0.085 + 0.061 * Math.sin(41 * i + 17 * j) + burst * 0.043
          const flash = Math.max(0, Math.min(1, (burst - 2.08) * 0.29)),
            accent = palette[k]
          col[idx] = (rgb.r * (1 - flash) + accent.r * flash + sparkle) * strength
          col[idx + 1] = (rgb.g * (1 - flash) + accent.g * flash + sparkle) * strength
          col[idx + 2] = (rgb.b * (1 - flash) + accent.b * flash + sparkle) * strength
        }
      }
      g.attributes.position.needsUpdate = g.attributes.shade.needsUpdate = true
    },
  }
}

// A seated, interactive performance. The street scene stays loaded at
// the door, including the car, camera heading and on-foot route.
export function arenaPerformance() {
  let hall = null,
    open = false,
    view = 0,
    t = 0,
    beat = 0,
    hidden = false
  const panel = document.createElement('div')
  panel.id = 'arax'
  panel.hidden = true
  document.body.appendChild(panel)
  panel.innerHTML = `<div class="program"><small>ԵՐԵՎԱՆ   /   TASHIR ARENA</small><b>Արաքս <i>ARAX</i></b><span>Dhol · Mihran Badoyan</span></div>
  <div class="controls"><span>Play the jets</span>${colors.map((c, i) => '<button data-code="Digit' + (i + 1) + '" style="--jet:#' + c.toString(16).padStart(6, '0') + '">' + (i + 1) + '</button>').join('')}<button data-code="KeyQ">Q　View</button><button data-code="KeyP">P　Photo</button><button data-code="KeyE">E　Leave</button></div>`
  const buttons = [...panel.querySelectorAll('button')]
  for (let b of buttons)
    b.onclick = () => {
      b.blur()
      press(b.dataset.code)
    }
  renderer.domElement.addEventListener('pointerdown', () => {
    if (open && hidden) press('KeyP')
  })
  function press(k) {
    if (!open) return
    if (k === 'KeyP') {
      hidden = !hidden
      panel.hidden = hidden
    }
    if (k === 'KeyQ') view = (view + 1) % 3
    if (k === 'KeyE' || k === 'Escape') close()
    const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(k)
    if (i >= 0) {
      hall.spray.jets.play(i, t)
      jetChime(i)
    }
  }
  function close() {
    if (!open) return
    open = false
    panel.hidden = true
    document.getElementById('hud').hidden = false
    stopVenue()
  }
  const target = new T.Vector3(),
    direction = new T.Vector3(),
    up = new T.Vector3(0, 1, 0)
  return {
    get active() {
      return open
    },
    begin() {
      if (!hall) {
        hall = theatre()
        hall.spray = spray(hall.stage)
      }
      open = true
      view = 0
      hidden = false
      document.getElementById('hud').hidden = true
      panel.hidden = false
      venueMusic('dhol')
    },
    close,
    press,
    tick(dt) {
      t += dt
      beat += (venueBeat() - beat) * (1 - Math.exp(-dt * 14))
      soundscape(dt, 0, false, 0.26, true, true)
      hall.spray.tick(t, beat)
      const { eye, stage, water, beams } = hall
      water.uniforms.time.value = t
      water.uniforms.beat.value = beat
      for (let i = 0; i < 4; i++) buttons[i].classList.toggle('lit', t - hall.spray.jets.times[i] < 0.71)
      for (let [k, b] of beams.entries()) {
        const a = (k * tau) / beams.length + 0.57 * Math.sin(t * 0.63 + Math.floor(k / 4))
        target.set(Math.sin(a) * 5, 0.22, Math.cos(a) * 5)
        const anchor = b.userData.anchor
        direction.subVectors(anchor, target)
        b.position.lerpVectors(anchor, target, 0.5)
        b.scale.y = direction.length()
        b.quaternion.setFromUnitVectors(up, direction.normalize())
        b.material.uniforms.opacity.value = 0.118 + 0.164 * beat + 0.06 * Math.cos(k * 0.492 + t * 1.67)
        b.material.uniforms.col.value.setHSL((0.49 + 0.14 * Math.sin(k * 0.471) + 0.028 * t) % 1, 0.884, 0.56)
      }
      eye.aspect = renderer.domElement.width / renderer.domElement.height
      if (view === 0) eye.position.set(1.86, 7.68, 20.26)
      if (view === 1)
        eye.position.set(Math.sin(0.22 * t) * 15.58, 3.95 + Math.sin(0.612 * t), Math.cos(0.22 * t) * 15.58)
      if (view === 2) eye.position.set(-2, 19.3, 6.9)
      eye.lookAt(0, view === 2 ? 1.25 : 4.34, 0)
      eye.fov = Math.max(view === 2 ? 62 : view === 1 ? 58 : 54, Math.min(91, 71 / eye.aspect))
      eye.updateProjectionMatrix()
      renderer.render(stage, eye)
    },
  }
}

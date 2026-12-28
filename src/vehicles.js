import * as T from 'three'
import { mesh, paint, std, PI, models, autos } from './engine.js'
import { evening } from './squareShow.js'
import { rearTrim } from './coachwork.js'
import { trafficGeometry } from './trafficGeometry.js'
import { useSkylineFinish } from './carFinish.js'
export { neighborhoodCars } from './parkingPlan.js'

// Rear and front bumper offsets measured in the local space of each model.
const tags = [
  [2.3, 0.586, 2.334, 0.46],
  [2.445, 0.624, 2.415, 0.462],
  [2.056, 0.547, 2.057, 0.546],
  [2.3, 0.586, 2.334, 0.46],
  [2.321, 0.878, 2.333, 0.57],
  [2.321, 0.878, 2.333, 0.57],
  [2.3, 0.586, 2.334, 0.46],
]
const backing = new T.BoxGeometry(0.535, 0.115, 0.021)
const plateGeometry = new T.PlaneGeometry(0.531, 0.111)
const frameMaterial = new T.MeshStandardMaterial({ color: 0x212225 })
export function registration(group, i, id, offsets = null) {
  if (!offsets) group.add(rearTrim(i))
  const letters = ['AM', 'YY', 'TT', 'EV', 'LO', 'OO', 'VA', 'DD', 'GG', 'LU', 'SS', 'MA']
  const number =
    10 +
    ((id * 37 + 9) % 90) +
    ' ' +
    letters[id % letters.length] +
    ' ' +
    String((id * 127 + 238) % 1000).padStart(3, '0')
  const plate = paint(384, 82, (ctx, w, h) => {
    ctx.fillStyle = '#17181a'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#f6f6ef'
    ctx.fillRect(4, 4, w - 8, h - 8)
    ;['#d72021', '#1248a0', '#e7a032'].forEach((c, j) => {
      ctx.fillStyle = c
      ctx.fillRect(10, 15 + j * 7, 38, 7)
    })
    ctx.fillStyle = '#111'
    ctx.font = 'bold 23px sans-serif'
    ctx.fillText('AM', 11, 65)
    ctx.font = '700 72px "Barlow Condensed"'
    ctx.save()
    ctx.translate(58, 66)
    ctx.scale(Math.min(9, 310 / ctx.measureText(number).width), 1)
    ctx.fillText(number, 0, 0)
    ctx.restore()
    ctx.fillStyle = '#808186'
    for (const x of [169, 265]) {
      ctx.beginPath()
      ctx.arc(x, 40, 3, 0, Math.PI * 2)
      ctx.fill()
    }
  })
  const m = std(0xffffff, { map: plate })
  const [rear, y, front, h] = offsets ?? tags[i]
  for (const k of [-1, 1]) {
    const back = mesh(
      backing,
      frameMaterial,
      0,
      k < 0 ? y : h,
      k * (k < 0 ? rear : front) - k * 0.011,
      false,
      group,
    )
    const tag = mesh(plateGeometry, m, 0, back.position.y, back.position.z + k * 0.012, false, group)
    if (k < 0) tag.rotation.y = PI
  }
  return () => {
    m.dispose()
    plate.dispose()
  }
}
// One soft skyline for every window. Its direction follows the eye and
// the surface normal. Sampling this strip costs no additional scene passes.
function skyline() {
  const map = paint(1024, 256, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#6185ae')
    sky.addColorStop(0.44, '#c9d8e2')
    sky.addColorStop(0.78, '#ffdfbe')
    sky.addColorStop(1, '#30384b')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, w, h)
    for (let k = 0; k < 20; k++) {
      const x = k * 52 - 9,
        y = 78 + Math.round(68 * (0.5 + 0.5 * Math.sin(27 * k + 1)))
      ctx.fillStyle = ['#977f71', '#726971', '#676a75', '#b29682'][k % 4]
      ctx.fillRect(x, y, 51, h)
      ctx.fillRect(x + 7, y - 5, 17, 6)
      ctx.fillStyle = '#424753'
      ctx.fillRect(x, y, 52, 3)
      for (let a = 6; a < 50; a += 11)
        for (let b = y + 7; b < 213; b += 15) {
          ctx.fillStyle = (a + b + k) % 7 === 2 ? '#ebc187' : '#31394a'
          ctx.fillRect(x + a, b, 5, 9)
        }
      ctx.fillStyle = '#202935'
      ctx.fillRect(x, 187, 54, h)
    }
  })
  map.wrapS = T.RepeatWrapping
  return map
}

let glass, reflection
export const cityReflection = () => (reflection ??= skyline())
const paintFinish = { roughness: 0.30, metalness: 0.28 }

// Keep highlights in world space and the rocker-panel shading in model
// space. A taxi's paint pass runs before adding its door artwork.
export function bodyFinish(o) {
  const local = o.matrixWorld.clone()
  Object.assign(o.material, paintFinish)
  if (o.material.isMeshPhysicalMaterial) {
    o.material.clearcoat = Math.min(o.material.clearcoat, 0.42)
    o.material.clearcoatRoughness = Math.max(o.material.clearcoatRoughness, 0.26)
  }
  o.material.onBeforeCompile = (shader) => {
    useSkylineFinish(shader, 'paint')
    shader.uniforms.toCar = { value: local }
    shader.uniforms.streetLight = { value: cityReflection() }
    shader.uniforms.night = evening
    shader.vertexShader =
      'uniform mat4 toCar; varying float panelY;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n panelY=(toCar*vec4(position,1.)).y;',
      )
    shader.fragmentShader =
      'uniform sampler2D streetLight; uniform float night; varying float panelY;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 eye=normalize(vViewPosition);
      vec3 r=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
      vec3 tint=texture2D(streetLight,vec2(equirectUv(r).x,clamp(r.y*.83+.33,0.,1.)),2.4+skylineFinish.y).rgb;
      float edge=1.-max(0.,dot(eye,normal));
      float shade=smoothstep(.29,1.28,panelY);
      outgoingLight*=mix(vec3(.54,.56,.61),vec3(1.),shade);
      outgoingLight+=tint*(.048+.28*edge*edge)*mix(1.,.18,night)*skylineFinish.x;
      #include <opaque_fragment>
    `,
      )
  }
}

export function tintedGlass() {
  if (glass) return glass
  glass = std(0x233348, { metalness: 0.38, roughness: 0.22, side: T.DoubleSide })
  glass.onBeforeCompile = (shader) => {
    useSkylineFinish(shader, 'glass')
    shader.uniforms.streetLight = { value: cityReflection() }
    shader.uniforms.night = evening
    shader.fragmentShader =
      'uniform sampler2D streetLight; uniform float night;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 eye=normalize(vViewPosition);
      vec3 reflected=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
      vec2 skylineUV=vec2(equirectUv(reflected).x,clamp(reflected.y*.94+.126,0.,1.));
      vec3 windows=texture2D(streetLight,skylineUV,1.75+skylineFinish.y).rgb;
      float glint=1.-clamp(dot(normal,eye),0.,1.);
      outgoingLight+=windows*(.094+.27*glint*glint)*mix(1.,.19,night)*skylineFinish.x;
      #include <opaque_fragment>
    `,
      )
  }
  return glass
}
let trafficParts, trim
// The red car of the story from further away.
export function trafficCar(color, brake, headlamps) {
  trafficParts ??= trafficGeometry(models[autos[1]].scene, tags[0])
  const result = new T.Group()
  for (const [part, geometry] of trafficParts) {
    let m
    if (part === 'trim') {
      m = trim ??= std(0xffffff, { vertexColors: true, metalness: 0.32, roughness: 0.38, side: T.DoubleSide })
    } else if (part === 'paint') {
      m = std(color ?? 0xf0f0f0, paintFinish)
      m.name = 'paint_traffic'
    } else {
      m = std(0xffffff, { vertexColors: true, metalness: 0.2, roughness: 0.26 })
      if (part === 'head') headlamps.push(m)
      else brake.push(m)
    }
    const o = new T.Mesh(geometry, m)
    o.name = 'Traffic · ' + part
    o.castShadow = part === 'paint' || part === 'trim'
    o.receiveShadow = true
    result.add(o)
  }
  return result
}

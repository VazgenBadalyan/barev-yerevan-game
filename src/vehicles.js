import * as T from 'three'
import { mesh, paint, std, PI, models, autos } from './engine.js'
import { evening } from './squareShow.js'
import { firstLocal, localCar, localNames } from './yerevanMix.js'
import { rearTrim } from './coachwork.js'
import { trafficModel, trafficGeometry } from './trafficGeometry.js'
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
  ...localNames.map((_, i) => localCar(firstLocal + i).plate),
]
const backing = new T.BoxGeometry(0.535, 0.115, 0.021)
const plateGeometry = new T.PlaneGeometry(0.531, 0.111)
const frameMaterial = new T.MeshStandardMaterial({ color: 0x212225 })
export function registration(group, i, id, offsets = null) {
  if (!offsets && i < firstLocal) group.add(rearTrim(i))
  const letters = ['AM', 'YY', 'TT', 'EV', 'LO', 'OO', 'VA', 'DD', 'GG', 'LU', 'SS', 'MA']
  // Public transport has yellow plates with four figures.
  const bus = localCar(i)?.bus
  const number = bus ? 5000 + ((id * 37) % 990) + ' S' :
    10 +
    ((id * 37 + 9) % 90) +
    ' ' +
    letters[id % letters.length] +
    ' ' +
    String((id * 127 + 238) % 1000).padStart(3, '0')
  const plate = paint(384, 82, (ctx, w, h) => {
    ctx.fillStyle = '#17181a'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = bus ? '#f2b21b' : '#f6f6ef'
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
    ctx.scale(Math.min(bus ? 1.3 : 9, 310 / ctx.measureText(number).width), 1)
    ctx.fillText(number, 0, 0)
    ctx.restore()
    ctx.fillStyle = '#808186'
    if (!bus) for (const x of [169, 265]) {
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
const taxiBase = new T.BoxGeometry(0.56, 0.045, 0.23)
const taxiSign = new T.BoxGeometry(0.52, 0.136, 0.185)
const baseColor = new T.MeshStandardMaterial({ color: 0x181819 })
let wrap, roofSign
export function taxi(group, i = 1) {
  // The older saloon has fuller doors than the cars measured from life.
  const local = localCar(i),
    top = local ? local.roof - 0.012 : 1.462,
    flank = local ? '.62' : '.84'
  if (!wrap) {
    wrap = paint(1024, 320, (c, w, h) => {
      c.fillStyle = '#f7f6ef'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#16191b'
      c.beginPath()
      c.moveTo(0, h)
      c.lineTo(144, 0)
      c.lineTo(372, h)
      c.fill()
      c.fillStyle = '#ffc615'
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(361, 0)
      c.lineTo(332, 149)
      c.lineTo(181, 224)
      c.lineTo(0, 150)
      c.fill()
      c.fillStyle = '#101112'
      for (let y = 0; y < 2; y++)
        for (let j = 0; j < 5; j++) if ((j + y) % 2 === 0) c.fillRect(89 + j * 34, 42 + y * 34, 34, 34)
      c.font = '700 74px "Inter Variable"'
      c.fillText('Երևան', 526, 151, 292)
      c.fillStyle = '#f6b51c'
      c.fillRect(836, 85, 141, 73)
      c.fillStyle = '#121410'
      c.font = '700 50px "Inter Variable"'
      c.fillText('GG', 865, 139)
    })
    roofSign = std(0xffffff, {
      map: paint(256, 64, (c, w, h) => {
        c.fillStyle = '#ffc620'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#161718'
        c.font = '700 57px "Inter Variable"'
        c.textAlign = 'center'
        c.fillText('TAXI', 128, 53)
      }),
    })
  }
  // Sample the graphics directly on the doors so they follow the metal
  // through suspension travel, steering and collisions.
  group.updateMatrixWorld(true)
  group.traverse((o) => {
    if (!o.isMesh || !/^paint/.test(o.material.name)) return
    const body = o.matrixWorld.clone()
    const paintPass = o.material.onBeforeCompile
    // Cars with other doors need a program of their own.
    o.material.customProgramCacheKey = () => 'taxi' + flank
    o.material.onBeforeCompile = (shader, renderer) => {
      paintPass.call(o.material, shader, renderer)
      shader.uniforms.body = { value: body }
      shader.uniforms.livery = { value: wrap }
      shader.vertexShader =
        'varying vec3 door; uniform mat4 body;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n door=(body*vec4(position,1.)).xyz;',
        )
      shader.fragmentShader =
        'varying vec3 door; uniform sampler2D livery;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
       #include <map_fragment>
       if(abs(door.x)>${flank} && door.z>-1.04 && door.z<1.06 && door.y>.304 && door.y<.954){
        vec2 uvDoor=(door.zy+vec2(1.04,-.304))/vec2(2.10,.65);
        if(door.x>0. && uvDoor.x>.48)uvDoor.x=1.48-uvDoor.x;
        diffuseColor.rgb=texture2D(livery,uvDoor).rgb;
       }`,
        )
    }
  })
  mesh(taxiBase, baseColor, 0, top, -0.14, true, group)
  mesh(taxiSign, roofSign, 0, top + 0.086, -0.14, true, group)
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
const trafficParts = new Map()
let trim
export function trafficCar(i, color, cab, brake, headlamps) {
  const kind = trafficModel[i]
  if (!trafficParts.has(kind))
    trafficParts.set(kind, trafficGeometry(models[autos[kind]].scene, tags[kind], kind === 4))
  const result = new T.Group()
  for (const [part, geometry] of trafficParts.get(kind)) {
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
  if (cab) taxi(result, i)
  return result
}

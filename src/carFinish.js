// Lacquer, rubber, chrome and see-through glass for hand-built cars. The shapes
// carry their own colour and finish, so one material draws a whole car.
import * as T from 'three'

// The painted street that shines in the panels, and how dark it is outside.
// The game sets both. Without them a car still has its own colours.
const street = { map: { value: null }, night: { value: 0 } }
let painted = () => null
export function shineOf(map, night) {
  painted = map
  street.night = night
}
// Strength and extra texture blur for the painted building reflections.
const skylineFinish = {
  paint: { value: new T.Vector2(0.45, 1.1) },
  glass: { value: new T.Vector2(0.58, 0.8) },
}
export function useSkylineFinish(shader, surface) {
  shader.uniforms.skylineFinish = skylineFinish[surface]
  shader.fragmentShader = 'uniform vec2 skylineFinish;\n' + shader.fragmentShader
}
const share = (shader, surface) => {
  street.map.value ??= painted()
  shader.uniforms.streetLight = street.map
  shader.uniforms.night = street.night
  useSkylineFinish(shader, surface)
}
const mirrored = `
  vec3 toEye=normalize(vViewPosition);
  vec3 bounce=inverseTransformDirection(reflect(-toEye,normal),viewMatrix);
  float rimmed=1.-clamp(dot(toEye,normal),0.,1.);`

export function finish(extra = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, ...extra })
  m.onBeforeCompile = (shader) => {
    share(shader, 'paint')
    shader.vertexShader =
      'attribute vec3 finish; varying vec3 vFinish; varying vec3 vCar;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vCar=position; vFinish=finish;')
    shader.fragmentShader =
      'uniform sampler2D streetLight; uniform float night; varying vec3 vFinish; varying vec3 vCar;\n' +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          float lacquer=step(.5,vFinish.z), dirt=0.;
          if(lacquer>.5){
            // Road dust: thick on the sills and behind the wheels, none higher up.
            float wave=.05*sin(vCar.z*3.1+.6)*sin(vCar.z*1.7+1.)+.02*sin(vCar.z*11.+vCar.x*5.);
            float thrown=.13*exp(-pow((vCar.z-.52)*3.4,2.))+.15*exp(-pow((vCar.z+1.62)*4.,2.));
            dirt=1.-smoothstep(.36,.74+thrown,vCar.y+wave);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.255,.21),dirt*dirt*.62);
          }`,
        )
        .replace(
          '#include <metalnessmap_fragment>',
          '#include <metalnessmap_fragment>\n roughnessFactor=min(1.,vFinish.y+dirt*.55); metalnessFactor=vFinish.x;',
        )
        .replace(
          '#include <opaque_fragment>',
          `${mirrored}
          float polish=1.-roughnessFactor;
          vec3 town=texture2D(streetLight,vec2(equirectUv(bounce).x,clamp(bounce.y*.83+.33,0.,1.)),mix(1.8,3.8,roughnessFactor)+skylineFinish.y).rgb*mix(1.,.18,night)*skylineFinish.x;
          if(lacquer>.5){
            // Panels that lean down see the road, those that lean up see the sky.
            outgoingLight*=mix(vec3(.6,.6,.62),vec3(1.),smoothstep(.3,.95,vCar.y));
            outgoingLight*=mix(vec3(.8,.785,.77),vec3(1.),smoothstep(-.34,.2,bounce.y));
            outgoingLight+=town*(.035+.34*rimmed*rimmed)*polish;
          }else outgoingLight+=town*polish*polish*(.05+.3*rimmed*rimmed+.3*vFinish.x*vColor.rgb);
          #include <opaque_fragment>`,
        )
  }
  m.customProgramCacheKey = () => 'hand-built car'
  return m
}
let panes
export function clearGlass() {
  if (panes) return panes
  panes = new T.MeshStandardMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    roughness: 0.07,
    metalness: 0,
  })
  panes.onBeforeCompile = (shader) => {
    share(shader, 'glass')
    shader.fragmentShader =
      'uniform sampler2D streetLight; uniform float night;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `${mirrored}
        rimmed*=rimmed;
        vec3 town=texture2D(streetLight,vec2(equirectUv(bounce).x,clamp(bounce.y*.94+.126,0.,1.)),1.4+skylineFinish.y).rgb*mix(1.,.19,night)*skylineFinish.x;
        float cover=min(1.,diffuseColor.a+.62*rimmed);
        outgoingLight=(reflectedLight.directSpecular+reflectedLight.indirectSpecular*.6+diffuseColor.rgb*.03+town*(.09+.6*rimmed))/max(cover,.2);
        diffuseColor.a=cover;
        #include <opaque_fragment>`,
      )
  }
  panes.customProgramCacheKey = () => 'see-through car glass'
  return panes
}

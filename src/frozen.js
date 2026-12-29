import { winter } from './season.js'

// The still water of a basin turns to ice in winter, with snow blown over it.
// The drifts are uneven spots, no waves.
export const driftGLSL = `
float iceDice(vec2 p){ p=mod(p,289.); return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float iceSpots(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(iceDice(i),iceDice(i+vec2(1.,0.)),f.x),mix(iceDice(i+vec2(0.,1.)),iceDice(i+1.),f.x),f.y); }
float drifts(vec2 p){ p=mat2(.8,.6,-.6,.8)*p;
  return smoothstep(.36,.66,.55*iceSpots(p*.38)+.30*iceSpots(p*.93+7.)+.15*iceSpots(p*2.9+3.)); }
`
export const iceGLSL = `
  vec3 icy=(vec4(-vViewPosition,1.)*viewMatrix).xyz+cameraPosition;
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.34,.46,.55),vec3(.70,.78,.88),drifts(icy.xz)),winter);`
function ice(shader) {
  shader.uniforms.winter = winter
  shader.fragmentShader = 'uniform float winter;\n' + driftGLSL + shader.fragmentShader
    .replace('#include <color_fragment>', '#include <color_fragment>' + iceGLSL)
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance*=1.-winter;')
}
export function freezing(material) {
  material.onBeforeCompile = ice
  return material
}

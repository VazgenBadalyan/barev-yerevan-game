import { ShaderMaterial } from 'three'

// The photo of Ararat and of the city below it. From a street it stands at the very back,
// behind every building. From the Cascade, the Monument and the hills it stands about
// 670 metres away, so the real city takes over where ours turns into plain blocks.
//
// The colour of the hour is laid over the sky only where nothing stands in front, so a
// building behind the photo used to cut a blue daylight patch into the evening. The photo
// therefore brings that same colour along and is drawn after the sky.
export function araratView(sky, photo) {
  const { uniforms, vertexShader, fragmentShader } = sky.material
  const material = new ShaderMaterial({
    // The very same objects: the hour changes the sky and the photo together.
    uniforms: { ...uniforms, panorama: { value: photo }, heightBlend: { value: 0 }, fade: { value: 0 } },
    transparent: true,
    depthWrite: false,
    vertexShader: swap(
      swap(vertexShader, 'void main() {', 'uniform float heightBlend;varying vec2 p;\nvoid main() {\n p=uv;'),
      /gl_Position\.z = gl_Position\.w;.*/,
      'if(heightBlend<.5)gl_Position.z=gl_Position.w;',
    ),
    fragmentShader: swap(
      swap(fragmentShader, 'void main() {', 'uniform sampler2D panorama;uniform float heightBlend;uniform float fade;varying vec2 p;\nvoid main() {'),
      '#include <colorspace_fragment>',
      `#include <colorspace_fragment>
    vec4 air=gl_FragColor;
    vec3 rgb=texture2D(panorama,p).rgb;
    float open=smoothstep(.61,.852,p.y);
    float edge=smoothstep(0.,.18,p.x)*(1.-smoothstep(.815,1.,p.x));
    float haze=mix(smoothstep(.45,.535,p.y),smoothstep(.29,.51,p.y),heightBlend);
    vec3 fog=vec3(.86,.69,.54);
    vec3 col=mix(fog,rgb*vec3(1.14,1.02,.92),haze*.88+.12);
    col=mix(col,vec3(.716,.624,.591),heightBlend*(1.-smoothstep(.36,.52,p.y))*.63);
    // Seen from above, the first houses are close: less air in front of them, and
    // the low sun on their walls.
    float near=heightBlend*(1.-smoothstep(.43,.56,p.y));
    col*=mix(vec3(1.),vec3(1.04,.76,.58),near*smoothstep(.15,.88,citySunGlow));
    col=linearToOutputTexel(vec4(col,1.)).rgb;
    gl_FragColor=vec4(mix(col,air.rgb,air.a*(1.-.62*near)),edge*(1.-open)*(1.-fade));`,
    ),
  })
  sky.renderOrder = -11
  return material
}

function swap(shader, from, to) {
  const changed = shader.replace(from, to)
  if (changed === shader) throw new Error('The sky of three.js has changed: ' + from)
  return changed
}

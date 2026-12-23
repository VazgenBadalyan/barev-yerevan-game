import * as T from 'three'
import { winter } from './season.js'

export function snowfall(scene, phone) {
  let flakes
  function hide() {
    if (flakes) flakes.visible = false
  }
  function update(t, outside) {
    if (!outside || !winter.value) return hide()
    if (!flakes) {
      flakes = makeFlakes(phone)
      scene.add(flakes)
    }
    flakes.visible = true
    flakes.material.uniforms.time.value = t
  }
  return { hide, update }
}

// A box of flakes follows the camera. Wrap the *field*, not individual flakes
// in screen space, so looking around or driving produces real parallax.
function makeFlakes(phone) {
  const positions = new Float32Array((phone ? 1750 : 3200) * 3)
  let seed = 121
  for (let i = 0; i < positions.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    positions[i] = seed / 4294967296
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(positions, 3))
  const time = { value: 0 },
    height = { value: 0 }
  const flakes = new T.Points(
    geometry,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { time, height },
      vertexShader: `
      uniform float time, height;
      varying float opacity;
      void main(){
        vec3 span=vec3(32.,20.,32.);
        float speed=.66+.9*position.x;
        float phase=position.z*74.+time*speed;
        vec3 wind=vec3(.38*time+.34*sin(phase), -speed*time, .24*cos(phase));
        vec3 delta=mod(position*span+wind-cameraPosition+.5*span,span)-.5*span;
        vec3 eye=mat3(viewMatrix)*delta;
        float dist=length(delta);
        float size=height*projectionMatrix[1][1]*(.011+.021*position.y)/max(1.,-eye.z);
        opacity=(1.-smoothstep(10.,16.,dist))*smoothstep(.7,2.4,dist)*min(.9,size*.62);
        gl_Position=projectionMatrix*vec4(eye,1.);
        gl_PointSize=clamp(size,2.24,6.2);
      }`,
      fragmentShader: `
      varying float opacity;
      void main(){
        vec2 uv=gl_PointCoord-.5;
        gl_FragColor=vec4(.93,.96,1.,opacity*(1.-smoothstep(.025,.25,dot(uv,uv))));
      }`,
    }),
  )
  flakes.name = 'Snowfall'
  flakes.frustumCulled = false
  flakes.onBeforeRender = (renderer) => {
    height.value = renderer.domElement.height
  }
  return flakes
}

// Skip the orthographic bake so the shared cut-outs stay evergreen underneath.
export function frost(material) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.winter = winter
    shader.fragmentShader =
      'uniform float winter;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
       if (!isOrthographic) {
         float spruce=step(diffuseColor.r*.95,diffuseColor.g);
         float lightness=dot(diffuseColor.rgb,vec3(.23,.66,.11));
         diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.85,1.)*(.062+lightness*1.92),winter*spruce*.88);
       }`,
      )
  }
}

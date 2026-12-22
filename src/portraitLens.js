import * as T from 'three'
import { renderer, scene, camera } from './engine.js'

// Keep the face in focus and soften scenery behind a conversation. This pass
// is only needed during dialogue, so driving stays on the normal render path.
export function portraitLens() {
  const size = new T.Vector2()
  const view = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const target = new T.WebGLRenderTarget(1, 1, {
    type: renderer.extensions.has('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType,
    samples: Math.min(4, renderer.capabilities.maxSamples),
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  })
  const lens = new T.ShaderMaterial({
    uniforms: {
      photo: { value: target.texture },
      depth: { value: target.depthTexture },
      size: { value: size },
      near: { value: camera.near },
    },
    vertexShader: `varying vec2 coords;void main(){coords=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
    varying vec2 coords;
    uniform sampler2D photo,depth;
    uniform vec2 size;
    uniform float near;
    void main(){
      float defocus=smoothstep(1.54,4.5,near/max(.0001,1.-texture2D(depth,coords).x));
      vec3 color=texture2D(photo,coords).rgb;
      if(defocus>.01){
        // A circular aperture in screen space, with foreground rejection.
        vec2 axis=vec2(1.,0.);
        vec3 sum=color;
        float weight=1.;
        for(int i=1;i<=24;i++){
          axis=mat2(-.737369,-.67549,.67549,-.737369)*axis;
          vec2 tap=coords+axis*sqrt(float(i)/24.)*defocus*.009*vec2(size.y/size.x,1.);
          float w=smoothstep(1.55,2.1,near/max(.0001,1.-texture2D(depth,tap).x));
          sum+=texture2D(photo,tap).rgb*w;
          weight+=w;
        }
        color=sum/weight;
      }
      color*=1.-.45*dot(coords-.5,coords-.5);
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
    depthTest: false,
    depthWrite: false,
  })
  const plane = new T.Mesh(new T.PlaneGeometry(2, 2), lens)
  return () => {
    renderer.getDrawingBufferSize(size)
    target.setSize(size.x, size.y)
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.render(plane, view)
  }
}

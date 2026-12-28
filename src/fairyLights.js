import * as T from 'three'

// Baked positions with a small pulse in the vertex shader. No lights in the
// renderer's light list, no per-bulb JS updates, no full-screen bloom pass.
export function fairyLights(positions, bulbs, time, night) {
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('bulb', new T.Float32BufferAttribute(bulbs, 4))
  const height = { value: 0 }
  const points = new T.Points(
    geometry,
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      uniforms: { time, night, height },
      vertexShader: `
      uniform float time, night, height;
      attribute vec4 bulb;
      varying vec3 tint;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*eye;
        float phase=position.y*.76+position.x*2.3+position.z*4.;
        float pulse=.88+.12*sin(phase+time*2.7);
        float spark=pow(max(0.,sin(phase*7.+time*1.75)),28.);
        float size=bulb.w*height*.5*projectionMatrix[1][1]/max(.5,-eye.z);
        gl_PointSize=clamp(size*(pulse+.37*spark),2.,min(78.,13.+bulb.w*7.));
        tint=bulb.rgb*(pulse+.96*spark)*(.47+.59*night)*smoothstep(0.,2.,size)
             *(1.-smoothstep(215.,395.,-eye.z));
      }`,
      fragmentShader: `
      varying vec3 tint;
      void main(){
        vec2 uv=gl_PointCoord*2.-1.;
        float d=dot(uv,uv);
        float glow=max(0.,1.-d);
        float core=1.-smoothstep(.018,.126,d);
        gl_FragColor=vec4(tint*(core+glow*glow*.25),1.);
      }`,
    }),
  )
  points.name = 'Holiday lights'
  points.onBeforeRender = (renderer) => {
    height.value = renderer.domElement.height
  }
  return points
}

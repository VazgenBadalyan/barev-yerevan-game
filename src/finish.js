import * as T from 'three'

// The last step of every picture on a computer. The scene is drawn into a picture of
// its own first, together with how far away each pixel is. From that the graphics card
// works out where little light gets in: below balconies, in window reveals, under cars,
// where a wall meets the ground. Without it all of these look pasted on. Then the
// picture gets its contrast, like a photograph.
// Phones and slow computers draw straight to the screen or leave the corners out.
const picture = 'varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}'
const far = 170 // metres, beyond that no corners are looked for

const depthGLSL = `
 uniform highp sampler2D depth; uniform vec2 lens, range;
 float away(vec2 p){ return range.x*range.y/(range.y-texture2D(depth,p).x*(range.y-range.x)); }
`
const cornersGLSL = `
 varying vec2 at; uniform vec2 dot1;
 ${depthGLSL}
 vec3 place(vec2 p,float z){ return vec3((p*2.-1.)*lens*z,-z); }
 // In the middle of a pixel, or its distance belongs to a place next to it.
 vec2 middle(vec2 p){ return (floor(p/dot1)+.5)*dot1; }
 vec3 seen(vec2 p){ p=middle(p); return place(p,away(p)); }
 const float N=14.;
 void main(){
   vec2 here=middle(at);
   float z=away(here), share=min(z/${far.toFixed(1)},1.);
   vec2 packed_=vec2(floor(share*255.)/255.,fract(share*255.));
   if(z>${(far * 0.98).toFixed(1)}){ gl_FragColor=vec4(1.,packed_,1.); return; }
   vec3 p=place(here,z);
   // Which way the surface looks. Of two neighbours the one that lies on it. Close by
   // they are four centimetres away, or the gap of a car door would count as a wall.
   vec2 off=dot1*clamp(floor(.04/(z*lens.y*2.*dot1.y)),1.,14.);
   vec3 l=seen(here-vec2(off.x,0.)), r=seen(here+vec2(off.x,0.)), d=seen(here-vec2(0.,off.y)), u=seen(here+vec2(0.,off.y));
   vec3 across=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p, up=abs(d.z-p.z)<abs(u.z-p.z)?p-d:u-p;
   vec3 n=normalize(cross(across,up));
   // A metre close by, more for the street as a whole.
   // Never wider than a sixth of the picture: whoever stands next to the camera has small corners.
   float tall=z*lens.y*2., wide=min(min(1.05+.030*z,3.4)/tall,.16), reach=wide*tall;
   // Sixteen neighbours, each with a direction and a first step of its own.
   vec2 cell=mod(floor(gl_FragCoord.xy),4.), low=mod(cell,2.), high=floor(cell*.5);
   float order=mod(low.x*2.+low.y*3.,4.)*4.+mod(high.x*2.+high.y*3.,4.);
   float turn=order*.3927, start=(mod(order*7.,16.)+.5)*.0625;
   vec2 shape=vec2(dot1.y/dot1.x,1.);
   shape.x=lens.y/lens.x;
   float sum=0., slack=.012+.0022*z, r2=reach*reach;
   for(float i=0.;i<N;i++){
     float a=(i+start)/N, w=turn+a*31.4159;
     vec3 v=seen(here+vec2(cos(w),sin(w))*a*wide*shape)-p;
     float vv=dot(v,v), vn=dot(v,n)-slack, f=max(r2-vv,0.)/r2;
     sum+=f*f*max(vn,0.)/(vv+.02*r2)*reach;
   }
   float open=max(0.,1.-sum*1.55/N);
   open=mix(open,1.,smoothstep(.55,.98,share));
   gl_FragColor=vec4(open,packed_,1.);
 }`
// The fourteen looks of one pixel are few. Sixteen neighbours looked in other directions,
// and each of them is asked exactly once, or their pattern shows as dirt on the ground.
const softGLSL = `
 varying vec2 at; uniform sampler2D corners; uniform vec2 dot2;
 void main(){
   vec4 here=texture2D(corners,at);
   float z=here.y+here.z/255., sum=0., all=0.;
   for(float j=-2.;j<1.5;j++)for(float i=-2.;i<1.5;i++){
     vec4 q=texture2D(corners,at+vec2(i,j)*dot2);
     float w=max(.02,1.-abs(q.y+q.z/255.-z)/(.0022+.035*z));
     sum+=q.x*w; all+=w;
   }
   gl_FragColor=vec4(sum/all,here.yz,1.);
 }`
const lastGLSL = `
 varying vec2 at; uniform sampler2D photo, corners; uniform vec2 dot2; uniform float shade, dark;
 ${depthGLSL}
 void main(){
   vec3 color=texture2D(photo,at).rgb;
   if(shade>0.){
     float z=min(away(at)/${far.toFixed(1)},1.);
     if(z<.985){
       // Four pixels of the small picture around this one, those at the same distance count.
       vec2 p=at/dot2-.5, f=fract(p); p=(floor(p)+.5)*dot2;
       vec4 q[4];
       q[0]=texture2D(corners,p); q[1]=texture2D(corners,p+vec2(dot2.x,0.)); q[2]=texture2D(corners,p+vec2(0.,dot2.y)); q[3]=texture2D(corners,p+dot2);
       vec4 b=vec4((1.-f.x)*(1.-f.y),f.x*(1.-f.y),(1.-f.x)*f.y,f.x*f.y);
       float sum=0., all=0.;
       for(int i=0;i<4;i++){
         float w=(b[i]+.01)*max(.004,1.-abs(q[i].y+q[i].z/255.-z)/(.0016+.03*z));
         sum+=q[i].x*w; all+=w;
       }
       float open=sum/all, light=dot(color,vec3(.3,.59,.11));
       // Lamps and sunlit walls are lit from one side and lose less in a corner.
       color*=mix(vec3(1.),mix(open*vec3(open,open*1.01,mix(open,1.,.25)),vec3(1.),.10+.38*smoothstep(.35,.95,light)),shade);
     }
   }
   // The curve of a film: deeper shade, brighter light, and colours that stay clean.
   float punch=.30*(1.-.7*dark);
   color=mix(color,color*color*(3.-2.*color),punch);
   float l=dot(color,vec3(.3,.59,.11));
   color=max(mix(vec3(l),color,1.09),0.);
   color*=1.+(l-.42)*vec3(.045,.008,-.040)*(1.-dark);
   vec2 off=at-.5;
   color*=1.-.24*dot(off,off);
   gl_FragColor=vec4(color,1.);
 }`

export function finishing(renderer, dusk) {
  const gl = renderer.getContext()
  const size = new T.Vector2(),
    half = new T.Vector2()
  // The materials write the same colours here as on the screen. three.js does that for
  // the pictures of a headset, and only for them.
  const photo = new T.WebGLRenderTarget(1, 1, {
    samples: Math.min(4, renderer.capabilities.maxSamples),
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    generateMipmaps: false,
  })
  photo.texture.internalFormat = 'RGBA8'
  photo.texture.colorSpace = T.SRGBColorSpace
  photo.isXRRenderTarget = true
  const small = () => new T.WebGLRenderTarget(1, 1, { depthBuffer: false, generateMipmaps: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter })
  const corners = small(),
    soft = small()
  const common = { depth: { value: photo.depthTexture }, lens: { value: new T.Vector2() }, range: { value: new T.Vector2() }, dot1: { value: new T.Vector2() }, dot2: { value: new T.Vector2() } }
  const step = (fragmentShader, uniforms) => {
    const m = new T.ShaderMaterial({ vertexShader: picture, fragmentShader, uniforms: { ...common, ...uniforms }, depthTest: false, depthWrite: false, toneMapped: false, fog: false })
    const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), m)
    mesh.frustumCulled = false
    return mesh
  }
  const look = step(cornersGLSL),
    even = step(softGLSL, { corners: { value: corners.texture } }),
    shade = { value: 1 },
    last = step(lastGLSL, { photo: { value: photo.texture }, corners: { value: soft.texture }, shade, dark: dusk })
  const view = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  return {
    // Rooms that draw in several steps or only a part of the screen do it themselves.
    wanted: (camera) => camera.isPerspectiveCamera && renderer.getRenderTarget() === null && renderer.autoClear && !renderer.getScissorTest(),
    render(draw, scene, camera, deep) {
      renderer.getDrawingBufferSize(size)
      if (photo.width !== size.x || photo.height !== size.y) {
        half.set(Math.ceil(size.x / 2), Math.ceil(size.y / 2))
        photo.setSize(size.x, size.y)
        corners.setSize(half.x, half.y)
        soft.setSize(half.x, half.y)
        common.dot1.value.set(1 / size.x, 1 / size.y)
        common.dot2.value.set(1 / half.x, 1 / half.y)
      }
      renderer.setRenderTarget(photo)
      try {
        draw(scene, camera)
      } finally {
        renderer.setRenderTarget(null)
      }
      const shadows = renderer.shadowMap.enabled
      renderer.shadowMap.enabled = false
      common.range.value.set(camera.near, camera.far)
      const e = camera.projectionMatrix.elements
      common.lens.value.set(1 / e[0], 1 / e[5])
      shade.value = deep ? 1 : 0
      if (deep) {
        renderer.setRenderTarget(corners)
        draw(look, view)
        renderer.setRenderTarget(soft)
        draw(even, view)
        renderer.setRenderTarget(null)
      }
      draw(last, view)
      renderer.shadowMap.enabled = shadows
    },
  }
}

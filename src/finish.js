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
 // One direction of a surface from the places on both sides. If one of them lies on something
 // else the other one counts. w says how far this can be trusted: not on a thin post.
 vec4 along(vec3 a,vec3 p,vec3 b,float wide){
   float i=abs(a.z-p.z), j=abs(b.z-p.z), bent=abs(a.z+b.z-2.*p.z)/(i+j+.05);
   vec3 one=i<j?p-a:b-p;
   float lost=smoothstep(.8,.95,bent)*smoothstep(.3,.6,min(i,j)/(max(i,j)+.05));
   return vec4(mix(one,(b-a)*.5,wide*(1.-smoothstep(.4,.8,bent))),1.-lost);
 }
 vec4 facing(vec2 here,vec3 p,vec2 off,float wide){
   vec4 x=along(seen(here-vec2(off.x,0.)),p,seen(here+vec2(off.x,0.)),wide), y=along(seen(here-vec2(0.,off.y)),p,seen(here+vec2(0.,off.y)),wide);
   return vec4(normalize(cross(x.xyz,y.xyz)),min(x.w,y.w));
 }
 void main(){
   vec2 here=middle(at);
   float z=away(here), share=min(z/${far.toFixed(1)},1.);
   vec2 packed_=vec2(floor(share*255.)/255.,fract(share*255.));
   if(z>${(far * 0.98).toFixed(1)}){ gl_FragColor=vec4(1.,packed_,1.); return; }
   vec3 p=place(here,z);
   // Which way the surface looks. Of two neighbours the one that lies on it. Close by
   // they are four centimetres away, or the gap of a car door would count as a wall.
   float dot_=z*lens.y*2.*dot1.y, fine=smoothstep(.005,.024,dot_), rough=0.;
   vec3 n=facing(here,p,dot1*clamp(floor(.04/dot_),1.,14.),0.).xyz;
   // Far away a whole step of a stair is a few pixels high. One pixel would see its top and
   // the next its front, and stripes run over the stairs with every move. There the surface
   // is taken over more than a step, and what is no deeper than a step is left out.
   if(fine>0.){
     vec4 whole=facing(here,p,dot1*clamp(floor(.6/dot_),1.,90.),1.);
     rough=fine*whole.w*smoothstep(.02,.09,1.-dot(n,whole.xyz));
     n=normalize(mix(n,whole.xyz,fine*whole.w));
   }
   // A metre close by, more for the street as a whole.
   // Never wider than a sixth of the picture: whoever stands next to the camera has small corners.
   float tall=z*lens.y*2., wide=min(min(1.05+.030*z,3.4)/tall,.16), reach=wide*tall;
   // Sixteen neighbours, each with a direction and a first step of its own.
   vec2 cell=mod(floor(gl_FragCoord.xy),4.), low=mod(cell,2.), high=floor(cell*.5);
   float order=mod(low.x*2.+low.y*3.,4.)*4.+mod(high.x*2.+high.y*3.,4.);
   float turn=order*.3927, start=(mod(order*7.,16.)+.5)*.0625;
   vec2 shape=vec2(dot1.y/dot1.x,1.);
   shape.x=lens.y/lens.x;
   float sum=0., known=0., slack=.012+.0022*z+.1*rough, r2=reach*reach;
   for(float i=0.;i<N;i++){
     float a=(i+start)/N, w=turn+a*31.4159;
     vec2 to=vec2(cos(w),sin(w))*a*wide*shape;
     vec3 v=seen(here+to)-p;
     // Somebody in front hides that place. Most things here go on sideways, steps, walls and
     // streets, so the place on the other side tells the same.
     if(v.z>.7*reach) v=seen(here+vec2(-to.x,to.y))-p;
     float vv=dot(v,v), vn=dot(v,n)-slack, f=max(r2-vv,0.)/r2;
     sum+=f*f*max(vn,0.)/(vv+.02*r2)*reach;
     // A car far in front hides what lies here behind it. That is not the open sky.
     known+=1.-smoothstep(.7*reach,reach,v.z);
   }
   known/=N;
   float open=max(0.,1.-sum*1.55/(N*max(known,.3)));
   open=mix(open,1.,smoothstep(.55,.98,share));
   gl_FragColor=vec4(open,packed_,known);
 }`
// The fourteen looks of one pixel are few. Sixteen neighbours looked in other directions,
// and each of them is asked exactly once, or their pattern shows as dirt on the ground.
// Whoever saw little, because something stands before it, asks further away, and those who
// saw more count more. Without that the steps of the Cascade glow around every car.
const softGLSL = `
 varying vec2 at; uniform sampler2D corners; uniform vec2 dot2;
 void main(){
   vec4 here=texture2D(corners,at);
   float z=here.y+here.z/255., sum=0., all=0., seen=0.;
   for(float j=-2.;j<1.5;j++)for(float i=-2.;i<1.5;i++){
     vec4 q=texture2D(corners,at+vec2(i,j)*dot2);
     float w=max(.02,1.-abs(q.y+q.z/255.-z)/(.0022+.035*z));
     sum+=q.x*w; seen+=q.a*w; all+=w;
   }
   float open=sum/all, blind=1.-smoothstep(.55,.93,seen/all);
   if(blind>.01){
     sum=0.; all=0.;
     for(float j=-3.;j<3.5;j++)for(float i=-2.;i<2.5;i++){
       vec4 q=texture2D(corners,at+vec2(i*3.+mod(j,2.),j*3.)*dot2);
       float w=max(.003,1.-abs(q.y+q.z/255.-z)/(.0022+.035*z))*(.01+q.a*q.a*q.a);
       sum+=q.x*w; all+=w;
     }
     open=mix(open,sum/all,blind);
   }
   gl_FragColor=vec4(open,here.yz,1.);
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
       // The sky fills corners with blue. Warm things, skin above all, fill them with their
       // own colour, or a face looks bruised beside the hair.
       vec3 fill=mix(open*vec3(open,open*1.01,mix(open,1.,.25)),pow(vec3(open),vec3(1.35,1.75,1.9)),smoothstep(.06,.26,color.r-color.b));
       color*=mix(vec3(1.),mix(fill,vec3(1.),.10+.38*smoothstep(.35,.95,light)),shade);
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

// During a conversation: the face stays sharp, the street behind it goes soft. This looks
// at the finished picture, so nothing in the scene has to be prepared again for it. That
// took two and a half seconds when a talk drew the scene in a way of its own.
const softStreetGLSL = `
 varying vec2 at; uniform sampler2D photo, depth; uniform vec2 dot1; uniform float near, edge;
 float away(vec2 p){ return near/max(.0001,1.-texture2D(depth,p).x); }
 // Light adds up, not its numbers on the screen. Lamps and bright windows stay bright discs.
 vec3 light(vec2 p){ vec3 c=texture2D(photo,p).rgb; c*=c; return c/(1.6-c); }
 vec3 screen(vec3 l){ return sqrt(1.6*l/(1.+l)); }
 void main(){
   float defocus=smoothstep(1.54,4.5,away(at));
   vec3 color=texture2D(photo,at).rgb;
   if(defocus>.01){
     // A round opening, and what is near never bleeds into what is far.
     vec2 axis=vec2(1.,0.), wide=defocus*.009*vec2(dot1.x/dot1.y,1.);
     vec3 sum=light(at);
     float weight=1.;
     for(int i=1;i<=24;i++){
       axis=mat2(-.737369,-.67549,.67549,-.737369)*axis;
       vec2 tap=at+axis*sqrt(float(i)/24.)*wide;
       float w=smoothstep(1.55,2.1,away(tap));
       sum+=light(tap)*w;
       weight+=w;
     }
     color=mix(color,screen(sum/weight),smoothstep(.01,.12,defocus));
   }
   vec2 off=at-.5;
   color*=1.-edge*dot(off,off);
   gl_FragColor=vec4(color,1.);
 }`
// A picture that gets the same colours as the screen. three.js does that for the pictures
// of a headset, and only for them.
export function screenLike(renderer, scenery = true) {
  const photo = new T.WebGLRenderTarget(1, 1, {
    samples: scenery ? Math.min(4, renderer.capabilities.maxSamples) : 0,
    depthBuffer: scenery,
    depthTexture: scenery ? new T.DepthTexture(1, 1, T.UnsignedIntType) : null,
    generateMipmaps: false,
  })
  photo.texture.internalFormat = 'RGBA8'
  photo.texture.colorSpace = T.SRGBColorSpace
  photo.isXRRenderTarget = true
  return photo
}
export function softStreet(photo, depth, edge) {
  const uniforms = { photo: { value: photo }, depth: { value: depth }, dot1: { value: new T.Vector2() }, near: { value: 0.1 }, edge: { value: edge } }
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ vertexShader: picture, fragmentShader: softStreetGLSL, uniforms, depthTest: false, depthWrite: false, toneMapped: false, fog: false }))
  mesh.frustumCulled = false
  return mesh
}

export function finishing(renderer, dusk) {
  const gl = renderer.getContext()
  const size = new T.Vector2(),
    half = new T.Vector2()
  const photo = screenLike(renderer)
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
  // The finished picture, only there once somebody has been talked to.
  const sharp = screenLike(renderer, false),
    blurred = softStreet(sharp.texture, photo.depthTexture, 0.21)
  // Auto gives up the corners when the picture gets slow and takes them back later. All at
  // once that looks as if the light in every step and doorway was switched, so it fades.
  let strength = null,
    before = 0,
    coming = [],
    trusted = false
  function faded(deep) {
    const now = performance.now(),
      step = Math.min(0.1, (now - before) / 1000) / 2.4
    before = now
    strength = strength === null ? +deep : deep ? Math.min(1, strength + step) : Math.max(0, strength - step)
    return strength * strength * (3 - 2 * strength)
  }
  return {
    // A conversation: with the street behind it out of focus.
    focus: false,
    // How strongly corners darken. Rooms that carry their own corner light ask for less.
    corners: 1,
    // Asks for the soft street early, and says whether it is there. Until then a talk is
    // drawn like the street, instead of stopping the page.
    ready() {
      const program = () => renderer.properties.get(blurred.material).currentProgram
      if (!program() && !gl.isContextLost()) renderer.compile(blurred, view)
      return !!program() && (trusted || program().isReady())
    },
    // Nobody can tell when a program is ready, so there is no point in waiting.
    trust() {
      trusted = true
      coming = []
    },
    // Asks for the programs of the last step, and gives them back. Their loops take some
    // computers seconds. If the city has to open without them, it is drawn plainly.
    prepare() {
      const before = renderer.info.programs.length,
        target = renderer.getRenderTarget()
      for (const [step, place] of [[look, corners], [even, soft], [last, null]]) {
        renderer.setRenderTarget(place)
        renderer.compile(step, view)
      }
      renderer.setRenderTarget(target)
      const asked = renderer.info.programs.slice(before)
      if (!trusted) coming = asked
      return asked
    },
    // Rooms that draw in several steps or only a part of the screen do it themselves.
    wanted: (camera) => !(coming.length && (coming = coming.filter((q) => !q.isReady())).length) && camera.isPerspectiveCamera && renderer.getRenderTarget() === null && renderer.autoClear && !renderer.getScissorTest(),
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
      // Hair hangs a finger from a cheek and takes less light from it than this can know.
      shade.value = faded(deep) * this.corners * (this.focus ? 0.55 : 1)
      if (shade.value) {
        renderer.setRenderTarget(corners)
        draw(look, view)
        renderer.setRenderTarget(soft)
        draw(even, view)
        renderer.setRenderTarget(null)
      }
      if (this.focus && this.ready()) {
        sharp.setSize(size.x, size.y)
        renderer.setRenderTarget(sharp)
        draw(last, view)
        renderer.setRenderTarget(null)
        blurred.material.uniforms.dot1.value.copy(common.dot1.value)
        blurred.material.uniforms.near.value = camera.near
        draw(blurred, view)
      } else draw(last, view)
      renderer.shadowMap.enabled = shadows
    },
  }
}

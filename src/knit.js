// Ribs, seams and creases for the jacket. They tilt the light, the shape stays.
export const knitGLSL = `
float woolly(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);
  return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);
}
float closeCloth(){return 1.-smoothstep(1.2,3.2,length(vViewPosition));}
// From the height of the cloth in metres.
vec3 raised(vec3 n,float h){
  h*=1.-smoothstep(3.,8.,length(vViewPosition));
  vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition),r=cross(b,n),q=cross(n,a);
  float d=dot(a,r);
  vec3 g=sign(d)*(dFdx(h)*r+dFdy(h)*q);
  return normalize(abs(d)*n-g);
}
`

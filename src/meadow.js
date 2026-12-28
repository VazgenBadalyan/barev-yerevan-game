// Smooth noise over the ground, the same on the graphics card for everything that
// feels the wind.
export const meadowGLSL = `
 float meadowHash(vec2 p){
   vec3 q=fract(p.xyx*.1031);
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
 }
 float meadowNoise(vec2 p){
   vec2 i=floor(p), f=fract(p);
   f*=f*(3.-2.*f);
   return mix(mix(meadowHash(i),meadowHash(i+vec2(1.,0.)),f.x),
     mix(meadowHash(i+vec2(0.,1.)),meadowHash(i+1.),f.x),f.y);
 }
`

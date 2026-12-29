// Basalt under the point chisel: small dents and light grains over a stone figure, near
// the eye only. It is a net in the space of the stone itself, so it stays on the figure
// and needs no picture. "size" is the distance of the dents in metres.
export function grain(material, size = 0.019) {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey?.() ?? ''
  material.customProgramCacheKey = () => key + ' grain ' + size
  material.onBeforeCompile = (s, renderer) => {
    before?.(s, renderer)
    s.vertexShader = 'varying vec3 vGrain;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
       vGrain=mat3(modelMatrix)*mat3(instanceMatrix)*position;
      #else
       vGrain=mat3(modelMatrix)*position;
      #endif`)
    s.fragmentShader = `varying vec3 vGrain; uniform mat3 normalMatrix;
      float chip(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      vec4 dents(vec3 x){
        vec3 i=floor(x),w=fract(x),u=w*w*(3.-2.*w),d=6.*w*(1.-w);
        float a=chip(i),b=chip(i+vec3(1,0,0)),c=chip(i+vec3(0,1,0)),e=chip(i+vec3(1,1,0)),f=chip(i+vec3(0,0,1)),g=chip(i+vec3(1,0,1)),h=chip(i+vec3(0,1,1)),k=chip(i+vec3(1,1,1));
        float k1=b-a,k2=c-a,k3=f-a,k4=a-b-c+e,k5=a-c-f+h,k6=a-b-f+g,k7=-a+b+c-e+f-g-h+k;
        return vec4(a+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z,
          d*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z,k2+k5*u.z+k4*u.x+k7*u.z*u.x,k3+k6*u.x+k5*u.y+k7*u.x*u.y));
      }
      vec4 stone;
      ` + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        float closeBy=1.-smoothstep(4.,19.,length(vViewPosition));
        stone=dents(vGrain*${(1 / size).toFixed(2)}+1.7*dents(vGrain*9.).x)*.55+dents(vGrain*${(2.3 / size).toFixed(2)})*.45;
        float cloud=dents(vGrain*1.9+7.).x;
        diffuseColor.rgb*=(.93+.14*cloud)*mix(1.,(.9+.2*stone.x)*(1.-.12*smoothstep(.34,.14,stone.x)),closeBy);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal=normalize(normal-normalMatrix*stone.yzw*(.42*closeBy));`)
  }
  return material
}

// Joint centres measured on the 1024 px concrete_pavement_02 repeat.
// Its rows are uneven and the texture loader flips the source vertically.
export const pavingReliefGLSL = `
 vec2 footprint=fwidth(vNormalMapUv)*1024.;
 float pixelSpan=max(footprint.x,footprint.y);
 float jointStrength=pavingWeight*(1.-smoothstep(2.,9.,pixelSpan));
 if(jointStrength>0.){
   vec2 px=fract(vNormalMapUv)*1024.;
   vec2 index=round(px*(6./1024.));
   // The rows lie at 0, 168, 335.5, 501.5, 675.5, 849 and 1024.
   float row=dot(step(vec4(.5,1.5,2.5,3.5),vec4(index.y)),vec4(168.,167.5,166.,174.))+dot(step(vec2(4.5,5.5),vec2(index.y)),vec2(173.5,175.));
   vec2 joint=vec2(index.x*(1024./6.)-1.5,row);
   vec2 offset=px-joint;
   if(min(abs(offset.x),abs(offset.y))<5.){
     // Intersect the eye ray with the two bevels and the recessed bed.
     // At street scale one texel is 3.25 mm. The bed sits 8 mm down.
     vec3 eye=transpose(tbn)*vViewPosition;
     vec2 ray=eye.xy/max(eye.z,.12*length(eye)+.0001);
     vec2 positive=(4.-offset)/max(vec2(.001),1.-ray);
     vec2 negative=(4.+offset)/max(vec2(.001),1.+ray);
     vec2 hit=min(positive,negative);
     float depth=clamp(max(hit.x,hit.y),0.,2.5);
     vec2 edge=offset-ray*depth;
     vec2 bevel=hit.x>hit.y ? vec2(sign(edge.x),0.) : vec2(0.,sign(edge.y));
     float lip=smoothstep(0.,1.3,depth)*(1.-smoothstep(1.3,2.5,depth));
     lip*=1.-smoothstep(1.,4.,pixelSpan);
     normal=normalize(normal-tbn*vec3(bevel*.68,0.)*lip*jointStrength);
     float cavity=1.-smoothstep(.8,4.8,min(abs(offset.x),abs(offset.y)));
     diffuseColor.rgb*=1.-jointStrength*(.34*cavity+.082*depth);
   }
 }
`

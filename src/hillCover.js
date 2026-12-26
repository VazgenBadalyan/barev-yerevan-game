// Wild ground of the hills and of the gorge, by slope and by how green the
// summer picture of the satellite is. Photos of the Hrazdan gorge show grey
// brown basalt in upright columns on the steep parts, stony ochre slopes with
// tufts below them, and dry golden grass where it is flat.
// Needs coverGLSL (summerIndex, groundNoise).
export const hillGLSL = `
 // p: place in metres, y: height, up: 1 on level ground, side: where the slope looks
 vec3 wildGround(vec2 p, float y, vec3 n, float ndvi, vec4 wide, vec4 calm, float pixel, out float rock){
   float up=n.y;
   float close=1.-smoothstep(.05,.6,pixel), mid=1.-smoothstep(.6,6.,pixel);
   // Cliffs, drawn from two sides and mixed, so that columns stand upright.
   vec2 face=n.xz*n.xz/max(dot(n.xz,n.xz),1e-4);
   float turned=smoothstep(.35,.65,face.x);
   float s=mix(p.x,p.y,turned);
   vec4 tall=texture2D(groundNoise,vec2(s*.043,y*.0061));
   vec4 shafts=texture2D(groundNoise,vec2(s*.21,y*.012+tall.g*.2));
   vec4 rough=texture2D(groundNoise,vec2(s*.19,y*.23));
   float ledge=texture2D(groundNoise,vec2(s*.004,y*.055)).a;
   rock=smoothstep(.83,.68,up+(wide.g-.5)*.16+(calm.a-.5)*.10);
   float talus=smoothstep(.965,.86,up+(wide.a-.5)*.07)*(1.-rock);
   vec3 basalt=mix(vec3(.150,.147,.142),vec3(.318,.310,.292),clamp(tall.g*.55+rough.g*.35+(calm.g-.4)*.5,0.,1.));
   basalt=mix(basalt,vec3(.262,.222,.172),smoothstep(.60,.90,tall.a)*.30);
   // Cracks between the columns, darker below each ledge.
   // No column runs from top to bottom: they are broken and stand in steps.
   vec4 steps=texture2D(groundNoise,vec2(s*.031,y*.13));
   float crack=smoothstep(.42,.12,shafts.g)*mid;
   basalt*=1.-.34*crack*smoothstep(.30,.62,steps.g*.6+rough.a*.4);
   basalt*=1.-.30*smoothstep(.40,.22,steps.r)*mid;
   basalt*=mix(1.,.86+.28*steps.a,mid);
   // Close by: single columns, thin and thick, some broken off. The joints are
   // cracks of a finger, not the seams of a wall.
   float seen=1.-smoothstep(.03,.24,pixel);
   if(seen>0.&&rock>.01){
     float at=s/1.15+.35*(rough.g-.5)+1.6*tall.a+.5*sin(s*.83), column=floor(at), f=fract(at);
     vec4 luck=textureLod(groundNoise,(vec2(column,column*.37+3.)+.5)/256.,0.);
     float across=y/(3.4+5.5*luck.g)+luck.r*9.+.22*(rough.a-.5)+.3*(f-.5)*(luck.b-.5), block=floor(across), g=fract(across);
     float shade=textureLod(groundNoise,(vec2(column*3.+block,block*5.)+.5)/256.,0.).r;
     float side=min(f,1.-f), gap=1.-smoothstep(.02+.05*luck.b,.07+.09*luck.b+pixel,side);
     float broken=step(.45,shade)*(1.-smoothstep(.006,.02+.3*pixel,min(g,1.-g)));
     vec4 grain=texture2D(groundNoise,vec2(s*.62,y*.41)), sand=texture2D(groundNoise,vec2(s*1.9,y*1.7));
     basalt*=mix(1.,(.80+.34*shade)*(.88+.18*f)*(1.-.50*gap)*(1.-.32*broken)*(.74+.30*grain.g+.22*sand.b),seen);
     basalt*=mix(vec3(1.),mix(vec3(1.10,.98,.84),vec3(.95,1.,1.04),luck.g),seen);
   }
   basalt*=.80+.42*rough.b*close+.21*(1.-close);
   basalt*=mix(1.,.62+.7*ledge,mid);
   // Grass and bushes hold on to the ledges.
   float hold=smoothstep(.60,.74,ledge+(rough.a-.5)*.34)*smoothstep(.12,.34,ndvi);
   basalt=mix(basalt,vec3(.118,.128,.058)*(.7+.6*rough.b),hold*.85);

   float value=ndvi+.05+(wide.g-.46)*.36+(calm.g-.46)*.34;
   vec3 gold=mix(vec3(.352,.316,.186),vec3(.276,.240,.142),wide.a);
   vec3 olive=vec3(.196,.186,.082), green=vec3(.102,.122,.046);
   vec3 flat_=mix(gold,olive,smoothstep(.20,.34,value));
   flat_=mix(flat_,green,smoothstep(.36,.66,value));
   vec4 stone=texture2D(groundNoise,p*.31);
   vec3 scree=mix(vec3(.250,.228,.180),vec3(.200,.192,.178),stone.b);
   scree=mix(scree,mix(gold,olive,smoothstep(.2,.4,value)),smoothstep(.32,.56,wide.g+(stone.a-.5)*.5));
   scree*=mix(1.,.74+.5*stone.b,close);
   // Close by dry grass is stalks, crumbs of earth and small stones, not one colour.
   if(close>0.){
     vec4 crumbs=texture2D(groundNoise,vec2(.8*p.x-.6*p.y,.6*p.x+.8*p.y)*1.9);
     flat_*=mix(1.,(.70+.30*crumbs.b+.20*crumbs.r)*(.84+.30*stone.g),close);
     flat_=mix(flat_,vec3(.300,.284,.255)*(.7+.5*crumbs.r),smoothstep(.66,.74,stone.a*.6+crumbs.g*.4)*.55*close);
   }
   vec3 ground=mix(flat_,scree,talus);
   // Old terraces and the paths of sheep: steps that keep their height along a slope.
   // A worn tread, below it a dark edge with weeds. Here and there they are gone.
   float climb=y/1.35+(calm.g-.46)*3.4+(wide.a-.5)*.55, turn=fract(climb), fuzz=fwidth(climb);
   float steps2=smoothstep(.992,.965,up)*(1.-rock)*smoothstep(.40,.54,calm.a+(wide.b-.5)*.3)*(1.-smoothstep(.10,.30,fuzz));
   float edge2=smoothstep(.56,.70,turn)*smoothstep(1.,.86,turn);
   ground*=1.+steps2*.14*smoothstep(0.,.14,turn)*smoothstep(.56,.34,turn);
   ground=mix(ground,vec3(.112,.112,.058),steps2*edge2*.42);
   // Low bushes as dark dots.
   float bush=smoothstep(.70,.80,texture2D(groundNoise,p*.067+.3).a*.7+wide.g*.3)*smoothstep(.12,.32,value)*mid;
   ground=mix(ground,vec3(.070,.095,.036),bush*(.45+.4*talus));
   return mix(ground,basalt,rock);
 }
`

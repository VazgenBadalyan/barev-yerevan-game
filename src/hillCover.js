// Wild ground of the hills and of the gorge, by slope and by how green the
// summer picture of the satellite is. Photos of the Hrazdan gorge show grey
// brown basalt in upright columns on the steep parts, stony ochre slopes with
// tufts below them, and dry golden grass where it is flat.
// Needs coverGLSL (summerIndex, groundNoise).
export const hillGLSL = `
 // A cliff seen from one side. s: metres along it, y: height.
 vec3 rockFace(float s, float y, float ndvi, vec4 calm, float pixel, float close, float mid, float seen){
   vec4 tall=texture2D(groundNoise,vec2(s*.043,y*.0061));
   vec4 shafts=texture2D(groundNoise,vec2(s*.21,y*.012+tall.g*.2));
   vec4 rough=texture2D(groundNoise,vec2(s*.19,y*.23));
   float ledge=texture2D(groundNoise,vec2(s*.004,y*.055)).a;
   vec3 basalt=mix(vec3(.150,.147,.142),vec3(.318,.310,.292),clamp(tall.g*.55+rough.g*.35+(calm.g-.4)*.5,0.,1.));
   basalt=mix(basalt,vec3(.262,.222,.172),smoothstep(.60,.90,tall.a)*.30);
   // Cracks between the columns, darker below each ledge.
   // No column runs from top to bottom: they are broken and stand in steps.
   vec4 steps=texture2D(groundNoise,vec2(s*.031,y*.13));
   float crack=smoothstep(.42,.12,shafts.g)*mid;
   basalt*=1.-.30*crack*smoothstep(.34,.66,steps.g*.5+rough.a*.5);
   basalt*=1.-.30*smoothstep(.40,.22,steps.r)*mid;
   basalt*=mix(1.,.86+.28*steps.a,mid);
   // Close by: single columns, thin and thick, some broken off. The joints are
   // cracks of a finger that open and close, not the seams of a wall.
   if(seen>0.){
     vec4 grain=texture2D(groundNoise,vec2(s*.62,y*.41)), sand=texture2D(groundNoise,vec2(s*1.9,y*1.7));
     float at=s/1.15+.10*(rough.g-.5)+1.3*tall.a+.5*sin(s*.83)+.07*(grain.g-.5), column=floor(at), f=fract(at);
     vec4 luck=textureLod(groundNoise,(vec2(column,column*.37+3.)+.5)/256.,0.);
     float across=y/(1.9+3.6*luck.g)+luck.r*9.+.22*(rough.a-.5)+.3*(f-.5)*(luck.b-.5), block=floor(across), g=fract(across);
     vec4 part=textureLod(groundNoise,(vec2(column*3.+block,block*5.)+.5)/256.,0.);
     float shade=part.r, side=min(f,1.-f);
     // From further away a joint gets fainter, not wider.
     float wide_=.02+.06*luck.b, gap=(1.-smoothstep(wide_*.3,wide_+pixel,side))*wide_/(wide_+.5*pixel)*smoothstep(.28,.62,part.g*.6+rough.b*.4);
     float broken=step(.40,shade)*(1.-smoothstep(.004,.03+.3*pixel,min(g,1.-g)))*(1.-.6*smoothstep(.02,.2,pixel));
     // Each piece stands a little before or behind its neighbour and takes the light its own way.
     basalt*=mix(1.,(.70+.52*shade)*(.84+.26*f)*(1.-.42*gap)*(1.-.30*broken)*(.72+.32*grain.g+.24*sand.b),seen);
     basalt*=mix(vec3(1.),mix(vec3(1.10,.98,.84),vec3(.95,1.,1.04),luck.g),seen);
   }
   basalt*=.80+.42*rough.b*close+.21*(1.-close);
   basalt*=mix(1.,.62+.7*ledge,mid);
   // Grass and bushes hold on to the ledges.
   float hold=smoothstep(.60,.74,ledge+(rough.a-.5)*.34)*smoothstep(.12,.34,ndvi);
   return mix(basalt,vec3(.118,.128,.058)*(.7+.6*rough.b),hold*.85);
 }
 // p: place in metres, y: height, up: 1 on level ground, side: where the slope looks
 vec3 wildGround(vec2 p, float y, vec3 n, float ndvi, vec4 wide, vec4 calm, float pixel, out float rock){
   float up=n.y;
   float close=1.-smoothstep(.05,.6,pixel), mid=1.-smoothstep(.6,6.,pixel);
   rock=smoothstep(.83,.68,up+(wide.g-.5)*.16+(calm.a-.5)*.10);
   float talus=smoothstep(.965,.86,up+(wide.a-.5)*.07)*(1.-rock);
   vec3 basalt=vec3(0.);
   if(rock>.004){
     // Drawn along x or along z. Where the cliff turns, both pictures are mixed: mixing
     // the two places instead tore the columns into a fine net.
     vec2 face=n.xz*n.xz/max(dot(n.xz,n.xz),1e-4);
     float turned=smoothstep(.42,.58,face.x+(wide.b-.5)*.2), seen=1.-smoothstep(.03,.24,pixel);
     if(turned<1.) basalt=rockFace(p.x,y,ndvi,calm,pixel,close,mid,seen);
     if(turned>0.) basalt=mix(basalt,rockFace(p.y+37.,y,ndvi,calm,pixel,close,mid,seen),turned);
   }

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
     // Stones only close by. From above the same stone lay in the grass every three metres.
     flat_=mix(flat_,vec3(.300,.284,.255)*(.7+.5*crumbs.r),smoothstep(.66,.74,stone.a*.6+crumbs.g*.4)*.55*(1.-smoothstep(.012,.045,pixel)));
   }
   vec3 ground=mix(flat_,scree,talus);
   vec4 rough_=texture2D(groundNoise,p*.043+.6);
   // Old terraces and the paths of sheep: steps that keep their height along a slope.
   // A worn tread, below it a dark edge with weeds. Here and there they are gone.
  // Only from about 13 degrees on: on a gentle slope they lay apart like dunes.
   // They wander and break off every few metres. Drawn whole they lay like the
   // stripes of a tiger on a bank of three metres.
   float climb=y/1.35+(calm.g-.46)*3.4+(wide.a-.5)*.55+(rough_.g-.5)*.9, turn=fract(climb), fuzz=fwidth(climb);
   float steps2=smoothstep(.976,.935,up)*(1.-rock)*smoothstep(.40,.54,calm.a+(wide.b-.5)*.3)*smoothstep(.36,.60,rough_.b)*(1.-smoothstep(.10,.30,fuzz));
   float edge2=smoothstep(.56,.70,turn)*smoothstep(1.,.86,turn);
   ground*=1.+steps2*.08*smoothstep(0.,.14,turn)*smoothstep(.56,.34,turn);
   ground=mix(ground,vec3(.112,.112,.058),steps2*edge2*.24);
   // Low bushes as dark dots.
   float bush=smoothstep(.70,.80,texture2D(groundNoise,p*.067+.3).a*.7+wide.g*.3)*smoothstep(.12,.32,value)*mid;
   ground=mix(ground,vec3(.070,.095,.036),bush*(.45+.4*talus));
   return mix(ground,basalt,rock);
 }
`

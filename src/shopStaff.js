// The people who work in the shops, and some who look around in them. They stand
// inside the glass of shopGlass.js: every pixel that comes near one follows its line of
// sight until it meets them. So they add no objects to the city, and nobody appears or
// leaves as you walk up. They turn their heads, shift and work with their hands.
//
// Where they stand in the nine photographed rooms: along the picture from 0 to 1, and
// the height of the counter that hides the rest of them. Below 0 nobody fits.
const staff = [[0.73, 0.88], [0.42, 1.12], [0.5, 0.86], [0.56, 1.03], [0.1, 0.72], [0.19, 0.2], [0.5, 0.8], [0.34, 1.09], [0.32, 0.8]]
const guests = [[-1, 0], [-1, 0], [-1, 0], [0.33, 0.1], [-1, 0], [0.9, 0.1], [0.75, 0.6], [-1, 0], [0.68, 0.8]]
// The drawn rooms have their counters here, by the place of the shop in shopKinds.js.
const counters = { 9: 0.9, 18: 0.68, 22: 0.64, 23: 0.8 }
const numbers = (list) => list.map((v) => v.toFixed(2)).join()

// Needs dusk and shopTime. steps: how closely a line of sight follows a figure.
export const shopStaff = (steps) => `
  uniform float shopTime;
  const vec2 staffSpot[9]=vec2[9](${staff.map((q) => `vec2(${numbers(q)})`).join()});
  const vec2 guestSpot[9]=vec2[9](${guests.map((q) => `vec2(${numbers(q)})`).join()});
  const float staffDesk[24]=float[24](${numbers(Array.from({ length: 24 }, (_, k) => counters[k] ?? 0.1))});
  // Camel, navy, cream, charcoal, wine, stone, moss, black, dusty rose, denim.
  const vec3 cloth[10]=vec3[10](vec3(.42,.25,.12),vec3(.03,.045,.10),vec3(.66,.59,.47),vec3(.085,.087,.095),
    vec3(.19,.025,.035),vec3(.36,.33,.29),vec3(.085,.105,.06),vec3(.022,.022,.025),vec3(.42,.23,.20),vec3(.12,.17,.25));
  float shopHash(float n){return fract(sin(n*12.9898+4.1)*43758.5453);}
  // The slope of a surface is measured in a loop from a number that the driver
  // cannot foresee. Written out four times it doubled the time to compile.
  #define shopNone min(0,int(shopPart.y))
  vec3 shopSide(int i){return .5773*(2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.);}
  // Whether a line of sight comes near an upright post of this radius before far.
  bool shopPasses(vec3 o,vec3 d,vec2 at,float r,float far){
    vec2 u=at-o.xz;float A=dot(d.xz,d.xz),t=dot(u,d.xz);
    vec2 miss=u*A-d.xz*t;
    return dot(miss,miss)<r*r*A*A&&t>-r&&t<(far+r)*A+r;
  }
  // Where a line of sight enters and leaves a box.
  vec2 shopSpan(vec3 o,vec3 d,vec3 lo,vec3 hi){
    vec3 a=(lo-o)/d,b=(hi-o)/d,s=min(a,b),e=max(a,b);
    return vec2(max(max(s.x,s.y),max(s.z,0.)),min(e.x,min(e.y,e.z)));
  }
  float shopLimb(vec3 p,vec3 a,vec3 b,float r,float q){
    vec3 u=p-a,v=b-a;float h=clamp(dot(u,v)/dot(v,v),0.,1.);
    return length(u-v*h)-mix(r,q,h);
  }
  float shopBlend(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
  vec3 shopHead(vec3 q,float who){
    vec3 h=q-vec3(0.,.685,.025);
    float turn=.42*sin(shopTime*.23+who*3.)*smoothstep(.1,.8,abs(sin(shopTime*.11+who)))+.10*sin(shopTime*.71+who);
    float nod=.07*sin(shopTime*.47+who*5.),cs=cos(turn),sn=sin(turn);
    h.xz=vec2(cs*h.x-sn*h.z,sn*h.x+cs*h.z);h.yz=vec2(h.y+nod*h.z,h.z-nod*h.y);
    return h;
  }
  float shopHip(float pose){return pose==1.?.565:pose==2.?.855:.93;}
  vec3 shopPosture(vec3 p,float pose,float who){
    vec3 q=p;q.y-=shopHip(pose);
    bool sits=pose==1.||pose==2.;
    q.z-=(sits?.10+.05*sin(who*4.):.02+.02*sin(shopTime*.31+who))*max(q.y,0.);
    q.x-=(.030*sin(shopTime*.37+who*2.))*max(q.y,0.);
    return q;
  }
  // Parts: 0 skin, 1 top, 2 trousers, 3 hair, 4 shoes.
  vec2 shopPerson(vec3 p,float pose,float who){
    vec3 q=shopPosture(p,pose,who);bool sits=pose==1.||pose==2.,long_=fract(who*.37)>.5;
    float hip=shopHip(pose),wide=long_?.90:1.;
    vec3 s=vec3(q.x*.80/wide,q.y,q.z*1.10);
    float breath=.003*sin(shopTime*1.4+who);
    float top=shopLimb(s,vec3(0.,-.05,0.),vec3(0.,.37,0.),long_?.108:.119,.132+breath)*.86;
    top=shopBlend(top,shopLimb(q,vec3(-.145*wide,.435,0.),vec3(.145*wide,.435,0.),.060,.060),.09);
    // The shirt ends in a straight hem over the trousers.
    top=max(top,-(sits?.05:.075)-q.y);
    float side=q.x<0.?-1.:1.;vec3 m=vec3(abs(q.x),q.yz);
    vec3 elbow=vec3(.215,.17,-.02),hand=vec3(.195,-.06,.07);
    if(sits){elbow=vec3(.225,.20,.10);hand=vec3(.115,.235,.33);}
    if(pose==3.){float work=.05*sin(shopTime*1.3+who+side);elbow=vec3(.23,.18,.09);hand=vec3(.12,.17+.4*work,.31+work);}
    if(side>0.){
      if(sits){float lift=smoothstep(.62,.95,sin(shopTime*.33+who*5.));elbow=mix(elbow,vec3(.245,.27,.18),lift);hand=mix(hand,vec3(.045,.585,.175),lift);}
      if(pose==4.){elbow=vec3(.23,.30,.20);hand=vec3(.16,.40+.03*sin(shopTime*.6+who),.43);}
    }
    float arm=shopLimb(m,vec3(.175*wide,.43,0.),elbow,.050,.041);
    float fore=shopLimb(m,elbow,mix(elbow,hand,.88),.040,.031);
    float palm=length((m-hand)*vec3(1.15,1.,.85))-.036;
    bool sleeve=fract(who*.61)>.42;
    top=shopBlend(top,arm,.03);if(sleeve)top=shopBlend(top,fore,.02);else palm=min(palm,fore);
    vec2 r=vec2(top,1.);
    vec3 h=shopHead(q,who);
    float skin=min(palm,shopLimb(q,vec3(0.,.45,-.005),vec3(0.,.60,.012),.050,.045));
    float skull=(length(h/vec3(.074,.106,.090))-1.)*.074;
    skull=shopBlend(skull,length(h-vec3(0.,-.052,.030))-.046,.05);
    skull=shopBlend(skull,length((h-vec3(0.,-.014,.090))*vec3(1.2,.8,1.))-.013,.018);
    skin=min(skin,min(skull,length((vec3(abs(h.x),h.yz)-vec3(.076,-.006,-.006))*vec3(1.5,.8,1.))-.017));
    if(skin<r.x)r=vec2(skin,0.);
    float hair=(length((h-vec3(0.,.020,-.012))/vec3(.083,.106,.097))-1.)*.083;
    hair-=.004*sin(h.x*70.+who)*sin(h.z*64.+h.y*50.)+.010*smoothstep(.02,.10,h.y);
    hair=max(hair,(h.z-.014-1.05*(h.y-.040)-.010*sin(h.x*46.+who*3.))*.62);
    // Shorter over the ears.
    hair=max(hair,(.008-h.y-.9*max(-h.z-.004,0.))*.8);
    if(long_){
      float fall=shopLimb(h,vec3(0.,.0,-.045),vec3(0.,fract(who*.83)<.6?-.19:-.05,-.060),.080,.062);
      hair=shopBlend(hair,max(fall,h.z-.012),.03);
    }
    if(hair<r.x)r=vec2(hair,3.);
    vec3 n=vec3(abs(p.x),q.y,p.z);float leg,shoe;
    if(sits){
      float foot=(pose==2.?.31:.0)-hip;
      vec3 knee=vec3(.10,-.015,.42),heel=vec3(.10,foot+.09,pose==2.?.30:.37);
      leg=min(shopLimb(n,vec3(.080,.0,.02),knee,.080,.059),shopLimb(n,knee,heel,.057,.042));
      shoe=shopLimb(n,heel+vec3(0.,-.045,-.03),heel+vec3(.012,-.055,.13),.042,.034);
    }else{
      vec3 knee=vec3(.088,-.46,.018),heel=vec3(.095,.09-hip,-.01);
      leg=min(shopLimb(n,vec3(.075,-.01,0.),knee,.088,.061),shopLimb(n,knee,heel,.059,.045));
      shoe=shopLimb(n,heel+vec3(0.,-.045,-.02),heel+vec3(.014,-.055,.13),.042,.034);
    }
    leg=min(leg,(length(vec2(length(vec2(max(abs(q.x)-.045,0.),q.z*1.05)),q.y+.055))-.080)*.9);
    if(leg<r.x)r=vec2(leg,2.);
    if(shoe<r.x)r=vec2(shoe,4.);
    return r;
  }
  // n: what the shop sells. m, d: the place on the glass and the way of the eye into the
  // room. at: where somebody stands, metres. low: what the picture hides below, by the
  // height at which the eye meets it. guest: 1 for a customer, who looks at the shelves.
  vec3 shopSomebody(vec3 seen,float n,vec2 m,vec3 d,float pix,vec2 at,float low,float height,float who,float guest){
    d=mix(d,vec3(1e-5),step(abs(d),vec3(1e-5)));
    vec3 o=vec3(m,0.);
    float over=low<.25?1.:smoothstep(low-.01,low+.01,height);
    if(over<=0.)return seen;
    float h1=shopHash(who+1.),h2=shopHash(who+2.),pose=guest>.5?(h1<.45?4.:0.):(h1<.6?3.:0.);
    vec2 f=normalize(vec2(.5*(h2-.5),guest>.5?1.:-1.));
    if(!shopPasses(o,d,at+f*(pose>.5?.12:0.),pose>.5?.48:.36,9.))return seen;
    vec3 O=o-vec3(at.x,.05,at.y),P=vec3(O.x*f.y-O.z*f.x,O.y,O.x*f.x+O.z*f.y),V=vec3(d.x*f.y-d.z*f.x,d.y,d.x*f.x+d.z*f.y);
    vec2 span=shopSpan(P,V,vec3(-.31,0.,-.20),vec3(.31,shopHip(pose)+.86,pose>2.5?.54:.24));
    float s=span.x,e=span.y,travelled=length(vViewPosition);
    if(s>=e)return seen;
    float near=1e3,hit=s,w=pix*(travelled+s);vec2 r;
    for(int j=0;j<${steps};j++){
      r=shopPerson(P+V*s,pose,who);float gap=r.x/w;
      if(gap<near){near=gap;hit=s;}
      if(gap<.25||r.x<.0012){near=0.;break;}
      s+=max(r.x*.95,w*.35);if(s>e)break;
    }
    float cover=(1.-smoothstep(.1,.9,near))*over;
    if(cover<=.01)return seen;
    vec3 p=P+V*hit;r=shopPerson(p,pose,who);
    float h=max(.0035,w*.6);vec3 N=vec3(0.);
    for(int a=shopNone;a<4;a++){vec3 e=shopSide(a);N+=e*shopPerson(p+e*h,pose,who).x;}
    N=normalize(N);
    float a=shopHash(who+3.),b=shopHash(who+4.),v=shopHash(who+5.);
    vec3 skin=mix(vec3(.60,.36,.24),vec3(.44,.235,.14),v),hair=b<.45?vec3(.022,.015,.012):b<.75?vec3(.065,.033,.018):b<.88?vec3(.16,.085,.035):vec3(.30,.29,.28);
    vec3 q=shopPosture(p,pose,who),tone=skin;
    if(r.y==1.){
      // White for the pharmacy and the optician, dark behind a bar, a plain shirt elsewhere.
      tone=guest>.5?cloth[int(fract(a*7.3+b*3.1+v)*9.99)]*(.75+.3*b)+.014:n==9.||n==18.?vec3(.56,.57,.57):n<6.5&&v<.6||n>9.5&&n<15.5?vec3(.028,.028,.032):vec3(.52,.49,.43);
      // Whoever serves food wears an apron.
      if(guest<.5&&n<8.5)tone=mix(tone,n<3.5?vec3(.16,.085,.04):vec3(.10,.14,.115),step(q.y,.30)*step(abs(q.x),.12)*step(0.,q.z));
      else if(a<.35)tone*=1.-.45*smoothstep(.005+w,.0,abs(q.x))*step(0.,q.z);
      else if(guest>.5&&a>.8)tone=mix(tone,vec3(.60,.57,.50),step(.5,fract(q.y/.055))*clamp(1.-w/.03,0.,1.)*.7);
    }
    else if(r.y==2.)tone=v<.4?vec3(.035,.055,.105):v<.7?vec3(.030,.030,.034):v<.85?vec3(.26,.20,.13):vec3(.10,.10,.105);
    else if(r.y==3.){vec3 u=shopHead(q,who);tone=hair*(.8+.5*clamp(1.-w/.01,0.,1.)*sin(atan(u.x,u.y+.02)*34.+u.z*30.)*.5+.1);}
    else if(r.y==4.)tone=b<.5?vec3(.035,.028,.025):b<.75?vec3(.60,.59,.56):vec3(.17,.075,.035);
    else{
      vec3 u=shopHead(q,who);
      if(u.z>.02&&u.y>-.13&&abs(u.x)<.08&&q.y>.55){
        float fine=clamp(1.3-w/.009,0.,1.);bool long_=fract(who*.37)>.5;
        // Eyes, brows and mouth, and a beard for some.
        vec2 eye=vec2(abs(u.x)-.029,u.y-.010);
        float lid=length(eye/vec2(.0135,.0068)),iris=length(eye/vec2(.0062,.0066));
        tone=mix(tone,vec3(.60,.56,.52),smoothstep(1.15,.85,lid)*fine*.8);
        tone=mix(tone,vec3(.030,.018,.012),max(smoothstep(1.2,.8,iris),smoothstep(.45,.15,abs(lid-1.05))*step(0.,eye.y))*fine*.9);
        tone=mix(tone,hair*.8,smoothstep(1.2,.7,length((eye-vec2(.002,.023-.1*abs(eye.x)))/vec2(.019,.0042)))*fine*.85);
        tone=mix(tone,vec3(.33,.10,.085),smoothstep(1.2,.6,length((u.xy-vec2(0.,-.052))/vec2(.021,.0062)))*fine*.7);
        if(!long_&&a>.45)tone=mix(tone,hair*1.2+skin*.12,smoothstep(-.022,-.038,u.y-.25*abs(u.x))*(1.-.8*smoothstep(1.4,.8,length((u.xy-vec2(0.,-.052))/vec2(.021,.008))))*.78);
        tone*=1.-.14*smoothstep(.03,.0,length(u.xy-vec2(0.,-.030)));
      }
    }
    float fold=clamp(shopPerson(p+N*.055,pose,who).x/.055,0.,1.);
    // The lamps of the room, and by day what comes in from the street.
    bool bright=n>6.5&&n<9.5||n>15.5&&n<18.5||n==20.;
    vec3 L=normalize(vec3(.35*sin(who),1.,.55)),lamp=bright?vec3(1.05,1.05,1.02):vec3(1.25,1.00,.72);
    float toward=max(dot(N,-normalize(V))*.6+.4,0.);
    vec3 light=lamp*.76*max(dot(N,L)*.72+.28,0.)+vec3(.30,.33,.38)*(1.-.92*dusk)*toward+(bright?vec3(.20):vec3(.17,.13,.09));
    light*=(.45+.55*fold);
    vec3 body=tone*light;
    if(r.y==0.)body+=vec3(.05,.018,.010)*light*(1.-fold);
    if(r.y==3.)body+=.05*lamp*pow(max(dot(reflect(V,N),L),0.),10.);
    return mix(seen,body,cover);
  }
`

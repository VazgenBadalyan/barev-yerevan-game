// The people inside the shops: guests at the tables, staff behind the counters and
// customers at the shelves. They sit and stand where shopRooms.js drew the
// furniture, and how busy a place is belongs to the shop, so nobody appears or
// leaves as you walk up. They turn their heads, shift and lift their cups.
export const peopleGLSL = (steps) => `
  // People that this line of sight comes near: place, facing, pose and who it is.
  vec4 shopSeat[6];vec2 shopSeatOf[6];int shopSeats=0;
  void shopMeet(vec2 at,vec2 face_,float pose,float who){
    if(shopSeats>5)return;
    shopSeat[shopSeats]=vec4(at,face_);shopSeatOf[shopSeats]=vec2(pose,who);shopSeats++;
  }
  // Table i of a place that serves food: where it stands, its shape and its turn.
  // Only for lines of sight that come near it.
  bool shopPlace(int i,vec3 o,vec3 d,float far,float kind,float seed,float D,float half_,float bay,float bays,float door,out vec3 m,out vec4 style,out mat2 R,out float id){
    m=vec3(0.);style=vec4(0.);R=mat2(1.);id=0.;
    if(kind==2.||i==4&&bays<2.5)return false;
    float row=i<2?0.:1.,k=i==4?9.:float(i%2);
    if(row>.5&&kind!=3.&&kind!=5.)return false;
    if(bays<2.5&&i==1)return false;
    // Skip over the bay with the door.
    float b=k+(k>=door?1.:0.);
    if(b>bays-.5){if(row<.5||door>8.)return false;b=door;}
    id=seed*5.+float(i)*3.+kind;
    m=vec3(-half_+bay*(b+.5)+.22*(shopHash(id)-.5)*max(bay-1.8,0.),.02,row<.5?.92+.14*shopHash(id+1.):2.35+.25*shopHash(id+1.));
    if(kind==5.&&row>.5)m.z=D-1.81;
    if(!shopPasses(o,d,m.xz,.98,far))return false;
    if(kind==3.&&row>.5&&shopHash(id+2.)<.12)return false;
    float place=shopHash(seed+14.);
    float type=kind==1.?(place<.55?0.:2.):kind==3.?(place<.5?1.:place<.8?2.:0.):kind==4.?(place<.5?3.:2.):3.;
    style=vec4(type,.47+.17*shopHash(id+3.),.47+.17*shopHash(id+4.),shopHash(id+5.));
    float yaw=(shopHash(id+6.)-.5)*(row<.5?.75:.4),cs=cos(yaw),sn=sin(yaw);R=mat2(cs,-sn,sn,cs);
    return true;
  }
  // Person i: position on the floor, the way they face, and what they do.
  // pose: 0 stands, 1 sits on a chair, 2 on a stool, 3 works with both hands, 4 reaches out.
  void shopTableGuests(vec3 o,vec3 d,float far,float seed,vec3 m,vec4 style,mat2 R,float id){
    if(shopHash(id+8.)>.30+.50*shopHash(seed+60.))return;
    for(int i=0;i<2;i++){
      float side=float(i)*2.-1.;
      vec2 at=m.xz+vec2(side*(side<0.?style.y:style.z),0.)*R,f=vec2(-side,0.)*R;
      if(shopPasses(o,d,at+f*.12,.48,far)&&shopHash(id+9.5+side)<.82)shopMeet(at,f,style.x>2.5?2.:1.,id*3.1+side*5.);
    }
  }
  bool shopGuest(int i,float kind,float seed,float W,float D,float half_,float bay,float bays,float door,float mid,out vec2 at,out vec2 face_,out float pose,out float who){
    at=face_=vec2(0.);pose=0.;who=seed*7.+float(i)*13.;
    float busy=.30+.50*shopHash(seed+60.),flip=mid<0.?1.:-1.,h=shopHash(who+1.),h2=shopHash(who+2.);
    if(kind>.5&&kind<5.5){
      float front=D-(kind==4.?1.75:1.45),reach=kind>3.5||bays<2.5?W*.86:W*.45;
      float x0=flip>0.?-W:-reach,x1=flip>0.?reach:W;
      if(i>1)return false;
      if(i==0){
        if(kind==3.)return false;
        // Beside the coffee machine, the spits or the fridge, not behind it.
        at=vec2(mix(x0,x1,flip>0.?.24+.08*h:.76-.08*h),front+.84);face_=normalize(vec2(.25*(h2-.5),-1.));pose=3.;return true;
      }
      if(kind==3.||kind==5.||h>busy+.15)return false;
      at=vec2(mix(x0,x1,flip>0.?.36+.1*h2:.64-.1*h2),front-.36);face_=normalize(vec2(.5*(h2-.5),1.));pose=h2<.4?4.:0.;return true;
    }
    if(i>3)return false;
    bool desk=kind==11.||kind==13.||kind==15.;
    if(i==0){
      if(desk){at=vec2(-W*.48+.27,D-.56);}
      else if(kind==8.||kind==14.)at=vec2((flip>0.?-W+.5:W-2.1)+.45,D-.52);
      else if(kind==12.)at=vec2((flip>0.?-W+.5:W-2.1)+.40,2.74);
      else{if(h>.8)return false;at=vec2((h2-.5)*max(W-1.2,.2),kind==10.?D-.72:min(3.08,D-.62));}
      face_=normalize(vec2(.4*(h2-.5),-1.));pose=desk||kind>7.5&&kind!=10.&&kind!=9.?3.:0.;return true;
    }
    if(i==1){
      if(h>busy+.2)return false;
      if(desk)at=vec2(h2<.5?-W*.48:0.,D-1.72);
      else if(kind==12.)at=vec2(-.675+.2*flip,3.5+1.4*h2);
      else if(kind==8.||kind==14.)at=vec2(flip*W*(.15+.4*h2),D-(kind==8.?.86:1.3));
      else at=vec2(-flip*(.55+h2*max(W-1.6,.1)),D-.84);
      face_=kind==12.?vec2(h2<.5?1.:-1.,0.):normalize(vec2(.6*(h2-.5),1.));pose=desk?0.:h2<.45?4.:0.;return true;
    }
    if(i==2){
      if(h>busy)return false;
      if(desk&&kind!=15.){at=vec2(-flip*(W-.55),1.35+.56*floor(h2*2.99));face_=vec2(flip,0.);pose=1.;return true;}
      if(W<1.7)return false;
      at=vec2(-flip*(W-.86),1.75+h2*max(D-3.3,.2));face_=normalize(vec2(-flip,.5*(h2-.5)));pose=h2>.6?4.:0.;return true;
    }
    if(h>busy*.6||desk||kind==12.||W<1.7)return false;
    at=vec2(flip*(W-.95),1.5+.5*h2);face_=normalize(vec2(-flip*.3,h2<.5?1.:-.6));return true;
  }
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
    leg=min(leg,(length(vec2(length(vec2(max(abs(q.x)-.045,0.),q.z*1.05)),q.y+.055))-.094)*.9);
    if(leg<r.x)r=vec2(leg,2.);
    if(shoe<r.x)r=vec2(shoe,4.);
    return r;
  }
  void shopCrowd(float kind,float seed,vec3 o,vec3 d,float travelled,float pix,float W,float D,float half_,float bay,float bays,float door,float mid,inout float far,inout vec3 c){
    vec3 floor_=o+d*far;bool ground=floor_.y<.05;
    int most=kind>.5&&kind<5.5?2:4;float clerk=seed*7.;
    for(int i=0;i<most;i++){
      vec2 at,f;float pose,who;
      if(shopGuest(i,kind,seed,W,D,half_,bay,bays,door,mid,at,f,pose,who)&&shopPasses(o,d,at+f*(pose>.5?.12:0.),pose>.5?.48:.36,far))shopMeet(at,f,pose,who);
    }
    for(int i=shopNone;i<shopSeats;i++){
      vec2 at=shopSeat[i].xy,f=shopSeat[i].zw;float pose=shopSeatOf[i].x,who=shopSeatOf[i].y;
      if(!shopPasses(o,d,at+f*(pose>.5?.12:0.),pose>.5?.48:.36,far))continue;
      bool sits=pose==1.||pose==2.;
      if(ground&&!sits){vec2 g=floor_.xz-at;c*=1.-.55*exp(-14.*dot(g,g));}
      vec3 O=o-vec3(at.x,.02,at.y),P=vec3(O.x*f.y-O.z*f.x,O.y,O.x*f.x+O.z*f.y),V=vec3(d.x*f.y-d.z*f.x,d.y,d.x*f.x+d.z*f.y);
      vec2 span=shopSpan(P,V,vec3(-.31,0.,-.20),vec3(.31,shopHip(pose)+.86,sits||pose>2.5?.54:.24));
      float s=span.x,e=min(span.y,far);
      if(s>=e)continue;
      float near=1e3,hit=s,w=pix*(travelled+s);vec2 r;
      for(int j=0;j<${steps};j++){
        r=shopPerson(P+V*s,pose,who);float gap=r.x/w;
        if(gap<near){near=gap;hit=s;}
        if(gap<.25||r.x<.0012){near=0.;break;}
        s+=max(r.x*.95,w*.35);if(s>e)break;
      }
      float cover=1.-smoothstep(.1,.9,near);
      if(cover<=.01)continue;
      vec3 p=P+V*hit;r=shopPerson(p,pose,who);
      float h=max(.0035,w*.6);vec3 N=vec3(0.);
      for(int a=shopNone;a<4;a++){vec3 e=shopSide(a);N+=e*shopPerson(p+e*h,pose,who).x;}
      N=normalize(N);
      float a=shopHash(who+3.),b=shopHash(who+4.),v=shopHash(who+5.);
      vec3 skin=mix(vec3(.60,.36,.24),vec3(.44,.235,.14),v),hair=b<.45?vec3(.022,.015,.012):b<.75?vec3(.065,.033,.018):b<.88?vec3(.16,.085,.035):vec3(.30,.29,.28);
      bool staff=who==clerk&&!sits;
      vec3 q=shopPosture(p,pose,who),tone=skin;
      if(r.y==1.){
        tone=staff?(kind>9.5&&kind!=14.?vec3(.56,.57,.57):kind==5.||kind==3.||kind==0.||kind==9.?vec3(.028,.028,.032):vec3(.52,.49,.43)):cloth[int(fract(a*7.3+b*3.1+v)*9.99)]*(.75+.3*b)+.014;
        // Staff who serve food wear an apron.
        if(staff&&kind<5.5&&kind>.5)tone=mix(tone,kind==5.?vec3(.16,.085,.04):vec3(.10,.14,.115),step(q.y,.30)*step(abs(q.x),.12)*step(0.,q.z));
        else if(a<.35)tone*=1.-.45*smoothstep(.005+w,.0,abs(q.x))*step(0.,q.z);
        else if(a>.8)tone=mix(tone,vec3(.60,.57,.50),step(.5,fract(q.y/.055))*clamp(1.-w/.03,0.,1.)*.7);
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
      bool bright=kind>9.5&&kind!=14.||kind==4.;
      vec3 L=normalize(vec3(.35*sin(who),1.,.55)),lamp=bright?vec3(1.05,1.05,1.02):vec3(1.25,1.00,.72);
      vec3 street=vec3(d.x,0.,d.z);float toward=max(dot(N,-normalize(V))*.6+.4,0.);
      vec3 light=lamp*max(dot(N,L)*.65+.35,0.)+vec3(.30,.33,.38)*(1.-.92*shopDusk)*toward+(bright?vec3(.20):vec3(.17,.13,.09));
      if(kind==5.)light*=.72;
      light*=(.45+.55*fold);
      vec3 body=tone*light;
      if(r.y==0.)body+=vec3(.05,.018,.010)*light*(1.-fold);
      if(r.y==3.)body+=.05*lamp*pow(max(dot(reflect(V,N),L),0.),10.);
      c=mix(c,body,cover);
      if(cover>.5){far=hit;ground=false;}
    }
  }
`

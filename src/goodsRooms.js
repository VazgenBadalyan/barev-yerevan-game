// What stands inside the shops that sell things: bags and shoes, books,
// jewellery, electronics, medicines, groceries, flowers, and the banks.
// shopRooms.js calls shopStoreShell() for the walls and shopStore() for the rest.
export const goodsGLSL = (steps) => `
  // Shelves of goods: rgb and coverage. what: 0 books, 1 medicines, 2 groceries, 3 bags and shoes, 4 boxes.
  vec4 shopGoods(float a,float y,float px,float seed,float what){
    if(what>4.5){
      // Spectacles, two by two on thin lit shelves.
      float r=floor(y/.20),f=y-r*.20-.085,h=shopHash(floor(a/.21)+r*13.+seed),u=abs((fract(a/.21)-.5)*.21);
      float round_=mix(length(vec2(u-.036,f)*vec2(.92,1.12)),max(abs(u-.036),abs(f)*1.35)*1.05,step(.5,h))-.027;
      float on=smoothstep(.0035+px,.002,abs(round_))+smoothstep(.003+px,.002,abs(f-.008))*step(u,.010);
      on=clamp(on,0.,1.)*step(h,.93)*min(1.,.012/max(px,.004));
      vec3 rim=h<.4?vec3(.025):h<.6?vec3(.27,.12,.045):h<.8?vec3(.55,.42,.18):vec3(.30,.04,.05);
      float lens=smoothstep(px,-px,round_)*.35*step(h,.93);
      float board=smoothstep(px,-px,y-r*.20-.010);
      return vec4(mix(mix(vec3(.24,.29,.32),rim,on),vec3(.72),board),max(max(on,lens),board));
    }
    float high=what<.5?.31:what<1.5?.25:what<2.5?.34:what<3.5?.47:.38;
    float row=floor(y/high),f=y-row*high,lot=shopHash(floor(a/(what<.5?.9:.46))+row*7.+seed);
    float wide=what<.5?.036:what<1.5?.074:what<2.5?.092:what<3.5?.46:.21;
    float i=floor(a/wide),h=shopHash(i+row*13.+seed),u=(fract(a/wide)-.5)*wide,half_=wide*.46,tall;
    vec3 col;
    if(what<.5){
      tall=.19+.085*fract(h*7.3);half_=wide*(.36+.12*h);
      vec3 set=clothOf(floor(a/.9)*3.+row+seed);
      col=mix(set,h<.22?vec3(.60,.56,.47):h<.4?vec3(.32,.05,.04):h<.6?vec3(.05,.11,.18):h<.78?vec3(.10,.17,.09):vec3(.42,.27,.09),step(.35,lot));
      col=mix(col,vec3(.68,.58,.36),step(abs(f-tall*.72),.007)+.7*step(abs(f-tall*.30),.004));
    }else if(what<1.5){
      tall=.09+.09*lot+.02*h;
      vec3 band=lot<.25?vec3(.05,.34,.24):lot<.5?vec3(.07,.20,.48):lot<.75?vec3(.60,.16,.10):vec3(.56,.40,.09);
      col=mix(vec3(.74,.75,.73),band,step(abs(f-tall*.38),tall*.20)+step(abs(u+wide*.32),.005));
    }else if(what<2.5){
      tall=.15+.12*lot;half_=wide*(lot<.4?.40:.47);
      col=lot<.17?vec3(.58,.07,.04):lot<.33?vec3(.62,.40,.05):lot<.5?vec3(.08,.27,.10):lot<.66?vec3(.06,.16,.40):lot<.83?vec3(.66,.62,.53):vec3(.40,.17,.05);
      col=mix(col,vec3(.76,.72,.62),step(abs(f-tall*.52),tall*.16));
      if(lot<.4)col*=1.12-.9*pow(abs(u)/half_,2.);
    }else if(what<3.5){
      vec3 hide=h<.3?vec3(.29,.12,.045):h<.5?vec3(.045,.038,.035):h<.68?vec3(.24,.035,.035):h<.85?vec3(.52,.42,.30):vec3(.10,.13,.11);
      col=hide*(.75+1.2*f);
      if(lot<.55){
        tall=.19;half_=.145-.12*f;
        float ring=abs(length(vec2(u,(f-.19)*.8))-.068)-.009;
        float on=max(smoothstep(px,-px,abs(u)-half_)*smoothstep(px,-px,f-tall),smoothstep(px,-px,ring)*step(.19,f));
        col=mix(col,vec3(.62,.47,.20),smoothstep(.012+px,.008,length(vec2(u,f-.13)))*.8);
        return vec4(mix(col,vec3(.24,.14,.07),smoothstep(px,-px,f-.014)),max(on*step(h,.92),smoothstep(px,-px,f-.014)));
      }
      // A pair of shoes, toes to one side.
      float q=abs(u)-.085,e=length(vec2((q-.01)*.9,(f-.045)*1.5))-.055;
      float heel=max(abs(q+.045)-.02,abs(f-.05)-.05);
      float on=smoothstep(px,-px,min(e,heel));
      return vec4(mix(col,vec3(.24,.14,.07),smoothstep(px,-px,f-.014)),max(on,smoothstep(px,-px,f-.014)));
    }else{
      tall=.17+.10*lot;
      vec3 art=lot<.33?vec3(.10,.22,.48):lot<.66?vec3(.035,.035,.04):vec3(.42,.12,.28);
      col=mix(vec3(.74,.74,.75),art,step(abs(f-tall*.55),tall*.26)*step(abs(u),wide*.33));
    }
    float fade=clamp(px/(wide*.5),0.,1.);
    col*=1.-.38*(1.-fade)*smoothstep(half_*.72,half_,abs(u));
    float on=smoothstep(px,-px,abs(u)-half_)*smoothstep(px,-px,f-tall-.014)*step(h,.95);
    on=mix(on,.86*smoothstep(px,-px,f-tall),fade);
    float board=smoothstep(px,-px,f-.014);
    vec3 shelf=what<.5?vec3(.17,.09,.045):vec3(.58,.58,.56);
    col=mix(col,shelf,board);
    // A price strip runs along the front of each shelf in a supermarket.
    if(what>1.5&&what<2.5)col=mix(col,vec3(.72,.62,.18),board*step(.4,shopHash(floor(a/.23)+row)));
    return vec4(col,max(on,board));
  }
  float shopRound(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
  // One object in the window on its stand. what: 7 bag, 8 books, 9 necklace.
  // Parts: 1 stand, 2 object, 3 metal, 4 paper.
  vec2 shopShown(vec3 p,float what,vec2 s){
    float high=what==8.?.10+.22*s.x:.16+.42*s.x;
    vec2 r=vec2(shopRound(p-vec3(0.,high*.5,0.),vec3(what==9.?.13:.21,high*.5,what==9.?.13:.17),.006),1.);
    vec3 q=p-vec3(0.,high,0.);
    float b;
    if(what==7.){
      float w=.17+.05*s.y,t=.13+.03*fract(s.y*5.);
      vec3 m=q-vec3(0.,t,0.);m.x/=1.-.45*m.y;
      b=shopRound(m,vec3(w,t,.075-.10*m.y),.022)*.85;
      vec3 g=q-vec3(0.,2.*t-.01,0.);g.z=abs(g.z)-.035;
      float ring=length(vec2(length(g.xy*vec2(1.,.82))-.085,g.z))-.0085;
      if(ring<b)b=ring;
      float clasp=shopRound(q-vec3(0.,t*1.35,-.082+.03*t),vec3(.022,.014,.012),.004);
      if(clasp<b){return clasp<r.x?vec2(clasp,3.):r;}
    }else if(what==8.){
      // A pile lying flat, and one book standing up against it.
      float k=clamp(floor(q.y/.037),0.,4.),turn=(shopHash(k+s.y*9.)-.5)*.5;
      vec3 m=q-vec3(-.05,.0185+.037*k,.02);float cs=cos(turn),sn=sin(turn);m.xz=mat2(cs,-sn,sn,cs)*m.xz;
      b=shopRound(m,vec3(.105,.0165,.075),.003)*.8;
      float paper=shopRound(m-vec3(.004,0.,-.003),vec3(.105,.0125,.0745),.001)*.8;
      vec3 v=q-vec3(.10,.125,-.085);v.z-=.22*(v.y);
      float up=shopRound(v,vec3(.082,.122,.011),.003)*.9;
      if(up<b)b=up;
      if(paper<b-.0005)return paper<r.x?vec2(paper,4.):r;
    }else{
      // A velvet bust: a neck that widens to the shoulders, cut off below.
      float y=q.y,w=mix(.135,.045,smoothstep(.09,.24,y));w=mix(w,.10,smoothstep(.10,.0,y));
      b=max((length(vec2(q.x,(q.z-.02)*(1.35+1.2*smoothstep(.22,.05,y))))-w)*.72,max(-y,y-.33));
      float drop=.215-.115*(.6+.4*s.y),hang=length(vec2(length(vec2(q.x,(y-.235)*(.085/(.235-drop))))-.085,0.));
      float bead=max(hang-.006-.003*sin(atan(y-.2,q.x)*46.),abs(b)-.007);
      bead=max(bead,q.z);
      float gem=length(q-vec3(0.,drop-.01,-.058-.02*s.y))-.013;
      bead=min(bead,gem);
      if(bead<b)return bead<r.x?vec2(bead*.8,3.):r;
    }
    if(b<r.x)r=vec2(b,2.);
    return r;
  }
  // Rows that repeat along the window. what: 12 crates of fruit, 14 buckets of flowers.
  // Parts: 1 stand, 2 fruit or blooms, 3 bucket, 4 leaves.
  vec2 shopRows(vec3 p,float what,float s){
    float deep=what==12.?.46:.36,k=clamp(floor((p.z-.14)/deep),0.,1.),wide=what==12.?.50:.33;
    float r=1e3;
    for(int i=0;i<2;i++){float t=float(i);r=min(r,max(p.y-.06-.24*t,.14+deep*t-p.z));}
    vec2 res=vec2(r,1.);
    float c=floor(p.x/wide),h=shopHash(c*1.9+k*11.+s);
    vec3 q=vec3((fract(p.x/wide)-.5)*wide,p.y-.06-.24*k,p.z-.14-deep*(k+.5));
    if(what==12.){
      vec3 b=q-vec3(0.,.075,0.);
      float box=max(shopRound(b,vec3(.232,.075,.21),.004),-shopRound(b-vec3(0.,.02,0.),vec3(.218,.075,.196),.004));
      if(box<res.x)res=vec2(box,3.);
      // Fruit heaped up towards the back.
      float size=.062+.026*h;vec2 g=vec2(q.x,q.z)/size;vec2 id=floor(g);
      vec2 off=(fract(g)-.5)*size;float lift=.10+.13*(q.z+.2)+.018*shopHash(dot(id,vec2(1.,17.))+h);
      float ball=(length(vec3(off.x,q.y-lift,off.y))-size*.475)*.75;
      ball=max(ball,max(abs(q.x)-.215,abs(q.z)-.193));
      float heap=max(max(q.y-lift,abs(q.x)-.215),abs(q.z)-.193)*.8;
      ball=min(ball,heap);
      if(ball<res.x)res=vec2(ball,2.);
    }else{
      float pot=max(length(q.xz)-.085-.10*q.y,abs(q.y-.13)-.13)*.95;
      if(pot<res.x)res=vec2(pot,3.);
      float tall=.40+.12*h;vec3 v=q-vec3(.02*(h-.5),tall,0.);
      float leaf=max(length(q.xz)-.05-.22*max(q.y-.22,0.)-.012*sin(atan(q.z,q.x)*9.),abs(q.y-tall*.5-.08)-tall*.5+.05)*.7;
      if(leaf<res.x)res=vec2(leaf,4.);
      float bloom=length(v*vec3(1.,1.25,1.))-.135;
      bloom=(bloom-.020*sin(v.x*52.+h*9.)*sin(v.y*55.+1.)*sin(v.z*50.))*.6;
      if(bloom<res.x)res=vec2(bloom,2.);
    }
    return res;
  }
  // Shops with a sign lend the room its colour.
  vec3 shopBrand(float seed){if(vColor.r+vColor.g+vColor.b>.01)return vColor.rgb*.95+.004;float h=shopHash(seed+31.);return h<.3?vec3(.03,.12,.34):h<.5?vec3(.02,.26,.16):h<.7?vec3(.42,.05,.05):h<.85?vec3(.50,.20,.02):vec3(.20,.06,.28);}
  vec3 shopStoreShell(float kind,float seed,vec3 q,vec3 d,int face_,float a,float corner,float px,float H){
    float look=shopHash(seed+5.);bool bright=kind>9.5&&kind!=14.;
    vec3 c;
    if(face_==1){
      if(d.y>0.){
        c=bright?vec3(.44,.45,.45):kind==9.?vec3(.10,.08,.06):vec3(.27,.25,.22);
        if(bright){
          // Long lights in the ceiling.
          vec2 s=vec2(abs(fract(q.x/1.9)-.5)*1.9,abs(fract(q.z/1.7+.2)-.5)*1.7);
          c+=vec3(2.3,2.35,2.3)*smoothstep(px,-px,s.x-.62)*smoothstep(px,-px,s.y-.045);
        }else{
          vec2 s=(fract(vec2(q.x,q.z-.5)/.95+.5)-.5)*.95;
          c+=vec3(2.8,2.2,1.4)*smoothstep(.065+px,.05-min(px,.03),length(s));
        }
        return c;
      }
      if(kind==8.||kind==7.&&look<.5||kind==14.){vec3 t=shopTile(q.zx,vec2(1.1,.13),.006,px,1.,.5,seed);c=(kind==8.?vec3(.21,.115,.055):vec3(.30,.20,.115))*(1.+t.y)*(1.-.5*t.x);}
      else if(kind==9.)c=vec3(.10,.035,.035)*(.9+.2*look);
      else{vec3 t=shopTile(q.xz,vec2(.60),.006,px,0.,.10,seed);c=(kind==7.?vec3(.46,.43,.38):kind==12.?vec3(.46,.46,.44):vec3(.50,.51,.51))*(1.+t.y)*(1.-.25*t.x);}
      if(kind!=9.)c+=(bright?.30:.13)*pow(1.-abs(d.y),3.);
      return c*(.5+.5*smoothstep(0.,.5,corner));
    }
    vec3 brand=shopBrand(seed);
    if(kind==7.)c=look<.5?vec3(.50,.43,.34):vec3(.36,.35,.33);
    else if(kind==8.)c=look<.6?vec3(.13,.07,.035):vec3(.09,.14,.11);
    else if(kind==9.)c=look<.4?vec3(.30,.20,.09):look<.7?vec3(.045,.055,.09):vec3(.26,.07,.065);
    else if(kind==10.)c=vec3(.56,.57,.58);
    else if(kind==15.)c=mix(vec3(.60,.60,.58),brand,step(2.25,q.y));
    else if(kind==11.)c=mix(vec3(.60,.62,.60),vec3(.04,.30,.20),step(2.25,q.y));
    else if(kind==12.)c=mix(vec3(.55,.55,.52),brand*1.3,step(abs(q.y-2.45),.16));
    else if(kind==13.)c=mix(vec3(.58,.58,.56),brand,step(2.12,q.y));
    else c=look<.5?vec3(.44,.45,.38):vec3(.20,.24,.18);
    float seam=abs(fract(a/1.2)-.5);
    c*=1.-.28*smoothstep(.49-px,.5,seam)*clamp(1.-px*10.,0.,1.);
    if(bright)c*=.72+.22*smoothstep(0.,1.6,q.y);
    else{float s=(fract(a/.95+.5)-.5)*.95,reach=max(H-q.y,.02);c*=vec3(.34,.31,.27)+vec3(1.25,.98,.64)*exp(-pow(s/(.10+.34*reach),2.))*exp(-reach*.7);}
    return c*(.6+.4*smoothstep(0.,.45,corner))*(.75+.25*smoothstep(0.,.5,q.y));
  }
  // Screens with a slow wash of colour.
  vec3 shopScreen(vec2 u,float s){
    vec3 a=.5+.5*cos(6.28*(s+vec3(0.,.23,.51))),b=.5+.5*cos(6.28*(s+.35+vec3(.1,.42,.6)));
    float w=smoothstep(.0,1.,u.y+.28*sin(u.x*4.+s*9.)+.10*sin(u.x*9.-s*20.));
    vec3 e=mix(a*a,b*b,w);e=mix(vec3(dot(e,vec3(.3,.5,.2))),e,.62);
    return mix(e,vec3(.10,.22,.42),.35)*(.75+.4*smoothstep(.08,.0,abs(w-.5)));
  }
  void shopStore(float kind,float seed,vec3 o,vec3 d,float travelled,float pix,float W,float D,float H,float half_,float bay,float bays,float door,float mid,inout float far,inout vec3 c){
    vec3 n,brand=shopBrand(seed);float flip=mid<0.?1.:-1.;
    float what=kind==8.?0.:kind==11.?1.:kind==12.?2.:kind==7.?3.:kind==10.?4.:kind==15.?5.:-1.;
    bool bright=kind>9.5&&kind!=14.;
    // Goods along the back wall and down both sides.
    if(what>-.5){
      float back=(D-.30-o.z)/d.z;
      if(back>0.&&back<far){
        vec3 g=o+d*back;float p=pix*(travelled+back);
        float gap=kind==10.?W*.62:kind==11.||kind==15.?.62:0.,top=kind==8.?2.65:kind==12.?1.98:2.22;
        if(abs(g.x)<W-.32&&abs(g.x)>gap&&g.y>.16&&g.y<top){
          float glow=exp(-fract((top-g.y)/(what<.5?.31:.40))*2.2);
          vec3 deep=kind==8.?vec3(.05,.028,.015):bright?vec3(.36,.37,.37):vec3(.30,.22,.13);
          vec4 s=shopGoods(g.x,g.y-.16,p,seed,what);
          c=mix(deep*(.6+.6*glow),s.rgb*(bright?1.12:.62+.75*glow)*(bright?vec3(1.):vec3(1.15,1.,.80)),s.a);
          float post=abs(fract(g.x/1.3)-.5)*1.3;
          c=mix(c,kind==8.?vec3(.15,.08,.04):bright?vec3(.55):vec3(.45,.33,.18),smoothstep(.02+p,.012,post)*.9);
          far=back;
        }
      }
      float along=((d.x>0.?W-.32:.32-W)-o.x)/d.x;
      if(along>0.&&along<far){
        vec3 g=o+d*along;float p=pix*(travelled+along),top=kind==8.?2.65:2.0;
        if(g.z>1.35&&g.z<D-.34&&g.y>.16&&g.y<top){
          vec4 s=shopGoods(g.z,g.y-.16,p,seed+50.+sign(d.x),what);
          vec3 deep=kind==8.?vec3(.04,.022,.012):bright?vec3(.33,.34,.34):vec3(.24,.18,.11);
          c=mix(deep,s.rgb*(bright?1.:.85)*(bright?vec3(1.):vec3(1.1,.98,.80)),s.a);far=along;
        }
      }
    }
    float back=(D-.05-o.z)/d.z;vec3 g=o+d*back;float p=pix*(travelled+back);
    if(back>0.&&back<=far+.12){
      if(kind==11.){
        // The green cross.
        vec2 u=abs(g.xy-vec2(0.,1.62));float cross_=min(max(u.x-.24,u.y-.08),max(u.x-.08,u.y-.24));
        c=mix(c,vec3(.10,1.5,.55),smoothstep(.01+p,-p,cross_));c+=vec3(.02,.24,.09)*exp(-max(cross_,0.)*7.);
      }
      if(kind==10.){
        // Large screens on the wall.
        float w=1.02,i=floor(g.x/1.12+.5),u=g.x-i*1.12;vec2 v=vec2(u/w+.5,(g.y-1.22)/.60);
        if(abs(g.x)<W*.60&&v.x>0.&&v.x<1.&&v.y>0.&&v.y<1.){float e=min(min(v.x,1.-v.x)*w,min(v.y,1.-v.y)*.6);c=mix(vec3(.02),shopScreen(v,shopHash(seed+i))*1.25,smoothstep(.012,.016+p,e));}
      }
      if(kind==13.){
        // A name in plain bars above the desks, and two boards with rates.
        float mark=max(abs(g.x)-.9,abs(g.y-2.5)-.065);mark=max(mark,-(abs(fract(g.x/.23)-.5)*.23-.018));
        c=mix(c,vec3(1.5,1.5,1.42),smoothstep(.01+p,-p,mark));
        vec2 u=vec2(abs(g.x)-1.15,g.y-1.55);
        if(abs(u.x)<.42&&abs(u.y)<.30){float row=floor(u.y*13.),line=step(abs(fract(u.y*13.)-.5),.22)*(step(abs(u.x+.22),.10)+step(abs(u.x-.12),.05)+step(abs(u.x-.29),.05));c=vec3(.02,.03,.05)+mix(vec3(.9,.7,.2),vec3(.3,.9,.5),step(.5,shopHash(row)))*mix(line,.25,clamp(p/.03,0.,1.))*.8;}
      }
      if(kind==9.){
        // Lit niches in the back wall.
        float i=floor(g.x/1.05+.5),u=abs(g.x-i*1.05);
        if(abs(g.x)<W-.5&&u<.36&&g.y>1.0&&g.y<2.05){float e=min(.36-u,min(g.y-1.,2.05-g.y));c=mix(vec3(.55,.41,.19),vec3(.80,.62,.36)*(.55+.9*exp(-(2.05-g.y)*2.2)),smoothstep(.02,.026+p,e));
          float shelf=abs(g.y-1.5);c=mix(c,vec3(.62,.50,.28),smoothstep(.014+p,.008,shelf));
          vec2 v=vec2(g.x-i*1.05,mod(g.y-1.,.5)-.02);float bust=max(abs(v.x)-.085*smoothstep(.25,.0,v.y)-.03,max(-v.y,v.y-.27));c=mix(c,vec3(.52,.47,.40)*(1.-2.*abs(v.x)),smoothstep(p,-p,bust));}
      }
    }
    // A counter at the back.
    if(kind==11.||kind==15.||kind==13.||kind==14.||kind==12.||kind==8.){
      float x0=kind==8.||kind==14.||kind==12.?(flip>0.?-W+.5:W-2.1):-W*.72,x1=kind==8.||kind==14.||kind==12.?x0+1.6:W*.72,z=D-1.35,top=kind==13.?.98:1.02;
      if(kind==12.)z=1.95;
      float t=shopBox(o,d,vec3(x0,.02,z),vec3(x1,top,z+.55),n);
      if(t<far){
        far=t;vec3 q=o+d*t;float a=n.z!=0.?q.x:q.z,e=pix*(travelled+t);
        vec3 body=kind==8.||kind==14.?vec3(.22,.12,.06):vec3(.60,.61,.60);
        c=n.y>.5||q.y>top-.04?(bright?vec3(.66,.66,.64):vec3(.36,.22,.12)):body*(.55+.5*smoothstep(0.,top,q.y));
        if(n.y<.5&&kind!=8.&&kind!=14.)c=mix(c,brand*(.6+.5*q.y),step(abs(q.y-.62),.10));
        if(n.y<.5)c*=1.-.35*smoothstep(.488-e,.5,abs(fract(a/.8)-.5))*clamp(1.-e*14.,0.,1.);
      }
      // Glass between the desks in a bank, tills elsewhere.
      for(int i=0;i<3;i++){
        float k=float(i),x=mix(x0,x1,(k+.5)/3.);if(kind!=13.&&kind!=11.&&i!=1)continue;
        t=shopBox(o,d,vec3(x-.19,top,z+.2),vec3(x+.19,top+.30,z+.235),n);
        if(t<far){far=t;c=n.z<0.?vec3(.045):vec3(.10);}
        if(kind==13.){t=shopBox(o,d,vec3(x+(x1-x0)/6.-.012,top,z+.02),vec3(x+(x1-x0)/6.+.012,top+.48,z+.5),n);if(t<far){c=mix(c,vec3(.62,.75,.75),.45);}}
      }
    }
    if(kind==12.){
      // Aisles: tall shelves that run away from the window.
      for(int i=0;i<4;i++){
        float x=(float(i)-1.5)*1.75+.2*flip;if(abs(x)>W-.95)continue;
        vec3 lo=vec3(x-.30,.02,2.75),hi=vec3(x+.30,1.62,D-.95);
        float t=shopBox(o,d,lo,hi,n);
        if(t<far){far=t;vec3 q=o+d*t;float e=pix*(travelled+t);
          if(n.y>.5)c=vec3(.5);
          else{vec4 s=shopGoods(n.x!=0.?q.z:q.x,q.y-.12,e,seed+float(i)*9.+n.x,2.);c=mix(vec3(.34,.35,.35),s.rgb*1.1,s.a*step(.12,q.y))*(n.x!=0.?.82:1.);}
        }
      }
    }
    if(kind==13.||kind==11.||kind==15.){
      // A row of chairs for people who wait.
      float x=-flip*(W-.55);
      for(int i=0;i<3;i++){float z=1.35+.56*float(i);
        float t=shopBox(o,d,vec3(x-.22,.40,z-.23),vec3(x+.22,.46,z+.23),n);if(t<far){far=t;c=brand*(n.y>.5?1.5:.8)+.03;}
        t=shopBox(o,d,vec3(x+(-flip)*.20-.02,.46,z-.23),vec3(x+(-flip)*.20+.02,.86,z+.23),n);if(t<far){far=t;c=brand*1.15+.03;}
        t=shopBox(o,d,vec3(x-.02,.02,z-.02),vec3(x+.02,.40,z+.02),n);if(t<far){far=t;c=vec3(.3);}}
    }
    if(kind==7.||kind==8.||kind==9.||kind==10.){
      // Tables in the middle of the shop. Electronics get one by the window too.
      for(int i=0;i<3;i++){
        float k=float(i),z=kind==10.?.62+1.12*k:2.15+.95*k;if(kind!=10.&&i>0)break;if(z>D-.9)break;
        float w=kind==10.?min(W-.75,1.9):kind==9.?min(W-.6,1.7):.80,x=kind==10.?0.:(shopHash(seed+3.)-.5)*max(W-1.6,0.),top=kind==9.?.96:.80;
        if(door<2.5&&i==0&&kind==10.){float l=mid-.75,r=mid+.75;x=flip>0.?(r+W)*.5:(l-W)*.5;w=(flip>0.?W-r:l+W)*.5-.25;}
        bool leggy=kind==10.;
        float t=shopBox(o,d,vec3(x-w,leggy?top-.075:.02,z),vec3(x+w,top,z+.62),n);
        vec3 wood=kind==9.?vec3(.32,.21,.10):kind==10.?vec3(.48,.31,.17):shopHash(seed+4.)<.5?vec3(.58,.55,.50):vec3(.24,.13,.06);
        if(t<far){
          far=t;vec3 q=o+d*t;float e=pix*(travelled+t);
          c=wood*(n.y>.5?1.2:leggy?.8:.5+.25*smoothstep(.02,.8,q.y));
          if(kind==9.&&q.y>.62){
            // A glass top with watches and rings on velvet.
            float inb=n.y>.5?.10/max(-d.y,.05):.16/max(abs(d.z),.1);vec3 v=n.y>.5?q+d*inb:q;
            vec2 u=vec2((fract((v.x-x)/.17)-.5)*.17,n.y>.5?(fract((v.z-z)/.19)-.5)*.19:v.y-.80);
            float ring=abs(length(u)-.032)-.009,face_=length(u)-.022;
            vec3 b=vec3(.60,.52,.40)*(n.y>.5?.9:.75);float h=shopHash(floor((v.x-x)/.17)+seed);
            float fine=clamp(1.-e/.03,0.,1.);
            b=mix(b,h<.5?vec3(.85,.62,.22):vec3(.74,.75,.76),smoothstep(e,-e,ring)*fine);
            b=mix(b,h<.4?vec3(.80):vec3(.03,.045,.08),smoothstep(e,-e,face_)*fine);
            c=b+.10*smoothstep(.10,.0,abs(fract((q.x+q.y+q.z)*.8)-.5));
            c=mix(vec3(.50,.36,.15),c,step(.012,min(min(q.x-x+w,x+w-q.x),n.y>.5?min(q.z-z,z+.62-q.z):top-q.y)));
          }
        }
        if(leggy)for(int j=0;j<2;j++){float s=float(j)*2.-1.;t=shopBox(o,d,vec3(x+s*(w-.10)-.05,.02,z+.04),vec3(x+s*(w-.10)+.05,top-.07,z+.58),n);if(t<far){far=t;c=wood*(n.z!=0.?.62:.45);}}
        if(kind==10.){
          // Phones stand in a row at the front, laptops behind them.
          float s=(z+.17-o.z)/d.z;vec3 q=o+d*s;
          if(s>0.&&s<far){float a=q.x-x,m=(fract(a/.21)-.5)*.21,e=pix*(travelled+s);vec2 v=vec2(m,q.y-top-.075);float shape=max(abs(v.x)-.037,abs(v.y)-.073);if(abs(a)<w-.12&&shape<e){float in_=smoothstep(.006+e,.004-e,shape+.010);c=mix(c,mix(vec3(.02),shopScreen(v/vec2(.074,.146)+.5,shopHash(floor(a/.21)+k*7.+seed))*1.35,in_),smoothstep(e,-e,shape));if(shape<0.)far=s;}}
          s=(z+.44-o.z)/d.z;q=o+d*s;
          if(s>0.&&s<far){float a=q.x-x,m=(fract(a/.52)-.5)*.52,e=pix*(travelled+s);vec2 v=vec2(m,q.y-top-.115);float shape=max(abs(v.x)-.16,abs(v.y)-.105);if(abs(a)<w-.2&&shape<e){float in_=smoothstep(e,-e,shape+.009);c=mix(c,mix(vec3(.30),shopScreen(v/vec2(.32,.21)+.5,shopHash(floor(a/.52)+k*3.+seed+.4))*1.2,in_),smoothstep(e,-e,shape));if(shape<0.)far=s;}}
        }
        if(kind==7.||kind==8.)for(int j=0;j<5;j++){
          float m=float(j),r=shopHash(m+seed*1.3),bx=x-w+.18+m*(2.*w-.36)*.25,h=.05+.15*r;
          t=shopBox(o,d,vec3(bx-.10,top,z+.12+.1*r),vec3(bx+.10,top+h,z+.40+.1*r),n);
          if(t<far){far=t;vec3 q=o+d*t;float e=pix*(travelled+t),y=(q.y-top)/.036,l=fract(y);vec3 cover=clothOf(m*5.+floor(y)+seed);
            c=n.y>.5?cover*1.5+.03:kind==8.?mix(mix(vec3(.62,.58,.49),cover,step(.78,l)+step(l,.12)),mix(cover,vec3(.5),.6),clamp(e/.02,0.,1.)):vec3(.55,.50,.42)*(.7+.4*step(.1,l));}
        }
      }
    }
    vec3 floor_=o+d*far;
    // The windows.
    for(int i=0;i<3;i++){
      float k=float(i);if(k>bays-.5||k==door)continue;
      float l=-half_+bay*k;
      if(kind==12.||kind==14.){
        vec3 at=vec3(0.,kind==14.?.12:.30,0.);
        vec2 span=shopSpan(o-at,d,vec3(l+.08,-.4,.13),vec3(l+bay-.08,kind==14.?1.05:.72,1.07));
        float s=span.x,e=min(span.y,far),near=1e3,hit=s,w=pix*(travelled+s);
        if(s>=e)continue;
        vec2 r;
        for(int j=0;j<${steps};j++){
          r=shopRows(o-at+d*s,kind,seed);float gap=r.x/w;
          if(gap<near){near=gap;hit=s;}
          if(gap<.25||r.x<.0012){near=0.;break;}
          s+=max(r.x*.92,w*.35);if(s>e)break;
        }
        float cover=1.-smoothstep(.1,.9,near);if(cover<=.01)continue;
        vec3 q=o-at+d*hit;r=shopRows(q,kind,seed);float h=max(.003,w*.6);vec3 N=vec3(0.);
      for(int a=shopNone;a<4;a++){vec3 e=shopSide(a);N+=e*shopRows(q+e*h,kind,seed).x;}
      N=normalize(N);
        float wide=kind==12.?.50:.33,deep=kind==12.?.46:.36,row=clamp(floor((q.z-.14)/deep),0.,1.),v=shopHash(floor(q.x/wide)*1.9+row*11.+seed),v2=fract(v*7.7);
        vec3 tone;
        if(r.y==1.)tone=kind==12.?vec3(.10,.19,.11):vec3(.27,.16,.085);
        else if(kind==12.)tone=r.y==3.?(v2<.6?vec3(.42,.27,.13):vec3(.07,.24,.12)):v2<.2?vec3(.62,.05,.03):v2<.38?vec3(.75,.30,.02):v2<.54?vec3(.30,.42,.05):v2<.70?vec3(.74,.55,.06):v2<.85?vec3(.17,.035,.09):vec3(.62,.36,.18);
        else if(r.y==3.)tone=v2<.4?vec3(.34,.36,.36):v2<.7?vec3(.05,.10,.08):vec3(.60,.58,.52);
        else if(r.y==4.)tone=vec3(.075,.16,.04);
        else{
          vec3 petal=v2<.2?vec3(.62,.03,.05):v2<.4?vec3(.70,.32,.36):v2<.58?vec3(.74,.70,.60):v2<.75?vec3(.76,.50,.05):v2<.88?vec3(.34,.14,.48):vec3(.72,.22,.05);
          float fine=clamp(1.-w/.02,0.,1.);vec3 b=q*vec3(83.,79.,88.);float fleck=.5+.5*sin(b.x+2.*sin(b.y*.6))*sin(b.y+2.*sin(b.z*.6))*sin(b.z+2.*sin(b.x*.6));
          tone=mix(petal,vec3(.08,.17,.04),mix(.18,smoothstep(.30,.16,fleck),fine))*(.62+.76*mix(.5,fleck,fine));
        }
        float fold=clamp(shopRows(q+N*.04,kind,seed).x/.04,0.,1.);vec3 L=normalize(vec3(.2,1.,-.5));
        vec3 light=(kind==12.?vec3(1.25,1.24,1.18):vec3(1.35,1.12,.84))*max(dot(N,L)*.8+.2,0.)+vec3(.36,.40,.46)*(1.-.92*shopDusk)*max(-N.z*.7+.3,0.)+.16;
        c=mix(c,tone*light*(.35+.65*fold)+(r.y==2.&&kind==12.?.14*pow(max(dot(reflect(d,N),L),0.),20.):0.),cover);
        if(cover>.5)far=hit;
        continue;
      }
      if(kind>9.5)continue;
      // Three or four things on stands of different height, on a raised floor.
      float ts=shopBox(o,d,vec3(l,-.2,door>8.?.05:-.01),vec3(l+bay,.41,1.0),n);
      if(ts<far){far=ts;c=n.y>.5?(kind==9.?vec3(.40,.31,.20):kind==8.?vec3(.34,.20,.10):vec3(.54,.51,.46))*1.05:vec3(.10,.07,.05);floor_=o+d*far;}
      float count=kind==9.?floor(bay/.66):floor(bay/.68);count=clamp(count,2.,kind==9.?4.:5.);
      for(int j=0;j<5;j++){
        float m=float(j);if(m>count-.5)break;
        float id=seed*3.+k*7.+m;vec3 at=vec3(l+bay*(m+.5+.3*(shopHash(id)-.5))/count,.41,.30+.42*shopHash(id+.4));
        if(shopHash(id+.8)>.94)continue;
        if(n.y>.5&&far==ts){vec2 u=floor_.xz-at.xz;c*=1.-.5*exp(-26.*dot(u,u));}
        if(!shopPasses(o,d,at.xz,kind==9.?.27:.35,far))continue;
        vec2 s2=vec2(shopHash(id+1.2),shopHash(id+1.7));
        float yaw=(shopHash(id+2.1)-.5)*1.1,cs=cos(yaw),sn=sin(yaw);mat2 R=mat2(cs,-sn,sn,cs);
        vec3 O=o-at,V=d;O.xz=R*O.xz;V.xz=R*V.xz;
        float wide=kind==9.?.15:.27;vec2 span=shopSpan(O,V,vec3(-wide,0.,-.21),vec3(wide,kind==9.?.93:1.02,.21));
        float s=span.x,e=min(span.y,far),near=1e3,hit=s,w=pix*(travelled+s);
        if(s>=e)continue;
        vec2 r;
        for(int q=0;q<${steps};q++){
          r=shopShown(O+V*s,kind,s2);float gap=r.x/w;
          if(gap<near){near=gap;hit=s;}
          if(gap<.25||r.x<.0010){near=0.;break;}
          s+=max(r.x*.95,w*.35);if(s>e)break;
        }
        float cover=1.-smoothstep(.1,.9,near);if(cover<=.01)continue;
        vec3 q=O+V*hit;r=shopShown(q,kind,s2);float h=max(.0025,w*.6);vec3 N=vec3(0.);
      for(int a=shopNone;a<4;a++){vec3 e=shopSide(a);N+=e*shopShown(q+e*h,kind,s2).x;}
      N=normalize(N);
        float v=shopHash(id+3.3);vec3 tone;float gloss=.05;
        vec3 stand=kind==9.?(shopHash(seed+17.)<.5?vec3(.055,.045,.06):vec3(.56,.50,.42)):kind==8.?vec3(.40,.25,.13):vec3(.62,.60,.56);
        if(r.y==1.)tone=stand;
        else if(r.y==3.){tone=v<.5?vec3(.86,.60,.20):vec3(.78,.80,.84);gloss=1.3;}
        else if(r.y==4.)tone=vec3(.66,.62,.52);
        else if(kind==7.){tone=v<.3?vec3(.33,.135,.05):v<.5?vec3(.035,.032,.032):v<.68?vec3(.27,.03,.035):v<.84?vec3(.58,.46,.32):vec3(.07,.14,.13);gloss=.30;}
        else if(kind==9.)tone=shopHash(seed+17.)<.5?vec3(.60,.55,.47):vec3(.09,.065,.075);
        else{float y=q.y-(.10+.22*s2.x);bool up=q.x>.015&&q.z<-.055+.22*y;float f=up?9.:floor(y/.037);vec3 a=clothOf(id*3.+f);tone=a*1.25+.02;
          if(up){vec2 u=vec2((q.x-.10)/.082,(y-.125)/.122);tone=mix(tone,shopHash(id)<.5?vec3(.70,.62,.46):vec3(.62,.16,.07),step(abs(u.y-.45),.20)*step(abs(u.x),.62)+step(length(u+vec2(0.,.35)),.34));}}
        float fold=clamp(shopShown(q+N*.045,kind,s2).x/.045,0.,1.);vec3 L=normalize(vec3(.25*sin(id),1.,-.62));
        vec3 light=vec3(1.75,1.42,1.00)*max(dot(N,L)*.82+.18,0.)+vec3(.36,.40,.46)*(1.-.92*shopDusk)*max(-N.z*.7+.3,0.)+vec3(.20,.16,.11);
        c=mix(c,tone*light*(.38+.62*fold)+gloss*pow(max(dot(reflect(V,N),L),0.),r.y==3.?9.:22.)*vec3(1.,.92,.78),cover);
        if(cover>.5)far=hit;
      }
    }
  }
`

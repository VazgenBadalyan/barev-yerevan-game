// What stands inside the cafés, bakeries, restaurants, takeaways and bars.
// shopRooms.js draws the frontage and the glass, and calls shopFood() for the rest.
export const venues = ['fashion', 'cafe', 'bakery', 'restaurant', 'takeaway', 'bar', 'grill',
  'bags', 'books', 'jewellery', 'electronics', 'pharmacy', 'market', 'bank', 'florist', 'optician']

// The map puts bakeries together with grills, and pubs together with
// restaurants. Their names tell them apart.
const coffee = /coff|կաֆե|սրճարան|bean|my cup|tea ?house|caffe/iu
const baked =
  /bak|cake|donut|dessert|bread(?! and meat)|bagel|cinnabon|churros|crumbs|chocol|candy|beze|pistache|jeff|marush|torter|raffin|pokonik|bulkin|dom$|ice lava|gluten|հաց|փուռ|թոնր|լավաշ|խմոր|հրուշ|քեյկ|քենդի|դեսերտ|քրամբս|մառուշ|սվիթ|բեյք/iu
const quick =
  /sha(ur|w)|շաուրմ|la[hv]maj|լահմաջ|gyros|գիրոս|burger|բուրգ[ըե]ր|pizz|pinsa|պիցց?ա|falafel|kfc|dodo/iu
const pub =
  /\bpub\b|\bbar\b|microbar|gastrobar|փաբ|բար$|beer|գարեջ|hookah|hookan|lounge|лаундж|լա?ունջ|լաունջ|wine|vermouth|վինո|գինետուն|էնոտեկա|tap station|\bkeg\b|пив|pivoman|voodoo|billiard|բիլիարդ|club|ակումբ|merlin|music hall|պաուլանէր|after|աֆթեր/iu
// Only these have meat turning on a spit. The others keep a fridge of drinks.
const spit = /sha(ur|w)|շաուրմ|gyros|գիրոս|grill|գրիլ|halep|aleppo|\bb\.?b?\.?q|smoke|մոտ$|թաուկ|arabia|lebanon|կրակ/iu
const counter = (name) => (spit.test(name) ? 6 : 4)
const roles = { pharmacy: 11, market: 12, bank: 13, post: 13, florist: 14 }
export function venue(kind, name, role) {
  if (role) return roles[role] ?? -1
  if (kind === 15 || kind === 16) return 0
  if (kind === 20 && /opti[ck]|[օո]պտիկ/iu.test(name)) return 15
  if (kind >= 17 && kind <= 20) return kind - 10
  if (kind === 12) return 1
  if (kind === 13) return baked.test(name) ? 2 : coffee.test(name) ? 1 : counter(name)
  if (kind === 14) return quick.test(name) ? counter(name) : pub.test(name) ? 5 : 3
  return -1
}

export const foodGLSL = (steps) => `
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
  // A table for two. style.x: 0 marble and bent wood, 1 linen and upholstery,
  // 2 plain wood, 3 a high table with stools. Then two chair positions, and a seed.
  // Parts: 1 top, 2 metal, 3 chair, 4 cushion, 5 china, 6 flowers, 7 glass, 8 linen.
  vec2 shopTable(vec3 p,vec4 style){
    float kind=style.x,side=p.x<0.?-1.:1.;vec3 m=vec3(abs(p.x),p.yz);
    float high=kind>2.5?.32:0.,top=.735+high;
    vec2 r;
    if(kind>.5&&kind<1.5){
      float drop=clamp((top-p.y)/.3,0.,1.),a=max(m.x,abs(p.z)),along=m.x>abs(p.z)?p.z:p.x;
      float cloth_=max(a-(.36+drop*(.012+.012*sin(along*27.+style.w*9.))),abs(p.y-top+.16)-.165)*.85;
      r=vec2(cloth_,8.);
      float leg=length(p.xz)-.05;leg=max(leg,p.y-.6);if(leg<r.x)r=vec2(leg,3.);
    }else{
      float wide=kind>2.5?.29:.34;
      float flat_=kind>1.5&&kind<2.5?max(m.x,abs(p.z))-wide:length(p.xz)-wide;
      r=vec2(max(flat_,abs(p.y-top)-.013)-.004,1.);
      float leg=min(shopLimb(p,vec3(0.,.02,0.),vec3(0.,top,0.),.024,.022),max(length(p.xz)-.21,abs(p.y-.014)-.010)-.004);
      if(leg<r.x)r=vec2(leg,2.);
    }
    // Chairs, each pushed in or pulled out by a different amount.
    vec3 q=vec3(m.x-(side<0.?style.y:style.z),p.y,p.z);
    if(kind>2.5){
      float stool=max(length(q.xz)-.155,abs(p.y-.74)-.022)-.012;
      if(stool<r.x)r=vec2(stool,4.);
      float legs=shopLimb(vec3(abs(q.x),q.y,abs(q.z)),vec3(.09,.72,.09),vec3(.155,0.,.155),.012,.011);
      legs=min(legs,length(vec2(length(q.xz)-.178,q.y-.27))-.009);
      if(legs<r.x)r=vec2(legs,2.);
    }else{
      vec3 a=vec3(abs(q.x),q.y,abs(q.z));
      float wood=shopLimb(a,vec3(.13,.45,.13),vec3(.175,0.,.17),.014,.011);
      float lean=q.x-.17-.16*(q.y-.46);
      if(kind>.5&&kind<1.5){
        vec3 s=abs(q-vec3(0.,.45,0.))-vec3(.185,.035,.185);
        float pad=length(max(s,0.))+min(max(s.x,max(s.y,s.z)),0.)-.022;
        vec3 b=abs(vec3(lean,q.y-.70,q.z))-vec3(.012,.20,.175);
        pad=min(pad,length(max(b,0.))+min(max(b.x,max(b.y,b.z)),0.)-.022);
        if(pad<r.x)r=vec2(pad*.9,4.);
      }else{
        wood=min(wood,max(length(q.xz)-.185,abs(q.y-.455)-.012)-.008);
        // A bent hoop, with a smaller one inside it or a plain back rail.
        float v=q.y-.72,hoop=v>0.?length(vec2(q.z,v))-.165:abs(q.z)-.165,small=v>0.?length(vec2(q.z,v))-.09:abs(q.z)-.09;
        float ring=length(vec2(hoop,lean))-.012;
        ring=kind<.5?min(ring,length(vec2(small,lean))-.009):min(ring,max(length(vec2(v-.03,lean*2.))-.05,abs(q.z)-.155));
        ring=max(ring,.45-q.y);
        wood=min(wood,ring*.9);
      }
      if(wood<r.x)r=vec2(wood,3.);
    }
    // What is on the table. Not every place has been laid.
    if(p.y>top-.08){
      float y=p.y-top-.016;vec3 c=vec3(m.x-.18,y,p.z-side*.05);float busy=fract(style.w*7.3+side*.21);
      float china=kind>.5&&kind<2.5?max(length(c.xz)-.105,abs(y-.004)-.005)-.003:
        min(max(length(c.xz)-.068,abs(y-.004)-.004)-.002,max(length(c.xz)-.036-.12*y,abs(y-.034)-.026)-.002);
      if(busy>.22&&china<r.x)r=vec2(china,5.);
      if(kind>.5){
        vec3 g=vec3(m.x-.10,y,p.z+side*.15);
        float wine=min((length((g-vec3(0.,.140,0.))*vec3(1.,.68,1.))-.031),min(shopLimb(g,vec3(0.,.0,0.),vec3(0.,.11,0.),.004,.004),max(length(g.xz)-.03,abs(y-.003)-.003)));
        if(wine<r.x)r=vec2(wine,7.);
      }
      vec3 f=p-vec3(0.,top+.10,-.10*(style.w-.5));
      float vase=shopLimb(f,vec3(0.,-.09,0.),vec3(0.,-.02,0.),.026,.018);
      if(vase<r.x)r=vec2(vase,5.);
      if(kind<1.5){
        float bloom=(length(f-vec3(0.,.055,0.))-.052-.014*sin(f.x*95.)*sin(f.y*88.+1.)*sin(f.z*92.))*.6;
        if(bloom<r.x)r=vec2(bloom,6.);
      }
    }
    return r;
  }
  // A planted pot by the window. Parts: 1 leaves, 2 stem, 3 pot.
  vec2 shopPlant(vec3 p,float s){
    float pot=max(length(p.xz)-.13-.10*p.y,abs(p.y-.20)-.20)*.95;
    float stem=shopLimb(p,vec3(0.,.35,0.),vec3(.03,1.05,0.),.018,.012);
    vec3 q=p-vec3(.02,1.22,0.);
    float leaf=length(q*vec3(1.,.72,1.))-.27;
    leaf-=.075*sin(q.x*17.+s*9.)*sin(q.y*15.+2.)*sin(q.z*18.+s)+.035*sin(q.x*47.)*sin(q.y*43.+1.)*sin(q.z*45.);
    leaf*=.5;
    vec2 r=vec2(leaf,1.);
    if(stem<r.x)r=vec2(stem,2.);
    if(pot<r.x)r=vec2(pot,3.);
    return r;
  }
  // Bread and cakes on three steps in a bakery window. Parts: 1 step, 2 bread, 3 cake, 4 icing.
  vec2 shopBread(vec3 p,float s){
    float k=clamp(floor((p.z-.18)/.29),0.,2.),r=1e3;
    for(int i=0;i<3;i++){float t=float(i);r=min(r,max(p.y-.05-.17*t,.18+.29*t-p.z));}
    vec2 res=vec2(r,1.);
    float lot=shopHash(floor(p.x/.78+k*.37)+k*5.+s),wide=lot<.3?.26:lot<.55?.30:lot<.78?.13:.22;
    float i=floor(p.x/wide),h=shopHash(i*1.7+k*11.+s);
    if(h>.93)return res;
    vec3 q=vec3((fract(p.x/wide)-.5)*wide+.02*(h-.5),p.y-.05-.17*k,p.z-.325-.29*k+.02*(h-.5));
    float b;float part=2.;
    if(lot<.3){vec3 e=vec3(.105,.075,.105);b=(length((q-vec3(0.,.045,0.))/e)-1.)*.07;}
    else if(lot<.55){vec3 e=vec3(.13,.036,.115);b=(length((q-vec3(0.,.028,0.))/e)-1.)*.034;b+=.0035*sin(q.x*120.);}
    else if(lot<.78){vec3 e=vec3(.048,.042,.125);b=(length((q-vec3(0.,.034,0.))/e)-1.)*.04;}
    else{
      b=max(length(q.xz)-.085,abs(q.y-.036)-.034)-.004;part=q.y>.055?4.:3.;
      float berry=length(vec3(length(q.xz)-.06,q.y-.082,(fract(atan(q.z,q.x)*1.273)-.5)*.045))-.013;
      if(berry<b){b=berry;part=5.;}
    }
    b*=.8;
    if(b<res.x)res=vec2(b,part);
    return res;
  }
  // Shelves of stock: rgb and coverage. kind 0 jars and cups, 1 bottles, 2 loaves, 3 mixed bar.
  vec4 shopStock(float a,float y,float px,float seed,float kind){
    float row=floor(y/.36),f=y-row*.36,lot=shopHash(floor(a/.62)+row*7.+seed);
    float wide=kind>1.5&&kind<2.5?.21:kind>.5?.088:lot<.5?.115:.14;
    float i=floor(a/wide),h=shopHash(i+row*13.+seed),u=(fract(a/wide)-.5)*wide,half_,tall;
    vec3 col;
    if(kind>1.5&&kind<2.5){
      tall=.10+.05*lot;half_=.095*sqrt(max(0.,1.-pow(f/tall,2.)));
      col=mix(vec3(.42,.20,.07),vec3(.66,.42,.18),h)*(.75+.5*f/tall);
      col=mix(col,vec3(.74,.60,.40),.6*smoothstep(.004+px,.002,abs(abs(u+f*.35-.012)-.022))*step(.02,f));
    }else if(kind>.5){
      tall=.235+.05*h;half_=mix(.034,.012,smoothstep(.13,.18,f));
      vec3 dark=lot<.45?vec3(.035,.055,.025):lot<.75?vec3(.07,.018,.02):vec3(.10,.09,.055);
      col=kind>2.5?mix(dark,h<.3?vec3(.52,.26,.05):h<.6?vec3(.42,.46,.44):vec3(.10,.24,.16),step(.4,lot)):dark;
      col=mix(col,vec3(.62,.57,.46),step(abs(f-.075),.032)*step(.25,h));
      col*=1.+2.2*exp(-pow((u+.014)/.006,2.));
    }else if(lot<.5){
      tall=.15+.04*h;half_=f>tall-.03?.034:.044;
      col=f>tall-.03?vec3(.36,.24,.12):mix(vec3(.16,.075,.03),vec3(.40,.28,.13),step(.5,h));
      col*=1.+1.1*exp(-pow((u+.018)/.007,2.));
    }else{
      tall=.055+.055*step(.5,h);half_=.05-.012*step(.055,f);col=vec3(.66,.63,.57);
      col*=1.-.35*step(.049,mod(f,.055));
    }
    col*=1.-.55*pow(clamp(abs(u)/max(half_,.01),0.,1.),2.);
    float fade=clamp(px/.045,0.,1.);
    float on=smoothstep(px,-px,abs(u)-half_)*smoothstep(px,-px,f-tall)*step(h,.94);
    on=mix(on,.62*smoothstep(px,-px,f-tall),fade);
    col=mix(col,col*.9,fade);
    float board=smoothstep(px,-px,.342-f)+smoothstep(px,-px,f-.012);
    col=mix(col,vec3(.24,.13,.06),clamp(board,0.,1.));
    return vec4(col,max(on,clamp(board,0.,1.)));
  }
  // Wall and floor finishes of a place that serves food. a runs along the wall.
  vec3 shopTile(vec2 q,vec2 s,float gap,float px,float stagger,float vary,float seed){
    vec2 c=q/s;c.x+=.5*stagger*mod(floor(c.y),2.);vec2 f=(.5-abs(fract(c)-.5))*s;
    float fade=clamp(1.-px/(min(s.x,s.y)*.45),0.,1.);
    float joint=1.-smoothstep(gap*.5-px*.5,gap*.5+px,min(f.x,f.y));
    return vec3(joint*fade,(shopHash(dot(floor(c),vec2(1.,57.))+seed)-.5)*vary*fade,fade);
  }
  vec3 shopFoodShell(float kind,float seed,vec3 q,vec3 d,int face_,float a,float corner,float px,float H){
    float look=shopHash(seed+5.),night=mix(1.,1.12,shopDusk);
    vec3 c;
    if(face_==1){
      if(d.y>0.){
        float beam=kind==5.||look<.35?smoothstep(.10+px,.10,abs(fract(q.z/.9)-.5)*.9):0.;
        c=mix(kind==5.?vec3(.05,.045,.04):kind==4.?vec3(.34,.34,.33):vec3(.27,.25,.22),vec3(.10,.055,.03),beam);
        return c;
      }
      float f=shopHash(seed+6.);
      if(kind==4.||(kind==1.&&f<.35)||(kind==2.&&f<.6)){
        vec2 t=q.xz/.30;float chk=mix(mod(floor(t.x)+floor(t.y),2.),.5,clamp(px/.13,0.,1.));
        c=mix(kind==4.?vec3(.27,.27,.26):vec3(.09,.10,.10),vec3(.48,.46,.42),chk);
        c*=1.-.3*shopTile(q.xz,vec2(.30),.008,px,0.,0.,0.).x;
      }else{
        vec3 t=shopTile(q.zx,vec2(1.1,.13),.006,px,1.,.5,seed);
        c=(f<.7?vec3(.25,.14,.07):vec3(.13,.075,.045))*(1.+t.y)*(1.-.5*t.x);
      }
      c+=(kind==5.?.04:.10)*pow(1.-abs(d.y),3.);
      return c*(.45+.55*smoothstep(0.,.5,corner));
    }
    if(kind==4.){
      vec3 t=shopTile(vec2(a,q.y),vec2(.20,.10),.007,px,1.,.10,seed);
      vec3 tint=look<.35?vec3(.56,.55,.51):look<.6?vec3(.46,.12,.06):look<.8?vec3(.11,.25,.20):vec3(.60,.40,.12);
      c=mix(tint,vec3(.58,.57,.53),step(1.35,q.y))*(1.+t.y)*(1.-.35*t.x);
    }else if(look<.30){
      // Brick, or tuff in larger courses.
      bool tuff=kind==3.;
      vec3 t=shopTile(vec2(a,q.y),tuff?vec2(.44,.24):vec2(.24,.078),tuff?.012:.011,px,1.,.55,seed);
      c=mix((tuff?vec3(.36,.22,.17):vec3(.31,.13,.075))*(1.+t.y),vec3(.36,.31,.26),t.x*.8);
    }else{
      vec3 paint=look<.45?vec3(.07,.13,.10):look<.60?vec3(.38,.17,.09):look<.75?vec3(.48,.42,.32):look<.88?vec3(.10,.14,.20):vec3(.33,.36,.28);
      if(kind==2.)paint=look<.6?vec3(.52,.45,.35):look<.8?vec3(.42,.47,.43):vec3(.50,.33,.27);
      float panel=abs(fract(a/.62)-.5)*.62;
      float low=step(q.y,1.02),rim=smoothstep(.02+px,.02,abs(q.y-1.02));
      c=paint;
      c=mix(c,(kind==2.?vec3(.55,.53,.48):vec3(.15,.08,.045))*(1.-.4*smoothstep(.02+px,.012,.31-panel)*clamp(1.-px*14.,0.,1.)),low);
      c=mix(c,vec3(.24,.14,.075),rim);
    }
    if(kind==5.)c*=.55;
    // Warm pools from the wall lamps.
    float s=(fract(a/1.7+.5*shopHash(seed+7.))-.5)*1.7,y=q.y-1.95;
    float pool=exp(-(s*s*2.6+y*y*1.7));
    c*=(kind==4.?vec3(.95,.94,.90):vec3(.42,.37,.31))+vec3(1.25,.86,.48)*pool*night;
    if(kind!=4.&&shopHash(seed+22.)<.45)c+=vec3(1.8,1.15,.55)*smoothstep(.055+px,.045-min(px,.03),length(vec2(s,y*.75)));
    return c*(.55+.45*smoothstep(0.,.45,corner))*(.72+.28*smoothstep(0.,.6,q.y));
  }
  vec3 shopChalk(vec2 u,float px,float seed){
    // A menu: a heading and uneven lines of writing with prices.
    float r=floor(u.y*9.),f=fract(u.y*9.),h=shopHash(r+seed);
    float words=step(.16,u.x)*step(u.x,.45+.25*h)+step(.80,u.x)*step(u.x,.90);
    float ink=words*smoothstep(.30,.42,f)*smoothstep(.78,.66,f)*step(.5,fract(u.x*31.+h*7.)*1.4+.1)*step(u.y,.86)*step(.09,u.y);
    ink=mix(ink,words*.22*step(.09,u.y),clamp(px/.02,0.,1.));
    float title=step(.28,u.x)*step(u.x,.72)*step(abs(u.y-.91),.035);
    return vec3(.03,.035,.033)+vec3(.60,.57,.48)*(ink*.8+title);
  }
  void shopFood(float kind,bool spit,float seed,vec3 o,vec3 d,float travelled,float pix,float W,float D,float half_,float bay,float bays,float door,float mid,inout float far,inout vec3 c){
    vec3 n;float flip=mid<0.?1.:-1.;
    // The counter faces the door side of the shop. Bars and takeaways have a long one.
    float reach=kind==3.?0.:kind>3.5||bays<2.5?W*.86:W*.45;
    float x0=flip>0.?-W:-reach,x1=flip>0.?reach:W;
    float front=D-(kind==4.?1.75:1.45),deep=.58,top=kind==5.?1.12:kind==2.?.98:1.05;
    // Stock behind the counter, or a wine wall along part of a restaurant.
    float back=(D-.24-o.z)/d.z;
    if(back>0.&&back<far){
      vec3 g=o+d*back;float p=pix*(travelled+back);
      float l=kind==3.?(flip>0.?-W+.3:.1):x0+.25,r=kind==3.?(flip>0.?-.1:W-.3):x1-.25;
      bool open_=g.x>l&&g.x<r;
      if(kind==4.){
        // Lit menu boards with pictures of the food.
        if(open_&&g.y>1.95&&g.y<2.62){
          vec2 u=vec2((g.x-l)/.98,(g.y-1.95)/.67);float i=floor(u.x);u.x=fract(u.x);float h=shopHash(i+seed);
          vec3 tint=h<.4?vec3(.09,.07,.06):h<.7?vec3(.42,.06,.03):vec3(.58,.36,.06);
          vec3 b=tint;
          float dish=length((u-vec2(.27,.56))*vec2(1.45,1.))-.27;
          b=mix(b,vec3(.80,.77,.70),smoothstep(.01+p,-.01,dish));
          vec2 m=u-vec2(.27,.58);
          vec3 meal=mix(vec3(.45,.17,.05),vec3(.72,.42,.10),shopHash(floor(m.x*22.)+floor(m.y*19.)*7.+i));
          meal=mix(meal,vec3(.16,.32,.06),step(.72,shopHash(floor(m.x*17.)*3.+floor(m.y*15.)+i)));
          b=mix(b,mix(meal,vec3(.48,.26,.08),clamp(p/.03,0.,1.)),smoothstep(.01+p,-.01,length(m*vec2(1.6,1.25))-.2));
          float line=step(.56,u.x)*step(u.x,.92-.16*shopHash(floor(u.y*8.)+i))*step(.35,fract(u.y*8.))*step(fract(u.y*8.),.68)*step(.12,u.y)*step(u.y,.88);
          b=mix(b,vec3(.88,.84,.72),mix(line,.3*step(.56,u.x)*step(u.x,.9),clamp(p/.03,0.,1.)));
          b*=smoothstep(0.,.02+p,min(u.x,1.-u.x))*1.45;
          c=b;far=back;
        }else if(open_)c*=1.+.5*exp(-abs(g.y-1.93)*3.);
      }else if(open_&&g.y>1.13&&g.y<2.33){
        float stock=kind==2.?2.:kind==1.?0.:kind==3.?1.:3.;
        // The recess is lit from under each shelf.
        float glow=exp(-(.36-mod(g.y-1.17,.36))*5.);
        c=mix(vec3(.10,.055,.03),vec3(.62,.36,.15),(kind==5.?.95:kind==2.?.18:.55)*glow+.10);
        vec4 s=shopStock(g.x,g.y-1.17,p,seed,stock);
        c=mix(c,s.rgb*(.75+.75*glow)*vec3(1.2,1.03,.82),s.a);far=back;
        float edge=min(min(g.x-l,r-g.x),min(g.y-1.13,2.33-g.y));
        c=mix(vec3(.16,.085,.045),c,smoothstep(.025,.03+p,edge));
      }else{
        // Pictures or the chalk board on the free part of the wall.
        float ll=flip>0.?r+.35:-W+.4,rr=flip>0.?W-.4:l-.35,w=min(rr-ll,1.5);
        vec2 u=vec2((g.x-(ll+rr)*.5)/w+.5,(g.y-1.35)/.85);
        if(w>.5&&u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){
          float edge=min(min(u.x,1.-u.x)*w,min(u.y,1.-u.y)*.85);
          vec3 b;
          if(kind<2.5)b=shopChalk(u,p,seed);
          else{
            // Hills and a pale sky, each shop in its own colours.
            float h1=.42+.16*sin(u.x*5.+seed)+.05*sin(u.x*17.+seed*3.),h2=.25+.10*sin(u.x*7.+seed*2.);
            b=mix(vec3(.55,.42,.27),vec3(.34,.40,.44),u.y);b=mix(b,clothOf(seed+1.)*.7+.05,smoothstep(p+.01,-p,u.y-h1));b=mix(b,clothOf(seed+2.)*.5+.02,smoothstep(p+.01,-p,u.y-h2));
          }
          c=mix(vec3(.20,.115,.055),b*1.15,smoothstep(.028,.035+p,edge));far=back;
        }
      }
    }
    if(kind!=3.){
      // The counter: stone on top, and panels, tiles or slats below.
      float t=shopBox(o,d,vec3(x0,.02,front),vec3(x1,top,front+deep),n);
      if(t<far){
        far=t;vec3 g=o+d*t;float p=pix*(travelled+t),a=n.z!=0.?g.x:g.z,h=shopHash(seed+4.);
        if(n.y>.5||g.y>top-.045)c=(h<.5?vec3(.56,.54,.50):vec3(.07,.068,.066))*(n.y>.5?1.15:.8);
        else{
          if(kind==4.||(kind==2.&&h<.5)){vec3 q=shopTile(vec2(a,g.y),vec2(.10),.006,p,0.,.22,seed);c=(shopHash(seed+8.)<.5?vec3(.12,.27,.24):vec3(.52,.50,.45))*(1.+q.y)*(1.-.35*q.x);}
          else{float s=mix(abs(fract(a/.085)-.5)*2.,.5,clamp(p/.05,0.,1.));c=(h<.5?vec3(.27,.145,.07):vec3(.12,.065,.035))*(.55+.6*sqrt(max(0.,1.-s*s)));}
          c*=.42+.68*smoothstep(.0,top,g.y);
          // A strip of light under the edge of the top.
          c+=vec3(.75,.42,.16)*exp(-(top-.045-g.y)*9.)*.55;
          c*=smoothstep(.03,.12,g.y)*.8+.2;
        }
      }
      float cx=(x0+x1)*.5+flip*.15*(x1-x0);
      if(kind==1.){
        // The espresso machine, with cups warming on top, and its grinder.
        vec3 a=vec3(cx-.40,top+.05,front+.10),b=vec3(cx+.40,top+.44,front+.50);
        t=shopBox(o,d,a,b,n);
        if(t<far){
          far=t;vec3 g=o+d*t;vec2 u=vec2(g.x-cx,g.y-top);float p=pix*(travelled+t);
          c=vec3(.42,.42,.43)*(n.y>.5?1.3:.65+.9*smoothstep(.1,.44,u.y));
          if(n.z<0.){
            c=mix(c,shopHash(seed+11.)<.5?vec3(.36,.045,.03):vec3(.05,.05,.055),step(abs(u.y-.34),.055)*step(abs(u.x),.37));
            c=mix(c,vec3(.03),step(abs(u.y-.17),.075)*step(abs(u.x),.34));
            float k=abs(abs(u.x)-.17);
            c=mix(c,vec3(.75,.74,.70),step(k,.035)*step(abs(u.y-.225),.02)+step(k,.026)*step(abs(u.y-.12),.024));
            c+=vec3(.9,.5,.2)*smoothstep(.012+p,.006,length(u-vec2(.30,.34)));
          }
        }
        t=shopBox(o,d,vec3(a.x+.05,b.y,a.z+.06),vec3(b.x-.05,b.y+.09,b.z-.04),n);
        if(t<far){vec3 g=o+d*t;float v=fract((n.z!=0.?g.x:g.z)/.082)-.5,p=pix*(travelled+t);if(n.y<.5&&(abs(v)<.40||p>.04)&&mod(g.y-b.y,.045)<.04){far=t;c=vec3(.74,.71,.65)*(1.1-1.6*v*v);}}
        t=shopBox(o,d,vec3(cx-.70,top,front+.16),vec3(cx-.52,top+.52,front+.38),n);
        if(t<far){vec3 g=o+d*t;float y=g.y-top;float v=n.z!=0.?abs(g.x-cx+.61):abs(g.z-front-.27);if(y<.30||v<.03+.27*(y-.26)){far=t;c=y<.30?vec3(.07,.07,.075)*(1.4-v*6.):vec3(.17,.10,.05)*(1.5-v*7.);}}
      }
      if(kind==4.&&!spit){
        // A lit fridge of drinks against the back wall.
        vec3 lo=vec3(cx-.42,.02,D-.78),hi=vec3(cx+.42,1.93,D-.2);
        t=shopBox(o,d,lo,hi,n);
        if(t<far){
          far=t;vec3 g=o+d*t;float p=pix*(travelled+t),edge=min(min(g.x-lo.x,hi.x-g.x),hi.y-g.y);
          c=vec3(.30,.31,.32);
          if(n.z<0.){
            vec4 q=shopStock(g.x,g.y-.12,p,seed+40.,3.);
            vec3 lit=mix(vec3(.62,.70,.76),q.rgb*2.1+.05,q.a);
            c=mix(shopHash(seed+24.)<.5?vec3(.40,.03,.03):vec3(.05,.09,.22),lit,smoothstep(.035,.04+p,edge)*step(g.y,1.72));
          }
        }
      }
      if(kind==4.&&spit){
        // Two spits turning in front of a glowing grill, behind the counter.
        for(int i=0;i<2;i++){
          vec2 m=vec2(cx+(float(i)-.5)*.62,front+.92);vec3 lo=vec3(m.x-.24,top-.25,m.y+.16),hi=vec3(m.x+.24,top+.85,m.y+.3);
          t=shopBox(o,d,lo,hi,n);
          if(t<far){far=t;vec3 g=o+d*t;float p=pix*(travelled+t),e=abs(fract((g.y-top)/.13)-.5);c=vec3(.30,.30,.31);if(n.z<0.&&abs(g.x-m.x)<.19&&g.y>top-.02&&g.y<top+.76)c=mix(vec3(.12,.02,.01),vec3(2.0,.50,.09),mix(smoothstep(.42,.12,e),.5,clamp(p/.06,0.,1.)));}
          vec2 u=o.xz-m;float A=dot(d.xz,d.xz),B=dot(u,d.xz),y=0.;
          // The meat is a cone, widest near the top.
          float s=(-B)/A;y=o.y+d.y*s;float r=.085+.075*smoothstep(top,top+.62,y)-.05*smoothstep(top+.60,top+.70,y),Q=B*B-A*(dot(u,u)-r*r);
          if(Q>0.&&y>top-.02&&y<top+.70){s=(-B-sqrt(Q))/A;if(s>0.&&s<far){far=s;vec3 g=o+d*s;vec2 N=(g.xz-m)/r;float f=shopHash(floor(g.y*42.)+float(i)*9.+seed);float p=pix*(travelled+s);
            c=mix(vec3(.30,.105,.035),vec3(.56,.27,.09),mix(f,.5,clamp(p/.03,0.,1.)))*(.55+.6*max(-N.y*.8+.35,0.))+vec3(.8,.22,.04)*max(N.y+.35,0.)*.5+.10*pow(max(-N.y,0.),12.);}}
        }
      }
      if(kind<4.5&&(kind!=1.||shopHash(seed+12.)<.75)){
        // The glass case for cakes, pastries or salads.
        float w=kind==2.?min(1.5,(x1-x0)*.42):.62,m=kind==2.?cx-flip*.2:cx+flip*-1.15;m=clamp(m,x0+w+.05,x1-w-.05);
        vec3 lo=vec3(m-w,kind==2.?.45:top,front-(kind==2.?.12:-.02)),hi=vec3(m+w,(kind==2.?1.28:top+.42),front+.46);
        t=shopBox(o,d,lo,hi,n);
        if(t<far){
          vec3 g=o+d*t;float p=pix*(travelled+t);
          float edge=min(min(g.x-lo.x,hi.x-g.x),min(g.y-lo.y,hi.y-g.y));
          far=t;
          if(n.z<0.){
            // Look through its front, at rows that stand further back.
            float inb=(front+.17-g.z)/d.z;vec3 q=g+d*inb;
            float row=.215,f=mod(q.y-lo.y,row),r=floor((q.y-lo.y)/row),lot=shopHash(floor(q.x/.5)+r*5.+seed),wide=lot<.5?.13:.17;
            float i=floor(q.x/wide),u=(fract(q.x/wide)-.5)*wide,h=shopHash(i+r*9.+seed),tall=lot<.5?.055:.085;
            vec3 b=mix(vec3(.62,.50,.34),vec3(.95,.80,.55),f/row)*.30;
            vec3 cake=lot<.25?vec3(.55,.28,.09):lot<.5?vec3(.16,.07,.035):lot<.75?vec3(.72,.66,.55):vec3(.60,.15,.15);
            cake=mix(cake,h<.5?vec3(.80,.74,.64):vec3(.52,.05,.05),step(tall*.68,f));
            cake*=1.05-.5*pow(abs(u)/(wide*.40),2.);
            float on=smoothstep(p,-p,abs(u)-wide*.40)*smoothstep(p,-p,f-tall-.02)*step(.02,f);
            b=mix(b,cake*cake*1.9,mix(on,.6*step(f,tall),clamp(p/.05,0.,1.)));
            b=mix(b,vec3(.70,.70,.66),smoothstep(p,-p,f-.016));
            if(q.x<lo.x||q.x>hi.x||q.y<lo.y)b=vec3(.36,.31,.24);
            c=b+.015+.07*smoothstep(.03,.0,abs(fract((g.x+g.y*.5)*1.1)-.5)-.12);
          }else c=n.y>.5?vec3(.55,.53,.49):vec3(.40,.36,.29);
          c=mix(vec3(.46,.36,.20),c,smoothstep(.012,.016+p,edge));
        }
      }
      if(kind==5.){
        // Beer taps, and stools in a row along the bar.
        t=shopBox(o,d,vec3(cx-.24,top,front+.12),vec3(cx+.24,top+.34,front+.2),n);
        if(t<far){vec3 g=o+d*t;float v=abs(fract((g.x-cx)/.16)-.5)*.16,y=g.y-top;if(y>.24&&y<.30||v>.052&&y>.18||abs(abs(g.x-cx)-.16)<.022){far=t;c=vec3(.62,.48,.22)*(.7+1.2*y);}}
      }
    }else{
      // A long upholstered bench under the wine.
      float t=shopBox(o,d,vec3(-W,.02,D-.62),vec3(W,.47,D),n);
      vec3 hide=shopHash(seed+13.)<.4?vec3(.20,.045,.03):shopHash(seed+13.)<.7?vec3(.05,.10,.08):vec3(.24,.12,.055);
      if(t<far){far=t;vec3 g=o+d*t;c=hide*(n.y>.5?1.25:.6)*(1.-.4*smoothstep(.03,.0,abs(fract(g.x/.7)-.5)*.7));}
      t=shopBox(o,d,vec3(-W,.47,D-.17),vec3(W,1.06,D),n);
      if(t<far){far=t;vec3 g=o+d*t;float v=abs(fract(g.x/.175)-.5)*2.;v=mix(v,.6,clamp(pix*(travelled+t)/.08,0.,1.));c=hide*(n.y>.5?1.4:.55+.75*sqrt(max(0.,1.-v*v)))*(.75+.45*smoothstep(.47,1.06,g.y));}
    }
    // Contact shadows of the furniture on the floor.
    vec3 floor_=o+d*far;bool ground=floor_.y<.05;
    // Tables: one or two by every window, more further back, none where people come in.
    for(int i=0;i<5;i++){
      if(i==4&&bays<2.5)break;
      float row=i<2?0.:1.,k=i==4?9.:float(i%2);
      if(row>.5&&kind!=3.&&kind!=5.)break;
      if(kind==2.)break;
      if(bays<2.5&&i%2==1){if(row<.5)continue;}
      // Skip over the bay with the door.
      float b=k+(k>=door?1.:0.);bool aisle=b>bays-.5;if(aisle&&row<.5)continue;if(aisle&&door>8.)continue;if(aisle)b=door;
      float id=seed*5.+float(i)*3.+kind;
      vec3 m=vec3(-half_+bay*(b+.5)+.22*(shopHash(id)-.5)*max(bay-1.8,0.),.02,row<.5?.92+.14*shopHash(id+1.):2.35+.25*shopHash(id+1.));
      if(kind==5.&&row>.5)m.z=front-.36;
      bool seen=shopPasses(o,d,m.xz,.98,far);
      // Its shadow reaches no further than the furniture itself.
      if(!seen)continue;
      float place=shopHash(seed+14.);
      float type=kind==1.?(place<.55?0.:2.):kind==3.?(place<.5?1.:place<.8?2.:0.):kind==4.?(place<.5?3.:2.):3.;
      if(kind==3.&&row>.5&&shopHash(id+2.)<.12)continue;
      vec4 style=vec4(type,.47+.17*shopHash(id+3.),.47+.17*shopHash(id+4.),shopHash(id+5.));
      float yaw=(shopHash(id+6.)-.5)*(row<.5?.75:.4),cs=cos(yaw),sn=sin(yaw);mat2 R=mat2(cs,-sn,sn,cs);
      if(ground){vec2 g=R*(floor_.xz-m.xz);float shade=exp(-5.5*dot(g,g))*.55;vec2 a=vec2(abs(g.x)-.55,g.y);shade+=exp(-16.*dot(a,a))*.42;c*=1.-min(shade,.75);}
      vec3 O=o-m,V=d;O.xz=R*O.xz;V.xz=R*V.xz;
      vec2 span=shopSpan(O,V,vec3(-.90,0.,-.40),vec3(.90,type>2.5?1.32:1.04,.40));
      float s=span.x,e=min(span.y,far);
      if(s>=e)continue;
      float near=1e3,hit=s,w=pix*(travelled+s);vec2 r;
      for(int j=0;j<${steps};j++){
        r=shopTable(O+V*s,style);
        float gap=r.x/w;
        if(gap<near){near=gap;hit=s;}
        if(gap<.25||r.x<.0012){near=0.;break;}
        s+=max(r.x*.97,w*.35);
        if(s>e)break;
      }
      float cover=1.-smoothstep(.1,.9,near);
      if(cover<=.01)continue;
      vec3 p=O+V*hit;r=shopTable(p,style);
      float h=max(.003,w*.6);vec3 N=vec3(0.);
      for(int a=shopNone;a<4;a++){vec3 e=shopSide(a);N+=e*shopTable(p+e*h,style).x;}
      N=normalize(N);
      float woodness=shopHash(seed+15.);
      vec3 seat=woodness<.4?vec3(.15,.07,.035):woodness<.7?vec3(.045,.032,.026):vec3(.34,.19,.09);
      vec3 pad=shopHash(seed+16.)<.4?vec3(.06,.12,.10):shopHash(seed+16.)<.7?vec3(.26,.055,.04):vec3(.34,.27,.19);
      vec3 tone=r.y==1.?(type<.5?vec3(.62,.60,.56):type>2.5&&woodness<.5?vec3(.08,.07,.065):vec3(.33,.19,.095)*(.88+.2*sin(p.z*60.+3.*sin(p.x*5.)))):
        r.y==2.?vec3(.045,.042,.04):r.y==3.?seat:r.y==4.?pad:r.y==5.?vec3(.72,.70,.65):
        r.y==6.?(p.y>.875?(style.w<.35?vec3(.70,.52,.50):style.w<.7?vec3(.72,.69,.58):vec3(.55,.10,.09)):vec3(.10,.17,.05)):r.y==7.?vec3(.34,.36,.35):vec3(.70,.67,.61);
      float fold=clamp(shopTable(p+N*.06,style).x/.06,0.,1.);
      vec3 L=normalize(vec3(-p.x*.6,1.35,-p.z*.6-.25));
      vec3 light=vec3(1.55,1.18,.78)*max(dot(N,L)*.82+.18,0.)*exp(-dot(p.xz,p.xz)*.7)
        +vec3(.40,.44,.50)*(1.-.92*shopDusk)*max(-N.z*.7+.35,0.)+vec3(.20,.15,.10);
      light*=(.4+.6*fold)*(.55+.45*smoothstep(.0,.8,p.y));
      if(kind==5.)light*=.75;
      vec3 body=tone*light;
      float gloss=r.y==7.?1.4:r.y==3.||r.y==5.||r.y==1.?.28:.04;
      body+=gloss*pow(max(dot(reflect(V,N),L),0.),r.y==7.?26.:14.)*vec3(1.,.82,.6);
      if(r.y==7.)cover*=.16+.75*pow(1.-abs(dot(N,V)),2.);
      c=mix(c,body,cover);
      if(cover>.5){far=hit;ground=false;}
    }
    if(kind==2.){
      // Bread in the windows.
      for(int i=0;i<3;i++){
        float k=float(i);if(k>bays-.5||k==door)continue;
        float l=-half_+bay*k;vec3 at=vec3(0.,.41,0.);
        vec2 span=shopSpan(o-at,d,vec3(l+.06,-.4,.14),vec3(l+bay-.06,.62,1.08));
        float s=span.x,e=min(span.y,far),near=1e3,hit=s,w=pix*(travelled+s);
        if(s>=e)continue;
        vec2 r;
        for(int j=0;j<${steps};j++){
          r=shopBread(o-at+d*s,seed);float gap=r.x/w;
          if(gap<near){near=gap;hit=s;}
          if(gap<.25||r.x<.0012){near=0.;break;}
          s+=max(r.x*.9,.0025);if(s>e)break;
        }
        float cover=1.-smoothstep(.1,.9,near);
        if(cover<=.01)continue;
        vec3 p=o-at+d*hit;r=shopBread(p,seed);float h=max(.003,w*.6);vec3 N=vec3(0.);
      for(int a=shopNone;a<4;a++){vec3 e=shopSide(a);N+=e*shopBread(p+e*h,seed).x;}
      N=normalize(N);
        float v=shopHash(floor(p.x/.26)+floor(p.z/.29)*7.+seed),fine=clamp(1.-w/.012,0.,1.);
        vec3 crust=mix(vec3(.36,.15,.045),vec3(.62,.34,.12),clamp(.35+.5*N.y+.3*(v-.5),0.,1.));
        crust=mix(crust,vec3(.74,.62,.44),fine*.65*smoothstep(.72,.95,sin(p.x*62.+p.z*48.))*step(.6,N.y));
        vec3 tone=r.y==1.?(shopHash(seed+17.)<.5?vec3(.30,.17,.085):vec3(.58,.55,.49)):r.y==2.?crust:r.y==3.?mix(vec3(.24,.11,.05),vec3(.66,.54,.36),v):r.y==4.?mix(vec3(.72,.66,.57),vec3(.16,.065,.035),step(.55,v)):vec3(.50,.03,.03);
        float fold=clamp(shopBread(p+N*.05,seed).x/.05,0.,1.);
        vec3 L=normalize(vec3(.2,1.,-.55));
        vec3 light=vec3(1.7,1.32,.90)*max(dot(N,L)*.85+.15,0.)+vec3(.34,.38,.44)*(1.-.92*shopDusk)*max(-N.z*.7+.3,0.)+vec3(.20,.15,.10);
        vec3 body=tone*light*(.35+.65*fold)+.10*pow(max(dot(reflect(d,N),L),0.),16.)*step(1.5,r.y);
        c=mix(c,body,cover);if(cover>.5)far=hit;
      }
    }
    // A tall plant beside the end wall.
    if((kind==1.||kind==3.)&&shopHash(seed+18.)<.7){
      float sx=door<.5?1.:-1.;vec3 m=vec3(sx*(half_-.42),.02,.42);vec3 O=o-m;
      vec2 span=shopSpan(O,d,vec3(-.36,0.,-.36),vec3(.40,1.70,.36));
      float s=span.x,e=min(span.y,far),near=1e3,hit=s,w=pix*(travelled+s);
      if(s<e&&shopPasses(o,d,m.xz,.52,far)){
        vec2 r;
        for(int j=0;j<${steps};j++){
          r=shopPlant(O+d*s,seed);float gap=r.x/w;
          if(gap<near){near=gap;hit=s;}
          if(gap<.25||r.x<.0015){near=0.;break;}
          s+=max(r.x*.95,.004);if(s>e)break;
        }
        float cover=1.-smoothstep(.1,.9,near);
        if(cover>.01){
          vec3 p=O+d*hit;r=shopPlant(p,seed);float h=max(.006,w*.7);vec3 N=vec3(0.);
      for(int a=shopNone;a<4;a++){vec3 e=shopSide(a);N+=e*shopPlant(p+e*h,seed).x;}
      N=normalize(N);
          float fine=clamp(1.-w/.02,0.,1.);
          float fleck=mix(.5,shopHash(dot(floor(p*46.),vec3(1.,37.,91.))),fine);
          vec3 tone=r.y==1.?mix(vec3(.035,.075,.022),vec3(.16,.23,.06),fleck):r.y==2.?vec3(.12,.075,.04):(shopHash(seed+19.)<.5?vec3(.36,.16,.09):vec3(.50,.48,.44));
          float fold=clamp(shopPlant(p+N*.08,seed).x/.05,0.,1.);
          vec3 light=vec3(1.05,.88,.62)*max(N.y*.7+.3,0.)+vec3(.60,.66,.72)*(1.-.92*shopDusk)*max(-N.z*.7+.35,0.)+.14;
          c=mix(c,tone*light*(.35+.65*fold),cover);if(cover>.5)far=hit;
        }
      }
    }
    // Lamps hang over the tables and the counter.
    float shade=shopHash(seed+20.),count=bays+(shopHash(seed+23.)<.4&&kind!=4.?1.:0.);
    for(int i=0;i<12;i++){
      float k=float(i);if(k>count*2.-.5)break;
      float row=step(count,k+.001);if(k>=count)k-=count;
      if(row>.5&&kind!=3.&&kind!=5.&&kind!=1.)break;
      // The lamp hangs somewhere in its part of the room.
      if(!shopPasses(o,d,vec2(-half_+(k+.5)*2.*half_/count,row<.5?(kind==2.?1.35:1.02):kind==3.?2.5:front+.1),.85,1e3))continue;
      float id=seed+k*3.+row*17.;
      vec3 m=vec3(-half_+(k+.5)*2.*half_/count+.45*(shopHash(id)-.5),(shade<.5?2.12:2.03)+.26*(shopHash(id+1.)-.5),row<.5?(kind==2.?1.35:1.02)+.3*(shopHash(id+2.)-.5):kind==3.?2.5:front+.1);
      float R=shade<.33?.10:shade<.66?.145:.075;
      float wire=dot(m.xz-o.xz,d.xz)/dot(d.xz,d.xz);
      if(wire>0.&&wire<far){vec3 g=o+d*wire;float p=pix*(travelled+wire);if(g.y>m.y)c=mix(c,vec3(.03),smoothstep(.006+p,.004,length(g.xz-m.xz))*min(1.,.012/max(p,.006)));}
      vec3 u=o-m;float B=dot(u,d),q=dot(u,u)-B*B;
      if(-B<0.||-B-R>far)continue;
      float p=pix*(travelled-B),dist=sqrt(q);
      // The air around a lit lamp glows a little, more so at dusk.
      if(-B<far)c+=vec3(1.,.62,.28)*(.035+.10*shopDusk)*exp(-dist*dist*26.);
      float on=smoothstep(R+p,R-p,dist);
      if(on<=0.)continue;
      vec3 N=normalize(u+d*(-B-sqrt(max(R*R-q,0.))));
      vec3 lamp=vec3(1.9,1.42,.82)*(.72+.35*max(dot(N,-d),0.));
      if(shade>=.33&&shade<.66){
        // A metal dome. Its lit inside shows from below.
        if(N.y<-.02)on*=smoothstep(.10,.04,-N.y)+step(0.,d.y)*.0;
        float metal=shopHash(seed+21.);
        lamp=(metal<.5?vec3(.42,.28,.11):vec3(.04,.045,.045))*(.45+.9*max(N.y,0.)+1.6*pow(max(dot(N,normalize(vec3(.3,.8,-.6))),0.),12.));
        lamp=mix(vec3(2.1,1.5,.8),lamp,smoothstep(.0,.05+p*3.,N.y));
      }
      c=mix(c,lamp,on);if(on>.5)far=max(-B-R,0.);
    }
  }
`

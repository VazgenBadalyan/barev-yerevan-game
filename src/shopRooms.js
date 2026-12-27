import { evening } from './squareShow.js'
import { foodGLSL } from './diningRooms.js'
import { goodsGLSL } from './goodsRooms.js'
import { peopleGLSL } from './shopPeople.js'
import { breeze } from './wind.js'

// Shops with a real room behind the glass. The frames, sills and signs are
// solid. Everything behind the glass is drawn inside the window itself: each
// pixel follows its line of sight into the shop until it meets a mannequin, a
// table, a counter or a wall. That adds no objects to the city, and it looks the
// same from every distance, so nothing changes as you walk up. The rooms where
// food is served are in diningRooms.js, which also says which shop gets which, and
// the shops that sell things in goodsRooms.js, the people in shopPeople.js. Windows of buildings without a shop
// on the map come in through windowRooms.js.
export const signBox = 0.24
const post = 0.17
const glass = 0.07
const sill = 0.41
const doorHalf = 0.6
const doorTop = 2.2

// Two or three bays, one of them with the door.
export function roomPlan(w, seed, kind = 0) {
  const bays = w > 7 ? 3 : 2
  return { bays, door: seed % bays, code: ((1 + (seed % 1000)) * 16 + kind) * 16 + (seed % bays) * 4 + bays }
}

// face() lays one flat quad on the shop's wall and pane() one that opens into
// the room. Every solid part shows its front and the edges you can see.
export function roomFront({ face, pane }, w, seed, { joinery, brass, accent, kind = 0 }) {
  const half = w / 2
  const { bays, door, code } = roomPlan(w, seed, kind)
  const flat = [3042, 3, 1, 1]
  const solid = (l, r, y, h, from, to, tint) => {
    face(l, r, y, h, to, tint)
    for (const x of [l, r]) face(x, x, y, h, from, tint, ...flat, from, to)
    face(l, r, y, y, from, tint, ...flat, to)
    face(l, r, h, h, from, tint, ...flat, to)
  }
  const bay = w / bays
  // One sheet per bay follows a sloping pavement as closely as the frames do.
  for (let i = 0; i < bays; i++) pane(-half + bay * i, -half + bay * (i + 1), 0.02, 2.56, glass, code)
  for (let i = 0; i <= bays; i++) {
    const x = Math.max(-half + 0.05, Math.min(half - 0.05, -half + bay * i))
    solid(x - 0.05, x + 0.05, -0.12, 2.56, 0, post, joinery)
  }
  const riser = (l, r) => {
    solid(l, r, -0.12, sill - 0.05, 0, post - 0.025, joinery)
    solid(l, r, sill - 0.05, sill, 0, post + 0.045, brass)
  }
  for (let i = 0; i < bays; i++) {
    const l = -half + bay * i + (i ? 0.05 : 0.1),
      r = -half + bay * (i + 1) - (i < bays - 1 ? 0.05 : 0.1)
    if (i !== door) {
      riser(l, r)
      continue
    }
    const mid = -half + bay * (i + 0.5)
    for (const s of [-1, 1]) {
      const x = mid + s * (doorHalf + 0.035)
      solid(x - 0.035, x + 0.035, -0.12, 2.56, 0, post - 0.01, joinery)
    }
    riser(l, mid - doorHalf - 0.07)
    riser(mid + doorHalf + 0.07, r)
    solid(mid - doorHalf, mid + doorHalf, doorTop, doorTop + 0.07, 0, post - 0.02, joinery)
    solid(mid - doorHalf, mid + doorHalf, -0.12, 0.03, 0, post, '#8d877d')
  }
  solid(-half, half, 2.55, 3.21, 0, signBox - 0.015, accent)
  solid(-half, half, 3.18, 3.235, 0, signBox + 0.03, brass)
  solid(-half, half, 2.526, 2.563, 0, signBox + 0.01, brass)
}

const roomGLSL = (phone) => `
  uniform float shopDusk,shopTime;
  uniform vec4 openSign;
  varying vec3 shopView;
  varying vec2 shopAt;
  flat varying vec2 shopPlan;
  // Camel, navy, cream, charcoal, wine, stone, moss, black, dusty rose, denim.
  const vec3 cloth[10]=vec3[10](vec3(.42,.25,.12),vec3(.03,.045,.10),vec3(.66,.59,.47),vec3(.085,.087,.095),
    vec3(.19,.025,.035),vec3(.36,.33,.29),vec3(.085,.105,.06),vec3(.022,.022,.025),vec3(.42,.23,.20),vec3(.12,.17,.25));
  float shopHash(float n){return fract(sin(n*12.9898+4.1)*43758.5453);}
  // A shop sells five of them, so its window looks chosen.
  vec3 clothOf(float n){float shop=floor(shopPlan.y/256.);return cloth[int(mod(floor(shopHash(n)*4.99)*(shopHash(shop)<.5?1.:3.)+floor(shopHash(shop+.5)*10.),10.))];}
  // The slope of a surface is measured in a loop from a number that the driver
  // cannot foresee. Written out four times it doubled the time to compile.
  #define shopNone min(0,int(shopPlan.y))
  vec3 shopSide(int i){return .5773*(2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.);}
  // Distance along the ray to a box and the side it meets.
  float shopBox(vec3 o,vec3 d,vec3 lo,vec3 hi,out vec3 n){
    vec3 a=(lo-o)/d,b=(hi-o)/d,s=min(a,b),e=max(a,b);
    float t=max(s.x,max(s.y,s.z)),f=min(e.x,min(e.y,e.z));
    n=vec3(0.);
    if(t>f||t<0.)return 1e4;
    n=t==s.x?vec3(-sign(d.x),0.,0.):t==s.y?vec3(0.,-sign(d.y),0.):vec3(0.,0.,-sign(d.z));
    return t;
  }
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
  // style.x: 0 long coat, 1 dress, 2 jacket and trousers. style.y: pose. style.z: folds.
  // Returns the distance and which part is nearest: 0 shell, 1 garment, 2 legs, 3 stand.
  vec2 shopFigure(vec3 p,vec3 style){
    float hem=style.x<.5?.48:style.x<1.5?.58:.83;
    float flare=style.x<.5?.225:style.x<1.5?.28:.160;
    float y=p.y;
    // The body leans on one leg, so the hips and chest are not in one line.
    vec3 c=p;c.x-=.022*sin((y-.2)*3.2)*(style.y<.5?1.:-1.);
    float torso=y>1.1?mix(.142,.185,smoothstep(1.1,1.34,y)):mix(.142,flare,smoothstep(1.1,hem,y));
    torso*=1.-.55*smoothstep(1.38,1.53,y);
    float turn=atan(c.z,c.x),drop=smoothstep(1.1,hem,y);
    torso+=.013*drop*(sin(turn*(style.x>.5&&style.x<1.5?11.:7.)+style.z*6.)+.5*sin(turn*17.+y*5.));
    float body=(length(vec2(c.x,c.z*1.42))-torso)*.68;
    body=max(body,max(hem-y,y-1.52));
    body=shopBlend(body,shopLimb(c,vec3(-.15,1.415,0.),vec3(.15,1.415,0.),.058,.058),.09);
    float side=sign(p.x);vec3 m=vec3(abs(p.x),p.yz);
    // One arm hangs, the other may rest on the hip.
    bool hip=style.y>.45&&side>0.;
    vec3 elbow=hip?vec3(.335,1.15,.05):vec3(.235,1.13,.02),wrist=hip?vec3(.17,1.02,-.10):vec3(.255,.88,-.06);
    float sleeve=min(shopLimb(m,vec3(.19,1.41,0.),elbow,.056,.047),shopLimb(m,elbow,mix(elbow,wrist,.86),.047,.041));
    bool bare=style.x>.5&&style.x<1.5&&style.z>.5;
    float garment=bare?body:shopBlend(body,sleeve,.035);
    float shell=min(shopLimb(m,mix(elbow,wrist,.8),wrist,.03,.027),shopLimb(m,wrist,wrist+(wrist-elbow)*.26,.034,.018));
    if(bare)shell=min(shell,sleeve+.014);
    shell=min(shell,shopLimb(p,vec3(0.,1.48,0.),vec3(0.,1.60,-.008),.05,.043));
    vec3 e=(p-vec3(0.,1.69,-.012))/vec3(.076,.112,.094);
    shell=min(shell,(length(e)-1.)*.075);
    float leg=shopLimb(m,vec3(.085,.92,0.),vec3(.095,.09,.0),style.x>1.5?.088:.062,style.x>1.5?.062:.034);
    float foot=shopLimb(m,vec3(.095,.05,.03),vec3(.115,.035,-.12),.036,.028);
    float stand=max(length(p.xz)-.21,abs(p.y-.008)-.010);
    vec2 r=vec2(garment,1.);
    if(shell<r.x)r=vec2(shell,0.);
    if(leg<r.x)r=vec2(leg,2.);
    if(foot<r.x)r=vec2(foot,4.);
    if(stand<r.x)r=vec2(stand,3.);
    return r;
  }
  // Rows of clothes on a rail, seen from their edges. a runs along the rail.
  vec4 shopRail(float a,float y,float px,float seed){
    float g=a/.082,i=floor(g),f=g-i-.5;
    float lot=floor(i/5.),r=shopHash(i+seed*3.1);
    float hem=1.02+.34*step(.55,shopHash(lot+seed))+.10*r*r;
    float fade=clamp(px/.05,0.,1.);
    float round_=mix(1.-1.5*f*f*(1.+r),.76,fade);
    vec3 c=clothOf(lot+seed*1.7)*(.75+.5*r);
    c*=round_*mix(.55,1.,smoothstep(hem,1.85,y));
    float top=1.88-.09*mix(f*f*4.,.33,fade);
    float on=smoothstep(-px,px,y-hem)*smoothstep(-px,px,top-y);
    // The rail itself, on thin posts.
    float bar=smoothstep(.014+px,.014,abs(y-1.93));
    c=mix(c,vec3(.55,.42,.24),bar*(1.-on));
    return vec4(c,max(on,bar*min(1.,.02/max(px,.02))));
  }
  ${peopleGLSL(phone ? 18 : 30)}
  ${foodGLSL(phone ? 32 : 46)}
  ${goodsGLSL(phone ? 30 : 42)}
  vec3 shopStreet(vec3 at,vec3 d,float px){
    // The other side of the street, mirrored in the glass.
    float k=21./max(d.z,.05);vec2 h=vec2(at.x+d.x*k,at.y+d.y*k);
    float roof=14.+3.*sin(h.x*.11+shopPlan.y)+2.*step(.5,fract(h.x*.043));
    float soft=.4+k*px*2.;
    float sky=smoothstep(roof-soft,roof+soft,h.y);
    vec2 cell=vec2(h.x/3.4,h.y/3.3),f=fract(cell);
    float far=clamp(k*px/1.6,0.,1.);
    float win=mix(smoothstep(.24,.33,f.x)*smoothstep(.78,.69,f.x)*smoothstep(.17,.27,f.y)*smoothstep(.85,.75,f.y),.27,far);
    float lit=step(.68,shopHash(dot(floor(cell),vec2(1.,37.))));
    vec3 wall=mix(vec3(.38,.30,.24),vec3(.17,.17,.18),win)*(1.-.95*shopDusk)+vec3(.9,.55,.25)*win*lit*.35*shopDusk;
    // Street trees stand between the glass and the houses.
    float crown=4.6+1.3*sin(h.x*.83)+.6*sin(h.x*2.3+1.)+.3*sin(h.x*5.7);
    wall=mix(wall,vec3(.10,.15,.05)*(1.-.93*shopDusk),smoothstep(soft,-soft,h.y-crown)*.8);
    vec3 air=mix(vec3(.62,.76,.98),vec3(.92,.94,.97),exp(-max(d.y,0.)*3.5));
    return mix(wall,air*mix(1.05,.035,shopDusk),sky);
  }
  vec3 shopRoom(vec2 at,vec3 d,vec2 plan,float pix){
    float code=floor(plan.y+.5),bays=mod(code,4.),door=mod(floor(code/4.),4.),kind=mod(floor(code/16.),16.),seed=floor(code/256.);bool spit=kind==6.;if(spit)kind=4.;
    // The height of a room comes with its width where it is not the usual one.
    float tall=floor(plan.x/32.),half_=plan.x-32.*tall,bay=2.*half_/bays,mid=-half_+(door+.5)*bay;
    bool own=door>2.5;if(own){door=9.;mid=shopHash(seed+27.)-.5;}
    d=mix(d,vec3(1e-5),step(abs(d),vec3(1e-5)));
    vec3 o=vec3(at,0.),out_=mix(vec3(.52,.53,.55),vec3(.30,.23,.15),shopDusk);
    vec3 wood=mix(vec3(.045,.043,.042),vec3(.20,.10,.045),step(.6,shopHash(seed+9.)));
    vec3 trim=vec3(.58,.43,.23);
    float travelled=length(shopView),facing=abs(d.z),mirror=.10+.85*pow(1.-facing,4.);
    if(!own&&abs(at.x-mid)<${doorHalf}&&at.y<${doorTop}){
      // The door stands back from the street in its own porch.
      float tb=.48/d.z,ts=((d.x>0.?mid+${doorHalf}:mid-${doorHalf})-o.x)/d.x,ty=((d.y>0.?${doorTop}:.03)-o.y)/d.y;
      float t=min(tb,min(ts,ty));vec3 q=o+d*t;
      float deep=1.-.55*q.z;
      if(t==ty)return (d.y>0.?wood*.8+vec3(.5,.38,.2)*smoothstep(.09,.05,length(q.xz-vec2(mid,.26)))*(.6+shopDusk):vec3(.30,.285,.26)*deep)*(out_+vec3(.16,.12,.08));
      if(t==ts){
        if(q.z<.05||q.z>.42||q.y<${sill}||q.y>2.12)return wood*out_*deep*1.6;
        mirror=.05;
      }else{
        float e=abs(q.x-mid),px=pix*(travelled+t);
        vec2 s=(q.xy-vec2(mid-.21,1.45))/vec2(.42,.145);
        if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.)return textureLod(map,openSign.xy+s*openSign.zw,clamp(log2(px*340.),0.,5.)).rgb*(out_+.12)*.9;
        float grip=abs(q.x-mid-.40);
        if(grip<.019&&abs(q.y-1.12)<.36)return trim*(out_+.25)*(1.25-grip*28.);
        if(e>.525||q.y<.17||q.y>2.11)return wood*out_*deep*1.7*(.8+.2*smoothstep(.525,.55,e));
      }
      o=q;travelled+=t;
    }
    vec3 start=o;
    float D=(kind==0.?3.5:kind==3.?3.9:kind==2.?3.7:kind==12.?6.4:kind==8.||kind==9.?3.6:4.2)+.9*shopHash(seed+2.),H=tall>.5?tall*.1:2.92,W=half_-.04;
    float look=shopHash(seed+5.);
    vec3 wallTone=look<.34?vec3(.52,.44,.35):look<.6?vec3(.47,.48,.48):look<.82?vec3(.22,.115,.055):vec3(.30,.36,.30);
    vec3 floorTone=shopHash(seed+6.)<.5?vec3(.42,.38,.33):vec3(.27,.15,.075);
    // The room itself.
    float tz=(D-o.z)/d.z,tx=((d.x>0.?W:-W)-o.x)/d.x,ty=((d.y>0.?H:.02)-o.y)/d.y;
    float t=min(tz,min(tx,ty));vec3 q=o+d*t,c;float px=pix*(travelled+t);
    if(kind>6.5)c=shopStoreShell(kind,seed,q,d,t==ty?1:0,t==tz?q.x:q.z,t==ty?min(D-q.z,W-abs(q.x)):t==tz?W-abs(q.x):D-q.z,px,H);
    else if(kind>.5)c=shopFoodShell(kind,seed,q,d,t==ty?1:0,t==tz?q.x:q.z,t==ty?min(D-q.z,W-abs(q.x)):t==tz?W-abs(q.x):D-q.z,px,H);
    else if(t==ty){
      if(d.y>0.){
        vec2 s=vec2(q.x,q.z-.55);s=(fract(s/1.1+.5)-.5)*1.1;
        c=vec3(.25,.235,.21)+vec3(3.2,2.6,1.7)*smoothstep(.075+px,.055-min(px,.03),length(s));
      }else{
        vec2 s=q.xz/vec2(.9,.9);if(floorTone.r<.3)s=q.xz/vec2(.14,1.2);
        vec2 f=abs(fract(s)-.5);
        float seam=1.-.35*smoothstep(.5-.012-px*2.,.5,max(f.x,f.y))*clamp(1.-px*9.,0.,1.);
        c=floorTone*seam*(.88+.24*mix(shopHash(dot(floor(s),vec2(3.,17.))),.5,clamp(px*5.,0.,1.)));
        // Polished: the far wall glows in it at a low angle.
        c=c*(.62+.4*exp(-3.*pow(fract(q.x/1.1+.5)-.5,2.)))+wallTone*.5*pow(1.-abs(d.y),3.);
        c*=.55+.45*smoothstep(0.,.5,min(D-q.z,W-abs(q.x)));
      }
    }else{
      float a=t==tz?q.x:q.z,corner=t==tz?W-abs(q.x):D-q.z;
      float panel=abs(fract(a/1.1)-.5);
      c=wallTone*(1.-.35*smoothstep(.485-px,.5,panel)*clamp(1.-px*12.,0.,1.));
      // Downlights leave a bright scallop on the wall below each of them.
      float s=(fract(a/1.1+.5)-.5)*1.1,reach=max(H-q.y,.02);
      c*=vec3(.33,.30,.27)+vec3(1.25,.98,.62)*exp(-pow(s/(.10+.34*reach),2.))*exp(-reach*.75);
      // A shelf with a strip of light under it.
      float strip=smoothstep(.02+px,.0,abs(q.y-2.12))+.34*exp(-abs(q.y-2.10)*9.)*step(q.y,2.12);
      if(t==tz)c+=vec3(1.05,.76,.42)*strip;
      c*=.6+.4*smoothstep(0.,.45,corner);
      c*=.7+.3*smoothstep(0.,.5,q.y);
    }
    float far=t;
    if(kind>6.5)shopStore(kind,seed,o,d,travelled,pix,W,D,H,half_,bay,bays,door,mid,far,c);
    else if(kind>.5)shopFood(kind,spit,seed,o,d,travelled,pix,W,D,half_,bay,bays,door,mid,far,c);
    else{
    // Clothes along the back and both side walls.
    float back=(D-.40-o.z)/d.z;
    if(back>0.&&back<far){vec3 g=o+d*back;if(abs(g.x)<W-.55){float p=pix*(travelled+back);vec4 r=shopRail(g.x,g.y,p,seed);c=mix(c,r.rgb*vec3(1.25,1.12,.94),r.a);if(r.a>.5)far=back;}}
    float along=((d.x>0.?W-.38:.38-W)-o.x)/d.x;
    if(along>0.&&along<far){vec3 g=o+d*along;if(g.z>1.5&&g.z<D-.5){float p=pix*(travelled+along);vec4 r=shopRail(g.z,g.y,p,seed+31.+sign(d.x));c=mix(c,r.rgb*vec3(1.1,1.,.86),r.a);if(r.a>.5)far=along;}}
    // A table in the middle with folded clothes on it.
    vec3 n;float table=(shopHash(seed+3.)-.5)*(half_-1.2),tt=shopBox(o,d,vec3(table-.75,.02,1.95),vec3(table+.75,.80,2.6),n);
    if(tt<far){
      far=tt;vec3 g=o+d*tt;
      c=(shopHash(seed+4.)<.5?vec3(.62,.58,.52):vec3(.26,.14,.065))*(n.y>.5?1.15:.5+.25*smoothstep(.02,.8,g.y));
      if(n.y<.5)c*=.55+.45*step(.05,.80-g.y);
    }
    for(int i=0;i<4;i++){
      float k=float(i),r=shopHash(k+seed*1.3),x=table-.54+.36*k,h=.80+.07+.15*r;
      float ts=shopBox(o,d,vec3(x-.14,.80,2.06+.08*r),vec3(x+.14,h,2.42+.08*r),n);
      if(ts<far){
        far=ts;float y=(o.y+d.y*ts-.80)/.036,p=pix*(travelled+ts);
        float e=fract(y);c=clothOf(k*3.+seed+floor(y)*step(.6,r))*(n.y>.5?1.3:mix(.55+.6*e*(1.6-e),.95,clamp(p/.03,0.,1.)));
      }
    }
    // The raised floor of the windows.
    for(int i=0;i<3;i++){
      float k=float(i);if(k>bays-.5||k==door)continue;
      float l=-half_+bay*k;
      float ts=shopBox(o,d,vec3(l,-.2,own?.05:-.01),vec3(l+bay,${sill},1.22),n);
      if(ts<far){
        far=ts;vec3 g=o+d*ts;
        c=n.y>.5?mix(floorTone,vec3(.55,.52,.47),.65):wood*1.4;
        if(n.y>.5){
          c*=.95;
          for(int j=0;j<2;j++){
            bool two=bay>2.5;if(j==1&&!two)break;
            float id=seed*4.+k*2.+float(j);
            vec2 m=vec2(l+bay*(two?(j==0?.27:.73):.5)+.12*(shopHash(id+.3)-.5),.52+.22*shopHash(id+.7));
            c*=1.-.62*exp(-9.*dot(g.xz-m,g.xz-m));
          }
        }else c*=.5;
      }
    }
    // The mannequins. Only lines of sight that pass one follow its shape.
    for(int i=0;i<6;i++){
      float k=floor(float(i)*.5);bool two=bay>2.5;
      if(k>bays-.5||k==door||(i%2==1&&!two))continue;
      float id=seed*4.+k*2.+float(i%2);
      vec2 m=vec2(-half_+bay*(k+(two?(i%2==0?.27:.73):.5))+.12*(shopHash(id+.3)-.5),.52+.22*shopHash(id+.7));
      vec2 u=o.xz-m;float A=dot(d.xz,d.xz),B=dot(u,d.xz),C=dot(u,u)-.1764,Q=B*B-A*C;
      if(Q<=0.)continue;
      Q=sqrt(Q);float s=max((-B-Q)/A,0.),e=min((-B+Q)/A,far);
      float bottom=(${sill}-o.y)/d.y,top=(${sill}+1.82-o.y)/d.y;
      s=max(s,min(bottom,top));e=min(e,max(bottom,top));
      if(s>=e)continue;
      float yaw=(shopHash(id+1.1)-.5)*1.3,cs=cos(yaw),sn=sin(yaw);mat2 R=mat2(cs,-sn,sn,cs);
      vec3 style=vec3(floor(shopHash(id+1.9)*2.999),shopHash(id+2.3),shopHash(id+2.9));
      vec3 O=o-vec3(m.x,${sill},m.y),V=d;O.xz=R*O.xz;V.xz=R*V.xz;
      float near=1e3,hit=s,w=pix*(travelled+s);vec2 r;
      for(int j=0;j<${phone ? 18 : 34};j++){
        r=shopFigure(O+V*s,style);
        float gap=r.x/w;
        if(gap<near){near=gap;hit=s;}
        if(gap<.25||r.x<.0015){near=0.;break;}
        s+=max(r.x*.95,w*.35);
        if(s>e)break;
      }
      float cover=1.-smoothstep(.15,1.,near);
      if(cover<=.01)continue;
      vec3 p=O+V*hit;r=shopFigure(p,style);
      float h=max(.004,w*.6);vec3 N=vec3(0.);
      for(int a=shopNone;a<4;a++){vec3 e=shopSide(a);N+=e*shopFigure(p+e*h,style).x;}
      N=normalize(N);
      vec3 tone=vec3(.70,.66,.60);
      if(r.y==1.){
        tone=clothOf(id*1.7+3.);
        float front=step(p.z,-.02);
        if(style.x<.5){
          // An open collar over a shirt, lapels and a belt.
          float v=abs(p.x)-(p.y-1.17)*.27;
          tone=mix(tone,cloth[style.z<.5?2:5],front*step(1.17,p.y)*smoothstep(w,-w,v));
          tone*=1.-.35*front*step(1.17,p.y)*smoothstep(.012+w,.0,abs(v-.045));
          tone*=1.-.45*front*smoothstep(.006+w,.0,abs(p.x-.03))*step(p.y,1.15);
          tone=mix(tone,tone*.45,smoothstep(.024+w,.02,abs(p.y-1.10))*step(abs(p.x),.19));
        }else if(style.x>1.5){
          float v=abs(p.x)-(p.y-1.02)*.17;
          tone=mix(tone,cloth[style.z<.4?2:style.z<.7?7:9],front*step(1.02,p.y)*smoothstep(w,-w,v));
          tone*=1.-.4*front*step(1.02,p.y)*smoothstep(.012+w,.0,abs(v-.04));
          tone*=1.-.4*front*smoothstep(.006+w,.0,abs(p.x))*step(p.y,1.02);
        }else if(style.y>.6){
          // A small check.
          vec2 f=step(.5,fract(p.xy/.055));tone*=mix(.72+.28*f.x+.25*f.y,1.,clamp(w/.03,0.,1.));
        }
      }else if(r.y==2.)tone=style.x>1.5||style.x<.5?clothOf(id*2.3+8.)*.8:vec3(.70,.66,.60);
      else if(r.y==3.)tone=trim*.7;
      else if(r.y==4.)tone=vec3(.05,.035,.03);
      // A spotlight above the glass, daylight from the street, the shop behind.
      vec3 key=normalize(vec3(.35*sin(id),1.,-.62));
      float fold=clamp(shopFigure(p+N*.07,style).x/.07,0.,1.);
      vec3 light=vec3(1.75,1.50,1.15)*pow(max(dot(N,key)*.8+.2,0.),1.3)
        +vec3(.36,.40,.46)*(1.-.9*shopDusk)*max(-N.z*.7+.3,0.)+vec3(.26,.20,.13)*(1.+N.z)+.10;
      light*=(.45+.55*fold)*(.62+.38*smoothstep(0.,1.2,p.y));
      vec3 body=tone*light;
      if(r.y==0.)body+=.10*pow(max(dot(reflect(V,N),key),0.),18.);
      c=mix(c,body,cover);
      if(cover>.5)far=hit;
    }
    }
    shopCrowd(kind,seed,o,d,travelled,pix,W,D,half_,bay,bays,door,mid,far,c);
    // By day the inside is darker than the street. At dusk it lights the pavement.
    c*=mix(vec3(.74,.70,.65),vec3(1.05,.93,.76),shopDusk);
    // A little daylight falls through the glass onto whatever is near it.
    float inside=start.z+d.z*far;
    c*=1.+.22*(1.-shopDusk)*exp(-inside*1.4);
    vec3 m=shopStreet(vec3(at,0.),vec3(d.xy,facing),pix);
    return mix(c*vec3(.94,.97,.95),m,min(mirror,.86));
  }
`

// Adds the rooms to the material all street shops share. Their sheet holds the
// door sign at `sign`, in texture coordinates.
export function shopRooms(material, sign, phone = false) {
  material.onBeforeCompile = (s) => {
    s.uniforms.shopDusk = evening
    s.uniforms.shopTime = breeze
    s.uniforms.openSign = { value: sign }
    s.vertexShader =
      'attribute vec4 room;varying vec3 shopView;varying vec2 shopAt;flat varying vec2 shopPlan;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec3 shopSeen=(modelMatrix*vec4(position,1.)).xyz-cameraPosition,shopOut=normalize(mat3(modelMatrix)*normal);
        shopView=vec3(dot(shopSeen.xz,vec2(shopOut.z,-shopOut.x)),shopSeen.y,-dot(shopSeen.xz,shopOut.xz));
        shopAt=room.xy;shopPlan=room.zw;`,
      )
    // Walls without a room leave the attribute out and read 1 in its last place.
    s.fragmentShader = s.fragmentShader
      .replace('void main() {', roomGLSL(phone) + 'void main() {\nvec3 shopRay=normalize(shopView);float shopPixel=max(length(dFdx(shopRay)),length(dFdy(shopRay)));')
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        if(shopPlan.y>3.5){diffuseColor.rgb=vec3(0.);totalEmissiveRadiance=shopRoom(shopAt,shopRay,shopPlan,shopPixel);}`,
      )
  }
  return material
}

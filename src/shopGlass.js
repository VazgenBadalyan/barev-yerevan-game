// Shop windows, computed for every pixel of the glass: one looks past the goods
// in the window into a room with a floor, lamps and shelves, and the street lies
// over it as a reflection. By day the street wins, in the evening the lamps do.
// Used by the walls (facadeMaterial.js) and by the shops with names (shopMaterial.js).
// Needs: retail (shopPictures.js), grainMap, dusk, civic, chance() and seam().
import { across, down } from './shopCodes.js'
import { kinds } from './shopKinds.js'

const n = (kind) => {
  const k = kinds.indexOf(kind)
  if (k < 0) throw Error('no such shop ' + kind)
  return k
}
// What the wall panels 12 to 20 show, four chances each. The words that other
// files paint above them (houseFacts, stalinLetters, soviet) must stay true.
const lists = [
  ['coffee', 'coffee', 'coffee', 'coffee'],
  ['bakery', 'bakery', 'bakery', 'bakery'],
  ['restaurant', 'restaurant', 'coffee', 'restaurant'],
  ['grocery', 'menswear', 'souvenirs', 'grocery'],
  ['clothes', 'clothes', 'menswear', 'clothes'],
  ['shoes', 'shoes', 'bags', 'shoes'],
  ['books', 'books', 'books', 'books'],
  ['jewellery', 'jewellery', 'souvenirs', 'jewellery'],
  ['phones', 'electronics', 'phones', 'electronics'],
]
// The numbers 57 to 63 name one trade each, for walls whose word needs it.
export const glassOf = { pharmacy: 57, flowers: 58, produce: 59, optics: 60, beauty: 61, bank: 62, grocery: 63 }
const single = Object.keys(glassOf)

// Sky, and the houses opposite, as a pane shows them that leans this way.
export const reflections = `
  // The view, turned back into the city's directions.
  vec3 outward(vec3 eye){
    vec3 out3=normalize((vec4(vNormal,0.)*viewMatrix).xyz);
    return dot(out3,eye)>0.?-out3:out3;
  }
  vec3 streetInGlass(vec3 eye,vec3 bend){
    vec3 ray=reflect(eye,normalize(bend));
    float azimuth=abs(ray.x)>abs(ray.z)?ray.z/ray.x:ray.x/ray.z;
    float skyline=.2+.26*texture2D(grainMap,vec2(azimuth*.21+floor(civic.x*.03)*.17,.37)).r-.0028*clamp(civic.y,0.,40.);
    float open=smoothstep(skyline-.03,skyline+.05,ray.y);
    float cover=texture2D(grainMap,ray.xz/(abs(ray.y)+.35)*.12).r;
    vec3 sky=mix(mix(vec3(.6,.67,.74),vec3(.21,.35,.58),smoothstep(.15,.85,ray.y)),vec3(.8),.7*smoothstep(.45,.7,cover));
    return mix(vec3(.19,.17,.15)*(.55+.9*texture2D(grainMap,vec2(azimuth*.6,ray.y*.5+.1)).r),sky,open);
  }
`

// What stands behind the glass in the photographs of public/textures/insides.jpg: three
// rows of three shops, then six window panes of homes. The other trades are drawn.
const photographed = { coffee: 0, bakery: 1, sweets: 1, snack: 0, restaurant: 2, pub: 2, wine: 2, menswear: 3, clothes: 4, bags: 5, shoes: 5, books: 6, jewellery: 7, phones: 8, electronics: 8 }
// The walls and the shops hand the picture over (see behind in facadeMaterial.js).
export const behindGlass = { value: null }
export const insides = `
  uniform sampler2D insides;
  // at: 0 to 1 in the field, fine: how much of it one pixel covers.
  vec3 insideAt(vec2 corner,vec2 size,vec2 at,vec2 fine){
    vec2 e=clamp(fine*.6,vec2(.012),vec2(.5));
    vec2 p=(corner+clamp(at,e,1.-e)*size)/vec2(4.,3.);
    return textureGrad(insides,p,vec2(fine.x*size.x*.25,0.),vec2(0.,fine.y*size.y/3.)).rgb;
  }
  vec3 homeAt(float n,vec2 at,vec2 fine){ return insideAt(vec2(3.+.5*mod(n,2.),2.-floor(n*.5+.01)),vec2(.5,1.),at,fine); }
`
export const shopGlass = `
  const float shopPhoto[24]=float[24](${kinds.map((k) => (photographed[k] ?? -1).toFixed(1)).join()});
  float shopSilent=0.; // 1: no word on the glass
  float shopTall=2.75; // the photograph fills the glass up to its top, metres
  const float shopList[36]=float[36](${lists.flat().map((k) => n(k) + '.').join()});
  const float shopSingle[7]=float[7](${single.map((k) => n(k) + '.').join()});
  // How many metres one step of uv is, and where one looks: sideways, up, into the shop.
  void lookIn(vec2 uv,out vec2 metres,out vec3 look){
    vec3 dx=dFdx(vViewPosition), dy=dFdy(vViewPosition);
    vec2 a=dFdx(uv), b=dFdy(uv);
    float det=a.x*b.y-a.y*b.x;
    det=abs(det)<1e-14?1e-14:det;
    vec3 u=(dx*b.y-dy*a.y)/det, v=(dy*a.x-dx*b.x)/det, eye=normalize(vViewPosition);
    metres=clamp(vec2(length(u),length(v)),.01,900.);
    look.xy=vec2(dot(eye,u),dot(eye,v))/metres;
    look.z=sqrt(max(.004,1.-dot(look.xy,look.xy)));
  }
  // One field of the picture. fine: how much of the field one pixel covers.
  vec4 shopCell(float field,vec2 at,vec2 fine){
    vec2 e=clamp(fine*.7,vec2(.003),vec2(.5));
    at=clamp(at,e,1.-e);
    vec2 p=vec2(mod(field,${across}.)+at.x,${down.toFixed(3)}-floor(field/${across}.+.001)-1.+at.y)/vec2(${across}.,${down.toFixed(3)});
    return textureGrad(retail,p,vec2(fine.x/${across}.,0.),vec2(0.,fine.y/${down.toFixed(3)}));
  }
  // The plain word for the shop, white, six times as long as high.
  float shopWord(float n,vec2 at,vec2 fine){
    if(at.x<0.||at.x>1.||at.y<0.||at.y>1.)return 0.;
    vec2 p=vec2(mod(n,${across}.)+clamp(at.x,.01,.99),(2.-floor(n/${across}.+.001)+clamp(at.y,.03,.97))/6.)/vec2(${across}.,${down.toFixed(3)});
    return textureGrad(retail,p,vec2(fine.x/${across}.,0.),vec2(0.,fine.y/${(down * 6).toFixed(3)})).a;
  }
  // One of the papers in the last field: place in quarters, from the top left.
  vec4 shopPaper(vec2 place,vec2 at,vec2 fine){
    return shopCell(47.,(vec2(place.x,3.-place.y)+clamp(at,.02,.98))*.25,fine*.25);
  }
  // The other side of the street as a big pane shows it from close by: houses with
  // their windows, crowns of trees and the sky above the roofs. up: height on the glass.
  vec3 streetOpposite(vec3 eye,vec3 out3,vec3 bend,float up,float blur){
    vec3 ray=reflect(eye,normalize(bend));
    float run=17./max(.1,dot(ray,out3)), fine=blur*(1.+run/length(vViewPosition));
    vec2 side=vec2(out3.z,-out3.x);
    vec2 hit=vec2(dot(civic.xz,side)+dot(ray.xz,side)*run,up+ray.y*run);
    float house=floor(hit.x/24.), roof=11.+8.*chance(vec2(house,3.)), w=clamp(fine*.8,.03,2.);
    vec3 wall=mix(vec3(.4,.27,.2),vec3(.5,.43,.34),chance(vec2(house,9.)))*(.7+.5*texture2D(grainMap,hit*.021).r);
    vec2 bay=abs(fract(vec2(hit.x/3.3,(hit.y-3.7)/3.1))-vec2(.5,.48))*vec2(3.3,3.1), pane=1.-smoothstep(vec2(.68,.8)-w,vec2(.68,.8)+w,bay);
    wall=mix(wall,vec3(.07,.08,.1),pane.x*pane.y*step(3.7,hit.y)*(1.-smoothstep(1.,2.,w)));
    wall=mix(wall*.34,wall,smoothstep(3.1,3.5,hit.y));
    vec3 far=mix(wall,streetInGlass(eye,bend+vec3(0.,.35,0.)),smoothstep(roof-w,roof+w,hit.y));
    float crown=texture2D(grainMap,vec2(hit.x*.037,hit.y*.06)).r+.25*texture2D(grainMap,hit*.21).g;
    far=mix(far,vec3(.075,.11,.04)*(.6+.9*texture2D(grainMap,hit*.13).g),smoothstep(.62,.7,crown)*smoothstep(2.2,3.6,hit.y)*(1.-smoothstep(9.,12.,hit.y)));
    return mix(vec3(.13,.13,.135),far,smoothstep(-.2-w,.1+w,hit.y));
  }
  // m: metres on the glass. vague: 0 a clear view, 1 only shapes and light.
  vec3 shopRoom(float n,vec2 m,vec3 look,vec2 px,float seed,float sill,float vague){
    float away=length(vViewPosition), deep=2.1+1.5*fract(seed*5.31), tall=2.95;
    float shot=shopPhoto[int(n+.5)];
    if(shot>-.5&&vague<.5){
      // The photograph stands a step behind the glass and moves with the one who walks by.
      // Side by side the same shop is turned over, brighter or dimmer, and cut elsewhere.
      float t=.62/look.z, wide=shopTall*(.93+.18*fract(seed*3.9));
      vec2 hit=m+look.xy*t;
      float g=hit.x/wide+seed*7., k=floor(g), turn=step(.5,fract(k*.5));
      vec2 at=vec2(mix(fract(g),1.-fract(g),turn),(hit.y-.05)/shopTall), fine=px*(1.+t/away)/wide;
      vec3 seen=insideAt(vec2(mod(shot,3.),2.-floor(shot/3.+.01)),vec2(1.),mix(vec2(.03),vec2(.97),at),fine);
      seen*=1.-smoothstep(1.,1.12,at.y)*.75;
      float l=dot(seen,vec3(.3,.59,.11));
      seen=mix(vec3(l),seen,.86)*(.8+.4*fract(seed*37.3+k*.31));
      #ifdef SHOP_STAFF
      // Behind the counter of the picture, which may be turned over.
      float who=floor(seed*997.)+k*3.+shot*7., pix=max(px.x,px.y)/away;
      vec2 spot=staffSpot[int(shot+.5)], place=guestSpot[int(shot+.5)];
      if(shopHash(who+6.)<.8)seen=shopSomebody(seen,n,m,look,pix,vec2((k+abs(turn-(spot.x-.03)/.94)-seed*7.)*wide,.78),spot.y,hit.y,who,0.);
      if(place.x>0.&&shopHash(who+7.)<.4)seen=shopSomebody(seen,n,m,look,pix,vec2((k+abs(turn-(place.x-.03)/.94)-seed*7.)*wide,.74),place.y,hit.y,who+31.,1.);
      #endif
      return seen*mix(1.12,1.3,dusk);
    }
    float t=deep/look.z, into=1.;
    vec2 hit=m+look.xy*t;
    vec3 back;
    float die=fract(seed*9.17);
    if(hit.y>tall||hit.y<0.){
      float up=step(tall,hit.y);
      t=(up*tall-m.y)/look.y;
      vec2 p=vec2(m.x+look.x*t+seed*3.,look.z*t);
      into=clamp(p.y/deep,0.,1.);
      if(up>.5){
        vec2 q=(.5-abs(fract(p/vec2(1.45,1.1))-.5))*vec2(1.45,1.1);
        float lamp=die<.5?smoothstep(.2,.26,q.x)*smoothstep(.32,.38,q.y):1.-smoothstep(.07,.11,length(q-vec2(.72,.55)));
        back=mix(vec3(.4,.39,.37),vec3(2.3,2.15,1.85),lamp);
      }else{
        float tile=chance(floor(p/vec2(.6,.6)));
        back=(die<.45?vec3(.3,.19,.115):die<.75?vec3(.46,.44,.4):vec3(.2,.19,.18))*(.86+.24*tile);
        back*=.45+.55*(1.-into);
      }
    }else{
      vec2 g=vec2(hit.x/2.9+seed*7.,hit.y/2.9);
      float turn=step(.5,fract(floor(g.x)*.5));
      vec2 fine=px*(1.+t/away)/2.9+vague*vec2(.035);
      back=shopCell(n,vec2(mix(fract(g.x),1.-fract(g.x),turn),g.y),fine).rgb;
    }
    float open=1.-vague;
    #ifdef SHOP_STAFF
    if(vague<.5){
      float u=floor(hit.x/2.9+seed*7.), who=floor(seed*997.)+u*3.+n*7., pix=max(px.x,px.y)/away;
      if(shopHash(who+6.)<.8)back=shopSomebody(back,n,m,look,pix,vec2((u+.3+.4*shopHash(who+8.)-seed*7.)*2.9,deep-.32),staffDesk[int(n+.5)],t<deep/look.z?0.:hit.y,who,0.);
    }
    #endif
    // Where people eat and drink the lamps are low.
    float cosy=n<.5||n>3.5&&n<6.5?.68:1.;
    vec2 light=mix(vec2(.24+.1*die,.52),vec2(.5,.7)*(.72+.5*fract(seed*37.3))*cosy,dusk);
    vec3 seen=back*light.x*(1.-.35*into*(1.-dusk));
    // The goods in the window itself, on its board.
    t=.4/look.z;
    vec2 g=(m+look.xy*t-vec2(0.,sill))/2.;
    g.x+=fract(seed*3.3);
    if(open>.5&&g.y>0.&&g.y<1.){
      float place=floor(g.x), turn=step(.5,fract(place*.5+seed*.5));
      vec4 s=shopCell((n>22.5?20.:n)+24.,vec2(mix(fract(g.x),1.-fract(g.x),turn),g.y),px*(1.+t/away)/2.);
      // Here and there the window is left empty.
      if(chance(vec2(place,floor(seed*997.)))>.8)s*=step(g.y,.04);
      seen=seen*(1.-s.a)*(1.-.35*step(g.y,.03))+s.rgb*light.y*(.72+.28*g.y);
    }else if(g.y<=0.&&open>.5)seen=vec3(.3,.27,.23)*light.y*(.5+.5*smoothstep(-.12,0.,g.y));
    return seen*mix(vec3(1.),vec3(1.06,.93,.76),dusk);
  }
  // A whole window with its frame. size: metres, unit: width of a pane, look: see lookIn.
  // door: 0 window, 1 glass door. vague: see shopRoom. The answer is the colour of
  // what the sun can light, glow is what the glass sends out by itself.
  vec3 shopWindow(float n,vec2 m,vec2 size,float unit,vec2 px,vec3 look,float seed,vec3 frame,float door,float vague,out vec3 glow){
    float a=fract(seed*17.31+.13), b=fract(seed*41.7+.61), c=fract(seed*73.1+.37), d=fract(seed*131.7+.07);
    float blur=max(px.x,px.y), w=max(.004,blur*.8), near=1.-smoothstep(.01,.05,blur);
    float low=door>.5?.0:a<.34?.07:a<.7?.26:.46;
    if(size.y<2.1)low=min(low,.07);
    float high=door>.5?2.1:size.y>2.5&&b<.55?2.12:size.y+9.;
    float fw=door>.5?.07:c<.3?.03:.05;
    float cell=floor(m.x/unit), mx=m.x-cell*unit;
    float ex=min(min(mx,unit-mx),size.x-m.x);
    float rim=min(min(ex,size.y-m.y)-fw,abs(m.y-high)-fw*.7);
    rim=min(rim,abs(m.y-low)-fw);
    if(m.y<low)rim=-1.;
    float solid=1.-smoothstep(-w,w,rim);
    vec3 profile=frame*(1.-near*(.4*smoothstep(-.012,0.,rim)*step(-.5,rim)+.25*seam(abs(rim+fw*.5),.004,blur)));
    // The board under the glass, often of another colour than the frame.
    if(rim<-.5)profile=mix(frame,vec3(.2,.195,.19),step(.5,d))*(.92-.2*seam(abs(fract(m.x/unit)-.5)*unit,.008,blur));
    vec3 eye=normalize(civic-cameraPosition), out3=outward(eye);
    shopTall=clamp(size.y+.05,2.75,4.2);
    vec3 room=shopRoom(n,m,look,px,seed,low>.2?low:.12,vague);
    room*=.5+.5*smoothstep(0.,.22,size.y-m.y-fw);
    // Letters, film and posters stick to the inside of the glass.
    vec3 film=vec3(0.); float covered=0.;
    vec2 q=vec2(mx/unit,m.y);
    if(door<.5&&size.x>.8){
      float high2=min(size.y-.35,1.62), span=min(unit-.2,1.7);
      if(c>.42&&c<.7&&vague<.5&&shopSilent<.5){
        vec2 at=vec2((mx-unit*.5)/span+.5,(m.y-high2)/(span/6.)+.5);
        float word=shopWord(n,at,px/vec2(span,span/6.))*step(.5,fract(cell*.5+a*.5+.25)+step(size.x,unit*1.5));
        film=vec3(.8,.79,.74); covered=word;
      }else if(c>=.7&&c<.84){
        // Frosted film where guests or clients sit, a coloured band elsewhere.
        bool frost=n>3.5&&n<5.5||n>18.5&&n<20.5||vague>.5&&d<.5;
        float band=frost?step(m.y,low+.75):step(abs(m.y-low-.95),.09);
        film=frost?vec3(.42,.45,.46):mix(frame,vec3(.5,.18,.11),step(.8,d)); covered=band*(frost?.8:1.);
      }
      if(b>.45&&fract(cell*.37+b*7.)>.5){
        // Posters and notices, taped where there is room.
        float wide=.34+.2*d; vec2 at=vec2((mx-unit*(.28+.4*a))/wide,(m.y-1.05-.25*c)/(wide*1.35));
        if(at.x>0.&&at.x<1.&&at.y>0.&&at.y<1.){
          float k=floor(d*5.999);
          film=shopPaper(k<3.?vec2(k<1.?2.:k<2.?3.:0.,k<2.?0.:1.):k<4.?vec2(3.,1.):vec2(k-4.,3.),at,px/wide).rgb*.62; covered=1.;
        }
      }
    }else if(door>.5){
      vec2 at=vec2(mx-unit*.5+.12,m.y-1.42)/vec2(.24,.3);
      if(cell<.5&&at.x>0.&&at.x<1.&&at.y>0.&&at.y<1.){ film=shopPaper(vec2(0.),at,px/.24).rgb*.7; covered=1.; }
      // The handle stands where the leaves meet.
      float grip=seam(abs((fract(cell*.5)<.25?unit-mx:mx)-fw-.07),.034,px.x)*step(.85,m.y)*step(m.y,1.35);
      profile=mix(profile,vec3(.55),grip); solid=max(solid,grip);
    }
    vec3 shown=mix(room,film*mix(.55,.5,dusk),covered);
    // Sky and the houses opposite. No two panes hang quite the same.
    vec3 mirror=streetOpposite(eye,out3,out3+.02*vec3(chance(vec2(cell,seed*91.))-.5,chance(vec2(cell+3.,seed*57.))-.5,0.),m.y,blur);
    float facing=1.-abs(dot(eye,out3)), shine=(.09+.6*facing*facing*facing*facing)*(1.-.95*dusk);
    glow=(1.-solid)*(shown*(1.-shine)+mirror*shine);
    return mix(vec3(.012),profile,solid);
  }
  // Rolled down slats of a closed shop.
  vec3 shopShutter(vec2 m,vec2 px,vec3 paint){
    float t=fract(m.y/.078), sharp=1.-smoothstep(.012,.045,px.y);
    return paint*(.93-sharp*(.5*seam(min(t,1.-t)*.078,.012,px.y)-.12*smoothstep(.2,.8,t)))*(.9+.2*texture2D(grainMap,m*.31).r);
  }
  // The shop windows of the walls: numbers 12 to 20, 55 and 57 to 63.
  vec3 wallShop(float kind,float extra,vec2 uv,vec3 tint,out vec3 glow){
    vec2 metres; vec3 look;
    lookIn(uv,metres,look);
    bool sized=kind>50.;
    float seed=sized?floor(floor(extra*262144.+.5)/1024.)/256.+.002:extra, unit, n, vague=0.;
    vec2 m=vec2(uv.x,sized?uv.y:fract(uv.y))*metres, size=metres;
    vec3 frame=tint;
    if(sized){
      unit=size.x/max(1.,floor(size.x/1.55+.5));
      if(kind<56.){
        // Nobody says what is sold here. The glass keeps the secret.
        n=floor(fract(seed*61.3)*24.); vague=1.;
      }else n=shopSingle[int(clamp(kind-57.,0.,6.)+.5)];
    }else{
      size.x=1e3;
      unit=metres.x*(fract(seed*7.7)<.45?1.:2.);
      n=shopList[int(clamp(kind-12.,0.,8.)+.5)*4+int(fract(seed*23.7)*3.99)];
      // A pane twice as wide may end in its middle at the edge of the wall, and would cut the word.
      if(unit>metres.x*1.5)shopSilent=1.;
    }
    float f=fract(seed*29.3);
    if(!sized||dot(tint,vec3(1.))<.12)frame=f<.4?vec3(.03,.03,.032):f<.58?vec3(.42,.43,.43):f<.76?vec3(.1,.048,.026):f<.9?vec3(.62,.61,.58):vec3(.035,.075,.06);
    glow=vec3(0.);
    // Nobody closes a cafe or a restaurant by day.
    if(kind>14.5&&fract(seed*53.9)>.95&&metres.y>1.6)return shopShutter(m,fwidth(uv)*metres,vec3(.36,.37,.37));
    wallGloss=.22;
    return shopWindow(n,m,size,unit,fwidth(uv)*metres,look,seed,frame,0.,vague,glow);
  }
`

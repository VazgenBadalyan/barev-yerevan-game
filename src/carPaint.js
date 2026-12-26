// One surface for every car, bus and van. carShapes.js says what each point is made
// of, a small table says how each car stands now: how far its wheels have turned,
// how it dips, which lamps burn. Dust, lamps, rims and number plates are drawn here.
import * as T from 'three'
import { paint } from './engine.js'
import { evening } from './squareShow.js'
import { winter } from './season.js'

export const rowLength = 5
// The table: one line of five cells for each car.
//  0 turn of the wheels, steering, pitch, roll
//  1 lights, brake, left and right indicator
//  2 front axle, rear axle, wheel radius, half of the track
//  3 travel of the four springs, or for a trolleybus where its poles end (and a 9)
//  4 blur of quick wheels, dust, a number of its own, height/10 (and +1: a taxi)
export function carTable(most) {
  const table = new T.DataTexture(new Float32Array(rowLength * most * 4), rowLength, most, T.RGBAFormat, T.FloatType)
  table.needsUpdate = true
  return table
}

const armenian = '"Noto Sans Armenian", "Inter Variable", sans-serif'
// Plates begin with 00: no real car of the country has such a number.
function sheet() {
  const map = paint(512, 256, (c, w, h) => {
    c.fillStyle = '#000'
    c.fillRect(0, 0, w, h)
    const letters = ['AB', 'LO', 'SU', 'OV', 'TA', 'UL', 'DV', 'NO', 'PL', 'ZA', 'VO', 'LU', 'SA', 'BO', 'OL', 'AT']
    for (let k = 0; k < 16; k++) {
      const x = (k % 4) * 128,
        y = (k >> 2) * 28
      c.fillStyle = '#f1f1ec'
      c.fillRect(x, y, 128, 28)
      ;['#c4282b', '#23479b', '#dc9a38'].forEach((tone, j) => {
        c.fillStyle = tone
        c.fillRect(x + 4, y + 6 + j * 4, 13, 4)
      })
      c.fillStyle = '#1b1c1e'
      c.font = '700 25px "Barlow Condensed", "Inter Variable", sans-serif'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText('00 ' + letters[k] + ' ' + String((k * 373 + 127) % 1000).padStart(3, '0'), x + 72, y + 15.5, 102)
    }
    // The boards of the buses, white on black: the shader makes them amber.
    c.textBaseline = 'middle'
    ;[5, 9, 13, 14, 26, 38, 46, 62].forEach((n, k) => {
      const x = (k % 2) * 256,
        y = 116 + (k >> 1) * 26
      c.fillStyle = '#000'
      c.fillRect(x, y, 256, 26)
      c.fillStyle = '#fff'
      c.font = `700 23px "Barlow Condensed", ${armenian}`
      c.textAlign = 'left'
      c.fillText(String(n), x + 10, y + 14)
      c.font = `600 17px ${armenian}`
      c.textAlign = 'center'
      c.fillText(k % 3 === 2 ? 'ԵՐԵՎԱՆ' : 'ԿԵՆՏՐՈՆ', x + 146, y + 14, 180)
    })
    // The roof sign of a taxi, and beside it the plain yellow of its sides.
    c.fillStyle = '#ffc620'
    c.fillRect(0, 222, 160, 34)
    c.fillStyle = '#15161a'
    c.font = '800 28px "Inter Variable", sans-serif'
    c.textAlign = 'center'
    c.fillText('TAXI', 56, 241, 92)
  })
  map.anisotropy = 4
  return map
}

export function carSurface(table) {
  const material = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0 })
  material.name = 'cars'
  const ink = { value: null }
  material.onBeforeCompile = (s) => {
    ink.value ??= sheet()
    Object.assign(s.uniforms, { carTable: { value: table }, carInk: ink, carNight: evening, carWinter: winter })
    s.vertexShader =
      `attribute vec4 tint, part;
       uniform highp sampler2D carTable;
       varying vec2 carUV; varying vec3 carAt, carUp, carTone, carRay;
       flat varying vec4 carNow, carOwn; flat varying vec3 carIs;\n` +
      s.vertexShader
        .replace(
          '#include <beginnormal_vertex>',
          `#include <beginnormal_vertex>
           int carLine=int(getIndirectIndex(gl_DrawID));
           vec4 car0=texelFetch(carTable,ivec2(0,carLine),0), car2=texelFetch(carTable,ivec2(2,carLine),0),
                car3=texelFetch(carTable,ivec2(3,carLine),0);
           carNow=texelFetch(carTable,ivec2(1,carLine),0);
           carOwn=texelFetch(carTable,ivec2(4,carLine),0);
           vec3 carPos=position;
           int carWheel=int(part.z*255.+.5);
           if(carWheel>0&&carWheel<5){
             // Roll about the hub, then steer about the leg of the spring.
             vec2 hub=vec2(car2.z,carWheel<3?car2.x:car2.y);
             float c=cos(car0.x), s=sin(car0.x);
             mat2 roll=mat2(c,s,-s,c);
             carPos.yz=hub+roll*(carPos.yz-hub);
             objectNormal.yz=roll*objectNormal.yz;
             if(carWheel<3){
               c=cos(car0.y); s=sin(car0.y);
               mat2 steer=mat2(c,-s,s,c);
               vec2 leg=vec2(sign(position.x)*car2.w,hub.y);
               carPos.xz=leg+steer*(carPos.xz-leg);
               objectNormal.xz=steer*objectNormal.xz;
             }
             // For a trolleybus these cells belong to the poles.
             if(car3.z<9.)carPos.y+=car3[carWheel-1];
           }else{
             if(carWheel==9){
               // The poles of a trolleybus follow the wires.
               float k=clamp((-.5-carPos.z)/5.3,0.,1.1);
               carPos.xy+=car3.xy*k;
             }
             carPos+=vec3(-carPos.y*car0.w,carPos.x*car0.w-carPos.z*car0.z,carPos.y*car0.z);
           }
           carAt=position; carUp=normal; carUV=part.xy;
           carTone=pow(tint.rgb,vec3(2.2));
           carIs=vec3(floor(tint.a*255.+.5),floor(tint.r*255.+.5),float(carWheel));`,
        )
        .replace(
          '#include <begin_vertex>',
          `vec3 transformed=carPos;
           mat4 carPlace=modelMatrix*batchingMatrix;
           carRay=transpose(mat3(carPlace))*((carPlace*vec4(carPos,1.)).xyz-cameraPosition);`,
        )
    s.fragmentShader =
      `uniform sampler2D carInk; uniform float carNight, carWinter;
       varying vec2 carUV; varying vec3 carAt, carUp, carTone, carRay;
       flat varying vec4 carNow, carOwn; flat varying vec3 carIs;
       float carRough, carMetal, carGloss, carFilm; vec3 carGlow;
       float carDot(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
       float carCloud(vec3 p){
         vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
         return mix(mix(mix(carDot(i),carDot(i+vec3(1,0,0)),f.x),mix(carDot(i+vec3(0,1,0)),carDot(i+vec3(1,1,0)),f.x),f.y),
                    mix(mix(carDot(i+vec3(0,0,1)),carDot(i+vec3(1,0,1)),f.x),mix(carDot(i+vec3(0,1,1)),carDot(i+vec3(1,1,1)),f.x),f.y),f.z);
       }
       // What lacquer shows of a street: the shade of the car on the asphalt, the lit and
       // the shady row of houses with their windows, trees between them, sky and clouds.
       vec3 carStreet(vec3 r,float soft,vec3 toSun){
         float a=atan(r.x,r.z)*3.1830989, own=carOwn.z*9.;
         float lot=floor(a+own), side=fract(a+own), h=fract(sin(lot*12.99)*437.5), h2=fract(h*57.3);
         float top=.13+.25*h;
         float lit=.30+.95*smoothstep(-.35,.6,-dot(normalize(r.xz+vec2(1e-4)),normalize(toSun.xz+vec2(1e-4))));
         vec3 wall=mix(vec3(.36,.235,.175),vec3(.40,.345,.27),h2);
         wall=mix(wall,vec3(.085,.115,.045),step(.78,h2)*step(.2,h));
         float clear=1.-smoothstep(.03,.10,soft);
         vec2 pane=vec2(side*5.,r.y*26.);
         wall*=1.-.62*clear*step(h2,.78)*step(.32,fract(pane.x))*step(.38,fract(pane.y))*step(.05,r.y);
         wall*=lit;
         vec3 sky=mix(vec3(.86,.94,1.04),vec3(.17,.36,.78),sqrt(clamp(r.y,0.,1.)));
         vec2 c=r.xz/(r.y+.28)*1.15+own;
         float cloud=sin(c.x*2.1+1.3*sin(c.y*1.7))*sin(c.y*2.6+1.1*sin(c.x*1.3))+.45*sin(c.x*5.3+c.y*3.1);
         sky=mix(sky,vec3(1.15,1.14,1.12),.72*smoothstep(.15-soft,.75+soft,cloud)*smoothstep(.12,.4,r.y));
         vec3 road=mix(vec3(.030),vec3(.175,.168,.158),smoothstep(-.62,-.10,r.y));
         vec3 low=mix(road,wall,smoothstep(-.035-soft,.02+soft,r.y));
         return mix(low,sky,smoothstep(top-.012-soft,top+.012+soft,r.y));
       }
       // Behind the glass: seats, a driver, and daylight in the windows opposite.
       vec3 carRoom(vec3 at,vec3 ray,float high,float busy){
         vec3 d=normalize(ray);
         float belt=high*.665, back=high>1.6?-1.7:-1.25;
         vec3 wall=vec3(d.x>0.?.66:-.66,d.y>0.?high-.05:belt-.45,d.z>0.?.95:back);
         vec3 t=(wall-at)/(d+vec3(1e-4));
         float way=min(t.x,min(t.y,t.z));
         vec3 h=at+d*way;
         vec3 day=mix(vec3(.23,.20,.17),vec3(.40,.47,.55),smoothstep(.0,.25,d.y+.10));
         vec3 room=vec3(.022,.021,.02);
         if(way==t.x)room=mix(room,day,smoothstep(belt,belt+.03,h.y)*(1.-smoothstep(high-.16,high-.12,h.y))*smoothstep(.04,.07,abs(h.z+.25)));
         else if(way==t.z)room=mix(room,day,smoothstep(belt+.02,belt+.06,h.y)*(1.-smoothstep(high-.17,high-.13,h.y)));
         else if(d.y>0.)room=vec3(.05,.048,.044);
         for(int i=0;i<2;i++){
           // Two rows of seats with head rests, and who sits at the wheel.
           float plane=i==0?-.28:-1.02, s=(plane-at.z)/(abs(d.z)<1e-3?1e-3:d.z);
           if(s<0.||s>way)continue;
           vec3 p=at+d*s;
           vec2 q=vec2(abs(p.x)-.35,p.y-belt);
           vec2 b=abs(q-vec2(0.,-.12))-vec2(.14,.13), k=abs(q-vec2(0.,.17))-vec2(.07,.03);
           float seat=1.-smoothstep(.085,.105,length(max(b,0.))+min(max(b.x,b.y),0.));
           seat=max(seat,1.-smoothstep(.045,.06,length(max(k,0.))+min(max(k.x,k.y),0.)));
           seat=max(seat,(1.-smoothstep(.008,.014,abs(abs(q.x)-.05)))*step(abs(q.y-.1),.05));
           room=mix(room,vec3(.045,.042,.040)*(1.+.5*smoothstep(-.1,.2,q.y)),seat);
           if(i==0&&p.x>0.&&busy>.5){
             float man=1.-smoothstep(.095,.11,length((q-vec2(0.,.24))*vec2(1.08,.86)));
             man=max(man,1.-smoothstep(.98,1.06,length((q-vec2(0.,-.06))/vec2(.23,.19))));
             room=mix(room,vec3(.06,.045,.036),man);
           }
         }
         return room;
       }
       // The hall of a bus: windows opposite, two rows of seats with passengers, yellow
       // poles along the aisle, a pale ceiling, and the driver behind the windscreen.
       vec3 busRoom(vec3 at,vec3 ray,float own,float busy){
         vec3 d=normalize(ray)+vec3(1e-4);
         vec2 t=(vec2(d.x>0.?1.12:-1.12,d.y>0.?2.58:.55)-at.xy)/d.xy;
         float way=min(t.x,t.y);
         vec3 h=at+d*way;
         vec3 day=mix(vec3(.24,.19,.145),vec3(.50,.58,.66),smoothstep(-.03,.20,d.y+.05*sin(h.z*1.7+own*9.)));
         vec3 room=vec3(.030,.029,.028);
         if(t.x<t.y)room=mix(vec3(.10,.10,.095),day,smoothstep(1.16,1.20,h.y)*(1.-smoothstep(2.28,2.32,h.y))*smoothstep(.030,.045,abs(fract(h.z/1.45)-.5)));
         else if(d.y>0.)room=mix(vec3(.15,.145,.135),vec3(.42,.41,.38),1.-smoothstep(.07,.10,abs(abs(h.x)-.52)));
         room=mix(room,vec3(.05),smoothstep(4.,11.,way));
         for(int i=0;i<3;i++){
           float x=i==1?.24*sign(at.x):(i==0?-.74:.74)*sign(at.x), s=(x-at.x)/d.x;
           if(s<0.||s>way)continue;
           vec3 p=at+d*s;
           if(i==1){
             float pole=1.-smoothstep(.012,.022,abs(fract(p.z/1.56+own)-.5)*1.56);
             pole=max(pole,1.-smoothstep(.012,.022,abs(p.y-2.12)));
             room=mix(room,vec3(.40,.27,.025),pole*step(.6,p.y)*(1.-smoothstep(3.,7.,s)));
             continue;
           }
           float line=p.z*1.28+own+(i==0?.37:0.), row=floor(line), u=(fract(line)-.5)*.78;
           float who=fract(sin(row*7.13+own*41.+float(i))*91.7), sits=step(.52,who);
           float y=p.y-1.02;
           // The back of the seat leans a little; then a head, shoulders and chest before it.
           vec2 q=abs(vec2(u+.20+.12*y,y-.18))-vec2(.012,.32);
           float seat=1.-smoothstep(.030,.045,length(max(q,0.)));
           seat=max(seat,(1.-smoothstep(.20,.22,abs(u-.02)))*(1.-smoothstep(.05,.07,abs(y+.10))));
           room=mix(room,vec3(.030,.040,.075),seat);
           float tall=.62+.10*fract(who*37.);
           vec2 f=vec2(u+.06,(y-tall)*.82);
           float man=1.-smoothstep(.084,.098,length(f));
           vec3 skin=mix(vec3(.17,.105,.075),mix(vec3(.018,.014,.012),vec3(.12,.115,.11),step(.8,fract(who*71.))),smoothstep(-.005,.012,f.y*.9-f.x*.8-.012));
           room=mix(room,skin,man*sits);
           vec2 b=abs(vec2(u+.05,y-tall+.40))-vec2(.05,.17);
           float body=1.-smoothstep(.075,.095,length(max(b,0.)));
           room=mix(room,mix(vec3(.030,.032,.040),mix(vec3(.13,.05,.045),vec3(.11,.12,.13),fract(who*17.)),step(.72,fract(who*53.))),body*sits);
         }
         if(busy>.5){
           float s=(at.z-1.15-at.z)/d.z;
           if(s>0.&&s<way){
             vec2 q=at.xy+d.xy*s-vec2(.62,1.72);
             float man=1.-smoothstep(.098,.112,length(q*vec2(1.08,.86)));
             room=mix(room,vec3(.10,.065,.05),man);
             room=mix(room,vec3(.10,.12,.16),1.-smoothstep(.96,1.04,length((q-vec2(0.,-.36))/vec2(.24,.26))));
           }
         }
         return room;
       }
       // Rims, from the middle (0) to the edge of the metal (1).
       vec4 carRim(vec2 p,int style,float blur){
         float r=length(p)/.655, a=atan(p.y,p.x)/6.2831853;
         float light=.30, gap=0.;
         if(style==0){ gap=smoothstep(.62,.66,r)*(1.-smoothstep(.84,.88,r))*step(.32,abs(fract(a*9.)-.5)*2.); light=.27+.07*smoothstep(.3,.6,r); }
         else if(style==1){ float k=abs(fract(a*5.)-.5)*2.; gap=smoothstep(.30,.36,r)*(1.-smoothstep(.86,.90,r))*smoothstep(.50,.60,1.-k); light=.33; }
         else if(style==2){ vec2 q=vec2((fract(a*7.)-.5)*r*.9,r-.66); gap=1.-smoothstep(.10,.13,length(q)); light=.25; }
         else if(style==3){ float k=abs(fract(a*10.)-.5)*2.; gap=smoothstep(.24,.3,r)*(1.-smoothstep(.88,.92,r))*smoothstep(.42,.6,1.-k); light=.36; }
         else if(style==4){ vec2 q=vec2((fract(a*10.)-.5)*r*.63,r-.74); gap=1.-smoothstep(.055,.075,length(q)); light=mix(.10,.24,1.-smoothstep(.30,.34,r)); }
         else { vec2 q=vec2((fract(a*10.)-.5)*r*.6,r-.44); light=.30-.16*(1.-smoothstep(.04,.06,length(q))); gap=(1.-smoothstep(.27,.30,r))*.55; }
         gap=mix(gap,.30*smoothstep(.2,.4,r)*(1.-smoothstep(.85,.95,r)),blur);
         return vec4(vec3(light)*mix(1.,.07,gap)*(.86+.14*smoothstep(.9,.97,r)),1.-gap);
       }\n` +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `{
            int kind=int(carIs.x+.5);
            float away=length(vViewPosition);
            vec3 tone=carTone;
            carRough=.62; carMetal=0.; carGloss=0.; carGlow=vec3(0.);
            float own=carOwn.z, up=carUp.y;
            // Plates, boards and signs lie side by side in one picture.
            vec2 cell=vec2(0.);
            float pick=floor(own*63.);
            if(kind==8)cell=(vec2(mod(pick,4.),mod(floor(pick/4.),4.))*vec2(128.,28.)+carUV*vec2(128.,28.)*vec2(1.,-1.)+vec2(0.,28.))/vec2(512.,256.);
            else if(kind==12)cell=(vec2(mod(pick,2.)*256.,116.+mod(floor(pick/2.),4.)*26.+26.)+carUV*vec2(256.,-26.))/vec2(512.,256.);
            else if(kind==10)cell=(vec2(2.,254.)+carUV*vec2(108.,-30.))/vec2(512.,256.);
            vec3 ink=texture2D(carInk,vec2(cell.x,1.-cell.y)).rgb;
            // Dust lies low, behind the wheels and on what looks up.
            float cloud=.5, grain=.5;
            if(away<46.){ cloud=carCloud(carAt*vec3(2.1,2.9,1.6)+own*37.); grain=carCloud(carAt*13.+own*11.); }
            float low=1.-smoothstep(.16,1.05,carAt.y);
            carFilm=carOwn.y*clamp(low*low*.80+low*.10+.07+.13*max(0.,up)+(.16+.3*low)*(cloud-.5)+.10*(grain-.5),0.,1.);
            if(kind==1){
              tone*=vColor;
              carGloss=1.; carRough=.30;
              // Fine metal in the paint: bright where one looks straight at it, deep where it
              // turns away. White and the old plain colours have none.
              float metal=(1.-smoothstep(.45,.62,dot(vColor,vec3(.3,.6,.1))))*step(.12,fract(own*7.3));
              float facing=clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.);
              tone*=mix(1.,.62+.62*facing,metal);
              if(away<5.)tone*=1.+metal*.14*(1.-away/5.)*(carDot(floor(carAt*420.))-.5);
              if(carOwn.w>1.&&abs(up)<.5&&abs(carUp.x)>.6&&carAt.y>.715&&carAt.y<.835&&abs(carAt.z)<1.35){
                // Two rows of checks along the doors of a taxi.
                vec2 q=floor(vec2(carAt.z,carAt.y-.715)/.06);
                tone=mix(vec3(.012),vec3(.86,.50,.02),mod(q.x+q.y,2.));
              }
            }else if(kind==2){
              carGloss=1.7; carRough=.10; carFilm*=.35;
              float high=fract(carOwn.w)*10.;
              tone*=.8;
              // A minibus has the hall of a bus, only smaller.
              if(away<42.&&high>2.2&&high<2.3&&carAt.y>1.)carGlow=busRoom(carAt*vec3(1.2,1.12,1.),carRay*vec3(1.2,1.12,1.),own,step(.3,carUp.z))*mix(.42,.02,carNight)*(1.-smoothstep(30.,42.,away))*(1.-carFilm);
              else if(away<42.&&high<2.2&&carAt.y>high*.62)carGlow=carRoom(carAt,carRay,high,carNow.x)*mix(.46,.02,carNight)*(1.-smoothstep(30.,42.,away))*(1.-carFilm);
              else if(away<42.&&high>2.4&&carAt.y>.9&&carAt.z>2.&&carUp.z>.3)carGlow=busRoom(carAt,carRay,own,1.)*mix(.40,.02,carNight)*(1.-smoothstep(30.,42.,away));
            }
            else if(kind==3){
              // Chrome shows more of the street than of itself.
              float bright=smoothstep(.25,.6,tone.g);
              carGloss=mix(1.,3.2,bright); carRough=mix(.30,.22,bright); carMetal=.55*bright;
              if(carIs.z>.5){ carGloss=1.1; carRough=.34; carMetal=.22; carFilm=carOwn.y*(.14+.28*cloud); tone*=.98; }
            }
            else if(kind==14){
              carGloss=1.5; carRough=.08; carFilm*=.4;
              carGlow=vec3(3.1,2.95,2.5)*carNow.x*carNight+tone*.12;
            }
            else if(kind==0&&carIs.z>.5&&carIs.z<4.5){ carRough=.88; carFilm=carOwn.y*(.14+.28*cloud); }
            else if(kind==4){
              // Clear glass, and a hand's breadth behind it two bowls of chrome with a bulb.
              vec3 d=normalize(carRay);
              vec2 in_=carUV+vec2(d.x*(carUp.z>.3?1.:0.)-d.z*carUp.x,d.y)*vec2(.18,.34)*(carUV.x==0.&&carUV.y==.5?0.:1.);
              vec2 bowl=vec2(fract(in_.x*2.),in_.y)-.5;
              float r=length(bowl*vec2(1.05,.95)), turn=atan(bowl.y,bowl.x);
              if(carUV.y==.5&&carUV.x<=.5){ r=(.5-carUV.x)*.92; turn=atan(carAt.y*40.,carAt.x*40.); }
              float ring=abs(fract(r*7.)-.5)*2., ray=abs(fract(turn*2.86)-.5)*2.;
              tone=mix(vec3(.70,.73,.77),vec3(.30,.32,.35),ring*.6+.3*ray)*(1.-.55*smoothstep(.30,.50,r));
              tone=mix(tone,vec3(.05,.052,.056),smoothstep(.44,.50,r));
              float bulb=1.-smoothstep(.07,.12,r);
              tone=mix(tone,vec3(.95,.97,1.),bulb);
              carGloss=1.6; carRough=.10; carFilm*=.4;
              carGlow=vec3(3.1,2.95,2.5)*carNow.x*carNight*(.35+.65*(1.-smoothstep(.1,.45,r)))+vec3(.10)*bulb;
            }else if(kind==5){
              // Red glass with prisms, darker towards its frame. Behind it two bowls
              // of chrome with a bulb each, so the light of the brake has a middle.
              float ribs=abs(fract(carAt.y*30.)-.5)*2., prism=abs(fract((carAt.x+carAt.z)*22.)-.5)*2.;
              float facing=clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.), heart=.35+.5*ribs*prism, rim=1.;
              tone*=(.34+.24*ribs+.22*prism)*(.8+.5*facing);
              if(carUV.x+carUV.y>.002&&carIs.y>155.){
                // The modelled cars: a strip of light in dark glass, a thin one below it.
                vec3 d=normalize(carRay);
                float v=carUV.y+d.y*.12, ends=smoothstep(.05,.09,carUV.x)*(1.-smoothstep(.90,.95,carUV.x));
                float strip=(1.-smoothstep(.055,.085,abs(v-.66)))*ends, thin=(1.-smoothstep(.02,.035,abs(v-.30)))*ends;
                vec2 e=min(carUV,1.-carUV);
                rim=smoothstep(0.,.06,min(e.x,e.y));
                tone*=mix(.35,.85,rim)*(.75+.5*smoothstep(.2,.9,carUV.y));
                tone=mix(tone,vec3(.62,.12,.10),strip*.8+thin*.35);
                heart=.10+2.1*strip+.9*thin; rim=1.;
              }else if(carUV.x+carUV.y>.002){
                vec3 d=normalize(carRay);
                vec2 deep=carUV+vec2(d.x-d.z*carUp.x,d.y)*vec2(.16,.22), bowl=vec2(fract(deep.y*2.)-.5,deep.x*1.15-.55);
                float r=length(bowl), ring=abs(fract(r*6.5)-.5)*2.;
                vec2 e=min(carUV,1.-carUV);
                rim=smoothstep(0.,.07,min(e.x,e.y));
                tone*=(1.35-.75*smoothstep(.22,.5,r))*(.72+.5*ring)*mix(.30,1.,rim)*(1.-.6*(1.-smoothstep(.02,.05,abs(deep.y-.5))));
                tone+=vec3(.20,.020,.018)*(1.-smoothstep(.05,.11,r));
                heart=.16+1.5*exp(-r*r*17.)+.22*ring*(1.-smoothstep(.3,.5,r));
              }
              carGloss=1.4; carRough=.12; carFilm*=.55;
              carGlow=vec3(1.,.035+.10*max(0.,heart-1.),.016)*(carNow.x*carNight*.62+carNow.y*(.6+1.*carNight))*heart*rim;
            }else if(kind==6){
              tone*=.42+.40*abs(fract(carAt.y*34.)-.5)*2.+.34*abs(fract((carAt.x+carAt.z)*26.)-.5)*2.;
              carGloss=1.; carRough=.25; carFilm*=.7;
              carGlow=vec3(1.7,.55,.03)*(carAt.x>0.?carNow.z:carNow.w)*(1.+.5*carNight);
            }else if(kind==7){ tone*=.40+.34*abs(fract(carAt.y*34.)-.5)*2.+.24*abs(fract((carAt.x+carAt.z)*26.)-.5)*2.; carGloss=1.; carRough=.25; }
            else if(kind==8){ tone=ink; carRough=.45; carFilm*=.55; }
            else if(kind==9){
              vec2 p=(carUV-.5)*2.;
              float r=length(p);
              if(r<.655){
                vec4 rim=carRim(p,int(carIs.y+.5),carOwn.x);
                tone=rim.rgb; carGloss=.55*rim.a; carRough=.36; carMetal=.35*rim.a;
                carFilm=carOwn.y*(.34+.35*cloud);
              }else{
                tone=vec3(.022)*(1.+.5*smoothstep(.03,.0,abs(r-.86)));
                carRough=.85; carFilm=carOwn.y*(.16+.3*cloud);
              }
            }else if(kind==10){ tone=carUV.x+carUV.y>0.?ink:vec3(.86,.52,.03); carRough=.4; carGlow=tone*carNow.x*carNight*1.1; carFilm=0.; }
            else if(kind==11){
              carGloss=1.35; carRough=.18; carFilm*=.5;
              // Light inside, and heads against it.
              float line=carAt.z*1.28+own, seat=abs(fract(line)-.5)*.78, high=carUV.y*1.2;
              float head=step(.45,fract(floor(line)*.618+own*3.)), tall=.30+.09*fract(floor(line)*.37);
              float who=1.-smoothstep(.085,.10,length(vec2(seat,(high-tall)*.85)));
              who=max(who,(1.-smoothstep(.17,.20,seat))*(1.-smoothstep(tall-.16,tall-.10,high)))*head;
              // The tubes at the ceiling, darker towards the seats.
              vec3 room=vec3(.90,.82,.66)*(.16+.30*carUV.y+.55*smoothstep(.80,.86,carUV.y)*(1.-smoothstep(.93,.97,carUV.y)))*(1.-.88*who);
              carGlow=room*carNow.x*carNight*.9;
              float inside=1.-smoothstep(34.,48.,away);
              tone+=vec3(.05,.055,.055)*smoothstep(.35,.8,carUV.y)*(1.-who)*(1.-inside);
              if(inside>0.&&carNight<1.)carGlow+=busRoom(carAt,carRay,own,0.)*.44*(1.-carNight)*inside*(1.-carFilm);
            }else if(kind==12){ tone=vec3(.006); carGlow=vec3(1.25,.50,.05)*smoothstep(.35,.8,ink.r)*(.75+.35*carNight); carGloss=.7; carRough=.2; carFilm=0.; }
            tone=mix(tone,vec3(.225,.190,.152),clamp(carFilm,0.,.9)*.8);
            // Less light comes under the doors.
            if(carIs.z<.5)tone*=mix(.55,1.,smoothstep(.12,.62,carAt.y));
            float snow=carWinter*smoothstep(.55,.85,up)*mix(.94,.42,carNow.x)*(kind==9||carIs.z>.5?0.:1.)*smoothstep(.5,.9,carAt.y);
            // Who drives has wiped his windows.
            if(kind==2)snow*=1.-.95*carNow.x;
            tone=mix(tone,vec3(.74,.80,.88),snow);
            carGloss*=1.-snow;
            carRough=mix(carRough,.8,min(1.,carFilm*1.25+snow));
            diffuseColor.rgb=tone;
          }`,
        )
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=carRough;')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=carMetal;')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=carGlow;')
        .replace(
          '#include <opaque_fragment>',
          `if(carGloss>.01){
            // Lacquer shows the sun as a small spot, the sky from above, and the street
            // the more the flatter one looks at it.
            vec3 eye=normalize(vViewPosition);
            float edge=1.-clamp(dot(eye,normal),0.,1.), edge2=edge*edge;
            vec3 back=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
            vec3 toSun=vec3(.4,.8,.3);
            #if NUM_DIR_LIGHTS>0
              toSun=inverseTransformDirection(directionalLights[0].direction,viewMatrix);
            #endif
            float clean=max(0.,1.-carFilm*1.35);
            float share=min(.92,carGloss*(.055+.72*edge2*edge*mix(.55,1.,edge))*clean);
            outgoingLight=outgoingLight*(1.-share*.85)+carStreet(back,.012+.4*carFilm+.05*carRough,toSun)*share*mix(1.25,.10,carNight);
          }
          #include <opaque_fragment>`,
        )
  }
  material.customProgramCacheKey = () => 'cars'
  return material
}

// The soft dark place under a car, one picture for all.
export function carShade() {
  const map = paint(64, 128, (c, w, h) => {
    const data = c.createImageData(w, h)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const dx = Math.max(0, Math.abs((x + 0.5) / w - 0.5) - 0.30) / 0.20,
          dy = Math.max(0, Math.abs((y + 0.5) / h - 0.5) - 0.40) / 0.10
        const k = Math.max(0, 1 - Math.hypot(dx, dy))
        data.data.set([10, 8, 7, 235 * k ** 1.7 * (2.7 - 1.7 * k)], (y * w + x) * 4)
      }
    c.putImageData(data, 0, 0)
  })
  return new T.MeshBasicMaterial({ map, transparent: true, opacity: 0.66, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
}

// Two cones of light that melt into one, brightest a car's length ahead.
export function carBeam() {
  const map = paint(64, 128, (c, w, h) => {
    const data = c.createImageData(w, h)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        // v runs from the car (0) to the far end (1).
        const v = (y + 0.5) / h,
          u = ((x + 0.5) / w - 0.5) * 5.2
        const wide = 0.42 + 1.15 * v
        const cone = Math.exp(-(((u - 0.62) / wide) ** 2)) + Math.exp(-(((u + 0.62) / wide) ** 2))
        const k = Math.min(1, cone * Math.min(1, v * 9) * (1 - v) ** 1.5 * 0.9) * Math.max(0, 1 - (Math.abs(u) / 2.6) ** 4)
        data.data.set([255 * k, 240 * k, 208 * k, 255], (y * w + x) * 4)
      }
    c.putImageData(data, 0, 0)
  })
  return new T.MeshBasicMaterial({ map, transparent: true, blending: T.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })
}

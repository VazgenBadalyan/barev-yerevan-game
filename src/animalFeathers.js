// Feathers of the birds, for the shader of animalPaint.js. tools/animals/birds.mjs tells for
// every point which kind of bird it is and on which part of it lies ("along"), and where on
// this part ("zone"); the pattern itself is drawn here for every pixel, so that it is sharp
// from near and calm from far.
//   body    zone x, y, z, w: borders and shares as each kind needs them, see birds.mjs
//   fold    the closed wing: x from the shoulder to the tip, y from the back to the lower edge
//   flight  the long feathers of the open wing: x from the body to the tip, y along a feather;
//           under: the same from below
//   covert  the small feathers above them: x from the body to the hand, y from the front edge
//           to the back; lining: the same from below
//   tail    x across, y along; vent: from below
// The look of one bird: base, dark, white, patch (the beak), eye (also the legs of some);
// saddle = strength of the wing marks, mask = how dark the head is, whites = white feathers
// here and there, patches = gloss, stripes = chequers or streaks, dirt = worn and dusty.
export const kinds = { pigeon: 1, sparrow: 2, crow: 3, blackbird: 4, magpie: 5, dove: 6, swift: 7 }
export const regions = { body: 0, fold: 1, flight: 2, under: 3, covert: 4, lining: 5, tail: 6, vent: 7 }

export const featherGLSL = /* glsl */ `
  float featherPx;
  // One thing is seen as long as it is wider than about two and a half pixels.
  float seen(float size){ return 1.-smoothstep(.22,.45,featherPx/size); }
  float band(float a,float b,float soft,float v){ return smoothstep(a-soft,a+soft,v)*(1.-smoothstep(b-soft,b+soft,v)); }
  // Fine barbs: a cloud smeared along the feathers.
  float barbs(vec3 at,vec3 flow,float fine,float own){
    vec3 way=flow*(.9/fine);
    float sum=beastCloud((at-way)*fine+own)+beastCloud(at*fine+own)+beastCloud((at+way)*fine+own);
    return clamp(.5+(sum/3.-.5)*2.,0.,1.);
  }
  // Feathers lying over each other like tiles; p counts them, x towards the tail. Gives
  // x: how far a place lies from the tip of its feather, y: across it (-.5 to .5),
  // z: a chance number of this feather, w: how far behind the edge of the one before.
  vec4 tiles(vec2 p,float bow){
    float row=floor(p.x), v=fract(p.y+.5*mod(row,2.))-.5, d=p.x-row, tip=1.-bow*4.*v*v;
    float next=mod(row+1.,2.), v2=fract(p.y+.5*next)-.5;
    if(d>tip){
      float cell=floor(p.y+.5*next);
      return vec4(2.-bow*4.*v2*v2-d,v2,fract(sin((row+1.)*12.7+cell*78.2)*43758.5),d-tip);
    }
    float v1=v2, before=-bow*4.*v1*v1;
    return vec4(tip-d,v,fract(sin(row*12.7+floor(p.y+.5*mod(row,2.))*78.2)*43758.5),min(d-before,1.));
  }
  // The same for the long feathers of the open wing or the tail, "many" of them.
  vec2 vanes(float x,float many,out float sure){
    float p=x*many, f=fract(p);
    sure=1.-smoothstep(.12,.34,fwidth(p));
    return vec2(f,floor(p));
  }
  // Green and violet that wander as one walks around the bird.
  vec3 shimmer(vec3 green,vec3 violet,float facing,float where){
    return mix(violet,green,smoothstep(.2,.8,facing+where));
  }

  vec3 featherTone(vec3 at,vec3 flow,vec4 zone,float along,float away,float facing,out float height){
    int code=int(along*255.+.5), kind=code/16, part=code-kind*16;
    float own=beast5.x*61.;
    featherPx=length(fwidth(at));
    height=0.;
    float fine=seen(.0032), broad=seen(.012);
    float barb=fine>0.?mix(.5,barbs(at,flow,310.,own),fine):.5;
    float cloud=beastCloud(at*90.+own), big=beastCloud(at*26.+own);
    float rag=(cloud-.5)*seen(.011)+(barb-.5)*.4;
    vec3 base=beast0.rgb, dark=beast1.rgb, white=beast2.rgb, tone=base;
    float edge=0., gap=0., sure=0., hash=.5;

    // ---- how the feathers lie
    vec4 tile=vec4(1.,0.,.5,1.);
    bool wing=part==1||part==4||part==5, longOnes=part==2||part==3||part==6||part==7;
    float rear=0.;
    if(part==1){
      // Small feathers in front, long ones behind them that run to the tip.
      rear=smoothstep(-.01,.01,zone.x-(.53-.05*zone.y));
      vec2 p=rear>.5?vec2(zone.x*4.6+.35*zone.y,zone.y*6.5):vec2(zone.x*15.+1.1*zone.y,zone.y*(6.+3.*zone.x));
      tile=tiles(p,rear>.5?.55:.42);
      vec2 w=fwidth(p); sure=1.-smoothstep(.16,.42,max(w.x,w.y));
    }else if(wing){
      vec2 p=vec2(zone.y*4.2,zone.x*17.);
      tile=tiles(p,.4);
      vec2 w=fwidth(p); sure=(1.-smoothstep(.16,.42,max(w.x,w.y)))*(part==5?.6:1.);
    }
    if(wing){
      edge=1.-smoothstep(.04,.16,tile.x);
      gap=1.-smoothstep(.0,.22,tile.w);
      hash=tile.z;
    }
    float quill=0.;
    if(longOnes){
      float many=part>5?12.:20.;
      vec2 q=vanes(zone.x,many,sure);
      float side=part>5?(zone.x<.5?q.x:1.-q.x):q.x;
      edge=1.-smoothstep(.0,.16,side);
      gap=smoothstep(.80,1.,side);
      quill=1.-smoothstep(.0,.05+fwidth(zone.x*many),abs(side-.34));
      hash=fract(sin(q.y*37.1+own)*437.5);
    }

    // ---- the colours of each kind
    float gloss=0.; vec3 shine=vec3(0.);
    if(kind==${kinds.pigeon}){
      vec3 bar=mix(base,dark,beast0.w);
      if(part==0){
        float head=smoothstep(.3,.72,zone.x+rag*.12);
        tone=mix(tone,mix(base,dark,.5),head*beast1.w);
        tone=mix(tone,mix(tone,dark,.22),smoothstep(.55,1.,zone.w)*(1.-head)*.5*beast1.w);
        tone=mix(tone,white,smoothstep(.42,.6,zone.y+rag*.15)*.85);
        gloss=zone.z*beast3.w;
        shine=shimmer(vec3(.030,.085,.066),vec3(.085,.046,.088),facing,(zone.x-.42)*2.6+(cloud-.5)*.5);
      }else if(part==1){
        // Two bars, each made of the ends of a row of feathers.
        float step1=(tile.z-.5)*.02*sure+rag*.012;
        float w1=band(.54,.655,.006,zone.x+step1+.05*(zone.y-.3))*(1.-smoothstep(.70,.76,zone.y+rag*.1));
        float w2=band(.425,.50,.008,zone.x+step1-.10*(zone.y-.8))*smoothstep(.44,.56,zone.y+rag*.1);
        tone=mix(tone,bar,max(w1,w2));
        // Long feathers get darker towards the tip.
        tone=mix(tone,mix(base,dark,.62*beast0.w),smoothstep(.62,.95,zone.x)*(.55+.45*smoothstep(.2,.7,zone.y)));
        if(beast4.x>0.&&rear<.5){
          float spot=smoothstep(.10,.16,abs(tile.y)-.04)*(1.-smoothstep(.62,.80,tile.x))*step(tile.z,.25+beast4.x);
          tone=mix(tone,bar,mix(.42*beast4.x,spot,sure)*beast4.x*smoothstep(.03,.12,zone.x));
        }
      }else if(part==2||part==3){
        float trail=smoothstep(.74+.13*zone.x,.80+.13*zone.x,zone.y+rag*.03);
        if(part==2){
          tone=mix(tone,mix(base,dark,.45*beast0.w),smoothstep(.45,.95,zone.x)*.8);
          tone=mix(tone,bar,trail*(.95-.25*zone.x));
        }else{
          tone=mix(base,white,.72);
          tone=mix(tone,mix(base,dark,.5*beast0.w),trail*.75);
        }
      }else if(part==4){
        tone=mix(tone,bar,band(.70,.93,.03,zone.y+rag*.04)*(1.-smoothstep(.40,.56,zone.x+rag*.06)));
        if(beast4.x>0.)tone=mix(tone,bar,mix(.42,smoothstep(.12,.18,abs(tile.y))*step(tile.z,.25+beast4.x),sure)*beast4.x*.9);
      }else if(part==5)tone=mix(base,white,.86);
      else{
        tone=mix(base,dark,.16*beast0.w);
        float last=smoothstep(.72,.77,zone.y+rag*.03);
        tone=mix(tone,bar,last*.92);
        if(part==7)tone=mix(tone,white,.2*(1.-last));
        // The outer web of the outer feather is pale.
        tone=mix(tone,white,.55*(1.-last)*(smoothstep(.95,.985,zone.x)+1.-smoothstep(.015,.05,zone.x)));
      }
      // Pied birds: white feathers here and there, each bird in its own way.
      if(beast2.w>0.){
        float where=beastCloud(at*vec3(19.,17.,14.)+own*3.)+rag*.10+(part>=2?.0:.0);
        float to=smoothstep(-.03,.03,where-(1.-beast2.w));
        tone=mix(tone,white,to*.94); gloss*=1.-to;
      }
    }

    else if(kind==${kinds.crow}){
      // Hooded crow: grey, with a black hood and black wings; a rook is black all over.
      float black=1.;
      if(part==0)black=smoothstep(.42,.58,zone.x+rag*.2+(big-.5)*.04);
      if(part==5)black=.25+.6*smoothstep(.35,.95,zone.x)+.3*smoothstep(.6,1.,zone.y);
      tone=mix(base,dark,clamp(black,0.,1.));
      if(part==0)tone=mix(tone,tone*.84,smoothstep(.7,1.,zone.w)*(1.-black));
      // Worn primaries and the lower side are browner and paler than the coverts.
      if(part==3)tone=mix(dark,vec3(.075,.062,.052),.62);
      if(part==2||(part==1&&zone.x>.6))tone=mix(tone,tone*1.25+vec3(.004,.0025,.001),.6);
      gloss=black*beast3.w*(part==3||part==5?.2:part==0?.6:1.);
      if(part==0){ float face=smoothstep(.40,.60,zone.y+rag*.3); tone=mix(tone,beast3.rgb*(.86+.2*cloud),face); gloss*=1.-face; }
      shine=shimmer(vec3(.013,.024,.036),vec3(.020,.017,.031),facing,(cloud-.5)*.5+(hash-.5)*.5*sure)*1.2;
    }
    else if(kind==${kinds.blackbird}){
      if(part==0){
        // The female: a pale throat and a mottled breast. The male has the same colour for all.
        float t=beastMark.y*13., under=smoothstep(.42,.62,zone.w+rag*.1);
        float fleck=smoothstep(.25,.75,mix(.5,beastCloud(at*vec3(360.,190.,360.)+own),seen(.0035)));
        tone=mix(tone,mix(white,base,.25+fleck*.5),under*smoothstep(1.5,4.,t)*.85);
        tone=mix(tone,white*1.25,smoothstep(.72,.9,zone.w)*smoothstep(7.,8.5,t)*.7);
      }
      if(wing)tone=mix(base,dark,.5);
      if(part==2||(part==1&&zone.x>.62))tone=mix(dark,white,.35)*1.15;
      if(part==3||part==5)tone=mix(dark,white,.55)*1.3+vec3(.020,.015,.012);
      if(part>5)tone=dark;
      gloss=beast3.w*.5; shine=vec3(.016,.018,.024);
    }
    else if(kind==${kinds.sparrow}){
      vec3 brown=beast3.rgb, umber=mix(dark,brown,.30), buff=mix(brown,white,.55);
      float male=beast0.w;
      if(part==0){
        float t=beastMark.y*12.+rag*.5, a=zone.w+rag*.05, head=smoothstep(6.6,7.4,t+a*1.2);
        float stripe=abs(fract(at.x*215.+(cloud-.5)*.7)-.5)*2., broken=smoothstep(.34,.6,beastCloud(vec3(at.x*215.,at.y*95.,at.z*95.)+own));
        float streak=mix(.32,smoothstep(.42,.68,stripe)*broken,seen(.0044));
        vec3 back=mix(mix(brown,buff,.3),dark,streak*.88*smoothstep(1.8,3.,t));
        back=mix(mix(base,brown,.35),back,smoothstep(1.6,2.8,t));
        tone=mix(tone,back,(1.-smoothstep(.34,.44,a))*(1.-head));
        tone=mix(tone,white,smoothstep(.75,1.,a)*(1.-head)*.3);
        // The head: grey crown, chestnut from the eye to the nape, white cheek, black bib.
        vec3 crown=mix(mix(brown,base,.45),mix(base,dark,.42),male), side=mix(mix(brown,base,.35),brown*.8,male), cheek=mix(mix(base,brown,.18),white,male);
        vec3 face=mix(crown,side,smoothstep(.17,.23,a)*(1.-smoothstep(10.1,10.8,t)*male));
        face=mix(face,white*.92,band(.27,.36,.02,a)*smoothstep(7.8,8.4,t)*(1.-smoothstep(10.6,11.2,t))*(1.-male));
        face=mix(face,cheek,smoothstep(.41,.46,a));
        face=mix(face,mix(umber,dark,male),band(.375,.435,.012,a)*smoothstep(8.,9.4,t)*mix(.7,1.,male));
        tone=mix(tone,face,head);
        float bib=smoothstep(.71,.76,a+.03*smoothstep(9.,11.,t))*smoothstep(7.2,8.2,t)+smoothstep(.72,.80,a)*band(5.9,8.,.4,t);
        bib=max(bib,smoothstep(10.7,11.2,t)*smoothstep(.34,.42,a));
        tone=mix(tone,dark,clamp(bib,0.,1.)*male);
      }else if(part==1||part==4){
        // Dark feathers with rusty and buff edges, and one white bar.
        float x=part==1?zone.x:zone.y*.62, heart=(1.-smoothstep(.16,.30,abs(tile.y)))*smoothstep(.10,.24,tile.x);
        tone=mix(brown*mix(1.08,.8,smoothstep(.3,.5,x)),umber*.8,mix(.5,heart,sure)*smoothstep(.16,.30,x));
        tone=mix(tone,mix(buff,brown,.35),edge*sure*.6*smoothstep(.3,.4,x));
        tone=mix(tone,white,band(.225,.275,.014,x+rag*.05+(tile.z-.5)*.02*sure)*smoothstep(.30,.46,part==1?zone.y+rag*.2:1.)*mix(.4,.9,male));
        if(part==1)tone=mix(tone,dark*1.6,smoothstep(.62,.85,zone.x)*.6);
      }else if(part==2||part==6)tone=mix(mix(mix(dark,base,.18),brown,.14),buff*.85,edge*sure*.5);
      else tone=mix(base,umber,part==5?.15:.42);
    }
    else if(kind==${kinds.dove}){
      vec3 blue=beast3.rgb, pink=vec3(.41,.265,.24);
      if(part==0){
        float t=beastMark.y*14., a=zone.w+rag*.06;
        tone=mix(tone,blue*.85,(1.-smoothstep(1.8,3.,t))*(1.-smoothstep(.3,.5,a)));
        tone=mix(tone,pink,smoothstep(4.4,6.4,t+a*2.4-1.)*.92);
        tone=mix(tone,white,smoothstep(.42,.62,a)*(1.-smoothstep(3.,5.4,t)));
        // A band of dark freckles low on the throat.
        vec2 cell=vec2(t*2.9+(cloud-.5)*.5,zone.w*24.); cell.y+=.5*mod(floor(cell.x),2.);
        vec2 q=fract(cell)-.5; float keep=step(.16,fract(sin(dot(floor(cell),vec2(12.7,78.2)))*43758.5));
        float dots=(1.-smoothstep(.20,.42,length(q*vec2(.85,1.15))))*keep;
        dots=mix(.26,dots,1.-smoothstep(.2,.5,max(fwidth(cell.x),fwidth(zone.w*24.))));
        float collar=band(5.5,7.5,.3,t)*smoothstep(.36,.50,zone.w);
        tone=mix(tone,mix(pink*vec3(1.12,1.,.88),dark*.5,dots),collar*.9);
      }else if(part==1){
        tone=mix(base,base*.8,(hash-.5)*sure);
        tone=mix(tone,blue,smoothstep(.62,.74,zone.y+rag*.06)*(1.-smoothstep(.60,.72,zone.x)));
        tone=mix(tone,dark,smoothstep(.62,.80,zone.x)*smoothstep(.12,.4,zone.y)*.85);
      }else if(part==4)tone=mix(base*vec3(1.08,.90,.80),blue*.85,smoothstep(.34,.5,zone.x*.75+zone.y*.4+rag*.05));
      else if(part==2)tone=mix(blue*.55,dark*.8,smoothstep(.4,.62,zone.x));
      else if(part==3||part==5)tone=mix(blue*.6,dark,part==3?.55:.15);
      else{
        float out1=abs(zone.x-.5)*2.;
        tone=mix(base,dark,part==7?.7:.35);
        tone=mix(tone,mix(dark,vec3(.78,.76,.72),smoothstep(.55,.62,zone.y+rag*.03)),smoothstep(.36,.42,out1));
      }
    }
    else if(kind==${kinds.magpie}){
      float light=0.; vec3 cold=vec3(.030,.085,.17), green=vec3(.022,.075,.062), violet=vec3(.060,.030,.085);
      tone=base; gloss=beast3.w;
      if(part==0){
        float t=beastMark.y*13.+rag*.7, a=zone.w+rag*.05;
        light=smoothstep(.42,.47,a)*band(2.35,5.15-.5*smoothstep(.8,1.,a),.18,t);
        shine=cold*.10;
      }else if(part==1){
        // White shoulder feathers, blue wing, a white line below.
        light=band(.02,.40,.02,zone.x+rag*.02)*(1.-smoothstep(.30,.36,zone.y+.35*zone.x+rag*.05));
        light=max(light,band(.52,.80,.02,zone.x)*smoothstep(.83,.87,zone.y));
        shine=mix(cold*.62,green,smoothstep(.55,.9,zone.x)*.6);
      }else if(part==2||part==3){
        float hand=smoothstep(.44,.47,zone.x), f=fract(zone.x*20.), rim=smoothstep(.02,.12,f)*(1.-smoothstep(.80,.94,f));
        light=hand*smoothstep(.04,.12,zone.y)*(1.-smoothstep(.87,.91,zone.y))*mix(.8,rim,sure);
        shine=part==2?mix(cold,green,.35)*.8:cold*.05;
      }else if(part==4){ light=1.-smoothstep(.16,.24,zone.x+.10*zone.y); shine=mix(cold,green,.45)*.6; }
      else if(part==5)shine=vec3(0.);
      else shine=part==7?vec3(.004):mix(green,mix(cold,violet,smoothstep(.72,.9,zone.y)),smoothstep(.25,.75,zone.y)*.75+(facing-.5)*.4);
      tone=mix(tone,white,light); gloss*=1.-light;
    }
    else if(kind==${kinds.swift}){
      if(part==0)tone=mix(tone,white,smoothstep(.70,.84,zone.w)*smoothstep(6.9,7.7,beastMark.y*9.)*.75);
      if(part==2)tone=mix(base,dark,.7);
      if(part==3)tone=mix(base,white,.16);
      gloss=beast3.w*.5; shine=vec3(.012,.013,.016);
    }

    // ---- light and shade between the feathers
    float dim=dot(tone,vec3(.3,.6,.1)), show=mix(1.25,.75,smoothstep(.02,.4,dim));
    tone*=1.+((hash-.5)*.13*sure+(barb-.5)*.26+(cloud-.5)*.10*broad+(big-.5)*.10)*show;
    tone*=1.-gap*sure*(wing?mix(.09,.26,rear):.36);
    tone+=(tone*.13+.004)*edge*sure*(1.-gap)*(wing?mix(.35,1.,rear):1.);
    tone*=1.-quill*sure*.20;
    if(kind==${kinds.pigeon})tone=mix(tone,shine*(.25+.9*pow(facing,2.))+tone*.42,gloss);
    else if(kind==${kinds.magpie})tone+=shine*gloss*(.35+.65*facing)*(.75+.5*hash*sure);
    else tone+=shine*gloss*(.25+.75*pow(1.-facing,1.5));
    // On black feathers one sees the edges by the light that lies on them.
    if(dim<.05)tone+=vec3(.011,.012,.015)*edge*sure*(1.-gap)*(kind==${kinds.sparrow}?0.:1.);
    // The sun comes a little through open wings and tails.
    if(part==3||part==5||part==7)beastGlow+=tone*vec3(.17,.15,.13)*(1.-beastNight);
    height=part<2?(barb*.05+cloud*.06*broad+big*.10)*seen(.006):0.;
    return tone*(1.+.18*pow(1.-facing,3.));
  }`

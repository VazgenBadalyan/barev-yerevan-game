import { stripesGLSL } from './animalStripes.js'

// Fur, noses, eyes, claws and ear tags of dogs and cats, for the shader of animalPaint.js.
//
// A coat is made of four colours and a few amounts. The body knows in what order each
// place would take a colour (its "zones", 0 never to 1 first); an amount of 0.5 colours
// every place from 0.5 upwards, with a ragged edge that is different for each animal.
//   zone x  dark saddle: back, neck and upper side of the tail first
//   zone y  white: chest, paws, tip of the tail, muzzle and blaze first, the back last
//   zone z  dark mask: muzzle first, then the eyes, then the ears
//   zone w  pale below: belly, inner legs, cheeks, under the tail
export const furGLSL = /* glsl */ `
  ${stripesGLSL}
  // Is a place coloured? "soft" is how slowly one colour goes over into the other.
  float coatEdge(float amount,float order,float rag,float soft){
    return amount<=0.?0.:smoothstep(-soft,soft,order+rag-(1.-amount));
  }
  // Hair is a cloud smeared along the way in which the fur lies: the mean of some places
  // one behind the other. So it follows every turn of the body and never forms squares.
  // The cloud itself is turned, or its grid would show on legs and back.
  const mat3 askew=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6);
  float hairs(vec3 at,vec3 way,float fine,int taps,float own){
    vec3 p=askew*at*fine+own, step1=askew*way*fine;
    p-=step1*.5*float(taps-1);
    float sum=0.;
    for(int i=0;i<taps;i++){ sum+=beastCloud(p); p+=step1; }
    return clamp(.5+(sum/float(taps)-.5)*(taps>2?2.1:1.7),0.,1.);
  }
  // A brindled dog: thin torn streaks, from the back downwards on the body and round the
  // legs. Cats have their own bands (animalStripes.js).
  float brindle(vec3 at,float big,float small,float lock,float grain){
    float leg=smoothstep(.60,.48,at.y/beast6.w);
    vec3 bent=at+vec3(0.,(big-.5)*.05,(big-.5)*.05+abs(at.y-.8*beast6.w)*.25);
    float body=beastCloud(bent*vec3(13.,13.,190.)+7.), low=beastCloud(bent*vec3(26.,150.,26.)+3.);
    float streak=mix(body,low,leg)+(lock-.5)*.46+(small-.5)*.62;
    return mix(smoothstep(.36,.86,streak),.42,smoothstep(.25,.6,grain*95.));
  }
  vec3 furTone(vec3 at,vec3 flow,vec4 zone,float along,float longFur,float away,float facing,out float height){
    float own=beast5.x*61.;
    // How many metres one pixel covers: what is finer than two pixels is left out, so that
    // nothing flickers when the animal is far or walks.
    vec3 px=dFdx(at), py=dFdy(at);
    float grain=sqrt(max(dot(px,px),dot(py,py)));
    float hair=clamp(longFur*(.55+beast4.z),0.,1.), wavy=mix(.75,1.45,hair);
    float near=1.-smoothstep(.25,.6,grain*430.), mid=1.-smoothstep(.25,.6,grain*150./wavy), wide=1.-smoothstep(.25,.6,grain*46./wavy);
    // Clumps of some 2 cm, locks of 7 mm, single hairs of 2 mm.
    float clump=wide>0.?hairs(at,flow*.019*wavy,46./wavy,2,own):.5;
    float lock=mid>0.?hairs(at,flow*.0058*wavy,150./wavy,4,own*2.):.5;
    float strand=near>0.?hairs(at,flow*.0021,430.,4,own):.5;
    clump=mix(.5,clump,wide); lock=mix(.5,lock,mid); strand=mix(.5,strand,near);
    // The bend of the surface is measured between neighbours in blocks of two pixels, so
    // it needs waves of many pixels: fade it earlier than the colour.
    height=clump*.95*hair*(1.-smoothstep(.06,.2,grain*46./wavy))+lock*(.06+.20*hair)*(1.-smoothstep(.06,.2,grain*150./wavy));
    float big=beastCloud(at*7.+own), small=beastCloud(at*23.+own*2.);
    float rag=(big-.5)*.24+(small-.5)*.12+(clump-.5)*.13+(lock-.5)*.10+(strand-.5)*.02;
    vec3 tone=beast0.rgb;
    // Paler where the sun of summer and the licking tongue reach.
    tone=mix(tone,mix(tone,beast2.rgb,.72),coatEdge(beast4.y,zone.w,rag*.8,.18));
    tone=mix(tone,beast3.rgb,beast3.w<=0.?0.:smoothstep(-.035,.035,beastCloud(at*vec3(6.5,5.5,4.6)+own*5.)+rag*.35-(1.-beast3.w)));
    if(beast4.x>0.){
      float band=beast6.w<.26?furBands(at,zone,along,big,small,lock):brindle(at,big,small,lock,grain);
      tone=mix(tone,beast1.rgb,band*beast4.x*(.35+.65*smoothstep(.02,.5,1.-zone.w)));
    }
    tone=mix(tone,beast1.rgb,coatEdge(beast0.w,zone.x,rag*1.1,.12)*.96);
    tone=mix(tone,beast1.rgb,coatEdge(beast1.w,zone.z,rag*.8,.14)*.94);
    tone=mix(tone,beast2.rgb,coatEdge(beast2.w,zone.y,rag*.9,.05));
    // Between the locks one looks down to the darker roots, and tips catch the light. Dark
    // coats show it less in their colour, but their tips are bleached brown by the sun.
    float light=dot(tone,vec3(.3,.6,.1)), show=mix(1.1,.7,smoothstep(.03,.45,light))*mix(.35,1.,hair);
    float gap=smoothstep(.46,.12,lock*.6+clump*.4);
    tone*=1.-gap*.30*show;
    tone*=1.+((lock-.5)*.34+(clump-.5)*.38)*show+(strand-.5)*.30+(big-.5)*.13;
    tone+=vec3(.024,.019,.014)*(1.-smoothstep(.0,.25,light))*(smoothstep(.55,.95,strand)*.7+smoothstep(.55,.9,lock)*hair);
    // The street sticks to paws, belly and elbows.
    float low=1.-smoothstep(.02,.34,at.y/max(.2,beast6.w));
    tone=mix(tone,vec3(.135,.112,.086)*(.75+.5*small),beast5.z*low*(.35+.5*small));
    // Fur is soft: at the edge of the body light comes through the tips.
    tone*=1.+(.16+.40*hair)*pow(1.-facing,2.6);
    return max(tone,vec3(.002));
  }
  // The discs in the ears, as the clinics of Yerevan give them (ideas/animals/DOGS.md), a little worn:
  // 1 yellow-beige, 2 red, 3 purple, 4 lime green, 5 pink.
  vec3 tagTone(){
    int k=int(beast5.y+.5);
    vec3 tone=k==2?vec3(.578,.058,.045):k==3?vec3(.392,.145,.392):k==4?vec3(.275,.546,.042):k==5?vec3(.672,.168,.332):vec3(.645,.462,.144);
    return mix(tone,vec3(.20,.18,.15),.16);
  }`

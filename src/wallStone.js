// Dressed stone for the walls of the city: rose tuff and cream limestone, the
// first two patches of the masonry atlas. The picture of each shows some sixty
// stones and used to repeat every seven metres. Here the wall has courses and
// joints of its own, and every block takes its face from one stone in the
// picture. So joints, bevels and colours always agree, and nothing repeats.

// A tall wall tells the shader how high up each point is, in the part of its
// number after the point: 0.02 at the foot and 0.42 at the top.
export const footOf = (kind, height) => (kind < 2 && height > 3.2 ? kind + 0.02 : kind)
export const topOf = (kind, height) => (kind < 2 && height > 3.2 ? kind + 0.42 : kind)

// Shared with the trim, see trimStone.js.
export const stoneNoiseGLSL = `
  float wallHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  vec2 wallHash2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
  // Smooth noise and its slope.
  vec3 wallNoise(vec2 p){
    vec2 i=floor(p),f=p-i,u=f*f*(3.-2.*f),du=6.*f*(1.-f);
    float a=wallHash(i),b=wallHash(i+vec2(1.,0.)),c=wallHash(i+vec2(0.,1.)),d=wallHash(i+1.);
    return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*vec2(b-a+(a-b-c+d)*u.y,c-a+(a-b-c+d)*u.x));
  }
  // The same noise without its slope, where only the value counts.
  float wallValue(vec2 p){
    vec2 i=floor(p),f=p-i,u=f*f*(3.-2.*f);
    return mix(mix(wallHash(i),wallHash(i+vec2(1.,0.)),u.x),mix(wallHash(i+vec2(0.,1.)),wallHash(i+1.),u.x),u.y);
  }
  // Cut stone for sills, courses and frames: how much a colour looks like stone,
  // and what a face of it does to colour (x) and slope (yz). p in metres from one
  // corner, size of the face, the length of one piece along each axis or zero.
  float dressedStone(vec3 tint){
    float most=max(tint.r,max(tint.g,tint.b)),least=min(tint.r,min(tint.g,tint.b));
    return smoothstep(.10,.20,most)*step(tint.b,tint.r+.02)*smoothstep(.86,.72,(most-least)/max(most,.01));
  }
  vec3 dressedFace(vec2 p,vec2 size,vec2 piece,float px,float seed,float stone,bool fine){
    vec2 edge=min(p,size-p),side=sign(p-size*.5);
    float lip=min(.014,.22*min(size.x,size.y)),reach=max(lip,px*1.3);
    vec2 bevel=(1.-smoothstep(vec2(0.),vec2(reach),edge))*side*min(1.,lip/reach*1.2)*.75;
    vec3 r=vec3(1.,bevel);
    if(stone<.02)return r;
    vec2 id=vec2(0.);float seam=0.;vec2 cut=vec2(0.);
    for(int i=0;i<2;i++){
      float part=piece[i];if(part<=0.)continue;
      float n=max(1.,floor(size[i]/part+.5)),q=p[i]/size[i]*n,k=floor(q);
      float d=min(q-k,1.-q+k)*size[i]/n;id[i]=k;
      if(p[i]<size[i]/n*.5||p[i]>size[i]*(1.-.5/n))continue;
      float line_=(1.-smoothstep(.003,.003+max(.005,px),d))*min(1.,.013/max(px,.001));
      seam=max(seam,line_);cut[i]=(1.-smoothstep(.002,.004+reach,d))*sign(fract(q)-.5)*min(1.,lip/reach*1.2);
    }
    float tone=1.+.20*(wallHash(id+seed*91.)-.5);
    if(fine&&px<.03){
      float near=1.-smoothstep(.006,.03,px);
      vec3 a=wallNoise(p*17.+seed*57.+id*5.),b=wallNoise(p*61.+seed*23.);
      tone*=1.+near*((a.x-.5)*.12+(b.x-.5)*.15);r.yz-=near*(a.yz*.035+b.yz*.11)*stone;
    }
    r.x*=mix(1.,tone*(1.-.55*seam),stone);r.yz+=cut*.7*stone;
    return r;
  }
`

// Where each stone lies in the picture: x, y, width and height. And the middle colour
// of each group. The shader gets them once: a table written inside it may be built
// anew for every pixel.
export const wallFaces = [
  [0.2544,0.9649,0.0750,0.0303], [0.2592,0.6188,0.0877,0.0351], [0.1730,0.9203,0.0781,0.0359], [0.1292,0.6188,0.1220,0.0351],
  [0.1483,0.7057,0.1252,0.0335], [0.2392,0.8780,0.1093,0.0335], [0.0271,0.8333,0.0941,0.0359], [0.0231,0.7480,0.0718,0.0343],
  [0.3660,0.7057,0.0805,0.0335], [0.2815,0.7057,0.0766,0.0335], [0.0343,0.7057,0.1061,0.0335], [0.1292,0.8333,0.1148,0.0359],
  [0.0167,0.6188,0.1045,0.0351], [0.3549,0.6188,0.0726,0.0351], [0.0869,0.6627,0.0901,0.0343], [0.3740,0.8333,0.0869,0.0359],
  [0.0837,0.8780,0.0726,0.0335], [0.1531,0.5758,0.0877,0.0343], [0.2528,0.7911,0.0885,0.0335], [0.3979,0.6627,0.0853,0.0343],
  [0.2520,0.8333,0.1140,0.0359], [0.1850,0.6627,0.0965,0.0343], [0.0199,0.9203,0.0774,0.0359], [0.3278,0.5351,0.0861,0.0319],
  [0.5789,0.9649,0.0869,0.0303], [0.6898,0.8772,0.1188,0.0343], [0.6228,0.6627,0.1188,0.0343], [0.5375,0.7472,0.0949,0.0343],
  [0.8325,0.9649,0.0949,0.0303], [0.9003,0.9203,0.0917,0.0359], [0.5925,0.8772,0.0893,0.0343], [0.7010,0.7903,0.1252,0.0343],
  [0.6404,0.7472,0.1204,0.0343], [0.6340,0.8333,0.1132,0.0351], [0.9059,0.6188,0.0861,0.0351], [0.7687,0.9203,0.1236,0.0359],
  [0.7528,0.9649,0.0718,0.0303], [0.7863,0.7057,0.1180,0.0327], [0.5518,0.6188,0.0981,0.0351], [0.8166,0.8772,0.1300,0.0343],
  [0.5072,0.8772,0.0774,0.0343], [0.7496,0.6627,0.0781,0.0343], [0.8293,0.5343,0.1029,0.0327], [0.5789,0.5343,0.1220,0.0327],
  [0.8341,0.7903,0.0901,0.0343], [0.6085,0.7903,0.0845,0.0343], [0.6579,0.6188,0.1220,0.0351], [0.5072,0.6627,0.1077,0.0343],
]
const wallMeans = [[0.418,0.175,0.152], [0.429,0.161,0.127], [0.432,0.147,0.108], [0.600,0.437,0.294], [0.639,0.470,0.325], [0.656,0.510,0.380], [0.420,0.162,0.132], [0.610,0.455,0.320]]
export const wallUniforms = { wallFaces: { value: wallFaces.flat() }, wallMeans: { value: wallMeans.flat() } }

// One building, one mason: how its walls were finished, how old they look and which
// stones they have follow from their colour. The same all over a wall, so the
// corners work it out and not every pixel. For the vertex shader, after wallTint.
export const wallOwnGLSL = `
  flat varying vec4 wallOwn;
  float wallHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  vec4 wallMason(vec3 tint){
    vec3 t=floor(tint*255.+.5);float own=wallHash(t.xy+t.z*3.7),own2=wallHash(t.yz+t.x*1.3+11.),own3=wallHash(t.zx+t.y*2.1+29.);
    return vec4(own,own2,own3,.14+.86*smoothstep(.62,.92,fract(own3*5.3+own2*3.1)));
  }
`

export const wallGLSL = (phone = false) => `
  flat varying vec3 wallTint;
  flat varying vec4 wallOwn;
  vec2 wallTilt=vec2(0.);
  uniform vec4 wallFaces[48];
  uniform vec3 wallMeans[8];
  ${stoneNoiseGLSL}
  // Uneven divisions of a line: which one, where it starts and where it ends.
  vec3 wallPart(float x,float line,float play){
    float i=floor(x),a=i+play*(wallHash(vec2(i,line))-.5);
    if(x<a)return vec3(i-1.,i-1.+play*(wallHash(vec2(i-1.,line))-.5),a);
    float b=i+1.+play*(wallHash(vec2(i+1.,line))-.5);
    if(x>=b)return vec3(i+1.,b,i+2.+play*(wallHash(vec2(i+2.,line))-.5));
    return vec3(i,a,b);
  }
  // Holes left by gas in the tuff. Each cell has at most one, well inside it.
  vec3 wallPores(vec2 p,float size,float share,float px){
    vec2 q=p/size,i=floor(q),h=wallHash2(i);
    float r=.10+.24*h.x*h.x,k=wallHash(i+7.7);
    vec2 v=q-i-.5-(h-.5)*(1.-2.*r)*.9;v=mat2(.8,-.6,.6,.8)*v;v.y*=1.2+1.3*h.y;
    float d=length(v),show=step(k,share)*(1.-smoothstep(.12,.34,px/size));
    float in_=1.-smoothstep(r*.62,r+px/size,d);
    return vec3(show*in_,-v/max(d,.001)*show*in_*smoothstep(0.,r*.7,d));
  }
  vec3 wallStone(vec2 uv,float kind,float part,vec2 gx,vec2 gy,vec2 hx,vec2 hy){
    vec2 m=uv*vec2(6.9,6.1);
    float px=max(length(vec2(gx.x,gy.x))*6.9,length(vec2(gx.y,gy.y))*6.1);
    float own=wallOwn.x,own2=wallOwn.y,own3=wallOwn.z;
    // How the stone was finished: 0 sawn, 1 combed, 2 split. Some buildings have
    // split stone at street level only.
    float finish=own2<.46?0.:own2<.64?1.:2.;
    float tall=0.,foot=1e3,roof=1e3;
    if(part>.01){
      float rise=(abs(hx.x)+abs(hy.x))/max(abs(hx.y)+abs(hy.y),1e-7);
      float up=clamp((part-.02)/.4,0.,1.);tall=rise*.4;foot=up*tall;roof=(1.-up)*tall;
      // A door cut through a wall leaves pieces that no longer know their height.
      if(rise>400.)foot=roof=1e3;
    }
    const float line=.42;
    float wide=mix(.72,1.15,own2);
    int group=int(own3*2.999);
    vec3 mean=wallMeans[group+(kind>.5?3:0)],all=wallMeans[kind>.5?7:6];
    bool pale=own3>.68;
    // Seen from afar the blocks melt into the tone of their wall.
    float far=smoothstep(.10,.34,px);
    vec3 c=mean*mix(vec3(1.),all/mean,.55);
    vec2 k=vec2(0.);
    if(far>=1.){
      // No block to be seen here. What is left of the joints is a little less light.
      float slot=.0035+.002*own3;
      c=mix(c,pale?mix(all,vec3(.52,.49,.44),.6)*.95:c*.36,.82*(slot*2.+.006)*(1./line+1./wide));
    }else{
      vec3 row=wallPart(m.y/line,own*60.,.46);
      vec3 col=wallPart(m.x/wide+wallHash(vec2(row.x,3.))*17.,row.x+own*90.,.62);
      vec2 size=vec2((col.z-col.y)*wide,(row.z-row.y)*line);
      vec2 p=vec2(m.x/wide+wallHash(vec2(row.x,3.))*17.-col.y,m.y/line-row.y)*vec2(wide,line);
      vec2 id=vec2(col.x,row.x)+floor(own*97.);
      vec2 h=wallHash2(id);k=wallHash2(id+31.7);
      // Eight kindred stones make up a building, with a stranger here and there.
      int n=k.x<.10?int(k.y*23.99):group*8+int(h.x*7.99);
      vec4 face_=wallFaces[n+(kind>.5?24:0)];
      vec2 f=clamp(p/size,0.,1.);if(h.y>.5)f.x=1.-f.x;if(fract(h.y*2.)>.5)f.y=1.-f.y;
      vec2 at=face_.xy+f*face_.zw;
      c=textureGrad(map,at,gx*.5,gy*.5).rgb;float grain=dot(c,vec3(.4));
      c=mix(c*(1.+.26*(k.y-.5)),mean,far)*mix(vec3(1.),all/mean,.55);
      if(finish>1.5&&own<.6&&foot<900.&&foot+((row.y+row.z)*.5*line-m.y)>4.4)finish=0.;
      // Joints: a recess with bevelled lips. It widens with distance and weakens to match.
      vec2 edge=min(p,size-p),side=sign(p-size*.5);
      float slot=finish>1.5?.0065:.0035+.002*own3,lip=finish>1.5?.030:.012,reach=max(lip,px*1.3);
      vec2 bevel=(1.-smoothstep(vec2(slot*.5),vec2(slot+reach),edge))*side*min(1.,lip/reach*1.2);
      float close=min(edge.x,edge.y),line_=1.-smoothstep(slot,slot+max(.004,px),close);
      line_*=min(1.,(slot*2.+.006)/max(px,.001));
      wallTilt=bevel*(finish>1.5?.95:.62)*(1.-far);
      // No two blocks are set quite true.
      wallTilt+=(k-.5)*(finish>1.5?.13:.055)*(1.-far);
      float worn=0.;
      if(finish>1.5){
        if(px<.07){vec3 a=wallNoise(m*7.+id*3.1);float near=1.-smoothstep(.02,.07,px);wallTilt-=a.yz*.34*near;worn+=(a.x-.5)*.22*near;}
        if(px<.028){vec3 b=wallNoise(m*19.+id*1.7);float near=1.-smoothstep(.008,.028,px);wallTilt-=b.yz*.22*near;worn+=(b.x-.5)*.16*near;}
      }else if(finish>.5&&px<.011){
        // Vertical strokes of the comb, inside a smooth margin.
        float in_=smoothstep(.028,.036,close)*(1.-smoothstep(.004,.011,px));
        float w=p.x/.017+.5*wallValue(m*vec2(3.,9.));
        wallTilt.x+=cos(w*6.283)*.30*in_;worn=sin(w*6.283)*.045*in_;
      }
      WALL_FINE
      c*=1.+worn;
      // Mortar is pale on some walls and dark on others.
      vec3 bed=pale?mix(all,vec3(.52,.49,.44),.6)*.95:c*.36;
      c=mix(c,bed,line_*.82);
    }
    // Age. Most walls are kept clean.
    float age=wallOwn.w;
    float cloud=wallValue(m*.23+own*40.)*.6+wallValue(m*.71+own*17.)*.4;
    c*=1.+(cloud-.5)*.30*(.35+age);
    if(k.y>.985-.02*age&&far<.5)c=mix(c,all*1.22,.42);
    if(foot<900.){
      // Splashes and dust at the foot of the wall.
      if(foot<3.6){
        float low=exp(-max(foot-.80-.9*(cloud-.4),0.)*1.7);
        c*=mix(vec3(1.),vec3(.60,.56,.53),low*(.30+.70*age));
      }
      // Rain that runs down from the eaves in uneven streaks.
      if(roof<4.6){
        // How far down they get here. Below that there is nothing to work out.
        float reach_=1.+3.6*wallValue(vec2(m.x*1.1,own*31.));
        if(roof<reach_){
          float run=wallValue(vec2(m.x*2.6,m.y*.10+own*9.))*.62+wallValue(vec2(m.x*8.5,m.y*.22))*.38;
          float wet=smoothstep(.40,.70,run)*(1.-smoothstep(.15*reach_,reach_,roof))*(1.-.6*smoothstep(.10,.5,px));
          c*=mix(vec3(1.),vec3(.52,.49,.47),wet*age*.9);
        }
        c*=1.-.24*age*exp(-roof*1.5);
      }
    }
    return c;
  }
`
  .replace('WALL_FINE', phone ? '' : `
    if(px<.03){
      // The grain of the picture itself catches the light, and so do its pores.
      float near=1.-smoothstep(.008,.03,px),e=.0011;
      vec2 turn=vec2(h.y>.5?-1.:1.,fract(h.y*2.)>.5?-1.:1.);
      float lx=dot(textureGrad(map,at+vec2(e*turn.x,0.),gx*.5,gy*.5).rgb,vec3(.4)),ly=dot(textureGrad(map,at+vec2(0.,e*turn.y),gx*.5,gy*.5).rgb,vec3(.4));
      wallTilt-=clamp(vec2(lx-grain,ly-grain)*(kind>.5?1.5:2.6),-.5,.5)*near;
      float open=(kind>.5?.12:.13+.22*own)*(.4+1.4*k.x);
      vec3 a=wallPores(m+id*.37,.062,open,px),b=wallPores(m+id*.61,.024,open*1.25,px);
      wallTilt-=a.yz*.62+b.yz*.5;worn-=a.x*.30+b.x*.26;
    }`)

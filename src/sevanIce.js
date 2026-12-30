// The ice of the inlet. One flat plane at y 0. What makes it ice is in its surface: a dark
// body one looks into, cracks that go down like curtains, bubbles stacked over each other,
// blown snow, scratches of blades, and the sky and the people upside down in it.
import * as T from 'three'
import { chance } from './chance.js'
import { brim, inside, spots } from './sevanPlan.js'
import { skyGLSL } from './sevanSky.js'
import { airGLSL, airy, many, merge } from './sevanLand.js'

const { PI, abs, min, max, sin, cos, floor, round } = Math

// ---- pictures, painted once ------------------------------------------------------------
// Four grey drawings share the four colours of one picture.
// A drawing is a function for the canvas, or a list of numbers from 0 to 1.
function four(n, draws) {
  const out = new Uint8Array(n * n * 4), c = document.createElement('canvas')
  c.width = c.height = n
  const g = c.getContext('2d', { willReadFrequently: true })
  draws.forEach((draw, k) => {
    if (typeof draw !== 'function') {
      for (let i = 0; i < n * n; i++) out[i * 4 + k] = draw[i] * 255
      return
    }
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.globalCompositeOperation = 'source-over'
    g.globalAlpha = 1
    g.fillStyle = '#000'
    g.fillRect(0, 0, n, n)
    draw(g, n)
    const { data } = g.getImageData(0, 0, n, n)
    for (let i = 0; i < n * n; i++) out[i * 4 + k] = data[i * 4]
  })
  c.width = c.height = 1
  const map = new T.DataTexture(out, n, n)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.anisotropy = 8
  map.needsUpdate = true
  return map
}
// Lines go on over the edge of the picture on the other side.
function round9(g, n, box, draw) {
  for (const x of [-n, 0, n]) for (const y of [-n, 0, n]) {
    if (box[0] + x > n || box[2] + x < 0 || box[1] + y > n || box[3] + y < 0) continue
    g.save()
    g.translate(x, y)
    draw(g)
    g.restore()
  }
}
// How near the next line is, for every dot of the picture: 1 on it, 0 at `reach` dots. From
// this the surface draws it as thin as it likes, and never with steps.
function nearness(n, lines) {
  const out = new Float32Array(n * n)
  for (const [pts, reach] of lines)
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1
      for (let y = floor(min(ay, by) - reach); y <= max(ay, by) + reach; y++)
        for (let x = floor(min(ax, bx) - reach); x <= max(ax, bx) + reach; x++) {
          const t = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / l)), u = x - ax - dx * t, v = y - ay - dy * t, d = u * u + v * v
          if (d >= reach * reach) continue
          const k = (((y % n) + n) % n) * n + (((x % n) + n) % n), q = 1 - Math.sqrt(d) / reach
          if (q > out[k]) out[k] = q
        }
    }
  return out
}
// A crack: it runs on in its direction, with small sharp turns all along.
function crackLine(k, n, long, wander, x, y, a) {
  const pts = [[x, y]], one = n * 0.009, steps = max(4, round(long / one))
  let turn = a
  for (let i = 0; i < steps; i++) {
    turn += (chance(i, 1, k) - 0.5) * wander + (chance(i, 2, k) > 0.95 ? (chance(i, 3, k) - 0.5) * 0.9 : 0)
    turn += (a - turn) * 0.12
    x += cos(turn) * one
    y += sin(turn) * one
    pts.push([x, y])
  }
  return pts
}
function pictures(phone) {
  const n = phone ? 512 : 1024, k = n / 1024, long = [], short = []
  // Long cracks that cross at angles; some fork.
  for (let i = 0; i < 13; i++) {
    const a = [0.35, 1.45, 2.5, 0.05][i % 4] + (chance(i, 1, 101) - 0.5) * 0.7, line = crackLine(i + 200, n, n * (0.5 + chance(i, 4, 101) * 0.8), 0.3, chance(i, 2, 101) * n, chance(i, 3, 101) * n, a)
    long.push([line, 13 * k])
    if (i % 2) long.push([crackLine(i + 300, n, n * 0.3, 0.36, ...line[floor(line.length * 0.55)], a + (chance(i, 5, 101) > 0.5 ? 0.5 : -0.6)), 13 * k])
  }
  // Short fine cracks, some in stars where something heavy stood.
  for (let i = 0; i < 34; i++) short.push([crackLine(i + 400, n, n * (0.08 + chance(i, 1, 102) ** 2 * 0.36), 0.42, chance(i, 2, 102) * n, chance(i, 3, 102) * n, chance(i, 4, 102) * 6.3), 9 * k])
  for (let i = 0; i < 3; i++) for (let q = 0; q < 7; q++) short.push([crackLine(i * 9 + q + 500, n, n * (0.05 + chance(i, q, 103) * 0.1), 0.42, chance(i, 5, 102) * n, chance(i, 6, 102) * n, (q / 7) * 6.3 + chance(i, q, 104)), 9 * k])
  const lines = four(n, [
    // 0 and 1: long and short cracks.
    nearness(n, long), nearness(n, short),
    // 2: bubbles: how deep inside a round flat bubble a place is.
    (g) => {
      g.globalCompositeOperation = 'lighten'
      const bubble = (x, y, r) => round9(g, n, [x - r * 1.5, y - r * 1.5, x + r * 1.5, y + r * 1.5], () => {
        const s = g.createRadialGradient(x, y, 0, x, y, r * 1.5)
        s.addColorStop(0, '#fff')
        s.addColorStop(1, '#000')
        g.fillStyle = s
        g.fillRect(x - r * 1.5, y - r * 1.5, r * 3, r * 3)
      })
      for (let c = 0; c < 15; c++) {
        const cx = chance(c, 1, 105) * n, cy = chance(c, 2, 105) * n, many = 8 + chance(c, 3, 105) * 22, wide = (40 + chance(c, 4, 105) * 95) * k
        for (let i = 0; i < many; i++) {
          const a = chance(i, c, 106) * 6.3, d = chance(i, c, 107) ** 0.8 * wide
          bubble(cx + cos(a) * d * 1.5, cy + sin(a) * d * 0.8, (2.5 + chance(i, c, 108) ** 3.4 * 25) * k)
        }
      }
      for (let i = 0; i < 90; i++) bubble(chance(i, 1, 109) * n, chance(i, 2, 109) * n, (2 + chance(i, 3, 109) ** 3 * 8) * k)
    },
    // 3: tiny threads of air, all lying the same way.
    (g) => {
      g.lineCap = 'round'
      for (let i = 0; i < 9000; i++) {
        const x = chance(i, 1, 110) * n, y = chance(i, 2, 110) * n, a = 0.5 + 0.55 * sin((x / n) * 6.283 + 1) * cos((y / n) * 6.283) + (chance(i, 3, 110) - 0.5) * 0.35, l = (1 + chance(i, 4, 110) ** 3 * 9) * k, s = 50 + chance(i, 5, 110) ** 2 * 205
        g.strokeStyle = `rgb(${s},${s},${s})`
        g.lineWidth = (0.8 + chance(i, 6, 110) * 1.3) * k
        g.beginPath()
        g.moveTo(x, y)
        g.lineTo(x + cos(a) * l, y + sin(a) * l)
        g.stroke()
      }
    },
  ])
  // Blades: long flat curves, straight pushes, a few curls where somebody turned.
  const cuts = [], arc = (x, y, r, a, b) => cuts.push([Array.from({ length: max(3, round((r * abs(b - a)) / (13 * k)) + 1) }, (_, i, m = max(2, round((r * abs(b - a)) / (13 * k)))) => [x + cos(a + ((b - a) * i) / m) * r, y + sin(a + ((b - a) * i) / m) * r]), 4.5 * k])
  for (let i = 0; i < 92; i++) {
    const r = (240 + chance(i, 1, 111) ** 1.6 * 1700) * k, a = chance(i, 2, 111) * 6.3, l = (90 + chance(i, 3, 111) * 420) * k, px = chance(i, 4, 111) * n, py = chance(i, 5, 111) * n
    arc(px - cos(a) * r, py - sin(a) * r, r, a, a + l / r)
  }
  for (let i = 0; i < 9; i++) arc(chance(i, 1, 112) * n, chance(i, 2, 112) * n, (12 + chance(i, 3, 112) * 50) * k, chance(i, 4, 112) * 6.3, chance(i, 4, 112) * 6.3 + 1 + chance(i, 5, 112) * 4)
  const marks = four(n, [
    // 0: what blades cut.
    nearness(n, cuts),
    // 1: crumbs of snow and ice that blades threw up, and small frozen flakes.
    (g) => {
      for (let i = 0; i < 2600; i++) {
        const c = chance(i, 1, 113) < 0.6 ? floor(chance(i, 2, 113) * 26) : -1
        const x = c < 0 ? chance(i, 3, 113) * n : (chance(c, 4, 113) + (chance(i, 5, 113) + chance(i, 6, 113) - 1) * 0.09) * n, y = c < 0 ? chance(i, 7, 113) * n : (chance(c, 8, 113) + (chance(i, 9, 113) + chance(i, 10, 113) - 1) * 0.045) * n
        const s = (0.45 + chance(i, 11, 113) ** 7 * 2.6) * k, l = 60 + chance(i, 12, 113) * 180
        g.fillStyle = `rgb(${l},${l},${l})`
        g.beginPath()
        g.ellipse(((x % n) + n) % n, ((y % n) + n) % n, s * 1.5, s, chance(i, 13, 113) * 3, 0, 7)
        g.fill()
      }
    },
    // 2 and 3: the ragged edge of blown snow, coarse and fine, drawn out by the wind.
    ...[[7, 114], [23, 115]].map(([cells, seed]) => (g) => {
      const m = 256, d = g.createImageData(m, m), at = (x, y, q) => {
        const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), w = (s) => ((s % q) + q) % q
        return (chance(w(i), w(j), seed) * (1 - a) + chance(w(i + 1), w(j), seed) * a) * (1 - b) + (chance(w(i), w(j + 1), seed) * (1 - a) + chance(w(i + 1), w(j + 1), seed) * a) * b
      }
      for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) {
        let s = 0, a = 0.5
        for (let o = 1; o < 17; o *= 2) { s += at((x / m) * cells * o, (y / m) * cells * o * 2, cells * o * 2) * a; a *= 0.56 }
        const i = (y * m + x) * 4
        d.data[i] = d.data[i + 1] = d.data[i + 2] = min(255, s * 255)
        d.data[i + 3] = 255
      }
      const small = document.createElement('canvas')
      small.width = small.height = m
      small.getContext('2d').putImageData(d, 0, 0)
      g.drawImage(small, 0, 0, n, n)
      small.width = small.height = 1
    }),
  ])
  return { lines, marks }
}
const grey = (data, w, h) => {
  const map = new T.DataTexture(data, w, h, T.RedFormat)
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

// Where the ice breaks off. Both surfaces ask it, so neither lies over the other.
const brimGLSL = `
  uniform sampler2D shores,marks; uniform vec4 shoreBox;
  vec2 shoreAt(vec2 p){ return texture2D(shores,(p-shoreBox.xy)*shoreBox.zw).rg; }
  float broken(vec2 p,float d){ return d+(texture2D(marks,p*.013).b-.5)*26.+(texture2D(marks,p*.061+.3).a-.5)*7.; }`

const lakeVertex = `
  varying vec3 vSpot; varying vec4 vSeen; uniform mat4 seen;
  #include <common>
  #include <shadowmap_pars_vertex>
  void main(){
    #include <begin_vertex>
    vec4 worldPosition=modelMatrix*vec4(transformed,1.);
    vec3 transformedNormal=normalMatrix*vec3(0.,1.,0.);
    #include <shadowmap_vertex>
    vSpot=worldPosition.xyz; vSeen=seen*worldPosition;
    gl_Position=projectionMatrix*viewMatrix*worldPosition;
  }`

const iceFragment = `
  varying vec3 vSpot; varying vec4 vSeen;
  uniform sampler2D mirror,lines,grain,snowMap; uniform vec4 snowBox; uniform vec3 bubbles; uniform vec2 crack[5]; uniform vec2 smear; uniform float ring;
  #include <common>
  #include <packing>
  #include <lights_pars_begin>
  #include <shadowmap_pars_fragment>
  #include <shadowmask_pars_fragment>
  ${skyGLSL}
  ${brimGLSL}
  ${airGLSL}
  vec2 spun(vec2 p,float a){ float c=cos(a),s=sin(a); return vec2(c*p.x-s*p.y,s*p.x+c*p.y); }
  // How far the next line is, in dots of the picture. Four dots know their distance but not
  // on which side they lie. Only one choice of sides makes an even slope: with it the line
  // runs straight between the dots and does not break into beads.
  float apart(sampler2D from,vec2 uv,int part,float reach){
    ivec2 size=textureSize(from,0); vec2 at=uv*vec2(size)-.5, f=fract(at); ivec2 i=ivec2(floor(at)), m=size-1;
    vec4 d=reach*(1.-vec4(texelFetch(from,i&m,0)[part],texelFetch(from,(i+ivec2(1,0))&m,0)[part],texelFetch(from,(i+ivec2(0,1))&m,0)[part],texelFetch(from,(i+1)&m,0)[part]));
    if(min(min(d.x,d.y),min(d.z,d.w))>.72) return mix(mix(d.x,d.y,f.x),mix(d.z,d.w,f.x),f.y);
    // An even slope that also rises by one dot per dot.
    #define UNEVEN(s) (abs(s.x+s.w-s.y-s.z)+.6*abs(length(vec2(s.y-s.x+s.w-s.z,s.z-s.x+s.w-s.y)*.5)-1.))
    vec4 best=d; float least=(UNEVEN(d)-.10)*.8;
    #define SIDES(a,b,c) { vec4 s=d*vec4(1.,a,b,c); float e=UNEVEN(s); if(e<least){ least=e; best=s; } }
    SIDES(1.,1.,-1.) SIDES(1.,-1.,1.) SIDES(-1.,1.,1.) SIDES(1.,-1.,-1.) SIDES(-1.,1.,-1.) SIDES(-1.,-1.,-1.)
    return abs(mix(mix(best.x,best.y,f.x),mix(best.z,best.w,f.x),f.y));
  }
  // A line that never gets thinner than a dot of the screen, but paler instead.
  // metres: how large the picture lies. wide: half the width of the line, in metres.
  float thin(sampler2D from,vec2 uv,int part,float reach,float metres,float wide){
    vec2 size=vec2(textureSize(from,0)); float dot_=metres/size.x, w=max(max(length(dFdx(uv)),length(dFdy(uv)))*metres,1e-4);
    float cross_=min(length(dFdx(uv)),length(dFdy(uv)))*metres; w=mix(w,max(cross_,1e-4),.6);
    float d=apart(from,uv,part,reach*size.x/1024.)*dot_;
    return (1.-smoothstep(max(0.,wide-w*.5),wide+w,d))*min(1.,wide*2./w);
  }
  void main(){
    vec2 p=vSpot.xz; vec3 look=cameraPosition-vSpot; float far=length(look); vec3 v=look/far;
    vec2 shore=shoreAt(p); float out_=broken(p,shore.g);
    if(out_<0.) discard;
    float lit=getShadowMask(), up=max(v.y,.012);
    // Inside the ice the way of the look is steeper: at most 50 degrees from upright.
    vec2 run=-v.xz/1.31; run/=sqrt(max(.2,1.-dot(run,run)));
    vec4 wide=texture2D(grain,p/61.), mid=texture2D(grain,spun(p,1.1)/13.7), fine=texture2D(grain,spun(p,2.3)/2.7);
    float close=1.-smoothstep(9.,34.,far), nearby=1.-smoothstep(30.,150.,far);

    // ---- the body: dark green blue, blacker where the ice is clear, with pale clouds in it
    float cloud=smoothstep(.36,.74,wide.r*.55+mid.g*.45), deep=smoothstep(3.,46.,shore.r);
    vec3 body=mix(vec3(.004,.017,.022),vec3(.020,.066,.077),cloud*.9+.1*fine.r);
    // By the shore one sees the bottom: mud, weed, pale stones.
    vec2 bed=p+run*(.35+shore.r*.05); float weed=texture2D(grain,bed/3.1).r*.6+texture2D(grain,bed/.9).g*.4;
    vec3 floor_=mix(vec3(.030,.052,.034),vec3(.135,.130,.078),smoothstep(.40,.68,weed));
    body=mix(floor_*(.35+.5*mid.r),body,deep*.88+.12);
    body=mix(body,vec3(.012,.046,.034),.45*(1.-smoothstep(10.,70.,shore.r)));

    float white=0., veil=0.;
    // Where the bubbles are the ice is full of air, and pale sheets of it hang in the depth.
    float home=1.-smoothstep(bubbles.z*.55,bubbles.z*1.15,length(p-bubbles.xy)+(mid.r-.5)*5.);
    float sheets=smoothstep(.50,.72,texture2D(marks,spun(p+run*.10,.9)/vec2(5.2,2.1)).b*.7+fine.g*.3);
    body+=vec3(.030,.085,.105)*home*(.35+1.1*sheets)*close;
    // ---- threads of air, in two depths
    float air=texture2D(lines,(p+run*.05)/1.9).a*.8+texture2D(lines,spun(p+run*.14,1.9)/2.6).a*.5;
    float airs=.35+1.5*smoothstep(.36,.66,mid.r)+1.5*home; body+=vec3(.17,.33,.36)*air*air*airs*2.1*close;

    // ---- cracks: the same line at several depths makes a curtain that goes down
    vec2 q=spun(p,.31)/34., s=spun(run,.31)/34.;
    float down=0.;
    for(int i=0;i<CURTAIN;i++){
      float h=(float(i)+.35)/float(CURTAIN), n=texture2D(lines,q+s*h*.27).r;
      down+=(1.-smoothstep(.010,.036,(1.-n)*.43))*(1.-h*.72);
    }
    down/=float(CURTAIN); down=down/(1.+1.6*down);
    // Whole fields are without a crack.
    float field=smoothstep(.42,.60,wide.b*.6+texture2D(grain,p/151.).r*.4);
    float patchy=.35+.95*smoothstep(.3,.7,fine.g*.5+mid.b*.5);
    veil+=down*patchy*1.7*nearby*(.25+.75*field);
    float broken_=.45+.9*smoothstep(.30,.62,texture2D(grain,p/.37).g); white+=thin(lines,q,0,13.,34.,.0045)*.66*patchy*broken_*(.3+.7*field);
    // A second net, turned and larger, so that nobody sees it repeat.
    white+=thin(lines,spun(p,2.17)/57.,0,13.,57.,.0055)*.42*patchy*broken_;
    float hair=thin(lines,spun(p,1.2)/11.,1,9.,11.,.0022)+.6*thin(lines,spun(p+run*.09,.7)/17.,1,9.,17.,.003);
    white+=hair*.46*(1.-smoothstep(14.,50.,far))*field;
    // The long old crack, healed and as wide as a hand.
    // With a side: left of it below zero. So its wandering moves one line and does not make two.
    float old=1e3; for(int i=0;i<4;i++){ vec2 a=crack[i],b=crack[i+1]-a,o=p-a; float away=length(o-b*clamp(dot(o,b)/dot(b,b),0.,1.)); if(away<abs(old)) old=(b.x*o.y<b.y*o.x)?-away:away; }
    old+=(texture2D(marks,p*.031).b-.5)*5.+(fine.r-.5)*.35;
    float scar=1.-smoothstep(.02,.16+fwidth(old),abs(old));
    white+=scar*(.42+.5*fine.g); veil+=(1.-smoothstep(.0,.9,abs(old)))*.30*patchy;
    veil+=ring*(1.-smoothstep(.0,1.6,abs(old)))*.5;

    // ---- bubbles: flat round ones, frozen in one over the other
    float some=smoothstep(.70,.80,texture2D(grain,p/97.+.37).g);
    float crowd=max(home,some*.85);
    if(crowd>.01&&far<70.){
      for(int i=STACK-1;i>=0;i--){
        // Only the large ones go on below, wider and paler, like jellyfish under the first.
        float h=.010+float(i)*.045, rim=i==0?.42:.50+.12*float(i);
        float b=texture2D(lines,(p+run*h)/3.7+float(i)*vec2(.0031,-.0022)).b, w=max(fwidth(b),.004);
        b+=(fine.r-.5)*.10+(texture2D(grain,p/.31).g-.5)*.05;
        float in_=smoothstep(rim-w,rim+w,b)*crowd, edge_=1.-smoothstep(0.,.16,b-rim), spots_=texture2D(grain,(p+run*h)/.23+float(i)).r;
        vec3 coin=i==0?mix(vec3(.34,.50,.54),vec3(.84,.88,.90),clamp(edge_*.45+smoothstep(.30,.66,spots_),0.,1.)):vec3(.20,.42,.46)*(1.25-.2*float(i));
        body=mix(body,coin*(.55+.45*lit),in_*(i==0?.58+.22*spots_+.2*edge_:.50-.10*float(i)));
      }
    }

    // ---- light in the body: it glows a little from the sun that wanders inside
    vec3 sky=vec3(.62,.75,.90), sun=vec3(1.62,1.32,.98);
    body*=mix(.72,1.12,lit)*(sky*.95+sun*.34);
    body+=vec3(.21,.42,.45)*min(veil,1.2)*(.55+.45*lit);

    // ---- blown snow
    vec2 along=vec2(dot(p,vec2(.9284,-.3717)),dot(p,vec2(.3717,.9284)));
    float drift=texture2D(snowMap,(p-snowBox.xy)*snowBox.zw).r, ragged=texture2D(marks,along/vec2(15.,7.5)).b*.62+texture2D(marks,along/vec2(3.4,1.7)+.21).a*.38;
    float pile=drift*1.35+(ragged-.52)*1.15*smoothstep(.015,.16,drift);
    // Small scraps of it lie about in some places, no larger than a hand or a coat.
    float scraps=texture2D(marks,along/vec2(9.1,4.3)+.63).b*.55+texture2D(marks,along/vec2(2.3,1.05)+.17).a*.45;
    pile=max(pile,(scraps-.60)*5.*smoothstep(.44,.62,wide.a*.6+mid.b*.4)*(1.-smoothstep(60.,140.,far)));
    // A breath of powder over everything.
    float powder=smoothstep(.63,.80,texture2D(marks,along/vec2(23.,11.)+.4).a*.55+wide.g*.5)*.07;
    // Along the shore wind and thaw leave a bank of old snow, then a strip of milky ice.
    float bank=1.-smoothstep(.2,3.4,shore.r+(ragged-.5)*7.+(wide.b-.5)*5.);
    pile=max(pile,bank*(.62+.5*ragged));
    float milk=1.-smoothstep(1.,13.,shore.r+(mid.g-.5)*9.+(wide.r-.5)*16.);
    body=mix(body,vec3(.40,.50,.50)*(.72+.5*fine.r)*(.55+.45*lit),milk*(.30+.42*smoothstep(.35,.65,mid.b*.6+fine.g*.4)));
    float ws=max(fwidth(pile),.012), snow=smoothstep(.40-ws*.5,.46+ws,pile), thickness=smoothstep(.42,.95,pile);
    // The rim, where plates broke and froze together again.
    float rough=texture2D(marks,p*.21).b*.6+texture2D(marks,p*.83).a*.4;
    float rimy=(1.-smoothstep(2.,11.,out_))*smoothstep(.36,.60,rough+.22*(1.-smoothstep(0.,5.,out_)));
    snow=max(snow,rimy);

    // ---- what blades leave, most of it near the camp and in the middle
    float busy=max(1.-smoothstep(14.,62.,length(p-vec2(-62.,14.))),.85*(1.-smoothstep(20.,120.,length(p-vec2(50.,95.)))));
    float some_=.25+.75*smoothstep(.35,.62,fine.b*.35+mid.r*.65), cut_=thin(marks,spun(p,.5)/9.7,0,4.5,9.7,.0016)*some_+thin(marks,spun(p,2.6)/15.1+.13,0,4.5,15.1,.0022)*(1.25-some_);
    white+=cut_*(.08+.46*busy)*(1.-smoothstep(20.,90.,far));
    // Farther away the cuts are a grey bloom on the ice.
    white+=busy*.05*smoothstep(8.,40.,far)*(.4+mid.g);
    float crumbs=texture2D(marks,spun(p,1.7)/5.3).g*(.25+.8*busy)*(.15+1.3*smoothstep(.45,.75,mid.g));
    white+=crumbs*.7*(1.-smoothstep(12.,50.,far));

    // ---- the mirror. Ice is not glass: the picture is drawn out upright, more when it is frosted.
    vec2 bend=(fine.ba-.5)*.010+(mid.ba-.5)*.022; float dull=.35+.65*smoothstep(.38,.70,mid.r*.5+wide.g*.5);
    vec2 at=vSeen.xy/vSeen.w+bend*vec2(.35,.8)*min(1.,3./far+.18);
    vec3 back=vec3(0.); float all=0.;
    for(int i=0;i<SMEAR;i++){
      float k=(float(i)+.5)/float(SMEAR)*2.-1., w=exp(-k*k*1.9);
      back+=textureLod(mirror,at+vec2(k*k*sign(k)*.12*smear.x,k*smear.y)*dull,1.4*dull).rgb*w; all+=w;
    }
    back*=vec3(.93,1.,1.)/all;
    float fresnel=.028+.972*pow(1.-up,5.); fresnel=mix(fresnel,.62,smoothstep(.55,1.,fresnel)*.35);
    float gloss=(1.-.55*min(1.,white*.6))*(.80+.20*(1.-dull));
    vec3 c=body*(1.-fresnel)+back*fresnel*gloss;
    // The low sun lies on the ice as a long soft path.
    vec3 h_=normalize(v+sunward), nn=normalize(vec3((fine.b-.5)*.10+(mid.b-.5)*.07,1.,(fine.a-.5)*.10+(mid.a-.5)*.07));
    float shine=pow(max(dot(nn,h_),0.),210.)*1.1+pow(max(dot(vec3(0.,1.,0.),h_),0.),38.)*.13;
    c+=vec3(1.,.78,.52)*shine*lit*(.25+.75*fresnel)*3.2*gloss;

    // Snow here is lit by the same numbers as the snow on land, see sevanWorld.js.
    vec3 dayS=vec3(.369,.459,.594), dayL=vec3(.987,.685,.376);
    vec3 day=dayS+dayL*.36*lit;
    c=mix(c,vec3(.90,.94,.97)*day*1.12,clamp(white,0.,.92));
    c=mix(c,vec3(.90,.94,.97)*day,powder*(1.-snow));
    vec4 small=mix(texture2D(grain,spun(p,.7)/2.9),vec4(.5),smoothstep(60.,220.,far)), tiny=mix(texture2D(grain,spun(p,2.9)/.61),vec4(.5),smoothstep(9.,45.,far)), midd=texture2D(grain,spun(p,2.2)/11.3);
    vec2 push=(small.ba-.5)*.62*.8+(tiny.ba-.5)*.62*.55+(midd.ba-.5)*.62*.8;
    push+=vec2(.37,-.93)*(texture2D(marks,(along+vec2(.12,.10))/vec2(15.,7.5)).b-texture2D(marks,along/vec2(15.,7.5)).b)*2.2*(1.-smoothstep(.75,1.1,pile));
    float ripple=dot(p,vec2(.37,.93))*2.6+texture2D(grain,spun(p,1.3)/47.).g*14.+midd.r*7.;
    push+=vec2(.37,.93)*cos(ripple)*.055*(1.-smoothstep(40.,160.,far));
    vec3 flake=mix(vec3(.80,.845,.90),vec3(.92,.94,.965),.35*(.5+.5*sin(ripple))+.65*midd.r);
    flake*=dayS+dayL*lit*max(0.,dot(normalize(vec3(-push.x,1.,-push.y)),sunward));
    c=mix(c,flake,snow*mix(.72,1.,thickness));
    gl_FragColor=vec4(throughAir(c,vSpot),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`

const waterFragment = `
  varying vec3 vSpot; varying vec4 vSeen; uniform sampler2D grain; uniform float time; uniform vec4 iceBox;
  #include <common>
  ${skyGLSL}
  ${brimGLSL}
  ${airGLSL}
  void main(){
    vec2 p=vSpot.xz; vec3 look=cameraPosition-vSpot; float far=length(look); vec3 v=look/far;
    float d=1e3;
    if(p.x>iceBox.x&&p.y>iceBox.y&&p.x<iceBox.z&&p.y<iceBox.w){ d=-broken(p,shoreAt(p).g); if(d<=0.) discard; }
    // Small waves from the south west. Far away they melt into one rough surface.
    vec2 w1=texture2D(grain,p/9.+time*vec2(.021,-.012)).ba-.5, w2=texture2D(grain,p/2.7+time*vec2(.05,-.022)).ba-.5, w3=texture2D(grain,p/47.+time*vec2(.006,-.004)).ba-.5;
    float calm=1.-smoothstep(4.,30.,d), soft=1.-smoothstep(60.,900.,far)*.7;
    vec2 slope=(w1*.34+w2*.24*(1.-smoothstep(20.,140.,far))+w3*.22)*soft*mix(1.,.12,calm);
    vec3 n=normalize(vec3(slope.x,1.,slope.y));
    vec3 r=reflect(-v,n); r.y=abs(r.y)+.03+.10*(1.-soft);
    float up=max(dot(n,v),.02), f=.02+.98*pow(1.-up,5.); f=min(f,.62);
    vec3 c=mix(vec3(.012,.052,.066),skyIn(r)*vec3(.62,.74,.86),f);
    c+=sunIn(r)*.30*f*(1.-calm*.5);
    // New grey ice along the edge, in thin plates.
    float plates=texture2D(marks,p*.07).b*.6+texture2D(marks,p*.31).a*.4, skin=(1.-smoothstep(2.,24.,d+(plates-.5)*26.));
    c=mix(c,mix(vec3(.17,.25,.28),vec3(.46,.56,.61),smoothstep(.45,.7,plates)),skin*.72);
    gl_FragColor=vec4(throughAir(c,vSpot),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`

// ---- the picture upside down -----------------------------------------------------------
function upsideDown(renderer, scene, phone, layer) {
  const eye = new T.PerspectiveCamera(), size = new T.Vector2(), matrix = new T.Matrix4(), half = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
  const target = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, samples: phone ? 0 : 4 })
  const from = new T.Vector3(), to = new T.Vector3(), up = new T.Vector3(), plane = new T.Plane(), cut = new T.Vector4(), q = new T.Vector4()
  let busy = false
  eye.layers.set(layer)
  return {
    target, matrix, eye,
    get busy() {
      return busy
    },
    draw(camera) {
      if (busy) return
      from.setFromMatrixPosition(camera.matrixWorld)
      if (from.y < 0.02) return
      renderer.getDrawingBufferSize(size)
      const share = phone ? 0.36 : 0.5, w = max(64, floor(size.x * share)), h = max(64, floor(size.y * share))
      if (target.width !== w || target.height !== h) target.setSize(w, h)
      camera.getWorldDirection(to)
      eye.position.set(from.x, -from.y, from.z)
      up.set(0, 1, 0).transformDirection(camera.matrixWorld)
      eye.up.set(up.x, -up.y, up.z)
      eye.lookAt(from.x + to.x, -from.y - to.y, from.z + to.z)
      eye.near = camera.near
      eye.far = camera.far
      eye.projectionMatrix.copy(camera.projectionMatrix)
      // People ask for this number to choose how finely they are drawn: coarser in the mirror.
      eye.fov = camera.fov * 2.6
      eye.updateMatrixWorld()
      matrix.copy(half).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse)
      // Nothing below the ice may get into the picture: the near side of the view is the ice.
      plane.setComponents(0, 1, 0, -0.004).applyMatrix4(eye.matrixWorldInverse)
      cut.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant)
      const e = eye.projectionMatrix.elements
      q.set((Math.sign(cut.x) + e[8]) / e[0], (Math.sign(cut.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14])
      cut.multiplyScalar(2 / cut.dot(q))
      e[2] = cut.x
      e[6] = cut.y
      e[10] = cut.z + 1
      e[14] = cut.w
      busy = true
      const before = renderer.getRenderTarget(), shadows = renderer.shadowMap.autoUpdate
      renderer.shadowMap.autoUpdate = false
      renderer.setRenderTarget(target)
      renderer.state.buffers.depth.setMask(true)
      renderer.clear()
      renderer.render(scene, eye)
      renderer.shadowMap.autoUpdate = shadows
      renderer.setRenderTarget(before)
      if (camera.viewport) renderer.state.viewport(camera.viewport)
      busy = false
    },
  }
}

export function sevanIce({ scene, renderer, ground, sky, grain, phone, layer }) {
  const { lines, marks } = pictures(phone), { snow, fine } = ground
  // How far the shore is and how far the open water, for every place of the inlet.
  const two = new Uint16Array(fine.w * fine.h * 2), half = T.DataUtils.toHalfFloat
  for (let j = 0; j < fine.h; j++)
    for (let i = 0; i < fine.w; i++) {
      const n = j * fine.w + i, x = fine.x0 + i * fine.cell, z = fine.z0 + j * fine.cell
      two[n * 2] = half(fine.data[n])
      two[n * 2 + 1] = half(max(-90, min(90, inside(brim, x, z))))
    }
  const shores = new T.DataTexture(two, fine.w, fine.h, T.RGFormat, T.HalfFloatType)
  shores.magFilter = shores.minFilter = T.LinearFilter
  shores.needsUpdate = true
  const mirror = upsideDown(renderer, scene, phone, layer)
  const share = {
    ...sky.share, lines: { value: lines }, marks: { value: marks }, grain: { value: grain },
    shores: { value: shores }, shoreBox: { value: new T.Vector4(fine.x0 - fine.cell / 2, fine.z0 - fine.cell / 2, 1 / (fine.w * fine.cell), 1 / (fine.h * fine.cell)) },
    seen: { value: mirror.matrix }, time: { value: 0 },
  }
  const x0 = -172, z0 = -196, x1 = 352, z1 = 462, cell = 16, p = [], index = []
  for (let z = z0; z < z1; z += cell)
    for (let x = x0; x < x1; x += cell) {
      let wet = false
      for (const a of [0, 0.5, 1]) for (const b of [0, 0.5, 1]) if (ground.offshore(x + a * cell, z + b * cell) > -6 && inside(brim, x + a * cell, z + b * cell) > -26) wet = true
      if (!wet) continue
      const n = p.length / 3
      p.push(x, 0, z, x + cell, 0, z, x, 0, z + cell, x + cell, 0, z + cell)
      index.push(n, n + 2, n + 1, n + 1, n + 2, n + 3)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setIndex(index)
  const material = new T.ShaderMaterial({
    lights: true,
    defines: phone ? { CURTAIN: 3, STACK: 2, SMEAR: 3 } : { CURTAIN: 7, STACK: 4, SMEAR: 7 },
    uniforms: {
      ...T.UniformsUtils.clone(T.UniformsLib.lights), ...share,
      mirror: { value: mirror.target.texture }, snowMap: { value: grey(snow.data, snow.w, snow.h) },
      snowBox: { value: new T.Vector4(snow.x0 - snow.cell / 2, snow.z0 - snow.cell / 2, 1 / (snow.w * snow.cell), 1 / (snow.h * snow.cell)) },
      bubbles: { value: new T.Vector3(spots.bubbles.x, spots.bubbles.z, spots.bubbles.r) },
      crack: { value: spots.crack.map((q) => new T.Vector2(q.x, q.z)) }, smear: { value: new T.Vector2(0.004, 0.02) }, ring: { value: 0 },
    },
    vertexShader: lakeVertex, fragmentShader: iceFragment,
  })
  const ice = new T.Mesh(g, material)
  ice.name = 'ice'
  ice.receiveShadow = true
  ice.frustumCulled = true
  ice.onBeforeRender = (r, s, camera) => {
    if (camera === mirror.eye || !camera.isPerspectiveCamera) return
    mirror.draw(camera)
    // The same angle, whatever the lens: about a degree and a half up and down.
    material.uniforms.smear.value.set(0.006, 0.026 * (45 / camera.fov))
  }
  scene.add(ice)

  // The open lake, out to where the earth bends away.
  const rings = [0, 260, 420, 700, 1200, 2200, 4200, 8600], round_ = phone ? 40 : 72, w = [], wi = []
  rings.forEach((r, j) => {
    for (let i = 0; i < round_; i++) {
      const a = (i / round_) * PI * 2
      w.push(300 + cos(a) * r, 0, 120 + sin(a) * r)
      if (j) {
        const b = (j - 1) * round_, o = j * round_, k = (i + 1) % round_
        wi.push(b + i, b + k, o + i, b + k, o + k, o + i)
      }
    }
  })
  const wg = new T.BufferGeometry()
  wg.setAttribute('position', new T.Float32BufferAttribute(w, 3))
  wg.setIndex(wi)
  const water = new T.Mesh(wg, new T.ShaderMaterial({
    side: T.DoubleSide, uniforms: { ...share, iceBox: { value: new T.Vector4(x0, z0, x1, z1) } },
    vertexShader: 'varying vec3 vSpot; varying vec4 vSeen; void main(){ vSpot=position; vSeen=vec4(0.); gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: waterFragment,
  }))
  water.name = 'water'
  water.frustumCulled = false
  scene.add(water)

  // Plates that the waves pushed over each other along the edge.
  const plates = []
  for (let i = 0; i < (phone ? 160 : 520); i++) {
    const k = floor(chance(i, 1, 120) * (brim.length - 1)), t = chance(i, 2, 120), a = brim[k], b = brim[k + 1]
    const x = a[0] + (b[0] - a[0]) * t - 5 + (chance(i, 3, 120) - 0.5) * 13, z = a[1] + (b[1] - a[1]) * t + (chance(i, 4, 120) - 0.5) * 9
    if (ground.offshore(x, z) < 1) continue
    const s = 0.35 + chance(i, 5, 120) ** 2 * 1.3, l = 0.8 + chance(i, 6, 120) * 0.3
    plates.push([x, 0.03 + s * 0.05, z, s, chance(i, 7, 120) * 6.3, 0.62 * l, 0.78 * l, 0.82 * l, 1, (chance(i, 8, 120) - 0.35) * 0.55])
  }
  const plate = merge([[new T.CylinderGeometry(1, 0.94, 0.12, 5, 1, true)], [new T.CircleGeometry(1, 5).rotateX(-PI / 2).rotateY(-PI / 2).translate(0, 0.06, 0)]])
  many(scene, plate, airy(new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }), undefined, 'plate'), plates, { name: 'plates' })

  return {
    ice, water, mirror, material,
    update(t) {
      share.time.value = t
      material.uniforms.ring.value *= 0.965
    },
    // The old crack answers when somebody crosses it.
    ring: () => (material.uniforms.ring.value = 1),
    dispose: () => mirror.target.dispose(),
  }
}

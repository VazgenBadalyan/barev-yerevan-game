import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { arrival, paint, std, shade } from './engine.js'
import { pianoFloor, pianoPost, pianoSite } from './babajanyanPlan.js'
import { winter } from './season.js'

// The pianist, his broken granite piano and the slab come from tools/arno.py,
// each once in full and once light. The vertex colours of the bronze are how
// open a place is, how far hands have polished it, how green it is, and what
// covers it: 0 metal, 0.5 cloth, 1 hair.
// Those of the stone are its colour (as a square root) and its polish.
// Metres at which the light version takes over.
export const swap = 38
const kit = `
varying vec3 castingPos;
float castHash(vec3 p){
  p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33);
  return fract((p.x+p.y)*p.z);
}
float castNoise(vec3 p){
 vec3 a=floor(p),v=fract(p);v=v*v*(3.-2.*v);
 vec3 s=vec3(1,0,0);
 return mix(mix(mix(castHash(a),castHash(a+s.xyy),v.x),mix(castHash(a+s.yxy),castHash(a+s.xxy),v.x),v.y),
 mix(mix(castHash(a+s.yyx),castHash(a+s.xyx),v.x),mix(castHash(a+s.yxx),castHash(a+1.),v.x),v.y),v.z);
}
// Detail finer than a triangle: leans the normal along a height h in metres.
vec3 castRelief(vec3 n, vec3 at, float h){
 vec3 a=dFdx(at),b=dFdy(at),u=cross(b,n),v=cross(n,a);float d=dot(a,u);
 return normalize(abs(d)*n-sign(d)*(dFdx(h)*u+dFdy(h)*v));
}
float castRidge(vec3 p){ return 1.-abs(2.*castNoise(p)-1.); }`
const near = `
   float closeup=1.-smoothstep(.0035,.013,length(fwidth(castingPos))), relief=0.;`
const bronze = {
  color: `
   #include <color_fragment>${near}
   float open=vColor.r, shine=vColor.g, broad=castNoise(castingPos*7.3), grain=.5, dark=1.;
   float hair=smoothstep(.7,.9,vColor.a), cloth=smoothstep(.2,.4,vColor.a)*(1.-hair);
   if(closeup>.01){
     vec3 p=castingPos;
     float curl=0.,crease=0.,cover=hair+cloth;
     grain=mix(.5,castNoise(p*118.),closeup);
     if(vColor.a>.1){
       vec3 bend=vec3(castNoise(p*19.),castNoise(p*19.+5.1),castNoise(p*19.+9.7));
       curl=castRidge(p*58.+2.3*bend); crease=castRidge(p*vec3(34.,6.,34.)+.9*bend); // short curls, thin wet cloth
     }
     relief=(1.-cover)*(.0011*castNoise(p*46.)+.0005*grain)+hair*.0055*curl*curl+cloth*(.0024*crease*crease+.0006*castNoise(p*90.));
     dark=mix(1.,mix(1.,.45+.75*curl,hair)*mix(1.,.62+.50*crease,cloth),closeup);
   }
   // Rain draws green lines down the coat, the hands of visitors keep the lap and the nose golden.
   float run=castNoise(castingPos*vec3(31.,2.1,31.));
   float green=clamp(vColor.b*(.35+.75*broad+.55*run*run),0.,1.);
   vec3 aged=mix(vec3(.070,.074,.082),vec3(.082,.146,.148),max(green,.55*cloth))*(.70+.42*broad+.15*(grain-.5));
   diffuseColor.rgb=mix(aged,vec3(.40,.295,.18)*(.90+.20*grain),shine*shine*(1.5-.5*shine))*(.09+.97*open*open)*dark;`,
  rough: `
   #include <roughnessmap_fragment>
   roughnessFactor=clamp(.54+.16*green+.16*(grain-.5)-.20*shine+.12*(1.-open)+.10*(hair+cloth),.27,.86);`,
  normal: `
   #include <normal_fragment_maps>
   if(closeup>.01) normal=castRelief(normal,-vViewPosition,relief*closeup);`,
}
const stone = {
  color: `
   diffuseColor.rgb=vColor.rgb*vColor.rgb;${near}
   // Three finishes: split granite (0), plain blocks (0.25) and mirror polish (1).
   float polish=vColor.a, split=1.-smoothstep(.03,.10,polish), granite=max(split,smoothstep(.3,.45,polish));
   float chip=.5, broad=castNoise(castingPos*2.1);
   if(closeup>.01){
     chip=castNoise(castingPos*136.); float quartz=castHash(floor(castingPos*190.));
     diffuseColor.rgb*=mix(1.,.44+.66*chip+.48*quartz,closeup*(.25+.75*granite));
     diffuseColor.rgb+=vec3(.060,.050,.046)*smoothstep(.72,.92,chip)*closeup*granite;
     if(split>.01){ float pit=castNoise(castingPos*52.); relief=split*(.011*pit+.004*chip); diffuseColor.rgb*=mix(1.,.62+.62*pit,split*closeup); }
   }
   diffuseColor.rgb*=(.86+.28*broad)*mix(vec3(1.),vec3(.88,1.02,1.12),smoothstep(.5,.9,polish)); // the sun of the game is warm, the slab is a cold dark red
   if(split>.01) diffuseColor.rgb*=mix(1.,.66+.68*castNoise(castingPos*23.),split*(1.-smoothstep(.02,.05,length(fwidth(castingPos)))));`,
  rough: `
   #include <roughnessmap_fragment>
   roughnessFactor=mix(.92,.15,polish)+.10*(chip-.5);`,
  normal: `
   #include <normal_fragment_maps>
   if(relief>0.) normal=castRelief(normal,-vViewPosition,relief*closeup);`,
}
function surface(name, code, metalness) {
  const m = std(0xffffff, { metalness, roughness: 0.5, vertexColors: true })
  m.customProgramCacheKey = () => 'arno-' + name
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 castingPos;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n castingPos=mat3(modelMatrix)*position;',
      )
    s.fragmentShader =
      kit +
      '\n' +
      s.fragmentShader
        .replace('#include <color_fragment>', code.color)
        .replace('#include <roughnessmap_fragment>', code.rough)
        .replace('#include <normal_fragment_maps>', code.normal)
  }
  return m
}

// Close to the monument the ground needs its real stones: big light squares with
// small dark ones between them. They are too fine for the canvas of the ground.
const stoneSize = 0.12
function floor() {
  const n = 10,
    map = paint(640, 640, (c, w) => {
      const s = w / n
      c.fillStyle = '#aaa090'
      c.fillRect(0, 0, w, w)
      const tint = (x, y, k) => Math.abs(Math.sin((((x % n) + n) % n) * 12.9 + (((y % n) + n) % n) * 78.2 + k) * 43758.5) % 1
      for (let i = -n; i < 2 * n; i++)
        for (let j = -n; j < 2 * n; j++) {
          const x = 2 * i - j,
            y = i + 2 * j
          if (x < -3 || y < -2 || x > n || y > n) continue
          for (const [u, v, size, light, spread] of [
            [x, y, 2, 141, 15],
            [x + 2, y, 1, 100, 16],
          ]) {
            const q = light + spread * (tint(u, v, size) - 0.5)
            c.fillStyle = `rgb(${q + 8},${q},${q - 9})`
            c.fillRect((u + 0.035) * s, (v + 0.035) * s, (size - 0.07) * s, (size - 0.07) * s)
          }
        }
      for (let i = 0; i < 9000; i++) {
        c.fillStyle = i % 2 ? '#0000000e' : '#ffffff10'
        c.fillRect(tint(i, 3, 1) * w, tint(7, i, i * 0.37) * w, 3, 2)
      }
    })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.setScalar(1 / (n * stoneSize))
  const shape = new T.Shape()
  pianoFloor(shape)
  // The shape is drawn flat with z as its second axis, so it has to look up.
  const g = new T.ShapeGeometry(shape, 9).rotateX(Math.PI / 2)
  g.index.array.reverse()
  g.attributes.normal.array.fill(0)
  for (let i = 0; i < g.attributes.normal.count; i++) g.attributes.normal.setY(i, 1)
  const m = std(0xffffff, { map, roughness: 0.93, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })
  // In winter it is swept like the walk round the lake: thin snow, the pattern stays visible.
  m.onBeforeCompile = (q) => {
    q.uniforms.winter = winter
    q.fragmentShader = 'uniform float winter;\n' + q.fragmentShader.replace(
      '#include <map_fragment>',
      '#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6,.69,.8)*(.72+.5*diffuseColor.g),winter*.5);',
    )
  }
  const mesh = new T.Mesh(g, m)
  mesh.position.y = 0.007
  mesh.receiveShadow = true
  return mesh
}
// The lamp post behind the monument is painted with a stave, keys and small dancers.
const cream = [0.3, 4.3]
function lamps() {
  const { x, z, side, height } = pianoPost,
    tall = 1024,
    patch = 24
  const map = paint(256, tall, (c, w, h) => {
    const long = cream[1] - cream[0],
      up = (h - patch) / long
    c.fillStyle = '#656d77'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#76787b'
    c.fillRect(w / 2, h - patch, w / 2, patch)
    for (const face of [0, 1]) {
      c.save()
      c.translate((face * w) / 2, 0)
      c.scale(w / 2 / side, up) // from here on in metres, down from the top of the paint
      c.fillStyle = '#c8ba97'
      c.fillRect(0, 0, side, long)
      c.fillStyle = c.strokeStyle = '#262322'
      for (let y = 1.02; y < 3.1; y += 0.052) c.fillRect(0, y, side, 0.006)
      for (let y = 2.02; y < 2.62; y += 0.075) c.fillRect(face ? 0 : side * 0.42, y, side * 0.58, 0.04)
      const dot = (u, y, r) => {
        c.beginPath()
        c.ellipse(u, y, r, r * 0.8, -0.4, 0, 7)
        c.fill()
      }
      const line = (width, ...p) => {
        c.lineWidth = width
        c.beginPath()
        c.moveTo(p[0], p[1])
        for (let i = 2; i < p.length; i += 4) c.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3])
        c.stroke()
      }
      // Dancers above, birds and notes below.
      for (const [y, k] of [[0.16, 1], [0.38, -1], [0.6, 1], [0.84, -1], [2.8, 1]]) {
        const u = 0.105 + k * (face ? -0.02 : 0.02)
        dot(u + 0.02 * k, y - 0.07, 0.017)
        line(0.017, u + 0.015 * k, y - 0.05, u, y - 0.02, u - 0.01 * k, y + 0.02, u - 0.04 * k, y + 0.03, u - 0.035 * k, y + 0.085)
        line(0.013, u - 0.01 * k, y + 0.02, u + 0.05 * k, y + 0.03, u + 0.035 * k, y + 0.08)
        line(0.012, u - 0.05 * k, y - 0.055, u, y - 0.045, u + 0.06 * k, y - 0.012)
      }
      for (const [y, u] of [[1.18, 0.06], [1.34, 0.14], [1.5, 0.08], [3.02, 0.13], [3.25, 0.07]]) {
        dot(u, y, 0.022)
        c.fillRect(u + 0.013, y - 0.13, 0.008, 0.13)
        line(0.014, u + 0.016, y - 0.13, u + 0.03, y - 0.08, u + 0.05, y - 0.075)
      }
      // The treble clef.
      line(0.014, 0.085, 1.94, 0.045, 1.87, 0.1, 1.85, 0.16, 1.88, 0.11, 1.94, 0.03, 1.95, 0.05, 1.84, 0.12, 1.75, 0.105, 1.69, 0.08, 1.7, 0.09, 1.78, 0.12, 1.92, 0.115, 1.99, 0.1, 2.03, 0.075, 2)
      c.restore()
    }
  })
  // The strip below the paint holds two plain colours: the post and the lamps.
  const from = patch / tall
  const plain = (g, y, u) => {
    const at = g.attributes.uv
    for (let i = 0; i < at.count; i++) at.setXY(i, u, from / 2)
    return g.toNonIndexed().translate(x, y, z)
  }
  const paper = new T.BoxGeometry(side, cream[1] - cream[0], side)
  const at = paper.attributes.uv
  for (let i = 0; i < at.count; i++) at.setXY(i, (at.getX(i) + (i >> 2 > 3 ? 1 : 0)) / 2, from + 0.002 + at.getY(i) * (0.996 - from))
  const pieces = [
    paper.toNonIndexed().translate(x, (cream[0] + cream[1]) / 2, z),
    plain(new T.BoxGeometry(side + 0.004, cream[0], side + 0.004), cream[0] / 2, 0.25),
    plain(new T.BoxGeometry(side, height - cream[1], side), (cream[1] + height) / 2, 0.25),
  ]
  // Two cone lamps and two floodlights.
  for (const [u, v] of [[-0.42, 0.05], [0.4, -0.14]])
    pieces.push(plain(new T.CylinderGeometry(0.03, 0.28, 0.4, 14).translate(u, 0, v), 6.12, 0.75))
  for (const [u, y, v, turn] of [[-0.3, 5.66, 0.05, 0.35], [-0.27, 6.68, 0, -0.3], [0.02, 6.08, 0.3, 0]])
    pieces.push(plain(new T.BoxGeometry(0.36, 0.28, 0.26).rotateZ(turn).translate(u, 0, v), y, 0.75))
  const mesh = new T.Mesh(mergeGeometries(pieces), std(0xffffff, { map, roughness: 0.62, metalness: 0.05 }))
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}

export function pianoMemorial() {
  const group = new T.Group()
  group.name = 'Առնո Բաբաջանյան · Swan Lake'
  group.position.set(pianoSite.origin.x, 0, pianoSite.origin.z)
  group.rotation.y = -pianoSite.angle
  group.add(floor(), lamps())
  const materials = { figure: surface('bronze', bronze, 0.42), stone: surface('granite', stone, 0.04) }
  arrival('babajanyan', ({ scene }) => {
    const lod = new T.LOD()
    for (const [level, from] of [
      ['near', 0],
      ['far', swap],
    ]) {
      const part = new T.Group()
      for (const name of ['figure', 'stone']) {
        const piece = scene.getObjectByName(name + '-' + level).clone()
        piece.material = materials[name]
        piece.castShadow = piece.receiveShadow = true
        part.add(piece)
      }
      lod.addLevel(part, from, 0.06)
    }
    group.add(lod)
  })
  // Soft shadows where the slab and the plate of the leg meet the paving.
  for (const [x, z, w, d, turn] of [
    [-1.05, -0.35, 6.3, 3.4, -0.12],
    [4.3, -0.2, 1.35, 1.35, 0.3],
  ]) {
    const p = pianoSite.world(x, z)
    shade(p.x, 0.01, p.z, w, d, -pianoSite.angle + turn)
  }
  return group
}

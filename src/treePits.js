import * as T from 'three'
import { size, east, south } from './streets.js'
import { surfaceHeight } from './surfaceHeight.js'
import { bindCover, coverGLSL, meadowGLSL } from './groundCover.js'
import { bindLamps, lightFieldGLSL } from './streetLighting.js'
import { evening } from './squareShow.js'
import { winter } from './season.js'

// Every tree in paving stands in a round bed of soil with a low granite edge.
// The painted tile decides: trees in grass or open soil have no bed, and a bed
// that reaches a lawn or the road ends there.
const range = { full: 110, compact: 60 }
const sides = 24
const edge = 0.1

// The roots spread to 3.6% of the height in the widest of the tree models.
export function pitSize(h) {
  const root = Math.min(0.5, Math.max(0.12, h * 0.036))
  return { root, radius: Math.min(1.05, Math.max(0.62, root + 0.42)) }
}

// Rings from the trunk outward: share of the soil radius, metres beyond it,
// height, slope of the normal, stone or soil. The bed is a little higher than
// the paving slabs, so they never show through.
const rings = [
  [0, 0, 0.062, 0, 0],
  [0.55, 0, 0.05, 0.05, 0],
  [1, 0, 0.034, 0.05, 0],
  [1, 0, 0.034, -1, 1],
  [1, 0.012, 0.062, -0.4, 1],
  [1, edge - 0.015, 0.062, 0.4, 1],
  [1, edge, 0.048, 1, 1],
  [1, edge, -0.03, 1, 1],
]

// Sites are [x, z, height of the tree, lift]. A lift is the height of a terrace
// that somebody built over the street tile.
export function pitGeometry(ground, sites) {
  const position = [], normal = [], pit = [], look = [], index = []
  for (const [x, z, h, lift = 0] of sites) {
    const { root, radius } = pitSize(h)
    const start = position.length / 3
    for (const [share, beyond, y, slope, stone] of rings) {
      const r = radius * share + beyond
      for (let k = 0; k < sides; k++) {
        const a = (k / sides) * Math.PI * 2, u = Math.cos(a), v = Math.sin(a)
        const px = x + u * r, pz = z + v * r
        position.push(px, surfaceHeight(ground, px, pz) + lift + y, pz)
        const up = Math.sqrt(1 - slope * slope)
        normal.push(u * slope, up, v * slope)
        pit.push(x, z, root, lift)
        look.push(stone, radius)
      }
    }
    for (let j = 0; j < rings.length - 1; j++) {
      if (rings[j][4] !== rings[j + 1][4]) continue
      for (let k = 0; k < sides; k++) {
        const a = start + j * sides + k, b = start + j * sides + ((k + 1) % sides)
        if (j) index.push(a, b, a + sides)
        index.push(b, b + sides, a + sides)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  g.setAttribute('pit', new T.Float32BufferAttribute(pit, 4))
  g.setAttribute('look', new T.Float32BufferAttribute(look, 2))
  g.setIndex(index)
  g.computeBoundingSphere()
  return g
}

const paintGLSL = `
  uniform sampler2D pitMask;
  uniform vec3 pitFrame;
  vec3 paintAt(vec2 p){
    vec2 q=(p-pitFrame.xy)*pitFrame.z;
    return textureLod(pitMask,vec2(q.x,1.-q.y),0.).rgb;
  }
  // Grass or bare soil, by the same rules that draw the ground.
  bool plantedAt(vec2 p){
    vec3 c=paintAt(p);
    return bareLand(c)||grassGrowth(c,summerIndex(p))>.35;
  }
  bool asphaltAt(vec2 p){
    vec3 c=paintAt(p);
    return c.b>c.r&&c.r<.235;
  }
`

function pitMaterial(uniforms, textures, holes) {
  const m = new T.MeshStandardMaterial({
    map: textures.grass_ground, normalMap: textures.grass_ground_n,
    roughness: 0.95, polygonOffset: true, polygonOffsetUnits: -1,
  })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms)
    bindCover(s, east, south)
    bindLamps(s)
    s.vertexShader = `
      attribute vec4 pit;
      attribute vec2 look;
      varying vec2 streetUV;
      varying vec4 bed;
      varying vec3 bedLook;
    ` + coverGLSL + meadowGLSL + paintGLSL + s.vertexShader.replace('#include <begin_vertex>', `
      // The whole foot of the trunk has to stand in the green, not just its middle.
      float root=pit.z+.08;
      bool planted=pit.w<.03&&plantedAt(pit.xy)
        &&plantedAt(pit.xy+vec2(root,0.))&&plantedAt(pit.xy-vec2(root,0.))
        &&plantedAt(pit.xy+vec2(0.,root))&&plantedAt(pit.xy-vec2(0.,root));
      vec3 transformed=planted?vec3(pit.x,position.y,pit.y):position;
      streetUV=position.xz;
      bed=vec4(position.xz-pit.xy,pit.zw);
      // Trees in a parking lot keep a whole bed. Others stop at the road.
      bedLook=vec3(look,float(pit.w>.03||asphaltAt(pit.xy)));
      vMapUv=streetUV*.31;
      vNormalMapUv=vMapUv;
    `)
    s.fragmentShader = `
      uniform float dusk, winter;
      varying vec2 streetUV;
      varying vec4 bed;
      varying vec3 bedLook;
    ` + coverGLSL + meadowGLSL + lightFieldGLSL + paintGLSL + s.fragmentShader.replace('#include <map_fragment>', `
      if(bed.w<.03&&plantedAt(streetUV))discard;
      if(bedLook.z<.5&&asphaltAt(streetUV))discard;
      ${holes}
      float away=length(bed.xy);
      vec3 dust=texture2D(map,vMapUv).rgb;
      if(bedLook.x>.5){
        // Twelve curved granite stones with thin joints.
        float turn=atan(bed.y,bed.x)*${(12 / (2 * Math.PI)).toFixed(5)};
        float gap=abs(fract(turn)-.5)*away*${((2 * Math.PI) / 12).toFixed(5)};
        float wide=.006+fwidth(away);
        float joint=smoothstep(away*${(Math.PI / 12).toFixed(5)}-wide,away*${(Math.PI / 12).toFixed(5)},gap);
        joint*=1.-smoothstep(.02,.06,fwidth(away));
        float tone=.9+.2*meadowHash(floor(vec2(turn,1.))+floor(streetUV*.2));
        tone*=.9+.2*meadowNoise(streetUV*90.)*(1.-smoothstep(.004,.02,fwidth(away)));
        diffuseColor.rgb=vec3(.40,.355,.315)*tone*(1.-.6*joint);
      }else{
        diffuseColor.rgb=vec3(.215,.158,.098)*clamp(dust*vec3(5.81,7.46,14.73),.45,1.6);
        diffuseColor.rgb*=.82+.36*meadowNoise(streetUV*5.);
        // Shade at the roots and below the stone edge.
        diffuseColor.rgb*=.58+.42*smoothstep(bed.z*.8,bed.z+.22,away);
        diffuseColor.rgb*=1.-.35*smoothstep(bedLook.y-.09,bedLook.y,away);
      }
      if(winter>0.){
        vec3 ice=vec3(.72,.83,.96)*clamp(.67+.38*dust.g,.56,1.18);
        diffuseColor.rgb=mix(diffuseColor.rgb,ice,winter*.6*clamp(.66+.45*dust.r,.43,1.));
      }
      if(dusk>0.)totalEmissiveRadiance+=dusk*diffuseColor.rgb*vec3(.92,.65,.36)*.67*streetLight(streetUV);
    `).replace('#include <normal_fragment_maps>', `
      if(bedLook.x<.5){
        #include <normal_fragment_maps>
      }
    `)
  }
  return m
}

// Trees that were built one by one, outside the street tiles. Pots, stairs and
// upper terraces are too high above the street to need a bed.
export function plantedSites(planted, slot) {
  const sites = [], p = new T.Vector3()
  const { ground, i, j } = slot
  for (const o of planted) {
    if (!o.userData.ht) continue
    o.getWorldPosition(p)
    if (Math.floor(p.x / size) !== i || Math.floor(p.z / size) !== j) continue
    const lift = p.y - surfaceHeight(ground, p.x, p.z)
    if (lift > -0.5 && lift < 0.25) sites.push([p.x, p.z, o.userData.ht * o.scale.y, Math.max(0, lift - 0.012)])
  }
  return sites
}

export function treePits(scene, tiles, border, textures, planted, holes = '') {
  const pool = []
  function batch() {
    const pitMask = { value: null }, pitFrame = { value: new T.Vector3() }
    const mesh = new T.Mesh(new T.BufferGeometry(),
      pitMaterial({ pitMask, pitFrame, dusk: evening, winter }, textures, holes))
    mesh.name = 'tree pits'
    mesh.receiveShadow = true
    mesh.visible = false
    scene.add(mesh)
    const made = { mesh, pitMask, pitFrame, slot: null, count: 0, trees: 0 }
    pool.push(made)
    return made
  }
  function fill(q, slot) {
    const { ground } = slot
    const sites = [...slot.wood, ...plantedSites(planted, slot)]
      .map(([x, z, h, lift], k) => [x, z, h, k < slot.wood.length ? 0 : lift])
    q.mesh.geometry.dispose()
    q.mesh.geometry = pitGeometry(ground, sites)
    Object.assign(q, { slot, count: sites.length, trees: planted.length })
    q.pitFrame.value.set(ground.position.x - size / 2 - border, ground.position.z - size / 2 - border,
      1 / (size + border * 2))
  }
  return (p, compact) => {
    const reach = compact ? range.compact : range.full
    const near = new Map()
    if (p) {
      const early = reach + 24
      for (let i = Math.floor((p.x - early) / size); i <= Math.floor((p.x + early) / size); i++)
        for (let j = Math.floor((p.z - early) / size); j <= Math.floor((p.z + early) / size); j++) {
          const slot = tiles.get(i * 2000 + j)
          if (!slot) continue
          const d = Math.hypot(Math.max(i * size - p.x, 0, p.x - (i + 1) * size),
            Math.max(j * size - p.z, 0, p.z - (j + 1) * size))
          if (d < early) near.set(slot, d)
        }
    }
    for (const q of pool) {
      if (near.has(q.slot)) continue
      q.slot = q.pitMask.value = null
      q.mesh.visible = false
    }
    // Build the nearest missing tile. One per picture.
    let next, nearest = Infinity
    for (const [slot, d] of near) {
      const q = pool.find((q) => q.slot === slot)
      if (d < nearest && q?.trees !== planted.length) {
        nearest = d
        next = { slot, q }
      }
    }
    if (next) fill(next.q ?? pool.find((q) => !q.slot) ?? batch(), next.slot)
    for (const q of pool) {
      if (!q.slot) continue
      q.pitMask.value = q.slot.ground.material.map
      q.mesh.visible = q.count > 0 && near.get(q.slot) < reach
    }
  }
}

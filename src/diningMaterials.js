import * as T from 'three'
import { std, flat, paint, paintNow, textures, PI, TAU, rnd } from './engine.js'
import { lavash } from './sites.js'
export function fabrics() {
  function material(tile, color = 0xffffff, repeat = [1, 1], light = 0) {
    const map = paint(512, 512, (c, w, h) => {
      const image = textures.dining.image,
        s = image.width / 3
      // Different finishes on the same wood grain.
      if (tile === 4) c.filter = 'saturate(50%)'
      if (tile === 0) c.filter = 'grayscale(94%) brightness(128%)'
      if (tile === 1) c.filter = 'saturate(44%) brightness(120%)'
      if (tile === 3) c.filter = 'saturate(37%)'
      c.drawImage(image, (tile % 3) * s + 4, Math.floor(tile / 3) * s + 4, s - 8, s - 8, 0, 0, w, h)
    })
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.repeat.set(...repeat)
    return std(color, {
      map,
      roughness: 0.76,
      emissiveMap: map,
      emissive: 0xffcc92,
      emissiveIntensity: light,
    })
  }
  const stone = material(0, 0xc6c0c8, [1, 1]),
    oak = material(4, 0xd4c7bd),
    floor = material(1, 0xc4bbae, [5.7, 4.3]),
    teal = material(2, 0xadb5a5),
    plaster = material(3, 0xefe6dc),
    canvas = material(5, 0x427b8d, [2, 1], 0.38)
  const gallery = material(7, 0xece5d7, [1, 1], 0.16),
    wine = material(6, 0xefc695, [1, 1], 0.38),
    pantry = material(8, 0xfff7ef, [1, 1], 0.54)
  const boards = material(4, 0xeee3dc, [1, 1], 0.28)
  boards.emissive.setHex(0xd1dbf2)
  const lantern = std(0xe0dbda, { emissive: 0x797680 })
  stone.emissive.setHex(0xc8d6fa)
  stone.emissiveIntensity = 0.276
  canvas.emissive.setHex(0x357780)
  canvas.emissiveMap = null
  canvas.emissiveIntensity = 0.753
  floor.roughness = 0.345
  const glass = std(0xb2cfdb, {
    transparent: true,
    opacity: 0.155,
    depthWrite: false,
    roughness: 0.075,
    metalness: 0.66,
    side: T.DoubleSide,
    envMapIntensity: 2.4,
  })
  const frontGlass = glass.clone()
  frontGlass.opacity = 0.42
  frontGlass.color.setHex(0x43515c)
  const amber = flat(0xffdf92)
  amber.color.multiplyScalar(2)
  const glow = flat(0xffc269, {
    transparent: true,
    opacity: 0.38,
    blending: T.AdditiveBlending,
    depthWrite: false,
    map: paint(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
      g.addColorStop(0, 'white')
      g.addColorStop(0.25, '#ffffff5d')
      g.addColorStop(0.56, '#ffffff16')
      g.addColorStop(1, '#ffffff00')
      c.fillStyle = g
      c.fillRect(0, 0, 128, 128)
    }),
  })
  const paving = std(0xbfb3aa, {
    map: paintNow(768, 768, (c, w, h) => {
      c.fillStyle = '#6e655d'
      c.fillRect(0, 0, w, h)
      for (let k = 0; k < 2; k++)
        for (let j = 0; j < 2; j++)
          for (let i = 0; i < 9; i++) {
            const radius = i * 24,
              n = Math.max(1, Math.round((TAU * (radius + 14)) / 33))
            for (let q = 0; q < n; q++) {
              const start = (TAU * (q + i * 0.5)) / n
              c.beginPath()
              c.arc(k * 384 + 192, j * 384 + 192, radius + 23, start + 0.003, start + TAU / n - 0.003)
              c.arc(k * 384 + 192, j * 384 + 192, radius, start + TAU / n - 0.003, start + 0.003, true)
              c.fillStyle = [1, 6, 8].includes(i)
                ? 'hsl(230 6% ' + rnd(32, 44) + '%)'
                : 'hsl(30 23% ' + rnd(53, 69) + '%)'
              c.fill()
            }
          }
      for (let i = 0; i < 78000; i++) {
        c.fillStyle = i % 2 ? '#ffe7ce2b' : '#13131232'
        c.fillRect(rnd(0, w), rnd(0, h), 1.6, 1.6)
      }
    }),
  })
  paving.map.wrapS = paving.map.wrapT = T.RepeatWrapping
  paving.map.repeat.set(5, 2)
  const woven = std(0xdfb47c, {
    side: T.DoubleSide,
    emissive: 0xffcd80,
    emissiveIntensity: 0.53,
    alphaTest: 0.3,
    map: paint(512, 256, (c, w, h) => {
      for (let i = 0; i < 43; i++) {
        c.fillStyle = i % 2 ? '#b88153' : '#fad697'
        c.fillRect(0, i * 5.95, w, 2.67)
      }
      c.fillStyle = '#ad713d'
      for (let i = 0; i < 52; i++) c.fillRect((i * w) / 52, 0, 3, h)
    }),
  })
  return {
    lantern,
    boards,
    stone,
    oak,
    floor,
    teal,
    plaster,
    canvas,
    gallery,
    wine,
    pantry,
    glass,
    frontGlass,
    amber,
    glow,
    paving,
    woven,
  }
}

// Apply pools of warm pendant light in restaurant space, without adding a
// long list of dynamic light sources to every shader across the entire map.
export function roomLight(o) {
  const lit = new Map()
  o.traverse((obj) => {
    if (!obj.material?.isMeshStandardMaterial) return
    const src = obj.material
    if (lit.has(src)) {
      obj.material = lit.get(src)
      return
    }
    const m = src.clone(),
      before = src.onBeforeCompile,
      key = src.customProgramCacheKey()
    m.customProgramCacheKey = () => key + '-dining-light'
    m.onBeforeCompile = (s, r) => {
      before.call(src, s, r)
      s.fragmentShader = s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    vec3 rel=cameraPosition-vViewPosition*mat3(viewMatrix)-vec3(${lavash.origin.x},0.,${lavash.origin.z});
    vec3 room=vec3(dot(rel.xz,vec2(-.7243,-.6895)),rel.y,dot(rel.xz,vec2(.6895,-.7243)));
    vec2 offset=mod(room.xz+vec2(1.55,1.3),vec2(3.1,3.65))-vec2(1.55,1.825);
    float center=length(room.xz-vec2(0.,-9.24));
    vec3 nWorld=normal*mat3(viewMatrix);
    vec3 n=vec3(dot(nWorld.xz,vec2(-.7243,-.6895)),nWorld.y,dot(nWorld.xz,vec2(.6895,-.7243)));
    vec3 bulb=vec3(-offset.x,2.4-room.y,-offset.y);
    vec3 hostLamp=vec3(.22,2.1,-9.16)-room;
    float pool=exp(-dot(offset,offset)*.63)*max(.03,dot(n,normalize(bulb)));
    float key=exp(-center*center*.82)*max(0.,dot(n,normalize(hostLamp)));
    float rim=max(0.,dot(n,vec3(-.757,.451,-.46)));
    float edging=smoothstep(0.,1.6,room.y);
    float spill=exp(-abs(room.z)*.52);
    float corners=smoothstep(.0,1.22,min(12.97+room.z,min(room.x+11.29,5.43-room.x)));
    vec3 baseColor=diffuseColor.rgb;
    vec3 lit=outgoingLight*vec3(.44,.436,.426)*(.66+.34*edging);
    lit+=baseColor*vec3(1.,.742,.596)*(.052+.771*pool+key*.61);
    lit+=baseColor*vec3(.44,.59,.77)*(.3*rim+spill*max(.35,n.z));
    lit*=.74+.26*corners;
    lit+=baseColor*vec3(.19,.105,.053)*smoothstep(1.02,1.39,room.y);
    #ifdef USE_SKINNING
      // Keep the highlights in the eyes without blowing out cheeks and pale clothing.
      lit*=vec3(.89,.863,.834);
    #endif
    // Cooler daylight reaches across the floor from the tall front panes.
    float pane=1.-smoothstep(.954,1.139,abs(mod(room.x+1.644-room.z*.204,3.283)-1.641));
    float window=exp(min(0.,room.z)*.25)*smoothstep(-12.,-1.,room.z);
    lit+=baseColor*vec3(.411,.538,.69)*window*(.64+.73*pane)*max(.394,n.z);
    if(room.y<.061&&room.z<0.){
      float low=exp(room.z*.47)*pane;
      lit+=vec3(.196,.271,.324)*low;
      lit+=vec3(.176,.119,.061)*pow(pool,2.)*.253;
    }
    float terrace=(1.-smoothstep(2.2,4.4,room.z))*smoothstep(0.,.37,room.z)*(1.-smoothstep(3.,4.28,room.y));
    outgoingLight=mix(lit,outgoingLight,smoothstep(-.67,.27,room.z))*(1.-.37*terrace);
    #include <opaque_fragment>`,
      )
    }
    lit.set(src, m)
    obj.material = m
  })
}

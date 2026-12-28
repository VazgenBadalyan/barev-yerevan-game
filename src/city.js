import { inCentre } from './sites.js'
import { evening } from './squareShow.js'
import { venues } from './avenue.js'
import { sculptures, cat } from './art.js'
import { lawnGreen, lowerGarden } from './cascadeGarden.js'
import * as T from 'three'
import { skyGLSL, skyUniforms } from './air.js'
import {
  phone,
  textures,
  mat,
  box,
  cyl,
  shade,
  solid,
  beginProp,
  endProp,
  tree,
  mesh,
  std,
  cone,
  PI,
  TAU,
  rnd,
  pick,
  paint, paintNow,
  label,
  decal,
} from './engine.js'
import { cascade, flowers, lamp, pool, bench, fountains } from './cascade.js'
import { mountainStrip, wholePhoto } from './mountainStrip.js'
import ridge from './ridge.json'

export const blocks = []
export const parks = [
  [32, 25],
  [76, 35],
  [132, 40],
]
export const roads = [11, 54, 102, 162]
const names = [
  'ՍՈՒՐՃ  •  COFFEE',
  'ԱՐԱՐԱՏ',
  'ԳԻՆԻ  •  WINE',
  'ԾԱՂԻԿՆԵՐ',
  'ԵՐԵՎԱՆ',
  'ՀԱՑԱՏՈՒՆ',
  'ԿԱՍԿԱԴ',
  'ՄԵՂՐ',
  'HAYK RECORDS',
  'ԳՐՔԵՐ  •  BOOKS',
  'TAMANYAN',
  'LAVASH',
]
let signs = [],
  windowMat,
  storefront
function facades() {
  signs = names.map((s, i) => label(s, ['#492322', '#1c332e', '#2e3033'][i % 3]))
  const interior = paint(1024, 1024, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#202730')
    g.addColorStop(0.52, '#5d4a3d')
    g.addColorStop(1, '#231f21')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    for (let x of [166, 499, 839]) {
      c.fillStyle = '#1e1716'
      c.fillRect(x, 0, 5, 260)
      c.fillStyle = '#efb467'
      c.beginPath()
      c.arc(x, 249, 63, Math.PI, 2 * Math.PI)
      c.fill()
      c.fillStyle = '#fff5dc'
      c.fillRect(x - 56, 247, 112, 7)
      let a = c.createRadialGradient(x, 260, 5, x, 260, 172)
      a.addColorStop(0, '#ffc1739c')
      a.addColorStop(1, '#dc913700')
      c.fillStyle = a
      c.fillRect(x - 180, 75, 360, 360)
    }
    for (const h of [469, 618, 741]) {
      c.fillStyle = '#2a211c'
      c.fillRect(0, h, w, 32)
      for (let j = 0; j < 23; j++) {
        c.fillStyle = ['#8a734f', '#382a26', '#544b32', '#bb8762'][j % 4]
        c.fillRect(j * 45 + 6, h - 53, 25, 54)
        c.fillRect(j * 45 + 12, h - 71, 13, 21)
      }
    }
    c.fillStyle = '#9fc2e128'
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(718, 0)
    c.lineTo(397, 1024)
    c.lineTo(0, 1024)
    c.fill()
    c.fillStyle = '#15191b'
    for (let j of [0, 490, 984]) c.fillRect(j, 0, 40, 1024)
    c.fillRect(0, 796, w, 228)
  })
  storefront = std(0xffffff, {
    map: interior,
    roughness: 0.31,
    metalness: 0.25,
    emissiveMap: interior,
    emissive: 0xa68c72,
  })
  const tex = paintNow(1024, 1024, (c, w, h) => {
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 5; j++) {
        let x = (j * w) / 5,
          y = (i * h) / 6
        c.fillStyle = pick(['#edddd2', '#f0e0d0', '#eee3de', '#e1cbbc'])
        c.fillRect(x, y, w / 5, h / 6)
        c.fillStyle = '#ba9f8d'
        c.fillRect(x + 45, y + 17, 122, 125)
        c.fillStyle = '#f1e7df'
        c.fillRect(x + 47, y + 19, 116, 120)
        c.fillStyle = pick(['#414551', '#232731', '#546272', '#30333b', '#76818a', '#393c40'])
        c.fillRect(x + 52, y + 24, 105, 110)
        c.fillStyle = '#16151e9f'
        c.fillRect(x + 52, y + 24, 105, 17)
        if (rnd() < 0.45) {
          c.fillStyle = '#edddba70'
          c.fillRect(x + 52, y + 24, 105, rnd(19, 104))
        }
        c.fillStyle = '#dacbc2'
        c.fillRect(x + 52, y + 54, 105, 4)
        c.fillRect(x + 102, y + 24, 5, 110)
        c.fillStyle = '#8e8079'
        c.fillRect(x + 40, y + 138, 130, 10)
      }
  })
  windowMat = std(0xffffff, { map: tex })
}
function plazaBlock(x, z, w, d, floors, dir, idx) {
  const h = floors * 3.16 + 4,
    face = x - dir * w * 0.5
  const tint = pick([0xe09a75, 0xe59571, 0xc97c62, 0xe5aa8f, 0xf2b58e, 0xeeaf87, 0xb27b6c])
  blocks.push([x, z, w, d])
  solid(x, z, w, d, 0, h)
  box(mat.wall, x, h / 2, z, w, h, d, tint)
  for (let sign of [-1, 1]) {
    box(windowMat, x, h / 2, z + sign * (d * 0.5 + 0.02), w, 0.994 * h, 0.04, tint, 0, sign < 0 ? PI : 0)
  }
  for (const j of [3.8, h - 0.56, h - 0.08])
    box(mat.wall, x, j, z, w + 0.61, 0.27, d + 0.32, j === 3.8 ? 0xb88868 : 0xeee0cc)
  box(0x895f54, x, h + 0.3, z, w + 0.22, 0.47, d + 0.25)
  box(0x534b4a, x, h + 0.98, z + 2, w * 0.57, 1.26, d * 0.48)
  for (let side of [1, -1]) {
    const fx = x - side * w * 0.5
    const b = (m, u, Y, Z, W, H, D) => box(m, fx - side * u, Y, z + Z, W, H, D)
    for (let col = 0; col < 6; col++) {
      const l = ((col - 2.5) * d) / 6
      b(storefront, 0.035, 1.78, l, 0.11, 3, d / 6 - 0.42)
      for (let j = 0; j < floors; j++) {
        const y = 5.4 + j * 3.16
        const balcony = (col === 1 || col === 4) && j < floors - 1
        b(0x664535, 0.04, y, l, 0.13, 2.24, 1.72)
        b(0xf5dac1, 0.105, y, l, 0.065, 2, 1.56)
        b(pick([0x3e4a57, 0x594f50, 0x283440, 0x696568]), 0.164, y, l, 0.07, 1.83, 1.42)
        b(0xe8c8af, 0.21, y, l, 0.07, 1.9, 0.065)
        b(0xe8c8af, 0.21, y + 0.42, l, 0.07, 0.065, 1.46)
        b(0xf3c8a7, 0.22, y - 1.12, l, 0.47, 0.16, 1.88)
        if (balcony) {
          b(0xf3cfaf, 0.54, y - 1.16, l, 1.44, 0.18, 2.72)
          b(mat.dark, 1.19, y - 0.34, l, 0.07, 0.074, 2.69)
          for (let k = -6; k <= 6; k++) b(mat.dark, 1.19, y - 0.72, l + k * 0.21, 0.037, 0.82, 0.04)
          for (const k of [-1, 1]) b(mat.dark, 0.56, y - 0.34, l + k * 1.29, 1.2, 0.07, 0.07)
          if (rnd() < 0.52) {
            b(0x984733, 0.87, y - 0.89, l, 0.4, 0.42, 1.2)
            b(0x638038, 0.87, y - 0.55, l, 0.47, 0.33, 1.43)
          }
        } else if (rnd() < 0.22) {
          b(0xe6dfcd, 0.28, y - 0.93, l + 1.15, 0.53, 0.52, 0.76)
          cyl(0x878180, fx - 0.55 * side, y - 0.92, z + l + 1.24, 0.205, 0.05, 0, 0, PI / 2)
        }
      }
    }
    for (let i = -1; i <= 1; i++) {
      let a = z + (i * d) / 3
      decal(
        signs[(idx + i + names.length) % names.length],
        fx - 0.29 * side,
        3.31,
        a,
        5.25,
        0.85,
        (-side * PI) / 2,
      )
      let cloth = pick([0xa6412d, 0xa93428, 0x276354, 0xe4b472])
      box(cloth, fx - 0.88 * side, 2.84, a, 1.85, 0.125, d / 3 - 0.08, null, 0, 0, side * 0.18)
      b(cloth, 1.76, 2.56, a - z, 0.07, 0.33, d / 3 - 0.1)
      for (let k = -3; k <= 3; k++) b(0xf5deae, 1.8, 2.56, a - z + k * 0.82, 0.09, 0.32, 0.16)
      shade(fx - side * 1.05, 0, a, 4.2, 9)
    }
  }
}
function cafe(x, z) {
  beginProp()
  cyl(mat.dark, x, 1.41, z, 0.046, 2.82)
  cone(pick([0xf9dfad, 0xba3b2c, 0xf7d8ad]), x, 2.8, z, 1.82, 0.62)
  cyl(0x824b31, x, 0.82, z, 0.64, 0.095)

  for (const sign of [-1, 1]) {
    for (const k of [-1, 1]) {
      box(mat.dark, x, 0.28, z + sign * 1 + k * 0.18, 0.4, 0.54, 0.06)
    }
    box(0x9d5c39, x, 0.51, z + sign, 0.52, 0.08, 0.5)
    box(0x9e613c, x, 0.78, z + sign * 1.24, 0.52, 0.54, 0.067)
    cyl(0xfef1da, x + 0.15, 0.96, z + sign * 0.27, 0.064, 0.18)
  }
  shade(x, 0.002, z, 3, 4)
  endProp(x, z, 1.44, 2.55, 0, 1.46, 'table')
}
function avenue() {
  box(mat.floor, 0, -0.155, 91, 255, 0.299, 182)
  for (const k of [-1, 1]) {
    for (const x of [44, 98]) {
      box(mat.road, x * k, -0.052, 87, 12, 0.098, 170)
      for (let z = 6; z < 171; z += 5) {
        if (roads.some((l) => Math.abs(z - l) < 7)) continue
        box(0xe4dfcd, x * k, 0.003, z, 0.106, 0.008, 2.2)
        for (const s of [-1, 1]) box(mat.wall, x * k + s * 6, 0.06, z, 0.27, 0.14, 5)
      }
    }
    for (let i = 0; i < 7; i++)
      plazaBlock(
        30 * k,
        i < 4 ? 29 + i * 19.3 : 116 + (i - 4) * 15.65,
        11.1,
        i < 4 ? 19.25 : 15.6,
        Math.floor(rnd(3, 6)),
        k,
        i + (k > 0 ? 3 : 7),
      )
    for (let j = 0; j < 3; j++) {
      const mid = (roads[j] + roads[j + 1]) / 2,
        depth = roads[j + 1] - roads[j] - 18
      for (const x of [71, 119]) {
        let h = rnd(15, 26),
          w = x === 71 ? 35 : 22
        let tint = pick([0xf8d1ab, 0xb57e70, 0xd49980, 0xf6b397, 0xf3dbbf])
        box(windowMat, k * x, h / 2, mid, w, h, depth, tint)
        box(mat.wall, k * x, h, mid, w + 0.75, 0.52, depth + 0.73)
        blocks.push([k * x, mid, w, depth])
        solid(k * x, mid, w, depth, 0, h)
        for (const a of [-1, 1]) {
          box(mat.glass, k * x + (a * w) / 2, 1.85, mid, 0.16, 3.69, depth - 0.48)
          box(mat.wall, k * x + (a * w) / 2, 3.82, mid, 0.53, 0.42, depth, tint)
          for (let p = -depth / 2; p <= depth / 2; p += 4.1)
            box(mat.wall, k * x + (a * w) / 2, 1.98, mid + p, 0.43, 4, 0.43, tint)
        }
      }
    }
    for (let j = 0; j < 10; j++) {
      let z = j * 14 + 21
      tree(k * 52, 0, z, rnd(7, 10), 1)
      tree(k * 91, 0, z, 10, 2)
      lamp(k * 105, 0, z, -k)
    }
  }
  for (const z of roads) {
    let span = z === 54 ? 69 : 232
    for (const x of z === 54 ? [-79.5, 79.5] : [0]) {
      box(mat.road, x, -0.044, z, span, 0.088, 10)
      for (let a = -span / 2 + 2; a < span / 2; a += 5) {
        if ([44, 98].some((v) => Math.abs(v - Math.abs(x + a)) < 7)) continue
        box(0xe1d8c1, x + a, 0.009, z, 2.28, 0.008, 0.093)
        for (const k of [-1, 1])
          if (Math.abs(x + a) > 19) box(mat.wall, x + a, 0.042, z + k * 5, 5, 0.11, 0.28)
      }
    }
    for (let xx of z === 54 ? [36, 89] : [12, 36, 89])
      for (let k of [1, -1])
        for (let j = -4; j <= 4; j++) {
          box(0xeadfcb, k * xx, 0.008, z + j, 3.62, 0.012, 0.53)
        }
  }
  for (let j = -16; j <= 16; j += 2) {
    if (Math.abs(Math.abs(j) - 12) < 2) continue
    for (let z of [5.88, 16.14, 96.84, 107.16]) {
      beginProp()
      cyl(mat.dark, j, 0.37, z, 0.089, 0.74)
      cyl(mat.gold, j, 0.61, z, 0.092, 0.061)
      shade(j, 0.005, z, 0.6, 0.5)
      endProp(j, z, 0.18, 0.18, 0, 0.74, 'post')
    }
  }
}
export function garden(mapped = false) {
  for (const [z, d] of parks) {
    box(mat.grass, 0, 0.033, z, 13, 0.085, d, lawnGreen)
    for (let k of [-1, 1]) {
      box(mat.wall, 6.44 * k, 0.046, z, 0.15, 0.13, d)
      for (let a of [-1, 1])
        flowers(4.37 * k, 0.07, z + a * (d * 0.5 - 4.72), 2.66, 7.23, a === 1 ? 0xe6323c : 0xd9232d)
      // On the map of the city the ground has lawns here, see alley in sightcentreReserve.js.
      if (!mapped) box(mat.brick, k * 16.36, -0.007, z, 3.91, 0.018, d + 4)
      for (let a = -1; a <= 1; a++) {
        if (z === 32 && a < 0) continue
        const b = z + a * (d * 0.5 - 3)
        let x = 15.32 * k
        tree(x, 0, b, rnd(9.5, 13.6), z === 32 ? 0 : 1)
        box(mat.grass, x, 0.21, b, 2.02, 0.43, 2.85, 0xb4ea88)
        solid(x, b, 1.6, 2.6)
        if (a < 1) bench(13.69 * k, 0, b + 3.38, k)
      }
      for (let a of [-1, 0, 1]) {
        lamp((z === 32 && a === -1 ? 17.5 : 13.41) * k, 0, z + a * (d * 0.5 - 1.35), -k)
        if (!mapped) cafe(20.72 * k, z + a * (d * 0.5 - 4.7))
      }
      for (let b of mapped ? [] : [7.15, 12.45]) box(mat.wall, b * k, -0.004, z, 0.26, 0.016, d + 3, 0xbdab99)
    }
  }
  // Low clipped boxwood edging in the Tamanyan parterre. Leave the
  // central sight line, the cross streets and the two walks open.
  for (const [centre, length] of parks) {
    for (const k of [-1, 1]) {
      for (const side of [-1, 1]) {
        const z = centre + side * (length * 0.5 - 4.72)
        if (mapped) solid(k * 4.44, z, 3.41, 8.01, 0, 0.47).carsOnly = true
        for (const b of [-1, 1]) {
          box(mat.grass, k * 4.44 + b * 1.55, 0.265, z, 0.31, 0.39, 7.97, 0x9ce67a)
          box(mat.grass, k * 4.44, 0.265, z + b * 3.85, 3.24, 0.39, 0.31, 0xa2ec7e)
          for (const end of [-1, 1])
            box(
              mat.grass,
              k * 4.44 + 0.76 * b,
              0.277,
              z + end * 0.81,
              2.18,
              0.4,
              0.275,
              0xabf286,
              null,
              (b * end * Math.PI) / 4,
            )
        }
      }
    }
  }
  if (mapped) lowerGarden(cat, pool)
  else {
    pool(0, 0.07, 28, 5.8, 10.4, 5, 1.07)
    pool(0, 0.07, 78, 6.3, 10.4, 5)
    for (const k of [-1, 1]) flowers(k * 1.42, 0.08, 39.2, 2.32, 5.25, 0xf3ae1d)
  }
  for (let k of [-1, 1]) {
    flowers(k * 1.39, 0.08, 134, 2.38, 7.82, 0xf72f4c)
  }
  sculptures(mapped)
  if (mapped) return
  for (let k of [-1, 1]) {
    for (let x of [31, 38, 48, 59, 72, 85, 104]) tree(k * x, 0, rnd(1, 5), rnd(7, 13), 1)
    for (let x of [27, 65, 95]) {
      solid(x * k, 5, 0.17, 0.17, 0, 8)
      cyl(mat.dark, x * k, 4.6, 5, 0.064, 9.2)
      for (let i = 0; i < 3; i++)
        box([0xd72b34, 0x2346b8, 0xf29a22][i], x * k + 1.48, 8.89 - i * 0.51, 5, 3, 0.51, 0.045)
    }
  }
}
function skyline() {
  box(mat.slope, 0, -2.58, 325, 1300, 4, 341)
  for (let i = 0; i < 460; i++) {
    let x = rnd(-450, 450),
      z = rnd(185, 494)
    if (z < 290 && Math.abs(x) < 44) continue
    const h = rnd(6, 27),
      w = rnd(11, 28)
    box(
      windowMat,
      x,
      h / 2,
      z,
      w,
      h,
      rnd(12, 26),
      pick([0xe3b8a6, 0xedcbb7, 0xf2dcca, 0xa8988d, 0xffdfbb]),
      0,
      0,
      0,
      false,
    )
    box(0x977f73, x, h, z, w + 0.28, 0.5, 21, null, 0, 0, 0, false)
  }
  for (let k of [-1, 1])
    for (let i = 0; i < 70; i++) {
      let z = rnd(0, 206),
        x = k * rnd(136, 300),
        h = rnd(9, 39)
      if (x > 121 && z < 191) continue
      box(windowMat, x, h * 0.5, z, 22, h, 17, 0xdab39f, 0, 0, 0, false)
    }
  for (let i = 0; i < 64; i++) tree(rnd(-112, 112), 0, rnd(174, 205), rnd(9, 15), 1)
  // An infinitely distant horizon plate behind the 3D city. Only the mountains
  // of the photo are shown, the sky and the haze at their foot are our own.
  const { map, cut } = phone ? mountainStrip(textures.panorama) : wholePhoto(textures.ararat)
  if (phone) map.anisotropy = textures.ararat.anisotropy
  const m = new T.ShaderMaterial({
    uniforms: { ...skyUniforms, panorama: { value: map }, cut: { value: cut }, ridge: { value: ridge.heights }, dusk: evening },
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    vertexShader: `varying vec2 p;varying vec3 way;void main(){
      p=uv;way=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
      gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);
      // Behind everything, in front of the sky.
      gl_Position.z=gl_Position.w*.999999;
    }`,
    fragmentShader: `uniform sampler2D panorama;uniform vec4 cut;uniform float dusk;uniform float ridge[${ridge.heights.length}];varying vec2 p;varying vec3 way;
   ${skyGLSL}
   void main(){
    // The outline of Little and Great Ararat, traced from the photo by tools/ridge.mjs.
    float k=clamp((p.x-${ridge.from.toFixed(3)})*${((ridge.heights.length - 1) / (ridge.to - ridge.from)).toFixed(3)},0.,${(ridge.heights.length - 1).toFixed(1)}-.001);
    float top=mix(ridge[int(k)],ridge[int(k)+1],fract(k));
    float edge=smoothstep(.30,.42,p.x)*(1.-smoothstep(.93,1.,p.x));
    float inside=smoothstep(top+.0002,top-.0014,p.y);
    if(inside*edge<.004||p.y<.5)discard;
    vec3 sky=skyColor(normalize(vec3(way.x,max(way.y,0.),way.z)));
    // Below the slopes the photo shows houses. They are not ours, so the slopes go on.
    // Down there a small, soft version of the photo is enough, a sharp one would leave stripes.
    float plain=1.-smoothstep(.531,.56,p.y);
    vec3 rock=pow(textureLod(panorama,(vec2(p.x,max(p.y,.545))-cut.xy)/cut.zw,7.).rgb,vec3(1./2.2));
    rock=mix(pow(texture2D(panorama,(p-cut.xy)/cut.zw).rgb,vec3(1./2.2)),rock,plain);
    // Snow takes the light of the hour. After sunset the mountain is a dark blue shape.
    float low=smoothstep(0.,.3,dusk), gone=smoothstep(.3,.72,dusk);
    // From late afternoon on the haze is golden, and so are the snow and the slopes.
    float gold=smoothstep(.10,.28,airHaze.r-airHaze.b)*(1.-low);
    vec3 sunlit=mix(rock*vec3(1.05,1.02,.98),(rock*.82+.18*dot(rock,vec3(.33)))*vec3(1.13,.97,.80),gold);
    rock=mix(mix(sunlit,rock*vec3(1.1,.84,.70),low),sky*.70,gone);
    // The slopes reach down to the houses, and the haze of the plain only softens them.
    float up=way.y/length(way);
    float foot=mix(.52,1.,smoothstep(.512,.572,p.y))*smoothstep(-.016,.014,up);
    vec3 color=mix(sky,rock,foot*.93);
    gl_FragColor=sRGBTransferEOTF(vec4(clamp(color,0.,1.),1.));
    gl_FragColor.a=inside*edge*(1.-smoothstep(.72,.95,dusk));
    #include <colorspace_fragment>
   }`,
  })
  const mountain = mesh(new T.PlaneGeometry(1550, 1033), m, 0, 0, 0, false)
  mountain.rotation.y = PI
  mountain.renderOrder = -10
  mountain.frustumCulled = false
  return (camera) => {
    mountain.visible = evening.value < 0.95
    mountain.position.set(camera.position.x - 146, camera.position.y - 13, camera.position.z + 877)
  }
}
export function city() {
  facades()
  avenue()
  garden()
  cascade()
  venues()
  const ararat = skyline(),
    water = fountains()
  return (camera, t) => {
    ararat(camera)
    water(t)
  }
}

// The stone flower of the fountain at Republic Square: four rings of eight shells of pale
// concrete, each a dish with fine grooves that run together at its inner side, and in the
// middle eight smooth petals around a rosette. One mesh and one material. The grooves are
// drawn by the shader, and so is the snow that lies on every shell in winter.
import * as T from 'three'
import { mesh } from './engine.js'
import { grain } from './facadeMaterial.js'
import { winter } from './season.js'
import { lower as floor, shells } from './metroCourt.js'

const { PI, cos, sin, sqrt } = Math
const pale = [0.5, 0.49, 0.475], // linear
  under = [0.27, 0.262, 0.25],
  heart = [0.4, 0.44, 0.38]

function geometry() {
  const pos = [], tint = [], groove = [], across = [], index = []
  const put = (x, y, z, colour, u = 0, s = -1, dir = 0) => {
    pos.push(x, y, z)
    tint.push(...colour)
    groove.push(u, s)
    across.push(-sin(dir), 0, cos(dir))
    return pos.length / 3 - 1
  }
  const grid = (rows, n) => {
    for (let k = 1; k < rows.length; k++) for (let j = 0; j < n; j++) {
      const [a, b, c, d] = [rows[k - 1][j], rows[k - 1][j + 1], rows[k][j + 1], rows[k][j]]
      index.push(a, c, b, a, d, c)
    }
  }
  const n = 18
  for (const [ring, q] of shells.entries())
    for (let i = 0; i < 8; i++) {
      const a = ((i + q.turn / 2) * PI) / 4, c = cos(a), s = sin(a), root = q.middle - q.r
      const grooves = ring === 0 ? 15 : ring === 1 ? 13 : 11
      // Rays from the root of the shell to its round edge.
      const ray = (j) => ((j / n - 0.5) * PI * 0.94)
      const rows = [0.06, 0.4, 0.75, 1].map((t) =>
        Array.from({ length: n + 1 }, (_, j) => {
          const f = ray(j), l = 2 * q.r * cos(f) * t, u = root + l * cos(f), v = l * sin(f), far = l / (2 * q.r)
          return put(u * c - v * s, floor + q.low + (q.lip - q.low) * far ** 1.5, u * s + v * c, pale, (f / PI + 0.5) * grooves, t, a + f)
        }),
      )
      grid(rows, n)
      // The edge below the lip, and the shell from below, which goes back into the dark.
      const side = [0, 1, 2].map((t) =>
        Array.from({ length: n + 1 }, (_, j) => {
          const f = ray(j), l = 2 * q.r * cos(f) * (t > 1 ? 0.72 : 1), u = root + l * cos(f), v = l * sin(f), far = (2 * q.r * cos(f)) / (2 * q.r)
          const y = q.low + (q.lip - q.low) * far ** 1.5
          return put(u * c - v * s, floor + (t > 1 ? Math.max(0.1, q.low - 0.24) : y - t * 0.2), u * s + v * c, [[0.44, 0.43, 0.41], under, [0.045, 0.043, 0.041]][t])
        }),
      )
      grid(side, n)
    }
  // The heart: round petals that meet in the middle, a little hollow.
  const m = 80, R = 2.5, r = 0.74, c = R - r, top = floor + 1.36
  const edge = (a) => {
    const b = ((((a + PI / 8) % (PI / 4)) + PI / 4) % (PI / 4)) - PI / 8
    return c * cos(b) + sqrt(Math.max(0.002, r * r - (c * sin(b)) ** 2))
  }
  const rows = [0.02, 0.18, 0.5, 0.8, 1].map((t) =>
    Array.from({ length: m + 1 }, (_, j) => {
      const a = (2 * PI * j) / m, l = edge(a) * t
      // t + 2: no fine grooves here, only a seam between two petals and the dark rosette.
      return put(l * cos(a), top - 0.1 + 0.13 * t * t, l * sin(a), heart, (a / PI) * 4 + 0.5, 2 + t, a)
    }),
  )
  grid(rows, m)
  grid([0, 1].map((t) => Array.from({ length: m + 1 }, (_, j) => {
    const a = (2 * PI * j) / m, l = edge(a)
    return put(l * cos(a), top + 0.03 - t * 0.3, l * sin(a), t ? under : [0.32, 0.31, 0.27])
  })), m)
  // Short dark pipes where two shells meet.
  for (const q of shells.slice(1)) for (let i = 0; i < 8; i++) {
    const a = ((i + (1 - q.turn) / 2) * PI) / 4, d = q.middle * 1.04, w = 0.032, y = floor + q.lip - 0.16
    const x = d * cos(a), z = d * sin(a)
    const row = [0, 0.24].map((h) => [[-w, -w], [w, -w], [w, w], [-w, w], [-w, -w]].map(([u, v]) => put(x + u, y + h, z + v, [0.03, 0.028, 0.026])))
    grid(row, 4)
    index.push(row[1][0], row[1][2], row[1][1], row[1][0], row[1][3], row[1][2])
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  g.setAttribute('groove', new T.Float32BufferAttribute(groove, 2))
  g.setAttribute('across', new T.Float32BufferAttribute(across, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}
function material() {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, side: T.DoubleSide })
  m.name = 'stone flower'
  m.onBeforeCompile = (s) => {
    s.uniforms.winter = winter
    s.uniforms.grainMap = { value: grain() }
    s.vertexShader = 'attribute vec2 groove; attribute vec3 across; varying vec2 fold; varying vec3 aside, spot;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n fold=groove; aside=normalMatrix*across; spot=position;')
    s.fragmentShader = `uniform float winter; uniform sampler2D grainMap; varying vec2 fold; varying vec3 aside, spot;
      float ridge, hollow, wide, inner;\n` + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec4 mottle=texture2D(grainMap,spot.xz*.21), fine=texture2D(grainMap,spot.zx*.83);
        float shell=step(0.,fold.y)*step(fold.y,1.5), heart=step(1.5,fold.y);
        // 0 in the middle of a groove, 1 on the sharp ridge between two of them.
        float wave=abs(fract(fold.x)-.5)*2.;
        inner=shell*smoothstep(.04,.24,fold.y);
        // Far away the fine lines melt into one tone.
        wide=clamp(1.-fwidth(fold.x)*1.5,0.,1.);
        ridge=smoothstep(.66,.95,wave)*wide;
        hollow=(1.-wave)*wide;
        diffuseColor.rgb*=.74+.42*mottle.r+.16*(fine.g-.5);
        diffuseColor.rgb*=1.-shell*(.30*(1.-inner)+.34*hollow*(1.-.55*fold.y)+.10*smoothstep(.93,.99,fold.y));
        diffuseColor.rgb*=1.+shell*.22*ridge;
        float along=fold.y-2.;
        float seam=heart*smoothstep(.86,.98,wave)*(1.-.4*along);
        float rose=heart*(1.-smoothstep(.13,.16,along*(.86+.28*wave)));
        diffuseColor.rgb*=1.-.45*seam-.72*rose;
        if(winter>0.){
          // Snow lies in every dish. On the ridges and at the root of a shell the stone is bare,
          // and the wind has swept some shells cleaner than others.
          float thick=.86+.5*(mottle.b-.5)+.5*(mottle.r-.5);
          float bare=(1.-smoothstep(.12,.66,fold.y))*.95+ridge*(1.05-.35*fold.y)+smoothstep(.35,.9,wave)*wide*.34*(1.-.7*fold.y)+.55*smoothstep(.965,.985,fold.y);
          float lies=shell*clamp(thick-bare,0.,.94)+heart*clamp(.92-.85*seam-rose,0.,1.);
          diffuseColor.rgb=mix(diffuseColor.rgb*.58,vec3(.70,.79,.90)*(.93+.1*fine.g),clamp(lies,0.,.97));
        }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if(fold.y>=0.&&fold.y<1.5){
          float bend=(fract(fold.x)-.5)*2.*wide*(1.-.3*winter);
          normal=normalize(normal-normalize(aside)*bend*.8*smoothstep(.05,.5,fold.y));
        }`)
  }
  m.customProgramCacheKey = () => 'stone flower'
  return m
}
export function flower() {
  const o = mesh(geometry(), material())
  o.name = 'stone flower'
  return o
}

// Pictures painted on the road. They lie on the asphalt like the white lines do (see
// groundMaterial.js): the stones show through, tyres rub them thinner in their tracks,
// and lamps, snow light and night are the same as on the road around them.
import * as T from 'three'
import { std } from './engine.js'
import { bindCover, coverGLSL, groundLean, pavingGLSL } from './groundCover.js'
import { treeActive, winter } from './season.js'
import { evening } from './squareShow.js'
import { bindLamps, lightFieldGLSL } from './streetLighting.js'
import { east, south } from './streets.js'

// tracks: where wheels roll over the picture, in metres from its middle along its length.
export function paintedRoad(map, { length, width, tracks = [] }) {
  const m = std(0xffffff, { map, transparent: true, depthWrite: false, roughness: 0.88, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })
  const rubbed = tracks.map((t) => `exp(-pow((run.x-(${t.toFixed(2)}))/.24,2.))`).join('+') || '0.'
  m.customProgramCacheKey = () => 'road mural' + rubbed
  m.onBeforeCompile = (s) => {
    s.uniforms.dusk = evening
    s.uniforms.winter = winter
    s.uniforms.treeActive = treeActive
    bindCover(s, east, south)
    bindLamps(s)
    s.vertexShader = 'varying vec2 streetUV;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n streetUV=(modelMatrix*vec4(position,1.)).xz;')
    s.fragmentShader =
      coverGLSL + lightFieldGLSL + pavingGLSL + 'uniform float dusk, winter; varying vec2 streetUV;\n' +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
      vec3 tint=texture2D(map,vMapUv).rgb*.88;
      vec2 gp=streetUV-coverFrame.xy, run=(vMapUv-.5)*vec2(${length.toFixed(2)},${width.toFixed(2)});
      vec4 fine=texture2D(groundNoise,gp*.71), wide=texture2D(groundNoise,gp*.043), grain=grit(gp);
      vec3 stones=matterAt(5.,gp,dFdx(gp),dFdy(gp),2.3);
      float wheel=min(1.,${rubbed});
      float rub=.42*grain.b+.3*fine.b+.28*grain.r+.5*(wide.g-.46);
      float share=.97-(.10+.42*wheel)*smoothstep(.40,.74,rub);
      // Paint wears off the tops of the stones first.
      share*=1.-(.22+.45*wheel)*smoothstep(1.05,1.9,stones.r);
      // dust and rubber lie where the wheels go
      tint=mix(tint,vec3(.16,.15,.15),.05+.10*wheel);
      tint*=mix(1.,stones.r,.30)*(.93+.12*fine.g);
      vec2 rim=min(vMapUv,1.-vMapUv)*vec2(${length.toFixed(2)},${width.toFixed(2)});
      share*=smoothstep(0.,.03,min(rim.x,rim.y)+.02*(grain.g-.5));
      lean=stones.gb*.5;
      diffuseColor=vec4(tint,share);
      if(winter>0.){
        // Cars keep the road free, only a little powder stays between the wheels.
        float powder=.42*(1.-.8*wheel)*smoothstep(.40,.74,.25*wide.a+.35*fine.g+.4*grain.b);
        diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.96,.995,1.05),vec3(.62,.72,.84),powder);
      }
      if(dusk>0.){
        float lamps=streetLight(streetUV);
        // a little less than the grey road gets, or the colours would glow
        totalEmissiveRadiance+=dusk*.62*diffuseColor.rgb*(vec3(.92,.65,.36)*lamps*(.67+.19*.87)+vec3(.39,.348,.31)*.19);
      }
    `,
        )
        .replace('#include <normal_fragment_maps>', groundLean.normal)
        .replace('#include <roughnessmap_fragment>', groundLean.roughness)
  }
  return m
}

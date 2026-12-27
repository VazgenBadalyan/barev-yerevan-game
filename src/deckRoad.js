import { groundCracks, groundNoise } from './groundNoise.js'
import { std } from './engine.js'
import { asphaltGLSL } from './groundCover.js'
import { matter } from './matter.js'
import { winter } from './season.js'

// The asphalt of a street on the deck of a bridge. The deck is a box of its own and
// had the old picture of asphalt with stones as big as a fist and black cracks, so the
// road changed its look where the bridge began. "tone" is the grey of a street.
let one
export function deckRoad() {
  if (one) return one
  one = std(0xffffff, { roughness: 0.94 })
  one.customProgramCacheKey = () => 'deckRoad'
  one.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { groundNoise: { value: groundNoise() }, groundCracks: { value: groundCracks() }, matter: { value: matter }, winter })
    s.vertexShader =
      'varying vec2 deckAt;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
         deckAt=(modelMatrix*instanceMatrix*vec4(position,1.)).xz;
        #else
         deckAt=(modelMatrix*vec4(position,1.)).xz;
        #endif`,
      )
    s.fragmentShader =
      'varying vec2 deckAt; uniform float winter; uniform sampler2D groundNoise, groundCracks;\n' +
      asphaltGLSL +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
        // The noise is small, so the numbers have to be small too.
        vec2 at=deckAt-vec2(-6000.,3000.);
        vec4 fine=texture2D(groundNoise,at*.71), wide=texture2D(groundNoise,at*.043), calm=texture2D(groundNoise,at*.0061);
        float px=max(length(dFdx(at)),length(dFdy(at)));
        vec3 laid=asphaltColor(.155,at,fine,wide,calm);
        if(px<.05)laid*=1.-.34*crackShare(at,.55,px,wide,calm);
        diffuseColor.rgb=laid*mix(vec3(1.),vec3(.96,.995,1.05),winter);
      `,
      )
  }
  return one
}

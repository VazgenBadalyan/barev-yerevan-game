import { CSMShader } from 'three/addons/csm/CSMShader.js'

// Rooms with a light of their own use the same materials. Only a scene with as
// many shadow lights as there are cascades is the city.
const cityOnly = (cascades) => `#if NUM_DIR_LIGHT_SHADOWS == ${cascades}
  #define USE_CSM 1
  #define CSM_CASCADES ${cascades}
  #define CSM_FADE
#endif
`
// Test for the define before evaluating it in a numeric expression.
const historyGuard = `#if defined( USE_SHADOWMAP ) && defined( CSM_CASCADES )
  #if NUM_DIR_LIGHT_SHADOWS == CSM_CASCADES`
const historyEnd = '#endif\n#endif'
const coordinate = 'varying vec4 cityPreviousShadowCoord[CSM_CASCADES];'
const comparison = 'getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] )'
const applyShadow = `directLight.color *= ( directLight.visible && receiveShadow ) ? ${comparison} : 1.0;`
const lights = CSMShader.lights_fragment_begin.replaceAll(applyShadow, `
  if ( directLight.visible && receiveShadow ) {
    float visibility = ${comparison};
    ${historyGuard}
      if ( cityShadowBlend[ i ] < 1.0 ) {
        float previous = getShadow( cityPreviousShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, cityPreviousShadowCoord[ i ] );
        visibility = mix( previous, visibility, cityShadowBlend[ i ] );
      }
    ${historyEnd}
    directLight.color *= visibility;
  }
`)

export function addSunShadowHistory(shader, cascades) {
  shader.vertexShader = cityOnly(cascades) + shader.vertexShader
    .replace('#include <shadowmap_pars_vertex>', `
      #include <shadowmap_pars_vertex>
      ${historyGuard}
        uniform mat4 cityPreviousShadowMatrix[CSM_CASCADES];
        ${coordinate}
      ${historyEnd}
    `)
    .replace('#include <shadowmap_vertex>', `
      #include <shadowmap_vertex>
      ${historyGuard}
        for ( int cascade = 0; cascade < CSM_CASCADES; cascade ++ ) {
          vec4 receiver = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[cascade].shadowNormalBias, 0.0 );
          cityPreviousShadowCoord[cascade] = cityPreviousShadowMatrix[cascade] * receiver;
        }
      ${historyEnd}
    `)
  shader.fragmentShader = cityOnly(cascades) + shader.fragmentShader
    .replace('#include <shadowmap_pars_fragment>', `
      #include <shadowmap_pars_fragment>
      ${historyGuard}
        uniform sampler2D cityPreviousShadowMap[CSM_CASCADES];
        uniform float cityShadowBlend[CSM_CASCADES];
        ${coordinate}
      ${historyEnd}
    `)
    .replace('#include <lights_fragment_begin>', lights)
}

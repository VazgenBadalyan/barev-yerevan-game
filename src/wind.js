import * as T from 'three'
import { meadowGLSL } from './groundCover.js'

// One wind for the whole city. The lawns and the trees read the same gusts at
// the same place, so a gust that crosses a lawn reaches the trees behind it.
export const breeze = { value: 0 }

// Needs meadowNoise from groundCover.js. Returns the push along x and z in the
// first two places and the strength of the gust in the last.
export const gustGLSL = `
  vec3 windAt(vec2 p){
    float gust=meadowNoise(p*.075-vec2(.42,.17)*breeze);
    gust=.65*gust+.35*meadowNoise(p*.19-vec2(.95,.30)*breeze+11.);
    return vec3(vec2(.93,.37)*(.15+1.15*gust*gust),gust);
  }
`

// The tree models say how each point moves: x is how far it gives, from 0 at the
// foot of the trunk to 1 at the last leaf, y sets the leaves apart from each
// other, and z is how much a leaf flutters. The last place was always 1. It now
// turns the scale of a part back into the height of its tree, because every part
// has a scale of its own.
export function rigTree(source) {
  source.updateMatrixWorld(true)
  const height = new T.Box3().setFromObject(source).getSize(new T.Vector3()).y
  const scale = new T.Vector3()
  source.traverse((o) => {
    const rig = o.isMesh && o.geometry.getAttribute('_wind')
    if (!rig || o.geometry.userData.rigged) return
    o.geometry.userData.rigged = true
    const size = height / scale.setFromMatrixScale(o.matrixWorld).y
    for (let i = 0; i < rig.count; i++) rig.setW(i, size)
    rig.needsUpdate = true
  })
}

// Everything depends only on where a point is and how much it gives. Leaves stay
// on their branches and branches on the trunk, also where two meshes meet.
const swayGLSL = `
  vec3 treeSway(vec3 at,float give,float tall,out float gust){
    vec3 wind=windAt(at.xz);gust=wind.z;
    float push=length(wind.xy),phase=dot(at.xz,vec2(.11,.07));
    vec2 along=wind.xy/push;
    // The tree leans with the gust and swings back almost to where it stood.
    float lean=.55+.45*sin(breeze*1.5-phase);
    float aside=.22*sin(breeze*1.1+phase*1.7);
    vec2 move=(along*lean+vec2(-along.y,along.x)*aside)*push*give*.030;
    // Branches nod out of step. The square keeps them still at the trunk.
    // Leaves have a rhythm of their own in the model, so take it from the place.
    float turn=dot(at,vec3(1.1,.7,1.3));
    float nod=(sin(breeze*2.3-turn)+.5*sin(breeze*3.7-turn*1.6))*push*give*give*.008;
    return vec3(move.x+along.x*nod,-.5*nod,move.y+along.y*nod)*tall;
  }
`

const frameGLSL = `
  mat4 windFrame=modelMatrix;
  #ifdef USE_INSTANCING
    windFrame=windFrame*instanceMatrix;
  #endif
  vec3 windSide=windFrame[0].xyz, windUp=windFrame[1].xyz, windFront=windFrame[2].xyz;
`
// A move in metres, seen from inside a turned and stretched tree.
const applyGLSL = `
  transformed+=vec3(dot(windSide,sway)/dot(windSide,windSide),dot(windUp,sway)/dot(windUp,windUp),
    dot(windFront,sway)/dot(windFront,windFront));
`

const treeGLSL = (flutter) => `
  #include <begin_vertex>
  if(_wind.x>0.){
    ${frameGLSL}
    vec3 windPoint=(windFrame*vec4(position,1.)).xyz;
    float gust;vec3 sway=treeSway(windPoint,_wind.x,length(windUp)*_wind.w,gust);
    ${flutter ? `
    // Past 55 m a trembling leaf is smaller than a pixel and would only sparkle.
    float near=_wind.z*(1.-smoothstep(25.,55.,distance(windPoint,cameraPosition)));
    if(near>0.){
      float turn=dot(windPoint,vec3(2.1,1.7,2.6))+6.283*_wind.y;
      sway+=vec3(sin(breeze*5.3+turn),.8*sin(breeze*6.7+turn*1.3),sin(breeze*4.6+turn*.8))
        *near*.028*(.25+gust);
    }` : ''}
    ${applyGLSL}
  }
`

// A card is one flat picture of a tree. Its top moves like the crown of the tree
// it stands for, so nothing stops or starts where the two change places.
const cardGLSL = `
  #include <begin_vertex>
  // The picture itself is taken from a tree that stands still.
  if(!isOrthographic&&uv.y>.5){
    ${frameGLSL}
    float gust;vec3 sway=treeSway((windFrame*vec4(position,1.)).xyz,.8,length(windUp),gust);
    ${applyGLSL}
  }
`

function blow(material, begin, attribute, key) {
  const before = material.onBeforeCompile
  const name = material.customProgramCacheKey()
  material.onBeforeCompile = function (shader, renderer) {
    before.call(this, shader, renderer)
    shader.uniforms.breeze = breeze
    shader.vertexShader =
      `uniform float breeze;\n${attribute}${meadowGLSL}${gustGLSL}${swayGLSL}` +
      shader.vertexShader.replace('#include <begin_vertex>', begin)
  }
  material.customProgramCacheKey = () => key + name
  return material
}

const rigged = 'attribute vec4 _wind;\n'
export const treeWind = (material) => blow(material, treeGLSL(true), rigged, 'tree-wind')
export const cardWind = (material) => blow(material, cardGLSL, '', 'card-wind')

// Shadows move with the tree. One leaf is finer than the map, so they leave out
// the flutter.
const shades = new WeakMap()
export function windShade(material) {
  if (!shades.has(material))
    shades.set(material, blow(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), treeGLSL(false), rigged, 'tree-shade'))
  return shades.get(material)
}

// The same gusts for things that move by themselves, such as fallen leaves.
const fract = (x) => x - Math.floor(x)
function hash(x, z) {
  let a = fract(x * 0.1031), b = fract(z * 0.1031), c = a
  const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33)
  return fract((a + d + b + d) * (c + d))
}
function noise(x, z) {
  const i = Math.floor(x), j = Math.floor(z)
  let f = x - i, g = z - j
  f *= f * (3 - 2 * f)
  g *= g * (3 - 2 * g)
  const a = hash(i, j), b = hash(i, j + 1)
  return (a + (hash(i + 1, j) - a) * f) * (1 - g) + (b + (hash(i + 1, j + 1) - b) * f) * g
}
export const windWay = [0.93, 0.37]
// How strong the gust is at this place now, from 0 to 1. Mostly around a half.
export function gustAt(x, z) {
  const t = breeze.value
  return 0.65 * noise(x * 0.075 - 0.42 * t, z * 0.075 - 0.17 * t) +
    0.35 * noise(x * 0.19 - 0.95 * t + 11, z * 0.19 - 0.3 * t + 11)
}

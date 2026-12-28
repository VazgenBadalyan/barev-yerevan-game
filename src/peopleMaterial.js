import * as T from 'three'
import { winter } from './season.js'
import { coatGLSL } from './peopleCoats.js'

// One surface for everybody. The picture of a figure holds light grey cloth
// and hair, the second picture says how the folds lie (red, green) and where a
// dye works (blue). Every vertex knows what it belongs to:
// 0 skin, face and hair  1 top  2 trousers or skirt  3 shoes  4 loose hair
// 5 mouth  6 eyes  7 scarf, cap or hat  8 bag or vest  9 shirt  10 glasses
const vertex = `
attribute vec4 _zone, _face;
uniform vec4 expression;
uniform vec3 dyes[7];
uniform vec3 eyeAt, jawAt;
uniform vec2 twin;
varying vec3 rest, dyeHere;
varying vec2 tailoring;
varying float sort, cut;
`
const move = `
#include <begin_vertex>
rest = position;
tailoring = uv;
sort = _zone.x;
cut = _zone.y / 255.;
// Two people share one head: the second face lies elsewhere in the picture.
if (_zone.z > 253.5 && _zone.z < 254.5) vMapUv += twin;
dyeHere = sort < .5 || (sort > 3.5 && sort < 4.5) ? dyes[0] / .147 : (sort < 1.5 ? dyes[1] : sort < 2.5 ? dyes[2] : sort < 3.5 ? dyes[3] : sort < 6.5 ? vec3(.274) : sort < 7.5 ? dyes[4] : sort < 8.5 ? dyes[5] : sort < 9.5 ? dyes[6] : vec3(.274)) / .274;
if (tailoring.x >= 0. && dot(_face, vec4(1.)) > 0.) {
  // The jaw turns about a line below the ears, the lids and eyes about the eyeball.
  float open = expression.y * .13 * _face.x;
  vec3 j = transformed - jawAt;
  transformed.yz = jawAt.yz + mat2(cos(open), sin(open), -sin(open), cos(open)) * j.yz;
  vec3 centre = vec3(eyeAt.x * sign(position.x), eyeAt.yz);
  vec3 e = transformed - centre;
  // A half closed lid follows the look, a blink closes it.
  // At rest it covers the upper edge of the iris.
  float lid = (.07 + expression.x * .67 + .05 * max(0., expression.w)) * _face.y;
  e.yz = mat2(cos(lid), sin(lid), -sin(lid), cos(lid)) * e.yz;
  e.z += .0012 * expression.x * _face.y;
  float look = expression.z * .3 * _face.z;
  e.xz = mat2(cos(look), -sin(look), sin(look), cos(look)) * e.xz;
  transformed = centre + e;
  transformed += _face.w * expression.w * vec3(sign(position.x) * .0032, .0052, -.0016);
}
`
// The edge of a tuft fades over one pixel, which the smooth edges of the
// picture turn into thin hair.
const STRANDS = `
  if (sort > 3.5 && sort < 4.5) {
    float solid = (folds.b - cut) / max(fwidth(folds.b), .0001) + .5;
    if (solid < .06) discard;
    diffuseColor.a = min(1., solid);
  }
`
const surface = `
uniform vec3 dyes[7];
uniform vec3 coat, scarf, dye, skinTone;
uniform vec4 tile;
uniform vec2 print;
uniform float outfit, style, silver, winter;
uniform vec3 eyeAt;
varying vec3 rest, dyeHere;
varying vec2 tailoring;
varying float sort, cut;
float seed21(vec2 p) {
  vec3 p3 = fract(p.xyx * vec3(.1031, .1030, .0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
// Printed cloth: 1 stripes like a sailor, 2 small flowers, 3 dots, 4 a wide check.
vec3 printed(vec3 cloth, vec2 onCloth) {
  bool light = dot(cloth, vec3(.3, .6, .1)) > .3;
  float fine = length(fwidth(rest));
  if (print.x < 1.5) {
    float s = abs(fract(rest.y / .031) - .5) * .031, w = max(fine * .6, .0004);
    return mix(cloth, light ? vec3(.016, .024, .06) : vec3(.74, .72, .67), 1. - smoothstep(.0062 - w, .0062 + w, s));
  }
  // Round the body for the trunk and the skirt. A sleeve lies flat in the picture already: metres
  // across the whole picture, not its size in dots, which is smaller on a phone.
  bool sleeve = abs(rest.x) > .17 && rest.y > .1;
  vec2 at = sleeve ? onCloth : vec2(atan(rest.x, rest.z + .02) * .1337, rest.y);
  // Wide at the hem: there is more room between the flowers, not wider flowers.
  float wide = sleeve ? 1. : clamp(length(vec2(rest.x, rest.z + .02)) / .1337, .6, 2.4);
  if (print.x > 3.5) {
    vec2 q = abs(fract(at / .07) - .5) * .07;
    float w = max(fine, .001), band = smoothstep(.018 - w, .018 + w, q.x) * .5 + smoothstep(.018 - w, .018 + w, q.y) * .5;
    vec3 thread = light ? vec3(.10, .035, .03) : vec3(.62, .55, .42);
    cloth = mix(cloth, cloth * .42 + thread * .12, band * .75);
    return mix(cloth, thread, .55 * (1. - smoothstep(.0008, .0008 + w, min(q.x, q.y))));
  }
  float size = print.x < 2.5 ? .035 : .021;
  vec2 p = at / size;
  if (print.x > 2.5) p.x += mod(floor(p.y), 2.) * .5;
  vec2 cell = floor(p);
  cell.x = mod(cell.x, print.x < 2.5 ? 24. : 40.);
  vec2 d = (fract(p) - .5) * vec2(wide, 1.);
  float w = fine / size, luck = seed21(cell + 3.1), other = seed21(cell + 17.7);
  if (print.x > 2.5) return mix(cloth, light ? vec3(.02, .025, .06) : vec3(.78, .76, .72), 1. - smoothstep(.17 - w, .17 + w, length(d)));
  d += (vec2(luck, other) - .5) * .34;
  float r = length(d), turn = atan(d.y, d.x) + luck * 6.283, petal = .2 + .075 * cos(5. * turn) + .06 * (other - .5);
  vec3 bloom = luck < .4 ? vec3(.55, .055, .06) : luck < .7 ? vec3(.72, .30, .28) : luck < .88 ? vec3(.74, .52, .13) : vec3(.10, .17, .42);
  if (!light) bloom = luck < .5 ? vec3(.58, .50, .40) : luck < .8 ? vec3(.46, .20, .19) : vec3(.24, .31, .42);
  vec2 leaf = mat2(.8, .6, -.6, .8) * (d - .3 * vec2(cos(luck * 6.283), sin(luck * 6.283)));
  cloth = mix(cloth, vec3(.05, .13, .05), .85 * (1. - smoothstep(.5 - 4. * w, .5 + 4. * w, length(leaf * vec2(4.2, 9.)) * .8)));
  cloth = mix(cloth, bloom * (.72 + 1.2 * r), 1. - smoothstep(petal - w, petal + w, r));
  return mix(cloth, light ? vec3(.7, .5, .12) : vec3(.36, .24, .08), 1. - smoothstep(.055 - w, .055 + w, r));
}
`
const pigment = `
vec4 folds = vec4(.5, .5, 0., 1.);
bool coated = tailoring.x < -1.5;
// For the tailors of the wedding and of the photographer, who paint on the cloth.
vec3 natural = vec3(.4), complexion = vec3(.56, .37, .265) * skinTone;
if (coated) {
  ${coatGLSL}
} else {
  folds = texture2D(normalMap, vMapUv);
  vec4 paint = texture2D(map, vMapUv);
  LOOSE_HAIR
  vec3 tint = dyeHere;
  if (sort < .5 || (sort > 3.5 && sort < 4.5)) tint = mix(tint, vec3(3.1, 3.05, 2.95), silver);
  float dyed = sort > 3.5 && sort < 4.5 ? 1. : smoothstep(.04, .5, folds.b);
  vec3 own = paint.rgb;
  // The scans are dark, orange and blotchy. Skin gets lighter, calmer and more
  // even. Hair, brows, beard and eyes are darker than it and stay as they are.
  if (sort < .5) {
    float light = dot(own, vec3(.3, .59, .11));
    // Lips are redder than the skin around them.
    float flesh = smoothstep(.055, .2, light) * smoothstep(.0, .06, own.r - own.b) * (1. - .7 * smoothstep(2., 2.7, own.r / max(own.g, .01)));
    own = mix(vec3(light) * vec3(1.05, .99, .93), own, .8);
    own = mix(own, vec3(.59, .385, .275) * (.6 + 1.1 * light), .36 * flesh) * (1. + .13 * flesh) * skinTone;
  }
  // The sky in the eye: a small spot that stays where the light is.
  if (sort > 5.5 && sort < 6.5) own = mix(own, vec3(1.), .85 * smoothstep(.9915, .9965, dot(normalize(vNormal), vec3(-.17, .12, .978))));
  if (print.x > .5 && sort > .5 && sort < 2.5 && (print.y > 2.5 || abs(sort - print.y) < .5)) tint = printed(tint * .274, tailoring * vec2(2.87, 2.66)) / .274;
  diffuseColor.rgb *= mix(own, paint.rgb * tint, dyed);
  natural = paint.rgb * .7;
}
vec3 before = diffuseColor.rgb;
`
// Their colours stay off the face, the hair, the hands and the bag.
const tailored = `
#include <color_fragment>
if (sort < .5 || (sort > 3.5 && sort < 8.5) || sort > 9.5) diffuseColor.rgb = before;
`
// With hairApart the answer is the firm surface, and userData.strands the one of the
// loose hair, which shares all its colours. PersonBody draws both.
export function peopleMaterial(source, look) {
  const own = shared(look)
  if (!look.hairApart) return surfaceOf(source, own, !!look.looseHair, !!look.looseHair)
  const m = surfaceOf(source, own, false, true)
  const strands = surfaceOf(source, own, true, true)
  // A copy of a material takes its userData along as text, and a surface is no text.
  Object.defineProperty(m.userData, 'strands', { value: strands })
  m.addEventListener('dispose', () => strands.dispose())
  return m
}
function shared(look) {
  const colour = (c) => (c?.isColor ? c : new T.Color(c ?? 0xffffff))
  return {
    expression: { value: look.expression },
    dyes: { value: [look.hair, look.top, look.bottom, look.shoes, look.scarf, look.bag, look.shirt].map(colour) },
    skinTone: { value: colour(look.skin) },
    eyeAt: { value: new T.Vector3(...look.eye) },
    jawAt: { value: new T.Vector3(...look.jaw) },
    twin: { value: new T.Vector2(...(look.twin ?? [0, 0])) },
    print: { value: new T.Vector2(...(look.print ?? [0, 0])) },
    coat: look.coat, scarf: look.muffler, dye: { value: colour(look.top) },
    tile: { value: new T.Vector4(look.serial ?? 0, 0, 0, 0) },
    outfit: { value: look.mission ? -1 : 0 }, style: { value: look.style ?? 0 }, silver: { value: look.silver ?? 0 }, winter,
  }
}
function surfaceOf(source, own, loose, bothSides) {
  const m = new T.MeshStandardMaterial({ map: source.map, normalMap: source.normalMap, roughness: 1, metalness: 0 })
  if (bothSides) m.side = T.DoubleSide
  if (loose) {
    m.alphaToCoverage = true
    // The thinness of a strand goes into the samples of the pixel, never into the picture.
    Object.assign(m, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.ZeroFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor })
  }
  m.userData.silver = own.silver
  m.userData.dyes = own.dyes
  m.customProgramCacheKey = () => (loose ? 'people-loose' : 'people')
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, own)
    s.vertexShader = vertex + s.vertexShader.replace('#include <begin_vertex>', move)
    s.fragmentShader = surface + s.fragmentShader
      .replace('#include <map_fragment>', pigment.replace('LOOSE_HAIR', loose ? STRANDS : ''))
      .replace('#include <color_fragment>', tailored)
      .replace('#include <normal_fragment_maps>', `
if (!coated) {
  vec3 mapN;
  mapN.xy = (folds.rg * 2. - 1.) * (sort < .5 ? .6 : 1.15);
  mapN.z = sqrt(max(.05, 1. - dot(mapN.xy, mapN.xy)));
  normal = normalize(tbn * mapN);
}
`)
      .replace('#include <roughnessmap_fragment>', `
float roughnessFactor = coated ? .92 : sort < .5 ? mix(.56, .7, folds.b) : sort < 2.5 ? .9 : sort < 3.5 ? .5 : sort < 4.5 ? .66 : sort < 5.5 ? .45 : sort < 6.5 ? .07 : sort < 9.5 ? .88 : .25;
`)
  }
  return m
}

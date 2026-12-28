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
float skin = 0., shine = 0., hair = 0.;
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
    // Blood under the skin: cheeks, the tip of the nose, ears and chin are rosier, and
    // forehead and nose shine a little. Hands have no eyes above them and get none of it.
    vec3 f = rest - vec3(0., eyeAt.yz);
    vec2 cheek = vec2(abs(f.x) - eyeAt.x * 1.42, f.y + .036) / vec2(.021, .019), tip = vec2(f.x, f.y + .040) / vec2(.013, .013), brow = vec2(f.x, f.y - .052) / vec2(.034, .021), chin = vec2(f.x, f.y + .108) / vec2(.016, .012);
    float front = smoothstep(-.045, -.005, f.z), ear = smoothstep(eyeAt.x * 2., eyeAt.x * 2.25, abs(f.x)) * (1. - front) * step(-.08, f.y);
    float rosy = (exp(-dot(cheek, cheek)) + .75 * exp(-dot(tip, tip)) + .35 * exp(-dot(chin, chin))) * front + .55 * ear;
    own *= mix(vec3(1.), vec3(1.06, .80, .77), min(1., rosy) * .5 * flesh);
    vec2 mouth = vec2(f.x, f.y + .0745) / vec2(.029, .0125);
    float lips = smoothstep(1.75, 2.35, paint.r / max(paint.g, .01)) * (1. - smoothstep(.7, 1.6, dot(mouth, mouth))) * front * smoothstep(.02, .07, light);
    own = mix(own, own * vec3(1.62, 1.02, 1.08) + vec3(.020, .004, .005), .42 * lips);
    shine = max((exp(-dot(brow, brow)) * .7 + exp(-dot(tip, tip))) * front, 1.6 * lips);
    skin = flesh;
  }
  // The scans have dark, flat eyes. The iris gets its colour back, brighter where the
  // light comes out again below, and the white of the eye is white.
  if (sort > 5.5 && sort < 6.5) {
    float light = dot(own, vec3(.3, .59, .11)), iris = smoothstep(.004, .022, light) * (1. - smoothstep(.09, .20, light));
    float kind = fract(tile.x * .377 + eyeAt.y * 7.);
    vec3 colour = kind < .62 ? vec3(.150, .072, .028) : kind < .84 ? vec3(.150, .105, .040) : vec3(.095, .120, .085);
    own = mix(own * (1. + .5 * smoothstep(.12, .3, light)), own * .8 + colour * (.75 - .5 * normalize(vNormal).y), iris);
  }
  // The sky in the eye: a small spot that stays where the light is.
  if (sort > 5.5 && sort < 6.5) own = mix(own, vec3(1.3), .9 * smoothstep(.9905, .9955, dot(normalize(vNormal), vec3(-.17, .12, .978))));
  if (print.x > .5 && sort > .5 && sort < 2.5 && (print.y > 2.5 || abs(sort - print.y) < .5)) tint = printed(tint * .274, tailoring * vec2(2.87, 2.66)) / .274;
  diffuseColor.rgb *= mix(own, paint.rgb * tint, dyed);
  if (sort < .5 || (sort > 3.5 && sort < 4.5)) hair = dyed * (.35 + 2.2 * dot(paint.rgb, vec3(.33)));
  natural = paint.rgb * .7;
}
vec3 before = diffuseColor.rgb;
`
// Their colours stay off the face, the hair, the hands and the bag.
const tailored = `
#include <color_fragment>
if (sort < .5 || (sort > 3.5 && sort < 8.5) || sort > 9.5) diffuseColor.rgb = before;
`
// Faces are what one looks at. In the dark and in deep shade eyes get used to them, so
// their light never falls as low as that of the street. In full sun they do not burn out.
const adapted = `
#if defined( RE_IndirectDiffuse )
{
  float lit = dot(irradiance, vec3(.3, .59, .11)), least = mix(1.1, 1.72, skin);
  irradiance += max(0., least - lit) * mix(.35, .72, skin) * vec3(1.05, .97, .9);
}
#endif
#include <lights_fragment_end>
if (skin > .01) {
  #if NUM_DIR_LIGHTS > 0
  // Where the light ends it has gone through the skin and comes out red.
  float nl = dot(normal, directLight.direction);
  reflectedLight.directDiffuse += directLight.color * BRDF_Lambert(material.diffuseColor) * vec3(.19, .072, .045) * skin * smoothstep(-.32, .06, nl) * (1. - smoothstep(.06, .5, nl));
  #endif
  float full = dot(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, vec3(.3, .59, .11));
  float calm = 1. / (1. + max(0., full - .46) * .62 * skin);
  reflectedLight.directDiffuse *= calm;
  reflectedLight.indirectDiffuse *= calm;
  // The fine down on a cheek catches the light from behind.
  reflectedLight.indirectDiffuse += material.diffuseColor * irradiance * .16 * skin * pow(1. - saturate(dot(normal, geometryViewDir)), 3.);
}
// Hair shines in a band round the head, across the strands, from the lamps and the sky above
// and from the sun. Black hair without it is a hole in the picture.
if (hair > .02) {
  vec3 above = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);
  vec3 strand = normalize(above - normal * (dot(above, normal) - .5 * (folds.r + folds.g - 1.)) + .001);
  float a = dot(strand, normalize(geometryViewDir + above * .9));
  vec3 gloss = irradiance * .055 * pow(max(0., 1. - a * a), 14.);
  #if NUM_DIR_LIGHTS > 0
  float b = dot(strand, normalize(geometryViewDir + directLight.direction));
  gloss += directLight.color * .022 * pow(max(0., 1. - b * b), 40.) * smoothstep(-.1, .4, dot(normal, directLight.direction));
  #endif
  reflectedLight.indirectSpecular += gloss * hair * (.6 + 1.6 * material.diffuseColor / (.08 + dot(material.diffuseColor, vec3(.33))));
}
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
  mapN.xy = (folds.rg * 2. - 1.) * (sort < .5 ? .75 : 1.15);
  mapN.z = sqrt(max(.05, 1. - dot(mapN.xy, mapN.xy)));
  normal = normalize(tbn * mapN);
}
`)
      .replace('#include <lights_fragment_end>', adapted)
      .replace('#include <roughnessmap_fragment>', `
float roughnessFactor = coated ? .92 : sort < .5 ? mix(.56, .7, folds.b) - .15 * min(1.5, shine) : sort < 2.5 ? .9 : sort < 3.5 ? .5 : sort < 4.5 ? .66 : sort < 5.5 ? .45 : sort < 6.5 ? .07 : sort < 9.5 ? .88 : .25;
`)
  }
  return m
}

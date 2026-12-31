import * as T from 'three'
import { sentOnce } from './smallNumbers.js'
import { winter } from './season.js'
import { cells, columns, rows, paintAtlas, fillGaps } from './leafPaint.js'

// The look of everything that grows: one picture, one shader. Sunlight shines
// through the leaves, a light wind moves them, the lower trunk may be limed,
// and in winter the sprays turn into bare twigs.
export const wind = { value: 0 }
// Where the player stands, and how far the near and the middle versions reach.
export const reach = { value: new T.Vector4(0, 0, 30, 90) }

let picture
export function leafPicture(phone = false) {
  if (picture) return picture
  const scale = phone ? 0.75 : 1.5,
    width = columns * 256 * scale,
    height = rows * 256 * scale
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const c = canvas.getContext('2d', { willReadFrequently: true })
  paintAtlas(c, scale)
  const { data } = c.getImageData(0, 0, width, height)
  picture = new T.DataTexture(fillGaps(new Uint8Array(data.buffer), width, height), width, height)
  canvas.width = canvas.height = 1
  picture.colorSpace = T.SRGBColorSpace
  picture.magFilter = T.LinearFilter
  picture.minFilter = T.LinearMipmapLinearFilter
  picture.generateMipmaps = true
  // Also on phones: a tuft is three times as wide as high, without this it is a lump.
  picture.anisotropy = 4
  if (phone) sentOnce(picture)
  picture.needsUpdate = true
  return picture
}

// Two versions share the pixels of a narrow band, so nothing jumps.
const common = `
  uniform float treeTime, winter;
  uniform vec4 treeReach;
  varying vec3 vFoliage, vTrait;
  varying vec4 vPlace;
  varying vec2 vShare;
  flat varying float vApart;
  float share(float edge, float d) {
    return edge <= 0. ? 0. : 1. - smoothstep(edge * .9, edge * 1.05, d);
  }
  // Between which distances a version is shown: 0 none, 1 the near one, 2 the middle one.
  vec2 shares(vec3 root, vec2 ring) {
    float d = distance(root.xz, treeReach.xy);
    return vec2(
      ring.x > 0. ? share(ring.x > 1.5 ? treeReach.w : treeReach.z, d) : 0.,
      ring.y > 0. ? share(ring.y > 1.5 ? treeReach.w : treeReach.z, d) : 1.);
  }
`
const cellOf = (name) => `vec2(${(cells[name] % columns).toFixed(1)},${Math.floor(cells[name] / columns).toFixed(1)})`
const uvPatch = `#include <uv_vertex>
  #ifdef USE_MAP
  if (winter > .5 && foliage.z > .5 && foliage.z < 1.5) {
    vec2 grid = vec2(${columns}., ${rows}.);
    vec2 cell = floor(uv * grid);
    vec2 bare = cell == ${cellOf('willow')} ? ${cellOf('strands')} : cell == ${cellOf('grass')} ? ${cellOf('straw')}
      : foliage.y > .5 ? ${cellOf('twigs')} : ${cellOf('twigs2')};
    vMapUv = (bare + uv * grid - cell) / grid;
  }
  // On waste land and between high grass some tufts are dry stalks in summer too.
  #ifdef USE_INSTANCING_COLOR
  if (winter < .5 && instanceColor.z > .25) {
    vec2 grid = vec2(${columns}., ${rows}.);
    vMapUv = (${cellOf('straw')} + fract(uv * grid)) / grid;
  }
  #endif
  #endif`
const windPatch = `
  #if defined(USE_BATCHING)
    mat4 stand = modelMatrix * batchingMatrix;
  #elif defined(USE_INSTANCING)
    mat4 stand = modelMatrix * instanceMatrix;
  #else
    mat4 stand = modelMatrix;
  #endif
  vec3 root = stand[3].xyz;
  float size = length(stand[1].xyz);
  float lift = position.y * size;
  float gust = .6 * sin(treeTime * .8 + root.x * .09 + root.z * .06) + .4 * sin(treeTime * 1.9 + root.x * .21 - root.z * .13);
  transformed.xz += vec2(.7, .5) * gust * .0009 * lift * lift / size;
  if (foliage.z > .5) transformed += .022 * sin(treeTime * vec3(2.6, 3.1, 2.2) + position.zxy * 2.3 + position.yzx * 1.7 + root.x) * min(1., lift * .5);
`
const parsVertex = `#include <common>
  attribute vec3 foliage;
  ${common}`
function patch(material) {
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { winter, treeTime: wind, treeReach: reach })
    s.vertexShader = s.vertexShader
      .replace('#include <common>', parsVertex)
      .replace('#include <uv_vertex>', uvPatch)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        ${windPatch}
        vFoliage = foliage;
        #if defined(USE_INSTANCING_COLOR) || defined(USE_BATCHING_COLOR)
          vTrait = vColor.xyz;
        #else
          vTrait = vec3(1., .5, 0.);
        #endif
        // The third value: 0 near, 1 middle, and a half more for a limed trunk.
        float version = floor(vTrait.z + .01);
        vTrait.z = (vTrait.z - version) * 2.;
        vApart = isOrthographic ? 9. : length((viewMatrix * stand * vec4(transformed, 1.)).xyz);
        vPlace = vec4(lift, normalize((stand * vec4(normal, 0.)).xyz));
        vShare = isOrthographic ? vec2(0., 1.) : shares(root, version > .5 ? vec2(1., 2.) : vec2(0., 1.));
        if (vShare.x >= 1. || vShare.y <= 0.) transformed *= 0.;`,
      )
    // Without smooth edges a pixel is leaf or gap. There the same help would close the
    // gaps, and a spray or a tuft becomes one lump.
    paintLeaves(s, material.alphaToCoverage ? 'mix(.16, .06, bareTwig)' : 'mix(-.03, .02, bareTwig)')
  }
  return material
}
function paintLeaves(s, keep) {
  s.fragmentShader = s.fragmentShader
    .replace('#include <common>', '#include <common>\n' + common)
    .replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\n float leafy = 1.;')
    .replace(
      '#include <map_fragment>',
      `
      float grain = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715))));
      #include <map_fragment>
      if (grain < vShare.x || grain >= vShare.y) discard;
      // A twig right in front of the eye would hide the street. A leaf goes as a whole
      // (one distance for all of it), a trunk dot by dot.
      if (!isOrthographic && grain > (vFoliage.z > .5 ? smoothstep(2.5, 2.75, vApart) : smoothstep(1., 2.8, length(vViewPosition)))) discard;
      // Small versions of the picture lose their thin leaves. Give them back.
      vec2 texel = max(abs(dFdx(vMapUv)), abs(dFdy(vMapUv))) * vec2(textureSize(map, 0));
      leafy = step(.5, vFoliage.z);
      float bareTwig = winter * leafy * (1. - step(1.5, vFoliage.z));
      // A spray seen from its edge would be a long streak.
      vec3 flatSide = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));
      float facing = abs(dot(flatSide, isOrthographic ? vec3(0., 0., 1.) : normalize(vViewPosition)));
      diffuseColor.a *= mix(1., smoothstep(.06, .3, facing), leafy * (1. - step(1.5, vFoliage.z)));
      if (!isOrthographic) diffuseColor.a *= 1. + leafy * ${keep} * max(0., log2(max(texel.x, texel.y)));`,
    )
    .replace(
      '#include <color_fragment>',
      `
      float pigment = dot(diffuseColor.rgb, vec3(.23, .66, .11));
      float warm = mix(.5, clamp(vFoliage.y + vTrait.y - .5, 0., 1.), leafy * (1. - bareTwig));
      diffuseColor.rgb *= mix(vFoliage.x, 1., bareTwig) * vTrait.x * mix(vec3(.86, .98, 1.08), vec3(1.12, 1.02, .86), warm);
      // A blue spruce has a pale skin of wax on its needles.
      diffuseColor.rgb = mix(diffuseColor.rgb, pigment * vec3(1.02, 1.32, 1.42), leafy * step(vTrait.y, -1.));
      // Dry stalks: neither their colour nor the light in them is that of a leaf.
      float dead = leafy * (floor(vMapUv * vec2(${columns}., ${rows}.)) == ${cellOf('straw')} ? 1. : 0.);
      diffuseColor.rgb *= mix(vec3(1.), vec3(.90, .98, 1.12), dead);
      // Whitewash against insects and frost, up to the hip.
      float lime = vTrait.z * (1. - leafy) * (1. - smoothstep(.8, .86, vPlace.x + .04 * sin(vMapUv.x * 300.)));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.7, .69, .64) * (.9 + .22 * min(.5, pigment)), lime * .97);
      float snow = winter * mix(
        smoothstep(.35, .9, vPlace.z) * .8,
        smoothstep(.0, .14, pigment + .07 * vPlace.z - .03) * .62 * step(1.5, vFoliage.z), leafy);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72, .79, .88), snow);`,
    )
    .replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ?', '(gl_FrontFacing || leafy > .5) ?'))
    .replace(
      '#include <lights_fragment_begin>',
      `#include <lights_fragment_begin>
      #if NUM_DIR_LIGHTS > 0
      {
        // A leaf in front of the sun glows yellow green.
        float green = leafy * (1. - bareTwig) * (1. - .7 * dead);
        float away = max(0., .35 - dot(normal, directLight.direction));
        float glare = pow(max(0., -dot(geometryViewDir, directLight.direction)), 4.);
        reflectedLight.directDiffuse += green * directLight.color * BRDF_Lambert(diffuseColor.rgb * vec3(1.06, 1.1, .6)) * (.3 * away + .6 * glare + .04);
        // Some of it comes through the whole crown, also where the crown lies in its own shade.
        reflectedLight.directDiffuse += green * directionalLights[0].color * BRDF_Lambert(diffuseColor.rgb * vec3(.94, 1.08, .68)) * .11;
        // Light from the street is brown, but in a crown it went from leaf to leaf.
        irradiance = mix(irradiance, dot(irradiance, vec3(.3, .5, .2)) * vec3(1.02, 1.14, .98), green * mix(.2, .75, clamp(directionalLights[0].color.g * .4, 0., 1.)));
      }
      #endif`,
    )
    .replace(
      '#include <opaque_fragment>',
      `if (isOrthographic) outgoingLight = sqrt(diffuseColor.rgb);
      #include <opaque_fragment>`,
    )
}
export function foliageMaterial(map, smoothEdges) {
  return patch(new T.MeshLambertMaterial({ map, side: T.DoubleSide, alphaTest: 0.42, alphaToCoverage: smoothEdges }))
}
// The shadow of a spray has the same gaps, and in winter only its twigs.
export function foliageShadow(map) {
  const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map, alphaTest: 0.42, side: T.DoubleSide })
  m.onBeforeCompile = (s) => {
    s.uniforms.winter = winter
    s.uniforms.treeTime = wind
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\n attribute vec3 foliage;\n uniform float winter, treeTime;')
      .replace('#include <uv_vertex>', uvPatch)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + windPatch)
  }
  return m
}
export function leafGeometry({ position, normal, uv, foliage, index }) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(position, 3))
  g.setAttribute('normal', new T.BufferAttribute(normal, 3))
  g.setAttribute('uv', new T.BufferAttribute(uv, 2))
  g.setAttribute('foliage', new T.BufferAttribute(foliage, 3))
  g.setIndex(new T.BufferAttribute(index, 1))
  g.computeBoundingSphere()
  return g
}

// ---- far away: one picture per tree, always turned to the camera

export const views = 4
export const frame = { width: 160, height: 192, columns: 16 }
// Takes pictures of shapes from four sides, without light. The light is added
// when they are shown. "count" is the number of shapes there will be.
// material: what they are drawn with, for ask().
export function photographer(renderer, count, phone, material) {
  const lines = Math.ceil((count * views) / frame.columns),
    k = phone ? 0.5 : 1,
    w = frame.width * k,
    h = frame.height * k,
    room = frame.width / frame.height
  const album = new T.WebGLRenderTarget(w * frame.columns, h * lines, {
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
    depthBuffer: false,
  })
  album.texture.anisotropy = phone ? 1 : 4
  // Four sides side by side, with clean edges, then into the album.
  const film = new T.WebGLRenderTarget(w * views, h, { samples: 4 })
  const studio = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100)
  camera.position.z = 50
  const print = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: { film: { value: film.texture } },
      vertexShader: 'varying vec2 at; void main(){ at=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: 'uniform sampler2D film; varying vec2 at; void main(){ gl_FragColor=texture2D(film,at); }',
      depthTest: false,
      depthWrite: false,
      blending: T.NoBlending,
    }),
  )
  print.frustumCulled = false
  const wall = new T.Scene().add(print)
  const taken = []
  function take(list) {
    const before = renderer.getRenderTarget(),
      alpha = renderer.getClearAlpha(),
      colour = renderer.getClearColor(new T.Color()),
      auto = renderer.autoClear,
      shadows = renderer.shadowMap.autoUpdate,
      time = wind.value
    try {
      wind.value = 0
      renderer.shadowMap.autoUpdate = false
      renderer.setClearColor(0, 0)
      for (const { i, geometry, material, tall } of list) {
        const models = []
        for (let v = 0; v < views; v++) {
          const mesh = new T.Mesh(geometry, material)
          mesh.frustumCulled = false
          mesh.rotation.y = (-v / views) * Math.PI * 2
          mesh.position.x = (v + 0.5 - views / 2) * tall * room
          models.push(mesh)
        }
        studio.add(...models)
        Object.assign(camera, { left: (-tall * room * views) / 2, right: (tall * room * views) / 2, top: tall, bottom: 0 })
        camera.updateProjectionMatrix()
        renderer.autoClear = true
        renderer.setRenderTarget(film)
        renderer.render(studio, camera)
        studio.remove(...models)
        const n = i * views
        album.viewport.set((n % frame.columns) * w, Math.floor(n / frame.columns) * h, w * views, h)
        renderer.autoClear = false
        renderer.setRenderTarget(album)
        renderer.render(wall, camera)
      }
    } finally {
      wind.value = time
      renderer.setRenderTarget(before)
      renderer.setClearColor(colour, alpha)
      renderer.autoClear = auto
      renderer.shadowMap.autoUpdate = shadows
    }
  }
  // The graphics card has lost everything, also these pictures.
  renderer.domElement.addEventListener('webglcontextrestored', () => take(taken))
  return {
    texture: album.texture,
    lines,
    // Asks for the two programs of a picture, long before the first one is taken. A program
    // also depends on the sheet it draws on, and there is no light in the studio.
    ask() {
      const before = renderer.getRenderTarget(),
        tree = new T.Mesh(print.geometry, material)
      try {
        renderer.setRenderTarget(film)
        renderer.compile(tree, camera, studio)
        renderer.setRenderTarget(album)
        renderer.compile(wall, camera)
      } finally {
        renderer.setRenderTarget(before)
      }
    },
    // Gives back how high the picture is, in heights of the tree.
    add(i, geometry, material, height) {
      geometry.computeBoundingBox()
      const { min, max } = geometry.boundingBox
      const half = Math.max(-min.x, max.x, -min.z, max.z) + 0.1
      const tall = Math.max(max.y * 1.03 + 0.1, (half * 2) / room)
      const shot = { i, geometry, material, tall }
      taken.push(shot)
      take([shot])
      return tall / height
    },
    // The same trees after a change of season.
    again: () => take(taken),
  }
}
// instanceMatrix carries: [height of the picture, turn, first picture, -],
// [brightness, warmth, -, -], unused, and the place.
export function cardMaterial(map, lines, smoothEdges) {
  const material = new T.MeshLambertMaterial({ map, side: T.DoubleSide, alphaTest: 0.5, alphaToCoverage: smoothEdges })
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { winter, treeTime: wind, treeReach: reach })
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\n' + common)
      .replace(
        '#include <uv_vertex>',
        `
        vec3 root = instanceMatrix[3].xyz;
        float tall = instanceMatrix[0].x;
        vec3 heart = root + vec3(0., tall * .45, 0.);
        vec3 toward = normalize(cameraPosition - heart);
        vec2 flat2 = normalize(toward.xz + vec2(1e-5, 0.));
        float view = mod(floor((atan(flat2.x, flat2.y) - instanceMatrix[0].y) / 6.2831853 * ${views}. + .5), ${views}.);
        float cell = instanceMatrix[0].z + view;
        vMapUv = (vec2(mod(cell, ${frame.columns}.), floor(cell / ${frame.columns}.)) + uv * .98 + .01) / vec2(${frame.columns}., ${lines}.);`,
      )
      .replace(
        '#include <beginnormal_vertex>',
        `
        vec3 sideways = vec3(flat2.y, 0., -flat2.x);
        // From a terrace the picture leans back, so that crowns do not get thin.
        vec3 upright = normalize(mix(vec3(0., 1., 0.), cross(toward, sideways), smoothstep(.3, .8, abs(toward.y))));
        vec3 objectNormal = normalize(sideways * position.x * 1.7 + upright * (position.y - .45) * 1.5 + vec3(flat2.x, .25, flat2.y) * .62);`,
      )
      .replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal = normalMatrix * objectNormal;')
      .replace(
        '#include <begin_vertex>',
        `
        vShare = shares(root, vec2(2., 0.));
        vec3 transformed = heart + sideways * position.x * tall * ${(frame.width / frame.height).toFixed(4)} + upright * (position.y - .45) * tall;
        if (vShare.x >= 1.) transformed = root;
        vFoliage = vec3(1., .5, 2.);
        vTrait = vec3(instanceMatrix[1].xy, 0.);
        vPlace = vec4(position.y * tall, 0., 0., 0.);
        // Never right in front of the eye, see paintLeaves.
        vApart = 9.;`,
      )
      .replace('#include <project_vertex>', 'vec4 mvPosition = viewMatrix * vec4(transformed, 1.);\n gl_Position = projectionMatrix * mvPosition;')
      .replace('#include <worldpos_vertex>', 'vec4 worldPosition = vec4(transformed, 1.);')
    paintLeaves(s, smoothEdges ? '.1' : '.02')
    s.fragmentShader = s.fragmentShader
      .replace('#include <map_fragment>', 'vec4 baked = texture2D(map, vMapUv);\n diffuseColor.rgb *= baked.rgb * baked.rgb / max(.05, baked.a * baked.a);\n diffuseColor.a = baked.a;')
      // Snow and bare twigs are in the picture already.
      .replace('float snow = winter *', 'float snow = 0. *')
      // Crowns shade themselves close by. Here that is a share of the sunlight.
      .replace('float away =', 'reflectedLight.directDiffuse *= .7;\n float away =')
      .replace('(.3 * away + .6 * glare + .04)', '(.12 * away + .3 * glare)')
      .replace('vec3(1.06, 1.1, .6)', 'vec3(1.)')
      .replace('float bareTwig = winter *', 'float bareTwig = 0. *')
      // Its cells are trees, none of them is straw.
      .replace('float dead = leafy *', 'float dead = 0. *')
  }
  return material
}
export function cardGeometry() {
  return new T.PlaneGeometry(1, 1).translate(0, 0.5, 0)
}

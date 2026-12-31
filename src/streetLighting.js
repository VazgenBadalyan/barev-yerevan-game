import { prepareReflection } from './reflectionPrep.js'
import * as T from 'three'
import { evening } from './squareShow.js'
import { cityPoint } from './republicPlan.js'

// The visible halo and the pool below it share the same measured lamp locations.
export const squareLamps = [
  ...[-30, 46].flatMap((x) => [-86, -104, -122].map((z) => [x, z])),
  // The first one stood at -26 until the big screen came (screenSpot.js).
  ...[-22, -13, 28, 41].map((x) => [x, -53]),
  [-71, -29],
  [-90, -4],
  [-63, 51],
  [61, 51],
  [96, -23],
  [69, -52],
  [-36, -130],
  [47, -131],
  [-25, 44],
  [-10, 44],
  [9, 44],
  [24, 44],
].map(([x, z]) => cityPoint(x, z))

// Lanterns that a sight puts down by hand outside the list above. They light the
// ground and get a halo like all others.
const single = []
export function lampAt(x, z, y = 5.28) {
  const known = squareLamps.concat(single).find((q) => Math.hypot(q.x - x, q.z - z) < 3)
  if (known) return known
  single.push({ x, z, y })
  dirty = true
  // Whoever knows that this one can fall writes it down there as "of".
  return single.at(-1)
}

// One 64 KiB irradiance map for every pavement tile around the player.
// Regenerate on a coarse grid, never per frame or per material.
const side = 256,
  metres = 2
const field = new Uint8Array(side * side)
const texture = new T.DataTexture(field, side, side, T.RedFormat)
texture.minFilter = texture.magFilter = T.LinearFilter
const origin = new T.Vector2()
export function bindLamps(shader) {
  shader.uniforms.lightField = { value: texture }
  shader.uniforms.fieldOrigin = { value: origin }
}
export const lightFieldGLSL = `
 uniform sampler2D lightField;
 uniform vec2 fieldOrigin;
 float streetLight(vec2 p) {
   vec2 rel=(p-fieldOrigin)/${(side * metres).toFixed(1)};
   float falloff=1.-smoothstep(.34,.49,max(abs(rel.x),abs(rel.y)));
   return texture2D(lightField,.5+rel).r*falloff;
 }
`
function stamp(x, z, radius) {
  const cx = (x - origin.x) / metres + side / 2 - 0.5,
    cy = (z - origin.y) / metres + side / 2 - 0.5
  const r = radius / metres
  for (let j = Math.max(0, Math.ceil(cy - r)); j <= Math.min(side - 1, cy + r); j++) {
    for (let i = Math.max(0, Math.ceil(cx - r)); i <= Math.min(side - 1, cx + r); i++) {
      const k = 1 - ((i - cx) ** 2 + (j - cy) ** 2) / (r * r)
      if (k <= 0) continue
      const slot = j * side + i
      field[slot] = Math.min(255, field[slot] + Math.round(221 * k * k))
    }
  }
}
// How well the lamps light the street around a place, from 0 to 1. The mean of 40
// metres, so it does not go up and down with each lamp one walks past.
export function lampsAround(x, z) {
  const cx = Math.round((x - origin.x) / metres + side / 2),
    cz = Math.round((z - origin.y) / metres + side / 2)
  if (cx < 10 || cz < 10 || cx > side - 11 || cz > side - 11) return 0
  let sum = 0
  for (let j = cz - 10; j <= cz + 10; j += 2) for (let i = cx - 10; i <= cx + 10; i += 2) sum += field[j * side + i]
  return Math.min(1, sum / 121 / 90)
}
let dirty = true
export function lightsChanged() {
  dirty = true
}
// Use the centres of the light covers on the actual street furniture.
// Republic Square has dedicated lanterns. Only collect ordinary poles,
// Abovyan's three globes, the Firdus court and the Sarmen fixtures here.
export function lampHeads(boxes, heightAt) {
  const points = []
  for (const [x, y, z, , , , , pigment] of boxes) {
    if (
      y < 3.9 ||
      (pigment !== 0xfdeac7 &&
        pigment !== 0xffebbf &&
        pigment !== 0xffe8bd &&
        pigment !== 0xffefce &&
        pigment !== 0xffefcf)
    )
      continue
    points.push([x, heightAt(x, z) + y, z])
  }
  return points
}

// One depth-tested point batch across all loaded streets. Refill only when
// the pavement light field moves or a tile changes. No per-pole lights.
export function streetHalos(scene) {
  const geometry = new T.BufferGeometry()
  const coords = new T.Float32BufferAttribute(new Float32Array(2048 * 3), 3).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position', coords)
  geometry.setDrawRange(0, 0)
  const material = new T.ShaderMaterial({
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
    uniforms: { dusk: evening, heightPx: { value: 720 } },
    vertexShader: `
      uniform float heightPx;
      varying float fade;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        float d=-p.z;
        fade=smoothstep(.5,2.,d)*(1.-smoothstep(125.,234.,d));
        // Bring the light forward just enough to clear its housing.
        gl_Position=projectionMatrix*p;
        vec4 bias=projectionMatrix*vec4(p.xy,p.z+.39,1.);
        gl_Position.z=bias.z*gl_Position.w/max(.1,bias.w);
        gl_PointSize=clamp(heightPx*3.52/max(1.,d),7.,159.);
      }`,
    fragmentShader: `
      uniform float dusk;
      varying float fade;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float r=dot(p,p);
        float glow=(.103*exp(-r*14.)+.298*exp(-r*109.))*(1.-smoothstep(.12,.25,r));
        float bulb=exp(-dot(p*vec2(17.,29.),p*vec2(17.,29.)));
        gl_FragColor=vec4(vec3(1.,.745,.391)*glow+vec3(1.,.98,.82)*bulb,fade*dusk);
      }`,
  })
  const dots = new T.Points(geometry, material)
  dots.visible = false
  dots.frustumCulled = false
  dots.onBeforeRender = (renderer) => {
    material.uniforms.heightPx.value = renderer.domElement.height
  }
  scene.add(dots)
  prepareReflection(dots)
  return {
    set visible(value) {
      dots.visible = value && evening.value > 0.005
    },
    fill(tiles, x, z) {
      let n = 0
      for (const tile of tiles.values())
        for (const [a, y, b, lamp] of tile.heads) {
          if (lamp?.down || n === coords.count || Math.abs(a - x) > 273 || Math.abs(b - z) > 273) continue
          coords.setXYZ(n++, a, y, b)
        }
      for (const q of single)
        if (!q.of?.down && n < coords.count && Math.abs(q.x - x) < 273 && Math.abs(q.z - z) < 273) coords.setXYZ(n++, q.x, q.y, q.z)
      coords.clearUpdateRanges()
      if (n) {
        coords.addUpdateRange(0, n * 3)
        coords.needsUpdate = true
      }
      geometry.setDrawRange(0, n)
    },
  }
}

export function updateLights(p, tiles, halos) {
  if (evening.value <= 0) return
  const x = Math.round(p.x / 64) * 64,
    z = Math.round(p.z / 64) * 64
  if (!dirty && origin.x === x && origin.y === z) return
  origin.set(x, z)
  dirty = false
  field.fill(0)
  for (const q of squareLamps) if (!q.of?.down) stamp(q.x, q.z, 29)
  for (const q of single) if (!q.of?.down) stamp(q.x, q.z, 20)
  for (const tile of tiles.values()) for (const q of tile.lamps) if (!q.post?.down) stamp(q.x, q.z, 20)
  halos?.fill(tiles, x, z)
  texture.needsUpdate = true
}

// One shadow-free beam for the occupied car, including on slopes and steps.
// Keep the light count stable across time changes and getting in and out.
// It is here from the start, because every program depends on how many lights there are.
export const headlamp = new T.SpotLight(0xfff9ec, 0, 42, 0.59, 0.68, 1.2)
export function drivingLight(scene, light = headlamp) {
  scene.add(light, light.target)
  return (car) => {
    light.intensity = car ? 138 * evening.value : 0
    if (!light.intensity) return
    light.position.set(0, 0.91, 2.39).applyQuaternion(car.group.quaternion).add(car.pos)
    light.target.position.set(0, -0.45, 14).applyQuaternion(car.group.quaternion).add(car.pos)
  }
}

// Lens midpoints measured in metres on each of the seven vehicle models.
// Emit only the pair facing the camera. Depth testing hides the pair behind walls.
const gt = [0.71, 0.54, 2.27, 0.77, 0.85, -2.29]
const lenses = [
  gt,
  [0.69, 0.73, 2.39, 0.76, 0.96, -2.4],
  [0.66, 0.76, 2.025, 0.7, 0.97, -1.98],
  gt,
  [0.7, 0.94, 2.3, 0.73, 1.11, -2.29],
  [0.71, 0.94, 2.3, 0.74, 1.08, -2.3],
  gt,
]
export function trafficLights(scene, fleet, camera) {
  const geometry = new T.BufferGeometry()
  const points = (fleet.length + 1) * 2
  const positions = new T.Float32BufferAttribute(new Float32Array(points * 3), 3).setUsage(T.DynamicDrawUsage)
  const signal = new T.Float32BufferAttribute(new Float32Array(points), 1).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position', positions)
  geometry.setAttribute('signal', signal)
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { dusk: evening, heightPx: { value: 720 } },
    vertexShader: `
      attribute float signal;
      varying float strength;
      uniform float heightPx;
      void main(){
        strength=signal;
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp(heightPx*(signal>0.?1.8:1.06)/max(.1,-p.z),5.,126.);
      }`,
    fragmentShader: `
      varying float strength;
      uniform float dusk;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float r=dot(p,p);
        float intensity=(.16*exp(-r*16.)+.32*exp(-r*86.)+.89*exp(-r*344.))*(1.-smoothstep(.17,.25,r));
        vec3 tint=strength>0.?vec3(.92,.954,1.):vec3(1.,.06,.014);
        gl_FragColor=vec4(tint,intensity*dusk*abs(strength));
      }`,
  })
  const halos = new T.Points(geometry, material)
  halos.frustumCulled = halos.visible = false
  scene.add(halos)
  const rel = new T.Vector3(),
    p = new T.Vector3()
  let next = 0
  function add(car) {
    if (!car?.group.visible) return
    const q = car.group.quaternion
    rel.subVectors(camera.position, car.pos).normalize()
    const facing = rel.dot(p.set(0, 0, 1).applyQuaternion(q))
    if (Math.abs(facing) < 0.26) return
    const lens = car.lamps ?? lenses[car.modelIndex],
      j = facing > 0 ? 0 : 3
    const gain =
      T.MathUtils.smoothstep(Math.abs(facing), 0.26, 0.91) * (facing > 0 ? 1 : car.braking ? 1.08 : 0.48)
    for (let s = -1; s <= 1; s += 2) {
      p.set(s * lens[j], lens[j + 1] * car.obj.scale.y, lens[j + 2])
        .applyQuaternion(q)
        .add(car.pos)
      positions.setXYZ(next, p.x, p.y, p.z)
      signal.setX(next++, gain * Math.sign(facing))
    }
  }
  return (active, height) => {
    halos.visible = false
    if (evening.value < 0.01) return
    next = 0
    for (const v of fleet) add(v.car)
    add(active)
    if (!next) return
    material.uniforms.heightPx.value = height
    positions.needsUpdate = signal.needsUpdate = true
    geometry.setDrawRange(0, next)
    halos.visible = true
  }
}

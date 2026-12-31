// Mane and two colleagues at work. They are figures of the game with faces of the game:
// only the clothes are those one sees in the workshop, a shirt with small red checks, an
// apron of linen, two knitted jumpers.
import * as T from 'three'
import { phone } from './engine.js'
import { painted } from './outingKit.js'
import { outingPeople } from './outingPeople.js'
import { krunkOutline, letterMap } from './vaseLetters.js'
import { finishedVase } from './brutentsVase.js'

const { PI, sin, cos, abs, sqrt, max, min } = Math

// Clothes are painted where the figure stands upright: rest is that place, in metres from
// the hips, sort says what it is (0 skin, 1 blouse, 2 skirt, 9 stockings), natural the grey
// cloth with its folds.
const checks = `
float cloth = clamp(natural.g * 5.2, .35, 1.7);
if (sort > .5 && sort < 1.5) {
  bool sleeve = abs(rest.x) > .17 && rest.y > .1;
  vec2 at = sleeve ? tailoring * vec2(2.87, 2.66) : vec2(atan(rest.x, rest.z + .02) * .1337, rest.y);
  float fine = max(length(fwidth(at)), .0002), size = .0085;
  // Threads of red and white cross. Far away they become one calm pink.
  vec2 q = abs(fract(at / size) - .5), band = smoothstep(vec2(.25 - fine / size), vec2(.25 + fine / size), q);
  band = mix(band, vec2(.5), smoothstep(.35, .9, fine / size));
  vec3 red = vec3(.42, .055, .085);
  diffuseColor.rgb = vec3(.74, .70, .68) * mix(vec3(1.), red / .74, band.x * .72) * mix(vec3(1.), red / .74, band.y * .72) * cloth;
}
// Dark trousers show below the apron.
if ((sort < .5 || sort > 8.5) && rest.y < -.3) {
  diffuseColor.rgb = vec3(.022, .024, .034);
  skin = 0.;
}
{
  vec3 linen = vec3(.29, .232, .142) * (.94 + .12 * seed21(floor(vec2(atan(rest.x, rest.z) * 260., rest.y * 900.)))) * mix(1., cloth, .55);
  float side = abs(rest.x), edge = 9.;
  // The skirt of the apron goes round almost to the back.
  if (sort > 1.5 && sort < 2.5) edge = (3.1416 - abs(atan(rest.x, rest.z + .01))) * .16 - .055;
  // The bib, wider below, and two bands up to the neck.
  else if (sort > .5 && sort < 1.5 && rest.z > 0. && side < .17) {
    float bib = min(mix(.135, .088, smoothstep(.06, .36, rest.y)) - side, .375 - rest.y);
    float strap = min(.012 - abs(side - mix(.078, .062, smoothstep(.36, .56, rest.y))), rest.y - .36);
    edge = max(bib, strap);
  } else edge = -9.;
  if (sort > .5 && sort < 2.5 && edge > -.006) {
    float w = max(length(fwidth(rest)), .0006);
    if (sort < 1.5 && rest.y > .3) linen *= .97;
    // A hem, a shadow beside it, and a pocket at the hip.
    linen *= 1. - .3 * exp(-pow((edge - .009) / .0016, 2.)) * step(edge, .05);
    vec2 p = vec2(rest.x, rest.y + .17);
    float pocket = max(abs(p.x) - .105, abs(p.y) - .075);
    if (sort > 1.5 && rest.z > 0.) linen *= 1. - .34 * (1. - smoothstep(.0012, .0012 + w * 1.5, abs(pocket))) - .3 * (1. - smoothstep(.001, .001 + w * 1.5, abs(p.x))) * step(abs(p.y), .075);
    // The band that ties it.
    linen *= 1. - .22 * exp(-pow((rest.y - .098) / .003, 2.)) - .22 * exp(-pow((rest.y - .062) / .003, 2.));
    diffuseColor.rgb = mix(diffuseColor.rgb * .55, linen, smoothstep(-w * .5, w * .5, edge));
    // Hands were wiped on it.
    float dust = smoothstep(.55, .95, .5 + .28 * sin(rest.x * 47. + 3. * sin(rest.y * 21.)) + .3 * sin(rest.y * 33. + 2. * sin(rest.x * 29.)) + .12 * sin(rest.x * 160. + rest.y * 90.));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.5, .47, .43), .22 * dust * smoothstep(.3, .05, side) * step(0., rest.z));
  }
}
`
function dressed(body, glsl, name) {
  const { material } = body.figure
  for (const m of [material, material.userData.strands].filter(Boolean)) {
    const before = m.onBeforeCompile, key = m.customProgramCacheKey()
    m.customProgramCacheKey = () => key + name
    m.onBeforeCompile = function (s, renderer) {
      before.call(this, s, renderer)
      // After the last word of the figure itself, which gives skin and hair their colour back.
      s.fragmentShader = s.fragmentShader.replace('diffuseColor.rgb = before;', 'diffuseColor.rgb = before;\n' + glsl)
    }
    m.needsUpdate = true
  }
}

// Both hands go where the work is. Two bones and a goal: the elbow points to `out`.
const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), way = new T.Vector3(), elbow = new T.Vector3(), from = new T.Vector3(), to = new T.Vector3()
const parent = new T.Quaternion(), own = new T.Quaternion(), turn = new T.Quaternion()
function aim(bone, tail, goal) {
  bone.updateWorldMatrix(true, false)
  from.setFromMatrixPosition(bone.matrixWorld)
  tail.updateWorldMatrix(false, false)
  to.setFromMatrixPosition(tail.matrixWorld).sub(from).normalize()
  way.subVectors(goal, from).normalize()
  turn.setFromUnitVectors(to, way)
  bone.parent.getWorldQuaternion(parent)
  bone.getWorldQuaternion(own).premultiply(turn)
  bone.quaternion.copy(parent.invert().multiply(own))
  bone.updateWorldMatrix(false, false)
}
function reach(bones, side, goal, out) {
  const upper = bones['UpperArm_' + side], lower = bones['LowerArm_' + side], hand = bones['Hand_' + side]
  upper.updateWorldMatrix(true, false)
  lower.updateWorldMatrix(false, false)
  hand.updateWorldMatrix(false, false)
  a.setFromMatrixPosition(upper.matrixWorld)
  b.setFromMatrixPosition(lower.matrixWorld)
  c.setFromMatrixPosition(hand.matrixWorld)
  const l1 = a.distanceTo(b), l2 = b.distanceTo(c), axis = c.subVectors(goal, a), far = axis.length(), d = max(abs(l1 - l2) + 0.02, min(far, (l1 + l2) * 0.985))
  axis.divideScalar(far || 1)
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
  elbow.copy(out).addScaledVector(axis, -axis.dot(out)).normalize().multiplyScalar(sqrt(max(0, l1 * l1 - along * along))).addScaledVector(axis, along).add(a)
  const e = elbow.clone(), end = a.addScaledVector(axis, d).clone()
  aim(upper, lower, e)
  aim(lower, hand, end)
}
// The brush: its tip on the ball, its stick through the fingers.
const up = new T.Vector3(0, 1, 0)
function point(tool, finger, x, y, z) {
  finger.updateWorldMatrix(true, false)
  tool.position.set(x, y, z)
  to.setFromMatrixPosition(finger.matrixWorld).sub(tool.position)
  to.y += 0.035
  tool.quaternion.setFromUnitVectors(up, to.normalize())
}
const round = (size) => {
  const g = new T.LatheGeometry(krunkOutline.map(([x, y]) => new T.Vector2(x * size, y * size)), phone ? 18 : 36)
  return g.translate(0, -krunkOutline.at(-1)[1] * size * 0.5, 0)
}

// A vase keeps its letters and its dents in pictures of its own, where the stage does not look
// when it tidies up.
export function picturesOf(group) {
  group.traverse((o) => {
    for (const q of Object.values(o.material?.u ?? {})) if (q?.value?.isTexture) q.value.dispose()
  })
}

// A figure has three levels of detail. In a room nobody is far away, so the city's rule would
// always take the finest. Here: the finest within four metres, and the plainest for shadows.
// A phone has a smaller picture and changes earlier.
const close = phone ? 2.6 : 4, distant = phone ? 5.5 : 12
function lighter(body) {
  const { figure } = body, draw = figure.onBeforeRender, eye = new T.Vector3(), own = new T.Vector3()
  figure.onBeforeRender = function (renderer, scene, camera, geometry, material = this.material) {
    draw.call(this, renderer, scene, camera, geometry, material)
    const steps = this.geometry.userData.levels
    const d = eye.setFromMatrixPosition(camera.matrixWorld).distanceTo(own.setFromMatrixPosition(this.matrixWorld))
    if (!steps || d < close) return
    this.step = steps[d < distant ? 1 : 2]
    this.geometry.setDrawRange(this.step[0], this.step[material.userData.strands ? 2 : 1])
  }
  figure.onBeforeShadow = function () {
    const steps = this.geometry.userData.levels
    if (steps) this.geometry.setDrawRange(steps[2][0], steps[2][1])
  }
}

export function workshopPeople(scene, plan, spots, { env } = {}) {
  const crowd = outingPeople(scene, plan), extra = [], goal = new T.Vector3(), out = new T.Vector3()
  const wood = new T.MeshStandardMaterial({ color: 0xb98a52, roughness: 0.6 }), hair = new T.MeshStandardMaterial({ color: 0x2b2f6b, roughness: 0.8 })
  extra.push(wood, hair)
  // Letters on bare clay, blue-grey before the fire, and only as far as the work has come.
  const begun = (seed, rows) => {
    const S = phone ? 512 : 1024, map = painted(S, S / 2, (g) => {
      g.fillStyle = '#efe8df'
      g.fillRect(0, 0, S, S / 2)
      g.beginPath()
      g.rect(0, 0, S, (S / 2) * rows)
      g.rect(0, 0, S * 0.46, (S / 2) * (rows + 0.055))
      g.clip()
      g.globalAlpha = 0.72
      g.drawImage(letterMap('krunk', seed, { width: S, height: S / 2 }), 0, 0, S, S / 2)
    })
    const m = new T.MeshStandardMaterial({ map, roughness: 0.94, envMap: env, envMapIntensity: 0.5 })
    extra.push(m, map)
    return m
  }
  const brush = () => {
    const g = new T.Group(), rod = new T.Mesh(new T.CylinderGeometry(0.0032, 0.0024, 0.17, 6), wood), tip = new T.Mesh(new T.ConeGeometry(0.0036, 0.022, 6), hair)
    rod.position.y = 0.105
    tip.position.y = 0.011
    tip.rotation.x = PI
    g.add(rod, tip)
    return g
  }
  // Somebody who sits at the long table and paints: the ball turns a little, then come some
  // strokes, then a look at it.
  function painter({ z, colour, trousers, hairs, face, late, name, lines }) {
    const ball = new T.Mesh(round(1), begun(late, late === 1 ? 0.52 : 0.34)), tool = brush(), mid = new T.Vector3(-2.44, spots.table.y + 0.15, z + 0.01)
    ball.castShadow = ball.receiveShadow = true
    ball.position.copy(mid)
    scene.add(ball, tool)
    const person = crowd.add({
      style: 2, face, serial: 1 + late, shirt: colour, x: -2.93, z, yaw: PI / 2, pose: 'sit', seat: 0.445, name, lines, solid: false,
      dress(body) {
        lighter(body)
        // They sit where the sun hardly comes.
        if (phone) body.figure.castShadow = false
        const dyes = body.figure.material.userData.dyes.value
        dyes[0].set(hairs)
        dyes[2].set(trousers)
      },
    })
    const middle = new T.Vector3()
    person.posed = (_, dt, t) => {
      const { bones } = person.body, k = t * 0.9 + late * 2.7, beat = k % 7, at = beat < 5 ? sin(k * 5.2) : 0, away = max(0, min(1, (beat - 5) * 2, (7 - beat) * 2))
      bones.Spine.rotation.x = 0.2 - 0.08 * away
      bones.Head.rotation.x += 0.36 - 0.12 * away
      ball.rotation.set(0.5, Math.floor(k / 7) * 0.9 + 0.9 * max(0, min(1, (beat - 5.4) * 1.2)), 0.2)
      middle.set(ball.position.x, ball.position.y, ball.position.z)
      ball.position.y = mid.y + 0.004 * sin(k * 0.7)
      // The left hand holds it from below, the right one has the brush.
      goal.set(mid.x - 0.05, mid.y - 0.06, mid.z - 0.1)
      reach(bones, 'L', goal, out.set(-0.3, -0.9, -0.5))
      aim(bones.Hand_L, bones.Fingers_L, goal.set(mid.x + 0.03, mid.y - 0.075, mid.z - 0.01))
      const tx = mid.x - 0.045 - 0.05 * away, ty = mid.y + 0.05 + 0.014 * at + 0.03 * away, tz = mid.z + 0.062 + 0.004 * cos(k * 5.2) + 0.03 * away
      goal.set(tx - 0.085, ty + 0.03, tz + 0.13)
      reach(bones, 'R', goal, out.set(-0.3, -0.9, 0.5))
      aim(bones.Hand_R, bones.Fingers_R, goal.set(tx - 0.02, ty + 0.04, tz + 0.05))
      point(tool, bones.Fingers_R, tx, ty, tz)
      const { group } = person.body
      ball.visible = tool.visible = group.visible && !person.out
    }
    return person
  }

  // Mane stands where one comes in, wipes a finished vase and looks up.
  const mane = crowd.add({
    style: 5, face: 0, serial: 4, shirt: 0xb86a74, x: -0.55, z: 0.75, yaw: 2.5, pose: 'stand', name: 'Mane',
    lines: [['Բարև ձեզ, ներս եկեք', 'Hello, come in']],
    dress(body) {
      lighter(body)
      dressed(body, checks, ' apron')
    },
  })
  const vase = finishedVase(undefined, { env }), rag = new T.Mesh(new T.SphereGeometry(0.036, 10, 8), new T.MeshStandardMaterial({ color: 0xd9d3c6, roughness: 1 }))
  extra.push(rag.material)
  rag.scale.set(1, 0.7, 1.2)
  scene.add(vase, rag)
  let holds = 1, wish = 1
  const p = new T.Vector3(), right = new T.Vector3(), front = new T.Vector3()
  mane.posed = (_, dt, t) => {
    const { bones, group } = mane.body, talking = mane.talk > 0 || mane.wave > 0
    holds += (wish - holds) * (1 - Math.exp(-dt * 6))
    vase.visible = rag.visible = group.visible && !mane.out && holds > 0.5
    if (holds < 0.02) return
    front.set(sin(group.rotation.y), 0, cos(group.rotation.y))
    right.set(-front.z, 0, front.x)
    const work = talking ? 0 : 1, k = t * 1.7
    p.copy(group.position).addScaledVector(front, 0.29).addScaledVector(right, -0.02)
    p.y += 1.0
    vase.position.set(p.x, p.y - 0.07, p.z)
    vase.rotation.y = t * 0.22 * 1.2
    bones.Head.rotation.x += 0.2 * work
    goal.copy(p).addScaledVector(right, -0.085).addScaledVector(front, -0.075)
    goal.y -= 0.075
    reach(bones, 'L', goal, out.copy(right).multiplyScalar(-0.7).addScaledVector(front, -0.4).setY(-0.8))
    goal.copy(p).addScaledVector(right, 0.01).addScaledVector(front, 0.02)
    goal.y -= 0.095
    aim(bones.Hand_L, bones.Fingers_L, goal)
    if (mane.wave > 0) {
      rag.visible = false
      return
    }
    const s = work * sin(k), q = work * cos(k * 0.7)
    goal.copy(p).addScaledVector(right, 0.135).addScaledVector(front, -0.06 + 0.02 * q)
    goal.y += 0.035 + 0.03 * s
    rag.position.copy(p).addScaledVector(right, 0.075).addScaledVector(front, 0.026 + 0.012 * q)
    rag.position.y += 0.022 + 0.026 * s
    reach(bones, 'R', goal, out.copy(right).multiplyScalar(0.7).addScaledVector(front, -0.4).setY(-0.8))
    aim(bones.Hand_R, bones.Fingers_R, goal.copy(rag.position).addScaledVector(right, 0.03))
  }
  // She puts the vase down when a mission needs her hands: mane.holds(false).
  mane.holds = (yes) => (wish = yes ? 1 : 0)

  painter({ z: -1.0, colour: 0xa5262c, trousers: 0x3c4a66, hairs: 0x1e1512, face: 1, late: 1, name: 'the painter in red', lines: [['Սա թրծելուց հետո կապույտ կդառնա', 'This turns blue in the kiln'], ['Տող առ տող, շտապել պետք չէ', 'Line by line, there is no hurry']] })
  painter({ z: -2.05, colour: 0x24408c, trousers: 0x23262f, hairs: 0x4a2f22, face: 2, late: 2, name: 'the painter in blue', lines: [['Զգույշ, սա դեռ թրծված չէ', 'Careful, this one is not fired yet']] })

  return {
    crowd, mane,
    update: (dt, t, at) => crowd.update(dt, t, at),
    dispose() {
      crowd.clear()
      picturesOf(vase)
      for (const m of extra) m.dispose()
    },
  }
}

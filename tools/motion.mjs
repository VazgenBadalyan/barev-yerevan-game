// Recorded steps for Aram: reads movements of the Microsoft Rocketbox library (MIT)
// and writes src/heroMotion.json, the angles of the game's joints over one step of
// each foot. He was built on a Rocketbox body, so every joint turns exactly as in
// the recording.
//
//   node tools/motion.mjs <Male_Adult_17.fbx> <folder with the recordings>
//
// https://github.com/microsoft/Microsoft-Rocketbox: Assets/Avatars/Adults/Male_Adult_17
// and Assets/Animations/all_animations_max_motextr_*/<name>.max.fbx (saved as <name>.fbx)
import { readFileSync, writeFileSync } from 'node:fs'
import * as T from 'three'
globalThis.window ??= globalThis
globalThis.document ??= { createElementNS: () => ({ addEventListener() {}, removeEventListener() {}, set src(v) {} }) }
const { FBXLoader } = await import('three/addons/loaders/FBXLoader.js')
const [bodyFile, folder] = process.argv.slice(2)
if (!folder) throw new Error('node tools/motion.mjs <Male_Adult_17.fbx> <folder with the recordings>')

const load = (path) => {
  const b = readFileSync(path),
    g = new FBXLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length), '')
  g.updateMatrixWorld(true)
  const bone = {}
  g.traverse((o) => {
    if (/^Bip01/.test(o.name) && !bone[o.name.replace('Bip01_', '')]) bone[o.name.replace('Bip01_', '')] = o
  })
  return { g, bone }
}
const V = (...a) => new T.Vector3(...a),
  Q = () => new T.Quaternion()
const at = (o) => V().setFromMatrixPosition(o.matrixWorld)
const facing = (o) => o.getWorldQuaternion(Q())

// ---- how he stands in the file aram.glb: arms down (the same numbers as there)
const rest = load(bodyFile)
{
  const { bone } = rest
  const turn = (b, q) => {
    b.quaternion.copy(facing(b.parent).invert().multiply(q.clone().multiply(facing(b))))
    b.updateMatrixWorld(true)
  }
  const upper = [0.06, -0.283, -0.005],
    palm = [0.05, -0.33, 0.06]
  for (const s of ['L', 'R']) {
    const d = (a) => V(a[0] * (s === 'L' ? 1 : -1), a[1], a[2]).normalize()
    const [arm, fore, hand, mid] = ['_UpperArm', '_Forearm', '_Hand', '_Finger2'].map((n) => bone[s + n])
    turn(arm, Q().setFromUnitVectors(at(fore).sub(at(arm)).normalize(), d(upper)))
    for (let i = 0; i < 3; i++) turn(fore, Q().setFromUnitVectors(at(hand).lerp(at(mid), 0.75).sub(at(fore)).normalize(), d(palm)))
    turn(hand, Q().slerp(Q().setFromUnitVectors(at(mid).sub(at(hand)).normalize(), d([0.06, -1, 0.1])), 0.7))
  }
}
const joints = JSON.parse(readFileSync(new URL('../src/peopleData.json', import.meta.url))).aram.joints
const from = { Hips: 'Pelvis', Spine: 'Spine1', Chest: 'Spine2', Head: 'Head' }
const above = { Spine: 'Hips', Chest: 'Spine', Head: 'Chest' }
for (const [s, n] of [['_L', 'L_'], ['_R', 'R_']]) {
  Object.assign(from, { ['UpperArm' + s]: n + 'UpperArm', ['LowerArm' + s]: n + 'Forearm', ['Hand' + s]: n + 'Hand', ['UpperLeg' + s]: n + 'Thigh', ['LowerLeg' + s]: n + 'Calf', ['Foot' + s]: n + 'Foot', ['Toes' + s]: n + 'Toe0' })
  Object.assign(above, { ['UpperArm' + s]: 'Chest', ['LowerArm' + s]: 'UpperArm' + s, ['Hand' + s]: 'LowerArm' + s, ['UpperLeg' + s]: 'Hips', ['LowerLeg' + s]: 'UpperLeg' + s, ['Foot' + s]: 'LowerLeg' + s, ['Toes' + s]: 'Foot' + s })
}
const names = Object.keys(from)
const still = Object.fromEntries(names.map((n) => [n, facing(rest.bone[from[n]])]))

// The same joints as in src/hero.js, to see where the feet go.
const own = {}
for (const n of names) own[n] = new T.Bone()
for (const n of names) {
  own[n].position.fromArray(joints[n])
  if (above[n]) {
    own[n].position.sub(V(...joints[above[n]]))
    own[above[n]].add(own[n])
  }
}
const sole = -0.955,
  scale = 1.009 / 100
// Points under the shoe in the rest pose: heel, ball of the foot (both of the foot) and tip (of the toes).
const under = (s) => {
  const [fx, , fz] = joints['Foot' + s],
    [tx, , tz] = joints['Toes' + s]
  return [['Foot' + s, V(fx, sole, fz - 0.065)], ['Foot' + s, V(tx, sole, tz)], ['Toes' + s, V(tx, sole, tz + 0.085)]].map(([n, p]) => [own[n], p.sub(V(...joints[n]))])
}
const soles = [under('_L'), under('_R')]

function record(name, { frames = 32, loop = true, from: start = 0, to = 1 } = {}) {
  const { g, bone } = load(`${folder}/${name}.fbx`),
    clip = g.animations[0],
    mixer = new T.AnimationMixer(g)
  mixer.clipAction(clip).play()
  const pose = (f) => {
    mixer.setTime(Math.min(clip.duration * 0.99995, clip.duration * f))
    g.updateMatrixWorld(true)
  }
  pose(0)
  const a = at(bone.Pelvis)
  pose(1)
  const go = at(bone.Pelvis).sub(a),
    far = Math.hypot(go.x, go.z)
  pose(0)
  // Towards +z, as he looks in the game.
  const ahead = loop ? Math.atan2(go.x, go.z) : 0,
    back = Q().setFromAxisAngle(V(0, 1, 0), -ahead)
  const look = (f) => {
    pose(f)
    const world = {}
    for (const n of names) world[n] = back.clone().multiply(facing(bone[from[n]])).multiply(still[n].clone().invert())
    const p = at(bone.Pelvis).sub(a.clone().addScaledVector(go, loop ? f : 0)).applyQuaternion(back)
    const angles = {}
    for (const n of names) {
      const q = above[n] ? world[above[n]].clone().invert().multiply(world[n]) : world[n].clone()
      own[n].quaternion.copy(q)
      angles[n] = new T.Euler().setFromQuaternion(q, 'XYZ')
    }
    return { angles, sway: p.x * scale, up: (at(bone.Pelvis).y - at(rest.bone.Pelvis).y) * scale, fore: p.z * scale }
  }
  // The step begins when the left foot is farthest in front.
  let zero = 0
  if (loop) {
    let best = -1e9
    for (let i = 0; i < 120; i++) {
      pose(i / 120)
      const z = at(bone.L_Foot).sub(at(bone.Pelvis)).applyQuaternion(back).z
      if (z > best) (best = z), (zero = i / 120)
    }
  }
  const rows = []
  for (let i = 0; i < frames; i++) {
    const f = loop ? (zero + i / frames) % 1 : start + ((to - start) * i) / frames
    const r = look(f)
    own.Hips.position.set(joints.Hips[0] + r.sway, joints.Hips[1], joints.Hips[2] + r.fore)
    own.Hips.updateMatrixWorld(true)
    r.feet = soles.map((list) => list.map(([b, p]) => b.localToWorld(p.clone())))
    rows.push(r)
  }
  // How high he is: as recorded, and never into the ground.
  const low = rows.map((r) => Math.min(...r.feet.flat().map((p) => p.y)) + r.up)
  const lift = -Math.min(...low)
  for (const r of rows) r.height = r.up + lift
  const stride = far * scale
  // How far a foot on the ground slides, when he moves as fast as the recording.
  let slide = 0
  if (loop)
    for (let i = 0; i < frames; i++) {
      const p = rows[i],
        q = rows[(i + 1) % frames]
      for (const s of [0, 1])
        for (const k of [0, 1, 2])
          if (p.feet[s][k].y + p.height < 0.02 && q.feet[s][k].y + q.height < 0.02) slide = Math.max(slide, Math.abs(q.feet[s][k].z - p.feet[s][k].z + stride / frames) * frames / clip.duration)
    }
  const contact = rows.map((r) => r.feet.map((f) => (Math.min(...f.map((p) => p.y)) + r.height < 0.025 ? 1 : 0)))
  console.log(name.padEnd(18), clip.duration.toFixed(2) + ' s', 'stride', stride.toFixed(2), 'speed', (stride / clip.duration).toFixed(2), 'loop gap', loop ? gap(look(0), look(1)).toFixed(3) : '-', 'slide m/s', slide.toFixed(2), 'left foot down', contact.map((c) => c[0]).join(''))
  console.log('   height', rows.filter((_, i) => i % 4 === 0).map((r) => r.height.toFixed(3)).join(' '), ' lowest sole', rows.filter((_, i) => i % 4 === 0).map((r) => (Math.min(...r.feet.flat().map((p) => p.y)) + r.height).toFixed(3)).join(' '))
  const line = (r) => [r.sway, r.height, r.fore, ...names.flatMap((n) => [r.angles[n].x, r.angles[n].y, r.angles[n].z])].map((v) => Math.round(v * 1000))
  return { stride: +stride.toFixed(4), time: +clip.duration.toFixed(4), frames: rows.map(line) }
}
const gap = (a, b) => Math.max(...names.map((n) => Math.abs(a.angles[n].x - b.angles[n].x)))

const list = process.env.CLIPS?.split(',')
if (list) for (const n of list) record(n, { loop: !/idle/.test(n) })
else {
  const out = {
    source: 'Microsoft Rocketbox (MIT), see tools/motion.mjs. Thousandths of a metre and of a radian.',
    joints: names,
    steps: [record('m_walk_neutral'), record('m_run_slow_01'), record('m_run_neutral'), record('m_run_fast_01')],
    stand: record('m_idle_neutral_01', { loop: false, frames: 72 }),
  }
  const text = JSON.stringify(out)
  writeFileSync(new URL('../src/heroMotion.json', import.meta.url), text + '\n')
  console.log('heroMotion.json', Math.round(text.length / 1024), 'KB')
}

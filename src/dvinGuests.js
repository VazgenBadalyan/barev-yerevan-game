import * as T from 'three'
import { kochariStep, pulseSeconds } from './kochari.js'
import { linkKochari } from './kochariLine.js'
import { arm, diner } from './diners.js'
import { resident } from './residents.js'
import { mat, std } from './engine.js'

const pi = Math.PI,
  smooth = T.MathUtils.smoothstep
const bodies = new T.SphereGeometry(0.5, 12, 8),
  metal = new T.CylinderGeometry(0.5, 0.5, 1, 18)

function prop(parent, geo, color, x, y, z, w, h, d) {
  const mesh = new T.Mesh(geo, color.isMaterial ? color : std(color))
  mesh.scale.set(w, h, d)
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}
function shade(parent, w, d) {
  const spot = new T.Mesh(new T.PlaneGeometry(w, d), mat.shade)
  parent.add(spot)
  return spot
}

// Tailor the scanned clothing in bind space so seams and lapels follow the rig.
export function dressed(rig, role) {
  const mesh = rig.root.getObjectByProperty('isSkinnedMesh', true)
  const original = mesh.material,
    coat = original.clone()
  coat.customProgramCacheKey = () => 'dvin-evening-' + role
  coat.onBeforeCompile = (s) => {
    original.onBeforeCompile(s)
    const jacket = role === 'suit'
    // Keep the boot below the pleats even when a stamp lifts a bent leg.
    if (role === 'dance') {
      const height = 'varying float legY;\n'
      s.vertexShader = height + s.vertexShader.replace(
        '#include <project_vertex>', 'legY = transformed.y;\n#include <project_vertex>',
      )
      s.fragmentShader = height + s.fragmentShader
    }
    s.fragmentShader = s.fragmentShader.replace(
      '#include <color_fragment>',
      `
      #include <color_fragment>
      float u=abs(rest.x);
      float y=rest.y;
      float shade=clamp(.72+natural.r*.32+natural.g*.23,.71,1.24);
      ${role === 'dance' ? 'if(y<-.069 && legY>-.587 && u<.26)discard;' : ''}
      float hem=1.-smoothstep(.613,.645,y);
      ${jacket ? 'hem=max(hem,smoothstep(.062,.098,u)*(1.-smoothstep(.639,.663,y)));' : ''}
      float sleeve=smoothstep(.287,.334,y);
      float neck=1.-smoothstep(.597,.62,y)*(1.-smoothstep(.065,.095,u));
      float mask=hem*neck*mix(sleeve,1.,1.-smoothstep(.187,.225,u));
      ${role === 'blouse' ? 'mask*=smoothstep(.026,.045,y);' : ''}
      vec3 fabric=dye;
      if(y<-.51)fabric=vec3(.026,.018,.026);
      ${
        jacket
          ? `
      float opening=(y-.248)*.33;
      if(rest.z>-.014){
        if(u<opening)fabric=vec3(.94,.933,.886);
        else if(u<opening+.047 && y>.246 && y<.539)fabric=vec3(.04,.048,.08);
        if(abs(y-.497)<.013+.217*u && u<.055)fabric=vec3(.009,.007,.015);
        if(u<.004 && y>.287 && y<.463 && fract(y*26.)<.21)fabric=vec3(.082,.052,.029);
        if(rest.x>.107 && rest.x<.165 && abs(y-.402-rest.x*.193)<.006)fabric=vec3(.99,.82,.69);
      }
      `
          : `
      // Round the neckline into the shoulders. Fade the chain where it
      // wraps behind the neck, so its ends never float across the sleeves.
      if(rest.z>.006 && y>.412 && u<.17){
        float front=smoothstep(.006,.036,rest.z);
        float edge=y-(.471+u*u*(5.5+u*18.));
        float trim=1.-smoothstep(.001,.0035,abs(edge+.005));
        fabric=mix(fabric,fabric*.64,trim*front);
        fabric=mix(fabric,complexion*(.96+.04*smoothstep(.0,.014,edge)),
                   smoothstep(-.002,.002,edge)*front);
        float chain=1.-smoothstep(.0007,.0021,abs(y-.491-.53*u-1.65*u*u));
        float pendant=1.-smoothstep(.005,.007,length(vec2(rest.x,.72*(y-.484))));
        float gold=max(chain,pendant)*(1.-smoothstep(.082,.106,u))*front;
        fabric=mix(fabric,vec3(1.,.78,.38),gold);
      }
      `
      }
      if(y>.55 && u<.07 && rest.z>.04)fabric=complexion;
      ${role === 'dance' ? 'if(y<.066 && y>-.069 && u<.208)fabric=dye*.82;' : ''}
      diffuseColor.rgb=mix(diffuseColor.rgb,shade*fabric,mask);
      if(style==5. && y>.537){
        float crown=smoothstep(.816,.866,y);
        float wave=smoothstep(.074,.107,u)*smoothstep(.538,.601,y);
        float back=1.-smoothstep(-.053,-.012,rest.z);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.173,.137,.13),max(max(crown,wave),back));
      }
    `,
    )
  }
  return (on) => {
    mesh.material = on ? coat : original
  }
}
function bridalVeil(head) {
  const group = new T.Group()
  head.add(group)
  const points = [],
    indices = []
  for (let j = 0; j <= 16; j++)
    for (let i = 0; i <= 36; i++) {
      const a = (i / 36 - 0.5) * 3.78,
        t = j / 16,
        r = 0.108 + 0.124 * Math.sin(t * pi * 0.5) + 0.166 * t * t + 0.012 * Math.sin(a * 16) * t
      points.push(
        r * Math.sin(a),
        0.256 - 0.604 * t + 0.012 * Math.sin(a * 9) * t,
        -0.011 - r * Math.cos(a) - 0.112 * t,
      )
      const k = j * 37 + i
      if (i * j) indices.push(k - 38, k - 1, k, k - 38, k, k - 37)
    }
  const fabric = new T.BufferGeometry()
  fabric.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  fabric.setIndex(indices)
  fabric.computeVertexNormals()
  group.add(
    new T.Mesh(
      fabric,
      std(0xfffaf7, { side: T.DoubleSide, transparent: true, opacity: 0.57, depthWrite: false }),
    ),
  )
  const white = std(0xfff8e4, { emissive: 0x66563b }),
    gold = std(0xe6ba60)
  for (let j = -6; j <= 6; j++) {
    const a = j * 0.197
    prop(
      group,
      bodies,
      j % 2 ? gold : white,
      0.115 * Math.sin(a),
      0.262 + 0.044 * Math.cos(a),
      0.006 + 0.093 * Math.cos(a),
      0.024,
      j % 2 ? 0.022 : 0.036,
      0.025,
    )
  }
  return group
}

const glassMat = std(0x8c1835, { metalness: 0.23, roughness: 0.21 })
const stem = std(0xedca97, { metalness: 0.56, roughness: 0.22 })
const glassShape = new T.LatheGeometry(
  [
    [0, 0.05],
    [0.023, 0.051],
    [0.045, 0.084],
    [0.043, 0.134],
    [0, 0.134],
  ].map(([x, y]) => new T.Vector2(x, y)),
  20,
)
export function goblet(parent) {
  const glass = new T.Group()
  parent.add(glass)
  prop(glass, glassShape, glassMat, 0, 0, 0, 1, 1, 1)
  prop(glass, metal, stem, 0, 0, 0, 0.012, 0.11, 0.012)
  prop(glass, metal, stem, 0, -0.052, 0, 0.077, 0.006, 0.077)
  prop(glass, metal, stem, 0, 0.134, 0, 0.089, 0.004, 0.089)
  return glass
}

export function headTable(updates) {
  const veil = bridalVeil(updates[1].guest.rig.bones.Head)
  const suit = dressed(updates[5].guest.rig, 'suit')
  const dress = dressed(updates[1].guest.rig, 'bride')
  // A guest with two free elbows replaces the close-fitting dress scan
  // for the toasts. Her original seat returns to Kond and Lake Kari.
  const old = updates[3].guest.rig.group
  const standIn = diner(
    old.position.x,
    old.position.z,
    old.rotation.y,
    0,
    2,
    2,
    37,
    'dolma',
    0x6a2845,
    old.parent,
  )
  const cast = updates.slice()
  cast[3] = standIn
  const guests = cast.map(({ guest }, i) => {
    const { rig, food, right, left } = guest,
      b = rig.bones
    const cup = goblet(b.Chest)
    const seat = [3, 1, 4, 0, 5, 2][i]
    const bride = i === 1,
      groom = i === 5
    return {
      cup,
      food,
      tick(s, t) {
        const cheers = s.phase === 'kenats' || s.complete
        const speak = s.speaker === seat
        const laugh = (s.phase === 'toast' || s.phase === 'clink') && s.reaction !== -1 && s.age < 1.35
        const toast = ['toast', 'clink', 'kenats', 'cake', 'slice', 'finish'].includes(s.phase)
        const lift = s.complete
          ? 0.88
          : s.phase === 'kenats'
            ? 1
            : s.phase === 'clink'
              ? smooth(s.age, 0.01 + i * 0.075, 0.59 + i * 0.075)
              : 0
        const focus = toast ? 1 : 0
        cup.visible = lift > 0.001
        food.visible = !toast
        if (!focus) return
        const turn = seat === 4 ? -0.76 : seat === 5 ? 0.76 : (1.5 - seat) * 0.116
        const look = bride ? 0.35 : groom ? -0.39 : turn
        const beat = cheers ? Math.sin(t * 6 + i) * 0.069 : 0
        const lean = cheers ? 0.068 : 0
        b.Spine.rotation.x = 0.019 + lean + 0.018 * Math.sin(t * 2 + i)
        b.Chest.rotation.y = 0.34 * turn
        b.Head.rotation.set(
          (laugh ? 0.084 * Math.sin(t * 13 + i) : 0) - 0.044 + beat,
          laugh ? look : turn + 0.07 * Math.sin(t + i),
          beat * 0.53 + 0.024 * Math.sin(t + i),
        )
        rig.expression.y = cheers
          ? 0.52 + 0.25 * Math.sin(t * 12 + i)
          : laugh && speak
            ? 0.32 + 0.21 * Math.sin(t * 21)
            : 0.01
        const x = -0.239 + 0.062 * lift,
          y = 0.262 + (0.411 + 0.032 * Math.sin(t * 4 + i)) * lift,
          z = 0.37 + 0.071 * lift
        right(x, y, z)
        left(0.239, 0.248, 0.375)
        cup.position.set(x, y - 0.35, z + 0.036)
        cup.rotation.z = -0.051 * lift
        cup.rotation.x = -b.Spine.rotation.x
      },
    }
  })
  return {
    open() {
      old.visible = false
      standIn.guest.rig.group.visible = true
      suit(true)
      dress(true)
      veil.visible = true
    },
    leave() {
      old.visible = true
      standIn.guest.rig.group.visible = false
      suit(false)
      dress(false)
      veil.visible = false
      for (const g of guests) {
        g.cup.visible = false
        g.food.visible = true
      }
    },
    tick(s, t, dt) {
      standIn(dt, t, -1, false)
      for (const g of guests) g.tick(s, t)
    },
  }
}

function dhol(parent) {
  const drum = new T.Group()
  drum.position.set(0, -0.067, 0.308)
  parent.add(drum)
  prop(drum, metal, 0x74281b, 0, 0, 0, 0.34, 0.337, 0.34).rotation.z = pi / 2
  for (const s of [-1, 1]) {
    prop(drum, metal, 0xffefd5, 0.171 * s, 0, 0, 0.353, 0.018, 0.353).rotation.z = pi / 2
    prop(drum, metal, 0xc48437, 0.153 * s, 0, 0, 0.364, 0.028, 0.364).rotation.z = pi / 2
  }
  const cord = std(0xf7da9f)
  for (let i = 0; i < 16; i++) {
    const a = (i * pi) / 8
    prop(drum, metal, cord, 0, 0.176 * Math.cos(a), 0.176 * Math.sin(a), 0.007, 0.319, 0.007).rotation.set(
      a,
      0,
      pi / 2 + (i % 2 ? 0.224 : -0.224),
    )
  }
}

// Folds fan towards the stepping knee. The waist stays in the pelvis frame.
export function skirt(rig, color, short) {
  const geo = new T.PlaneGeometry(1, 1, 48, 9)
  const position = geo.attributes.position
  const silk = std(color, { side: T.DoubleSide, roughness: 0.41 })
  const mesh = new T.Mesh(geo, silk)
  mesh.frustumCulled = false
  rig.root.add(mesh)
  return (time, step, bounce) => {
    for (let j = 0; j < 10; j++) {
      const f = j / 9
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * 2 * pi,
          side = Math.sin(a),
          forward = Math.cos(a)
        const follow = Math.max(0, step * side)
        const fold = Math.sin(a * 12 + 0.31 * f * Math.cos(time * 4)) * 0.024 * f
        const width = 0.176 + 0.069 * smooth(f, 0, 0.23) + 0.147 * f * f + fold + 0.18 * follow * f
        const depth = 0.156 + 0.062 * smooth(f, 0, 0.23) + 0.129 * f * f + fold + 0.259 * f * Math.abs(step)
        position.setXYZ(
          j * 49 + i,
          side * width - 0.033 * f * step,
          0.114 - (short ? 0.692 : 0.81) * f + 0.037 * f * (0.32 * bounce + 0.28 * Math.sin(5 * a) + follow),
          forward * depth - 0.021,
        )
      }
    }
    position.needsUpdate = true
    geo.computeVertexNormals()
  }
}
function dancer(parent, i, model, tile, color) {
  const rig = resident(0, shade, model, { parent, serial: 20 + i, shirt: color, tile })
  const b = rig.bones,
    right = arm(b, model, 'R'),
    left = arm(b, model, 'L')
  const x = [0,-.995,.995,-1.99,3.09,-2.985,1.99][i]
  const z = i===4 ? 3.33 : 4.39 - .046*x*x
  const drum = i === 4
  const silk = model === 2 || model === 5 ? skirt(rig, color, i !== 0) : null
  if (drum) dhol(b.Chest)
  if (model === 3 || model === 4 || model === 6) dressed(rig, 'suit')(true)
  else dressed(rig, 'dance')(true)
  const performer = { rig, left, right, x, drum, height: 0, pose }
  return performer
  function pose(t, dt, s, pulse) {
    const lag = s.since - (i % 3) * 0.029,
      dance = s.phase === 'watch' || s.phase === 'dance' || s.phase === 'cheer'
    const hit = dance && lag > 0 ? Math.sin(pi * Math.min(1,lag / pulseSeconds)) ** 2 : 0
    const beat = pi*s.beats
    const rhythm = kochariStep(s.beats)
    const bounce = rhythm.dip
    const cue = dance && s.move >= 0 && hit > 0
    const step = drum ? 0 : cue ? (s.move===2 ? 0 : (s.move===0 ? -1 : 1)*hit) : rhythm.foot*rhythm.lift
    const stamp = !drum && s.move===2 ? hit : 0
    silk?.(t, step, bounce)
    const swing = drum ? 0 : rhythm.shift + (cue ? .1 * step : 0)
    rig.group.position.set(x+swing,drum ? 0 : rhythm.hop,z+(drum ? 0 : rhythm.forward))
    rig.group.rotation.y = -x * 0.082
    rig.group.userData.talking = i === 0 && s.phase !== 'dance' && s.age < 1.84
    rig.move(dt, 0)
    b.Chest.rotation.y += 0.026 * Math.cos(beat)
    b.Spine.rotation.z = -0.038 * Math.sin(beat) - 0.04 * step
    b.Head.rotation.y = -0.169 * Math.cos(beat)
    b.Head.rotation.x = 0.062 * bounce + 0.085 * hit
    // Plant the trailing foot. Flex the free knee, then transfer the weight.
    const crouch = .12 + .24*bounce + .045*pulse + .10*stamp
    b.Chest.rotation.x += drum ? 0 : .049+.089*bounce
    rig.root.position.y -= 0.774 * (1 - Math.cos(crouch)) + 0.02 * hit
    for (const side of [-1, 1]) {
      const key = side < 0 ? 'R' : 'L'
      const lift = drum ? 0 : Math.max(step * side, 0) + (side===1 ? stamp : 0)
      const thigh = b['UpperLeg_' + key]
      thigh.rotation.set(-crouch - 0.388 * lift, 0, -swing * 1.23 + (silk ? .275 : .49) * side * lift)
      b['LowerLeg_' + key].rotation.x = 2 * crouch + 0.466 * lift
      b['Foot_' + key].rotation.set(-crouch + 0.075 * lift, 0, -thigh.rotation.z)
    }
    if (drum) {
      right(-0.211 - 0.11 * bounce, 0.31, 0.31)
      left(0.211 + 0.103 * (1 - bounce), 0.303, 0.284)
    } else {
      const h = .403 + .063 * bounce
      performer.height = rig.group.position.y + (rig.root.position.y + h) * rig.group.scale.y
      // The two unlinked hands mark the beat at the ends of the row.
      if (i === 5) right(-.472, h + .084 * bounce, .19)
      if (i === 6) left(.452, h - .07 + .054 * bounce, .18)
    }
  }
}
export function danceFloor(group) {
  const crowd = new T.Group()
  group.add(crowd)
  const dance = [
    [2, 1, 0xb62047],
    [6, 15, 0x23253b],
    [5, 7, 0x186c6b],
    [5, 4, 0x833d61],
    [3, 10, 0x371e32],
    [4, 13, 0x393344],
    [2, 6, 0xc27736],
  ].map((v, i) => dancer(crowd, i, ...v))
  const join = linkKochari(dance)
  const sitting = []
  for (const side of [-1, 1])
    for (let j = 0; j < 6; j++) {
      const n = j + (side + 1) * 3,
        row = Math.floor(j / 2)
      const a = ((j % 2 ? -1 : 1) * pi) / 4
      const x = side * [4.85, 5.85, 5.14][row] + 1.54 * Math.sin(a),
        z = [0.01, 4.04, 8.17][row] - 1.54 * Math.cos(a)
      const style = [6, 2, 4, 3, 5, 2][n % 6]
      sitting.push(
        diner(
          x,
          z,
          -a,
          0,
          style,
          [9, 4, 12, 8, 5, 2, 11, 1, 13, 14, 3, 6][n],
          26 + n,
          ['salad', 'grill', 'dolma'][n % 3],
          [0x673b4b, 0xbaa389, 0x514d63, 0x42394d, 0x943751, 0x155251][n % 6],
          crowd,
        ),
      )
    }
  return (t, dt, s, pulse, visible) => {
    crowd.visible = visible
    if (!visible) return
    for (const dancer of dance) dancer.pose(t, dt, s, pulse)
    join()
    for (const eat of sitting) eat(dt, t, -1, false)
  }
}

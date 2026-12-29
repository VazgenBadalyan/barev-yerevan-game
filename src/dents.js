// Dents. Whatever pushes into a car stands like a flat plate on that side of it. The
// metal in front of the plate is folded into the zone behind it, up to the cabin, with
// creases, and a bonnet rises in the middle. Nothing ends up inside the wall.
//
// A dent is kept as a few numbers in metres of the car (x to its left, z ahead). The
// ordinary cars share their shapes, so there the shader folds the metal: foldInShader is
// the same sum as fold(). The red car has a model of its own, and that is folded here.
import { BufferAttribute, BufferGeometry, Matrix4, Vector3 } from 'three'

const most = 24
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
// The engine, the axles and the seats do not give way. x and z say from which side.
const firm = ({ x, z }) => 1.7 * Math.abs(z) + 0.58 * Math.abs(x)

// Moves points, three numbers each, in the space of the car. tip is how far the untouched
// metal reaches on that side. Returns how many moved, and marks them in touched.
export function fold(points, d, tip, touched) {
  const { x, z, far, at = 0, wide = 0, seed = 0 } = d
  const deep = tip - far
  if (deep < 0.012) return 0
  // A side has little room before the seats. The nose has more.
  const zone = 0.32 + 0.46 * Math.abs(z), start = far - zone, room = zone + deep
  // Most of it is taken at the very end, as steep as it can be without folding over.
  const steep = Math.min(2.2, (0.94 * room) / deep)
  const rises = Math.abs(z) > 0.7 ? 0.2 * deep : 0
  const rough = Math.min(0.045, deep * 0.2)
  let moved = 0
  for (let i = 0; i < points.length; i += 3) {
    const X = points[i], Y = points[i + 1], Z = points[i + 2]
    const s = X * x + Z * z
    if (s <= start) continue
    let w = 1
    if (wide) w = 1 - smooth(wide * 0.3, wide * 1.15, Math.abs(X * z - Z * x - at))
    if (w <= 0) continue
    const q = Math.min(1, (s - start) / room), swell = Math.sin(Math.PI * q)
    // Creases run across the push. The same place always folds the same way.
    const crease = Math.sin(s * 17 + 2.3 * Math.sin(Y * 7 + seed) + seed) * Math.sin((X * z - Z * x) * 6.1 + Y * 9 + seed * 1.7)
    const by = -(deep * q ** steep + Math.max(0, s - tip)) * w + crease * rough * swell * w
    points[i] = X + x * by
    points[i + 2] = Z + z * by
    points[i + 1] = Y + (Y > 0.5 ? rises * swell * w * smooth(0.5, 0.85, Y) * (1 - smooth(1.05, 1.3, Y)) : 0) + crease * rough * 0.5 * swell * w
    if (touched) touched[i / 3] = 1
    moved++
  }
  return moved
}
export function tipOf(sheets, { x, z, at = 0, wide = 0 }) {
  let tip = -Infinity
  for (const { points, wheel } of sheets)
    for (let i = 0; i < points.length && !wheel; i += 3) {
      if (wide && Math.abs(points[i] * z - points[i + 2] * x - at) > wide * 0.6) continue
      const s = points[i] * x + points[i + 2] * z
      if (s > tip) tip = s
    }
  return tip
}

const fixed = /wheel|steer_|caliper|axle/i
const point = new Vector3()
// The metal of a car as points in its own space. Wheels keep their shape, but a hard
// blow moves them with what holds them.
function sheetsOf(root) {
  root.updateMatrixWorld(true)
  const home = root.matrixWorld.clone().invert(), sheets = []
  const walk = (o) => {
    if (fixed.test(o.name)) {
      const matrix = new Matrix4().multiplyMatrices(home, o.matrixWorld)
      point.setFromMatrixPosition(matrix)
      sheets.push({ mesh: o, points: new Float32Array(point.toArray()), rigid: true, wheel: true, back: matrix.invert(), whole: o.position.clone() })
      return
    }
    if (o.isMesh && !o.isInstancedMesh && o.visible) {
      const { position, normal } = o.geometry.attributes
      const matrix = new Matrix4().multiplyMatrices(home, o.matrixWorld)
      // Plates and signs share one flat shape. They move as a whole.
      const rigid = /Plane|Box/.test(o.geometry.type) || !normal
      const count = rigid ? 1 : position.count, points = new Float32Array(count * 3)
      for (let i = 0; i < count; i++)
        (rigid ? point.setFromMatrixPosition(matrix) : point.fromBufferAttribute(position, i).applyMatrix4(matrix)).toArray(points, i * 3)
      sheets.push({ mesh: o, points, rigid, back: matrix.clone().invert(), whole: rigid ? o.position.clone() : o.geometry })
    }
    o.children.forEach(walk)
  }
  root.children.forEach(walk)
  if (root.isMesh) walk(root)
  return sheets
}
const a = new Vector3(), b = new Vector3(), c = new Vector3()
// How the faces around each touched point have turned, added to the normals it had. Hard
// edges and round panels stay what they were.
function faces(points, index, touched, out, sign) {
  const n = index ? index.count : points.length / 3
  for (let i = 0; i < n; i += 3) {
    const p = index ? index.getX(i) : i, q = index ? index.getX(i + 1) : i + 1, r = index ? index.getX(i + 2) : i + 2
    if (!touched[p] && !touched[q] && !touched[r]) continue
    a.fromArray(points, p * 3)
    b.fromArray(points, q * 3).sub(a)
    c.fromArray(points, r * 3).sub(a)
    b.cross(c)
    const size = b.length()
    if (!size) continue
    // The square root lets small faces count too.
    b.multiplyScalar(sign / Math.sqrt(size))
    for (const k of [p, q, r]) {
      out[k * 3] += b.x
      out[k * 3 + 1] += b.y
      out[k * 3 + 2] += b.z
    }
  }
}
function wearOne(state, d) {
  const tip = tipOf(state.sheets, d), plate = d
  if (tip === -Infinity) return 0
  d.far = Math.max(d.far ?? tip - d.deep, firm(d))
  if (tip - plate.far < 0.012) return 0
  for (const sheet of state.sheets) {
    const { mesh, points, back } = sheet
    if (sheet.rigid) {
      point.fromArray(points)
      const from = point.clone().applyMatrix4(back)
      if (!fold(points, plate, tip)) continue
      point.fromArray(points).applyMatrix4(back).sub(from)
      // back leads into the plate itself, and its place is one step further out.
      point.applyMatrix4(new Matrix4().extractRotation(mesh.matrix).scale(mesh.scale))
      // The springs decide how high a wheel is.
      if (sheet.wheel) point.y = 0
      mesh.position.add(point)
      continue
    }
    const touched = new Uint8Array(points.length / 3)
    const before = points.slice()
    if (!fold(points, plate, tip, touched)) continue
    let g = mesh.geometry
    if (g === sheet.whole) {
      const old = g
      g = new BufferGeometry()
      for (const [name, value] of Object.entries(old.attributes)) g.setAttribute(name, value)
      g.setIndex(old.index)
      for (const { start, count, materialIndex } of old.groups) g.addGroup(start, count, materialIndex)
      g.setAttribute('position', plain(old.attributes.position))
      g.setAttribute('normal', plain(old.attributes.normal))
      g.boundingSphere = old.boundingSphere?.clone() ?? null
      mesh.geometry = g
    }
    const { position, normal } = g.attributes
    const turned = new Float32Array(points.length)
    faces(before, g.index, touched, turned, -1)
    faces(points, g.index, touched, turned, 1)
    const sizes = new Float32Array(points.length)
    faces(points, g.index, touched, sizes, 1)
    for (let i = 0; i < touched.length; i++) {
      if (!touched[i]) continue
      point.fromArray(points, i * 3).applyMatrix4(back)
      position.setXYZ(i, point.x, point.y, point.z)
      const size = Math.hypot(sizes[i * 3], sizes[i * 3 + 1], sizes[i * 3 + 2]) || 1
      // Models are only scaled evenly and turned, so directions go the same way back.
      a.fromArray(turned, i * 3).divideScalar(size)
      b.set(normal.getX(i), normal.getY(i), normal.getZ(i)).add(a.transformDirection(back).multiplyScalar(Math.hypot(turned[i * 3], turned[i * 3 + 1], turned[i * 3 + 2]) / size)).normalize()
      normal.setXYZ(i, b.x, b.y, b.z)
    }
    position.needsUpdate = normal.needsUpdate = true
  }
  return tip - plate.far
}
function plain(from) {
  const list = new Float32Array(from.count * 3)
  for (let i = 0; i < from.count; i++) {
    list[i * 3] = from.getX(i)
    list[i * 3 + 1] = from.getY(i)
    list[i * 3 + 2] = from.getZ(i)
  }
  return new BufferAttribute(list, 3)
}
const worn = new WeakMap()
// Brings a drawn car up to date with everything that happened to it.
export function wear(root, dents) {
  let state = worn.get(root)
  if (!state) worn.set(root, (state = { sheets: sheetsOf(root), done: 0 }))
  let lost = 0
  while (state.done < dents.length) lost = wearOne(state, dents[state.done++])
  return lost
}
// As it came from the factory.
export function unwear(root) {
  const state = worn.get(root)
  if (!state) return
  for (const { mesh, rigid, wheel, whole } of state.sheets)
    if (rigid) mesh.position.set(whole.x, wheel ? mesh.position.y : whole.y, whole.z)
    else if (mesh.geometry !== whole) {
      // Only what this file made. The rest is shared with other cars.
      mesh.geometry.dispose()
      mesh.geometry = whole
    }
  worn.delete(root)
}

// The same for the ordinary cars. A row of numbers for each dent: its direction and its
// width, where the plate stands, how deep it is, and how far from the middle.
export const kept = 4
export const foldInShader = `
  vec3 carFold(vec3 p,vec4 d,inout float bent){
    float code=mod(d.x,10.)-4., wide=floor(d.x*.1)*.01, deep=d.z;
    vec2 n=vec2(sin(code),cos(code));
    float zone=.32+.46*abs(n.y), start=d.y-zone, room=zone+deep, s=dot(p.xz,n), side=p.x*n.y-p.z*n.x;
    if(s<=start)return p;
    float w=wide>0.?1.-smoothstep(wide*.3,wide*1.15,abs(side-d.w)):1.;
    if(w<=0.)return p;
    float q=min(1.,(s-start)/room), swell=sin(3.14159*q), rough=min(.045,deep*.2), seed=d.w*5.+code;
    float crease=sin(s*17.+2.3*sin(p.y*7.+seed)+seed)*sin(side*6.1+p.y*9.+seed*1.7)*rough*swell*w;
    p.xz+=n*(crease-(deep*pow(q,min(2.2,.94*room/deep))+max(0.,s-d.y-deep))*w);
    if(p.y>.5)p.y+=(abs(n.y)>.7?.2*deep:0.)*swell*w*smoothstep(.5,.85,p.y)*(1.-smoothstep(1.05,1.3,p.y));
    p.y+=crease*.5;
    bent=max(bent,w*min(1.,deep*2.2)*smoothstep(0.,.5,q));
    return p;
  }`
export const packed = ({ x, z, far, tip, at = 0, wide = 0 }) => [Math.round(wide * 100) * 10 + Math.atan2(x, z) + 4, far, tip - far, at]

function dentStand(stand, d) {
  const dents = (stand.dents ??= [])
  // Its plain shape, folded like what one sees, tells where the metal ends now.
  if (!stand.outline) for (const old of ((stand.outline = stand.points()), dents)) fold(stand.outline, old, old.tip)
  const sheets = [{ points: stand.outline }]
  d.tip = tipOf(sheets, d)
  d.far = Math.max(d.far ?? d.tip - d.deep, firm(d))
  if (d.tip - d.far < 0.012) return 0
  const lost = fold(stand.outline, d, d.tip) ? d.tip - d.far : 0
  const last = dents.find((o) => o.x * d.x + o.z * d.z > 0.96 && (o.wide ?? 0) === (d.wide ?? 0) && Math.abs((o.at ?? 0) - (d.at ?? 0)) < 0.4)
  if (last) last.far = Math.min(last.far, d.far)
  else dents.push(d)
  // The smallest one is forgotten.
  if (dents.length > kept) dents.splice(dents.indexOf(dents.reduce((a, b) => (a.tip - a.far < b.tip - b.far ? a : b))), 1)
  stand.changed = true
  stand.blows = (stand.blows ?? 0) + 1
  return lost
}

// The inner side of the body, seen from the seats, follows the dents of the outer one.
export function lineWith(mesh, whole, dents) {
  if (mesh.geometry !== whole) mesh.geometry.dispose()
  mesh.geometry = whole
  if (!dents?.length) return
  const g = (mesh.geometry = whole.clone())
  for (const d of dents) fold(g.attributes.position.array, d, d.tip)
}

// d: x and z say which way is out on that side of the car, at and wide where along it.
// deep: how far the metal goes in, or far: how far from the middle the thing stands now.
// Tells how deep the metal gave way. Fire engines, ambulances and buses are too firm.
export function dent(car, d) {
  if (car.service || car.hidden || car.mass > 8000) return 0
  if (car.stand) return dentStand(car.stand, d)
  const dents = (car.dents ??= [])
  const last = dents.at(-1)
  // One blow takes a few pictures. It stays one dent.
  const same = last && last.x * d.x + last.z * d.z > 0.96 &&
    last.wide === d.wide && Math.abs((last.at ?? 0) - (d.at ?? 0)) < 0.4 && d.far <= last.far
  d.seed = same ? last.seed : (dents.length * 2.4) % 6.28
  dents.push(d)
  let lost = 0
  for (const root of car.obj.children) lost = Math.max(lost, wear(root, dents))
  if (!lost && car.obj.children.length) {
    // Nothing gave way, so there is nothing to remember.
    dents.pop()
    for (const root of car.obj.children) if (worn.has(root)) worn.get(root).done = dents.length
    if (!dents.length) car.dents = null
  } else if (same || dents.length > most) {
    // The metal is folded already. This is only what a new drawing starts from.
    dents.splice(same ? dents.length - 2 : 0, 1)
    for (const root of car.obj.children) if (worn.has(root)) worn.get(root).done = dents.length
  }
  return lost
}
// As new again.
export function straighten(car) {
  if (car.stand?.dents) (car.stand.dents = car.stand.outline = null), (car.stand.changed = true), car.stand.blows++
  if (!car.dents) return
  car.dents = null
  for (const root of car.obj.children) unwear(root)
}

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
// Convert between the car and the mesh without repeated per-component
// attribute calls. Keep the same operation order as Vector3.applyMatrix4.
function transform(out, k, e, x, y, z) {
  const w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15])
  out[k] = (e[0] * x + e[4] * y + e[8] * z + e[12]) * w
  out[k + 1] = (e[1] * x + e[5] * y + e[9] * z + e[13]) * w
  out[k + 2] = (e[2] * x + e[6] * y + e[10] * z + e[14]) * w
}

// The car GLBs store signed, normalized 16-bit positions and 8-bit
// normals, usually padded to four components. Decode directly, including
// the extra negative value. Round only after transforming into car space.
function readTriples(from, out, matrix) {
  const raw = from.array
  const divisor = from.normalized && (raw instanceof Int16Array ? 32767 : raw instanceof Int8Array ? 127 : 0)
  const stride = from.isInterleavedBufferAttribute ? from.data.stride : from.itemSize
  const offset = from.isInterleavedBufferAttribute ? from.offset : 0
  for (let i = 0, k = 0, j = offset; i < from.count; i++, k += 3, j += stride) {
    const x = divisor ? Math.max(raw[j] / divisor, -1) : from.getX(i)
    const y = divisor ? Math.max(raw[j + 1] / divisor, -1) : from.getY(i)
    const z = divisor ? Math.max(raw[j + 2] / divisor, -1) : from.getZ(i)
    if (matrix) transform(out, k, matrix.elements, x, y, z)
    else {
      out[k] = x
      out[k + 1] = y
      out[k + 2] = z
    }
  }
}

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
      if (rigid) point.setFromMatrixPosition(matrix).toArray(points)
      else readTriples(position, points, matrix)
      sheets.push({ mesh: o, points, rigid, back: matrix.clone().invert(), whole: rigid ? o.position.clone() : o.geometry })
    }
    o.children.forEach(walk)
  }
  root.children.forEach(walk)
  if (root.isMesh) walk(root)
  return sheets
}
// A second blow often hits the same metal. Its old face sum is the last
// blow's new one, but only at vertices included in that last pass. Keep
// those working arrays briefly, with one budget across all cars.
let recent, bytes
function remember(sheet, index, touched, sizes) {
  if (!recent) {
    recent = new WeakMap()
    bytes = 0
    setTimeout(() => { recent = null }, 750)
  }
  if (!recent.has(sheet)) {
    const extra = touched.byteLength + sizes.byteLength
    if (bytes + extra > 1024 * 1024) return
    bytes += extra
  }
  recent.set(sheet, { index, version: index?.data?.version ?? index?.version, touched, sizes })
}

function addFace(out, sizes, k, x, y, z) {
  out[k] += x
  out[k + 1] += y
  out[k + 2] += z
  if (sizes) {
    // Only the magnitude matters for this hit. Accumulate with the sign
    // needed for the next hit, in the same Float32 order as its first pass.
    sizes[k] -= x
    sizes[k + 1] -= y
    sizes[k + 2] -= z
  }
}
// A 1 needs both passes. A 2 already has its old sum. Always read all
// three corners of a contributing face, even if only one vertex needs it.
function faces(points, index, touched, out, sign, sizes) {
  const mask = sizes ? 3 : 1
  const n = index ? index.count : points.length / 3
  const ids = index?.itemSize === 1 && !index.normalized && !index.isInterleavedBufferAttribute ? index.array : null
  for (let i = 0; i < n; i += 3) {
    const p = ids ? ids[i] : index ? index.getX(i) : i
    const q = ids ? ids[i + 1] : index ? index.getX(i + 1) : i + 1
    const r = ids ? ids[i + 2] : index ? index.getX(i + 2) : i + 2
    if (!((touched[p] | touched[q] | touched[r]) & mask)) continue
    // The two edges and their cross product stay local to this face.
    const u = 3 * p, v = 3 * q, w = 3 * r
    const ax = points[u], ay = points[u + 1], az = points[u + 2]
    const bx = points[v] - ax, by = points[v + 1] - ay, bz = points[v + 2] - az
    const cx = points[w] - ax, cy = points[w + 1] - ay, cz = points[w + 2] - az
    const x = by * cz - bz * cy, y = bz * cx - bx * cz, z = bx * cy - by * cx
    const size = Math.sqrt(x * x + y * y + z * z)
    if (!size) continue
    // The square root lets small faces count too.
    const weight = sign / Math.sqrt(size)
    const nx = x * weight, ny = y * weight, nz = z * weight
    if (touched[p] & mask) addFace(out, sizes, u, nx, ny, nz)
    if (touched[q] & mask) addFace(out, sizes, v, nx, ny, nz)
    if (touched[r] & mask) addFace(out, sizes, w, nx, ny, nz)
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
    const last = recent?.get(sheet), index = g.index
    const reuse = last && last.index === index && last.version === (index?.data?.version ?? index?.version)
    // The saved sum is zero wherever the previous hit did no work.
    const turned = reuse ? last.sizes : new Float32Array(points.length)
    let missing = !reuse
    if (reuse) {
      for (let v = 0; v < touched.length; v++) {
        if (!touched[v]) continue
        if (last.touched[v]) touched[v] = 2
        else missing = true
      }
    }
    if (missing) faces(before, index, touched, turned, -1)
    const sizes = before.fill(0)
    faces(points, index, touched, turned, 1, sizes)
    remember(sheet, index, touched, sizes)
    // Only private, unpacked attributes reach this point. Keep both
    // normalizations in the original order for successive impacts.
    const e = back.elements, out = normal.array
    for (let i = 0; i < touched.length; i++) {
      if (!touched[i]) continue
      const k = i * 3
      transform(position.array, k, e, points[k], points[k + 1], points[k + 2])
      const size = Math.hypot(sizes[k], sizes[k + 1], sizes[k + 2]) || 1
      const inv = 1 / size
      const x = turned[k] * inv, y = turned[k + 1] * inv, z = turned[k + 2] * inv
      const u = e[0] * x + e[4] * y + e[8] * z
      const v = e[1] * x + e[5] * y + e[9] * z
      const w = e[2] * x + e[6] * y + e[10] * z
      const unit = 1 / (Math.sqrt(u * u + v * v + w * w) || 1)
      const weight = Math.hypot(turned[k], turned[k + 1], turned[k + 2]) / size
      const nx = out[k] + u * unit * weight
      const ny = out[k + 1] + v * unit * weight
      const nz = out[k + 2] + w * unit * weight
      const scale = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1)
      out[k] = nx * scale
      out[k + 1] = ny * scale
      out[k + 2] = nz * scale
    }
    position.needsUpdate = normal.needsUpdate = true
  }
  return tip - plate.far
}
function plain(from) {
  const list = new Float32Array(from.count * 3)
  readTriples(from, list)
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

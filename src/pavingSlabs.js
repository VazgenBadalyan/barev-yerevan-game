import * as T from 'three'
import { size } from './streets.js'
import { surfaceHeight } from './surfaceHeight.js'

// Six courses per concrete repeat. The rows in the source aren't evenly spaced.
const course = [0, 168, 335.5, 501.5, 675.5, 849]
const pitch = 1 / 1.8
const rowEdge = j => (Math.floor(j / 6) + course[((j % 6) + 6) % 6] / 1024) / 0.30
const capacity = 1536
const slabFocus = { value: new T.Vector3() }

// The top, chamfer and skirt use separate normals. The skirt extends below
// the underlying terrain so it stays closed at small changes of grade.
function slabGeometry() {
  const g = new T.InstancedBufferGeometry()
  const positions = [], normals = [], indices = []
  function quad(a, b, c, d, nx, ny, nz) {
    const i = positions.length / 3
    positions.push(...a, ...b, ...c, ...d)
    for (let k = 0; k < 4; k++) normals.push(nx, ny, nz)
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  const corners = [[-1,-1],[-1,1],[1,1],[1,-1]]
  const ring = (r, y) => corners.map(([x,z]) => [x*r,y,z*r])
  const top = ring(.467, .018), rim = ring(.494, .007), bottom = ring(.494, -.013)
  quad(...top, 0, 1, 0)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    const x = (corners[i][0] + corners[j][0]) / 2
    const z = (corners[i][1] + corners[j][1]) / 2
    quad(top[i], rim[i], rim[j], top[j], x * .59, .81, z * .59)
    quad(rim[i], bottom[i], bottom[j], rim[j], x, 0, z)
  }
  g.setIndex(indices)
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  for (const key of ['slabRect', 'slabHeights']) {
    const attr = new T.InstancedBufferAttribute(new Float32Array(capacity * 4), 4)
    g.setAttribute(key, attr.setUsage(T.DynamicDrawUsage))
  }
  return g
}

export function shapeSlabs(shader, border) {
  shader.uniforms.slabFocus = slabFocus
  shader.uniforms.slabFrame = { value: new T.Vector2(border, 1 / (size + 2 * border)) }
  shader.vertexShader = `
    attribute vec4 slabRect, slabHeights;
    uniform vec3 slabFocus;
    uniform vec2 slabFrame;
  ` + shader.vertexShader.replace('#include <beginnormal_vertex>', `
    #include <beginnormal_vertex>
    vec2 centerXZ=slabRect.xy+.5*slabRect.zw;
    float fade=1.-smoothstep(.55*slabFocus.z,slabFocus.z,distance(centerXZ,slabFocus.xy));
    float visibility=1.-smoothstep(3.,8.,distance(centerXZ,cameraPosition.xz));
    objectNormal=mix(vec3(0.,1.,0.),objectNormal,fade*visibility);
    vec2 slope=vec2(slabHeights.y-slabHeights.x,slabHeights.z-slabHeights.x)/slabRect.zw;
    objectNormal.xz-=objectNormal.y*slope;
  `).replace('#include <begin_vertex>', `
    vec2 localUV=position.xz+.5;
    vec2 worldXZ=slabRect.xy+localUV*slabRect.zw;
    vec2 sides=mix(slabHeights.xz,slabHeights.yw,localUV.x);
    float groundY=mix(sides.x,sides.y,localUV.y);
    float rise=position.y+.006*(fract(dot(centerXZ,vec2(3.71,7.15)))-.5);
    vec3 transformed=vec3(worldXZ.x,groundY+mix(-.016,rise,fade*visibility),worldXZ.y);
    transformed.xz-=modelMatrix[3].xz;
    vec2 maskUV=(transformed.xz+slabFrame.x)*slabFrame.y;
    vMapUv=vec2(maskUV.x,1.-maskUV.y);
  `)
}

function fill(mesh, tiles, slot, x, z, reach) {
  const g = mesh.geometry
  const { slabRect, slabHeights } = g.attributes
  const height = (u, v) => {
    const tile = tiles.get(Math.floor(u / size) * 2000 + Math.floor(v / size))
    return surfaceHeight(tile?.ground ?? slot.ground, u, v)
  }
  let count = 0, highest = -Infinity
  for (let j = Math.floor((z - reach) / pitch) - 1; j <= (z + reach) / pitch; j++) {
    const top = rowEdge(j), bottom = rowEdge(j + 1), cz = (top + bottom) / 2
    if (Math.floor(cz / size) !== slot.j) continue
    let previous = -Infinity, rightTop, rightBottom
    for (let i = Math.floor((x - reach) / pitch) - 1; i <= (x + reach) / pitch; i++) {
      const left = i * pitch - 1.5 / (1024 * .30), right = left + pitch
      const cx = left + pitch / 2
      if (Math.floor(cx / size) !== slot.i || (cx - x) ** 2 + (cz - z) ** 2 > reach * reach) continue
      slabRect.setXYZW(count, left, top, pitch, bottom - top)
      // Consecutive slabs share two corner samples.
      const leftTop = previous === i - 1 ? rightTop : height(left, top)
      const leftBottom = previous === i - 1 ? rightBottom : height(left, bottom)
      rightTop = height(right, top)
      rightBottom = height(right, bottom)
      previous = i
      highest = Math.max(highest, leftTop, rightTop, leftBottom, rightBottom)
      slabHeights.setXYZW(count++, leftTop, rightTop, leftBottom, rightBottom)
    }
  }
  g.instanceCount = count
  mesh.visible = count > 0
  // The shader lifts the slabs to the ground. Mirrors want to know how high that is.
  mesh.userData.top = highest
  for (const attr of [slabRect, slabHeights]) {
    attr.clearUpdateRanges()
    attr.addUpdateRange(0, count * 4)
    attr.needsUpdate = true
  }
}

export function pavingSlabs(scene, tiles) {
  const pool = []
  let lastX, lastZ, lastRange
  return (p, compact) => {
    const range = compact ? 6 : 9
    const x = p && 3 * Math.round(p.x / 3), z = p && 3 * Math.round(p.z / 3)
    const moved = x !== lastX || z !== lastZ || range !== lastRange
    lastX = x
    lastZ = z
    lastRange = range
    let k = 0
    if (p) {
      slabFocus.value.set(p.x, p.z, range)
      const reach = range + 2.25
      let previous = -Infinity, rightTop, rightBottom
    for (let i = Math.floor((x - reach) / size); i <= Math.floor((x + reach) / size); i++) {
        for (let j = Math.floor((z - reach) / size); j <= Math.floor((z + reach) / size); j++) {
          const slot = tiles.get(i * 2000 + j)
          if (!slot) continue
          let mesh = pool[k++]
          const source = slot.ground.material
          if (!mesh) {
            mesh = new T.Mesh(slabGeometry(), source.clone())
            mesh.material.defines.PAVING_SLABS = 1
            mesh.frustumCulled = false
            mesh.receiveShadow = true
            mesh.renderOrder = -1
            scene.add(mesh)
            pool.push(mesh)
          }
          if (!moved && mesh.material.map === source.map) continue
          if (mesh.material.onBeforeCompile !== source.onBeforeCompile || mesh.material.map !== source.map) {
            mesh.material.onBeforeCompile = source.onBeforeCompile
            mesh.material.map = source.map
            mesh.material.needsUpdate = true
          }
          mesh.position.set(i * size, 0, j * size)
          fill(mesh, tiles, slot, x, z, reach)
        }
      }
    }
    for (; k < pool.length; k++) {
      pool[k].visible = false
      pool[k].material.map = null
    }
  }
}

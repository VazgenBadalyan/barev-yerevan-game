import * as T from 'three'
import { size } from './streets.js'
import { surfaceHeight } from './surfaceHeight.js'
import { turf } from './turf.js'
import { raisedRoad } from './gorgePlan.js'
import { kerbs } from './oldStreet.js'

// The road painter strokes each centreline with round joins and caps.
// Test the full stone against those strokes, including unconnected roads
// and other segments of the same street at bends. Expand the stroke by
// the stone half-width and the maximum error between successive samples.
function clearOfRoads(streets, owner, x, z, half) {
  for (const edge of streets.near(x, z)) {
    if (edge === owner || raisedRoad(edge.street)) continue
    const { a, nx, nz, length, street } = edge
    const radius = street.w / 2 + 0.11
    const dx = x - a.x, dz = z - a.z
    const along = dx * nx + dz * nz
    const across = dz * nx - dx * nz
    if (Math.abs(across) > radius + half || along < -radius - half || along > length + radius + half) continue
    const forward = owner.nx * nx + owner.nz * nz
    const lateral = owner.nz * nx - owner.nx * nz
    // A closest point inside the stone is at most half/4 from a sample.
    // At that minimum the separation is perpendicular to the stone.
    const limit = radius * radius + (half / 4) ** 2
    for (let k = -2; k <= 2; k++) {
      const t = k * half / 2
      const u = along + forward * t
      const end = Math.max(0, -u, u - length)
      if (end * end + (across + lateral * t) ** 2 <= limit) return false
    }
  }
  return true
}

// Visit each intersecting road-index cell once, including the tile seam.
export function nearbyKerbs(streets, p, range) {
  const edges = new Set(), crossings = []
  for (let i = Math.floor((p.x - range) / 64); i <= Math.floor((p.x + range) / 64); i++)
    for (let j = Math.floor((p.z - range) / 64); j <= Math.floor((p.z + range) / 64); j++)
      for (const edge of streets.near(i * 64, j * 64)) edges.add(edge)
  const pad = range + 24
  for (let i = Math.floor((p.x - pad) / size); i <= Math.floor((p.x + pad) / size); i++)
    for (let j = Math.floor((p.z - pad) / size); j <= Math.floor((p.z + pad) / size); j++)
      for (const f of streets.fixtures(i, j)) if (f.kind === 'crossing') crossings.push(f)
  const rows = []
  for (const edge of edges) {
    const { street, a, b, nx, nz, length } = edge
    if (length < 1 || street.w < 7 || !street.en || street.en === 'Republic Square' || raisedRoad(street)) continue
    const clear = (x, z, half) =>
      (x - p.x) ** 2 + (z - p.z) ** 2 < range * range && clearOfRoads(streets, edge, x, z, half)
    kerbs(rows, street, a, b, nx, nz, length, clear, crossings)
  }
  return rows
}

// Street widths miss painted turn aprons and parking bays. Check the final
// tile texture at both ends and the middle, using the same test for shadows.
// Local +Z faces the sidewalk. A failed test collapses the whole stone.
function curbBatch(scene, geometry) {
  const mask = { value: null }, frame = { value: new T.Vector3() }
  const clip = (shader) => {
    shader.uniforms.curbMask = mask
    shader.uniforms.curbFrame = frame
    shader.vertexShader = `
      uniform sampler2D curbMask;
      uniform vec3 curbFrame;
      vec3 curbSurface(vec2 p){
        vec2 uv=(p-curbFrame.xy)*curbFrame.z;
        return textureLod(curbMask,vec2(uv.x,1.-uv.y),0.).rgb;
      }
      bool pavedEdge(vec2 p,vec2 outward){
        vec3 road=curbSurface(p-outward*.55);
        vec3 foot=curbSurface(p);
        vec3 walk=curbSurface(p+outward*.32);
        return road.b>road.r && road.r<.235 && foot.r>=foot.b
          && walk.r>walk.b+.016 && walk.r>.14;
      }
    ` + shader.vertexShader.replace('#include <begin_vertex>', `
      vec2 centerXZ=instanceMatrix[3].xz;
      vec2 alongXZ=instanceMatrix[0].xz*.49;
      vec2 outward=instanceMatrix[2].xz;
      bool keep=pavedEdge(centerXZ,outward) && pavedEdge(centerXZ-alongXZ,outward)
        && pavedEdge(centerXZ+alongXZ,outward);
      vec3 transformed=keep ? position : vec3(0.);
    `)
  }
  const mesh = new T.InstancedMesh(geometry, new T.MeshStandardMaterial({ roughness: 0.9 }), 512)
  mesh.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking })
  mesh.material.onBeforeCompile = mesh.customDepthMaterial.onBeforeCompile = clip
  mesh.receiveShadow = mesh.castShadow = true
  mesh.count = 0
  mesh.visible = false
  scene.add(mesh)
  return { mesh, mask, frame }
}

function curbPool(scene, streets, border) {
  // A 2 cm chamfer catches light along both top edges of each granite block.
  const profile = new T.Shape()
  profile.moveTo(-0.11, -0.06)
  profile.lineTo(0.11, -0.06)
  profile.lineTo(0.11, 0.112)
  profile.lineTo(0.09, 0.132)
  profile.lineTo(-0.09, 0.132)
  profile.lineTo(-0.11, 0.112)
  profile.closePath()
  const geometry = new T.ExtrudeGeometry(profile, { depth: 1, bevelEnabled: false })
  geometry.translate(0, 0, -0.5).rotateY(Math.PI / 2)
  const batches = []
  const t = new T.Object3D(), color = new T.Color()
  let lastX, lastZ, lastCompact
  return (p, tiles, compact) => {
    if (p && compact === lastCompact && Math.hypot(p.x - lastX, p.z - lastZ) < 6 &&
        batches.every(b => !b.mesh.visible || tiles.get(b.key)?.ground.material.map === b.mask.value)) return
    lastX = p?.x
    lastZ = p?.z
    lastCompact = compact
    for (const batch of batches) {
      batch.mesh.count = 0
      batch.mesh.visible = false
      batch.mask.value = null
    }
    if (!p) return
    const rows = nearbyKerbs(streets, p, compact ? 26 : 40)
    const limit = compact ? 256 : 512
    if (rows.length > limit) {
      const d = (row) => (row[0] - p.x) ** 2 + (row[2] - p.z) ** 2
      rows.sort((a, b) => d(a) - d(b))
    }
    let count = 0, used = 0
    for (const [x, , z, length, , , angle, rgb, roll, side] of rows) {
      const slot = tiles.get(Math.floor(x / size) * 2000 + Math.floor(z / size))
      if (!slot) continue
      const { ground } = slot
      const map = ground.material.map
      let batch = batches.find(b => b.mask.value === map)
      if (!batch) {
        batch = batches[used++] ??= curbBatch(scene, geometry)
        batch.key = slot.i * 2000 + slot.j
        batch.mask.value = map
        batch.frame.value.set(ground.position.x - size / 2 - border, ground.position.z - size / 2 - border, 1 / (size + 2 * border))
      }
      const { mesh } = batch
      t.position.set(x, surfaceHeight(ground, x, z), z)
      t.rotation.set(0, angle + (side < 0 ? Math.PI : 0), roll * side, 'YXZ')
      t.scale.x = length
      t.updateMatrix()
      mesh.setMatrixAt(mesh.count, t.matrix)
      mesh.setColorAt(mesh.count++, color.setHex(rgb))
      if (++count === limit) break
    }
    for (const { mesh } of batches) {
      if (!mesh.count) continue
      for (const attribute of [mesh.instanceMatrix, mesh.instanceColor]) {
        attribute.clearUpdateRanges()
        attribute.addUpdateRange(0, mesh.count * attribute.itemSize)
        attribute.needsUpdate = true
      }
      mesh.computeBoundingSphere()
      mesh.visible = true
    }
  }
}

export { surfaceHeight }

export function groundDetail(scene, streets, tiles, border, holes) {
  const curbs = curbPool(scene, streets, border), grass = turf(scene, tiles, border, holes)
  return (p, compact, snow, t) => {
    curbs(p, tiles, compact)
    grass(snow ? null : p, compact, t)
  }
}

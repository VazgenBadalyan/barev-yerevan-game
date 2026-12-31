import { NoColorSpace, Texture, TextureLoader } from 'three'
import { groundColumns, groundRows, groundLayout, groundFrame } from './groundPages.js'
import { mapData } from './mapData.js'

// Always draw the overview. Ask the GPU which pieces of ground actually
// showed through the streets, then bring just those up to full resolution.
// Never wait on a query, including on turns, travel and context recovery.
export function groundStream(renderer, camera, phone, material, cache) {
  const layout = groundLayout(phone)
  const gl = renderer.getContext()
  // The overview only fills gaps while the GPU selects the visible patches.
  // Desktop still requests the original 4.63 m data for every such patch.
  const path = 'map/city/ground-small.webp'
  const configure = texture => {
    texture.flipY = false
    texture.colorSpace = NoColorSpace
    texture.anisotropy = phone ? 2 : 8
    return texture
  }
  const overview = configure(new TextureLoader().load(window.bundleFiles?.[path] || './' + path))
  const coarse = material(overview, overview, [1, 1, 0, 0])
  const testing = new Set(), resident = new Set(), pages = new Set()
  let now = 0, inactive, pending = 0
  function restored() {
    for (const page of testing) page.query = null
    testing.clear()
  }
  renderer.domElement.addEventListener('webglcontextrestored', restored)

  async function request(page) {
    const controller = page.controller = new AbortController()
    const { signal } = controller
    pending++
    try {
      const { name, uv } = layout.patch(page.id)
      const cached = cache?.take(name)
      const bytes = cached ?? await mapData('city/' + name, signal, true, 'webp')
      if (signal.aborted) return
      const image = new Image()
      image.src = URL.createObjectURL(new Blob([bytes], { type: 'image/webp' }))
      try { await image.decode() } finally { URL.revokeObjectURL(image.src) }
      if (signal.aborted) return
      if (!cached) cache?.put(name, bytes)
      const texture = page.texture = configure(new Texture(image))
      texture.needsUpdate = true
      page.mesh.material = material(texture, overview, uv)
    } catch (error) {
      if (signal.aborted) return
      page.next = now + 10000
      resident.delete(page)
      console.warn('Far ground page ' + page.id, error)
    } finally {
      pending--
      if (page.controller === controller) page.controller = null
    }
  }

  function attach(mesh, id) {
    const w = groundFrame.w / groundColumns, d = groundFrame.d / groundRows
    const x = groundFrame.x + (id % groundColumns + .5) * w
    const z = groundFrame.z + (Math.floor(id / groundColumns) + .5) * d
    const page = { id, mesh, next: 0, near(p) {
      return Math.hypot(Math.max(0, Math.abs(p.x - x) - w / 2), Math.max(0, Math.abs(p.z - z) - d / 2))
    } }
    pages.add(page)
    mesh.onBeforeRender = (r, scene, view) => {
      if (view !== camera || page.texture || page.controller || page.query || now < page.next ||
          testing.size >= 4 || pending >= 2 || gl.isContextLost()) return
      page.query = gl.createQuery()
      if (!page.query) return
      testing.add(page)
      gl.beginQuery(gl.ANY_SAMPLES_PASSED, page.query)
      page.drawing = true
    }
    mesh.onAfterRender = () => {
      if (!page.drawing) return
      gl.endQuery(gl.ANY_SAMPLES_PASSED)
      page.drawing = false
    }
    return page.detach = () => {
      pages.delete(page)
      testing.delete(page)
      resident.delete(page)
      page.controller?.abort()
      if (page.query && !gl.isContextLost()) gl.deleteQuery(page.query)
      page.query = null
      if (page.texture) {
        mesh.material.dispose()
        mesh.material = coarse
        page.texture.dispose()
        page.texture = null
      }
      mesh.onBeforeRender = mesh.onAfterRender = () => {}
    }
  }

  function update(p, active) {
    now = performance.now()
    if (active) inactive = undefined
    else inactive ??= now
    const far = active || now - inactive < 5000 ? camera.far + 180 : -1
    for (const page of resident) {
      if (page.near(p) <= far) continue
      page.controller?.abort()
      page.controller = null
      if (page.texture) {
        page.mesh.material.dispose()
        page.mesh.material = coarse
        page.texture.dispose()
        page.texture = null
      }
      resident.delete(page)
    }
    for (const page of testing) {
      if (gl.isContextLost() || !gl.getQueryParameter(page.query, gl.QUERY_RESULT_AVAILABLE)) continue
      const visible = gl.getQueryParameter(page.query, gl.QUERY_RESULT)
      gl.deleteQuery(page.query)
      page.query = null
      testing.delete(page)
      if (!visible) page.next = now + 450
      else if (active && pending < 2 && page.near(p) <= far) {
        resident.add(page)
        request(page)
      }
    }
  }
  // While awaiting the GPU verdict or a retry, the patch still draws at
  // overview resolution. Leave detailed patches, decodes and new queries
  // independent. An async decode can therefore never change a batch.
  function collect(batch) {
    batch.reset()
    for (const page of pages) {
      page.mesh.visible = true
      if (!page.texture && !page.controller && (page.query || now < page.next))
        page.mesh.visible = !batch.add(page.mesh.geometry)
    }
  }
  function dispose() {
    renderer.domElement.removeEventListener('webglcontextrestored', restored)
    for (const page of pages) page.detach()
    coarse.dispose()
    overview.dispose()
  }
  return { attach, update, coarse, collect, dispose }
}

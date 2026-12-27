// A computer opens the city with the small pictures a phone gets, on the very
// same shapes. The full pictures follow while people already walk around: the
// ones closest to the player first, a few downloads at a time and one change
// per moment, so the city never stops for them.

// Where each picture inside a model ended up, so it can be exchanged later.
export function modelPictures({ scene, parser }, urls) {
  const found = new Map()
  scene.traverse((q) => {
    for (const material of [q.material ?? []].flat())
      for (const texture of Object.values(material)) {
        if (!texture?.isTexture || found.has(texture)) continue
        const at = parser.associations.get(texture)?.textures
        if (at === undefined) continue
        const { extensions = {}, source } = parser.json.textures[at]
        const url = urls[extensions.KHR_texture_basisu?.source ?? extensions.EXT_texture_webp?.source ?? source]
        if (url) found.set(texture, url)
      }
  })
  // Two materials can show one picture. It is downloaded once.
  const list = new Map()
  for (const [texture, url] of found) list.set(url, [...(list.get(url) ?? []), texture])
  return [...list].map(([url, textures]) => ({ url, textures }))
}

// The materials keep their texture. Only what it shows is replaced. The old
// picture has to leave the graphics card first, because the sizes differ.
export function exchange(texture, next) {
  texture.dispose()
  if (next.mipmaps?.length) {
    texture.mipmaps = next.mipmaps
    texture.format = next.format
  }
  texture.source = next.source
  texture.flipY = next.flipY
  texture.needsUpdate = true
}

export async function sharperPictures(
  list,
  { read, show, before = () => {}, wanted = () => true, several = 4, apart = 40, wait = (ms) => new Promise((ok) => setTimeout(ok, ms)) },
) {
  const jobs = [...list]
  let turn = Promise.resolve(),
    done = 0
  async function run() {
    while (jobs.length && wanted()) {
      const job = jobs.shift()
      let next
      try {
        next = await read(job)
      } catch {
        // The small picture stays. Nobody has to know.
        continue
      }
      turn = turn.then(async () => {
        if (!wanted()) return
        for (const texture of job.textures) exchange(texture, next)
        before(job)
        for (const texture of job.textures) show(texture)
        done++
        await wait(apart)
      })
      await turn
    }
  }
  await Promise.all(Array.from({ length: Math.min(several, jobs.length) }, run))
  return done
}

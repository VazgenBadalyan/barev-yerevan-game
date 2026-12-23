// A phone opens the city with what the first view needs. The other people, the
// detailed cars and a few statues follow while somebody already walks around.
// Until then a person is there with an empty body, so everything that is built
// around them (clothes, props, places) stays exactly the same.
import { BufferAttribute, BufferGeometry, Box3, Mesh, Source, Vector3 } from 'three'

// The lowest point of each figure, from its own file.
export const soles = {
  'local-23': -0.9535,
  'local-40': -0.9555,
  'local-30': -0.9574,
  'local-12': -0.9581,
  'local-15': -0.9557,
  'local-43': -0.9549,
  'local-41': -0.9545,
  'local-20': -0.9504,
  'local-21': -0.943,
  'local-34': -0.9533,
}
const maps = ['map', 'normalMap', 'roughnessMap', 'metalnessMap']
export const isHere = (geometry) => geometry.attributes.position.count > 0

// All people have the same kind of surface, so one of them can show the way.
export function placeholder(name, like) {
  const geometry = new BufferGeometry()
  for (const [key, size] of [['position', 3], ['normal', 3], ['uv', 2]])
    geometry.setAttribute(key, new BufferAttribute(new Float32Array(0), size))
  geometry.setIndex(new BufferAttribute(new Uint16Array(0), 1))
  geometry.boundingBox = new Box3(new Vector3(-0.36, soles[name], -0.25), new Vector3(0.36, 0.95, 0.25))
  const material = like.material.clone(),
    blanks = new Map()
  for (const key of maps) {
    const original = like.material[key]
    if (!original) continue
    if (!blanks.has(original)) {
      const blank = original.clone()
      blank.source = new Source(null)
      blank.version = 0
      blanks.set(original, blank)
    }
    material[key] = blanks.get(original)
  }
  return new Mesh(geometry, material)
}

// The pictures move into the textures that the people already wear.
export function dress(empty, real) {
  const done = new Set()
  for (const key of maps) {
    const blank = empty.material[key],
      picture = real.material[key]
    if (!blank || !picture) continue
    if (!done.has(blank)) {
      blank.source = picture.source
      blank.flipY = picture.flipY
      blank.needsUpdate = true
      done.add(blank)
    }
    real.material[key] = blank
  }
}

const fetched = (job) => (job.bytes ??= job.fetch().catch((error) => ({ error })))
// A few at a time, in the order they will be shown.
export async function fetchAhead(jobs, several = 3) {
  const list = [...jobs]
  async function run() {
    while (list.length) await fetched(list.shift())
  }
  await Promise.all(Array.from({ length: several }, run))
}

// One after another, with a breath in between, so the walk stays smooth. A lost
// connection gets two more tries. After that the city simply has fewer people.
export async function lateArrivals(jobs, { wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), breath = 60 } = {}) {
  let missing = 0
  for (const [i, job] of jobs.entries()) {
    for (const next of jobs.slice(i, i + 3)) fetched(next)
    let bytes = await fetched(job)
    for (const pause of [2000, 8000]) {
      if (!bytes.error) break
      await wait(pause)
      job.bytes = null
      bytes = await fetched(job)
    }
    try {
      if (bytes.error) throw bytes.error
      await job.show(bytes)
    } catch {
      missing++
    }
    job.bytes = {}
    await wait(breath)
  }
  return missing
}

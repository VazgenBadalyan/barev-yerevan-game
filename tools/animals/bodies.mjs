// All animals that bake.mjs makes. Each gives { joints, parts, facts }, birds also wings: true.
import { dogs } from './dogs.mjs'
import { cats } from './cats.mjs'
import { birds } from './birds.mjs'
const purring = Object.entries(cats).map(([name, make]) => [name, async () => {
  const body = await make()
  return { ...body, facts: { cat: true, ...body.facts } }
}])
export const bodies = { ...dogs, ...Object.fromEntries(purring), ...birds }

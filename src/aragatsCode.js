// The mountain's code. It comes when you set off, and not with the city.
import { missing } from './steady.js'

const load = () => import('./aragatsVisit.js')

export function mountainCode({ first = load, running = import.meta.url, get = (url) => import(/* @vite-ignore */ url), ask = (url) => fetch(url) } = {}) {
  // Only the built import knows the name of the file.
  const name = /aragatsVisit[\w-]*\.js/.exec(String(first))?.[0]
  let code = null, lost = 0
  // The game had to be asked for twice, so it runs under such an address itself, see
  // web/load.js. The mountain knows only the plain one and would bring a second game along.
  const second = /\/index-[\w-]+\.js\?/.test(running)
  async function joined(url) {
    const reply = await ask(url)
    if (!reply.ok) throw missing(url, reply.status)
    const text = (await reply.text()).replace(/(["'])\.\/index-[\w-]+\.js\1/g, () => JSON.stringify(running))
    const own = URL.createObjectURL(new Blob([text], { type: 'text/javascript' }))
    return get(own).finally(() => URL.revokeObjectURL(own))
  }
  function bring() {
    if (!name || (!lost && !second)) return first()
    // A browser does not ask twice for a script that did not arrive, and Safari not even
    // after the page was loaded anew. So the next try is an address it has not seen.
    const url = new URL(name + (lost ? '?again=' + lost : ''), running).href
    return second ? joined(url) : get(url)
  }
  return () => (code ??= bring().catch((error) => {
    code = null
    lost++
    throw error
  }))
}

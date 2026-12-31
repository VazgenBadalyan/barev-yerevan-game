// Scripts that come after the game: the mountain, the sights of the centre, the streets
// built by hand. They know the game only by its plain name.
import { missing } from './steady.js'

// "own" is shared by all of them, so a piece two scripts need arrives once.
export function lateCode({ running = import.meta.url, get = (url) => import(/* @vite-ignore */ url), ask = (url) => fetch(url) } = {}) {
  // The game had to be asked for twice, so it runs under such an address itself, see
  // web/load.js. A script that asks for the plain one would bring a second game along.
  const second = /\/index-[\w-]+\.js\?/.test(running)
  const own = new Map()
  async function rewritten(url) {
    const reply = await ask(url)
    if (!reply.ok) throw missing(url, reply.status)
    let text = await reply.text()
    const names = new Set([...text.matchAll(/(?:from|import)\s*(["'])\.\/([\w-]+\.js)\1/g)].map(([, , name]) => name))
    for (const name of names) {
      const at = /^index-[\w-]+\.js$/.test(name) ? running : await address(new URL(name, url).href)
      text = text.replaceAll(`"./${name}"`, () => JSON.stringify(at)).replaceAll(`'./${name}'`, () => JSON.stringify(at))
    }
    // Its own neighbours, such as the worker that shapes the statues, stay where they are.
    text = text.replaceAll('import.meta.url', () => JSON.stringify(url))
    return URL.createObjectURL(new Blob([text], { type: 'text/javascript' }))
  }
  function address(url) {
    if (!own.has(url)) {
      const work = rewritten(url)
      own.set(url, work)
      work.catch(() => own.delete(url))
    }
    return own.get(url)
  }
  return (first) => {
    // Only the built import knows the name of the file.
    const name = /import\(\s*(["'`])\.\/([\w-]+\.js)\1/.exec(String(first))?.[2]
    let code = null, lost = 0
    function bring() {
      if (!name || (!lost && !second)) return first()
      // A browser does not ask twice for a script that did not arrive, and Safari not even
      // after the page was loaded anew. So the next try is an address it has not seen.
      const url = new URL(name + (lost ? '?again=' + lost : ''), running).href
      if (!second) return get(url)
      return address(url).then((at) => get(at).finally(() => URL.revokeObjectURL(at)))
    }
    return () => (code ??= bring().catch((error) => {
      code = null
      lost++
      throw error
    }))
  }
}
export const late = lateCode()

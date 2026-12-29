// Why Mount Aragats did not open. The page of the game tells: without a connection it does
// not answer, and after a release it names a newer game than the one that is running.
const game = (text) => /index-[\w-]+\.js/.exec(text)?.[0]

export async function whyClosed({ running = import.meta.url, ask = (url, how) => fetch(url, how), patience = 6000 } = {}) {
  let timer
  const late = new Promise((_, no) => (timer = setTimeout(no, patience, Error('No answer'))))
  const page = async () => {
    const reply = await ask(location.pathname, { cache: 'no-store' })
    if (!reply.ok) throw Error('Answered ' + reply.status)
    return reply.text()
  }
  try {
    const newest = game(await Promise.race([page(), late])), own = game(running)
    return newest && own && newest !== own ? 'renewed' : 'here'
  } catch {
    return 'dropped'
  } finally {
    clearTimeout(timer)
  }
}

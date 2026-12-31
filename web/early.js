// The front page. While people read it, the largest file of the game and the first
// picture come in quietly, so that the city opens sooner after "Play now". The
// rest waits until somebody really plays: phones often pay for what they load.
// The city starts in winter unless somebody chose summer, see src/season.js.
function choseSummer() {
  try {
    return localStorage.getItem('yerevan.season.v2') === 'summer'
  } catch {
    return false
  }
}
export async function comeEarly({ get = (...q) => fetch(...q), connection = navigator.connection, tall = innerWidth / innerHeight <= 0.75, summer = choseSummer() } = {}) {
  if (connection?.saveData || /2g|3g/.test(connection?.effectiveType || '')) return false
  const quiet = { priority: 'low' }
  // The whole answer has to arrive before a browser keeps it.
  const keep = async (url) => {
    const reply = await get(url, quiet)
    if (!reply.ok) throw new Error(url + ' ' + reply.status)
    return reply.blob()
  }
  // The name of the game file changes with every version. The play page knows it.
  const page = await get('./play.html', quiet)
  const file = /data-game="(\.\/assets\/[\w-]+\.js)"/.exec(await page.text())?.[1]
  if (!file) return false
  await keep('./views/opening-' + (tall ? 'tall' : 'wide') + (summer ? '' : '-winter') + '.webp')
  await keep(file)
  return true
}
// After the page itself has everything it shows.
if (typeof window !== 'undefined' && !new URLSearchParams(location.search).has('start')) {
  const begin = () => setTimeout(() => comeEarly().catch(() => {}), 1200)
  if (document.readyState === 'complete') begin()
  else window.addEventListener('load', begin, { once: true })
}

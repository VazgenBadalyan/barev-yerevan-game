// A phone loses its connection for a moment all the time, so a file that did not
// arrive is asked for again. Used by the page before the game is here (web/load.js)
// and by the game itself.
const statusOf = (error) => error?.status ?? error?.response?.status ?? 0
// The site has been renewed since this page was opened, and the file is no more.
export const gone = (error) => [404, 410].includes(statusOf(error))
// Every browser has its own words for a lost connection. A lost picture or script
// is reported by the element that wanted it.
export const dropped = (error) =>
  !gone(error) &&
  (!!error?.lost ||
    statusOf(error) >= 500 ||
    ['SCRIPT', 'IMG'].includes(error?.target?.tagName) ||
    /failed to fetch|load failed|network ?error|network connection|internet connection|timed out/i.test(error?.message))

export const missing = (url, status) => Object.assign(Error('Failed to fetch ' + url + ' (' + status + ')'), { status })

// Until the time is over, the connection is back or nobody waits for the file any more.
const pause = (ms, signal) =>
  new Promise((ok) => {
    const page = globalThis.window?.addEventListener ? window : null
    const go = () => {
      clearTimeout(timer)
      page?.removeEventListener('online', go)
      signal?.removeEventListener('abort', go)
      ok()
    }
    const timer = setTimeout(go, ms)
    page?.addEventListener('online', go)
    signal?.addEventListener('abort', go)
  })

export const pauses = [1000, 3000, 6000, 10000]
// "download" has to do everything that needs the network, the reading included.
export async function steady(download, how = {}) {
  const signal = how.signal,
    wait = how.wait || pause,
    worth = how.worth || ((error) => !gone(error))
  for (const ms of [...pauses, 0]) {
    try {
      return await download()
    } catch (error) {
      if (signal?.aborted || error?.name === 'AbortError' || !worth(error)) throw error
      if (!ms) {
        if (error && typeof error === 'object') error.lost = true
        throw error
      }
      globalThis.window?.cityDropped?.()
      await wait(ms, signal)
      if (signal?.aborted) throw error
    }
  }
}

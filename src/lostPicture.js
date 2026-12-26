// The browser can take the graphics away in the middle of a walk, mostly on phones
// and when a computer changes its graphics card. As a rule it gives them back in a
// second or two and the city draws itself again. When it does not, the screen would
// stay black for ever, so then the page opens anew.
export function watchPicture(canvas, { tell, whole = true, patience = 5000, page = document, again = () => window.cityStopped?.(), anew = () => {} }) {
  let since = 0,
    timer = 0,
    looking = 0,
    shown = true,
    due = false
  const seconds = () => Math.round((Date.now() - since) / 1000)
  // Nobody misses a picture on a page that is not on the screen. The browser
  // gives it back when the page is looked at again.
  const wait = () => {
    clearTimeout(timer)
    if (since && !page.hidden)
      timer = setTimeout(() => {
        tell(false, seconds())
        since = 0
        again()
      }, patience)
  }
  canvas.addEventListener('webglcontextlost', () => {
    // A phone often tells it only when somebody comes back to the page. The
    // graphics went while they were away, and that says nothing about the city.
    if (!since && !due) shown = !page.hidden && Date.now() - looking > 3000
    since ||= Date.now()
    due = false
    wait()
  })
  canvas.addEventListener('webglcontextrestored', () => {
    clearTimeout(timer)
    if (!since) return
    tell(true, seconds())
    since = 0
    // The card is back but empty, and not everything is here to fill it again.
    if (whole) return
    if (page.hidden) due = true
    else anew(shown)
  })
  page.addEventListener('visibilitychange', () => {
    if (!page.hidden) looking = Date.now()
    wait()
    // Nobody needs a new city before they look at it.
    if (!due || page.hidden) return
    due = false
    anew(shown)
  })
}

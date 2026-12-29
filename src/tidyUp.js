// Building the city leaves 300 MB behind, twice, that nobody needs any more. Safari
// throws it away when it finds the time, and until then an iPhone has to hold it together
// with the first pictures. That was the most the game ever took, and where phones gave up.
//
// A page cannot ask for a clean-up. But Safari starts one when a page asks for much new
// memory, and it needs a quiet moment to give the old one back. What is asked for here is
// never touched, so it takes no room (a plain ArrayBuffer does). To see that Safari is
// done, the game leaves a sign behind: an object that nobody needs, gone with the rest.
const pages = 4096, // of 64 KB
  pieces = 4
export function tidying({
  ask = () => askSafari(),
  wait = (ms) => new Promise((ok) => setTimeout(ok, ms)),
  Registry = globalThis.FinalizationRegistry,
  most = 900,
  // Without a sign: long enough on a Mac, twice over.
  blind = 500,
  after = 250,
} = {}) {
  let seen = () => {}
  const registry = Registry && new Registry(() => seen())
  // In a function of its own, so that nothing still holds the object afterwards.
  const leaveSign = () => registry?.register({}, 0)
  return async function tidyUp() {
    let done = false
    const gone = new Promise((ok) => (seen = () => ok((done = true))))
    leaveSign()
    await null
    ask()
    if (registry) {
      // Safari looks at how much was asked for when it is asked again.
      for (let ms = 0; ms < most && !done; ms += 150) {
        await Promise.race([gone, wait(150)])
        if (!done) ask()
      }
      // The memory goes back piece by piece. On a Mac 130 ms left 60 MB more at the top,
      // and 380 ms saved another 50 MB, for a second more of waiting.
      await wait(after)
    } else await wait(blind)
  }
}
// What became of it, for phoneLog.js: how often there was no room, and the longest wait.
export const tidied = { asked: 0, refused: 0, held: 0 }
function askSafari() {
  const start = performance.now()
  tidied.asked++
  try {
    for (let i = 0; i < pieces; i++) new WebAssembly.Memory({ initial: pages })
  } catch {
    // No room for it. Then Safari has just cleared up to find some.
    tidied.refused++
  }
  tidied.held = Math.max(tidied.held, Math.round(performance.now() - start))
}
// Only Safari, and every browser on an iPhone is Safari inside. Others clear up in time.
export const safari = typeof GestureEvent !== 'undefined'
export const tidyUp = safari ? tidying() : async () => {}
// Asking every few seconds during the whole game was tried on real iPhones: 11 of 22
// phones gave up with it and 3 of 21 without. That may have been luck, but nothing showed
// that it helps, so it is only asked for while the city opens and in the first seconds.
// Then people, cars and graphics programs are still being made. Safari waits until the
// page holds twice as much before it clears up: 2.2 GB on a Mac, 1.5 GB when it is asked.
export const firstSeconds = [700, 1500, 2300, 3100, 4500, 6500, 9000]
export function tidyFirst(ask = askSafari, later = setTimeout, wanted = safari) {
  if (wanted) for (const ms of firstSeconds) later(ask, ms)
}

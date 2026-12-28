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
  ask = askSafari,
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
function askSafari() {
  try {
    for (let i = 0; i < pieces; i++) new WebAssembly.Memory({ initial: pages })
  } catch {
    // No room for it. Then Safari has just cleared up to find some.
  }
}
// Only Safari, and every browser on an iPhone is Safari inside. Others clear up in time.
const safari = typeof GestureEvent !== 'undefined'
export const tidyUp = safari ? tidying() : async () => {}
// Walking and driving leave as much behind: left alone, Safari lets 300 MB pile up before
// it looks. Asked every two seconds it has little to do each time, so nobody waits for it,
// and no frame takes longer than before.
export function keepTidy({ every = 2000, ask = askSafari, here = safari } = {}) {
  if (here) return setInterval(() => document.hidden || ask(), every)
}

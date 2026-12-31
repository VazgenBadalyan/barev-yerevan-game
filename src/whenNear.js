// A phone cannot hold the whole city at once. A place far from the start is only
// an empty group with a name until the player comes near. The code that shows and
// hides the places stays as it is: showing one for the first time builds it.
// How many have come so far, for phoneLog.js.
export const arrivals = { count: 0 }
// ready(): is everything here that it is built from? Until then it waits, and says that
// it is not visible: whoever moves its parts in every picture would find none.
export function whenNear(group, build, ready = () => true) {
  let built = false,
    shown = false
  // Somebody who prepares a place in advance can ask for it before it is shown.
  const arrive = (group.userData.arrive = () => {
    if (built) return
    built = true
    arrivals.count++
    build()
    group.userData.finish?.()
  })
  Object.defineProperty(group, 'visible', {
    configurable: true,
    enumerable: true,
    get: () => shown && built,
    set(wanted) {
      shown = !!wanted
      if (shown && !built && ready()) arrive()
    },
  })
  return group
}

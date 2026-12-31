// Code of a sight that comes only when somebody gets near to it. Until then the city carries
// nothing but its place: far(p) gives how many metres it still is until it can be seen.
import { late } from './lateCode.js'

// So many metres before it can be seen the code is asked for.
export const ahead = 160
// first: () => import('./file.js'), written out, so that the build finds it.
// start(code) builds the sight and gives back what it does in every picture: (p, t) => {}.
export function nearCode(first, far, start, { get = late(first), now = () => performance.now() } = {}) {
  let run = null, asked = false, wait = 0
  return (p, t) => {
    if (run) return run(p, t)
    if (asked || far(p) > ahead || now() < wait) return
    asked = true
    get().then((code) => (run = start(code) ?? (() => {})), (error) => {
      // Without a connection it is simply not there yet.
      console.warn(error)
      asked = false
      wait = now() + 5e3
    })
  }
}

// A block of houses takes about as long to build as a frame has room for. "steps"
// is a generator that builds one. Blocks close by are built at once, the others a
// few steps per call, until "enough" milliseconds are used, and one block after
// the other. Says whether a block is done.
export function builder(steps, enough = 5, clock = () => performance.now()) {
  let site = null
  return (block, whole) => {
    if (whole && !(site && site.i === block.i && site.j === block.j)) {
      for (const _ of steps(block));
      return true
    }
    site ??= { i: block.i, j: block.j, work: steps(block) }
    const start = clock()
    let done
    do done = site.work.next().done
    while (!done && (whole || clock() - start < enough))
    if (done) site = null
    return done
  }
}

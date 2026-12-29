// Cars, trees, lamps, fountains and animals are drawn in groups, many with one request to
// the graphics card (WEBGL_multi_draw). The city never did that before 27 December 2026,
// and iPhones gave up there far less often. So half of the iPhones draw them one by one,
// for some days, and both halves say which one they are (phoneLog.js, counting.js). It
// looks the same, with more requests: some twenty in a street, more where much is in view.
// Every phone stays in its half.
const key = 'yerevan.drawTrial.v1'
// Where storage is switched off, already asking for it can fail.
const own = () => globalThis.localStorage
export function drawTrial(keep = own, chance = Math.random) {
  try {
    const store = keep(),
      known = store.getItem(key)
    if (known === 'groups' || known === 'single') return known
    const half = chance() < 0.5 ? 'single' : 'groups'
    store.setItem(key, half)
    // A phone that cannot remember its half would change it at every visit.
    return store.getItem(key) === half ? half : null
  } catch {
    return null
  }
}
// three.js draws one by one when the browser does not know groups. To be called before
// anything is drawn: three.js asks only once.
export function drawSingly(gl) {
  const ask = gl.getExtension
  gl.getExtension = function (name) {
    return name === 'WEBGL_multi_draw' ? null : ask.call(gl, name)
  }
}

// Some values are one for a whole triangle, "flat" in the shaders: which stone, which house,
// which car. WebGL takes them from the last corner of the triangle, but the graphics chips of
// Apple only from the first. So Safari writes a new list of corners for what is drawn with
// such a value and keeps many of them. Measured in Safari's engine on a Mac: 80 MB right after
// opening and 220 MB after a drive of 2.4 km. With this the first corner counts, and Safari can
// use the lists as they are. A browser that has nothing to win does not offer the switch.
// Safari has it since 16.4.
export let firstCounts = false
// After a lost graphics card the browser has to be asked again.
export function firstCorner(gl) {
  const q = gl.getExtension('WEBGL_provoking_vertex')
  firstCounts = !!q
  q?.provokingVertexWEBGL(q.FIRST_VERTEX_CONVENTION_WEBGL)
}
// For the few shapes whose corners do not agree, like the nose of a dog in its fur: turns each
// triangle, so that its last corner comes first. It looks to the same side as before.
export function lastFirst(index) {
  for (let i = 0; i + 2 < index.length; i += 3) {
    const last = index[i + 2]
    index[i + 2] = index[i + 1]
    index[i + 1] = index[i]
    index[i] = last
  }
  return index
}

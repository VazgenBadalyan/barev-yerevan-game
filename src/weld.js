// A sight is written down as loose triangles: every flat piece has six corners, two
// of them twice, and each corner has a direction of its own. Here the piece keeps its
// four corners and one direction in short numbers, which is a third less to hold in
// memory and on the graphics card. A folded piece stays as it is, so the light falls
// on it as before. The answer is null when the triangles do not come in such pairs.
export function weld({ pos, tex, ids, colors }) {
  const count = ids.length
  if (!count || count % 6 || pos.length !== count * 3 || tex.length !== count * 2 || colors.length !== count * 3) return null
  return join({ pos, tex, ids, colors }, count / 6, 6)
}

// A landmark writes the four corners directly. Keep positions in doubles until
// the two surface normals have been compared, including on folded mouldings.
export function weldPanels(writer) {
  return join(writer, writer.count / 4, 4)
}

function join({ pos, tex, ids, colors }, quads, stride) {
  const count = quads * 6,
    // Two directions for each piece.
    turned = new Float32Array(quads * 6),
    folded = new Uint8Array(quads)
  let corners = quads * 4
  for (let q = 0; q < quads; q++) {
    const i = q * stride * 3
    if (stride === 6)
      for (let k = 0; k < 3; k++) if (pos[i + k] !== pos[i + 9 + k] || pos[i + 6 + k] !== pos[i + 12 + k]) return null
    const n = q * 6,
      one = turn(turned, n, pos, i, i + 3, i + 6),
      two = turn(turned, n + 3, pos, i, i + 6, i + (stride - 1) * 3)
    // A triangle without a surface is not seen, whatever its direction.
    if (!one) turned.copyWithin(n, n + 3, n + 6)
    else if (!two) turned.copyWithin(n + 3, n, n + 3)
    else if (turned[n] * turned[n + 3] + turned[n + 1] * turned[n + 4] + turned[n + 2] * turned[n + 5] < 0.999999) {
      folded[q] = 1
      corners += 2
    }
  }
  const position = new Float32Array(corners * 3),
    uv = new Float32Array(corners * 2),
    patchID = new Float32Array(corners),
    color = new Float32Array(corners * 3),
    normal = new Int16Array(corners * 4),
    index = corners < 65536 ? new Uint16Array(count) : new Uint32Array(count)
  let to = 0
  const put = (from, n) => {
    for (let k = 0; k < 3; k++) {
      position[to * 3 + k] = pos[from * 3 + k]
      color[to * 3 + k] = colors[from * 3 + k]
      normal[to * 4 + k] = Math.round(turned[n + k] * 32767)
    }
    uv[to * 2] = tex[from * 2]
    uv[to * 2 + 1] = tex[from * 2 + 1]
    patchID[to] = ids[from]
    return to++
  }
  for (let q = 0; q < quads; q++) {
    const from = q * stride,
      n = q * 6,
      a = put(from, n),
      b = put(from + 1, n),
      c = put(from + 2, n)
    const again = folded[q] ? put(from + (stride === 6 ? 3 : 0), n + 3) : a,
      across = folded[q] ? put(from + (stride === 6 ? 4 : 2), n + 3) : c,
      d = put(from + stride - 1, n + 3)
    index[n] = a
    index[n + 1] = b
    index[n + 2] = c
    index[n + 3] = again
    index[n + 4] = across
    index[n + 5] = d
  }
  return { position, uv, patchID, color, normal, index }
}
// The direction of a triangle, as BufferGeometry.computeVertexNormals finds it.
function turn(out, n, p, a, b, c) {
  const ux = p[c] - p[b],
    uy = p[c + 1] - p[b + 1],
    uz = p[c + 2] - p[b + 2],
    vx = p[a] - p[b],
    vy = p[a + 1] - p[b + 1],
    vz = p[a + 2] - p[b + 2]
  const x = uy * vz - uz * vy,
    y = uz * vx - ux * vz,
    z = ux * vy - uy * vx,
    long = Math.sqrt(x * x + y * y + z * z)
  if (!long) return false
  out[n] = x / long
  out[n + 1] = y / long
  out[n + 2] = z / long
  return true
}

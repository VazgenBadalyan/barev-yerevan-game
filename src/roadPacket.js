// Three streams follow a single header line. A zero distance in
// the junction list introduces the next vertex in source order.
function reader(bytes, start, end) {
  let offset = start
  function read() {
    let value = 0
    for (let shift = 0; shift <= 28 && offset < end; shift += 7) {
      const b = bytes[offset++]
      if (shift === 28 && b >= 8) break
      value |= (b & 127) << shift
      if (b < 128) return value
    }
    throw Error('Damaged road data')
  }
  return { read, done: () => offset === end }
}

export function unpackRoads(plain) {
  const bytes = new Uint8Array(plain)
  const line = bytes.indexOf(10)
  if (line < 0) throw Error('Missing road header')
  const [version, names, count, adjusted, types, length, nodes, a, b] =
    JSON.parse(new TextDecoder().decode(bytes.subarray(0, line)))
  const start = line + 1
  if (version !== 1 || ![count, length, nodes, a, b].every(n => Number.isInteger(n) && n >= 0) ||
      length > a || count > b || nodes > b || start + a + b > bytes.length) throw Error('Invalid road header')
  const codes = reader(bytes, start, start + a)
  const runs = reader(bytes, start + a, start + a + b)
  const positions = reader(bytes, start + a + b, bytes.length)
  const points = new Int32Array(2 * nodes), ways = new Array(length)
  const signed = n => (n >>> 1) ^ -(n & 1)
  let next = 0, x = 0, z = 0, edges = 0
  for (let k = 0; k < length; k++) {
    const type = types[codes.read()], size = runs.read()
    if (!type || size < 2 || size > b) throw Error('Invalid road segment')
    const ids = new Array(size)
    for (let j = 0; j < size; j++) {
      const i = next - runs.read()
      if (i < 0 || i >= nodes) throw Error('Invalid road junction')
      if (i === next) {
        points[2 * i] = x + signed(positions.read())
        points[2 * i + 1] = z + signed(positions.read())
        next++
      }
      x = points[2 * i]
      z = points[2 * i + 1]
      if (j && i !== ids[j - 1]) edges++
      ids[j] = i
    }
    ways[k] = [type[0], type[1], type[2], type[3], ids]
  }
  if (next !== nodes || edges !== count || !codes.done() || !runs.done() || !positions.done())
    throw Error('Incomplete road graph')
  return { names, count, adjusted, ways, points }
}

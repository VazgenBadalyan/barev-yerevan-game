import { mapData } from './mapData.js'

// The standalone edition also contains these compressed bytes. Give every
// distance mesh one backing buffer and release it with its sector.
export async function packedMap(name, signal) {
  const packed = await mapData('city/' + name, signal, true, 'bin')
  const stream = new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Response(stream).arrayBuffer()
}

export function decodeVista(bytes, x, z) {
  const [version, base, count, n, a, b, c] = new Int32Array(bytes,0,7)
  const Index = count < 65536 ? Uint16Array : Uint32Array
  if (version !== 2 || a < 0 || b < a || c < b || count < 0 || n < 0 || bytes.byteLength !== 28+24*count+Index.BYTES_PER_ELEMENT*c+14*n)
    throw Error('Invalid far city sector')
  let offset = 28
  const take = (Type, length) => {
    const data = new Type(bytes, offset, length)
    offset += data.byteLength
    return data
  }
  const position = take(Int16Array, count*4), normal = take(Int8Array, count*4),
    color = take(Uint8Array, count*4), wall = take(Uint16Array, count*4),
    index = take(Index,c), forest = take(Int16Array,n*7)
  // Unsigned wraparound recovers backward steps without another buffer.
  for (let k=1; k<c; k++) index[k]+=index[k-1]
  const trees = []
  for (let i=0; i<forest.length; i+=7) {
    const tree = [x+forest[i]/100, z+forest[i+1]/100, forest[i+2]/100, forest[i+3], forest[i+4]/1000, forest[i+5]]
    tree.y = base+forest[i+6]/100
    trees.push(tree)
  }
  return { base, count, steps:[a,b,c], position, normal, color, wall, index, trees }
}

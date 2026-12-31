// A sparse RGB image stored as horizontal runs. The offset table lets the
// renderer read any visible window without expanding the full city first.
export function landRows(pixels,width,height) {
  if (width > 65535 || width*height*3 !== pixels.length) throw Error('Invalid land survey')
  const header=4+(height+1)*4
  // Gaps as short as two empty pixels save six bytes and cost a four-byte
  // header. A single empty pixel stays with its neighbours.
  const out=new Uint8Array(header+pixels.length+height*4)
  const view=new DataView(out.buffer)
  view.setUint16(0,width,true)
  view.setUint16(2,height,true)
  let cursor=header
  for (let y=0;y<height;y++) {
    view.setUint32(4+4*y,cursor,true)
    const row=y*width*3
    const empty=x=>!(pixels[row+3*x]|pixels[row+3*x+1]|pixels[row+3*x+2])
    for (let x=0;x<width;) {
      while (x<width && empty(x)) x++
      if (x===width) break
      const left=x++
      while (x<width && (!empty(x) || (x+1<width && !empty(x+1)))) x++
      view.setUint16(cursor,left,true)
      view.setUint16(cursor+2,x-left,true)
      out.set(pixels.subarray(row+3*left,row+3*x),cursor+4)
      cursor+=4+(x-left)*3
    }
  }
  view.setUint32(4+4*height,cursor,true)
  return out.slice(0,cursor)
}

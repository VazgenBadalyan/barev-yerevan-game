// Copy visible, non-empty spans into the zeroed lower half of the land
// sampler. Read only complete spans within the indicated source row.
export function copyLandRows(source,width,height,left,top,target,start,side) {
  const view=new DataView(source.buffer,source.byteOffset,source.byteLength)
  const header=4+(height+1)*4
  if (source.length<header || view.getUint16(0,true)!==width || view.getUint16(2,true)!==height ||
      view.getUint32(4,true)!==header || view.getUint32(header-4,true)!==source.length ||
      left<0 || top<0 || left+side>width || top+side>height)
    throw Error('Invalid land overview')
  for (let row=0;row<side;row++) {
    const at=4+(top+row)*4
    const end=view.getUint32(at+4,true)
    let cursor=view.getUint32(at,true), previous=0
    if (cursor<header || cursor>end || end>source.length) throw Error('Invalid land row')
    while (cursor<end) {
      if (cursor+4>end) throw Error('Invalid land run')
      const x=view.getUint16(cursor,true), count=view.getUint16(cursor+2,true)
      cursor+=4
      if (!count || x<previous || x+count>width || cursor+3*count>end) throw Error('Invalid land run')
      const a=Math.max(left,x), b=Math.min(left+side,x+count)
      if (a<b) target.set(source.subarray(cursor+3*(a-x),cursor+3*(b-x)),start+(row*side+a-left)*3)
      cursor+=3*count
      previous=x+count
    }
  }
}

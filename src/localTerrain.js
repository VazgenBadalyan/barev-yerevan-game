import fields from './terrainOverview.json' with { type: 'json' }
export const {base,grade,ridge,nork,kond,northern}=fields

// Keep an independent table so a failed/cancelled load cannot change the
// road the player is standing on. Each row belongs to this window only.
export function stageTerrain(pages) {
  const next={}
  for(const name in fields) {
    const rows=next[name]=[]
    rows.left=fields[name].width
    rows.end=0
  }
  // Bound the columns once per survey window. The gorge stores an
  // independent offset in each nonempty slice. Empty rows still mean zero.
  for(const page of pages) {
    if(!page) continue
    for(const [name,[left,,slices]] of Object.entries(page)) {
      const rows=next[name]
      if(name==='grade') {
        for(const slice of slices) if(slice.length) {
          rows.left=Math.min(rows.left,slice[0])
          rows.end=Math.max(rows.end,slice[0]+slice.length-1)
        }
      } else if(slices.length) {
        rows.left=Math.min(rows.left,left)
        rows.end=Math.max(rows.end,left+slices[0].length)
      }
    }
  }
  for(const page of pages) {
    if(!page) continue
    for(const [name,[left,top,slices]] of Object.entries(page)) {
      const rows=next[name]
      const width=Math.max(0,rows.end-rows.left)
      for(let k=0;k<slices.length;k++) {
        const values=slices[k]
        // Keep every fractional adjustment from the surveyed courtyards.
        // Only reserve columns inside the current window.
        const row=rows[top+k] ??= new Float64Array(width).fill(NaN)
        if(name!=='grade') row.set(values,left-rows.left)
        else if(values.length) row.set(values.slice(1),values[0]-rows.left)
      }
    }
  }
  return () => {
    const prior=current
    select(next)
    return ()=>select(prior)
  }
}
let current={}
function select(tables) {
  current=tables
  for(const name in fields) fields[name].rows=tables[name]
}
export function installTerrain(pages) {
  stageTerrain(pages)()
}

function background({rough,step},j,i) {
  const a=i/step,b=j/step
  const x=Math.floor(a),z=Math.floor(b)
  const u=a-x,v=b-z
  const read=row=>row[x]+((row[x+1]??row[x])-row[x])*u
  return read(rough[z])*(1-v)+read(rough[z+1]??rough[z])*v
}
export function sample(field,j,i) {
  const rows=field.rows
  const value=rows?.[j]?.[i-rows.left]
  return Number.isFinite(value)?value:background(field,j,i)
}
export function gorgeSample(j,i) {
  const row=grade.rows?.[j]
  return row ? row[i-grade.rows.left] || 0 : background(grade,j,i)
}

export const extendedElevation = null

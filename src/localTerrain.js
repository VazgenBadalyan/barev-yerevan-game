import fields from './terrainOverview.json' with { type: 'json' }
export const {base,grade,ridge,nork,kond,northern}=fields

// Keep an independent table so a failed/cancelled load cannot change the
// road the player is standing on. Each row belongs to this window only.
export function stageTerrain(pages) {
  const next={}
  for(const name in fields) next[name]=[]
  for(const page of pages) {
    if(!page) continue
    for(const [name,[left,top,slices]] of Object.entries(page)) {
      const rows=next[name]
      for(let k=0;k<slices.length;k++) {
        const row=rows[top+k] ??= new Float64Array(fields[name].width).fill(NaN)
        const values=slices[k]
        if(name!=='grade') row.set(values,left)
        else {
          if (values.length) row.set(values.slice(1),values[0])
        }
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
  const value=field.rows?.[j]?.[i]
  return Number.isFinite(value)?value:background(field,j,i)
}
export function gorgeSample(j,i) {
  const row=grade.rows?.[j]
  return row ? row[i] || 0 : background(grade,j,i)
}

export const extendedElevation = null

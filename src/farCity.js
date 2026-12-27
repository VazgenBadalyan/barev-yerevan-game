import * as T from 'three'
import { mapData } from './mapData.js'
import { east,south } from './streets.js'

function skyline(rows,material) {
  const vertices=[],index=[]
  for(const [top,base,...ring] of rows) {
    const start=vertices.length/3, shape=[]
    for(let k=0;k<ring.length;k+=2) {
      const x=east+ring[k]/10,z=south+ring[k+1]/10
      shape.push(new T.Vector2(x,z))
      vertices.push(x,top/10,z,x,base/10,z)
      const a=start+k,b=start+(k+2)%ring.length
      index.push(a,a+1,b,b,b+1,a+1)
    }
    for(const tri of T.ShapeUtils.triangulateShape(shape,[])) for(const i of tri) index.push(start+2*i)
  }
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  mesh.setIndex(index)
  return new T.Mesh(mesh,material)
}

export function farCity(vista,detailed) {
  const waiting=[],built=new Map()
  const material=new T.MeshStandardMaterial({color:0xab9381,side:T.DoubleSide,flatShading:true})
  const controller=new AbortController()
  mapData('city/skyline',controller.signal).then(pages=>{
    if(controller.signal.aborted) return
    for(const [key,rows] of Object.entries(pages)) if(!detailed.has(+key))waiting.push([+key,rows])
  }).catch(error=>{if(!controller.signal.aborted) console.warn('Distant view unavailable',error)})
  return {
    update(tiles) {
      const end=performance.now()+1.5
      while(waiting.length && performance.now()<end) {
        const [key,rows]=waiting.pop()
        const shell=skyline(rows,material)
        vista.add(shell)
        built.set(key,shell)
      }
      for(const [key,shell] of built) shell.visible=!tiles.has(key)
    },
    dispose(){
      controller.abort()
      for(const mesh of built.values()) mesh.geometry.dispose()
      material.dispose()
      built.clear()
      waiting.length=0
    }
  }
}

import { missing, steady } from './steady.js'

export function mapData(name, signal, bytes=false, extension='json') {
  const path = 'map/'+name+'.'+extension
  return steady(async () => {
    const response = await fetch(window.bundleFiles?.[path] || './'+path, {signal})
    if (!response.ok) throw missing(path,response.status)
    return bytes ? response.arrayBuffer() : response.json()
  }, {signal})
}

export const initial = key => key.codePointAt(0)?.toString(16)
export function searchAddresses(load = mapData) {
  // One initial at a time. Obsolete replies cannot replace a newer search.
  let prefix, pending, controller
  function close() {
    controller?.abort()
    prefix = pending = controller = undefined
  }
  function lookup(key) {
    const id = initial(key)
    if (!id || !/^[a-zա-ֆ0-9]/u.test(key)) return Promise.resolve(new Map())
    if (id===prefix && pending) return pending
    close()
    prefix=id
    controller=new AbortController()
    const requested=controller
    pending=load('search/'+id, controller.signal).then(({keys,entries}) => {
      const results = entries.map(decodeAddress)
      const matches=new Map()
      for(const [key,i] of keys) matches.set(key,results[i])
      return matches
    }).catch(error=>{
      if (controller===requested) prefix = pending = controller = undefined
      if (!requested.signal.aborted && error.status !== 404) throw error
      return new Map()
    })
    return pending
  }
  return {lookup,close}
}

export function decodeAddress([name,hy,id,details,z,yaw,pitch]) {
  if (typeof details !== 'number') return {name,hy,id,destination:details}
  const destination = {name,hy,id,x:details,z}
  if (yaw !== undefined) destination.walk = [{x:details,z,yaw,pitch,visit:true}]
  return {name,hy,id,destination}
}

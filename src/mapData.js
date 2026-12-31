import { missing, steady } from './steady.js'

// The streets on the site have their version in the name of the folder. A page that is
// open during a release gets no answer, instead of new streets for an old list of them.
export const mapFile = path => window.bundleFiles?.[path] ||
  './' + path.replace('map/city/', window.cityFolder || 'map/city/')

export function mapData(name, signal, bytes=false, extension='json') {
  const path = 'map/'+name+'.'+extension
  return steady(async () => {
    const response = await fetch(mapFile(path), {signal})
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
    if (!id || !/^[a-zա-ֆа-яё0-9]/u.test(key)) return Promise.resolve(new Map())
    const bundle = globalThis.window?.bundleFiles
    if (bundle && !Object.hasOwn(bundle, 'map/search/' + id + '.json')) {
      close()
      return Promise.resolve(new Map())
    }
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

// Normalisation removes "Street" and punctuation. An exact numbered street
// beats a house on another road unless their displayed labels coincide.
export function addressMatch(matches, key, street) {
  const entry = matches.get(key)
  if (!entry || !street) return entry
  const clean = label => label.toLowerCase().replace(/[’']/g, '').trim()
  if ([entry.name, entry.hy].some(label => label && clean(label) === clean(street))) return entry
}

export function decodeAddress([name,hy,id,details,z,yaw,pitch]) {
  if (typeof details !== 'number') return {name,hy,id,destination:details}
  const destination = {name,hy,id,x:details,z}
  if (yaw !== undefined) destination.walk = [{x:details,z,yaw,pitch,visit:true}]
  return {name,hy,id,destination}
}

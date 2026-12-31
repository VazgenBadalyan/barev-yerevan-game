// Each trip keeps a coordinate and a callback. A late completion, including
// a retry after a different choice, never moves the player.
// sights: what stands beside the place and comes later than its streets, see nearCode.js.
export function districtTravel({view,ready,load,cancel,here,reset,restore,failed,sights={ready:()=>true,async bring(){},async prepare(){}}}) {
  let job,applying=false
  function apply(fn) {
    applying=true
    try { fn() } finally { applying=false }
  }
  async function start(trip) {
    cancel()
    job=trip
    reset()
    view.show(trip.name)
    try {
      const [loaded]=await Promise.all([load(trip.point,amount=>{
        if(job===trip)view.progress(amount)
      }),sights.bring(trip.point)])
      if(job!==trip || !loaded)return
      await sights.prepare(trip.point)
      if(job!==trip)return
      if(!ready(trip.point,25)) throw Error('Destination unavailable')
      apply(trip.arrive)
      job=null
      view.hide()
    } catch(error) {
      if(job!==trip)return
      view.fail(error,()=>{ if(job===trip)start({...trip}) },back)
      // After a release these streets are gone from the site, and no Retry brings them.
      failed?.(()=>job===trip,error)
    }
  }
  function back() {
    if(!job)return
    const {origin,blocked}=job
    job=null
    cancel()
    // The apartment is a separate scene above a point on the Avan map.
    if(origin.scene === 'apartment' || ready(origin,25)){
      if(blocked)apply(()=>restore(origin))
      view.hide()
    } else start({point:origin,origin,blocked,name:origin.place||'Return',arrive:()=>restore(origin)})
  }
  return {
    get busy(){return !!job},
    get origin(){return job?.origin},
    back,
    request(point,name,arrive) {
      if(applying || (!job && ready(point,470) && sights.ready(point)))return false
      const origin=job?.origin??here()
      start({point:{x:point.x,z:point.z},name,arrive,origin,blocked:job?.blocked})
      return true
    },
    barrier(point,lastSafe) {
      if(job || ready(point,35))return
      start({point:{x:point.x,z:point.z},name:'Road ahead',origin:lastSafe??here(),blocked:true,arrive:()=>{}})
    },
  }
}

export function travelView() {
  const panel=document.createElement('section')
  panel.id='districtTravel'
  panel.hidden=true
  panel.setAttribute('role','status')
  panel.setAttribute('aria-live','polite')
  panel.innerHTML=`<div><small>ԵՐԵՎԱՆ</small><strong></strong>
    <progress max="100"></progress><span></span>
    <nav hidden><button type="button">Retry</button><button type="button">Return</button></nav></div>`
  const title=panel.querySelector('strong'),line=panel.querySelector('span')
  const bar=panel.querySelector('progress'),nav=panel.querySelector('nav')
  const [retry,back]=nav.children
  document.body.append(panel)
  return {
    show(name) {
      title.textContent=name
      line.textContent='Loading streets…'
      bar.value=1
      nav.hidden=true
      panel.hidden=false
    },
    progress(amount) {
      bar.value=Math.max(bar.value,Math.round(amount*100))
      line.textContent=(amount<.7?'Loading streets':'Preparing the road')+' · '+bar.value+'%'
    },
    fail(error,again,undo) {
      line.textContent=navigator.onLine?'Could not open this area.':'You’re offline. Reconnect to try again.'
      retry.onclick=again
      back.onclick=undo
      nav.hidden=false
      retry.focus({preventScroll:true})
    },
    hide() {
      panel.hidden=true
      retry.onclick=back.onclick=null
    },
  }
}

// Playwright CLI run-code entry. A fresh context per sample keeps caches, visited
// places and graphics settings independent. Includes the home's cold boot.
export async function measureCity(page, options, sizeOf = textureStorage) {
  const { url, phone, course, speed = 34, jumps = 0, shot, preset = 'Sharp' } = options
  const viewport = phone ? { width: 915, height: 412 } : { width: 1280, height: 720 }
  const browser = page.context().browser()
  const context = await browser.newContext({
    viewport, screen: viewport, deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone,
  })
  const errors = []
  try {
    const game = await context.newPage()
    const problem = msg => {
      if (errors.length < 20 && !errors.includes(msg)) errors.push(msg)
    }
    game.on('pageerror', e => problem((e.stack ?? e.message).slice(0,600)))
    game.on('console', msg => {
      if (/Far ground page|Far city sector/.test(msg.text())) problem(msg.text().slice(0,240))
      if (msg.type() === 'error' && /Living street|THREE.WebGLProgram/.test(msg.text())) problem(msg.text().slice(0,500))
    })
    game.on('response', r => {
      if (r.status() >= 400) errors.push([r.status(), new URL(r.url()).pathname])
    })
    await game.addInitScript({content:'window.cityTextureStorage=('+sizeOf.toString()+')'})
    await game.addInitScript(mode => {
      performance.setResourceTimingBufferSize(10000)
      localStorage.setItem('yerevan.graphics',mode)
      window.lost = false
      document.addEventListener('webglcontextlost', () => { window.lost = true }, true)
    }, preset)
    if (course) {
      // Drive the recorded centreline at a fixed pace. Only the dev test surface
      // gets this hook, including on an unmodified historical checkout.
      await game.route('**/src/game.js*', async route => {
        const response = await route.fetch()
        const original = await response.text()
        const edited = original.replace(/window\.test\s*=\s*\{/, match => match + `
          tracePose(x,z,angle,speed){
            car.pos.set(x,streetFloor(x,z) + .008,z)
            car.group.rotation.set(0,Math.PI-angle,0,'YXZ')
            alignToRoad(car)
            rideYaw=yaw=angle
            hSpeed.set(Math.sin(angle)*speed,0,-Math.cos(angle)*speed)
            carSpeed=speed
          },`)
        await route.fulfill({ response, body: edited })
      })
    }
    if (options.transfer) await game.addInitScript(() => {
      const observer = new MutationObserver(() => {
        if (!document.getElementById('loading')?.hidden) return
        window.controlTime = performance.now()
        observer.disconnect()
      })
      observer.observe(document, {subtree:true, attributes:true, attributeFilter:['hidden']})
    })
    await game.goto(url, {waitUntil:'domcontentloaded', timeout:60000})
    await game.waitForFunction(() => document.querySelector('#loading')?.hidden && document.querySelector('#game')?.width > 300, undefined, {timeout:90000})
    const record = async (retention=false) => game.evaluate(retention => {
      const now = performance.now(), t = window.test, gl = document.querySelector('#game').getContext('webgl2')
      const resources = performance.getEntriesByType('resource')
      const maps = resources.filter(r => new URL(r.name).pathname.startsWith('/map/'))
      const sum = list => list.reduce((s,r) => s + r.transferSize,0)
      let objects = 0, visible = 0
      const scene = t?.player.group.parent
      // Scene-owned storage estimate, separate from browser RSS. Count an
      // interleaved/instanced array or shared texture source only once.
      let geometry=0,textures=0,farGround=0,deferred=0
      const seen=new Set()
      function attribute(a) {
        const array=a?.array??a?.data?.array
        if(!array || seen.has(array.buffer))return
        seen.add(array.buffer)
        geometry+=array.buffer.byteLength
      }
      function texture(t) {
        if(!t?.isTexture||seen.has(t.source))return
        seen.add(t.source)
        const bytes=window.cityTextureStorage(t)
        if (bytes==null) deferred++
        else textures+=bytes
      }
      scene?.traverse(o=>{
        objects++
        if(o.geometry && !seen.has(o.geometry)){
          seen.add(o.geometry)
          attribute(o.geometry.index)
          Object.values(o.geometry.attributes ?? {}).forEach(attribute)
        }
        attribute(o.instanceMatrix)
        attribute(o.instanceColor)
        for(const m of [o.material??[]].flat())if(m && !seen.has(m)){
          seen.add(m)
          Object.values(m).forEach(texture)
          for(const u of Object.values(m.uniforms??{})) texture(u?.value)
          // onBeforeCompile adds samplers to the compiled program, not the
          // material. Count the old full ground and the new pages alike.
          const props=t.renderer.properties
          if(m.name==='Far ground' && props.has(m)) {
            const uniforms=props.get(m).uniforms
            const before=textures
            texture(uniforms?.cityPlan?.value)
            texture(uniforms?.cityOverview?.value)
            farGround+=textures-before
          }
        }
      })
      // Retention samples keep counts only. Holding references here would
      // prevent disposal, and repeating every request at every stop would
      // make the trace grow quadratically on a long round-trip test.
      const types={},roots={}
      if(retention && scene)for(const child of scene.children) {
        let count=0
        child.traverse(item=>{
          count++
          const type=item.isInstancedMesh?'Instance':item.type
          types[type]=(types[type]||0)+1
        })
        if(count>10) {
          const {x,y,z}=child.position
          const key=[child.type,child.name,x.toFixed(),y.toFixed(),z.toFixed()].join('/')
          roots[key]=(roots[key]||0)+count
        }
      }
      scene?.traverseVisible(() => visible++)
      return {
        time: Date.now(), ms: Math.round(now), lost: window.lost || gl.isContextLost(), objects,visible,
        bytes: sum(resources)+sum(performance.getEntriesByType('navigation')), mapBytes:sum(maps),
        ...(retention ? {types,roots,mapRequests:maps.length} : {
          mapSizes:maps.map(r=>[r.transferSize,r.encodedBodySize,r.decodedBodySize]),
          maps:maps.map(r=>new URL(r.name).pathname),
        }),
        position:t?.state().position,
        blocks:t?.streets?.blocks?.length, roads:t?.streets?.edges?.length,
        squares:t?.streets?.activeSquares,
        stream:t?.streamStats?.(),gpuBytes:t&&{geometry,textures:Math.round(textures),deferred,farGround:Math.round(farGround)},
        draw:t&&{...t.renderer.info.render},gpu:t && {...t.renderer.info.memory}, programs:t?.renderer.info.programs.length,
        heap:performance.memory?.usedJSHeapSize, width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,
      }
    },retention)
    const start = await record()
    const wait = n => game.evaluate(async n => {
      while (n-- > 0) await new Promise(requestAnimationFrame)
    }, n)
    if (options.transfer) await game.waitForTimeout(4500)
    else await wait(phone ? 60 : 120)
    const settled = await record()
    // Include requests started before control even when they finished later.
    // The extra observation window counts scenery separately from first use.
    if (options.transfer) settled.download = await game.evaluate(() => {
      const time = window.controlTime
      if (!time) throw Error('Missing time to control')
      const resources = performance.getEntriesByType('resource')
      const map = resources.filter(r => new URL(r.name).pathname.startsWith('/map/'))
      const total = entries => entries.reduce((n, r) => n + r.encodedBodySize, 0)
      return {
        control: Math.round(time), observed: Math.round(performance.now()),
        js: total(resources.filter(r => r.startTime < time && new URL(r.name).pathname.endsWith('.js'))),
        initial: total(map.filter(r => r.startTime < time)), full: total(map),
        ground: total(map.filter(r => r.name.includes('/city/ground'))),
        views: total(map.filter(r => r.name.includes('/city/view'))),
        times: map.map(r => [Math.round(r.startTime),Math.round(r.responseEnd)]),
      }
    })
    if (shot) await game.screenshot({path:shot})
    const trips = []
    if (course) {
      for (const {name, points, building} of course) {
        const frames = await game.evaluate(async ({points,speed,building})=>{
          const t=window.test
          if (!t.tracePose) throw Error('Missing development replay hook')
          const first=t.streets.nearest(...points[0])
          if(t.travelTo)await t.travelTo(first)
          await t.centreTravel(first)
          const next=()=>new Promise(requestAnimationFrame)
          for(let i=0;i<35;i++) await next()
          // Verify that the square under review has arrived before timing.
          const target=building && t.streets.blocks.find(b=>b.id===building)
          if(building && !target)throw Error('Missing building on approach '+building)
          const address=target && {id:target.id, height:target.h, levels:target.profile.floors,
            towers:target.upperWing?.towers?.map(q=>[q.name,q.levels])}
          // A frame uses several passes. With autoReset on, the display
          // reports only the last full-screen quad (one call, two triangles).
          const info=t.renderer.info
          const reset=info.autoReset
          const intervals=[], calls=[], triangles=[]
          const coverage=[]
          let version,blocked=0
          const inspect=()=>{
            const stats=t.streamStats?.()
            if(!stats)return
            if(stats.failed)throw Error(stats.failed)
            if(stats.swaps!==version){
              version=stats.swaps
              coverage.push({frame:intervals.length,blocks:t.streets.blocks.length,...stats})
            }
          }
          inspect()
          const start=await next()
          let last=start,dist=0
          info.autoReset=false
          try {
            for(let i=1;i<points.length;i++) {
              const [x,z]=points[i-1], dx=points[i][0]-x,dz=points[i][1]-z
              const length=Math.hypot(dx,dz)
              while((last-start)*speed/1000 < dist+length){
                const u=((last-start)*speed/1000-dist)/length
                info.reset()
                t.tracePose(x+u*dx,z+u*dz,Math.atan2(dx,-dz),speed)
                const now=await next()
                calls.push(info.render.calls)
                triangles.push(info.render.triangles)
                if(t.readyAt && !t.readyAt({x:x+u*dx,z:z+u*dz}))blocked++
                if(intervals.length%15===0)inspect()
                intervals.push(+(now-last).toFixed(2))
                last=now
              }
              dist+=length
            }
          } finally {
            info.autoReset=reset
          }
          const middle=a=>a.sort((x,y)=>x-y)[a.length>>1]
          const draw={calls:middle(calls),triangles:middle(triangles)}
          const sorted=intervals.slice().sort((a,b)=>a-b)
          inspect()
          return {address,coverage,blocked,draw,metres:dist,frames:intervals.length,p95:sorted[Math.ceil(sorted.length*.95)-1],
            worst:sorted.at(-1),stalls:intervals.filter(x=>x>100).length,intervals}
        },{points,speed,building})
        trips.push({name,...frames,end:await record()})
      }
    }
    const travel = []
    for(let i=0;i<jumps;i++){
      for(const key of ['h','g']){
        await game.keyboard.press(key)
        await game.waitForFunction(k=>{
          const t=window.test
          if(!t)return true
          const z=t.state().position[2]
          return !t.travel?.busy && !t.streamStats?.().loading && (k==='h'?z<50:z>3500)
        },key,{timeout:25000})
        await wait(phone ? 75 : 150)
        // A separate diagnostic, never part of the normal timing run.
        // Compare live objects across collections after warming both ends.
        if(options.collect) {
          await game.requestGC()
          await wait(2)
        }
        travel.push({key,...await record(options.collect || jumps>20)})
      }
    }
    return {url, phone, preset, browser:browser.version(), start, settled, trips, travel, errors}
  } finally {
    await context.close()
  }
}

// Reading Texture.image can paint a sign and keep its canvas alive. Inspect
// plain sources only. Report deferred sources separately, even after upload.
// This function is also serialized into the browser by run-city-bench.
export function textureStorage(texture) {
  if (texture.mipmaps?.[0]?.data)
    return texture.mipmaps.reduce((sum,level)=>sum+level.data.byteLength,0)
  const source=texture.source
  if (!source) return null
  const property=Object.getOwnPropertyDescriptor(source,'data')
  if (!property || !Object.hasOwn(property,'value')) return null
  let bytes=0
  for (const image of [property.value].flat()) {
    if (!image?.width || !image?.height) continue
    bytes+=image.width*image.height*(image.depth||1)*4*(texture.generateMipmaps?4/3:1)
  }
  return bytes
}

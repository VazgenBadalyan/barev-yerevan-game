// Run with the same named Playwright CLI and local server as run-city-bench.
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

async function inspect(page,{url, folder, phone}) {
  const viewport = phone ? {width:915,height:412} : {width:1280,height:720}
  const context=await page.context().browser().newContext({viewport, screen:viewport, deviceScaleFactor:phone?2:1, isMobile:phone, hasTouch:phone})
  const pageToTest=await context.newPage()
  const kind=phone?'phone':'desktop'
  const shot=name=>folder+'/'+kind+'-'+name+'.png'
  const errors=[],requests=[],results=[]
  pageToTest.on('pageerror',e=>errors.push(e.message.slice(0,165)))
  let hold=false,fail=false
  await pageToTest.route('**/map/city/*',async route=>{
    const name=new URL(route.request().url()).pathname
    if (!name.endsWith('.json') && !/^\/map\/city\/-?\d+_.*\.bin$/.test(name)) return route.continue().catch(()=>{})
    requests.push(name)
    if(fail && /-?\d+_/.test(name))return route.fulfill({status:404,body:'missing'})
    if(hold)await new Promise(r=>setTimeout(r,80))
    return route.continue().catch(()=>{})
  })
  const ready=()=>pageToTest.waitForFunction(()=>document.querySelector('#loading')?.hidden&&window.test&&!window.test.travel.busy,null,{timeout:22000})
  const snapshot=async name=>{
    const row=await pageToTest.evaluate(()=>{
      const t=window.test
      const view=document.getElementById('districtTravel')
      return {p:t.state().position.map(v=>+v.toFixed(2)),busy:t.travel.busy,name:view.querySelector('strong').textContent,text:view.querySelector('span').textContent,swaps:t.streamStats().swaps,active:t.streamStats().active.length,lost:t.renderer.getContext().isContextLost(),failed:t.streamStats().failed}
    })
    results.push({step:name,...row,requests:requests.length})
  }
  const key=k=>pageToTest.keyboard.press(k)
  const reach=async north=>pageToTest.waitForFunction(n=>{const t=window.test,v=t.state().position;return !t.travel.busy&&(n?v[2]<50:v[2]>3500)},north,{timeout:17000})
  try{
    await pageToTest.goto(url,{waitUntil:'domcontentloaded'})
    await ready()
    await snapshot('square')
    fail=true
    await key('h')
    await pageToTest.waitForSelector('#districtTravel nav:not([hidden])',{timeout:5700})
    await pageToTest.waitForTimeout(620)
    await snapshot('failure')
    await pageToTest.screenshot({path:shot('failure')})
    await pageToTest.locator('#districtTravel button').last().click()
    await reach(false)
    await snapshot('return')
    fail=false
    await context.setOffline(true)
    await key('h')
    await pageToTest.waitForSelector('#districtTravel nav:not([hidden])',{timeout:19500})
    await snapshot('offline')
    await context.setOffline(false)
    hold=true
    await pageToTest.locator('#districtTravel button').first().click()
    await pageToTest.waitForTimeout(130)
    await snapshot('loading')
    await pageToTest.screenshot({path:shot('loading')})
    await reach(true)
    await snapshot('adonts')
    await key('g')
    await pageToTest.waitForTimeout(120)
    await key('h')
    await pageToTest.waitForTimeout(1600)
    await reach(true)
    await snapshot('rapid')
    await pageToTest.evaluate(()=>window.test.home.arrive())
    await pageToTest.waitForTimeout(100)
    await pageToTest.evaluate(()=>window.test.home.resetVisit())
    await snapshot('apartment-ready')
    hold=false
    await key('g')
    await reach(false)
    await snapshot('square-again')
    await pageToTest.evaluate(()=>window.test.centreTravel({x:-6941,z:807,name:'Komitas',visit:true,yaw:0,pitch:.1}))
    await ready()
    await snapshot('komitas')
    await pageToTest.evaluate(()=>sessionStorage.setItem('yerevan.spot',JSON.stringify({x:-5293.41,z:-20.46,yaw:0,pitch:.1,kept:Date.now(),from:'aragats'})))
    requests.length=0
    await pageToTest.reload({waitUntil:'domcontentloaded'})
    await ready()
    await snapshot('saved-return')
    if(requests.includes('/map/city/centre.json')) errors.push('Early centre load on saved northern arrival')
    await pageToTest.evaluate(()=>window.test.visitAragats())
    await pageToTest.waitForFunction(()=>window.test.aragats.visit?.state?.phase==='here',null,{timeout:45000})
    await pageToTest.screenshot({path:shot('aragats')})
    await pageToTest.evaluate(()=>{window.test.aragats.leave()})
    await pageToTest.waitForFunction(()=>window.test && !window.test.aragats.active && document.querySelector('#loading')?.hidden,null,{timeout:30000})
    await reach(false)
    await snapshot('mountain-return')
    // From the north, entering Kentron at Abovyan 8 leaves Shahumyan
    // fountains deferred. Samples for their reflections must wait too.
    await pageToTest.goto(new URL('?start=komitas',url).href,{waitUntil:'domcontentloaded'})
    await ready()
    await pageToTest.evaluate(()=>window.test.centreTravel({x:-5997.863,z:3497.862,name:'Abovyan 8',visit:true,yaw:2.313,pitch:.16}))
    await ready()
    await snapshot('first-abovyan')
    await key('g')
    await reach(false)
    await pageToTest.waitForTimeout(600)
    await snapshot('first-fountains')
    return {results,errors:errors.slice(0,3),centre:requests.includes('/map/city/centre.json')}
  }catch(e){
    await pageToTest.screenshot({path:shot('problem')})
    await snapshot('exception').catch(()=>{})
    return {problem:e.message.slice(0,195),errors:errors.slice(0,4),results}
  } finally { await context.close() }
}
const [base,out]=process.argv.slice(2)
const folder=resolve(out)
mkdirSync(folder,{recursive:true})
for (const phone of [false,true]) {
  const opts={url:new URL('?start=square',base).href,folder,phone}
  const name=folder+'/travel-run.js'
  writeFileSync(name,'async page => ('+inspect.toString()+')(page,'+JSON.stringify(opts)+')')
  const result=execFileSync(process.env.PWCLI,['run-code','--filename='+name],{encoding:'utf8'})
  const line=result.split('### Result')[1]?.trim().split('\n')[0]
  if (!line) throw Error(result.slice(0,340))
  const report=JSON.parse(line)
  writeFileSync(folder+'/travel-'+(phone?'phone':'desktop')+'.json',JSON.stringify(report,null,2))
  console.log(phone?'touch':'desktop',report.problem,report.errors,report.results.map(r=>[r.step,r.p[2]]))
  const r=Object.fromEntries(report.results.map(q=>[q.step,q]))
  if(report.problem || report.errors.length || report.results.some(row=>row.lost)
    || !r.failure.busy || !r.offline.busy || r.offline.p[2]!==r.square.p[2] || !r.loading.busy || r.loading.p[2]!==r.square.p[2]
    || r['return'].p[2]!==r.square.p[2] || r.rapid.p[2]!==r.adonts.p[2]
    || r.komitas.p[2]!==807 || Math.abs(r['saved-return'].p[2]+20.46)>.1
    || r['mountain-return'].p[2]<3500 || Math.abs(r['first-abovyan'].p[2]-3497.862)>.1
    || r['first-fountains'].p[2]<3500)process.exitCode=1
}

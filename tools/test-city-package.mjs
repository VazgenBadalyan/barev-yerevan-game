// Run against the local production package and a local HTTP server holding
// the single HTML file. Use the configured Playwright CLI session.
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

async function inspect(page,{base,folder,phone,offline}) {
  const viewport = phone ? {width:915,height:412} : {width:1280,height:720}
  const browser=page.context().browser()
  const context=await browser.newContext({viewport,screen:viewport,deviceScaleFactor:phone?2:1,isMobile:phone,hasTouch:phone})
  const game=await context.newPage()
  const errors=[],steps=[],maps=[]
  const prefix=(offline?'file-':'site-')+(phone?'touch':'desktop')
  const screenshot=name=>game.screenshot({path:folder+'/'+prefix+'-'+name+'.png'})
  const report = text => { if (!errors.includes(text)) errors.push(text) }
  game.on('pageerror',e=>report((e.stack || e.message).slice(0,440)))
  game.on('console',e=>{ if (e.type()==='error' && e.text().includes('Living street')) report(e.text().slice(0,250)) })
  game.on('request',r=>{
    const path=new URL(r.url()).pathname
    if(path.startsWith('/map/'))maps.push(path)
  })
  game.on('response',r=>{ if(r.status()>=400)errors.push([r.status(),new URL(r.url()).pathname]) })
  const wait=async fn=>game.waitForFunction(fn,undefined,{timeout:30000})
  const record=async label=>{
    await game.waitForTimeout(700)
    const row=await game.evaluate(()=>{
      const gl=document.querySelector('#game')?.getContext('webgl2')
      return {lost:!gl || gl.isContextLost(),where:document.querySelector('#place')?.textContent,
        zone:document.querySelector('#area')?.textContent,ready:document.querySelector('#loading')?.hidden,
        busy:document.querySelector('#districtTravel')?.hidden===false,
        story:document.querySelector('#objective')?.textContent?.slice(0,80)}
    })
    steps.push({label,...row,requests:maps.length})
    await screenshot(label)
  }
  try {
    await game.goto(new URL('?start=adonts',base).href,{waitUntil:'domcontentloaded',timeout:60000})
    await wait(()=>document.querySelector('#loading')?.hidden)
    if(offline)await context.setOffline(true)
    await record('adonts')
    if (maps.some(p=>p.endsWith('/centre.json') || p.endsWith('/kentron.json') || p.includes('-d13404218')))errors.push('Wrong district on start')
    await game.keyboard.press('m')
    await game.locator('#districts').click({timeout:7000})
    await wait(()=>document.querySelector('#districts')?.getAttribute('aria-pressed')==='true')
    await game.locator('#story').click({timeout:7000})
    await game.locator('[data-act="home"]').click({timeout:7000})
    await wait(()=>document.querySelector('#hud')?.classList.contains('interior') && document.querySelector('#place')?.textContent==='Living room')
    await record('home')
    await game.keyboard.press('g')
    await wait(()=>/Singing Fountains|Republic Square/i.test(document.querySelector('#place')?.textContent))
    await record('square')
    await game.keyboard.press('h')
    await wait(()=>/Adonts/i.test(document.querySelector('#place')?.textContent))
    await record('back')
    if(offline && maps.length)errors.push('The single HTML requested external map files')
  } catch(e) {
    errors.push(e.message.slice(0,170))
    await record('problem').catch(()=>{})
  } finally {await context.close()}
  return {errors,steps,maps}
}

const [site,file,output]=process.argv.slice(2)
const folder=resolve(output)
mkdirSync(folder,{recursive:true})
for(const offline of [false,true])for(const phone of [false,true]){
  const opts={base:offline?file:site,folder,phone,offline}
  const run=folder+'/inspect.js'
  writeFileSync(run,'async page => ('+inspect.toString()+')(page,'+JSON.stringify(opts)+')')
  const result=execFileSync(process.env.PWCLI,['run-code','--filename='+run],{encoding:'utf8'})
  const line=result.split('### Result')[1]?.trim().split('\n')[0]
  if(!line)throw Error(result.slice(0,320))
  const data=JSON.parse(line)
  const prefix=(offline?'file-':'site-')+(phone?'touch':'desktop')
  writeFileSync(folder+'/'+prefix+'.json',JSON.stringify(data,null,2))
  console.log(prefix,data.errors,data.steps.map(s=>s.where))
  if(data.errors.length || data.steps.some(s=>s.lost||!s.ready||s.busy))process.exitCode=1
}

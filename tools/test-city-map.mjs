// Run with the same named Playwright CLI and local server as run-city-bench.
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

async function inspect(page,{url, folder, phone}) {
  const viewport = phone ? {width:915,height:412} : {width:1280,height:720}
  const context=await page.context().browser().newContext({viewport, screen:viewport, deviceScaleFactor:phone?2:1, isMobile:phone, hasTouch:phone})
  const game=await context.newPage()
  const errors=[], files=[]
  game.on('pageerror',error=>errors.push(error.message.slice(0,200)))
  game.on('request',r=>{
    const name=new URL(r.url()).pathname
    if (name.startsWith('/map/')) files.push(name)
  })
  game.on('response',r=>{
    if (r.status()>=400) errors.push([r.status(),new URL(r.url()).pathname])
  })
  try {
    await game.goto(url,{waitUntil:'domcontentloaded'})
    const wait = (fn,timeout=10000)=>game.waitForFunction(fn,undefined,{timeout})
    await wait(()=>document.querySelector('#loading')?.hidden,90000)
    await game.waitForTimeout(1100)
    const measure = () => game.evaluate(()=>{
      const t=window.test
      if (!t) return
      let objects=0
      t.player.group.parent.traverse(()=>objects++)
      return {objects,geometries:t.renderer.info.memory.geometries,squares:t.streets.activeSquares}
    })
    await game.keyboard.press('m')
    await game.locator('#districts').waitFor({state:'visible',timeout:7000})
    const before = await measure(), offset=files.length
    // Follow the rendered label even if it moved to avoid a marker. A touch
    // click must finish on the canvas before the action row scrolls into view.
    await game.evaluate(()=>{
      const canvas=document.querySelector('#atlas'), c=canvas.getContext('2d')
      const text=c.fillText
      c.fillText=function(word,x,y,...rest){
        if (word==='Shengavit') {
          const p=c.getTransform().transformPoint({x,y})
          window.labelPosition=[p.x/canvas.width,p.y/canvas.height]
        }
        return text.call(this,word,x,y,...rest)
      }
    })
    await game.locator('#districts').click()
    await wait(()=>document.querySelector('#districts')?.getAttribute('aria-pressed')==='true')
    const kind=phone?'phone':'desktop'
    await game.screenshot({path:folder+'/map-'+kind+'.png'})
    const stops=game.locator('.stops button')
    if (await stops.count()!==12) errors.push('Missing district choices')
    const [x,y]=await game.evaluate(()=>{
      const box=document.querySelector('#atlas').getBoundingClientRect()
      const [u,v]=window.labelPosition
      return [box.x+u*box.width,box.y+v*box.height]
    })
    if (phone) await game.touchscreen.tap(x,y)
    else await game.mouse.click(x,y)
    const selected=await game.locator('.stops button[aria-pressed=true]').allTextContents()
    if (selected.length!==1 || selected[0]!=='Shengavit') errors.push('Wrong district after tap: '+selected)
    await game.locator('#districts').click()
    const box=await game.locator('#atlas').boundingBox()
    await game.mouse.move(box.x+box.width/2,box.y+box.height/2)
    await game.mouse.down()
    await game.mouse.move(box.x+box.width*.65,box.y+box.height*.6,{steps:5})
    await game.mouse.up()
    await game.locator('#more').click()
    const after=await measure()
    const overview=files.slice(offset)
    await game.locator('#street').fill('Abovyan Street 18')
    await wait(()=>[...document.querySelectorAll('#roads [role=option]')].some(row=>/\b18\b/.test(row.dataset.name)))
    const first = await game.locator('#roads [role=option]').first().getAttribute('data-name')
    if (!/\b18\b/.test(first)) errors.push('Wrong first address '+first)
    if (phone) await game.locator('#roads [role=option]').first().tap()
    else {
      await game.keyboard.press('ArrowDown')
      await game.keyboard.press('Enter')
    }
    await wait(()=>document.getElementById('street').getAttribute('aria-expanded')==='false')
    await wait(()=>document.querySelector('#detail')?.textContent.includes('18'))
    const detail=await game.locator('#detail').innerText()
    await game.screenshot({path:folder+'/address-'+kind+'.png'})
    return {before,after,overview,search:files.slice(offset+overview.length),detail,errors}
  } catch(error) {
    await game.screenshot({path:folder+'/failure.png'})
    return {errors:[...errors,error.message.slice(0,320)],files:files.slice(-8)}
  } finally {
    await context.close()
  }
}

const [base,out]=process.argv.slice(2)
const folder=resolve(out)
mkdirSync(folder,{recursive:true})
for (const phone of [false,true]) {
  const opts={url:new URL('?start=square',base).href,folder,phone}
  const name=folder+'/map-run.js'
  writeFileSync(name,'async page => ('+inspect.toString()+')(page,'+JSON.stringify(opts)+')')
  const result=execFileSync(process.env.PWCLI,['run-code','--filename='+name],{encoding:'utf8'})
  const line=result.split('### Result')[1]?.trim().split('\n')[0]
  if (!line) throw Error(result.slice(0,340))
  const report=JSON.parse(line)
  writeFileSync(folder+'/map-'+(phone?'phone':'desktop')+'.json',JSON.stringify(report,null,2))
  console.log(report)
  if(report.errors.length || report.overview.some(p=>p!=='/map/districts.json') ||
      report.search.some(p=>!p.startsWith('/map/search/')) ||
      JSON.stringify(report.before)!==JSON.stringify(report.after)) process.exitCode=1
}

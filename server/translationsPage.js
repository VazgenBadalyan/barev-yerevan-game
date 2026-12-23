// Every line of the game in one more language, beside the English, to read and correct.
import { style } from './approvePage.js'

const extra = `main{max-width:1000px}
h1{margin-bottom:6px}
#how{max-width:640px;margin:0 0 18px;color:#c3cfd9}
nav{position:sticky;top:0;z-index:2;flex-wrap:wrap;margin:0 -16px 20px;padding:10px 16px;background:#101c2a}
nav button{flex:none;min-height:38px;padding:6px 13px;border-radius:19px;font-size:13px}
nav button.read::before{content:'✓ ';color:#7fdc9a}
section h2{margin:0 0 10px;font-size:21px}
.line{display:grid;grid-template-columns:1fr 1.15fr;gap:6px 18px;padding:12px 0;border-top:1px solid #ffffff1c}
.line p{margin:0;padding-top:9px;color:#c3cfd9;font-size:15px;line-height:1.45;overflow-wrap:anywhere}
.line textarea{width:100%;padding:8px 12px;border:1px solid #ffffff30;border-radius:9px;background:#ffffff0f;color:#fff;font:500 16px/1.45 Inter,system-ui,sans-serif;resize:none;field-sizing:content;overflow:hidden}
.line textarea:focus{outline:2px solid #ffcf50;outline-offset:1px}
.line small{grid-column:2;color:#ffb4a4}
.line small.saved{color:#7fdc9a}
.line small:empty{display:none}
.end{display:flex;justify-content:flex-end;margin:18px 0 60px}
#ready{margin:20px 0 0;padding:20px;border-radius:14px;background:#1b2b3d}
#ready p{margin:0 0 14px;color:#c3cfd9}
@media(max-width:640px){.line{grid-template-columns:1fr}.line p{padding:0}.line small{grid-column:1}}`

const script = `const el=(id)=>document.getElementById(id),base=location.pathname.replace(/\\/$/,'')
let words,at=Number(location.hash.slice(1))||0
async function save(change){
  const r=await fetch(base,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(change)}).catch(()=>null)
  const answer=await r?.json().catch(()=>({}))
  if(!r?.ok)throw new Error(answer?.error||'Not saved. Is the game’s local server still running?')
}
function tabs(){
  el('parts').replaceChildren(...words.parts.map((part,i)=>{
    const b=document.createElement('button')
    b.textContent=part.name
    b.className=part.read?'read':''
    b.setAttribute('aria-pressed',i===at)
    b.onclick=()=>open(i)
    return b
  }))
  const left=words.parts.filter((q)=>!q.read).length
  el('state').textContent=words.ready?'LANGUAGE is in the game.':left?left+' of '+words.parts.length+' parts left to read. You can also put it in now and correct it later.':'You read everything.'
  el('go').textContent=words.ready?'Take it out of the game':'Put it in the game'
  el('go').className=words.ready?'':'yes'
}
function line(en,to){
  const row=el('line').content.firstElementChild.cloneNode(true),field=row.querySelector('textarea'),said=row.querySelector('small'),part=at
  row.querySelector('p').textContent=en
  field.value=to
  field.setAttribute('aria-label',en)
  let timer,kept=to
  const keep=async()=>{
    clearTimeout(timer)
    const now=field.value
    if(now===kept)return
    try{await save({part,en,to:now});kept=words.parts[part].lines[en]=now;said.className='saved';said.textContent='Saved'}
    catch(e){said.className='';said.textContent=e.message}
  }
  field.oninput=()=>{said.textContent='';clearTimeout(timer);timer=setTimeout(keep,700)}
  field.onchange=keep
  field.onkeydown=(e)=>{if(e.key==='Enter'){e.preventDefault();row.nextElementSibling?.querySelector('textarea')?.focus()}}
  return row
}
function open(i){
  at=Math.min(i,words.parts.length-1)
  history.replaceState(null,'','#'+at)
  const part=words.parts[at]
  el('name').textContent=part.name
  el('lines').replaceChildren(...Object.entries(part.lines).map(([en,to])=>line(en,to)))
  el('done').textContent=part.read?'Not read yet':at===words.parts.length-1?'I read this part':'I read this part, next'
  el('done').className=part.read?'':'yes'
  tabs()
  scrollTo(0,0)
}
el('done').onclick=async()=>{
  const part=words.parts[at],read=!part.read
  try{await save({part:at,read})}catch(e){return alert(e.message)}
  part.read=read
  open(read&&at<words.parts.length-1?at+1:at)
}
el('go').onclick=async()=>{
  try{await save({ready:!words.ready})}catch(e){return alert(e.message)}
  words.ready=!words.ready
  tabs()
}
words=await fetch(base+'/list').then((r)=>r.json())
open(at)`

export const translationsPage = (name, lang) => {
  const language = name[0].toUpperCase() + name.slice(1)
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${language} · Barev, Yerevan!</title><link rel="icon" href="data:,"><style>${style}${extra}</style></head>
<body><main><h1>The game in ${language}</h1><p id="how">Change anything that sounds wrong. It saves by itself. { } is where the game puts a number or a name. <a style="color:#ffcf50" href="/play.html?lang=${lang}" target="_blank">See it in the game</a></p>
<nav id="parts" aria-label="Parts of the game"></nav>
<section><h2 id="name"></h2><div id="lines"></div><div class="end"><button id="done"></button></div></section>
<div id="ready"><p id="state" role="status"></p><button id="go"></button></div></main>
<template id="line"><div class="line"><p lang="en"></p><textarea lang="${lang}" rows="1" spellcheck="false"></textarea><small role="status"></small></div></template>
<script type="module">${script.replaceAll('LANGUAGE', language)}</script></body></html>`
}

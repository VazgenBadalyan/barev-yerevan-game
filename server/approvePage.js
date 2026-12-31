// The private page where new wishes get a yes or a no. Every word written by a
// visitor is added as plain text, and the page may only talk to its own server.
export const style = `:root{color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:#101c2a;color:#fff;font:400 16px/1.5 Inter,system-ui,sans-serif}
main{max-width:620px;margin:0 auto;padding:26px 16px 110px}
h1{margin:0 0 18px;font-size:26px;line-height:1.2}
nav{display:flex;gap:6px;margin:0 0 18px}
button{min-height:48px;padding:10px 16px;border:1px solid #ffffff3d;border-radius:11px;background:none;color:#fff;font:700 15px/1.2 Inter,system-ui,sans-serif;cursor:pointer}
nav button{flex:1;min-height:44px;padding:8px 6px;font-size:14px}
nav [aria-pressed=true]{background:#fff;border-color:#fff;color:#101c2a}
button:focus-visible,input:focus-visible{outline:3px solid #ffcf50;outline-offset:2px}
button:disabled{opacity:.5;cursor:default}
article{margin:0 0 12px;padding:18px;border-radius:14px;background:#1b2b3d}
blockquote{margin:0;font-size:20px;font-weight:700;line-height:1.35;overflow-wrap:anywhere}
article p{margin:8px 0 16px;font-size:14px;color:#c3cfd9;overflow-wrap:anywhere}
article [data-reports]{margin:0 0 10px;color:#ffb4a4;font-weight:700}
article [data-under]{margin:0 0 10px;padding-left:12px;border-left:3px solid #ffcf50}
article img.face{width:64px;height:64px;margin:12px 0 -4px;border-radius:50%;object-fit:cover}
article img{display:block;max-width:100%;max-height:60vh;margin:0 0 14px;border-radius:10px;background:#101c2a}
.choices{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.choices :only-child,.choices :has(+ .writer):first-child,.choices .writer{grid-column:1/-1}
.choices .writer{min-height:44px;border-style:dashed;color:#c3cfd9}
article [data-muted]{margin:0 0 10px;color:#ffcf50}
.yes{background:#ffcf50;border-color:#ffcf50;color:#101c2a}
#telegram{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 16px;margin:26px 0 0;padding-top:18px;border-top:1px solid #ffffff24;font-size:14px;color:#c3cfd9}
#telegram a{display:inline-flex;align-items:center;min-height:48px;padding:10px 16px;border-radius:11px;font:700 15px/1.2 Inter,system-ui,sans-serif;text-decoration:none}
a:focus-visible{outline:3px solid #ffcf50;outline-offset:2px}
#empty{padding:44px 10px;text-align:center;color:#c3cfd9}
#said{position:fixed;left:50%;bottom:18px;display:flex;align-items:center;gap:14px;width:max-content;max-width:calc(100% - 28px);padding:8px 8px 8px 18px;border-radius:14px;background:#fff;color:#101c2a;font-weight:650;transform:translateX(-50%);box-shadow:0 8px 30px #000a}
#said button{min-height:40px;border-color:#101c2a45;color:#101c2a}
#said:not(:has(button:not([hidden]))){padding-right:18px}
form label{display:block;margin:0 0 6px;font-weight:700}
input{width:100%;min-height:48px;margin:0 0 12px;padding:10px 14px;border:1px solid #ffffff45;border-radius:11px;background:#ffffff12;color:#fff;font:400 16px/1.4 Inter,system-ui,sans-serif}
[hidden]{display:none!important}`

const script = `const el=(id)=>document.getElementById(id),store='yerevan.approve'
const views={
  waiting:{empty:'Nothing is waiting. New messages and comments will show up here.',choices:[['No','refused'],['Yes','shown']]},
  shown:{empty:'Nothing is in the city yet.',choices:[['Take down','refused']]},
  refused:{empty:'You haven’t refused anything.',choices:[['Put it in the city','shown']]},
}
const done={shown:'It’s in the city.',refused:'Refused. Nobody else will see it.'}
let key='',view='waiting',timer
const keep=(value)=>{key=value;try{value?localStorage.setItem(store,value):localStorage.removeItem(store)}catch{}}
if(location.hash.length>1){keep(decodeURIComponent(location.hash.slice(1)));history.replaceState(null,'',location.pathname)}
else try{key=localStorage.getItem(store)||''}catch{}
const base=location.pathname.replace(/\\/$/,'')
async function ask(path,body){
  const r=await fetch(base+path,{method:body?'POST':'GET',headers:{authorization:'Bearer '+key,...(body&&{'content-type':'application/json'})},body:body&&JSON.stringify(body)})
  const q=await r.json().catch(()=>({}))
  if(!r.ok)throw Object.assign(new Error(q.error||'The server did not answer.'),{status:r.status})
  return q
}
function say(text,undo){
  clearTimeout(timer)
  el('text').textContent=text
  el('undo').hidden=!undo
  el('undo').onclick=undo
  el('said').hidden=false
  timer=setTimeout(()=>{el('said').hidden=true},undo?8000:5000)
}
function ago(made){
  const n=Math.max(0,Math.round((Date.now()-made)/60000))
  return n<1?'just now':n<60?n+' min ago':n<1440?Math.round(n/60)+' h ago':new Date(made).toLocaleDateString()
}
async function choose(id,from,to,undone){
  try{
    await ask('/'+id,{state:to})
    say(undone?'Undone.':done[to],undone?null:()=>choose(id,to,from,true))
  }catch(e){say(e.message)}
  await load()
}
// Refuses this message, everything that waits from the same writer, and what they send next.
async function mute(q){
  try{
    const {refused}=await ask('/'+q.id,{mute:true}),more=refused.filter(id=>id!==q.id).length
    say('Refused, and this writer is muted for 30 days.'+(more?' '+more+' more from them '+(more===1?'was':'were')+' refused too.':''),async()=>{
      try{
        await ask('/'+q.id,{mute:false})
        for(const id of refused)await ask('/'+id,{state:'waiting'})
        say('Undone.')
      }catch(e){say(e.message)}
      await load()
    })
  }catch(e){say(e.message)}
  await load()
}
async function unmute(q){
  try{await ask('/'+q.id,{mute:false});say('Unmuted. New messages from this writer come to you again.')}catch(e){say(e.message)}
  await load()
}
function draw(q){
  const card=document.createElement('article'),words=document.createElement('blockquote'),about=document.createElement('p'),row=document.createElement('div')
  if(q.reports){
    const flag=document.createElement('p')
    flag.dataset.reports=''
    flag.textContent=q.reports===1?'1 person reported this':q.reports+' people reported this'
    card.append(flag)
  }
  if(q.under){
    const on=document.createElement('p')
    on.dataset.under=''
    on.dir='auto'
    on.textContent=q.screen?'For the big screen on Republic Square':'Comment on: '+(q.about||'a message')
    card.append(on)
  }
  const picture=(which,alt)=>{
    const img=document.createElement('img')
    img.alt=alt
    fetch(base+'/'+q.id+'/'+which,{headers:{authorization:'Bearer '+key}}).then(r=>r.ok?r.blob():Promise.reject()).then(b=>{img.src=URL.createObjectURL(b)}).catch(()=>{img.alt='The photo did not load. Open this page again before you decide.'})
    return img
  }
  if(q.photo)card.append(picture('photo','The photo in this message'))
  if(q.why&&view==='refused'){
    const why=document.createElement('p')
    why.dataset.muted=''
    why.textContent=q.why
    card.append(why)
  }
  words.dir='auto'
  words.textContent=q.wish
  about.textContent=[(q.screen?'Big screen':q.name||'No name')+(q.via?' ('+q.via[0].toUpperCase()+q.via.slice(1)+')':''),q.place||'Yerevan',ago(q.made)].join('  ·  ')
  row.className='choices'
  for(const [label,to] of views[view].choices){
    const b=document.createElement('button')
    b.textContent=label
    if(to==='shown')b.className='yes'
    b.setAttribute('aria-label',label+': '+q.wish)
    b.onclick=()=>{for(const o of row.children)o.disabled=true;choose(q.id,view,to)}
    row.append(b)
  }
  if(view!=='shown'&&(q.muted||q.mutable)){
    const b=document.createElement('button')
    b.className='writer'
    b.textContent=q.muted?'Unmute this writer':view==='waiting'?'No, and mute this writer':'Mute this writer'
    b.setAttribute('aria-label',b.textContent+': '+q.wish)
    b.onclick=()=>{for(const o of row.children)o.disabled=true;q.muted?unmute(q):mute(q)}
    row.append(b)
  }
  card.append(words)
  // Everybody sees the profile photo of somebody who signed in, beside the message.
  if(q.face){const img=picture('face','The profile photo of '+q.name);img.className='face';card.append(img)}
  card.append(about,row)
  return card
}
// Off until the site has a bot. Then one button connects a chat.
function telegram(state){
  el('telegram').hidden=state==='off'
  el('about').textContent=state==='on'?'New messages also come to your Telegram.':'Get new messages in Telegram, with Yes and No under each one.'
  el('connect').textContent=state==='on'?'Stop':'Connect Telegram'
  el('connect').hidden=false
  el('start').hidden=true
  el('connect').onclick=async()=>{
    el('connect').disabled=true
    try{
      const {link}=await ask('/telegram',{on:state!=='on'})
      if(!link)return telegram('ready')
      el('about').textContent='Open Telegram and press Start there. The link works for 15 minutes.'
      el('start').href=link
      el('start').hidden=false
      el('connect').hidden=true
    }catch(e){say(e.message)}
    finally{el('connect').disabled=false}
  }
}
async function load(){
  if(!key)return locked('')
  try{
    const now=view,{wishes,counts,telegram:chat}=await ask('/list?state='+now)
    if(now!==view)return
    el('lock').hidden=true
    el('list').hidden=false
    for(const b of document.querySelectorAll('nav button')){
      b.setAttribute('aria-pressed',b.dataset.view===view)
      b.querySelector('span').textContent=counts[b.dataset.view]
    }
    el('cards').replaceChildren(...wishes.map(draw))
    el('empty').hidden=!!wishes.length
    el('empty').textContent=views[view].empty
    telegram(chat)
  }catch(e){
    if(e.status===401){keep('');locked(e.message)}else say(e.message||'The server did not answer.')
  }
}
function locked(why){
  el('list').hidden=true
  el('lock').hidden=false
  if(why)say(why)
  el('key').focus()
}
for(const b of document.querySelectorAll('nav button'))b.onclick=()=>{view=b.dataset.view;load()}
el('lock').onsubmit=(e)=>{e.preventDefault();keep(el('key').value.trim());el('key').value='';load()}
document.addEventListener('visibilitychange',()=>document.hidden||load())
load()`

export function approvePage(nonce) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Messages · Barev, Yerevan!</title><link rel="icon" href="data:,"><style nonce="${nonce}">${style}</style></head>
<body><main><h1>Messages in the city</h1>
<form id="lock" hidden><label for="key">Your approval key</label><input id="key" type="password" autocomplete="current-password" required><button class="yes">Open</button></form>
<section id="list" hidden><nav aria-label="Which messages"><button data-view="waiting">Waiting <span></span></button><button data-view="shown">In the city <span></span></button><button data-view="refused">Refused <span></span></button></nav>
<div id="cards"></div><p id="empty" hidden></p>
<div id="telegram" hidden><span id="about"></span><button id="connect"></button><a id="start" class="yes" target="_blank" rel="noreferrer" hidden>Open Telegram</a></div></section></main>
<div id="said" role="status" hidden><span id="text"></span><button id="undo" hidden>Undo</button></div>
<script nonce="${nonce}">${script}</script></body></html>`
  return new Response(html, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'content-security-policy': `default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; connect-src 'self'; img-src data: blob:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
      'referrer-policy': 'no-referrer',
      'x-content-type-options': 'nosniff',
    },
  })
}

// A page on this computer for reading and editing the first wishes before they
// go into the game. It saves to community/first-wishes.json as you type.
import { nameLimit, wishLimit } from '../src/wishLink.js'
import { style } from './approvePage.js'

const extra = `main{max-width:720px}
h1{margin-bottom:6px}
#how{margin:0 0 18px;color:#c3cfd9}
nav{position:sticky;top:0;z-index:1;margin:0 -16px 14px;padding:10px 16px;background:#101c2a}
article header{display:flex;justify-content:space-between;gap:12px;margin:0 0 10px;font-size:14px;color:#c3cfd9}
article a{color:#ffcf50}
label{display:flex;justify-content:space-between;margin:12px 0 5px;font-size:13px;font-weight:700;color:#c3cfd9}
textarea{display:block;width:100%;min-height:62px;padding:10px 13px;border:1px solid #ffffff3d;border-radius:10px;background:#ffffff0f;color:#fff;font:400 18px/1.4 Inter,system-ui,sans-serif;resize:vertical}
textarea:focus-visible{outline:3px solid #ffcf50;outline-offset:1px}
article input{margin:0}
.row{display:grid;grid-template-columns:1fr auto;gap:12px;align-items:end}
.show{display:flex;border:1px solid #ffffff3d;border-radius:11px;overflow:hidden}
.show button{min-height:48px;border:0;border-radius:0;font-size:14px}
.show [aria-pressed=true]{background:#fff;color:#101c2a}
.choices{margin-top:16px}
[data-saved]{margin:10px 0 0!important}
[data-saved]:empty{display:none}
.row label{align-items:center;min-height:20px}
@media(max-width:560px){.row{grid-template-columns:1fr}.show button{flex:1}}`

const script = `const el=(id)=>document.getElementById(id)
const empty={new:'All done. Every message has your answer.',yes:'Nothing yet. Say yes to a message and it goes into the game.',no:'You haven’t left any out.'}
const choices={new:[['Leave out','no'],['Yes, use it','yes']],yes:[['Take it out','no']],no:[['Yes, use it','yes']]}
let list=[],view='new',timer
async function save(q,change){
  const r=await fetch('/drafts/'+q.id,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(change)})
  const answer=await r.json().catch(()=>({}))
  if(!r.ok)throw new Error(answer.error||'It was not saved. Is the game’s local server still running?')
  Object.assign(q,answer)
}
function say(text,undo){
  clearTimeout(timer)
  el('text').textContent=text
  el('undo').hidden=!undo
  el('undo').onclick=undo
  el('said').hidden=false
  timer=setTimeout(()=>{el('said').hidden=true},undo?8000:4000)
}
function counts(){
  for(const b of document.querySelectorAll('nav button')){
    b.setAttribute('aria-pressed',b.dataset.view===view)
    b.querySelector('span').textContent=list.filter((q)=>q.state===b.dataset.view).length
  }
  const left=list.some((q)=>q.state===view)
  el('empty').hidden=left
  el('empty').textContent=empty[view]
}
function draw(q){
  const card=el('card').content.firstElementChild.cloneNode(true),find=(s)=>card.querySelector(s)
  find('[data-place]').textContent=q.id.slice(6)+'  ·  '+q.place
  find('a').href='/?start=wish&at='+q.at.join(',')+'#'+new URLSearchParams({wish:q[q.show],place:q.place,name:q.name,id:q.id})
  const saved=find('[data-saved]')
  let typing,waiting={}
  const keep=async(change)=>{
    clearTimeout(typing)
    change={...waiting,...change}
    waiting={}
    if(!Object.keys(change).length)return true
    try{await save(q,change);saved.textContent='Saved';return true}
    catch(e){waiting={...change,...waiting};saved.textContent=e.message;return false}
  }
  for(const key of ['hy','en','name']){
    const field=find('[data-'+key+']')
    field.value=q[key]
    field.setAttribute('aria-label',field.closest('label,div').querySelector('b').textContent+', message '+q.id.slice(6))
    field.oninput=()=>{waiting[key]=field.value;saved.textContent='';clearTimeout(typing);typing=setTimeout(keep,700)}
    field.onchange=()=>keep()
  }
  const mark=()=>{for(const b of card.querySelectorAll('.show button'))b.setAttribute('aria-pressed',b.dataset.show===q.show)}
  for(const b of card.querySelectorAll('.show button'))b.onclick=async()=>{await keep({show:b.dataset.show});mark()}
  mark()
  for(const [label,to] of choices[view]){
    const b=document.createElement('button')
    b.textContent=label
    if(to==='yes')b.className='yes'
    b.onclick=async()=>{
      const from=q.state
      const seen=Object.fromEntries(['hy','en','name'].map((key)=>[key,find('[data-'+key+']').value]))
      if(!(await keep({...seen,show:q.show,state:to})))return
      const next=card.nextElementSibling
      card.remove()
      counts()
      next?.querySelector('.choices .yes')?.focus({preventScroll:true})
      say(to==='yes'?'It’s in the game.':'Left out.',async()=>{await save(q,{state:from});el('said').hidden=true;render()})
    }
    find('.choices').append(b)
  }
  return card
}
function render(){
  el('cards').replaceChildren(...list.filter((q)=>q.state===view).map(draw))
  counts()
}
for(const b of document.querySelectorAll('nav button'))b.onclick=()=>{view=b.dataset.view;render();scrollTo(0,0)}
const load=()=>fetch('/drafts/list').then((r)=>r.json()).then((q)=>{
  if(JSON.stringify(q)===JSON.stringify(list))return
  const y=scrollY
  list=q
  render()
  scrollTo(0,y)
},()=>say('The list did not load. Reload the page.'))
// Pick up new drafts when you come back, unless you are in the middle of one.
document.addEventListener('visibilitychange',()=>document.hidden||/^(TEXTAREA|INPUT)$/.test(document.activeElement.tagName)||load())
load()`

export const draftsPage = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>First messages · Barev, Yerevan!</title><link rel="icon" href="data:,"><style>${style}${extra}</style></head>
<body><main><h1>The first 100 messages</h1><p id="how">Edit anything you like. It saves by itself. Only the ones you say yes to go into the game.</p>
<nav aria-label="Which messages"><button data-view="new">To check <span></span></button><button data-view="yes">In the game <span></span></button><button data-view="no">Left out <span></span></button></nav>
<div id="cards"></div><p id="empty" hidden></p></main>
<template id="card"><article><header><b data-place></b><a target="_blank">See it in the game</a></header>
<label><b>Armenian</b></label><div><b hidden>Armenian</b><textarea data-hy lang="hy" maxlength="${wishLimit}"></textarea></div>
<label><b>English</b></label><div><b hidden>English</b><textarea data-en lang="en" maxlength="${wishLimit}"></textarea></div>
<div class="row"><div><label><b>First name and city</b></label><div><b hidden>First name and city</b><input data-name maxlength="${nameLimit}"></div></div>
<div><label><b>Shown big on the card</b></label><div class="show"><button data-show="hy">Armenian</button><button data-show="en">English</button></div></div></div>
<div class="choices"></div><p data-saved role="status"></p></article></template>
<div id="said" role="status" hidden><span id="text"></span><button id="undo" hidden>Undo</button></div>
<script>${script}</script></body></html>`

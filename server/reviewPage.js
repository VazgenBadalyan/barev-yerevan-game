// Every highlight exactly as the game draws it, with room for a comment.
const style = `html,body{overflow:auto!important;height:auto;background:#0c1520}
body{user-select:text;-webkit-user-select:text}
main{max-width:1020px;margin:0 auto;padding:30px 20px 120px}
header h1{margin:0 0 8px;font-size:44px}
header p{max-width:640px;margin:0;color:#c3cfd9}
nav{position:sticky;top:0;z-index:3;display:flex;gap:8px;margin:18px -20px 24px;padding:12px 20px;background:#0c1520ee}
nav{flex-wrap:wrap}
nav button{gap:7px;min-height:42px;padding:8px 16px;border-radius:21px;font-weight:700;font-size:14px}
nav button span{opacity:.65}
nav button[aria-pressed=true]{background:#fff;color:#101c2a}
.item{margin:0 0 46px;scroll-margin-top:80px}
.item>div:first-child{display:flex;justify-content:space-between;gap:14px;margin:0 4px 10px;color:#c3cfd9;font-size:14px;font-weight:700}
.item a.play{color:#ffcf50}
#panel{position:static;display:block;width:auto;height:auto;padding:0;overflow:visible;background:none;backdrop-filter:none}
#panel article.wishCard{width:100%;max-height:none}
.note{margin:12px 0 0;padding:16px 18px;border-radius:16px;background:#1b2b3d}
.note label{display:flex;justify-content:space-between;margin:0 0 8px;font-size:14px;font-weight:750}
.note output{color:#a9b7c3;font-weight:600}
.note output.wrong{color:#ffb4a4}
.note textarea{display:block;width:100%;min-height:58px;padding:11px 14px;border:1px solid #ffffff45;border-radius:10px;background:#ffffff12;color:#fff;font:500 16px/1.45 'Inter Variable','Noto Sans Armenian',sans-serif;resize:vertical;user-select:text;-webkit-user-select:text}
.note textarea:focus-visible{outline:2px solid #ffcf50;outline-offset:1px}
.reply{margin:12px 4px 0;color:#c3cfd9;font-size:15px}
.reply span{display:block;color:#fff;font-weight:650}
.note textarea.filled{border-color:#ffcf50}
#none{padding:50px 10px;text-align:center;color:#c3cfd9}`

const script = `import { showStory } from '/src/storyCard.js'
const list=document.getElementById('list'),none=document.getElementById('none')
const { ids, comments, replies }=await fetch('/drafts/highlights/list').then((r)=>r.json())
const texts={...comments}
let view='all'
// Cards put the focus on their main button. Here that would jump down the page.
const focus=HTMLElement.prototype.focus
HTMLElement.prototype.focus=()=>{}
async function add(id,n){
  const story={id,...(await fetch('/cards/'+id+'.json').then((r)=>r.json()))}
  const item=document.getElementById('item').content.firstElementChild.cloneNode(true),find=(s)=>item.querySelector(s)
  const frame=document.createElement('canvas'),pictured=story.photo||story.press
  item.id=id
  find('[data-n]').textContent=(n+1)+' of '+ids.length+(pictured?'':'  ·  no photo')
  find('.play').href='http://localhost:5190/play.html?start=card&card='+id
  showStory(find('#panel'),()=>{},{story,frame,fresh:false,found:n+1,total:ids.length,address:'',next:()=>{}})
  for(const row of item.querySelectorAll('.actions'))row.inert=true
  if(replies[id]){
    const [said,done]=replies[id],p=find('.reply')
    p.hidden=false
    p.querySelector('q').textContent=said
    p.querySelector('span').textContent=done
  }
  item.dataset.reply=replies[id]?'yes':'no'
  const field=find('textarea'),said=find('output')
  field.value=texts[id]||''
  field.setAttribute('aria-label','Comment on '+story.title)
  const mark=()=>field.classList.toggle('filled',!!field.value.trim())
  mark()
  let timer
  const save=async()=>{
    clearTimeout(timer)
    const text=field.value
    if(text.trim()===(texts[id]||''))return
    try{
      const r=await fetch('/drafts/highlights/'+id,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({text})})
      if(!r.ok)throw new Error((await r.json()).error)
      texts[id]=text.trim();said.className='';said.textContent='Saved ✓'
    }catch(e){said.className='wrong';said.textContent=e.message||'Not saved. Is the game’s local server still running?'}
    count()
  }
  field.oninput=()=>{mark();said.className='';said.textContent='Saving…';clearTimeout(timer);timer=setTimeout(save,600)}
  field.onblur=save
  item.dataset.photo=pictured?'yes':'no'
  return item
}
const fits={all:()=>true,comments:(q)=>!!texts[q.id],replies:(q)=>q.dataset.reply==='yes',game:(q)=>q.dataset.photo==='no'}
function count(){
  for(const b of document.querySelectorAll('nav button'))b.querySelector('span').textContent=[...list.children].filter(fits[b.dataset.view]).length
}
function show(){
  for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-pressed',b.dataset.view===view)
  let any=false
  for(const q of list.children){q.hidden=!fits[view](q);any||=!q.hidden}
  none.hidden=any
}
for(const b of document.querySelectorAll('nav button'))b.onclick=()=>{view=b.dataset.view;show();scrollTo(0,0)}
list.append(...(await Promise.all(ids.map(add))))
HTMLElement.prototype.focus=focus
count();show()
document.getElementById('loading-note').remove()
if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()`

export const reviewPage = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>All highlights · Barev, Yerevan!</title><base href="/"><link rel="icon" href="data:,">
<link rel="stylesheet" href="/src/style.css"><link rel="stylesheet" href="/src/wishCard.css"><style>${style}</style></head>
<body><main><header><h1>All 2026 highlights</h1><p>Each card looks as it does in the game. Write what to change in the box below it. It saves by itself.</p></header>
<nav aria-label="Which highlights"><button data-view="all">All <span></span></button><button data-view="replies">Changed for you <span></span></button><button data-view="comments">New comments <span></span></button><button data-view="game">No photo <span></span></button></nav>
<p id="loading-note">Loading the cards…</p><div id="list"></div><p id="none" hidden>Nothing here yet.</p></main>
<template id="item"><section class="item"><div><span data-n></span><a class="play" target="_blank" rel="noopener">Open it in the game ↗</a></div><div id="panel"></div>
<p class="reply" hidden>You said: <q></q> <span></span></p>
<div class="note"><label><span>What should change?</span><output></output></label><textarea rows="2" maxlength="2000" placeholder="For example: different photo, shorter text, wrong place"></textarea></div></section></template>
<script type="module">${script}</script></body></html>`

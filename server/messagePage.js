import { signIcons, signNames } from '../src/signWays.js'
import { onAragats } from '../src/aragatsSpot.js'
import views from './views.json' with { type: 'json' }

// The page behind a shared message: /m/w_… opens at once, on any phone, and shows
// the words in a bubble over Yerevan. From here people open it on its spot, answer
// it or leave their own. Every word by a visitor is escaped or added as plain text.
const say = {
  en: {
    sent: 'Somebody left you a message in Yerevan',
    sentAragats: 'Somebody left you a message on Mount Aragats',
    about: 'Open it on its spot, answer it or leave your own.',
    spot: 'See it on the spot',
    own: 'Leave your own',
    comment: 'Write a comment',
    name: 'Name, city',
    send: 'Send',
    heart: 'Give a heart',
    thanks: 'Sent. It shows up here after a quick check.',
    trouble: 'It did not go through. Your words are still here, so try again.',
    waits: 'This message is on its way',
    waitsMore: 'It is getting a quick check. Look again in a little while.',
    gone: 'This message is not in the city any more',
    goneMore: 'There are others to find, and room for yours.',
    more: 'More messages from the city',
    game: 'Yerevan in 3D, in your browser. Walk it, drive it, and find what people left there.',
    explore: 'Explore Yerevan',
    photo: 'Photo with this message',
    somebody: 'Somebody',
    signin: 'or sign in with',
    privacy: 'Privacy',
    out: 'Sign out',
    who: 'Who is it from?',
    nameless: 'Send without a name',
    again: 'You were signed out. Sign in again, or write your name.',
    unsigned: 'Signing in did not work. Try again, or write your name.',
    noSign: 'Signing in does not work in this browser. Write your name instead.',
    news: 'Want to know when something new opens?',
    email: 'Your email',
    tell: 'Tell me',
    stop: 'Only news about the game. Reply “stop” and you are off the list.',
    done: 'Done. We’ll write when something new opens.',
    wrong: 'This email does not look right.',
    later: 'That did not work. Try again in a little while.',
  },
  hy: {
    sent: 'Երևանում քեզ համար գրառում են թողել',
    sentAragats: 'Արագածի վրա քեզ համար գրառում են թողել',
    about: 'Բացիր հենց տեղում, պատասխանիր կամ քոնը թող։',
    spot: 'Տեսնել տեղում',
    own: 'Թողնել իմ գրառումը',
    comment: 'Գրիր մեկնաբանություն',
    name: 'Անուն, քաղաք',
    send: 'Ուղարկել',
    heart: 'Սրտիկ դնել',
    thanks: 'Ուղարկված է։ Կերևա կարճ ստուգումից հետո։',
    trouble: 'Չուղարկվեց։ Գրածդ այստեղ է, նորից փորձիր։',
    waits: 'Այս գրառումը շուտով կերևա',
    waitsMore: 'Հիմա ստուգում ենք։ Մի քիչ հետո նորից նայիր։',
    gone: 'Այս գրառումն այլևս քաղաքում չէ',
    goneMore: 'Ուրիշներն էլ կան, քոնի տեղն էլ կա։',
    more: 'Ուրիշ գրառումներ քաղաքից',
    game: '3D Երևան՝ հենց բրաուզերում։ Քայլիր, վարիր ու գտիր, թե մարդիկ ինչ են թողել։',
    explore: 'Շրջել Երևանում',
    photo: 'Այս գրառման լուսանկարը',
    somebody: 'Մեկը',
    signin: 'կամ մուտք գործիր',
    privacy: 'Գաղտնիություն',
    out: 'Դուրս գալ',
    who: 'Ո՞ւմ կողմից է',
    nameless: 'Ուղարկել առանց անվան',
    again: 'Դու այլևս մուտք գործած չես։ Նորից մուտք գործիր կամ գրիր անունդ։',
    unsigned: 'Մուտք գործել չստացվեց։ Նորից փորձիր կամ գրիր անունդ։',
    noSign: 'Այս բրաուզերում մուտք գործել չի ստացվում։ Ավելի լավ է՝ անունդ գրիր։',
    news: 'Ասե՞նք, երբ քաղաքում նոր բան բացվի',
    email: 'Էլ. փոստդ',
    tell: 'Տեղյակ պահել',
    stop: 'Միայն խաղի նորությունները։ Գրիր «stop», և այլևս չենք գրի։',
    done: 'Եղավ։ Կգրենք, երբ նոր բան բացվի։',
    wrong: 'Էլ. փոստի հասցեն ճիշտ չէ։',
    later: 'Չստացվեց։ Մի քիչ հետո նորից փորձիր։',
  },
  ru: {
    sent: 'Тебе оставили записку в Ереване',
    sentAragats: 'Тебе оставили записку на горе Арагац',
    about: 'Открой её прямо на месте, ответь или оставь свою.',
    spot: 'Посмотреть на месте',
    own: 'Оставить свою',
    comment: 'Написать комментарий',
    name: 'Имя, город',
    send: 'Отправить',
    heart: 'Поставить сердечко',
    thanks: 'Отправлено. Появится здесь после быстрой проверки.',
    trouble: 'Не отправилось. Текст на месте, попробуй ещё раз.',
    waits: 'Эта записка скоро появится',
    waitsMore: 'Мы её быстро проверяем. Загляни чуть позже.',
    gone: 'Этой записки в городе больше нет',
    goneMore: 'Зато есть другие, и для твоей место найдётся.',
    more: 'Ещё записки из города',
    game: 'Ереван в 3D прямо в браузере. Гуляй, катайся и находи, что оставили люди.',
    explore: 'Гулять по Еревану',
    photo: 'Фото к этой записке',
    somebody: 'Кто-то',
    signin: 'или войди через',
    privacy: 'Конфиденциальность',
    out: 'Выйти',
    who: 'От кого?',
    nameless: 'Отправить без имени',
    again: 'Вход больше не действует. Войди ещё раз или напиши имя.',
    unsigned: 'Войти не получилось. Попробуй ещё раз или напиши имя.',
    noSign: 'В этом браузере войти не получится. Лучше просто напиши имя.',
    news: 'Сообщить, когда откроется что-то новое?',
    email: 'Твоя почта',
    tell: 'Сообщить мне',
    stop: 'Только новости игры. Ответь «stop», и писем больше не будет.',
    done: 'Готово. Напишем, когда откроется что-то новое.',
    wrong: 'Проверь адрес почты.',
    later: 'Не получилось. Попробуй чуть позже.',
  },
}
export function language(header) {
  for (const part of String(header || '').split(',')) {
    const lang = part.trim().slice(0, 2).toLowerCase()
    if (say[lang]) return lang
  }
  return 'en'
}
export const escape = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const first = (name) => escape(Array.from(name.trim())[0] || '☺')

const style = `@font-face{font-family:Inter;src:url(/inter.woff2);font-weight:100 900;font-display:swap}
@font-face{font-family:'Noto Sans Armenian';src:url(/armenian.woff2);font-weight:700;font-display:swap}
:root{--gold:#ffcf50;--ink:#17202b;--h:max(84vw,134vh);--low:.25}
@media(max-aspect-ratio:3/4){:root{--h:104vh;--low:.11}}
*{box-sizing:border-box}
body{margin:0;background:#101c2a;color:#fff;font:500 16px/1.5 Inter,'Noto Sans Armenian',system-ui,sans-serif;-webkit-text-size-adjust:100%}
a{color:inherit}
.hero{position:relative;display:flex;flex-direction:column;min-height:100vh;min-height:100svh;overflow:hidden;padding:0 16px calc(var(--h)*(.488 - var(--low)) + 30px);background:#5f7fa6}
.hero::before{content:'';position:absolute;left:50%;bottom:calc(var(--h)*var(--low)*-1);width:calc(var(--h)*1.2);height:var(--h);transform:translateX(-50%);background:url(/ararat.jpg) 50% 50%/100% 100%;-webkit-mask:linear-gradient(#0000,#000 14%);mask:linear-gradient(#0000,#000 14%)}
.hero>*{position:relative}
.mark{display:flex;align-items:center;gap:10px;align-self:flex-start;min-height:44px;margin:12px 0 18px 4px;font-weight:700;letter-spacing:.14em;font-size:13px;text-decoration:none;text-shadow:0 1px 8px #0b131e80}
.mark img{width:30px;height:24px}
.bubble{position:relative;width:100%;max-width:500px;margin:auto auto 0;padding:18px 22px 20px;border-radius:26px;color:var(--ink);background:#fff;filter:drop-shadow(0 8px 24px #0b131e66)}
.hero .bubble::after{content:'';position:absolute;left:calc(50% - 15px);top:calc(100% - 2px);width:30px;height:20px;background:#fff;clip-path:path('M0 0H30C28 8 22 15 13 20C14 12 9 5 0 0Z')}
.bubble header{display:flex;align-items:center;gap:10px;font-size:14px}
.bubble header i{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;color:#fff;background:#7443d6;font-style:normal;font-weight:800}
.bubble header span{min-width:0;margin-right:auto;line-height:1.3}
.bubble header b{display:block;font-weight:750;overflow-wrap:anywhere}
.bubble header small{display:block;color:#5b6775;font-size:13px}
h1{margin:14px 0 0;font:700 clamp(22px,5.6vw,29px)/1.28 Inter,'Noto Sans Armenian',system-ui,sans-serif;overflow-wrap:anywhere;text-wrap:pretty}
.photo{display:block;width:100%;height:auto;max-height:46vh;margin:14px 0 0;border-radius:14px;object-fit:cover}
.note{margin:8px 0 0;color:#505c69}
.ways{display:flex;flex-wrap:wrap;gap:9px;margin:18px 0 0}
.go{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:10px 20px;border-radius:24px;color:var(--ink);background:#17202b14;font-weight:750;font-size:15.5px;line-height:1.2;text-align:center;text-decoration:none}
.go.first{background:var(--gold)}
.ways .go{flex:1 1 auto}
button{font:inherit;cursor:pointer}
.heart{flex:none;display:flex;align-items:center;gap:6px;min-width:44px;min-height:44px;margin:-5px -8px -5px 0;padding:0 8px;border:0;border-radius:22px;color:#5b6775;background:none;font-weight:750}
.heart svg{width:25px;height:25px;fill:none;stroke:currentColor;stroke-width:2}
.heart[aria-pressed=true]{color:#e0344f}
.heart[aria-pressed=true] svg{fill:currentColor}
.heart:disabled{cursor:default}
li .heart{min-width:40px;min-height:40px;margin:-8px -8px -8px auto;justify-content:flex-end;font-size:13.5px;gap:5px}
li .heart svg{width:19px;height:19px}
li .heart b{margin:0}
ol{margin:16px 0 0;padding:12px 0 0;border-top:1px solid #17202b1c;list-style:none;font-size:15px;line-height:1.42}
li{display:flex;align-items:center;gap:9px;margin:0 0 9px}
li span{min-width:0;overflow-wrap:anywhere}
li b{margin-right:6px;font-weight:750}
.face{flex:none;display:grid;place-items:center;width:32px;height:32px;border-radius:50%;object-fit:cover;color:#fff;background:#7443d6;font-style:normal;font-weight:750;font-size:14px}
.me .face{width:28px;height:28px}
.bubble header .face{width:34px;height:34px}
form{display:grid;grid-template-columns:1fr auto;gap:0 8px;margin:14px 0 0;padding:4px 5px 4px 16px;border-radius:24px;background:#eef1f4}
form input{min-width:0;width:100%;min-height:42px;padding:0;border:0;outline:0;color:var(--ink);background:none;font:500 16px/1.3 Inter,'Noto Sans Armenian',system-ui,sans-serif}
form input::placeholder{color:#5b6775;opacity:1}
form [name=name]{grid-column:1/-1;border-top:1px solid #17202b1c;font-size:15px}
form:not(.ready) :is([name=name],button,.me){display:none}
.me{grid-column:1/-1;display:flex;align-items:center;gap:9px;min-width:0;min-height:44px;margin-right:11px;border-top:1px solid #17202b1c;font-size:14.5px}
.me b{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:750}
.me button,.nameless{flex:none;min-height:40px;margin-left:auto;padding:0 2px;border:0;color:#505c69;background:none;font-weight:600;font-size:14px;text-decoration:underline;text-underline-offset:3px}
.signin{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,118px),1fr));gap:7px 8px;margin:12px 0 0;color:#505c69;font-weight:600;font-size:14px}
.signin span{grid-column:1/-1;margin-left:16px}
.signin button{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 14px;border:1.5px solid #17202b26;border-radius:22px;background:#fff;color:var(--ink);font-weight:700;font-size:14.5px}
.signin svg{flex:none;width:19px;height:19px}
.ask{margin:16px 0 -4px;padding:13px 0 0;border-top:1px solid #17202b1c}
.ask b{display:block;font-weight:750}
.ask button{display:block;width:100%;min-height:28px;padding:0;overflow:hidden;border:0;color:#505c69;background:none;text-align:left;text-overflow:ellipsis;white-space:nowrap}
.nameless{display:block;margin:6px auto -8px}
.asking ol,.asking [name=words]{display:none}
.asking form.talk [name=name]{grid-area:1/1;border:0;font-size:16px}
.news{margin:14px 0 0;padding:14px 0 0;border-top:1px solid #17202b1c}
.news b{font-weight:750}
.news small{display:block;margin:9px 2px 0;color:#505c69;font-size:13px;line-height:1.4}
form.mail{margin-top:9px}
form.mail [name=blank]{position:absolute;left:-999em;width:1px}
form.mail button{color:var(--ink);background:var(--gold)}
form:not(.ready){grid-template-columns:1fr}
form>button{align-self:center;min-height:38px;padding:0 16px;border:0;border-radius:19px;color:#fff;background:var(--ink);font-weight:750;font-size:14.5px}
form:focus-within{box-shadow:0 0 0 2px var(--ink)}
form>button:disabled{opacity:.5}
[role=status]{margin:9px 2px 0;font-size:14px;font-weight:600;color:#3f4b58}
[role=status]:empty,[hidden]{display:none!important}
:focus-visible{outline:3px solid var(--ink);outline-offset:2px}
.mark:focus-visible,.more :focus-visible{outline-color:var(--gold)}
form input:focus-visible{outline:0}
.more{max-width:1060px;margin:auto;padding:44px 20px 60px;text-align:center}
.more h2{margin:0 0 20px;font-size:22px;line-height:1.3}
.others{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:14px;text-align:left}
.others a{display:block;padding:16px 18px;border-radius:20px;color:var(--ink);background:#fff;font-weight:650;line-height:1.4;text-decoration:none;overflow-wrap:anywhere}
.others small{display:block;margin-top:7px;color:#5b6775;font-weight:500;font-size:13.5px}
.more>p{max-width:32em;margin:30px auto 18px;color:#cdd8e2}
@media(hover:hover){.go:hover{filter:brightness(.95)}.others a:hover{background:#f3f0ea}}`

// The page may talk only to its own server, and to the visit counts if the site has them.
const script = `const q=JSON.parse(document.getElementById('message').textContent),el=(s)=>document.querySelector(s),read=(k)=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},keep=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const counted=(what)=>dispatchEvent(new CustomEvent('said',{detail:what}))
function words(packed){
  if(!/^[\\w-]{1,1600}$/.test(packed))return ''
  let text=''
  try{
    const raw=atob(packed.replace(/-/g,'+').replace(/_/g,'/')),byte=(i)=>raw.charCodeAt(i)
    for(let i=0;i<raw.length;i++){
      const n=byte(i)
      if(n<0x80)text+=raw[i]
      else if(n<0xe0)text+=String.fromCharCode(n-0x80+0x530)
      else if(n===0xe1)text+=String.fromCharCode(0x400+byte(++i))
      else text+=String.fromCodePoint((byte(++i)<<16)|(byte(++i)<<8)|byte(++i))
    }
  }catch{return ''}
  return text
}
// Until a message has its yes, this page has no words of its own. The link carries them
// after the #. Anybody can write a link, so they show only when the city has the same ones.
const sent=new URLSearchParams(location.hash.slice(1)),at=sent.get('at')||'',tidy=(t,n)=>Array.from(String(t||'').replace(/[^\\P{C}\\u200d]|\\s/gu,' ').trim()).slice(0,n).join('')
if(el('#spot').hidden&&/^-?[\\d.]+(,-?[\\d.]+){3,4}$/.test(at)){
  const [wish,place,name]=words(sent.get('m')||'').split('\\n')
  const show=()=>{
    if(q.carried){
      el('h1').textContent=tidy(wish,120)
      el('header b').textContent=tidy(name,40)||q.somebody
      el('header i').textContent=Array.from(tidy(name,40))[0]||'\\u263a'
      el('header small').textContent=tidy(place,40)
      for(const s of ['header','form.talk'])el(s).hidden=false
      el('.note').hidden=true
    }
    el('#spot').href='/?start=wish&at='+at+'#m='+sent.get('m')
    el('#spot').hidden=false
  }
  if(tidy(wish,120)){
    if(q.carried)el('.bubble').style.visibility='hidden'
    fetch('/wishes/'+q.id+'/same',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({wish,place,name}),signal:AbortSignal.timeout(6000)})
      .then((r)=>r.json()).then((d)=>{if(d.same===true)show()}).catch(()=>{}).finally(()=>{el('.bubble').style.visibility=''})
  }
}
const heart=el('header .heart'),heartsKey='yerevan.hearts.v1',said='yerevan.comments.v1',mine=()=>{const all=read(said);return Array.isArray(all)?all:[]}
let {me,ids}=Object(read(heartsKey))
if(!Array.isArray(ids))ids=[]
if(!/^[0-9a-z]{16,40}$/.test(me))me=Array.from(crypto.getRandomValues(new Uint8Array(24)),(n)=>(n%36).toString(36)).join('')
// A heart for the message or for one comment. Your own words only show how many they got.
function love(button,id,n,own){
  let busy=false
  const draw=()=>{const on=!own&&ids.includes(id);button.setAttribute('aria-pressed',on);button.querySelector('b').textContent=Math.max(n,on?1:0)||'';if(own)button.hidden=!n}
  button.disabled=!!own
  button.onclick=async()=>{
    if(busy)return
    busy=true
    const on=!ids.includes(id),before=n,set=(on)=>{ids=ids.filter((i)=>i!==id);if(on)ids=[...ids,id].slice(-500)}
    set(on);n=Math.max(0,n+(on?1:-1));draw()
    try{
      const r=await fetch('/wishes/'+id+'/heart',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({me,on})}),d=await r.json()
      if(!r.ok)throw 0
      n=d.hearts;keep(heartsKey,{me,ids});if(on)counted('heart given')
    }catch{set(!on);n=before}
    busy=false;draw()
  }
  draw()
}
if(heart)love(heart,q.id,q.hearts)
for(const one of document.querySelectorAll('li .heart'))love(one,one.dataset.id,Number(one.dataset.n),mine().some((c)=>c?.id===one.dataset.id))
const form=el('form.talk')
if(form){
  const status=el('[role=status]'),box=form.elements.words,name=form.elements.name,button=form.querySelector('button')
  // Signing in is only for a name and a photo. This page leaves for Google or Telegram and
  // comes back with a card in this browser, see server/signIn.js.
  const meKey='yerevan.me.v1',wayKey='yerevan.signing.v1',askedKey='yerevan.asked.v1',wordsKey='yerevan.words.v1',row=el('.me'),signs=el('.signin'),ask=el('.ask'),nameless=el('.nameless')
  let asking=false
  const who=()=>{const w=read(meKey);return w&&typeof w.name==='string'&&w.name&&typeof w.card==='string'?w:null}
  const face=(c)=>{
    const w=who(),known=w&&w.name===c.name&&/^[\\w+/]+=*$/.test(w.face),e=document.createElement(known?'img':'i')
    e.className='face'
    if(known){e.alt='';e.src='data:image/jpeg;base64,'+w.face}else e.textContent=Array.from(c.name)[0]
    return e
  }
  const show=()=>{
    const w=who(),ready=!!box.value.trim()
    if(w||!ready)asking=false
    form.classList.toggle('ready',ready)
    el('.bubble').classList.toggle('asking',asking)
    ask.hidden=nameless.hidden=!asking
    el('.ask button').textContent=box.value.trim()
    name.hidden=!!w;row.hidden=!w;signs.hidden=!!w||!ready||!q.signs
    if(w){row.querySelector('.face')?.remove();row.prepend(face(w));row.querySelector('b').textContent=w.name}
  }
  for(const way of signs.querySelectorAll('button'))way.onclick=()=>{
    const state=Array.from(crypto.getRandomValues(new Uint8Array(30)),(n)=>(n%36).toString(36)).join('')
    const attempt={state,way:way.dataset.way}
    try{
      sessionStorage.setItem(wordsKey,JSON.stringify({on:q.id,words:box.value}))
      sessionStorage.setItem('yerevan.return.v1',JSON.stringify({...attempt,back:location.pathname+location.search+location.hash}))
    }catch{return status.textContent=q.noSign}
    keep(wayKey,attempt)
    if(read(wayKey)?.state!==state)return status.textContent=q.noSign
    location.href='/wishes/sign/'+way.dataset.way+'?state='+state
  }
  row.querySelector('button').onclick=()=>{try{localStorage.removeItem(wayKey);localStorage.removeItem(meKey)}catch{}show();name.focus()}
  el('.ask button').onclick=()=>{asking=false;show();box.focus()}
  nameless.onclick=()=>post(true)
  addEventListener('storage',show)
  const sentAway=()=>{try{sessionStorage.removeItem(wordsKey)}catch{}}
  // Back here without a reload, the words are still in the field.
  addEventListener('pageshow',()=>{sentAway();show()})
  const add=(c)=>{const li=document.createElement('li'),b=document.createElement('b'),text=document.createElement('span');b.textContent=c.name;if(c.name)text.append(b);text.append(c.words);if(c.signed&&c.name)li.append(face(c));li.append(text);el('ol').append(li);el('ol').hidden=false}
  for(const c of mine())if(c&&c.on===q.id&&!q.known.includes(c.id))add(c)
  // Only reuse a name the writer typed. Signing out must leave the profile name behind.
  const last=mine().at(-1)
  name.value=last?.signed?'':last?.name||''
  // Back from signing in: the words are still here, with a name and a photo under them.
  try{
    const left=JSON.parse(sessionStorage.getItem(wordsKey))
    sentAway()
    if(left?.on===q.id&&left.words){box.value=left.words;form.scrollIntoView({block:'center'})}
  }catch{}
  try{if(sessionStorage.getItem('yerevan.unsigned.v1')){sessionStorage.removeItem('yerevan.unsigned.v1');status.textContent=q.unsigned}}catch{}
  box.oninput=show
  form.onsubmit=(e)=>{e.preventDefault();post()}
  async function post(anyway){
    const w=who(),c={words:box.value.trim(),name:w?w.name:name.value.trim(),...(w?{signed:true}:{})}
    if(!c.words||button.disabled)return
    if(!c.name&&!anyway){
      if(asking)return name.focus()
      if(q.signs&&!read(askedKey)){asking=true;show();return name.focus()}
    }
    button.disabled=true;status.textContent=''
    try{
      const r=await fetch('/wishes/'+q.id+'/comments',{method:'POST',redirect:'error',headers:{'content-type':'application/json'},body:JSON.stringify({words:c.words,name:c.name,me,...(w?{card:w.card,face:w.face}:{})})}),d=await r.json()
      if(w&&r.status===401){try{localStorage.removeItem(meKey)}catch{}show();throw q.again}
      if(!r.ok)throw 0
      keep(heartsKey,{me,ids})
      keep(said,[...mine(),{...c,...d,on:q.id}].slice(-80))
      if(asking)keep(askedKey,1)
      add(c);sentAway();box.value='';show();status.textContent=q.thanks;counted('answer written')
      if(mail&&!read(mailKey)){form.hidden=true;el('.news').hidden=false}
    }catch(error){status.textContent=typeof error==='string'?error:q.trouble}
    button.disabled=false
  }
  show()
}
// An email for news about the city. It goes straight to the person who makes the game.
const mail=el('form.mail'),mailKey='yerevan.updates.v1'
if(mail){
  const word=el('.news [role=status]'),button=mail.querySelector('button')
  mail.onsubmit=async(e)=>{
    e.preventDefault()
    const email=mail.elements.email.value.trim()
    if(!email||button.disabled)return
    button.disabled=true;word.textContent=''
    try{
      const r=await fetch('/wishes/updates',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,blank:mail.elements.blank.value,from:'message',lang:document.documentElement.lang})})
      if(!r.ok)throw r.status===400?q.wrong:q.later
      keep(mailKey,1);mail.hidden=el('.news small').hidden=true;word.textContent=q.done;counted('signed up for updates')
    }catch(error){word.textContent=typeof error==='string'?error:q.later}
    button.disabled=false
  }
}`

// The photographed place nearest to a message, preferably one that looks the same way.
// The pictures are taken in the game and live in web/views, his head always at the same
// point so the bubble fits. views.json has [name, x, z, turn°] for each. Far from all of
// them the page shows Ararat. The climb up Aragats has a few pictures, and one of them
// always fits better than the city.
const reach = 110,
  climb = 3000
export function nearestView(spot, list = views) {
  let best = '',
    least = Infinity
  for (const [id, x, z, turn] of spot ? list : []) {
    const far = Math.hypot(x - spot.x, z - spot.z),
      off = Math.abs(((((turn - (spot.yaw * 180) / Math.PI) % 360) + 540) % 360) - 180)
    if (far <= (onAragats(spot) ? climb : reach) && far + off / 3 < least) [best, least] = [id, far + off / 3]
  }
  return best && `/views/${best}.jpg`
}

// message: { id, wish, name, place, photo } as far as the server may tell, or null
// when it is gone. view: a picture of its spot. carried: the link itself may hold the rest, after the #.
// high: it was left on Mount Aragats. signs: the ways to sign in. updates: true when emails for updates reach somebody.
export function messagePage({ message, view, high, carried, talk, others, home, lang, spotLink, counts, signs = [], updates, privacy, nonce }) {
  const t = say[lang],
    q = message,
    name = q?.name || t.somebody
  const title = q?.wish ? `“${q.wish}”` : high ? t.sentAragats : t.sent
  const by = q?.wish && !carried ? [q.name, q.place].filter(Boolean).join(' · ') : ''
  const picture = q?.photo ? { url: `${home}/wishes/${q.id}/photo`, wide: q.photo[0], tall: q.photo[1] }
    // Chats show its spot. Every picture in web/views has this size.
    : view ? { url: home + view, wide: 1080, tall: 900 } : { url: home + '/cover.jpg', wide: 1200, tall: 630 }
  const meta = (key, value) => `<meta property="og:${key}" content="${escape(value)}">`
  const data = { id: q?.id, carried: !!carried, hearts: talk.hearts, known: talk.comments.map((c) => c.id), somebody: t.somebody, thanks: t.thanks, trouble: t.trouble, signs: signs.length, again: t.again, noSign: t.noSign, unsigned: t.unsigned, ...(updates ? { done: t.done, wrong: t.wrong, later: t.later } : {}) }
  const heart = (more = '') => `<button class="heart" type="button" aria-label="${t.heart}" title="${t.heart}"${more}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5.500 16 2.800 12.600 2.800 8.900 2.800 6.100 5 4 7.600 4 9.400 4 11 4.900 12 6.500 13 4.900 14.600 4 16.400 4 19 4 21.200 6.100 21.200 8.900 21.200 12.600 18.500 16 12 20.500Z"/></svg><b></b></button>`
  const face = (c) => (c.face ? `<img class="face" src="/wishes/${c.id}/${c === q ? 'face' : 'photo'}" width="32" height="32" alt="">` : c.signed && c.name ? `<i class="face" aria-hidden="true">${first(c.name)}</i>` : '')
  const bubble = !q
    ? `<h1>${t.gone}</h1><p class="note">${t.goneMore}</p><div class="ways"><a class="go first" href="/?start=wish">${t.own}</a><a class="go" href="/">${t.explore}</a></div>`
    : `<header${carried ? ' hidden' : ''}>${q.face ? face(q) : `<i>${first(name)}</i>`}<span><b>${escape(name)}</b><small>${escape(q.place || '')}</small></span>${heart()}</header>
<h1>${escape(q.wish || t.waits)}</h1>${q.photo ? `<img class="photo" src="/wishes/${q.id}/photo" width="${q.photo[0]}" height="${q.photo[1]}" alt="${t.photo}">` : ''}
<p class="note"${q.wish ? ' hidden' : ''}>${t.waitsMore}</p>
<div class="ways"><a class="go first" id="spot" href="${escape(spotLink || '/')}"${spotLink ? '' : ' hidden'}>${t.spot}</a><a class="go" href="/?start=wish">${t.own}</a></div>
<ol${talk.comments.length ? '' : ' hidden'}>${talk.comments.map((c) => `<li>${face(c)}<span>${c.name ? `<b>${escape(c.name)}</b>` : ''}${escape(c.words)}</span>${heart(` data-id="${c.id}" data-n="${c.hearts || 0}"`)}</li>`).join('')}</ol>
<div class="ask" hidden><b>${t.who}</b><button type="button"></button></div>
<form class="talk" autocomplete="off"${carried ? ' hidden' : ''}><input name="words" maxlength="100" placeholder="${t.comment}" aria-label="${t.comment}" enterkeyhint="send"><button>${t.send}</button><input name="name" maxlength="40" placeholder="${t.name}" aria-label="${t.name}"><div class="me" hidden><b></b><button type="button">${t.out}</button></div></form>
<div class="signin" hidden><span>${t.signin}</span>${signs.map((way) => `<button type="button" data-way="${way}">${signIcons[way]}${signNames[way]}</button>`).join('')}</div>
<button class="nameless" type="button" hidden>${t.nameless}</button>
<p role="status"></p>${
        updates
          ? `
<div class="news" hidden><b>${t.news}</b><form class="mail ready"><input name="email" type="email" maxlength="250" autocomplete="email" placeholder="${t.email}" aria-label="${t.email}" enterkeyhint="send"><button>${t.tell}</button><input name="blank" tabindex="-1" autocomplete="off" aria-hidden="true"></form><small>${t.stop}${privacy ? ` <a href="${escape(privacy)}">${t.privacy}</a>` : ''}</small><p role="status"></p></div>`
          : ''
      }`
  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#5f7fa6">
<meta name="referrer" content="same-origin">
<title>${escape(title)} · Barev, Yerevan!</title>
<meta name="description" content="${escape(t.about)}">
${meta('title', title)}
${meta('description', [by, t.about].filter(Boolean).join('. '))}
${meta('type', 'website')}
${meta('site_name', 'Barev, Yerevan!')}
${q ? meta('url', `${home}/m/${q.id}`) : ''}
${meta('image', picture.url)}
${meta('image:width', picture.wide)}
${meta('image:height', picture.tall)}
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/sun.svg">
<style nonce="${nonce}">${style}${view ? `\n.hero::before{background-image:url(${view})}` : ''}</style>
</head>
<body>
<main class="hero">
<a class="mark" href="/" lang="hy"><img src="/sun.svg" alt=""> ԲԱՐԵՎ, ԵՐԵՎԱՆ</a>
<article class="bubble">${bubble}</article>
</main>
<section class="more">
${others.length ? `<h2>${t.more}</h2>\n<div class="others">${others.map((o) => `<a href="/m/${o.id}">${escape(o.wish)}<small>${escape([o.name, o.place].filter(Boolean).join(' · '))}</small></a>`).join('')}</div>` : ''}
<p>${t.game}</p>
<a class="go first" href="/">${t.explore}</a>
</section>
${q ? `<script type="application/json" id="message">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>\n<script nonce="${nonce}">${script}</script>` : ''}
${counts ? '<script type="module" src="/visits.js"></script>' : ''}
</body>
</html>`
  return new Response(html, {
    status: q ? 200 : 404,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      // People's words are for those who get the link, not for search engines.
      'x-robots-tag': 'noindex',
      'referrer-policy': 'same-origin',
      'content-security-policy': `default-src 'none'; img-src 'self' data:; font-src 'self'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}' 'self'; connect-src 'self'${counts ? ' ' + counts : ''}; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
    },
  })
}

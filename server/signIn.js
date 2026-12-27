// People can sign in with Google or Telegram, so what they write carries their name and photo.
// Nobody has to. The city keeps no accounts: signing in gives the browser a sealed card with
// the name, and only a message or comment that somebody sends keeps a copy of the name and the photo.
import { createRemoteJWKSet, customFetch, jwtVerify } from 'jose'
import { nameLimit, tidy } from '../src/wishLink.js'
import { digest, seal } from './codes.js'
import { cleanJpeg, fromText, toText } from './jpeg.js'
import { language } from './messagePage.js'

export const signLimits = {
  // How long a browser stays signed in.
  card: 180 * 86400000,
  photoBytes: 60000,
  photoSide: 800,
}
const places = {
  google: {
    door: 'https://accounts.google.com/o/oauth2/v2/auth',
    token: 'https://oauth2.googleapis.com/token',
    jwks: 'https://www.googleapis.com/oauth2/v3/certs',
    algorithms: ['RS256'],
    from: ['https://accounts.google.com', 'accounts.google.com'],
    photos: /(^|\.)googleusercontent\.com$/,
    // Asks for a small JPEG, whatever the person uploaded.
    small: (url) => url.replace(/=[\w-]+$/, '') + '=s96-c-rj',
  },
  telegram: {
    door: 'https://oauth.telegram.org/auth',
    token: 'https://oauth.telegram.org/token',
    jwks: 'https://oauth.telegram.org/.well-known/jwks.json',
    algorithms: ['RS256', 'ES256', 'EdDSA'],
    from: ['https://oauth.telegram.org'],
    photos: /(^|\.)(telesco\.pe|telegram\.org|t\.me)$/,
    small: (url) => url,
    basic: true,
  },
}
const toUrl = (bytes) => toText(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const fromUrl = (text) => fromText(String(text).replace(/-/g, '+').replace(/_/g, '/'))
const read = (text) => {
  try {
    return Object(JSON.parse(new TextDecoder().decode(fromUrl(text))))
  } catch {
    return {}
  }
}

// keys: { google: { id, secret }, telegram: { id, secret } }. One without both is off.
export function signDesk({ keys = {}, salt, now, ask = (...q) => fetch(...q) }) {
  const on = Object.keys(places).filter((name) => keys?.[name]?.id && keys[name].secret)
  // Separate caches. Only provider endpoints can supply keys, including after rotation.
  const verify = new Map(on.map((way) => [way, createRemoteJWKSet(new URL(places[way].jwks), {
    [customFetch]: ask, timeoutDuration: 4000, cooldownDuration: 0,
  })]))
  const back = (home, name) => `${home}/wishes/signed/${name}`
  // The browser makes up `own`. The mark shows that the way really began here.
  const marked = async (own, name, home) => own + '-' + (await seal(salt, 'way ' + back(home, name) + ' ' + own)).slice(0, 24)
  const verifier = (state) => seal(salt, 'verifier ' + state)

  async function start(name, own, home) {
    if (!on.includes(name) || !/^[0-9a-z]{24,40}$/.test(own)) return null
    const state = await marked(own, name, home)
    const challenge = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(await verifier(state)))
    const to = new URL(places[name].door)
    to.search = new URLSearchParams({
      client_id: keys[name].id,
      redirect_uri: back(home, name),
      response_type: 'code',
      scope: 'openid profile',
      state,
      code_challenge: toUrl(new Uint8Array(challenge)),
      code_challenge_method: 'S256',
      // Somebody with two accounts can choose.
      ...(name === 'google' ? { prompt: 'select_account' } : {}),
    })
    return to.href
  }
  async function photo(name, address) {
    try {
      const url = new URL(places[name].small(String(address)))
      if (url.protocol !== 'https:' || !places[name].photos.test(url.hostname)) return ''
      const r = await ask(url.href, { signal: AbortSignal.timeout(6000) })
      if (!r.ok || Number(r.headers.get('content-length')) > signLimits.photoBytes) return ''
      const q = cleanJpeg(new Uint8Array(await r.arrayBuffer()))
      return q && q.bytes.length <= signLimits.photoBytes && Math.max(q.wide, q.tall) <= signLimits.photoSide ? toText(q.bytes) : ''
    } catch {
      // A name without a photo is fine too.
      return ''
    }
  }
  // Trades the code from the address for who it is. Gives { name, via, card, face }, or null.
  async function finish(name, { code, state }, home) {
    const own = String(state).split('-')[0]
    if (!on.includes(name) || typeof code !== 'string' || !code || code.length > 2000 || state !== (await marked(own, name, home))) return null
    const { id, secret } = keys[name],
      { token, basic, from, algorithms } = places[name]
    const form = new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: back(home, name), client_id: id, code_verifier: await verifier(state), ...(basic ? {} : { client_secret: secret }) })
    let who
    try {
      const r = await ask(token, {
        // Workers support manual redirects. Never forward a code or secret to another URL.
        redirect: 'manual',
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded', ...(basic ? { authorization: 'Basic ' + btoa(id + ':' + secret) } : {}) },
        body: form.toString(),
        signal: AbortSignal.timeout(10000),
      })
      if (!r.ok) return null
      const { id_token } = Object(await r.json().catch(() => null))
      if (typeof id_token !== 'string') return null
      const { payload } = await jwtVerify(id_token, verify.get(name), {
        algorithms, issuer: from, currentDate: new Date(now()), requiredClaims: ['exp', 'aud', 'sub'],
      })
      // Telegram may send a numeric client id. Multiple audiences need an explicit authorized party.
      const audiences = Array.isArray(payload.aud) ? payload.aud : [payload.aud]
      if (!audiences.some((v) => v === String(id) || (name === 'telegram' && Number.isSafeInteger(v) && String(v) === String(id)))) return null
      if ((audiences.length > 1 || payload.azp !== undefined) && payload.azp !== String(id)) return null
      if (!payload.sub || typeof payload.sub !== 'string') return null
      who = payload
    } catch {
      return null
    }
    const called = tidy(who.name || who.given_name || who.preferred_username, nameLimit)
    if (!called) return null
    const face = who.picture ? await photo(name, who.picture) : ''
    const text = toUrl(new TextEncoder().encode(JSON.stringify({ name: called, via: name, face: face && (await digest(face)), until: now() + signLimits.card })))
    return { name: called, via: name, face, card: text + '.' + (await seal(salt, 'card ' + text)) }
  }
  // Who sent this card, or null when it is too old or not from here. The photo comes back
  // from the browser too, and counts only when it is the one the card was made with.
  async function open(card, face) {
    const [text, mark] = String(card).split('.')
    // Comparing digests takes the same time for every wrong mark.
    if (!mark || (await digest(mark)) !== (await digest(await seal(salt, 'card ' + text)))) return null
    const q = read(text)
    if (!(q.until > now()) || !on.includes(q.via)) return null
    return { name: q.name, via: q.via, face: q.face && typeof face === 'string' && (await digest(face)) === q.face ? face : '' }
  }
  return { on, start, finish, open }
}

const say = {
  en: { wait: 'Signing you in…', done: 'You’re signed in. Close this window and go on.', sorry: 'That did not work. Close this window and try again.', close: 'Close' },
  hy: { wait: 'Մի վայրկյան…', done: 'Մուտք գործեցիր։ Փակիր այս պատուհանը և շարունակիր։', sorry: 'Չստացվեց։ Փակիր այս պատուհանը և նորից փորձիր։', close: 'Փակել' },
  ru: { wait: 'Секунду…', done: 'Готово, вход выполнен. Закрой это окно и продолжай.', sorry: 'Не получилось. Закрой это окно и попробуй ещё раз.', close: 'Закрыть' },
}
// Google and Telegram send people back here. This window hands the card to the page that
// opened it, through the browser's own storage, and closes. It goes on only when this same
// browser asked to sign in, so nobody can sign somebody else in with a link.
const script = `const q=new URLSearchParams(location.search),t=JSON.parse(document.body.dataset.say),text=document.querySelector('p'),close=document.querySelector('button')
const state=q.get('state')||'',code=q.get('code')||''
const way=location.pathname.split('/').pop(),own=state.split('-')[0]
const key='yerevan.signing.v1',returnKey='yerevan.return.v1'
const match=(w)=>!!own&&state.includes('-')&&w?.state===own&&w.way===way
function active(){try{return match(JSON.parse(localStorage.getItem(key)))}catch{return false}}
history.replaceState(null,'',location.pathname)
let back=''
try{
  const left=JSON.parse(sessionStorage.getItem(returnKey))
  if(match(left)){
    const to=new URL(left.back,location.href)
    if(to.origin===location.origin)back=to.href
    sessionStorage.removeItem(returnKey)
  }
}catch{}
function end(me){
  let ok=false
  // A newer attempt or sign-out may have happened during the exchange.
  if(active()){
    try{if(me){localStorage.setItem('yerevan.me.v1',JSON.stringify(me));ok=true}}catch{}
    if(!ok&&q.get('error')!=='access_denied')try{
      if(back)sessionStorage.setItem('yerevan.unsigned.v1','1')
      else localStorage.setItem('yerevan.failed.v1',JSON.stringify({state:own,way}))
    }catch{}
    try{localStorage.removeItem(key)}catch{}
  }
  if(back)return location.replace(back)
  window.close()
  setTimeout(()=>{text.textContent=ok?t.done:t.sorry;close.hidden=false},300)
}
close.onclick=()=>window.close()
if(!active()||!code||q.has('error'))end(null)
else fetch(location.pathname,{method:'POST',redirect:'error',headers:{'content-type':'application/json'},body:JSON.stringify({code,state}),signal:AbortSignal.timeout(20000)})
  .then((r)=>r.ok?r.json():null).then(end,()=>end(null))`

export function signedPage(request, nonce) {
  const lang = language(request.headers.get('accept-language')),
    t = say[lang]
  return new Response(
    `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Barev, Yerevan!</title><link rel="icon" href="data:,">
<style nonce="${nonce}">body{display:grid;place-content:center;justify-items:center;gap:18px;min-height:100vh;margin:0;padding:20px;box-sizing:border-box;background:#101c2a;color:#fff;font:600 18px/1.45 Inter,system-ui,sans-serif;text-align:center}p{max-width:22em;margin:0}button{min-height:48px;padding:0 26px;border:0;border-radius:24px;background:#ffcf50;color:#17202b;font:750 16px Inter,system-ui,sans-serif;cursor:pointer}[hidden]{display:none}</style></head>
<body data-say="${JSON.stringify(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"><p role="status">${t.wait}</p><button hidden>${t.close}</button><script nonce="${nonce}">${script}</script></body></html>`,
    {
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'no-store',
        'x-content-type-options': 'nosniff',
        // The address holds a code for a moment. It goes nowhere from here.
        'referrer-policy': 'no-referrer',
        'content-security-policy': `default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; connect-src 'self'; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
      },
    },
  )
}

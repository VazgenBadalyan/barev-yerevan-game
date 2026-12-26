// `npm run dev` has no keys from Google or Telegram, so signing in there is only pretend:
// a page on this computer asks which made-up person you are. Everything after that is the
// real code. A published site never has this file.
import sharp from 'sharp'
import { exportJWK, generateKeyPair, SignJWT } from 'jose'

// The simulator and tests sign with ephemeral keys. No simulator code goes into the Worker.
export async function pretendIssuer(kid = 'local', alg = 'RS256') {
  const { privateKey, publicKey } = await generateKeyPair(alg)
  const key = { ...await exportJWK(publicKey), kid, alg, use: 'sig' }
  return {
    keys: () => Response.json({ keys: [key] }),
    sign: (claims) => new SignJWT(claims).setProtectedHeader({ alg, kid }).sign(privateKey),
  }
}
let local
export const localIssuer = () => (local ??= pretendIssuer())
export const keyRequest = (url) => ['https://www.googleapis.com/oauth2/v3/certs', 'https://oauth.telegram.org/.well-known/jwks.json'].includes(url)

const people = [
  { name: 'Ani Petrosyan', hair: '#3a2320', skin: '#f0c1a0', coat: '#8e2f3c', back: '#f2a65a' },
  { name: 'Արամ Սարգսյան', hair: '#1c1a1f', skin: '#d9a27e', coat: '#2d5b7a', back: '#8fc1b5', short: true },
  // Somebody without a photo.
  { name: 'Nare from Glendale' },
]
const draw = ({ hair, skin, coat, back, short }) =>
  sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="96" height="96"><rect width="40" height="40" fill="${back}"/><path d="${short ? 'M11 21V17Q11 7 20.500 7T29 17V21Z' : 'M8 34V18Q9 6 20 6T32 18V34Z'}" fill="${hair}"/><path d="M6 42Q8 30 20 30T34 42Z" fill="${coat}"/><rect x="16.500" y="24" width="7" height="9" rx="3" fill="${skin}"/><ellipse cx="20" cy="19.500" rx="7.600" ry="9" fill="${skin}"/><path d="M12 18Q13 9.500 21 10T28.500 18Q24 16 21 13 17 17 12 18Z" fill="${hair}"/><path d="M17 23.500Q20 26 23 23.500" fill="none" stroke="#8a4a3a" stroke-width="1.200" stroke-linecap="round"/><circle cx="17" cy="19.500" r="1" fill="#2a1a18"/><circle cx="23.200" cy="19.500" r="1" fill="#2a1a18"/></svg>`,
    ),
  )
    .jpeg({ quality: 86 })
    .toBuffer()

const from = { google: 'https://accounts.google.com', telegram: 'https://oauth.telegram.org' }
export const pretendKeys = { google: { id: 'pretend', secret: 'pretend' }, telegram: { id: 'pretend', secret: 'pretend' } }
export const pretendAsk = async (url, options = {}) => {
  if (keyRequest(url)) return (await localIssuer()).keys()
  if (url.endsWith('/token')) {
    const n = Number(new URLSearchParams(options.body).get('code')),
      way = url.includes('telegram') ? 'telegram' : 'google',
      picture = people[n]?.back && (way === 'google' ? 'https://lh3.googleusercontent.com/' : 'https://telegram.org/') + n
    if (!people[n]) return Response.json({ error: 'invalid_grant' }, { status: 400 })
    return Response.json({ id_token: await (await localIssuer()).sign({ iss: from[way], aud: 'pretend', sub: String(n), exp: Math.floor(Date.now() / 1000) + 600, name: people[n].name, picture }) })
  }
  return new Response(await draw(people[Number(new URL(url).pathname.match(/\d+/)[0])]))
}
// Shows the made-up people where Google or Telegram would show their own page.
export function pretendDoor(handle) {
  return async (request, path, ...rest) => {
    const response = await handle(request, path, ...rest)
    if (response.status !== 302 || !path.startsWith('sign/')) return response
    const to = new URL(response.headers.get('location')).searchParams,
      back = (more) => `${to.get('redirect_uri')}?${new URLSearchParams({ ...more, state: to.get('state') })}`.replace(/&/g, '&amp;')
    return new Response(
      `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Pretend sign-in</title><style>body{max-width:23em;margin:12vh auto;padding:0 20px;font:16px/1.5 system-ui}a{display:block;margin:10px 0;padding:13px 18px;border:1.5px solid #ccd;border-radius:14px;color:#17202b;font-weight:600;text-decoration:none}p{color:#556}</style><h1>Pretend ${path === 'sign/google' ? 'Google' : 'Telegram'}</h1><p>This page is only on your computer. Who do you want to be?</p>${people.map((q, n) => `<a href="${back({ code: n })}">${q.name}</a>`).join('')}<a href="${back({ error: 'access_denied' })}">Cancel</a><a href="${back({ error: 'server_error' })}">Simulate an error</a>`,
      { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } },
    )
  }
}

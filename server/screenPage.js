// The page behind a shared message: /m/c_… opens at once, on any phone, and shows the words
// on the big screen before the city has loaded. In a chat its preview says them, or whose
// name it is.
import { linesOf, startOf, wordsOf } from '../src/bigScreenWishes.js'
import { known } from './firstNames.js'
import { escape } from './messagePage.js'

const say = {
  en: { name: (n) => `${n}, your name is on the big screen in Yerevan`, words: (q) => `“${q}” on the big screen in Yerevan`, plain: 'The big screen on Republic Square', about: 'Open it and see it on Republic Square, in 3D.', go: 'See it on the square', own: 'Write one too', gone: 'This is not on the screen now', more: 'Walk around Yerevan in 3D and write on the big screen yourself.' },
  hy: { name: (n) => `${n}, քո անունը Երևանի մեծ էկրանին է`, words: (q) => `«${q}»՝ Երևանի մեծ էկրանին`, plain: 'Հանրապետության հրապարակի մեծ էկրանը', about: 'Բացիր և տես Հանրապետության հրապարակում՝ 3D-ով։', go: 'Տեսնել հրապարակում', own: 'Ես էլ եմ ուզում գրել', gone: 'Սա հիմա էկրանին չէ', more: 'Շրջիր 3D Երևանում և ինքդ էլ գրիր մեծ էկրանին։' },
  ru: { name: (n) => `${n}, твоё имя на большом экране в Ереване`, words: (q) => `«${q}» на большом экране в Ереване`, plain: 'Большой экран на площади Республики', about: 'Открой и посмотри на площади Республики, в 3D.', go: 'Посмотреть на площади', own: 'Я тоже хочу', gone: 'Сейчас этого нет на экране', more: 'Погуляй по Еревану в 3D и напиши что-нибудь на большом экране.' },
}
const style = `@font-face{font-family:Inter;src:url(/inter.woff2);font-weight:100 900;font-display:swap}
@font-face{font-family:'Noto Sans Armenian';src:url(/armenian.woff2);font-weight:700;font-display:swap}
*{box-sizing:border-box}body{margin:0;min-height:100vh;min-height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;padding:22px 14px;color:#fff;background:radial-gradient(ellipse at 50% 38%,#2a3a5c,#0c1322 62%,#070b14);font:500 16px/1.5 Inter,'Noto Sans Armenian',system-ui,sans-serif;text-align:center}
.screen{position:relative;width:min(860px,100%);aspect-ratio:2;padding:0;container-type:inline-size;border:clamp(5px,1.2vw,10px) solid #0b0c10;outline:1px solid #d9a85a;outline-offset:-1px;border-radius:3px;background:#0a1530 50%/100% 100%;box-shadow:0 0 90px #ffcd8c3d,0 26px 60px #000a;overflow:hidden}
.screen p{position:absolute;left:4%;right:4%;top:9.5%;margin:0;font-size:4.7cqw;line-height:1.25;white-space:nowrap;color:#fbf1dc;text-shadow:0 1px 8px #0009}
.screen h1{position:absolute;left:2%;right:2%;margin:0;display:flex;flex-direction:column;justify-content:center;font-weight:600;line-height:1.18;white-space:nowrap;filter:drop-shadow(0 2px 5px #0009);animation:come 1.5s .25s both cubic-bezier(.3,.6,.3,1)}
.screen h1 span{color:transparent;background:linear-gradient(180deg,#fff8e1 18%,#f8dfa4 40%,#dfae5e 58%,#c48b3d 63%,#f0cc85 71%,#fbe7b6 88%);-webkit-background-clip:text;background-clip:text}
.screen h1 i{font-style:normal;color:#fff;-webkit-text-fill-color:#fff}
.screen::after{content:'';position:absolute;inset:0;background:linear-gradient(100deg,transparent 42%,#ffd98a8c 50%,transparent 58%);animation:wave 1.7s .2s both cubic-bezier(.3,.6,.3,1)}
@keyframes come{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}@keyframes wave{from{transform:translateX(-70%)}to{transform:translateX(70%)}}
.about{max-width:30em;margin:0;color:#d5deea}
nav{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}
a{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:10px 26px;border-radius:16px;color:#fff;background:#ffffff14;border:1px solid #ffffff2b;font-weight:600;text-decoration:none}
a.first{border:0;color:#2a1a05;background:linear-gradient(180deg,#fbe6b0,#e5b861 55%,#d6a044);font-weight:700}
a:focus-visible{outline:3px solid #fff;outline-offset:2px}
@media(prefers-reduced-motion:reduce){.screen h1,.screen::after{animation:none}.screen::after{display:none}}`

// About how wide a word is in letters of size one, rather a little too wide.
const wide = [
  [/ /, 0.3],
  [/[\p{M}\u200d]/u, 0],
  [/\p{Extended_Pictographic}|\p{Regional_Indicator}/u, 1.3],
  [/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u, 1.1],
  [/[MWmwЖШЩЮФМжшщюфмы@%]/, 0.98],
  [/(?=\p{Script=Armenian})\p{Lu}/u, 0.92],
  [/\p{Lu}/u, 0.82],
  [/\p{Script=Armenian}/u, 0.78],
]
const width = (word) => Array.from(word).reduce((sum, c) => sum + (wide.find(([kind]) => kind.test(c))?.[1] ?? 0.66), 0)
// The gold lies over the letters only. An emoji keeps its own colours.
const gilded = (line) => line.split(/((?:[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}][\ufe0f\u200d]*)+)/u).map((part, i) => (i % 2 ? `<i>${escape(part)}</i>` : escape(part))).join('')

// one: { id, text, sky, lang }, or nothing when it waits for its yes or is gone.
export function screenPage({ one, home, lang, head }) {
  const t = say[one?.lang ?? lang],
    q = one && wordsOf(one),
    name = one && startOf(one.text)?.rest
  const title = !q ? t.plain : name && (known(name) || /^[\p{L}\p{M}'-]{2,16}$/u.test(name)) ? t.name(q.big.replace(/[^\p{L}\p{M}]+$/u, '')) : t.words(one.text),
    about = q ? t.about : t.more
  // In hundredths of the screen's width, like the painted one in the game.
  const big = q && linesOf(q.big, { width, room: 92, tall: q.top ? 20 : 27, most: 16.5, lead: 1.18 }),
    lines = big?.lines.map((line) => `<span>${gilded(line)}</span>`).join('')
  const to = '/?start=screen' + (one ? '&amp;id=' + one.id : '')
  const page = `<!doctype html><html lang="${one?.lang ?? lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)}</title>
<meta name="robots" content="noindex"><meta name="description" content="${escape(about)}"><meta name="theme-color" content="#0c1322">
<meta property="og:type" content="website"><meta property="og:site_name" content="Barev, Yerevan!"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(about)}"><meta property="og:image" content="${escape(home)}/screen/link.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<style>${style}</style></head><body>${
    q
      ? `<div class="screen" style="background-image:url(/screen/${q.sky}.jpg)">${q.top ? `<p style="font-size:${Math.min(4.7, 92 / width(q.top)).toFixed(1)}cqw">${escape(q.top)}</p>` : ''}<h1 style="top:${q.top ? 21 : 8}%;height:${q.top ? 41 : 54}%;font-size:${big.size.toFixed(1)}cqw">${lines}</h1></div>`
      : `<div class="screen" style="background-image:url(/screen/night.jpg)"><p style="top:26%">${escape(t.gone)}</p></div>`
  }<p class="about">${escape(about)}</p><nav><a class="first" href="${to}">${escape(q ? t.go : t.own)}</a></nav></body></html>`
  return new Response(head ? null : page, {
    status: q ? 200 : 404,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff', 'referrer-policy': 'same-origin', 'content-security-policy': "default-src 'none'; img-src 'self'; font-src 'self'; style-src 'unsafe-inline'; base-uri 'none'" },
  })
}

// What the bot, the emails and their small page say about answers, in three languages. The
// first message and the first email never repeat what somebody wrote in the city, because
// nobody has read it yet and the address may be a stranger's.
import { escape, language } from './messagePage.js'

const words = {
  en: {
    quote: (text) => `“${text}”`,
    hello: 'You’ll hear from me here when somebody answers your message.\n\n/stop ends it.',
    old: 'This link doesn’t work any more. Open your message in the game and press the button again.',
    stopped: 'Done. No more notes about answers.',
    answered: 'Somebody answered your message',
    see: 'Read and answer',
    end: '/stop ends these notes.',
    subject: 'Hear about answers to your message?',
    asked: 'Somebody asked us to write here when their message in Barev, Yerevan! gets an answer. Is it you?',
    yes: 'Yes, write to me',
    not: 'If it isn’t you, do nothing. We won’t write again.',
    stop: 'Stop these emails',
    on: 'We’ll write when somebody answers your message.',
    off: 'Done. We won’t write about answers any more.',
    gone: 'This link doesn’t work any more.',
  },
  hy: {
    quote: (text) => `«${text}»`,
    hello: 'Կգրեմ այստեղ, երբ մեկը պատասխանի գրառմանդ։\n\n/stop՝ եթե այլևս պետք չէ։',
    old: 'Այս հղումն այլևս չի գործում։ Խաղում բացիր գրառումդ և նորից սեղմիր կոճակը։',
    stopped: 'Եղավ։ Պատասխանների մասին այլևս չեմ գրի։',
    answered: 'Գրառմանդ պատասխանել են',
    see: 'Կարդալ և պատասխանել',
    end: '/stop՝ եթե այլևս պետք չէ։',
    subject: 'Գրե՞նք, երբ գրառմանդ պատասխանեն',
    asked: 'Մեզ խնդրել են գրել այս հասցեին, երբ մեկը պատասխանի «Barev, Yerevan!» խաղում թողած գրառմանը։ Դո՞ւ ես խնդրել։',
    yes: 'Այո, գրեք ինձ',
    not: 'Եթե դու չես, ոչինչ մի արա։ Այլևս չենք գրի։',
    stop: 'Այլևս չգրել',
    on: 'Կգրենք, երբ մեկը պատասխանի գրառմանդ։',
    off: 'Եղավ։ Պատասխանների մասին այլևս չենք գրի։',
    gone: 'Այս հղումն այլևս չի գործում։',
  },
  ru: {
    quote: (text) => `«${text}»`,
    hello: 'Напишу сюда, когда кто-нибудь ответит на твою записку.\n\n/stop, если больше не нужно.',
    old: 'Эта ссылка больше не работает. Открой свою записку в игре и нажми кнопку ещё раз.',
    stopped: 'Готово. Больше не буду писать об ответах.',
    answered: 'На твою записку ответили',
    see: 'Прочитать и ответить',
    end: '/stop, если больше не нужно.',
    subject: 'Писать тебе, когда ответят на записку?',
    asked: 'Нас попросили писать на этот адрес, когда кто-нибудь ответит на записку в игре «Barev, Yerevan!». Это ты?',
    yes: 'Да, пишите мне',
    not: 'Если это не ты, ничего не делай. Больше мы не напишем.',
    stop: 'Больше не писать',
    on: 'Напишем, когда кто-нибудь ответит на твою записку.',
    off: 'Готово. Больше не будем писать об ответах.',
    gone: 'Эта ссылка больше не работает.',
  },
}
// `lang` can be the language of the game, or what a browser or Telegram says it speaks.
export const said = (lang) => ({ lang: language(lang), ...words[language(lang)] })

const button = (url, text) => `<p style="margin:24px 0"><a href="${escape(url)}" style="display:inline-block;padding:13px 24px;border-radius:24px;background:#ffcf50;color:#17202b;font-weight:700;text-decoration:none">${text}</a></p>`
const letter = (lang, inside) =>
  `<!doctype html><html lang="${lang}"><body style="margin:0;padding:28px 20px;background:#fff"><div style="max-width:480px;margin:0 auto;color:#17202b;font:16px/1.5 system-ui,-apple-system,'Segoe UI',Arial,sans-serif">${inside}</div></body></html>`
const small = 'margin:0;color:#5b6775;font-size:14px'

export function askMail(lang, url) {
  const t = said(lang)
  return {
    subject: t.subject,
    text: `${t.asked}\n\n${t.yes}: ${url}\n\n${t.not}`,
    html: letter(lang, `<p style="margin:0">${t.asked}</p>${button(url, t.yes)}<p style="${small}">${t.not}</p>`),
  }
}
export function answerMail({ lang, about, words, name }, url, stop) {
  const t = said(lang)
  return {
    subject: t.answered,
    text: `${t.answered}\n${t.quote(about)}\n\n${words}${name ? '\n' + name : ''}\n\n${t.see}: ${url}\n\n${t.stop}: ${stop}`,
    html: letter(
      lang,
      `<p style="margin:0 0 18px;color:#5b6775">${t.answered}<br>${t.quote(escape(about))}</p><p style="margin:0;font-size:20px;font-weight:700;overflow-wrap:anywhere">${escape(words)}</p>${name ? `<p style="margin:4px 0 0">${escape(name)}</p>` : ''}${button(url, t.see)}<p style="${small}"><a href="${escape(stop)}" style="color:#5b6775">${t.stop}</a></p>`,
    ),
  }
}
// kind: ask, on, off or gone.
export function notePage(kind, lang, nonce) {
  const t = said(lang)
  const press = (value, text, quiet = '') => `<form method="post"><button name="do" value="${value}"${quiet}>${text}</button></form>`
  const inside = { ask: `<p>${t.asked}</p>${press('yes', t.yes)}<small>${t.not}</small>`, on: `<p>${t.on}</p>${press('no', t.stop, ' class="quiet"')}`, off: `<p>${t.off}</p>`, gone: `<p>${t.gone}</p>` }[kind]
  return new Response(
    `<!doctype html><html lang="${t.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Barev, Yerevan!</title><link rel="icon" href="data:,">
<style nonce="${nonce}">body{display:grid;place-content:center;justify-items:center;gap:20px;min-height:100vh;margin:0;padding:20px;box-sizing:border-box;background:#101c2a;color:#fff;font:600 18px/1.45 Inter,system-ui,sans-serif;text-align:center}p{max-width:22em;margin:0;text-wrap:balance}small{max-width:26em;color:#b9c4d0;font-size:14.5px;font-weight:500}form{margin:0}button{min-height:48px;padding:0 26px;border:0;border-radius:24px;background:#ffcf50;color:#17202b;font:750 16px Inter,system-ui,sans-serif;cursor:pointer}button.quiet{background:#ffffff1f;color:#fff}a{color:#ffcf50}</style></head>
<body>${inside}<a href="/">yerevanbarev.com</a></body></html>`,
    {
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'no-store',
        'x-content-type-options': 'nosniff',
        // The address holds the code that stops the emails. It goes nowhere from here.
        'referrer-policy': 'no-referrer',
        'content-security-policy': `default-src 'none'; style-src 'nonce-${nonce}'; img-src data:; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`,
      },
    },
  )
}

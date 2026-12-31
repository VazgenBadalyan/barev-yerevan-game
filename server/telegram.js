// Sends every message that waits for a yes to one Telegram chat, with the buttons
// right under it. It is off until the site has the token of a bot, and it writes
// to nobody until that chat is connected on the approval page. See WISHES.md.
import { signNames } from '../src/signWays.js'
import { commentId, readSpot, wishId, wishLink } from '../src/wishLink.js'
import { code, digest } from './codes.js'
import { muteSays } from './mutes.js'

export const telegramLimits = {
  // /waiting sends this many at once.
  page: 5,
  // On a very busy day the chat gets a number instead of every message.
  busy: 30,
  every: 25,
  // So many notes change after one mute. The others change when they are pressed.
  redraw: 15,
  // How long the link that connects a chat works.
  link: 15 * 60000,
}
export const telegramTables = [
  'CREATE TABLE IF NOT EXISTS telegram (id INTEGER PRIMARY KEY, chat TEXT NOT NULL, code TEXT NOT NULL, until INTEGER NOT NULL)',
  // Which note in the chat shows which message. `under` is the message a comment answers.
  // telegram_removals holds the notes that still have to go. Their `photo` is 1 for a note
  // with a photo, and 2 more when the message was refused long ago (see `expire`).
  'CREATE TABLE IF NOT EXISTS telegram_removals (chat TEXT NOT NULL, note INTEGER NOT NULL, photo INTEGER NOT NULL, due INTEGER NOT NULL, PRIMARY KEY (chat, note))',
  'CREATE TABLE IF NOT EXISTS told (wish TEXT PRIMARY KEY, note INTEGER NOT NULL, photo INTEGER NOT NULL, under TEXT NOT NULL)',
]
const choices = {
  waiting: [['No', 'refused', 'danger'], ['Yes', 'shown', 'success']],
  shown: [['Take down', 'refused']],
  refused: [['Put it in the city', 'shown']],
}
const stands = { waiting: '', shown: '✅ In the city', refused: '🚫 Refused. Nobody else will see it.' }
// The second row of buttons: about the writer, not only about this one message.
const writer = (q) =>
  q.state === 'shown' ? [] : q.muted ? [['Unmute this writer', 'unmuted']] : q.mutable ? [[q.state === 'waiting' ? 'No, and mute this writer' : 'Mute this writer', 'muted']] : []
const unseen = '📷 It has a photo that Telegram did not take. Look at it on the approval page before you say yes.'
// A message shows everybody the profile photo of who signed in, so you see that one too.
const faces = { alone: '🙂 The photo is their profile photo.', beside: '🙂 Their profile photo will be beside it. It is on the approval page.' }
const gone = 'Its writer removed this message.'
const expired = '🚫 Erased, 30 days after a No.'
const help = 'New messages come here by themselves, with Yes and No under each one.\n\n/waiting shows everything that still needs an answer.'
// Where somebody left an email for updates, and the language of that page.
const from = { front: 'the front page', message: 'a shared message', about: 'the about page' }
const languages = { en: 'English', hy: 'Armenian', ru: 'Russian' }
const more = { inline_keyboard: [[{ text: 'Show them', callback_data: 'more' }]] }

// What visitors wrote is sent as plain text. Only the place of the bold words is marked.
export function card(q, home) {
  const lines = []
  if (q.reports) lines.push((q.reports === 1 ? '1 person' : q.reports + ' people') + ' reported this. It is hidden until you decide.', '')
  if (q.screen) lines.push('For the big screen on Republic Square:', '')
  else if (q.under) lines.push('Comment on: ' + (q.about || 'a message'), '')
  const before = lines.map((line) => line + '\n').join('')
  const name = (q.name || 'No name') + (q.via ? ' · signed in with ' + signNames[q.via] : '')
  const after = [q.screen ? '' : q.under ? name : name + ' · ' + (q.place || 'Yerevan'), q.unseen ? unseen : q.face && faces[q.photo ? 'beside' : 'alone'], stands[q.state], q.state === 'refused' && q.muted && '🔇 ' + muteSays(q)].filter(Boolean).join('\n\n')
  const buttons = [choices[q.state], writer(q)].filter((row) => row.length).map((row) => row.map(([text, to, style]) => ({ text, callback_data: to + ':' + q.id, ...(style && { style }) })))
  const spot = q.state === 'shown' && q.at && home?.startsWith('https:') && readSpot(q.at.split(','))
  if (spot) buttons.push([{ text: 'See it in the city', url: wishLink(home + '/', { ...q, spot }) }])
  return {
    text: before + q.wish + '\n' + after,
    entities: [{ type: 'bold', offset: before.length, length: q.wish.length }],
    reply_markup: { inline_keyboard: buttons },
  }
}

// cards(field, value or values, limit) → messages, settle(id, state) → true when it changed,
// mute(id) → { refused } or { error }, unmute(id) → true when it changed,
// picture(id) → the bytes of the photo in it, or else of its writer,
// heard(text, chat, language) → what the bot answers to anybody else, or nothing
export function telegramBot({ token, db, salt, now, cards, settle, mute, unmute, picture, heard = () => '', ask = (...q) => fetch(...q) }) {
  async function call(method, body) {
    let answer
    try {
      const form = body instanceof FormData
      const response = await ask(`https://api.telegram.org/bot${token}/${method}`, {
        method: 'POST',
        ...(form ? { body } : { body: JSON.stringify(body), headers: { 'content-type': 'application/json' } }),
        signal: AbortSignal.timeout(15000),
      })
      answer = await response.json()
    } catch {
      // The address holds the token, so nothing about the request goes into a log.
      throw new Error(method + ': Telegram did not answer')
    }
    if (!answer.ok) throw Object.assign(new Error(method + ': ' + answer.description), { refused: answer.error_code === 400, blocked: answer.error_code === 403 })
    return answer.result
  }
  const quiet = (promise) => promise.catch(() => null)
  // The name of the bot never changes while this server runs. Keep only the finished answer:
  // on Cloudflare a question somebody else asked may never end, when they have left.
  let known = ''
  const named = async () => (known ||= (await call('getMe', {})).username)
  const secret = async () => (await digest([salt, 'telegram', token].join(' '))).slice(0, 48)
  const row = async () => (await db.all('SELECT chat, code, until FROM telegram WHERE id = 1'))[0] || { chat: '', code: '', until: 0 }
  const chat = async () => (await row()).chat
  const say = (chat_id, text, reply_markup) => call('sendMessage', { chat_id, text, ...(reply_markup && { reply_markup }) })
  const waiting = async () => {
    const [{ n }] = await db.all("SELECT (SELECT COUNT(*) FROM wishes WHERE state = 'waiting') + (SELECT COUNT(*) FROM comments WHERE state = 'waiting') AS n")
    return Number(n)
  }

  // Takes the words and the buttons out of a note, and leaves one line in their place.
  async function blank(at, photo, words) {
    try {
      await call(photo ? 'editMessageCaption' : 'editMessageText', { ...at, [photo ? 'caption' : 'text']: words })
    } catch (edit) {
      if (!edit.refused || !/message (is not modified|to edit not found)/i.test(edit.message)) throw edit
    }
  }
  async function erase(chat_id, { note, photo }) {
    const at = { chat_id, message_id: note }
    // A refused note stays, so the chat still shows that there was a No.
    if (photo & 2) return blank(at, photo & 1, expired)
    try {
      await call('deleteMessage', at)
    } catch (error) {
      if (!error.refused) throw error
      if (/message to delete not found/i.test(error.message)) return
      // Older notes can only be edited. A temporary outage must never count as removal.
      await blank(at, photo, gone)
    }
  }
  async function wipe(to, item) {
    if (!item.note) return
    try {
      await erase(to, item)
    } catch {
      await db.run('INSERT OR IGNORE INTO telegram_removals VALUES (?, ?, ?, ?)', to, item.note, item.photo ? 1 : 0, now() + 60000)
    }
  }
  // One message has one note in the chat, so a second one replaces the first.
  async function send(chat_id, q) {
    const [old] = await db.all('SELECT note, photo FROM told WHERE wish = ?', q.id)
    const words = (q) => {
      const { text, entities, reply_markup } = card(q)
      return call('sendMessage', { chat_id, text, entities, reply_markup, link_preview_options: { is_disabled: true } })
    }
    const withPhoto = async () => {
      const { text, entities, reply_markup } = card(q)
      const form = new FormData()
      for (const [name, value] of Object.entries({ chat_id, caption: text, caption_entities: JSON.stringify(entities), reply_markup: JSON.stringify(reply_markup) })) form.set(name, value)
      form.set('photo', new Blob([await picture(q.id)], { type: 'image/jpeg' }), 'photo.jpg')
      return call('sendPhoto', form)
    }
    let photo = !!(q.photo || q.face)
    const sent = await (photo ? withPhoto() : words(q)).catch((error) => {
      // One photo Telegram does not like must not hold up everything after it.
      if (!photo || !error.refused) throw error
      photo = false
      return words({ ...q, unseen: true })
    })
    await db.run('INSERT OR REPLACE INTO told (wish, note, photo, under) VALUES (?, ?, ?, ?)', q.id, sent.message_id, photo ? 1 : 0, q.under)
    if (old) await wipe(chat_id, old)
  }
  // Sends what was not sent yet. When Telegram misses one, the next message brings both.
  async function tell(urgent) {
    const to = await chat()
    if (!to) return
    if (urgent) {
      const [q] = await cards('id', urgent, 1)
      return q && send(to, q)
    }
    const n = await waiting()
    if (n > telegramLimits.busy) {
      if ((n - telegramLimits.busy) % telegramLimits.every === 1) await say(to, n + ' messages are waiting, so I stopped sending each one.', more)
      return
    }
    const fresh = await db.all(
      `SELECT id FROM (SELECT id, made FROM wishes WHERE state = 'waiting' UNION ALL SELECT id, made FROM comments WHERE state = 'waiting')
       WHERE id NOT IN (SELECT wish FROM told) ORDER BY made, id LIMIT ?`,
      telegramLimits.page,
    )
    for (const { id } of fresh) {
      // Two visitors can write in the same second. Only one of them sends it.
      if (!(await db.run("INSERT OR IGNORE INTO told (wish, note, photo, under) VALUES (?, 0, 0, '')", id))) continue
      try {
        const [q] = await cards('id', id, 1)
        if (q) await send(to, q)
      } catch (error) {
        await db.run('DELETE FROM told WHERE wish = ? AND note = 0', id)
        throw error
      }
    }
  }
  async function show(to) {
    const n = await waiting()
    if (!n) return say(to, 'Nothing is waiting.')
    for (const q of await cards('state', 'waiting', telegramLimits.page)) await send(to, q)
    if (n > telegramLimits.page) await say(to, n - telegramLimits.page + ' more after these.', more)
  }
  // The note says what was decided, also when that happened on the approval page.
  async function redraw(id, home, note, chat_id) {
    chat_id ||= await chat()
    if (!chat_id) return
    if (!note) [note] = await db.all('SELECT note, photo FROM told WHERE wish = ? AND note > 0', id)
    if (!note) return
    const [q] = await cards('id', id, 1)
    return repaint(chat_id, note, q, home)
  }
  async function repaint(chat_id, note, q, home) {
    if (!q) return wipe(chat_id, note)
    const { text, entities, reply_markup } = card(q, home)
    const at = { chat_id, message_id: note.note, reply_markup }
    if (note.photo) await quiet(call('editMessageCaption', { ...at, caption: text, caption_entities: entities }))
    else await quiet(call('editMessageText', { ...at, text, entities, link_preview_options: { is_disabled: true } }))
  }
  // A mute can refuse many at once. Telegram takes about 20 changes a minute in one chat.
  async function redrawAll(ids, home) {
    const chat_id = await chat(),
      some = ids.slice(0, telegramLimits.redraw)
    if (!chat_id || !some.length) return
    const notes = await db.all(`SELECT wish, note, photo FROM told WHERE note > 0 AND wish IN (${some.map(() => '?').join(',')}) ORDER BY note`, ...some)
    if (!notes.length) return
    const found = new Map((await cards('id', some, some.length)).map((q) => [q.id, q]))
    for (const note of notes) await repaint(chat_id, note, found.get(note.wish), home)
  }
  // Keep deleted threads in told until their Telegram ids are safely queued.
  // The timer also finds deletions interrupted before the background task ran.
  async function collect(to) {
    if (!to) return
    const gone = 'NOT EXISTS (SELECT 1 FROM wishes WHERE id = told.wish) AND NOT EXISTS (SELECT 1 FROM comments WHERE id = told.wish)'
    await db.run(`INSERT OR IGNORE INTO telegram_removals (chat, note, photo, due)
      SELECT ?, note, photo, 0 FROM told WHERE note > 0 AND ${gone}`, to)
    await db.run(`DELETE FROM told WHERE ${gone} AND (note = 0 OR note IN (SELECT note FROM telegram_removals WHERE chat = ?))`, to)
  }
  // What was refused before `then` is about to be erased, with the comments under it. That
  // is not the writer's doing, so `collect` must not find these notes. `forget` in wishes.js
  // calls this first.
  async function expire(then) {
    const old = `SELECT id FROM wishes WHERE state = 'refused' AND decided < ? UNION ALL SELECT id FROM comments
      WHERE (state = 'refused' AND decided < ?) OR wish IN (SELECT id FROM wishes WHERE state = 'refused' AND decided < ?)`
    await db.run(`INSERT OR IGNORE INTO telegram_removals (chat, note, photo, due)
      SELECT telegram.chat, note, photo + 2, 0 FROM told JOIN telegram ON telegram.chat <> '' WHERE note > 0 AND wish IN (${old})`, then, then, then)
    await db.run(`DELETE FROM told WHERE wish IN (${old})`, then, then, then)
  }
  async function remove() {
    await collect(await chat())
    // Cover five groups of four requests, each with up to two 15-second calls.
    // Only the owner of this lease can acknowledge these rows after an interruption.
    const lease = now() + 180000
    const items = await db.all(`UPDATE telegram_removals SET due = ? WHERE rowid IN
      (SELECT rowid FROM telegram_removals WHERE due <= ? ORDER BY due, note LIMIT 20)
      RETURNING rowid AS id, chat, note, photo`, lease, now())
    const done = []
    for (let i = 0; i < items.length; i += 4) {
      await Promise.all(items.slice(i, i + 4).map(async (item) => {
        try {
          await erase(item.chat, item)
          done.push(item.id)
        } catch {
          // The next scheduled run can retry after the lease expires.
        }
      }))
    }
    if (done.length) await db.run(`DELETE FROM telegram_removals WHERE due = ? AND rowid IN (${done.map(() => '?').join(',')})`, lease, ...done)
  }

  async function pressed({ id, data = '', message }, home) {
    const to = String(message?.chat?.id ?? '')
    if (!to || to !== (await chat())) return quiet(call('answerCallbackQuery', { callback_query_id: id }))
    const answer = (text = '') => quiet(call('answerCallbackQuery', { callback_query_id: id, text }))
    if (data === 'more') {
      await answer()
      await quiet(call('deleteMessage', { chat_id: to, message_id: message.message_id }))
      return show(to)
    }
    const [state, which = ''] = data.split(':')
    if (!['shown', 'refused', 'muted', 'unmuted'].includes(state) || !(wishId(which) || commentId(which))) return answer()
    let text = 'That did not work. Press it again.',
      others = []
    try {
      if (state === 'muted') {
        const { error, refused = [] } = await mute(which)
        others = refused.filter((id) => id !== which)
        text = error || 'Refused and muted.' + (others.length ? ` ${others.length} more from this writer refused too.` : '')
      } else if (state === 'unmuted') text = (await unmute(which)) ? 'Unmuted. New messages come to you again.' : 'This writer is not muted.'
      else text = (await settle(which, state)) ? (state === 'shown' ? 'It’s in the city.' : 'Refused.') : gone
    } finally {
      await answer(text)
    }
    await redraw(which, home, { note: message.message_id, photo: !!message.photo }, to)
    await redrawAll(others, home)
  }
  async function written({ chat: from, from: person, text = '' }) {
    const to = String(from?.id ?? ''),
      now_ = await row()
    const key = /^\/start ([0-9a-z]{24})$/.exec(text)?.[1]
    if (key && from.type === 'private' && now_.code && now() < now_.until && (await digest(salt + key)) === now_.code) {
      if (now_.chat && now_.chat !== to) await collect(now_.chat)
      await db.run("UPDATE telegram SET chat = ?, code = '', until = 0 WHERE id = 1", to)
      if (now_.chat && now_.chat !== to) {
        await db.run('DELETE FROM told')
        await quiet(say(now_.chat, 'Messages go to another chat from now on.'))
      }
      await quiet(call('setMyCommands', { commands: [{ command: 'waiting', description: 'Show what needs an answer' }], scope: { type: 'chat', chat_id: to } }))
      await say(to, 'Connected. ' + help)
      return (await waiting()) ? show(to) : undefined
    }
    // Somebody who wants to hear about answers to their own message, or wants it to stop.
    const reply = to && from.type === 'private' && (await heard(text, to, person?.language_code))
    if (reply) return say(to, reply)
    // Anybody can find a bot. Otherwise it answers only the chat that was connected.
    if (!to || to !== now_.chat) return
    return /^\/waiting\b/.test(text) ? show(to) : say(to, help)
  }

  // Somebody wants news about the city. True once the chat has the email.
  async function signUp(q) {
    const to = await chat()
    if (!to) return false
    const title = 'New sign-up for updates',
      place = Object.hasOwn(from, q.from) ? from[q.from] : 'the site'
    const text = `✉️ ${title}\n${q.email}\nFrom ${place}${Object.hasOwn(languages, q.lang) ? ', in ' + languages[q.lang] : ''}`
    await call('sendMessage', { chat_id: to, text, entities: [{ type: 'bold', offset: 3, length: title.length }], link_preview_options: { is_disabled: true } })
    return true
  }

  return {
    tell,
    signUp,
    redrawAll,
    remove,
    expire,
    // For notes about answers: a link that opens the bot, and one message to one person.
    link: async (start) => `https://t.me/${await named()}?start=${start}`,
    write: (q) => call('sendMessage', q),
    state: async () => ((await chat()) ? 'on' : 'ready'),
    // What Telegram calls when somebody presses a button or writes to the bot.
    async hear(request, home) {
      const sent = request.headers.get('x-telegram-bot-api-secret-token') || ''
      if ((await digest(salt + sent)) !== (await digest(salt + (await secret())))) return false
      try {
        const update = await request.json()
        if (update.callback_query) await pressed(update.callback_query, home)
        else if (update.message) await written(update.message)
      } catch (error) {
        // Telegram repeats what fails, and a repeat would fail again.
        console.error('Telegram', error.message)
      }
      return true
    },
    // Points the bot at this site and gives the link that connects one chat.
    async connect(home) {
      const { username } = await call('getMe', {})
      await call('setWebhook', { url: home + '/wishes/telegram', secret_token: await secret(), allowed_updates: ['message', 'callback_query'], max_connections: 4, drop_pending_updates: true })
      await quiet(call('setMyCommands', { commands: [{ command: 'stop', description: 'No more notes about answers' }] }))
      const key = code(24)
      await db.run(
        "INSERT INTO telegram (id, chat, code, until) VALUES (1, '', ?, ?) ON CONFLICT (id) DO UPDATE SET code = excluded.code, until = excluded.until",
        ...[await digest(salt + key), now() + telegramLimits.link],
      )
      return `https://t.me/${username}?start=${key}`
    },
    async disconnect() {
      const to = await chat()
      await collect(to)
      await db.run('DELETE FROM telegram')
      await db.run('DELETE FROM told')
      await quiet(call('deleteWebhook', {}))
      if (to) await quiet(say(to, 'Disconnected. New messages wait on the approval page.'))
    },
  }
}

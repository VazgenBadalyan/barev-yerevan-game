// The wishes people leave in the city. A new wish waits until somebody approves
// it. Until then nobody else can read it. The same code runs beside `npm run dev`
// and on a host: it needs only a small SQL database and a web request.
import { begin, languageOf, languages, readText, skies, startOf, wishOf } from '../src/bigScreenWishes.js'
import { insideApp } from '../src/signWays.js'
import { onAragats } from '../src/aragatsSpot.js'
import { commentId, packSpot, readSpot, tidy, tidyComment, tidyWish, wishId, wishLink } from '../src/wishLink.js'
import { answerNotes, isEmail, noteTables } from './answerNotes.js'
import { approvePage } from './approvePage.js'
import { code, digest } from './codes.js'
import { atOnce, named } from './firstNames.js'
import { cleanJpeg, fromText, toText } from './jpeg.js'
import { language, messagePage } from './messagePage.js'
import { nearestView } from '../src/nearestView.js'
import { screenPage } from './screenPage.js'
import { muteBook, muteSays, muteTables } from './mutes.js'
import { countedTable, savedCount } from './savedCount.js'
import { signDesk, signLimits, signedPage } from './signIn.js'
import { telegramBot, telegramTables } from './telegram.js'

const day = 86400000
export const limits = {
  // For one internet connection. No person writes this many, and many phones can share
  // one. It only keeps a script from filling the waiting list for everybody.
  perDay: 200,
  commentsPerDay: 40,
  // Nobody can fill the list forever.
  waiting: 2000,
  heartsPerDay: 400,
  // Emails for updates: from one internet connection, and in one day altogether.
  emailsPerPerson: 40,
  emails: 300,
  photosPerDay: 8,
  // The size of one photo, and how many the city keeps.
  photoBytes: 220000,
  photoSide: 1600,
  photos: 1200,
  // The newest comments under one message.
  comments: 30,
  // This many different people take a wish down until it is checked again.
  reports: 3,
  // A photo shows real people, so one report hides it until you look again.
  photoReports: 1,
  // Messages for the big screen from one internet connection in a day. Many phones share one.
  screenPerDay: 200,
  // How many of them can be own words, because somebody has to read each one: from one
  // connection, and from one browser.
  screenWordsPerDay: 120,
  screenWordsEach: 20,
  // The newest messages on it, and how many of them one browser and one connection can have.
  screen: 24,
  screenEach: 4,
  screenLine: 12,
  // A player hears about this many of their own messages at once.
  news: 20,
  // Near one spot, and in the whole city. The choice changes every day.
  nearby: 4,
  shown: 400,
}
const states = ['waiting', 'shown', 'refused']
// What a message on the big screen has where a comment has the one it answers.
const onScreen = 'screen'
const tables = [
  `CREATE TABLE IF NOT EXISTS wishes (id TEXT PRIMARY KEY, wish TEXT NOT NULL, name TEXT NOT NULL,
    place TEXT NOT NULL, at TEXT NOT NULL, state TEXT NOT NULL, made INTEGER NOT NULL,
    decided INTEGER NOT NULL, lock TEXT NOT NULL, who TEXT NOT NULL)`,
  'CREATE INDEX IF NOT EXISTS wishes_state ON wishes (state, made)',
  'CREATE INDEX IF NOT EXISTS wishes_who ON wishes (who)',
  `CREATE TABLE IF NOT EXISTS comments (id TEXT PRIMARY KEY, wish TEXT NOT NULL, words TEXT NOT NULL,
    name TEXT NOT NULL, state TEXT NOT NULL, made INTEGER NOT NULL, decided INTEGER NOT NULL,
    lock TEXT NOT NULL, who TEXT NOT NULL)`,
  'CREATE INDEX IF NOT EXISTS comments_wish ON comments (wish, state, made)',
  'CREATE INDEX IF NOT EXISTS comments_state ON comments (state, made)',
  'CREATE INDEX IF NOT EXISTS comments_who ON comments (who)',
  'CREATE TABLE IF NOT EXISTS hearts (wish TEXT NOT NULL, me TEXT NOT NULL, made INTEGER NOT NULL, who TEXT NOT NULL, PRIMARY KEY (wish, me))',
  'CREATE INDEX IF NOT EXISTS hearts_who ON hearts (who)',
  'CREATE TABLE IF NOT EXISTS photos (wish TEXT PRIMARY KEY, data TEXT NOT NULL, wide INTEGER NOT NULL, tall INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS reports (wish TEXT NOT NULL, who TEXT NOT NULL, PRIMARY KEY (wish, who))',
  // Which messages and comments came from somebody who had signed in, with a copy of their
  // photo. The first column has the id of either one.
  'CREATE TABLE IF NOT EXISTS signed (comment TEXT PRIMARY KEY, via TEXT NOT NULL, face TEXT NOT NULL)',
  // A code made from each email that asked for updates, so that one is not sent twice.
  // The email itself goes to the chat and is not kept here.
  'CREATE TABLE IF NOT EXISTS signup_claims (code TEXT PRIMARY KEY, owner TEXT NOT NULL, until INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS signups (code TEXT PRIMARY KEY, who TEXT NOT NULL, made INTEGER NOT NULL)',
]

// One home can use many IPv6 addresses. The first half stays the same.
const connection = (ip) => (ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip)

// A quick mix of the wish and the date: the same all day, different tomorrow.
function shuffle(text) {
  let n = 2166136261
  for (let i = 0; i < text.length; i++) n = Math.imul(n ^ text.charCodeAt(i), 16777619)
  n = Math.imul(n ^ (n >>> 15), 2246822507)
  return (n ^ (n >>> 13)) >>> 0
}
// Popular places get many wishes. Show a few of them and change them daily.
// Those approved in the last day come first, so people can find a new one.
export function pick(rows, now) {
  const today = Math.floor(now / day),
    near = new Map(),
    chosen = []
  const order = rows
    .map((q) => ({ q, late: now - q.decided < day ? 0 : 1, n: shuffle(q.id + today) }))
    .sort((a, b) => a.late - b.late || a.n - b.n)
  for (const { q } of order) {
    if (chosen.length === limits.shown) break
    const at = q.at.split(',').map(Number)
    const cell = Math.round(at[0] / 60) + ',' + Math.round(at[1] / 60)
    const n = near.get(cell) || 0
    if (n === limits.nearby) continue
    near.set(cell, n + 1)
    chosen.push([q.id, ...at, ...(q.photo ? ['photo'] : [])])
  }
  return chosen
}

// db: { all(sql, ...values) → rows, run(sql, ...values) → number of rows changed }
// first: gives a message that came with the game as { wish, name, place }, or nothing.
// telegram: the token of a bot that brings new messages to a chat, or nothing.
// counts: { host, key } of the visit counts, or nothing. ask: how to reach other servers.
// signIn: { google: { id, secret }, telegram: { id, secret } }, or nothing.
// privacy: the address of a page that says what is kept, or nothing.
// mail: how to send one email (see answerNotes.js), or nothing.
export function wishServer({ db, key, salt, now = Date.now, first: builtIn = () => null, telegram, counts, signIn, privacy, mail, ask }) {
  if (!key || key.length < 16) throw new Error('The approval key needs at least 16 characters')
  const mutes = muteBook({ db, salt, now })
  const desk = signDesk({ keys: signIn, salt, now, ask })
  const catchUp = counts?.key ? savedCount({ db, place: counts, post: ask }) : null
  let ready,
    pins = null,
    greetings = null
  const setup = () =>
    (ready ??= (async () => {
      // Only what is not there yet. A free host allows 50 questions to the database in one
      // request, and creating every table again would use a third of them.
      const there = new Set((await db.all("SELECT name FROM sqlite_master WHERE type IN ('table', 'index')")).map((q) => q.name))
      for (const sql of [...tables, ...muteTables, ...(telegram ? telegramTables : []), ...(notes ? noteTables : []), ...(catchUp ? [countedTable] : [])])
        if (!there.has(/IF NOT EXISTS (\w+)/.exec(sql)[1])) await db.run(sql)
    })().catch((error) => {
      ready = null
      throw error
    }))
  const count = async (sql, ...values) => (await db.all('SELECT COUNT(*) AS n FROM ' + sql, ...values))[0].n

  const json = (value, status = 200, headers = {}) =>
    new Response(JSON.stringify(value), {
      status,
      headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers },
    })
  const sorry = (status, error) => json({ error }, status)
  async function body(request, most = 4000) {
    if (Number(request.headers.get('content-length')) > most) return null
    const text = await request.text()
    if (text.length > most) return null
    try {
      return JSON.parse(text)
    } catch {
      return null
    }
  }

  async function list() {
    // Keep the last answer for a minute. Most visitors ask for the same thing.
    if (!pins || now() - pins.made > 60000)
      pins = {
        made: now(),
        list: pick(await db.all("SELECT id, at, decided, EXISTS (SELECT 1 FROM photos WHERE wish = wishes.id) AS photo FROM wishes WHERE state = 'shown' ORDER BY decided DESC LIMIT 1000"), now()),
      }
    return json(pins.list, 200, { 'cache-control': 'public, max-age=60' })
  }
  // A few of them with their words, for people who wait for the city to open. Only
  // those with a name and a city, and long enough to say something.
  async function welcome() {
    if (!greetings || now() - greetings.made > 60000) {
      const rows = await db.all("SELECT wish, name FROM wishes WHERE state = 'shown' AND name LIKE '%_,_%' AND name <> 'Your name, City' AND LENGTH(wish) BETWEEN 12 AND 90 ORDER BY decided DESC, id LIMIT 24")
      greetings = { made: now(), list: rows.map(({ wish, name }) => ({ wish, name })) }
    }
    return json(greetings.list, 200, { 'cache-control': 'public, max-age=60' })
  }
  // Once a day has passed, forget who sent what, and drop what was refused long ago.
  async function forget() {
    const old = now() - 30 * day
    if (bot) await bot.expire(old)
    for (const table of ['wishes', 'comments']) {
      await db.run(`UPDATE ${table} SET who = '' WHERE who <> '' AND made < ?`, now() - 2 * day)
      await db.run(`DELETE FROM ${table} WHERE state = 'refused' AND decided < ?`, old)
    }
    await db.run("UPDATE hearts SET who = '' WHERE who <> '' AND made < ?", now() - 2 * day)
    // Nobody will look at a refused photo again, so it goes after a day.
    await db.run("DELETE FROM photos WHERE wish IN (SELECT id FROM wishes WHERE state = 'refused' AND decided < ?)", now() - day)
    for (const table of ['wishes', 'comments'])
      await db.run(`UPDATE signed SET face = '' WHERE face <> '' AND comment IN (SELECT id FROM ${table} WHERE state = 'refused' AND decided < ?)`, now() - day)
    for (const table of ['comments', 'hearts', 'photos'])
      await db.run(`DELETE FROM ${table} WHERE wish LIKE 'w%' AND wish NOT IN (SELECT id FROM wishes)`)
    await db.run("DELETE FROM hearts WHERE wish LIKE 'c%' AND wish NOT IN (SELECT id FROM comments)")
    await db.run('DELETE FROM signed WHERE comment NOT IN (SELECT id FROM wishes UNION ALL SELECT id FROM comments)')
    await db.run('DELETE FROM signups WHERE made < ?', now() - 2 * day)
    await mutes.forget()
    if (notes) await notes.forget()
    if (catchUp) await db.run('DELETE FROM counted WHERE id NOT IN (SELECT id FROM wishes UNION ALL SELECT id FROM comments)')
  }
  const tooMany = 'Too many messages are waiting to be read. Try again tomorrow.'
  const crowded = async () => (await count("wishes WHERE state = 'waiting'")) + (await count("comments WHERE state = 'waiting'")) >= limits.waiting
  // A new message waits for its yes. One from a muted writer is refused at once, and its
  // writer gets the same answer as everybody.
  async function receive(id, ip, me) {
    const writer = await mutes.writer(connection(ip), me),
      stopped = await mutes.stops(writer)
    await mutes.keep(id, writer, stopped)
    return stopped ? { state: 'refused', decided: now() } : { state: 'waiting', decided: 0 }
  }
  // Who signed in, null without a card, and false when the card is no good any more.
  const signer = async (sent) => (sent.card ? (await desk.open(sent.card, sent.face)) || false : null)
  const signedOut = 'You were signed out. Sign in again, or write your name.'
  // A message or a comment and who wrote it belong together. Without one there is no other.
  async function sign(id, by, table) {
    if (!by) return
    try {
      await db.run('INSERT INTO signed (comment, via, face) VALUES (?, ?, ?)', id, by.via, by.face)
    } catch (error) {
      await db.run(`DELETE FROM ${table} WHERE id = ?`, id)
      throw error
    }
  }
  async function add(request, who, ip) {
    const sent = await body(request, (limits.photoBytes + signLimits.photoBytes) * 1.4 + 4000)
    const { photo: picture, me, card, face, ...rest } = Object(sent)
    const by = await signer({ card, face })
    if (by === false) return sorry(401, signedOut)
    // Somebody who signed in has the name from there, and not one they typed.
    const q = tidyWish(by ? { ...rest, name: by.name } : rest),
      spot = readSpot(rest.at)
    if (!q.wish || !spot || JSON.stringify(rest).length > 4000) return sorry(400, 'Write something first.')
    const photo = picture && cleanJpeg(fromText(String(picture)))
    if (picture && (!photo || photo.bytes.length > limits.photoBytes || Math.max(photo.wide, photo.tall) > limits.photoSide))
      return sorry(400, 'This photo did not work. Try another one.')
    await forget()
    if ((await count('wishes WHERE who = ?', who)) >= limits.perDay)
      return sorry(429, 'That’s enough messages for one day. Come back tomorrow.')
    if (await crowded()) return sorry(503, tooMany)
    if (photo && (await count('photos JOIN wishes ON wishes.id = photos.wish WHERE wishes.who = ?', who)) >= limits.photosPerDay)
      return sorry(429, 'That’s enough photos for one day. Send this one tomorrow, or only the words.')
    if (photo && (await count('photos')) >= limits.photos) return sorry(503, 'There is no room for more photos right now. Send only the words.')
    const id = 'w_' + code(10),
      lock = code(24),
      { state, decided } = await receive(id, ip, me)
    await db.run(
      'INSERT INTO wishes (id, wish, name, place, at, state, made, decided, lock, who) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ...[id, q.wish, q.name, q.place, packSpot(spot).join(','), state, now(), decided, await digest(lock), who],
    )
    if (photo)
      try {
        await db.run('INSERT INTO photos (wish, data, wide, tall) VALUES (?, ?, ?, ?)', id, toText(photo.bytes), photo.wide, photo.tall)
      } catch (error) {
        // The writer sends it again, so do not keep half of it.
        await db.run('DELETE FROM wishes WHERE id = ?', id)
        throw error
      }
    try {
      await sign(id, by, 'wishes')
    } catch (error) {
      await db.run('DELETE FROM photos WHERE wish = ?', id)
      throw error
    }
    // Only this answer carries the lock. It lets the writer remove the wish.
    return json({ id, lock }, 201)
  }
  async function read(id) {
    const [q] = await db.all(
      "SELECT id, wishes.wish, name, place, at, wide, tall, via, face <> '' AS face FROM wishes LEFT JOIN photos ON photos.wish = wishes.id LEFT JOIN signed ON signed.comment = wishes.id WHERE id = ? AND state = 'shown'",
      id,
    )
    if (!q) return sorry(404, 'This message is not in the city.')
    const { wide, tall, via, face, ...words } = q
    return json({ ...words, at: q.at.split(',').map(Number), ...(wide ? { photo: [wide, tall] } : {}), ...known({ via, face }) })
  }
  // A photo is for everybody once its message has a yes. Before that only the
  // writer and the person who decides can see it.
  async function photo(id, request, always) {
    const lock = await digest(request.headers.get('x-wish-lock') || '')
    const [q] = await db.all('SELECT data, state, lock FROM photos JOIN wishes ON wishes.id = photos.wish WHERE wishes.id = ?', id)
    if (!q || !(always || q.state === 'shown' || q.lock === lock)) return sorry(404, 'This photo is not in the city.')
    return new Response(fromText(q.data), {
      headers: { 'content-type': 'image/jpeg', 'x-content-type-options': 'nosniff', 'cache-control': q.state === 'shown' && !always ? 'public, max-age=300' : 'no-store' },
    })
  }
  // What everybody may know about a writer who had signed in.
  const known = ({ via, face }) => ({ ...(via ? { signed: true } : {}), ...(Number(face) ? { face: true } : {}) })
  // The face beside a message or a comment, for everybody once that has its yes.
  async function face(id, always) {
    const [q] = commentId(id)
      ? await db.all("SELECT face, state, comments.wish AS parent FROM signed JOIN comments ON comments.id = signed.comment WHERE comment = ? AND face <> ''", id)
      : await db.all("SELECT face, state, '' AS parent FROM signed JOIN wishes ON wishes.id = signed.comment WHERE comment = ? AND face <> ''", id)
    if (!q || (!always && (q.state !== 'shown' || (q.parent && !(await isShown(q.parent)))))) return sorry(404, 'This photo is not in the city.')
    return new Response(fromText(q.face), { headers: { 'content-type': 'image/jpeg', 'x-content-type-options': 'nosniff', 'cache-control': 'no-store' } })
  }
  const isShown = async (id) => !!builtIn(id) || !!(await count("wishes WHERE id = ? AND state = 'shown'", id))
  // A friend can answer from a link before the message itself has its yes.
  const isHere = async (id) => !!builtIn(id) || !!(await count("wishes WHERE id = ? AND state <> 'refused'", id))
  // Anybody can put any words in a link. They count only when the message in the city
  // has the same ones. The words that were asked about are not kept.
  async function sameWords(id, request) {
    const q = tidyWish(await body(request))
    const [own] = builtIn(id) ? [tidyWish(builtIn(id))] : await db.all("SELECT wish, name, place FROM wishes WHERE id = ? AND state <> 'refused'", id)
    return json({ same: !!own && ['wish', 'name', 'place'].every((k) => own[k] === q[k]) })
  }
  // The hearts under a message, and what people said, the oldest first.
  async function talk(id) {
    const rows = await db.all(
      `SELECT id, words, name, (SELECT COUNT(*) FROM hearts WHERE hearts.wish = comments.id) AS hearts, via, face <> '' AS face
       FROM comments LEFT JOIN signed ON signed.comment = comments.id WHERE wish = ? AND state = 'shown' ORDER BY made DESC, id LIMIT ?`,
      ...[id, limits.comments],
    )
    const comments = rows.reverse().map(({ hearts, via, face, ...q }) => ({ ...q, ...(Number(hearts) ? { hearts: Number(hearts) } : {}), ...known({ via, face }) }))
    return { hearts: Number(await count('hearts WHERE wish = ?', id)), comments }
  }
  // What a shared link opens. A message without its yes shows no words from here. The
  // link itself may carry them, and then the page asks whether they are the real ones.
  async function card(id, request, home) {
    const [found] = await db.all(
      "SELECT id, wishes.wish, name, place, at, state, wide, tall, via, face <> '' AS face FROM wishes LEFT JOIN photos ON photos.wish = wishes.id LEFT JOIN signed ON signed.comment = wishes.id WHERE id = ?",
      id,
    )
    const shown = found?.state === 'shown',
      given = builtIn(id)
    // The page of a muted writer says for good that the message is on its way.
    const waits = found?.state === 'waiting' || (found?.state === 'refused' && (await mutes.caught(id)))
    const message = shown
      ? { id, wish: found.wish, name: found.name, place: found.place, ...(found.wide ? { photo: [found.wide, found.tall] } : {}), ...known(found) }
      : given
        ? { id, ...tidyWish(given) }
        : waits
          ? { id }
          : null
    const spot = message && found ? readSpot(found.at.split(',')) : null
    return messagePage({
      message,
      view: nearestView(spot),
      high: !!spot && onAragats(spot),
      carried: !shown && !given,
      talk: shown || given ? await talk(id) : { hearts: 0, comments: [] },
      others: await db.all("SELECT id, wish, name, place FROM wishes WHERE state = 'shown' AND id <> ? ORDER BY decided DESC, id LIMIT 3", id),
      spotLink: shown ? wishLink(home, { ...found, spot }).slice(home.length) : '',
      home,
      lang: language(request.headers.get('accept-language')),
      counts: counts?.host,
      // The page leaves for Google and comes back. Inside another app Google refuses.
      signs: insideApp(request.headers.get('user-agent')) ? desk.on.filter((way) => way !== 'google') : desk.on,
      updates: !!bot && (await bot.state()) === 'on',
      privacy,
      nonce: code(24),
    })
  }
  // Which ways to sign in this city has. People can also comment while the message itself
  // waits for its yes, so that answer says it too.
  const doors = desk.on.length ? { sign: desk.on } : {}
  async function comments(id) {
    return (await isShown(id)) ? json({ ...(await talk(id)), ...doors }) : json({ error: 'This message is not in the city.', ...doors }, 404)
  }
  // The same for all of one player's own messages, in one question.
  async function news(url) {
    const ids = [...new Set((url.searchParams.get('of') || '').split(',').filter(wishId))].slice(0, limits.news)
    const found = []
    for (const id of ids) if (await isShown(id)) found.push([id, { ...(await talk(id)), ...doors }])
    return json(found)
  }
  // One heart from each browser, for a message or a comment. Only a code made for this
  // one is kept, so nobody can see what else the same person liked.
  async function heart(wish, request, who) {
    const { me, on } = Object(await body(request))
    if (!/^[0-9a-z]{16,40}$/.test(me)) return sorry(400, 'Unknown choice')
    if (commentId(wish)) {
      const [comment] = await db.all("SELECT wish FROM comments WHERE id = ? AND state = 'shown'", wish)
      if (!comment || !(await isShown(comment.wish))) return sorry(404, 'This comment is not in the city any more.')
    } else if (!(await isHere(wish))) return sorry(404, 'This message is not in the city any more.')
    const from = (await digest([salt, wish, me].join(' '))).slice(0, 24)
    if (on === false) await db.run('DELETE FROM hearts WHERE wish = ? AND me = ?', wish, from)
    else {
      if ((await count('hearts WHERE who = ?', who)) >= limits.heartsPerDay) return sorry(429, 'That’s enough hearts for one day. Come back tomorrow.')
      await db.run('INSERT OR IGNORE INTO hearts (wish, me, made, who) VALUES (?, ?, ?, ?)', wish, from, now(), who)
    }
    return json({ hearts: Number(await count('hearts WHERE wish = ?', wish)) })
  }
  async function comment(wish, request, who, ip) {
    const sent = Object(await body(request, signLimits.photoBytes * 1.4 + 4000))
    const by = await signer(sent)
    if (by === false) return sorry(401, signedOut)
    const q = tidyComment({ words: sent.words, name: by ? by.name : sent.name })
    if (!q.words || JSON.stringify([sent.words, sent.name]).length > 4000) return sorry(400, 'Write something first.')
    if (!(await isHere(wish))) return sorry(404, 'This message is not in the city any more.')
    await forget()
    if ((await count('comments WHERE who = ? AND wish <> ?', who, onScreen)) >= limits.commentsPerDay)
      return sorry(429, 'That’s enough comments for one day. Come back tomorrow.')
    if (await crowded()) return sorry(503, tooMany)
    const id = 'c_' + code(10),
      lock = code(24),
      { state, decided } = await receive(id, ip, sent.me)
    await db.run(
      'INSERT INTO comments (id, wish, words, name, state, made, decided, lock, who) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ...[id, wish, q.words, q.name, state, now(), decided, await digest(lock), who],
    )
    await sign(id, by, 'comments')
    if (notes) await notes.own(id)
    return json({ id, lock }, 201)
  }
  // A message for the big screen on Republic Square. It is kept like a comment on the
  // screen, so the same yes, no and mute work for it: `words` is the message, and `name`
  // says its language, its sky and whether somebody has to read it. The first ones, of 31 December 2026, were a name in
  // `words`, and `name` said which of the ten lines goes before it and in which language.
  const onIt = (q) => {
    const [kind, lang, sky] = q.name.split(' ')
    if (!languages.includes(lang) || (kind !== 'text' && !wishOf(kind))) return null
    const text = kind === 'text' ? q.words : begin(kind, lang, q.words),
      start = startOf(text)
    // A game that was opened before then knows only a line and a name.
    return { id: q.id, text, lang, sky: start?.sky ?? sky, ...(start?.rest ? { wish: start.key, lang: start.lang, name: start.end ? start.rest.replace(/\?$/, '') : start.rest } : {}) }
  }
  // Counted the same for everybody, whatever became of them, so a muted writer notices nothing.
  async function tooManyWords(who, ip, me) {
    const own = "wish = ? AND comments.name LIKE 'text % own'"
    if ((await count(`comments WHERE who = ? AND ${own}`, who, onScreen)) >= limits.screenWordsPerDay) return true
    const { browser } = await mutes.writer(connection(ip), me)
    return !!browser && (await count(`comments JOIN writers ON writers.id = comments.id WHERE ${own} AND browser = ? AND comments.made > ?`, onScreen, browser, now() - day)) >= limits.screenWordsEach
  }
  async function putUp(request, who, ip) {
    const sent = Object(await body(request, 2000)),
      old = sent.text === undefined
    if (old && !(wishOf(sent.wish) && languages.includes(sent.lang) && readText(sent.name))) return sorry(400, 'Unknown choice')
    const text = named(readText(old ? begin(sent.wish, sent.lang, readText(sent.name)) : sent.text))
    if (!text) return sorry(400, 'Write something first.')
    await forget()
    if ((await count('comments WHERE who = ? AND wish = ?', who, onScreen)) >= limits.screenPerDay) return sorry(429, 'That’s enough for one day. Come back tomorrow.')
    const up = atOnce(text)
    if (!up && (await tooManyWords(who, ip, sent.me))) return sorry(429, 'That’s enough for one day. Come back tomorrow.')
    if (await crowded()) return sorry(503, tooMany)
    const id = 'c_' + code(10),
      lock = code(24),
      lang = startOf(text)?.lang ?? languageOf(text, sent.lang),
      sky = startOf(text)?.sky ?? (skies.includes(sent.sky) ? sent.sky : skies[0]),
      kind = ['text', lang, sky, up ? 'known' : 'own'].join(' ')
    let { state, decided } = await receive(id, ip, sent.me)
    if (state === 'waiting' && up) [state, decided] = ['shown', now()]
    await db.run(
      'INSERT INTO comments (id, wish, words, name, state, made, decided, lock, who) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ...[id, onScreen, text, kind, state, now(), decided, await digest(lock), who],
    )
    // A muted writer gets the same answer as everybody.
    return json({ lock, up, ...onIt({ id, words: text, name: kind }) }, 201)
  }
  async function screen() {
    const rows = await db.all(
      "SELECT comments.id, words, name, who, COALESCE(browser, '') AS browser FROM comments LEFT JOIN writers ON writers.id = comments.id WHERE wish = ? AND state = 'shown' ORDER BY decided DESC, comments.id LIMIT 240",
      onScreen,
    )
    const list = [],
      each = new Map(),
      had = new Set()
    for (const q of rows) {
      const one = onIt(q),
        same = one?.text.toLowerCase(),
        // A family on one WiFi is many people. Without a browser code the connection counts.
        most = [[q.browser || q.who, limits.screenEach], ['line ' + q.who, limits.screenLine]].filter(([from]) => from && from !== 'line ')
      if (!one || had.has(same) || most.some(([from, n]) => (each.get(from) || 0) >= n)) continue
      had.add(same)
      for (const [from] of most) each.set(from, (each.get(from) || 0) + 1)
      list.push(one)
      if (list.length === limits.screen) break
    }
    return json(list, 200, { 'cache-control': 'public, max-age=10' })
  }
  async function oneOnIt(id) {
    const [q] = await db.all('SELECT id, words, name, state, made, decided FROM comments WHERE id = ? AND wish = ?', id, onScreen)
    // The link of a muted writer opens like every other, unless it got a No of its own later. Only the square leaves it out.
    const one = q && onIt(q)
    return one && (q.state === 'shown' || (q.state === 'refused' && q.decided - q.made < 2000 && atOnce(one.text) && (await mutes.caught(id)))) ? one : null
  }
  async function screenMessage(id) {
    const one = await oneOnIt(id)
    return one ? json(one) : sorry(404, 'This is not on the screen.')
  }
  // An email for news about the city. It goes to the chat of the person who decides, and
  // this answer waits for that, because the chat is the only place that has it.
  async function updates(request, who) {
    const sent = Object(await body(request, 2000)),
      email = tidy(sent.email, 250)
    // People never see this field, and no browser knows its name. Only a script fills it in.
    if (sent.blank) return json({ sent: true })
    if (!isEmail(email)) return sorry(400, 'This email does not look right.')
    await db.run('DELETE FROM signups WHERE made < ?', now() - 2 * day)
    const mark = (await digest([salt, 'email', email.toLowerCase()].join(' '))).slice(0, 24)
    // Reserve the digest across Workers before notifying the chat. A crashed sender's
    // lease expires after the Telegram request timeout. Never store the email itself.
    const owner = code(24)
    const done = () => json({ sent: true }, 201)
    const later = () => sorry(503, 'This does not work right now. Try again later.')
    await db.run('DELETE FROM signup_claims WHERE until <= ?', now())
    for (const delay of [0, 50, 150, 400, 800]) {
      if (delay) await new Promise((resolve) => setTimeout(resolve, delay))
      if (await count('signups WHERE code = ?', mark)) return done()
      if (!(await db.run('INSERT OR IGNORE INTO signup_claims (code, owner, until) VALUES (?, ?, ?)', mark, owner, now() + 60000))) continue
      try {
        // A previous sender may have finished between our lookup and reservation.
        if (await count('signups WHERE code = ?', mark)) return done()
        if ((await count('signups WHERE who = ?', who)) >= limits.emailsPerPerson) return sorry(429, 'That’s enough emails for one day. Come back tomorrow.')
        if ((await count('signups WHERE made > ?', now() - day)) >= limits.emails) return sorry(503, 'Too many people signed up today. Try again tomorrow.')
        if (!(await bot.signUp({ email, from: sent.from, lang: sent.lang }).catch(() => false))) return later()
        await db.run('INSERT OR IGNORE INTO signups (code, who, made) VALUES (?, ?, ?)', mark, who, now())
        return done()
      } finally {
        await db.run('DELETE FROM signup_claims WHERE code = ? AND owner = ?', mark, owner)
      }
    }
    return later()
  }
  // The first email about answers counts with those for updates. An address gets only a few.
  async function spend(who, mark, most) {
    await db.run('DELETE FROM signups WHERE made < ?', now() - 2 * day)
    if ((await count('signups WHERE who = ?', who)) >= limits.emailsPerPerson) return { status: 429, error: 'That’s enough emails for one day. Come back tomorrow.' }
    if ((await count('signups WHERE made > ?', now() - day)) >= limits.emails) return { status: 503, error: 'This does not work right now. Try again later.' }
    for (let n = 0; n < most; n++) {
      const code = n + ' ' + mark
      // An email that did not go out does not count.
      if (await db.run('INSERT OR IGNORE INTO signups (code, who, made) VALUES (?, ?, ?)', code, who, now())) return { back: () => db.run('DELETE FROM signups WHERE code = ?', code) }
    }
    return { status: 429, error: 'We already wrote to this email. Look in your spam folder too.' }
  }
  // Only the browser that wrote a message can ask to hear about its answers.
  async function listen(id, request, ip, home) {
    const lock = await digest(request.headers.get('x-wish-lock') || '')
    if (!(await count('wishes WHERE id = ? AND lock = ?', id, lock))) return sorry(404, 'This message is not in the city.')
    if (request.method === 'GET') return json(await notes.state(id))
    if (request.method === 'DELETE') return json({ stopped: !!(await notes.stop(id)) })
    if (request.method !== 'POST') return sorry(404, 'Nothing here')
    const sent = Object(await body(request, 2000)),
      { browser } = await mutes.writer('', sent.me)
    const { status, error, ...done } = await notes.ask(id, sent, { browser, who: await daily(ip), home })
    return error ? sorry(status, error) : json(done, 201)
  }
  async function remove(id, request) {
    const lock = await digest(request.headers.get('x-wish-lock') || '')
    if (commentId(id)) {
      if (!(await db.run('DELETE FROM comments WHERE id = ? AND lock = ?', id, lock))) return sorry(404, 'This comment is not in the city.')
      await db.run('DELETE FROM hearts WHERE wish = ?', id)
      await db.run('DELETE FROM signed WHERE comment = ?', id)
      return json({ removed: true })
    }
    if (!(await db.run('DELETE FROM wishes WHERE id = ? AND lock = ?', id, lock))) return sorry(404, 'This message is not in the city.')
    await db.run('DELETE FROM hearts WHERE wish IN (SELECT id FROM comments WHERE wish = ?)', id)
    await db.run('DELETE FROM signed WHERE comment = ? OR comment IN (SELECT id FROM comments WHERE wish = ?)', id, id)
    if (notes) await notes.stop(id)
    for (const table of ['reports', 'comments', 'hearts', 'photos']) await db.run(`DELETE FROM ${table} WHERE wish = ?`, id)
    pins = greetings = null
    return json({ removed: true })
  }
  async function report(id, who) {
    if (!(await count("wishes WHERE id = ? AND state = 'shown'", id))) return { response: sorry(404, 'This message is not in the city.') }
    await db.run('INSERT OR IGNORE INTO reports (wish, who) VALUES (?, ?)', id, who)
    const enough = (await count('photos WHERE wish = ?', id)) ? limits.photoReports : limits.reports
    const hidden = (await count('reports WHERE wish = ?', id)) >= enough
    if (hidden) {
      await db.run("UPDATE wishes SET state = 'waiting' WHERE id = ?", id)
      pins = greetings = null
    }
    return { hidden, response: json({ reported: true }) }
  }

  const allowed = async (request) => {
    const sent = (request.headers.get('authorization') || '').replace(/^Bearer /, '')
    // Comparing digests takes the same time for every wrong key.
    return (await digest(salt + sent)) === (await digest(salt + key))
  }
  // Messages and comments the way the person who decides sees them.
  async function cards(field, value, limit, order = 'ASC') {
    const values = [value].flat(),
      any = `IN (${values.map(() => '?').join(',')})`
    const rows = await db.all(
      `SELECT id, wish, name, place, at, state, made, (SELECT COUNT(*) FROM reports WHERE wish = wishes.id) AS reports, '' AS under, '' AS about,
         EXISTS (SELECT 1 FROM photos WHERE wish = wishes.id) AS photo,
         COALESCE((SELECT face FROM signed WHERE comment = wishes.id), '') <> '' AS face, COALESCE((SELECT via FROM signed WHERE comment = wishes.id), '') AS via
       FROM wishes WHERE ${field} ${any}
       UNION ALL
       SELECT c.id, c.words, c.name, COALESCE(w.place, ''), '', c.state, c.made, 0, c.wish, COALESCE(w.wish, ''), COALESCE(s.face, '') <> '', 0, COALESCE(s.via, '')
       FROM comments c LEFT JOIN wishes w ON w.id = c.wish LEFT JOIN signed s ON s.comment = c.id WHERE c.${field} ${any}
       ORDER BY reports DESC, made ${order} LIMIT ?`,
      ...[...values, ...values, limit],
    )
    // A comment makes sense only next to the message it answers.
    for (const q of rows) {
      if (q.under === onScreen) {
        // The person who decides reads what would be on the screen.
        const one = onIt({ id: q.id, words: q.wish, name: q.name })
        Object.assign(q, { wish: one?.text ?? q.wish, screen: true, name: '', place: 'Republic Square' })
      } else if (q.under) q.about ||= builtIn(q.under)?.wish || ''
    }
    return mutes.explain(rows)
  }
  async function review(url) {
    const state = states.includes(url.searchParams.get('state')) ? url.searchParams.get('state') : 'waiting'
    const wishes = await cards('state', state, 50, state === 'waiting' ? 'ASC' : 'DESC')
    const counts = { waiting: 0, shown: 0, refused: 0 }
    for (const table of ['wishes', 'comments'])
      for (const q of await db.all(`SELECT state, COUNT(*) AS n FROM ${table} GROUP BY state`)) counts[q.state] += Number(q.n)
    for (const q of wishes) if (q.muted) q.why = muteSays(q)
    return json({ wishes, counts, telegram: bot ? await bot.state() : 'off' })
  }
  async function settle(id, state) {
    const table = commentId(id) ? 'comments' : 'wishes'
    if (!(await db.run(`UPDATE ${table} SET state = ?, decided = ? WHERE id = ?`, state, now(), id))) return false
    if (state !== 'waiting') await db.run('DELETE FROM reports WHERE wish = ?', id)
    pins = greetings = null
    if (notes && state === 'shown' && commentId(id)) await notes.answered(id)
    return true
  }
  const gone = 'Its writer removed this message.'
  const stateOf = async (id) => (await db.all(`SELECT state FROM ${commentId(id) ? 'comments' : 'wishes'} WHERE id = ?`, id))[0]?.state
  // Refuses this message and everything that waits from the same writer, and from now on
  // everything they send. What already has its yes stays. Gives the ones it refused.
  async function mute(id) {
    if (!(await stateOf(id))) return { error: gone }
    const refused = await mutes.start(id)
    if (!refused) return { error: 'This message is too old to mute its writer. Say No, and mute the next one.' }
    pins = greetings = null
    return { refused }
  }
  async function decide(id, request) {
    const { state, mute: on } = Object(await body(request))
    if (typeof on === 'boolean') {
      if (!on) return (await mutes.lift(id)) ? json({ muted: false }) : sorry(404, 'This writer is not muted.')
      const { error, refused } = await mute(id)
      return error ? sorry(409, error) : json({ muted: true, refused })
    }
    if (!states.includes(state)) return sorry(400, 'Unknown choice')
    return (await settle(id, state)) ? json({ state }) : sorry(404, gone)
  }
  // The photo in a message comes before the one of its writer. A comment has only that one.
  const picture = async (id) => {
    const [{ data }] = await db.all('SELECT COALESCE((SELECT data FROM photos WHERE wish = ?), (SELECT face FROM signed WHERE comment = ?)) AS data', id, id)
    return fromText(data)
  }
  const bot = telegram ? telegramBot({ token: telegram, db, salt, now, cards, settle, mute, unmute: mutes.lift, picture, heard: (...q) => notes.heard(...q), ask }) : null
  const notes = telegram || mail ? answerNotes({ db, salt, now, mail, bot: () => bot, spend }) : null
  async function chat(request, home) {
    if (!bot) return sorry(404, 'This site has no Telegram bot yet.')
    const { on } = Object(await body(request))
    try {
      if (on) return json({ link: await bot.connect(home) })
      await bot.disconnect()
      return json({ telegram: 'ready' })
    } catch (error) {
      console.error('Telegram', error.message)
      return sorry(502, 'Telegram did not accept the bot. Check its token.')
    }
  }

  // The address itself is never stored, only codes. This one changes every day.
  const daily = async (ip) => (await digest([salt, Math.floor(now() / day), connection(ip)].join(' '))).slice(0, 24)

  async function answer(request, path, ip, later) {
    const [first = '', second = '', extra] = path.split('/'),
      method = request.method,
      home = new URL(request.url).origin
    // Telegram hears about it after the visitor has the answer, so nobody waits for it.
    const then = (response, work) => {
      if (bot && response.ok) later(work().catch((error) => console.error('Telegram', error.message)))
      return response
    }
    // So does a writer whose message was answered.
    const noted = (response) => {
      if (notes && response.ok) later(notes.send().catch((error) => console.error('Notes', error.message)))
      return response
    }
    // So do the counts, which no browser can block from here.
    const counted = (response) => {
      if (catchUp && response.ok) later(catchUp().catch((error) => console.error('Counts', error.message)))
      return response
    }
    if (extra !== undefined && !(first === 'approve' && /^(photo|face)$/.test(extra))) return sorry(404, 'Nothing here')
    if (first === 'approve' && !second && method === 'GET') return approvePage(code(24))
    // Somebody who writes the first message here has not opened another one yet.
    if (first === 'sign' && !second && method === 'GET') return json(doors)
    if (first === 'sign' && method === 'GET') {
      const to = await desk.start(second, new URL(request.url).searchParams.get('state'), home)
      return to ? new Response(null, { status: 302, headers: { location: to, 'cache-control': 'no-store' } }) : sorry(404, 'Nothing here')
    }
    if (first === 'signed' && desk.on.includes(second)) {
      if (method === 'GET') return signedPage(request, code(24))
      const me = method === 'POST' && (await desk.finish(second, Object(await body(request)), home))
      return me ? json(me) : sorry(400, 'Signing in did not work. Try again.')
    }
    await setup()
    if (first === 'approve') {
      if (!(await allowed(request))) return sorry(401, 'That key is not right.')
      if (extra && method === 'GET' && (commentId(second) || (wishId(second) && extra === 'face'))) return face(second, true)
      if (extra) return wishId(second) && method === 'GET' ? photo(second, request, true) : sorry(404, 'Nothing here')
      if (second === 'list' && method === 'GET') return counted(await review(new URL(request.url)))
      if (second === 'telegram' && method === 'POST') return chat(request, home)
      if ((wishId(second) || commentId(second)) && method === 'POST') {
        const decided = await decide(second, request)
        // A mute can refuse several at once, and every note in the chat says so.
        const { refused = [] } = decided.ok ? await decided.clone().json() : {}
        return noted(then(decided, () => bot.redrawAll([second, ...refused], home)))
      }
      return sorry(404, 'Nothing here')
    }
    if (bot && first === 'telegram' && !second && method === 'POST') return (await bot.hear(request, home)) ? noted(json({})) : sorry(401, 'Nothing here')
    const who = () => daily(ip)
    if (!first && method === 'GET') return list()
    if (!first && method === 'POST') return then(counted(await add(request, await who(), ip)), () => bot.tell())
    if (wishId(first) && !second && method === 'GET') return read(first)
    if ((wishId(first) || commentId(first)) && !second && method === 'DELETE') return then(await remove(first, request), () => bot.remove())
    if (wishId(first) && second === 'report' && method === 'POST') {
      const { hidden, response } = await report(first, await who())
      return hidden ? then(response, () => bot.tell(first)) : response
    }
    if (first === 'm' && wishId(second) && /^(GET|HEAD)$/.test(method)) return card(second, request, home)
    if (first === 'screen' && !second && method === 'GET') return screen()
    if (first === 'screen' && commentId(second) && method === 'GET') return screenMessage(second)
    if (first === 'screen' && !second && method === 'POST') return then(counted(await putUp(request, await who(), ip)), () => bot.tell())
    if (first === 'm' && commentId(second) && /^(GET|HEAD)$/.test(method))
      return screenPage({ one: await oneOnIt(second), home, lang: language(request.headers.get('accept-language')), head: method === 'HEAD' })
    if (first === 'news' && !second && method === 'GET') return news(new URL(request.url))
    if (first === 'welcome' && !second && method === 'GET') return welcome()
    if (wishId(first) && second === 'photo' && method === 'GET') return photo(first, request)
    if (wishId(first) && second === 'face' && method === 'GET') return face(first)
    if (commentId(first) && second === 'photo' && method === 'GET') return face(first)
    if (bot && first === 'updates' && !second && method === 'POST') return updates(request, await who())
    if ((wishId(first) || commentId(first)) && second === 'heart' && method === 'POST') return heart(first, request, await who())
    if (notes && wishId(first) && second === 'tell') return listen(first, request, ip, home)
    if (notes && first === 'tell' && second && /^(GET|HEAD|POST)$/.test(method)) return notes.page(second, request, code(24))
    if (wishId(first) && second === 'same' && method === 'POST') return sameWords(first, request)
    if (wishId(first) && second === 'comments' && method === 'GET') return comments(first)
    if (wishId(first) && second === 'comments' && method === 'POST') return then(counted(await comment(first, request, await who(), ip)), () => bot.tell())
    return sorry(404, 'Nothing here')
  }
  // `path` is what follows the server's own address, without the first slash.
  // `later` keeps the server awake for work that goes on after the answer.
  async function handle(request, path, ip = '', later = () => {}) {
    let response
    try {
      response =
        request.method === 'OPTIONS'
          ? new Response(null, {
              status: 204,
              headers: { 'access-control-allow-methods': 'GET, POST, DELETE', 'access-control-allow-headers': 'content-type, x-wish-lock', 'access-control-max-age': '86400' },
            })
          : await answer(request, path, ip, later)
    } catch (error) {
      console.error(error)
      response = sorry(500, 'Something went wrong. Try again.')
    }
    // The game may live at another address. The approval page and signing in may not.
    if (!/^(approve|sign)/.test(path)) response.headers.set('access-control-allow-origin', '*')
    return response
  }
  handle.retryRemovals = async () => {
    if (!bot && !notes) return
    await setup()
    // One that fails must not hold up the other.
    const done = await Promise.allSettled([bot?.remove(), notes?.send()])
    for (const { reason } of done) if (reason) throw reason
  }
  return handle
}

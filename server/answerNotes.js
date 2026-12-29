// Tells the writer of a message when somebody answers it, in Telegram or by email. Only
// those who asked for it hear anything, only about that one message, and only until they
// say stop or the message goes. See WISHES.md.
import { tidy } from '../src/wishLink.js'
import { digest, seal } from './codes.js'
import { answerMail, askMail, notePage, said } from './answerWords.js'

const day = 86400000
export const noteLimits = {
  // A link from the game or from the first email waits this long for the last press.
  link: day,
  // Notes about one message in one day. Its page shows the other answers too.
  perDay: 5,
  // First emails to one address in two days, so nobody can fill a stranger's inbox.
  asks: 3,
  // How many go out at once, and the shortest wait before one that failed is tried again.
  batch: 8,
  lease: 3 * 60000,
  // What could not be sent for this long is not news any more.
  late: 2 * day,
}
export const noteTables = [
  // Who hears about which message, and where: the number of a Telegram chat, or an email.
  // `since` is 0 until that person pressed Start in Telegram or the button in the email.
  `CREATE TABLE IF NOT EXISTS listeners (wish TEXT NOT NULL, way TEXT NOT NULL, address TEXT NOT NULL, since INTEGER NOT NULL,
    made INTEGER NOT NULL, lang TEXT NOT NULL, browser TEXT NOT NULL, home TEXT NOT NULL, PRIMARY KEY (wish, way))`,
  // One note for each answer and way, so nobody hears about the same answer twice. `due`
  // is the time of the next try, and 0 once it is done.
  'CREATE TABLE IF NOT EXISTS answer_notes (comment TEXT NOT NULL, way TEXT NOT NULL, made INTEGER NOT NULL, due INTEGER NOT NULL, PRIMARY KEY (comment, way))',
]
export const isEmail = (text) => /^[^\s@<>()[\]\\,;:"]{1,64}@([^\s@<>()[\]\\,;:"./]+\.)+[^\s@<>()[\]\\,;:"./]{2,}$/.test(text)

// Cloudflare sends the emails, once the site has `send_email` and MAIL_FROM. See WISHES.md.
export const cloudMail = ({ EMAIL: post, MAIL_FROM: from }) =>
  post && from
    ? ({ stop, ...mail }) =>
        post.send({
          ...mail,
          from: { email: from, name: 'Barev, Yerevan!' },
          // The mail app shows its own button to stop them.
          headers: { 'List-Unsubscribe': `<${stop}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
        })
    : null

// mail({ to, subject, text, html, stop }) sends one email, or nothing when there is none.
// bot() → { state, link, write } of telegram.js, or null. spend(who, code, most) → { back },
// which takes it back, or { status, error } when this connection or address had enough emails.
export function answerNotes({ db, salt, now, mail, bot, spend }) {
  const marks = (list) => list.map(() => '?').join(',')
  // The end of a link. It comes from the row, so the city keeps no code that somebody could
  // read, and a new link makes the one before it useless.
  const proof = async ({ wish, way, made }) => (await seal(salt, ['listen', wish, way, made].join(' '))).slice(0, 24)
  const token = async (q) => q.wish + '-' + (await proof(q))
  const row = async (wish, way) => (await db.all('SELECT * FROM listeners WHERE wish = ? AND way = ?', wish, way)).map((q) => ({ ...q, made: Number(q.made), since: Number(q.since) }))[0]
  async function find(sent, way) {
    const [, wish, end] = /^(w_[0-9a-z]{10})-([0-9a-f]{24})$/.exec(sent) || []
    const q = wish && (await row(wish, way))
    return q && (await proof(q)) === end && (q.since || q.made > now() - noteLimits.link) ? q : null
  }
  const drop = ({ wish, way }) => db.run('DELETE FROM listeners WHERE wish = ? AND way = ?', wish, way)
  // Whoever says stop means all their messages. An email can be typed in small or big letters.
  const dropAll = ({ way, address }) => db.run('DELETE FROM listeners WHERE way = ? AND lower(address) = lower(?)', way, address)
  const ways = async () => [...((await bot()?.state()) === 'on' ? ['telegram'] : []), ...(mail ? ['email'] : [])]

  // For the writer: what is possible, what is on, and what still waits for the last press.
  async function state(wish) {
    const rows = await db.all('SELECT way, since, made FROM listeners WHERE wish = ?', wish)
    return {
      ways: await ways(),
      on: rows.filter((q) => Number(q.since)).map((q) => q.way),
      waits: rows.filter((q) => q.way === 'email' && !Number(q.since) && Number(q.made) > now() - noteLimits.link).map((q) => q.way),
    }
  }
  // The writer wants to hear about answers. `browser` tells their own answers apart later.
  async function ask(wish, { way, email, lang }, { browser, who, home }) {
    if (!(await ways()).includes(way)) return { status: 404, error: 'This does not work right now. Try again later.' }
    const address = way === 'email' ? tidy(email, 250) : ''
    if (way === 'email' && !isEmail(address)) return { status: 400, error: 'This email does not look right.' }
    const before = await row(wish, way)
    if (before?.since && (way === 'telegram' || before.address === address)) return { on: true }
    // Two links in the same moment would be the same one.
    const q = { wish, way, address, lang: said(lang).lang, made: Math.max(now(), (before?.made || 0) + 1) }
    const keep = (since) =>
      db.run(
        'INSERT OR REPLACE INTO listeners (wish, way, address, since, made, lang, browser, home) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        ...[wish, way, address, since, q.made, q.lang, browser, home],
      )
    let spent
    if (way === 'email') {
      // This browser confirmed the same address under another message, so once is enough.
      const [sure] = browser ? await db.all("SELECT 1 AS yes FROM listeners WHERE way = 'email' AND address = ? AND browser = ? AND since > 0 LIMIT 1", address, browser) : []
      if (sure) {
        await keep(now())
        return { on: true }
      }
      spent = await spend(who, (await digest([salt, 'notes', address.toLowerCase()].join(' '))).slice(0, 22), noteLimits.asks)
      if (spent.error) return spent
    }
    await keep(0)
    if (way === 'telegram') return { link: await bot().link(await token(q)) }
    const url = `${home}/wishes/tell/${await token(q)}`
    try {
      await mail({ to: address, ...askMail(q.lang, url), stop: url })
    } catch (error) {
      await drop(q)
      await spent.back()
      console.error('Email', error.code || error.message)
      return { status: 503, error: 'This does not work right now. Try again later.' }
    }
    return { sent: true }
  }
  // What somebody wrote to the bot. Gives the answer, or nothing when it is not about this.
  async function heard(text, chat, lang) {
    const sent = /^\/start (w_\S+)$/.exec(text)?.[1]
    if (sent) {
      const q = await find(sent, 'telegram')
      // The link belongs to the first person who used it.
      if (!q || (q.address && q.address !== chat)) return said(lang).old
      await db.run("UPDATE listeners SET address = ?, since = ? WHERE wish = ? AND way = 'telegram' AND made = ?", chat, q.since || now(), q.wish, q.made)
      return said(q.lang).hello
    }
    if (!/^\/stop\b/.test(text)) return ''
    const [q] = await db.all("DELETE FROM listeners WHERE way = 'telegram' AND address = ? RETURNING lang", chat)
    return q ? said(q.lang).stopped : ''
  }
  // The page behind the links in an email. Mail apps open links by themselves to check
  // them, so only a press on its button changes something.
  async function page(sent, request, nonce) {
    let q = await find(sent, 'email')
    if (q && request.method === 'POST') {
      const yes = new URLSearchParams(await request.text()).get('do') === 'yes'
      if (yes) await db.run("UPDATE listeners SET since = ? WHERE wish = ? AND way = 'email' AND since = 0", now(), q.wish)
      else await dropAll(q)
      return notePage(yes ? 'on' : 'off', q.lang, nonce)
    }
    return notePage(!q ? 'gone' : q.since ? 'on' : 'ask', q?.lang || request.headers.get('accept-language'), nonce)
  }
  // Whoever answers their own message knows about it already. This is noted as done right
  // away, because the code of the browser is gone when the yes comes after two days.
  const own = (comment) =>
    db.run(
      `INSERT OR IGNORE INTO answer_notes (comment, way, made, due)
       SELECT c.id, l.way, 0, 0 FROM comments c JOIN listeners l ON l.wish = c.wish JOIN writers w ON w.id = c.id
       WHERE c.id = ? AND w.browser <> '' AND w.browser = l.browser`,
      comment,
    )
  // An answer got its yes.
  const answered = (comment) =>
    db.run(
      `INSERT OR IGNORE INTO answer_notes (comment, way, made, due)
       SELECT c.id, l.way, ?, ? FROM comments c JOIN listeners l ON l.wish = c.wish
       WHERE c.id = ? AND l.since > 0
         AND NOT EXISTS (SELECT 1 FROM writers w WHERE w.id = c.id AND w.browser <> '' AND w.browser = l.browser)
         AND (SELECT COUNT(*) FROM answer_notes n JOIN comments k ON k.id = n.comment WHERE k.wish = c.wish AND n.way = l.way AND n.made > ?) < ?`,
      ...[now(), now(), comment, now() - day, noteLimits.perDay],
    )
  // Sends what is due. An answer waits here until its message is in the city as well. The
  // timer tries again what failed, each time after a longer wait.
  async function send() {
    const both = `answer_notes n JOIN comments c ON c.id = n.comment JOIN wishes w ON w.id = c.wish JOIN listeners l ON l.wish = w.id AND l.way = n.way`
    // Without the bot nobody would hear a /stop, so its notes wait until it is back.
    const open = await ways()
    if (!open.length) return
    const taken = await db.all(
      `UPDATE answer_notes SET due = MAX(?, 2 * ? - made) WHERE rowid IN (SELECT n.rowid FROM ${both}
         WHERE n.way IN (${marks(open)}) AND n.due > 0 AND n.due <= ? AND n.made > ? AND l.since > 0 AND c.state = 'shown' AND w.state = 'shown' ORDER BY n.made LIMIT ?) RETURNING rowid AS id`,
      ...[now() + noteLimits.lease, now(), ...open, now(), now() - noteLimits.late, noteLimits.batch],
    )
    if (!taken.length) return
    const notes = await db.all(
      `SELECT n.rowid AS id, n.way, c.words, c.name, w.id AS wish, w.wish AS about, l.address, l.lang, l.made, l.home FROM ${both} WHERE n.rowid IN (${marks(taken)})`,
      ...taken.map((q) => q.id),
    )
    const done = []
    await Promise.all(
      notes.map(async (q) => {
        try {
          await (q.way === 'email' ? byMail(q) : byBot(q))
          done.push(q.id)
        } catch (error) {
          // They blocked the bot, or the address takes no more emails from here. That goes for
          // all their messages.
          if (error.blocked || error.code === 'E_RECIPIENT_SUPPRESSED') await dropAll(q)
          // Another try of the same words would fail again.
          if (error.blocked || error.refused) done.push(q.id)
          console.error('Note', error.code || error.message)
        }
      }),
    )
    if (done.length) await db.run(`UPDATE answer_notes SET due = 0 WHERE rowid IN (${marks(done)})`, ...done)
  }
  const place = (q) => q.home + '/m/' + q.wish
  function byBot(q) {
    const t = said(q.lang),
      before = `${t.answered}\n${t.quote(q.about)}\n\n`,
      after = (q.name ? '\n' + q.name : '') + '\n\n' + t.end
    return bot().write({
      chat_id: q.address,
      text: before + q.words + after,
      entities: [{ type: 'bold', offset: before.length, length: q.words.length }],
      reply_markup: { inline_keyboard: [[{ text: t.see, url: place(q) }]] },
      link_preview_options: { is_disabled: true },
    })
  }
  async function byMail(q) {
    const stop = `${q.home}/wishes/tell/${await token({ ...q, made: Number(q.made) })}`
    return mail({ to: q.address, ...answerMail(q, place(q), stop), stop })
  }

  return {
    state,
    ask,
    heard,
    page,
    own,
    answered,
    send,
    stop: (wish) => db.run('DELETE FROM listeners WHERE wish = ?', wish),
    async forget() {
      await db.run('DELETE FROM listeners WHERE wish NOT IN (SELECT id FROM wishes) OR (since = 0 AND made < ?)', now() - noteLimits.link)
      await db.run('DELETE FROM answer_notes WHERE comment NOT IN (SELECT id FROM comments)')
    },
  }
}

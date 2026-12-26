// Somebody who sends insults all day should not cost a No for each one. A mute refuses
// what waits from one writer and everything they send next, and never tells them.
import { digest } from './codes.js'

const day = 86400000
export const muteFor = 30 * day
export const muteEnds = (until) => new Date(until).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'Asia/Yerevan' })
// Why a message is refused, for the person who decides.
export const muteSays = ({ muted, how }) =>
  ({ start: 'You muted this writer', browser: 'From a writer you muted', line: 'From the same connection as a writer you muted, so it can be somebody else' })[how] + `. The mute ends on ${muteEnds(muted)}.`
export const muteTables = [
  // Two codes for each message, one from the connection and one from the browser. They
  // go after two days. `caught` is the message whose mute refused this one.
  `CREATE TABLE IF NOT EXISTS writers (id TEXT PRIMARY KEY, line TEXT NOT NULL, browser TEXT NOT NULL,
    caught TEXT NOT NULL, how TEXT NOT NULL, made INTEGER NOT NULL)`,
  // The codes of a muted writer stay until the mute ends. `start` is the message it began with.
  'CREATE TABLE IF NOT EXISTS mutes (code TEXT PRIMARY KEY, start TEXT NOT NULL, until INTEGER NOT NULL)',
]

export function muteBook({ db, salt, now }) {
  const code = async (kind, value) => (value ? (await digest([salt, kind, value].join(' '))).slice(0, 24) : '')
  const marks = (list) => list.map(() => '?').join(',')
  return {
    // Who writes, as two codes. `me` is the random name a browser gave itself.
    writer: async (connection, me) => ({ line: await code('line', connection), browser: await code('browser', /^[0-9a-z]{16,40}$/.test(me) ? me : '') }),
    // The mute that stops this writer, or nothing. The browser is the surer sign: a whole
    // family or a mobile network can share one connection.
    async stops({ line, browser }) {
      const found = await db.all('SELECT code, start FROM mutes WHERE until > ? AND code IN (?, ?)', now(), line || '-', browser || '-')
      const q = found.find((q) => q.code === browser) || found[0]
      return q ? { caught: q.start, how: q.code === browser ? 'browser' : 'line' } : null
    },
    keep: (id, { line, browser }, stopped) =>
      db.run('INSERT INTO writers (id, line, browser, caught, how, made) VALUES (?, ?, ?, ?, ?, ?)', id, line, browser, stopped?.caught || '', stopped?.how || '', now()),
    // Mutes the writer of one message and refuses what waits from them, in a few steps
    // however much they sent, because a free host allows only 50 for one request. Gives
    // what it refused, or nothing when the codes of this message are gone.
    async start(id) {
      const [q] = await db.all('SELECT line, browser FROM writers WHERE id = ?', id)
      const codes = [q?.line, q?.browser].filter(Boolean)
      if (!codes.length) return null
      for (const one of codes) await db.run('INSERT OR REPLACE INTO mutes (code, start, until) VALUES (?, ?, ?)', one, id, now() + muteFor)
      const who = [q.line || '-', q.browser || '-'],
        refused = []
      for (const table of ['wishes', 'comments'])
        refused.push(
          ...(await db.all(
            `UPDATE ${table} SET state = 'refused', decided = ? WHERE (id = ? AND state <> 'refused')
               OR (state = 'waiting' AND id IN (SELECT id FROM writers WHERE line = ? OR browser = ?)) RETURNING id`,
            ...[now(), id, ...who],
          )),
        )
      await db.run("DELETE FROM reports WHERE wish IN (SELECT id FROM wishes WHERE state = 'refused')")
      await db.run(
        `UPDATE writers SET caught = ?, how = CASE WHEN browser = ? THEN 'browser' ELSE 'line' END WHERE (line = ? OR browser = ?)
           AND id IN (SELECT id FROM wishes WHERE state = 'refused' UNION ALL SELECT id FROM comments WHERE state = 'refused')`,
        ...[id, who[1], ...who],
      )
      return refused.map((q) => q.id)
    },
    // Whether a mute refused this message, and not a No of its own.
    caught: async (id) => !!(await db.all("SELECT 1 AS yes FROM writers WHERE id = ? AND caught <> '' AND caught <> id", id)).length,
    // Lifts the mute that caught this message.
    lift: (id) => db.run("DELETE FROM mutes WHERE start = (SELECT caught FROM writers WHERE id = ? AND caught <> '')", id),
    // For the person who decides: until when the writer of each message is muted, how it
    // was noticed, and whether a mute can still start from it.
    async explain(rows) {
      if (!rows.length) return rows
      const known = await db.all(
        `SELECT id, how, caught, (line <> '' OR browser <> '') AS fresh, COALESCE((SELECT MAX(until) FROM mutes WHERE start = caught AND until > ?), 0) AS until
         FROM writers WHERE id IN (${marks(rows)})`,
        now(),
        ...rows.map((q) => q.id),
      )
      const about = new Map(known.map((q) => [q.id, q]))
      return rows.map((q) => {
        const w = about.get(q.id)
        if (Number(w?.until)) return { ...q, muted: Number(w.until), how: w.caught === q.id ? 'start' : w.how }
        return w?.fresh ? { ...q, mutable: true } : q
      })
    },
    async forget() {
      await db.run("UPDATE writers SET line = '', browser = '' WHERE (line <> '' OR browser <> '') AND made < ?", now() - 2 * day)
      // A message being saved this second has its codes first, so leave new ones alone.
      await db.run('DELETE FROM writers WHERE made < ? AND id NOT IN (SELECT id FROM wishes UNION ALL SELECT id FROM comments)', now() - day)
      await db.run('DELETE FROM mutes WHERE until < ?', now())
    },
  }
}

// Tells the visit counts how many messages and comments the site really keeps. The
// game counts them too, but many browsers block visit counts, and then a message was
// saved and nobody saw it in the numbers. This one says only that something was saved,
// when, and whether a message had a photo: no words, no name, no place, no visitor.
export const countedTable = 'CREATE TABLE IF NOT EXISTS counted (id TEXT PRIMARY KEY)'
// One question to the database takes at most 100 values.
const most = 90

export function savedCount({ db, place, post = (...q) => fetch(...q) }) {
  const marks = (ids) => ids.map(() => '?').join(',')
  // Everything not counted yet, also what was saved before this file existed or while
  // the counts did not answer. A row is claimed first, so two visits cannot count it twice.
  return async function catchUp() {
    const ids = (
      await db.all(
        `INSERT OR IGNORE INTO counted (id) SELECT id FROM (SELECT id, made FROM wishes UNION ALL SELECT id, made FROM comments)
           WHERE id NOT IN (SELECT id FROM counted) ORDER BY made LIMIT ${most} RETURNING id`,
      )
    ).map((q) => q.id)
    if (!ids.length) return 0
    try {
      const rows = await db.all(
        `SELECT id, made, EXISTS (SELECT 1 FROM photos WHERE wish = wishes.id) AS photo FROM wishes WHERE id IN (${marks(ids)}) ORDER BY made`,
        ...ids,
      )
      const replies = await db.all(`SELECT id, made, wish = 'screen' AS screen FROM comments WHERE id IN (${marks(ids)}) ORDER BY made`, ...ids)
      const event = (name, made, more = {}) => ({
        event: name,
        timestamp: new Date(Number(made)).toISOString(),
        properties: { distinct_id: 'the site itself', $process_person_profile: false, $geoip_disable: true, $lib: 'barev-yerevan-server', ...more },
      })
      const batch = [...rows.map((q) => event('message saved', q.made, { photo: !!q.photo })), ...replies.map((q) => event(q.screen ? 'screen name saved' : 'comment saved', q.made))]
      const r = await post(place.host + '/batch/', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ api_key: place.key, batch }),
        signal: AbortSignal.timeout(8000),
      })
      if (!r.ok) throw new Error('The counts answered ' + r.status)
      return batch.length
    } catch (error) {
      await db.run(`DELETE FROM counted WHERE id IN (${marks(ids)})`, ...ids)
      throw error
    }
  }
}

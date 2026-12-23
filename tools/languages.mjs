// The languages the game offers. One joins once somebody has read it and marked
// it ready. YEREVAN_ALL_LANGUAGES=1 also offers the unfinished ones.
import { readdirSync, readFileSync } from 'node:fs'
export const languages = (all = process.env.YEREVAN_ALL_LANGUAGES === '1') =>
  readdirSync('public/words')
    .filter((name) => name.endsWith('.json') && (all || JSON.parse(readFileSync('public/words/' + name, 'utf8')).ready))
    .map((name) => name.slice(0, -5))

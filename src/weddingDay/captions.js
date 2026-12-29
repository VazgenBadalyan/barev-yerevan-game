// What the album says about each chapter, by how it went. No browser code.
import { hearsay } from './chapters.js'
export function captions(id, book) {
  const m = book.marks
  if (book.skipped(id)) return hearsay[id]
  if (!book.passed(id)) return 'Nobody took a picture. Suspicious.'
  return {
    narek: m.dents > 2 ? 'Narek on a tow truck. The dents are not in the contract.' : 'Narek on a tow truck, sleeping like a king.',
    suit: { blue: 'He married in Uncle Vahan’s suit from 1978. The colour is called powder blue.', velvet: 'The velvet suit. Guests asked him where the waiters were.', black: 'The black suit. It cost Aram two slippers and a pan.' }[m.suit] ?? 'The suit, after a long night on a roof.',
    ring: m.ring > 1 ? 'Best man number two, and the friends we accused first.' : 'Best man number two. He was very professional about it.',
    door: m.price ? `The door cost ֏${m.price.toLocaleString('en-US')} and one kochari. Gagik still talks about the gate.` : 'The door cost one kochari. Gagik still talks about the gate.',
    convoy: m.lost ? 'The convoy, or most of it. We found the salads later.' : 'All of us, and all six salads.',
    cake: 'The cake arrived. On a roof. It was that kind of day.',
    wedding: 'Ani and Narek. The rest of the evening is on Uncle Vahan’s phone.',
    shoe: m.thief ? `${m.thief} with the shoe. “It’s tradition!”` : 'The shoe, back where it belongs.',
    khash: m.sick ? `Khash at seven. ${m.sick === 1 ? 'One of us' : 'Some of us'} had it twice.` : 'Khash at seven. Nobody spoke for an hour. It was perfect.',
  }[id]
}

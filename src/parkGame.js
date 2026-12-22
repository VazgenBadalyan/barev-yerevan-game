import { Chess } from 'chess.js'
// White plays from the near side. Include a short challenge for players who
// only want to stop for a minute, and a full legal game against a local player.
export const challenges = [
  {
    label: 'Back rank',
    fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',
    hint: 'The black pawns box in their own king. Use the open e-file.',
  },
  {
    label: 'The corner',
    fen: '6rk/6pp/8/4N3/8/8/8/6K1 w - - 0 1',
    hint: 'A knight can hop over the king’s guards.',
  },
  {
    label: 'Two bishops',
    fen: '7k/5K2/8/8/8/3B4/8/2B5 w - - 0 1',
    hint: 'The bishop on c1 can close the long diagonal.',
  },
]
export function newGame(index = -1) {
  return new Chess(challenges[index]?.fen)
}
const material = { k: 0, q: 9, r: 5, b: 3.18, n: 3, p: 1 }
const value = (m) => material[m.captured] || 0
const gain = (m) => value(m) + (m.promotion ? material[m.promotion] - 1 : 0)
function initiative(m) {
  const file = m.to.charCodeAt(0) - 97,
    rank = +m.to[1]
  const central = 7 - Math.abs(file - 3.5) - Math.abs(rank - 4.5)
  return (
    central * 0.044 +
    (m.san.includes('+') ? 0.27 : 0) +
    (m.san.startsWith('O-O') ? 0.95 : 0) +
    (m.piece === 'p' ? (m.color === 'w' ? rank - 2 : 7 - rank) * 0.07 : 0) +
    ('bn'.includes(m.piece) && '18'.includes(m.from[1]) ? 0.27 : 0) -
    (m.piece === 'k' && !m.san.startsWith('O-O') ? 0.26 : 0)
  )
}
// Prefer a safe capture or piece development. Consider every legal reply,
// including recapture, promotion and mate. Never change the caller's history.
export function reply(game, random = Math.random) {
  if (game.isGameOver()) return null
  let best = -Infinity,
    choice
  const board = new Chess(game.fen())
  for (const m of board.moves({ verbose: true })) {
    if (m.san.endsWith('#')) return m
    board.move(m)
    let risk = 0
    for (const n of board.moves({ verbose: true })) {
      risk = Math.max(risk, n.san.endsWith('#') ? 1000 : gain(n) + initiative(n) * 0.16)
    }
    const score = gain(m) - risk + initiative(m) + random() * 0.247
    if (score > best) {
      best = score
      choice = m
    }
    board.undo()
  }
  return choice
}

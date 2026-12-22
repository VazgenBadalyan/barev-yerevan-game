import './chess.css'
import { challenges, newGame, reply } from './parkGame.js'

// Small original silhouettes for the inlaid board. No system chess font needed.
const forms = {
  p: 'M15 32Q21 26 20 22A7.5 7.5 0 1 1 28 22Q27 26 33 32Z',
  n: 'M12 32Q20 27 21 20L12 24L7 20L16 10L18 5L23 8L29 5L29 10Q38 15 36 32Z M18 15h1',
  r: 'M15 32L17 17H13V7H18V12H22V7H26V12H30V7H35V17H31L33 32Z M17 18H31',
  b: 'M14 32Q18 30 19 25Q8 18 24 8Q40 18 29 25Q30 30 34 32Z M19 25H29 M19 14L24 20 M24 6v1',
  q: 'M15 32L9 13L18 21L24 9L30 21L39 13L33 32Z M15 28H33 M8 10V9 M24 6V5 M40 10V9',
  k: 'M15 32L10 22Q7 12 20 16L24 11L28 16Q41 12 38 22L33 32Z M15 28Q24 24 33 28 M24 4V12 M20 8H28 M24 17V24',
}
const names = { p: 'pawn', r: 'rook', n: 'knight', b: 'bishop', q: 'queen', k: 'king' }
function piece({ color, type }) {
  return `<svg aria-hidden="true" viewBox="0 0 48 48" fill="${color === 'w' ? '#fff7db' : '#192a30'}" stroke="#111d24" stroke-width="2.15" stroke-linejoin="round" stroke-linecap="round">
  <path d="${forms[type]}"/><path d="M13 32H35L38 40H10Z"/>
  <path d="M15 35H33" stroke="${color === 'w' ? '#d5ab6d' : '#bb9463'}" stroke-width="1.35"/>
 </svg>`
}
// Keep a match in progress while visiting other stops. Puzzles can be retried
// without overwriting it. Each prize is available once per session.
const won = new Set()
let match = newGame()
let exterior = match.fen().split(' ')[0]
export function parkMenu(panel, credit, close, location = 'park') {
  let game = match,
    index = -1,
    selected,
    notice = '',
    promotions,
    waiting = false
  panel.innerHTML = `<article class="parkChess">
 <div class="walnut"><div class="squares"></div></div>
 <section>
 <small>ՇԱԽՄԱՏ &nbsp; / &nbsp; ԿԵՆՏՐՈՆ</small>
 <h1>${{ square: 'Giant chess', market: 'Vernissage chess', courtyard: 'Courtyard chess', park: 'Park chess' }[location]}</h1>
 <div class="chessOptions"><small>Match</small><small>Mate in one</small></div>
 <div class="modes"><button data-challenge="-1">Full game</button>${challenges.map((q, i) => `<button data-challenge="${i}" title="${q.label}" aria-label="Mate in one, ${q.label}">${i + 1}</button>`).join('')}</div>
 <div class="situation" aria-live="polite"></div>
 <div class="decisions"></div>
 <button class="backPark">Back to the ${location}</button>
 </section></article>`
  const root = panel.firstElementChild
  const board = root.querySelector('.squares')
  const controls = root.querySelector('.decisions')
  const modes = root.querySelectorAll('[data-challenge]')
  root.querySelector('.backPark').onclick = close
  function reset() {
    selected = promotions = null
    notice = ''
    draw()
  }
  for (const btn of modes)
    btn.onclick = () => {
      if (waiting) return
      index = Number(btn.dataset.challenge)
      game = index < 0 ? match : newGame(index)
      reset()
    }
  function prize() {
    if (!game.isCheckmate() || game.turn() !== 'b' || won.has(index)) return
    const amount = index < 0 ? 3500 : 500
    won.add(index)
    credit(amount)
    notice = 'You earned ֏ ' + amount.toLocaleString('en-US') + '.'
  }
  function think() {
    waiting = true
    draw()
    setTimeout(() => {
      if (!root.isConnected) return
      const next = reply(game)
      if (next) game.move(next)
      waiting = false
      reset()
    }, 360)
  }
  function play(move) {
    game.move(move)
    selected = promotions = null
    notice = ''
    if (index >= 0 && !game.isCheckmate()) {
      game.undo()
      notice = 'Black can escape. Try another move.'
    } else prize()
    if (index < 0 && !game.isGameOver()) think()
    else draw()
  }
  function tap(square, moves) {
    if (waiting || game.isGameOver() || promotions) return
    const choices = moves.filter((m) => m.to === square)
    notice = ''
    if (choices.length > 1) promotions = choices
    else if (choices.length) return play(choices[0])
    else selected = game.get(square)?.color === 'w' && square !== selected ? square : null
    draw()
  }
  function draw() {
    if (game === match) exterior = game.fen().split(' ')[0]
    const problem = challenges[index],
      history = game.history(),
      last = game.history({ verbose: true }).at(-1)
    const over = game.isGameOver(),
      check = game.isCheck()
    const moves = selected ? game.moves({ square: selected, verbose: true }) : []
    board.replaceChildren()
    for (const row of game.board())
      for (const squareInfo of row) {
        const i = board.childElementCount,
          x = i % 8,
          y = Math.floor(i / 8),
          sq = 'abcdefgh'[x] + (8 - y)
        const target = moves.some((m) => m.to === sq)
        const cell = document.createElement('button')
        cell.dataset.square = sq
        cell.className = [
          (x + y) % 2 ? 'dark' : 'light',
          sq === selected ? 'picked' : sq === last?.to || sq === last?.from ? 'played' : '',
          target ? (squareInfo ? 'take' : 'move') : '',
          check && squareInfo?.type === 'k' && squareInfo.color === game.turn() ? 'checked' : '',
        ].join(' ')
        cell.setAttribute(
          'aria-label',
          sq +
            (squareInfo
              ? ' ' + (squareInfo.color === 'w' ? 'white ' : 'black ') + names[squareInfo.type]
              : '') +
            (target ? ' legal move' : ''),
        )
        cell.innerHTML =
          (x === 0 ? '<i>' + (8 - y) + '</i>' : '') +
          (y === 7 ? '<b>' + sq[0] + '</b>' : '') +
          (squareInfo ? piece(squareInfo) : '')
        cell.onclick = () => tap(sq, moves)
        board.append(cell)
      }
    for (const b of modes) {
      b.disabled = waiting
      b.setAttribute('aria-pressed', String(+b.dataset.challenge === index))
      b.classList.toggle('solved', won.has(+b.dataset.challenge))
    }
    const title = game.isCheckmate()
      ? game.turn() === 'b'
        ? 'Checkmate! You win.'
        : 'Checkmate. Black wins.'
      : over
        ? game.isStalemate()
          ? 'Stalemate'
          : 'Draw'
        : promotions
          ? 'Promote pawn'
          : waiting
            ? 'Black is thinking…'
            : problem
              ? 'Mate in one'
              : check
                ? 'Check! White to move'
                : 'White to move'
    const helper = problem
      ? problem.label + ' · Find the winning move.'
      : 'Pick a white piece, then a marked square.'
    const note =
      notice || (promotions ? 'Choose a piece.' : over ? 'Play again or try another board.' : helper)
    const tail = history
      .slice(-4)
      .map((s, i, a) => {
        const k = history.length - a.length + i
        return (k % 2 ? '' : 1 + k / 2 + '. ') + s
      })
      .join('  ')
    root.querySelector('.situation').innerHTML =
      `<h2>${title}</h2><p>${note}</p><small>${tail || (won.has(index) ? 'Prize collected' : 'Win  ֏ ' + (problem ? '500' : '3,500'))}</small>`
    controls.replaceChildren()
    function add(text, fn, disabled = false) {
      const b = document.createElement('button')
      b.textContent = text
      b.disabled = waiting || disabled
      b.onclick = fn
      controls.append(b)
    }
    if (promotions) {
      for (const move of promotions) add(names[move.promotion], () => play(move))
      add('Cancel', reset)
    } else if (problem) {
      add(
        'Hint',
        () => {
          notice = problem.hint
          draw()
        },
        over,
      )
      add('Retry', () => {
        game = newGame(index)
        reset()
      })
      if (over) add('Next', () => modes[1 + ((index + 1) % challenges.length)].click())
    } else {
      add(
        'Undo turn',
        () => {
          game.undo()
          if (game.turn() === 'b') game.undo()
          reset()
        },
        !history.length,
      )
      add('New game', () => {
        game = match = newGame()
        reset()
      })
    }
  }
  if (game.turn() === 'b' && !game.isGameOver()) think()
  else draw()
}

// The outdoor pieces reflect the full game even while a puzzle is open.
export const matchPosition = () => exterior

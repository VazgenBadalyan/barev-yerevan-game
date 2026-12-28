// After a wild drive a small paper bill says what the city has to repair. It takes no money
// and asks for nothing: it stands beside the street for a while and goes away by itself.
import { dram, repairBill } from './repairBill.js'
import { shareMenu } from './shareButtons.js'
import { tally } from './counting.js'
import './repairCard.css'

const stay = 16,
  between = 90,
  mouse = matchMedia('(hover: hover)')
export function repairCard(hud) {
  const bill = repairBill(),
    card = document.createElement('aside')
  card.id = 'repairs'
  card.hidden = true
  card.setAttribute('role', 'status')
  hud.append(card)
  let left = 0,
    pause = 0,
    still = 0,
    rode = false,
    draw = null
  const hide = () => {
    left = 0
    card.hidden = true
    card.replaceChildren()
  }
  const text = (tag, line, name = '') => {
    const e = document.createElement(tag)
    e.textContent = line
    e.className = name
    return e
  }
  function show() {
    const { lines, total } = bill.close(),
      list = document.createElement('ul'),
      close = text('button', '×', 'close'),
      keep = text('button', shareMenu() && navigator.canShare ? 'Share' : 'Save picture', 'keep')
    for (const { name, n, cost } of lines) {
      const row = document.createElement('li')
      row.append(text('b', n + ' ×'), text('span', name), text('i', dram(cost)))
      list.append(row)
    }
    // Whoever looks for them knows now.
    const never = document.createElement('li')
    never.append(text('b', '0 ×'), text('span', 'Apricot tree'), text('i', 'Priceless'))
    list.append(never)
    const sum = document.createElement('p')
    sum.className = 'sum'
    sum.append(text('span', 'Total'), text('s', dram(total)))
    close.ariaLabel = 'Close'
    close.onclick = hide
    keep.onclick = () => (draw = picture)
    card.replaceChildren(text('small', 'ԵՐԵՎԱՆ'), text('h2', 'Repair bill'), close, list, sum, text('p', 'The city forgives you.', 'end'), keep)
    card.hidden = false
    left = stay
    pause = between
  }
  // The words come from the card, so they are in the language of the player.
  async function picture(canvas) {
    const sheet = document.createElement('canvas')
    drawBill(sheet, canvas, card)
    const blob = await new Promise((done) => sheet.toBlob(done, 'image/jpeg', 0.92))
    if (!blob) return
    const file = new File([blob], 'Yerevan-repair-bill.jpg', { type: blob.type })
    if (shareMenu() && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] })
        tally('shared', { what: 'repair bill', how: 'menu' })
        return
      } catch (e) {
        if (e.name === 'AbortError') return
      }
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = file.name
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 5000)
    tally('shared', { what: 'repair bill', how: 'picture' })
  }
  return {
    fell: (what) => bill.add(what),
    // Runs right after the frame is drawn, while its pixels can still be read. busy: a
    // mission or a panel has the attention now.
    tick(dt, canvas, { driving, speed, busy }) {
      if (draw) {
        draw(canvas)
        draw = null
      }
      pause -= dt
      if (left > 0) {
        if (busy) return hide()
        // Driving on means that it was read. A mouse on it holds it, a finger does not stay.
        if (speed > 7) left = Math.min(left - dt, 3)
        else if (!mouse.matches || !card.matches(':hover')) left -= dt
        if (left <= 0) hide()
        return
      }
      still = speed < 0.8 ? still + dt : 0
      const out = rode && !driving
      rode = driving
      if (!busy && pause <= 0 && (out || still > 2.5) && bill.wild) show()
    },
  }
}

export function drawBill(sheet, frame, card) {
  const W = (sheet.width = 1080),
    H = (sheet.height = 1350),
    c = sheet.getContext('2d'),
    find = (s) => card.querySelector(s)?.textContent ?? '',
    font = '"Inter Variable","Noto Sans Armenian",sans-serif'
  const write = (line, x, y, style, tone = '#26323c', align = 'left', room = W) => {
    c.font = style + ' ' + font
    c.fillStyle = tone
    c.textAlign = align
    c.fillText(line, x, y, room)
  }
  const rows = [...card.querySelectorAll('li')],
    high = 330 + rows.length * 56,
    x = 90,
    y = H - high - 60,
    wide = W - 2 * x
  // The street with the car above the paper, which covers a little of its lower edge.
  const room = y + 50,
    scale = Math.max(W / frame.width, room / frame.height),
    w = frame.width * scale,
    h = frame.height * scale
  c.fillStyle = '#17212b'
  c.fillRect(0, 0, W, H)
  c.save()
  c.beginPath()
  c.rect(0, 0, W, room)
  c.clip()
  c.drawImage(frame, (W - w) / 2, (room - h) * 0.6, w, h)
  c.restore()
  // Paper, torn off at the lower edge.
  c.shadowColor = '#0009'
  c.shadowBlur = 40
  c.fillStyle = '#fbf6ea'
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(x + wide, y)
  const teeth = 30
  for (let k = 0; k <= teeth; k++) c.lineTo(x + wide - (k / teeth) * wide, y + high - (k % 2 ? 16 : 0))
  c.fill()
  c.shadowBlur = 0
  write(find('small'), x + 48, y + 62, '700 26px', '#a7392f')
  write('yerevanbarev.com', x + wide - 48, y + 62, '600 24px', '#7b7467', 'right', 420)
  write(find('h2'), x + 48, y + 124, '800 54px', '#26323c', 'left', wide - 96)
  rows.forEach((row, k) => {
    const [n, name, cost] = [...row.children].map((e) => e.textContent),
      at = y + 186 + k * 56
    write(n, x + 48, at, '700 30px', '#a7392f')
    write(name, x + 130, at, '600 30px', '#26323c', 'left', wide - 400)
    write(cost, x + wide - 48, at, '600 30px', '#26323c', 'right', 220)
  })
  const end = y + 186 + rows.length * 56,
    total = find('.sum s')
  c.fillStyle = '#d1b99e'
  c.fillRect(x + 48, end - 30, wide - 96, 2)
  write(find('.sum span'), x + 48, end + 14, '700 32px')
  write(total, x + wide - 48, end + 14, '700 32px', '#7b7467', 'right')
  const long = c.measureText(total).width
  c.fillStyle = '#a7392f'
  c.fillRect(x + wide - 48 - long, end + 3, long, 3)
  write(find('.end'), x + wide / 2, end + 82, '800 40px', '#a7392f', 'center', wide - 96)
  return sheet
}

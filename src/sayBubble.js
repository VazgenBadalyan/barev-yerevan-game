// A message is a speech bubble in the city. You write yours in the bubble over
// your own head, and other people's bubbles open as you walk up to them.
import { Vector3 } from 'three'
import './sayBubble.css'

const initial = (name) => Array.from(name || '')[0]?.toUpperCase() || '♥'
export const sendIcon =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V5M5.500 11.500 12 5l6.500 6.500"/></svg>'

export function sayBubble(camera, after) {
  const root = document.createElement('div')
  root.id = 'sayBubble'
  root.hidden = true
  after.after(root)
  const view = new Vector3()
  let wide = 0,
    tall = 0,
    last = ''
  new ResizeObserver(() => {
    wide = root.offsetWidth
    tall = root.offsetHeight
    last = ''
  }).observe(root)
  // A phone keyboard covers the lower part of the screen.
  const keyboard = () => {
    const v = window.visualViewport
    const covered = v ? Math.max(0, innerHeight - v.height - v.offsetTop) : 0
    document.documentElement.style.setProperty('--keyboard', (covered > 90 ? covered : 0) + 'px')
    return covered > 90 ? covered : 0
  }
  let covered = 0
  window.visualViewport?.addEventListener('resize', () => (covered = keyboard()))
  return {
    root,
    find: (s) => root.querySelector(s),
    // kind: mine or theirs. The bubble grows out of its own tail.
    open(kind, html, className = '') {
      const fresh = root.hidden || root.dataset.kind !== kind
      root.dataset.kind = kind
      root.className = className
      root.innerHTML = html
      root.hidden = false
      wide = root.offsetWidth
      tall = root.offsetHeight
      last = ''
      if (fresh) this.pop()
    },
    pop(from = 0.3) {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
      root.animate([{ scale: from, opacity: from > 0.5 ? 1 : 0 }, { scale: 1.05, opacity: 1, offset: 0.62 }, { scale: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)' })
    },
    close() {
      root.hidden = true
      root.innerHTML = ''
    },
    get isOpen() {
      return !root.hidden
    },
    header: (name, detail = '') =>
      `<header><i aria-hidden="true">${initial(name).replace(/[<&]/, '')}</i><b></b>${detail ? '<small></small>' : ''}</header>`,
    // Keep the whole bubble on screen, with its tail on the place it belongs to.
    place(x, y, z, top = 16) {
      view.set(x, y, z).project(camera)
      const behind = view.z >= 1 || view.z < 0
      if (root.classList.contains('behind') !== behind) root.classList.toggle('behind', behind)
      if (behind) return
      const px = ((view.x + 1) * innerWidth) / 2,
        py = ((1 - view.y) * innerHeight) / 2,
        half = wide / 2
      const cx = Math.max(half + 12, Math.min(innerWidth - half - 12, px)),
        cy = Math.max(tall + 18 + top, Math.min(innerHeight - covered - 26, py - 6))
      const tail = Math.max(-half + 34, Math.min(half - 34, px - cx))
      const now = `translate3d(${(cx - half).toFixed(1)}px,${(cy - tall - 16).toFixed(1)}px,0)`
      if (now === last) return
      last = now
      root.style.transform = now
      root.style.setProperty('--tail', tail.toFixed(1) + 'px')
    },
  }
}

// The picture that goes along when you share: the place, with your words on the
// spot where you left them. A photo you added is tucked into its corner.
export function drawSay(sheet, frame, { name, place, wish, address, when, photo }, at, fit) {
  const W = (sheet.width = 1080),
    H = (sheet.height = 1350)
  const c = sheet.getContext('2d')
  const ink = '#17202b',
    gold = '#ffcf50',
    paper = '#fffdf7',
    words = '"Inter Variable","Noto Sans Armenian",sans-serif',
    X = 46,
    Y = 46,
    PW = W - 92,
    PH = 1062
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
  c.fillStyle = paper
  c.fillRect(0, 0, W, H)
  // Cut the view around the person who is speaking.
  const scale = Math.max(PW / frame.width, PH / frame.height),
    w = PW / scale,
    h = PH / scale
  const fx = (at?.x ?? 0.5) * frame.width,
    fy = (at?.y ?? 0.45) * frame.height
  const left = clamp(fx - w / 2, 0, frame.width - w),
    top = clamp(fy - h * 0.5, 0, frame.height - h)
  c.drawImage(frame, left, top, w, h, X, Y, PW, PH)
  c.strokeStyle = '#17202b2e'
  c.lineWidth = 2
  c.strokeRect(X, Y, PW, PH)

  const tipX = X + clamp((fx - left) * scale, 140, PW - 140),
    tipY = Y + clamp((fy - top) * scale - 10, 320, 820)
  let size = 70,
    rows
  const width = 720
  do {
    size -= 2
    c.font = `bold ${size}px ${words}`
    rows = fit((s) => c.measureText(s).width, wish || '…', width)
  } while (size > 34 && (rows.length * size * 1.26 > tipY - 250 || rows.some((s) => c.measureText(s).width > width)))
  const line = size * 1.26
  c.font = `bold 34px ${words}`
  const nameWide = name ? c.measureText(name).width : 0
  c.font = `bold ${size}px ${words}`
  const bw = Math.min(PW - 50, Math.max(300, nameWide, ...rows.map((s) => c.measureText(s).width)) + 112),
    bh = rows.length * line + (name ? 60 : 0) + 78
  const bx = clamp(tipX - bw / 2, X + 25, X + PW - 25 - bw),
    by = Math.max(Y + 25, tipY - 46 - bh)
  c.save()
  c.shadowColor = '#0b131e80'
  c.shadowBlur = 44
  c.shadowOffsetY = 12
  c.fillStyle = gold
  c.beginPath()
  c.roundRect(bx, by, bw, bh, 52)
  const tx = clamp(tipX, bx + 90, bx + bw - 90)
  // The same way round as the bubble, so the two become one shape.
  c.moveTo(tx + 34, by + bh - 4)
  c.quadraticCurveTo(tx + 24, by + bh + 26, tx - 2, by + bh + 48)
  c.quadraticCurveTo(tx - 6, by + bh + 14, tx - 34, by + bh - 4)
  c.closePath()
  c.fill()
  c.restore()
  c.fillStyle = ink
  c.textAlign = 'left'
  rows.forEach((s, i) => c.fillText(s, bx + 56, by + 40 + size * 0.95 + i * line))
  if (name) {
    c.font = `600 34px ${words}`
    c.fillStyle = '#5c4708'
    c.fillText(name, bx + 56, by + bh - 40, bw - 112)
  }

  if (photo) {
    const pw = photo.naturalWidth || photo.width,
      ph = photo.naturalHeight || photo.height,
      k = 330 / Math.max(pw, ph)
    // In the corner away from the words.
    const away = tipX < X + PW * 0.44 ? 1 : -1,
      side = PW / 2 - 40 - (pw * k) / 2 - 16
    c.save()
    c.translate(X + PW / 2 + away * side, Y + PH - 34 - (ph * k) / 2 - 16)
    c.rotate(away * 0.09)
    c.shadowColor = '#0b131e90'
    c.shadowBlur = 30
    c.shadowOffsetY = 8
    c.fillStyle = paper
    c.fillRect((-pw * k) / 2 - 16, (-ph * k) / 2 - 16, pw * k + 32, ph * k + 32)
    c.shadowColor = 'transparent'
    c.drawImage(photo, (-pw * k) / 2, (-ph * k) / 2, pw * k, ph * k)
    c.restore()
  }

  c.fillStyle = ink
  c.font = 'italic 800 84px "Barlow Condensed",sans-serif'
  c.fillText('BAREV,', X + 6, 1216)
  const barev = c.measureText('BAREV, ').width
  c.fillStyle = '#b3262e'
  c.font = '88px Yellowtail,cursive'
  c.fillText('Yerevan!', X + 6 + barev, 1218)
  c.fillStyle = '#3b4652'
  c.font = `600 29px ${words}`
  c.fillText([place, when, address].filter(Boolean).join('  ·  '), X + 8, 1278, PW - 16)
  c.fillStyle = '#7a848e'
  c.font = `500 18px ${words}`
  c.fillText('Map data © OpenStreetMap contributors', X + 8, 1318, 420)
  return sheet
}

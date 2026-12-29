// The album: one picture from each chapter, taken when it was over, and what the family will
// say about it for the next fifty years. The pictures stay in this browser.
import { chapters } from './chapters.js'
import { captions } from './captions.js'

const key = (id) => 'yerevan.weddingDay.photo.' + id
const kept = new Map()
const wide = 480, high = 320
export function keepPicture(id, canvas) {
  try {
    const c = document.createElement('canvas'), k = Math.max(wide / canvas.width, high / canvas.height)
    c.width = wide
    c.height = high
    // The card covers the lower part of the screen: what matters is above the middle.
    c.getContext('2d').drawImage(canvas, (wide - canvas.width * k) / 2, Math.min(0, (high - canvas.height * k) * 0.35), canvas.width * k, canvas.height * k)
    const url = c.toDataURL('image/jpeg', 0.78)
    kept.set(id, url)
    localStorage.setItem(key(id), url)
  } catch {}
}
function picture(id) {
  try {
    return kept.get(id) ?? localStorage.getItem(key(id)) ?? ''
  } catch {
    return kept.get(id) ?? ''
  }
}
const poster = (id) => {
  const path = 'textures/mission-' + id + '.jpg'
  return window.bundleFiles?.[path] || './' + path
}
export function album(book, close) {
  book.mark({ album: true })
  const root = document.createElement('section')
  root.id = 'weddingAlbum'
  root.setAttribute('role', 'dialog')
  root.setAttribute('aria-label', 'The wedding album')
  root.innerHTML = `<article><header><small>ԱՆԻ ԵՎ ՆԱՐԵԿ</small><h1>The wedding album</h1></header><div class="pages"></div>
    <footer><button type="button" data-do="save">Save as a picture</button><button type="button" data-do="close"><kbd>Esc</kbd>Close</button></footer></article>`
  const pages = root.querySelector('.pages'), shown = []
  for (const [i, q] of chapters.slice(0, -1).entries()) {
    const page = document.createElement('figure'), img = document.createElement('img'), text = document.createElement('figcaption'), time = document.createElement('small'), line = document.createElement('span')
    img.src = picture(q.id) || poster(q.id)
    img.alt = ''
    time.textContent = q.time
    line.textContent = captions(q.id, book)
    text.append(time, line)
    page.append(img, text)
    page.style.setProperty('--tilt', [-1.6, 1.1, -0.7, 1.9, -1.2][i % 5] + 'deg')
    pages.append(page)
    shown.push({ img, line, time: q.time })
  }
  const end = () => {
    removeEventListener('keydown', keys, true)
    root.remove()
    close()
  }
  const keys = (e) => {
    if (e.code !== 'Tab') e.stopPropagation()
    if (e.code === 'Escape') (e.preventDefault(), end())
  }
  addEventListener('keydown', keys, true)
  root.onclick = (e) => {
    const what = e.target.closest('[data-do]')?.dataset.do
    if (what === 'close' || e.target === root) end()
    if (what === 'save') save(shown)
  }
  document.body.append(root)
  root.querySelector('[data-do=close]').focus({ preventScroll: true })
}
// Nine pictures on one sheet, to send to the family.
function save(shown) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), w = 400, h = 267, cell = 372
  c.width = 3 * (w + 34) + 34
  c.height = 150 + 3 * cell + 20
  g.fillStyle = '#f3ead9'
  g.fillRect(0, 0, c.width, c.height)
  g.fillStyle = '#7b1e2f'
  g.textAlign = 'center'
  g.font = '700 58px "Barlow Condensed", "Noto Sans Armenian", sans-serif'
  g.fillText('Անի և Նարեկ', c.width / 2, 74)
  g.font = '500 24px "Noto Sans Armenian", sans-serif'
  g.fillText('Barev, Yerevan!', c.width / 2, 112)
  for (const [i, { img, line, time }] of shown.entries()) {
    const x = 34 + (i % 3) * (w + 34), y = 146 + Math.floor(i / 3) * cell
    g.fillStyle = '#fff'
    g.fillRect(x - 10, y - 10, w + 20, cell - 22)
    try { g.drawImage(img, x, y, w, h) } catch {}
    g.fillStyle = '#2a2320'
    g.font = '500 18px "Noto Sans Armenian", sans-serif'
    const words = (time + '  ' + line.textContent).split(' ')
    let row = '', n = 0
    for (const [k, word] of words.entries()) {
      if (g.measureText(row + word).width > w - 10) (g.fillText(row, x + w / 2, y + h + 26 + n * 23), (row = ''), n++)
      row += word + ' '
      if (k === words.length - 1) g.fillText(row, x + w / 2, y + h + 26 + n * 23)
    }
  }
  c.toBlob((blob) => {
    if (!blob) return
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'ani-and-narek.jpg'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 4000)
  }, 'image/jpeg', 0.9)
}

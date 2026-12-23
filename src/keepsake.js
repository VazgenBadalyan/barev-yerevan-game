import { shareMenu } from './shareButtons.js'

// The trip keeps four small pictures and one panorama in memory until the
// album opens. All five come from the player's own rendered frames.
export function keepsake(frames, stops) {
  const sheet = document.createElement('canvas')
  sheet.width = 1600
  sheet.height = 1392
  const c = sheet.getContext('2d')
  const ink = '#222d38',
    cream = '#fff7e8',
    red = '#a7392f'
  const rect = (x, y, w, h, tone) => {
    c.fillStyle = tone
    c.fillRect(x, y, w, h)
  }
  function text(line, x, y, font, color = ink, align = 'left', width = 1470) {
    c.textAlign = align
    c.fillStyle = color
    c.font = font
    c.fillText(line, x, y, width)
  }
  function crop(frame, x, y, w, h, focus = 0.5) {
    const scale = Math.max(w / frame.width, h / frame.height)
    const iw = w / scale,
      ih = h / scale
    c.drawImage(frame, (frame.width - iw) / 2, (frame.height - ih) * focus, iw, ih, x, y, w, h)
  }
  rect(0, 0, 1600, 1392, cream)
  const small = 'bold 25px "Inter Variable",sans-serif'
  text('ԵՐԵՎԱՆ', 56, 82, 'bold 41px "Noto Sans Armenian"', red)
  text('Y E R E V A N    /    A R M E N I A', 1544, 78, small, ink, 'right')
  crop(frames[4], 56, 125, 1488, 717, 0.21)
  const fade = c.createLinearGradient(0, 563, 0, 842)
  fade.addColorStop(0, '#14172500')
  fade.addColorStop(1, '#181828bc')
  rect(56, 563, 1488, 279, fade)
  text('Barev, Yerevan!', 98, 797, '119px Yellowtail, cursive', cream)
  text('ԿԱՍԿԱԴ   /   CASCADE', 1499, 796, small, cream, 'right')
  for (let i = 0; i < 4; i++) {
    const x = 56 + i * 377
    crop(frames[i], x, 866, 357, 238)
    text(stops[i].name, x, 1159, 'bold 31px "Inter Variable"', ink, 'left', 353)
    text(stops[i].hy, x, 1201, 'bold 23px "Noto Sans Armenian"', red, 'left', 350)
  }
  rect(56, 1241, 1488, 2, '#d1b99e')
  text('Երևա՛ն, կարոտել էի քեզ։', 56, 1332, 'bold 45px "Noto Sans Armenian"', ink)
  text('Yerevan, I missed you.', 1544, 1333, '58px Yellowtail, cursive', red, 'right')
  return sheet
}

export function openKeepsake(panel, sheet, finish) {
  panel.innerHTML =
    '<article role="dialog" aria-modal="true" aria-labelledby="cardName" class="keepsake"><div class="print"></div><section><small>ԲԱՐԵՎ, ԵՐԵՎԱՆ</small><h1 id="cardName">Back in Yerevan</h1><p>Five photos from your walk. Who would you bring along next time?</p><div class="actions"><button class="primary" data-save>Save postcard</button><button data-share hidden>Share postcard</button><button data-link hidden>Copy trip link</button><button data-return>Back to the city</button></div><p role="status"></p></section></article>'
  const find = (s) => panel.querySelector(s)
  sheet.setAttribute('aria-label', 'Your view of Ararat and four photos from Kentron')
  find('.print').appendChild(sheet)
  const save = find('[data-save]'),
    share = find('[data-share]'),
    copy = find('[data-link]'),
    message = find('[role=status]')
  const filename = 'Back-in-Yerevan.jpg'
  const hosted =
    /^https?:$/.test(location.protocol) && !['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
  if (hosted && navigator.clipboard?.writeText) {
    const url = new URL(location.pathname, location.origin)
    url.searchParams.set('start', 'homecoming')
    copy.hidden = false
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(url.href)
        message.textContent = 'Trip link copied.'
      } catch {
        message.textContent = url.href
      }
    }
  }
  save.onclick = () => {
    const a = document.createElement('a')
    a.href = sheet.toDataURL('image/jpeg', 0.94)
    a.download = filename
    a.click()
  }
  if (shareMenu() && navigator.canShare)
    sheet.toBlob(
      (blob) => {
        if (!blob) return
        const files = [new File([blob], filename, { type: blob.type })]
        if (!navigator.canShare({ files })) return
        share.hidden = false
        share.onclick = async () => {
          try {
            await navigator.share({ files, title: 'Back in Yerevan', text: 'Բարև, Երևան։' })
          } catch (e) {
            if (e.name !== 'AbortError') message.textContent = 'Save the postcard to share it as a picture.'
          }
        }
      },
      'image/jpeg',
      0.94,
    )
  find('[data-return]').onclick = finish
  save.focus()
}

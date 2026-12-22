// Compose a local keepsake from a fresh render while the WebGL back buffer
// is available. This only runs on the player's explicit save action.
export function saveToast(frame, words, stars, tiers) {
  const card = document.createElement('canvas')
  card.width = 1200
  card.height = 1040
  const ctx = card.getContext('2d')
  ctx.fillStyle = '#101923'
  ctx.fillRect(0, 0, card.width, card.height)
  const scale = Math.min(1200 / frame.width, 695 / frame.height)
  const w = frame.width * scale,
    h = frame.height * scale
  ctx.drawImage(frame, (1200 - w) / 2, 695 - h, w, h)
  const wash = ctx.createLinearGradient(0, 0, 0, 695)
  wash.addColorStop(0, '#09121fd9')
  wash.addColorStop(0.29, '#07142600')
  wash.addColorStop(0.67, '#07142600')
  wash.addColorStop(1, '#101923')
  ctx.fillStyle = wash
  ctx.fillRect(0, 0, 1200, 696)
  ctx.fillStyle = '#ffd360'
  ctx.font = '800 23px "Inter Variable","Noto Sans Armenian",sans-serif'
  ctx.fillText('ԵՐԵՎԱՆ    /    YEREVAN     •     DVIN', 60, 65)
  ctx.textAlign = 'right'
  ctx.font = '42px sans-serif'
  ctx.fillText('★'.repeat(stars) + '☆'.repeat(3 - stars), 1140, 69)
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fff2db'
  ctx.font = 'italic 800 83px "Barlow Condensed",sans-serif'
  ctx.fillText('A TOAST TO ANI & NAREK', 600, 693)
  ctx.font = '600 36px "Inter Variable","Noto Sans Armenian",sans-serif'
  const lines = ['']
  for (const word of ('“' + words + '”').split(' ')) {
    const test = (lines.at(-1) + ' ' + word).trim()
    if (ctx.measureText(test).width > 1040) lines.push(word)
    else lines[lines.length - 1] = test
  }
  lines.forEach((line, i) => ctx.fillText(line, 600, 762 + i * 49))
  ctx.fillStyle = '#ffcf50'
  ctx.font = '800 24px "Inter Variable","Noto Sans Armenian",sans-serif'
  ctx.fillText(
    tiers === 0
      ? 'WEDDING EXPRESS     /     GRANDMA’S GATA'
      : tiers
        ? 'WEDDING EXPRESS     /     ' + tiers + ' OF 3 TIERS SURVIVED'
        : 'ԿԵՆԱՑԸ     /     DVIN MUSIC HALL',
    600,
    980,
  )
  const link = document.createElement('a')
  link.download = 'Yerevan-Dvin-toast.jpg'
  link.href = card.toDataURL('image/jpeg', 0.92)
  link.click()
}

import './bigPhoto.css'

// A photo in a bubble is small. A tap shows all of it.
export function bigPhoto(url, alt) {
  const box = document.createElement('dialog')
  box.id = 'bigPhoto'
  const img = document.createElement('img')
  img.src = url
  img.alt = alt
  const close = document.createElement('button')
  close.textContent = '×'
  close.setAttribute('aria-label', 'Close the photo')
  box.append(img, close)
  document.body.append(box)
  box.onclick = () => box.close()
  box.onclose = () => box.remove()
  box.addEventListener('keydown', (e) => e.stopPropagation())
  box.showModal()
}

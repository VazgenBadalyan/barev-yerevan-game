// Installed before the module graph. Keep download errors separate from graphics failures.
const loader = document.querySelector('#loading')
const again = document.getElementById('again')
const canvas = document.getElementById('game')
window.cityLoadFailed = (error) => {
  if (loader.hidden || !again.hidden) return
  document.getElementById('bar').hidden = true
  let message = 'The city couldn’t open. Try again or play on a computer.'
  if (error?.type === 'webglcontextcreationerror')
    message = 'This browser couldn’t start WebGL 2. Try again or open the game on a computer.'
  else if (error?.type === 'webglcontextlost' || error?.message === 'City canvas unavailable')
    message = 'Your browser ran out of room to draw the city. Close other tabs and try again.'
  else if (!navigator.onLine || error?.target?.tagName === 'SCRIPT' || /fetch|network/i.test(error?.message))
    message = 'The city didn’t finish downloading. Check your connection and try again.'
  document.getElementById('progress').textContent = message
  again.hidden = false
}
again.onclick = () => location.reload()
canvas.addEventListener('webglcontextcreationerror', window.cityLoadFailed)
canvas.addEventListener('webglcontextlost', window.cityLoadFailed)
window.addEventListener('error', (e) => {
  if (e.target?.tagName === 'SCRIPT' || e.error) window.cityLoadFailed(e.error || e)
}, true)
